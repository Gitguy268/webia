// LvW-Clone voices: an optional cleaner (RE-USE Lite tuned for cloning, audio.cpp WebAssembly + WebGPU) in front of
// ZONOS3-Mini (Zyphra's WebGPU engine, MIT), both in the tab. ZONOS3 clones in speaker-embedding mode, which only
// needs the small speaker encoder next to the backbone and codec.

import {encodeWav} from '../audio.js'

const CLEANER = 'cleaner/lvw-clone-cleaner-f16.gguf'
const ZONOS_HF = 'https://huggingface.co/Zyphra/ZONOS3-Mini/resolve/'

let zonos = null // the vendored engine module, loaded once
let ready = null // engine.init promise
let voiceList = []

/** Where the ZONOS3 web shards come from: the stick serves its copy; other places stream them from Hugging Face
 *  once and the engine keeps them in the browser's Cache Storage. */
function zonosBase(model, store) {
  if (store?.kind === 'stick') return {base: new URL(store.url(model, 'web/'), location.href).href, cache: false}
  return {base: `${ZONOS_HF}${model.zonosCommit}/web/`, cache: true}
}

async function init(model, store, onStatus) {
  zonos ??= await import('../../vendor/zonos3-web/engine.js')
  ready ??= zonos.engine.init((p) => {
    if (p.total) onStatus(`Getting the voice model ready (${Math.round((100 * p.loaded) / p.total)}%)`)
  }, zonosBase(model, store)).catch((e) => {
    ready = null
    throw e
  })
  await ready
  if (!voiceList.length) {
    const r = await zonos.localFetch('/v2/speakers')
    const body = await r.json()
    voiceList = (body.speakers ?? body).filter((s) => s.is_default ?? true).map((s) => ({id: s.id, name: s.label ?? s.name ?? s.id}))
  }
}

export function voices() {
  return voiceList
}

/** Run the cleaner over a 16 kHz mono clip; returns 16 kHz mono samples. */
async function clean(model, store, samples, signal, onStatus) {
  const [gguf] = await store.blobs(model, [CLEANER])
  const wav = encodeWav(samples, 16000)
  const worker = new Worker(new URL('../../vendor/audiocpp-reuse/worker.js', import.meta.url))
  const args = ['--task', 's2s', '--family', 'reuse', '--model', '/model.gguf', '--backend', 'webgpu', '--threads', '1',
    '--audio', '/input.wav', '--out', '/output.wav']
  if (samples.length > 15 * 16000) args.push('--request-option', 'audio_chunk_duration_sec=10', '--request-option', 'audio_chunk_overlap_sec=1')
  const bytes = await new Promise((resolve, reject) => {
    signal?.addEventListener('abort', () => { worker.terminate(); reject(new DOMException('Stopped', 'AbortError')) }, {once: true})
    worker.onmessage = ({data}) => {
      if (data.type === 'status') onStatus('Cleaning the voice sample')
      else if (data.type === 'done') resolve(data.bytes)
      else if (data.type === 'error') reject(new Error(data.message))
    }
    worker.onerror = (e) => reject(new Error(e.message || 'The cleaner did not start.'))
    worker.postMessage({args, files: [{path: '/model.gguf', file: gguf}, {path: '/input.wav', file: new Blob([wav])}]})
  }).finally(() => worker.terminate())
  return new Blob([bytes], {type: 'audio/wav'})
}

function base64(buf) {
  const u8 = new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000))
  return btoa(s)
}

/**
 * Speak `text`. With `reference` (16 kHz mono Float32Array) the voice is cloned from it, after the LvW-Clone
 * cleaner when `cleanFirst` is true; otherwise `voice` picks one of the default voices.
 * Returns {wav: Blob, cleaned: Blob|null}.
 */
export async function speak({model, store, text, reference, voice, cleanFirst = false, signal, onStatus = () => {}}) {
  if (!navigator.gpu) throw new Error('LvW-Clone needs WebGPU. Try a recent Chrome, Edge or Safari.')
  onStatus('Getting the voice model ready')
  await init(model, store, onStatus)
  const body = {text, stream: false, format: 'wav', language: 'en_us', speaker_mode: 'embedding'}
  let cleaned = null
  if (reference) {
    const sample = reference.length > 60 * 16000 ? reference.subarray(0, 60 * 16000) : reference
    cleaned = cleanFirst ? await clean(model, store, sample, signal, onStatus) : null
    body.speaker_audio_base64 = base64(cleaned ? await cleaned.arrayBuffer() : encodeWav(sample, 16000).buffer)
  } else {
    body.speaker_embedding_id = (voiceList.find((v) => v.id === voice) ?? voiceList[0])?.id
  }
  onStatus('Speaking')
  const r = await zonos.localFetch('/v2/generate', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body), signal})
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail ?? `The voice model answered ${r.status}.`)
  return {wav: new Blob([await r.arrayBuffer()], {type: 'audio/wav'}), cleaned}
}
