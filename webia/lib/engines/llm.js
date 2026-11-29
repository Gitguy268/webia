// llama.cpp in the tab (wllama): chat, chat about a picture, speech to text and
// text to speech, depending on what the loaded GGUF model can do.
//
// One model is held at a time; loading another lets the first go. Models are
// handed over as Blobs (files on the stick or in the browser's storage), so
// nothing is copied before llama.cpp reads them.

import {encodeWav, cleanTranscript, windows, SAMPLE_RATE} from '../audio.js'

const VENDOR = new URL('../../vendor/wllama/', import.meta.url).href

/** Whether wasm threads are on (the page is cross-origin isolated). */
export const threadsOn = () => globalThis.crossOriginIsolated === true && typeof SharedArrayBuffer === 'function'

const isFirefox = () => /Firefox\//.test(navigator.userAgent)

let current = null // {key, wllama, info, backend}

async function newWllama() {
  const {Wllama} = await import(`${VENDOR}wllama.js`)
  const wllama = new Wllama({default: `${VENDOR}wllama.wasm`}, {suppressNativeLog: true, allowOffline: true})
  wllama.setCompat({worker: `${VENDOR}wllama-compat.js`, wasm: `${VENDOR}wllama-compat.wasm`})
  return wllama
}

/** What is loaded now, or null. */
export const loaded = () => (current ? {key: current.key, info: current.info, backend: current.backend} : null)

/**
 * Load a GGUF model (its parts, plus an mmproj projector if it has one).
 *
 * @param {{key: string, blobs: Blob[], backend: 'auto'|'webgpu'|'cpu', context?: number}} options
 */
export async function load({key, blobs, backend = 'auto', context = 4096}) {
  if (current?.key === key && current.backendChoice === backend) return current.info
  await unload()
  const wllama = await newWllama()
  const cores = navigator.hardwareConcurrency ?? 4
  // Firefox runs llama.cpp about ten times faster on its CPU than on its WebGPU.
  const cpu = backend === 'cpu' || (backend === 'auto' && isFirefox())
  try {
    await wllama.loadModel(blobs, {
      n_ctx: context,
      n_threads: Math.max(1, Math.min(8, cores - 1)),
      ...(cpu && {n_gpu_layers: 0}),
    })
  } catch (error) {
    await wllama.exit().catch(() => {})
    const msg = String(error?.message ?? error)
    if (/NotReadableError/.test(msg) || error?.name === 'NotReadableError') {
      throw new Error('The model files could not be read. If the stick was unplugged, plug it back in and pick the folder again.', {cause: error})
    }
    if (/memory|allocate|out of bounds|RangeError/i.test(msg)) {
      throw new Error('This model is too big for this browser. Try a smaller one, or another browser.', {cause: error})
    }
    throw new Error(`The model could not be loaded: ${msg}`, {cause: error})
  }
  const info = wllama.getLoadedContextInfo()
  const usingGpu = !cpu && (wllama.isSupportWebGPU?.() ?? false)
  current = {key, wllama, info, backend: usingGpu ? 'WebGPU' : `CPU${wllama.isMultithread() ? `, ${wllama.getNumThreads()} threads` : ''}`, backendChoice: backend}
  return info
}

export async function unload() {
  const old = current
  current = null
  await old?.wllama.exit().catch(() => {})
}

function need(what) {
  if (!current) throw new Error('No model is loaded.')
  if (what && !current.info[what]) {
    const say = {has_image_input: 'look at pictures', has_audio_input: 'listen to audio', has_audio_output: 'speak'}[what]
    throw new Error(`This model can't ${say}. Pick one that can in Models.`)
  }
  return current.wllama
}

/**
 * Chat, streaming the answer.
 *
 * @param {{messages: {role: string, content: string, image?: ArrayBuffer, audio?: ArrayBuffer}[],
 *   onText: (soFar: string) => void, signal?: AbortSignal, temperature?: number}} options
 */
export async function chat({messages, onText, signal, temperature = 0.7, maxTokens = 1024}) {
  const wllama = need()
  const wanted = messages.map((m) => {
    if (!m.image && !m.audio) return {role: m.role, content: m.content}
    const content = []
    if (m.image) {
      need('has_image_input')
      content.push({type: 'image', data: m.image})
    }
    if (m.audio) {
      need('has_audio_input')
      content.push({type: 'audio', data: m.audio})
    }
    if (m.content) content.push({type: 'text', text: m.content})
    return {role: m.role, content}
  })
  let text = ''
  let thought = ''
  const stream = await wllama.createChatCompletion({
    messages: wanted, stream: true, temperature, max_tokens: maxTokens, abortSignal: signal, cache_prompt: true,
    // Answer straight away: small "thinking" models otherwise spend the whole reply thinking.
    chat_template_kwargs: {enable_thinking: false},
  })
  for await (const chunk of stream) {
    const delta = chunk.choices?.[0]?.delta ?? {}
    if (delta.reasoning_content) {
      thought += delta.reasoning_content
      if (!text) onText(thought)
    }
    if (delta.content) {
      text += delta.content
      onText(text)
    }
  }
  return text || thought
}

/**
 * Speech to text. Long audio is sent in 30-second windows.
 *
 * @param {{samples: Float32Array, language?: string, onText?: (soFar: string) => void, signal?: AbortSignal}} options
 *   samples: mono at 16 kHz
 */
export async function transcribe({samples, language, onText = () => {}, signal}) {
  const wllama = need('has_audio_input')
  if (!threadsOn()) {
    throw new Error('Speech needs the page loaded with threads on. Reload the page once and try again.')
  }
  const said = []
  for (const part of windows(samples, SAMPLE_RATE)) {
    signal?.throwIfAborted()
    const wav = encodeWav(part, SAMPLE_RATE)
    let text
    if (wllama.createTranscription) {
      const r = await wllama.createTranscription({file: wav.buffer, ...(language && {language}), abortSignal: signal})
      text = r.text
    } else {
      const r = await wllama.createChatCompletion({
        messages: [{role: 'user', content: [{type: 'audio', data: wav.buffer}]}], max_tokens: 600, temperature: 0, abortSignal: signal,
      })
      text = r.choices?.[0]?.message?.content
    }
    text = cleanTranscript(text)
    if (text) said.push(text)
    onText(said.join(' '))
  }
  return said.join(' ')
}

/** The voices a speaking model offers. */
export const voices = () => current?.info.audio_voices ?? []

/**
 * Text to speech: a WAV file.
 *
 * @param {{text: string, voice?: string, reference?: ArrayBuffer, signal?: AbortSignal}} options
 *   reference: a short WAV of a voice to copy (models such as Qwen3-TTS Base)
 * @returns {Promise<Blob>}
 */
export async function speak({text, voice, reference, signal}) {
  const wllama = need('has_audio_output')
  const r = await wllama.createSpeech({
    input: text, ...(voice && {voice}), ...(reference && {speaker_ref: reference}), response_format: 'wav', abortSignal: signal,
  })
  return new Blob([r.audio], {type: 'audio/wav'})
}
