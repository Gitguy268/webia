// Music with Magenta RealTime 3, through Music-M.rs (Rust built to WebAssembly,
// with the transformer on WebGPU). Three workers: one makes the music tokens on
// the GPU, two turn them into the left and right channel. The model's files come
// from its folder (the USB stick, a picked folder or the browser's storage).

const VENDOR = new URL('../../vendor/music-m/', import.meta.url).href

let held = null // {key, workers, roles}

function release() {
  if (!held) return
  for (const w of held.workers) w.terminate()
  held = null
}
export {release}

/** The parts Magenta RealTime 3 can play. */
export const ROLES = ['bass', 'drums', 'other', 'bass+drums', 'bass+other', 'drums+other', 'bass+drums+other']

async function load(model, onStatus) {
  const key = `${model.store.kind}:${model.id}`
  if (held?.key === key) return held
  release()
  const quant = model.quant ?? 'q4'
  const workers = [0, 1, 2].map(() => new Worker(`${VENDOR}worker.js`, {type: 'module'}))
  const sizes = new Map(model.files.map((f) => [f.path, f.size]))
  let loaded = 0
  const total = model.files.reduce((a, f) => a + (f.size ?? 0), 0)
  const errors = []
  const ready = workers.map((w) => new Promise((resolve, reject) => {
    w.onmessage = async ({data}) => {
      if (data.type === 'need') {
        try {
          const res = await model.store.response(model, data.path)
          if (!res?.ok) throw new Error(`${data.path} is missing from the model folder`)
          const bytes = await res.arrayBuffer()
          if (w === workers[0]) {
            loaded += sizes.get(data.path) ?? bytes.byteLength
            onStatus(`Loading Magenta RealTime: ${Math.round((100 * loaded) / Math.max(1, total))}%`)
          }
          w.postMessage({type: 'file', id: data.id, bytes}, [bytes])
        } catch (e) {
          w.postMessage({type: 'file', id: data.id, error: e.message})
        }
      } else if (data.type === 'ready') resolve(data)
      else if (data.type === 'error') { errors.push(data.message); reject(new Error(data.message)) }
    }
    w.onerror = (e) => reject(new Error(e.message || 'the music worker failed to start'))
  }))
  const channels = [new MessageChannel(), new MessageChannel()]
  workers[1].postMessage({type: 'load', role: 'codec', base: null, half: 0, ports: [channels[0].port2]}, [channels[0].port2])
  workers[2].postMessage({type: 'load', role: 'codec', base: null, half: 1, ports: [channels[1].port2]}, [channels[1].port2])
  const ports = channels.map((c) => c.port1)
  workers[0].postMessage({type: 'load', role: 'gpu', base: null, quant, text: true, ports}, ports)
  try {
    await Promise.all(ready)
  } catch (e) {
    for (const w of workers) w.terminate()
    throw e
  }
  held = {key, workers}
  return held
}

/** Any audio file → 48 kHz interleaved stereo floats. */
async function toStereo48k(data) {
  const probe = new OfflineAudioContext(2, 48000, 48000)
  const buf = await probe.decodeAudioData(data.slice(0))
  const ctx = new OfflineAudioContext(2, Math.max(1, Math.ceil(buf.duration * 48000)), 48000)
  const src = ctx.createBufferSource()
  src.buffer = buf
  src.connect(ctx.destination)
  src.start()
  const r = await ctx.startRendering()
  const l = r.getChannelData(0)
  const rr = r.numberOfChannels > 1 ? r.getChannelData(1) : l
  const out = new Float32Array(l.length * 2)
  for (let i = 0; i < l.length; i++) { out[2 * i] = l[i]; out[2 * i + 1] = rr[i] }
  return out
}

/** Floats in the model's range (about ±2) → 16-bit WAV, with Magenta's gain of 0.5; the track is mixed in when given. */
function toWav(pcm, track) {
  const buf = new ArrayBuffer(44 + pcm.length * 2)
  const v = new DataView(buf)
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)) }
  str(0, 'RIFF'); v.setUint32(4, 36 + pcm.length * 2, true); str(8, 'WAVE'); str(12, 'fmt ')
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, 48000, true)
  v.setUint32(28, 48000 * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); str(36, 'data')
  v.setUint32(40, pcm.length * 2, true)
  for (let i = 0; i < pcm.length; i++) {
    const s = Math.max(-1, Math.min(1, 0.5 * pcm[i] + (track ? 0.5 * (track[i] ?? 0) : 0)))
    v.setInt16(44 + 2 * i, Math.round(s * 32767), true)
  }
  return new Blob([buf], {type: 'audio/wav'})
}

/**
 * @param {{model: object, prompt: string, seconds?: number, track?: ArrayBuffer|null, role?: string,
 *   guidance?: {style?: number, audio?: number, role?: number}, seed?: number, signal?: AbortSignal,
 *   onStatus?: (text: string) => void}} options
 * @returns {Promise<Blob>} a WAV: the music, with the track mixed in when one was given
 */
export async function generateMagenta({model, prompt, seconds = 10, track = null, role = '', guidance = {}, seed = 42, signal, onStatus = () => {}}) {
  onStatus('Loading Magenta RealTime')
  const {workers} = await load(model, onStatus)
  signal?.throwIfAborted()
  const [gpu, ...codecs] = workers
  const input = track ? await toStereo48k(track) : null
  const frames = Math.max(1, Math.round((input ? Math.min(seconds, input.length / 96000) : seconds) * 25))
  const chunks = new Array(frames)
  let got = 0
  let expected = frames
  const t0 = performance.now()
  const done = new Promise((resolve, reject) => {
    const onAudio = ({data}) => {
      if (data.type === 'error') return reject(new Error(data.message))
      if (data.type !== 'audio') return
      const prev = chunks[data.frame]
      if (!prev) { chunks[data.frame] = data.pcm; return } // each codec worker fills one channel
      for (let i = 0; i < prev.length; i++) prev[i] += data.pcm[i]
      got++
      const ms = (performance.now() - t0) / got
      onStatus(`Playing along: ${(got / 25).toFixed(0)} of ${(expected / 25).toFixed(0)} s (${(ms / 40).toFixed(1)}× real time)`)
      if (got >= expected) resolve()
    }
    for (const c of codecs) c.onmessage = onAudio
    gpu.onmessage = ({data}) => {
      if (data.type === 'error') reject(new Error(data.message))
      else if (data.type === 'tokens-done') { expected = data.frames; if (got >= expected) resolve() }
    }
    signal?.addEventListener('abort', () => { gpu.postMessage({type: 'stop'}); reject(signal.reason) }, {once: true})
  })
  onStatus(prompt ? 'Reading the description' : 'Starting')
  gpu.postMessage({type: 'style', prompts: prompt ? [prompt] : []})
  gpu.postMessage({type: 'role', role})
  gpu.postMessage({type: 'settings', settings: {cfg_musiccoca: guidance.style ?? 1.4, cfg_audio: guidance.audio ?? 0.6, cfg_role: guidance.role ?? 3.6}})
  gpu.postMessage({type: 'input', pcm: input})
  gpu.postMessage({type: 'generate', frames, seed})
  await done
  const n = chunks.slice(0, expected).reduce((a, c) => a + (c?.length ?? 0), 0)
  const pcm = new Float32Array(n)
  let o = 0
  for (const c of chunks.slice(0, expected)) if (c) { pcm.set(c, o); o += c.length }
  return toWav(pcm, input)
}
