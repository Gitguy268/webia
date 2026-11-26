// Music from a description: MusicGen on transformers.js (ONNX Runtime Web).
//
// transformers.js normally fetches model files from Hugging Face. Here a small
// cache stands in front of it that answers from the model's own folder (the
// USB stick, a picked folder or the browser's storage), so it runs offline.

const AI = new URL('../../vendor/ai/', import.meta.url).href

let tf = null
let held = null // {key, tokenizer, model}

async function library(model) {
  if (!tf) {
    tf = await import(`${AI}transformers.js`)
    tf.env.allowLocalModels = false
    tf.env.useBrowserCache = false
    tf.env.useCustomCache = true
    tf.env.backends.onnx.wasm.wasmPaths = AI
    tf.env.backends.onnx.wasm.numThreads = globalThis.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency ?? 4) : 1
  }
  const known = new Set(model.files.map((f) => f.path))
  tf.env.customCache = {
    async match(key) {
      const url = String(key?.url ?? key)
      const at = url.indexOf('/resolve/')
      if (at === -1) return undefined
      const path = decodeURIComponent(url.slice(at + '/resolve/'.length).split('/').slice(1).join('/'))
      if (!known.has(path)) return new Response(null, {status: 404})
      return model.store.response(model, path)
    },
    async put() {},
  }
  return tf
}

/**
 * @param {{model: object, prompt: string, seconds?: number, backend: string, device: object,
 *   signal?: AbortSignal, onStatus?: (text: string) => void}} options
 * @returns {Promise<Blob>} a WAV
 */
export async function generateMusic({model, prompt, seconds = 10, backend, device, signal, onStatus = () => {}}) {
  const t = await library(model)
  // MusicGen's decoder runs well on WebAssembly; WebGPU is used when chosen and present.
  const where = backend === 'webgpu' && device.webgpu ? 'webgpu' : 'wasm'
  const key = `${model.store.kind}:${model.id}:${where}`
  if (held?.key !== key) {
    held = null
    onStatus('Loading the music model')
    const id = model.repo ?? 'Xenova/musicgen-small'
    const tokenizer = await t.AutoTokenizer.from_pretrained(id)
    const m = await t.MusicgenForConditionalGeneration.from_pretrained(id, {
      dtype: {text_encoder: 'q8', decoder_model_merged: 'q8', encodec_decode: 'fp32'},
      device: where,
      progress_callback: (p) => {
        if (p.status === 'progress' && p.file) onStatus(`Loading ${p.file.split('/').pop()}: ${Math.round(p.progress ?? 0)}%`)
      },
    })
    held = {key, tokenizer, model: m}
  }
  signal?.throwIfAborted()
  onStatus(`Composing ${seconds} seconds of music (this takes a while)`)
  const inputs = held.tokenizer(prompt)
  const rate = held.model.config.audio_encoder.sampling_rate
  // MusicGen makes 50 audio frames a second.
  const audio = await held.model.generate({...inputs, max_new_tokens: Math.round(seconds * 50) + 3, do_sample: true, guidance_scale: 3})
  signal?.throwIfAborted()
  const wav = new t.RawAudio(audio.data, rate).toWav()
  return new Blob([wav], {type: 'audio/wav'})
}

export function release() {
  held = null
}
