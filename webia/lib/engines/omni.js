// omni.cpp in the tab (its WebAssembly build, vendor/omni): chat, chat about a picture, speech to
// text and text to speech, with the same calls as llm.js so the page can use either.
//
// The model runs in omni's own worker. Files are mounted in place (WORKERFS), not copied. The
// WebGPU build is used when the browser has memory64, JSPI and a GPU; otherwise the CPU build.

import {encodeWav, cleanTranscript, SAMPLE_RATE} from '../audio.js'

const VENDOR = new URL('../../vendor/omni/', import.meta.url).href

let worker = null // {w, kind, flag, pending, listener}
let current = null // {key, info, backend}

function memory64() {
  try {
    return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 5, 3, 1, 4, 1])) // (memory i64 1)
  } catch {
    return false
  }
}

async function start(choice) {
  const gpuOk = choice !== 'cpu' && memory64() && typeof WebAssembly.promising === 'function' &&
    !!(await navigator.gpu?.requestAdapter().catch(() => null))
  const kind = gpuOk ? 'gpu' : 'cpu'
  if (worker?.kind === kind) return worker
  worker?.w.terminate()
  const builds = await (await fetch(`${VENDOR}builds.json`)).json()
  const cancel = globalThis.crossOriginIsolated ? new SharedArrayBuffer(4) : null
  const w = new Worker(`${VENDOR}worker.js`)
  worker = {w, kind, flag: cancel && new Int32Array(cancel), pending: null, listener: null}
  const me = worker
  w.onmessage = (e) => {
    const {event, data} = e.data
    if (event === 'log') return void (data.level <= 1 && console.warn('omni:', data.text))
    if (event === 'token' || event === 'progress') return void me.listener?.(event, data)
    const p = me.pending
    me.pending = null
    if (event === 'error') p?.reject(new Error(data.message))
    else p?.resolve(data)
  }
  w.onerror = (e) => {
    me.pending?.reject(new Error(e.message || 'omni.cpp stopped'))
    me.pending = null
  }
  await ask({type: 'init', build: builds[kind] ?? builds.cpu, cancel})
  return worker
}

function ask(message) {
  return new Promise((resolve, reject) => {
    if (worker.pending) return reject(new Error('omni.cpp is busy.'))
    worker.pending = {resolve, reject}
    worker.w.postMessage(message)
  })
}

/** What is loaded now, or null. */
export const loaded = () => (current ? {key: current.key, info: current.info, backend: current.backend} : null)

/**
 * Load a GGUF model (its parts, plus an mmproj projector if it has one).
 *
 * @param {{key: string, blobs: Blob[], names?: string[], backend: 'auto'|'webgpu'|'cpu', context?: number}} options
 */
export async function load({key, blobs, names = [], backend = 'auto', context = 4096, threads = 1}) {
  if (current?.key === key && current.backendChoice === backend) return current.info
  current = null
  await start(backend)
  // WORKERFS needs file names; wrapping a Blob in a File doesn't copy its bytes.
  const files = blobs.map((b, i) => (b instanceof File ? b : new File([b], (names[i] ?? `model-${i}.gguf`).split('/').pop())))
  let r
  try {
    r = await ask({type: 'load', files, options: {ctx: context, threads}})
  } catch (error) {
    if (/memory|allocate|out of bounds|RangeError/i.test(error.message)) {
      throw new Error('This model is too big for this browser. Try a smaller one, or another browser.', {cause: error})
    }
    throw new Error(`The model could not be loaded: ${error.message}`, {cause: error})
  }
  current = {key, info: r.info ?? r, backend: `omni.cpp, ${worker.kind === 'gpu' ? 'WebGPU' : 'CPU'}`, backendChoice: backend}
  return current.info
}

export async function unload() {
  current = null
  worker?.w.terminate() // frees the wasm memory; the next load starts a fresh worker
  worker = null
}

function need(task) {
  if (!current) throw new Error('No model is loaded.')
  if (task && !(current.info.tasks ?? []).includes(task)) {
    const say = {see: 'look at pictures', transcribe: 'listen to audio', speak: 'speak'}[task] ?? task
    throw new Error(`This model can't ${say} in omni.cpp. Pick one that can in Models.`)
  }
}

function base64(buffer) {
  const bytes = new Uint8Array(buffer)
  let s = ''
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(s)
}

/** Run one omni request, streaming tokens to onToken; Stop sets the shared cancel flag. */
async function run(request, {signal, onToken} = {}) {
  signal?.throwIfAborted()
  if (worker.flag) Atomics.store(worker.flag, 0, 0)
  const stop = () => worker?.flag && Atomics.store(worker.flag, 0, 1)
  signal?.addEventListener('abort', stop)
  worker.listener = (event, data) => event === 'token' && onToken?.(data.text)
  try {
    const r = await ask({type: 'run', request})
    signal?.throwIfAborted()
    return r
  } finally {
    if (worker) worker.listener = null
    signal?.removeEventListener('abort', stop)
  }
}

const textOf = (r) => (r.outputs ?? []).filter((o) => o.text !== undefined).map((o) => o.text).join('')

/** Chat, streaming the answer. Same arguments as llm.js. */
export async function chat({messages, onText, signal, temperature = 0.7, maxTokens = 1024}) {
  need()
  const last = messages.at(-1)
  if (messages.some((m) => m.audio)) throw new Error('omni.cpp in the tab takes no audio in chat. Use Transcribe or select llama.cpp in Advanced settings.')
  let text = ''
  const onToken = (t) => onText((text += t))
  let r
  if (last?.image) {
    need('see')
    r = await run({task: 'see', inputs: [{text: last.content}, {file: base64(last.image), name: 'picture.png'}], options: {max_tokens: maxTokens}}, {signal, onToken})
  } else {
    const plain = messages.map((m) => ({role: m.role, content: m.content}))
    r = await run({task: 'chat', inputs: [{json: {messages: plain}}], options: {temperature, max_tokens: maxTokens}}, {signal, onToken})
  }
  return text || textOf(r)
}

/** Speech to text: omni splits long audio itself. samples: mono at 16 kHz. */
export async function transcribe({samples, language, onText = () => {}, signal}) {
  need('transcribe')
  const wav = encodeWav(samples, SAMPLE_RATE)
  let soFar = ''
  const r = await run({task: 'transcribe', inputs: [{file: base64(wav.buffer), name: 'speech.wav'}], options: language ? {language} : {}},
    {signal, onToken: (t) => onText((soFar += t))})
  const text = cleanTranscript(textOf(r) || soFar)
  onText(text)
  return text
}

/** The voices a speaking model offers. */
export const voices = () => current?.info.voices ?? []

/** Text to speech: a WAV file. reference (voice copying) isn't offered by omni's web build. */
export async function speak({text, voice, signal}) {
  need('speak')
  const r = await run({task: 'speak', inputs: [{text}], options: voice ? {voice} : {}}, {signal})
  const audio = (r.outputs ?? []).find((o) => o.type === 'audio/wav')
  if (!audio) throw new Error('omni.cpp gave no audio.')
  return new Blob([Uint8Array.from(atob(audio.data), (c) => c.charCodeAt(0))], {type: 'audio/wav'})
}
