// Pictures from a sentence: SD-Turbo on ONNX Runtime Web (WebGPU).
//
// SD-Turbo makes a 512 x 512 picture in one denoising step, which is what
// makes it usable in a browser tab. The pipeline follows Microsoft's
// onnxruntime-web SD-Turbo example: CLIP text encoder -> one UNet step from
// pure noise at sigma 14.6146 -> VAE decoder.

import {ClipTokenizer} from './clip.js'

const ORT = new URL('../../vendor/ai/', import.meta.url).href
const SIGMA = 14.6146
const VAE_SCALE = 0.18215

let ort = null
let held = null // {key, tokenizer, text, unet, vae}

async function runtime() {
  if (ort) return ort
  ort = await import(`${ORT}ort.webgpu.min.mjs`)
  ort.env.wasm.wasmPaths = ORT
  ort.env.wasm.numThreads = globalThis.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency ?? 4) : 1
  return ort
}

async function session(bytes, provider, dims) {
  return ort.InferenceSession.create(new Uint8Array(bytes), {
    executionProviders: [provider],
    enableMemPattern: false,
    enableCpuMemArena: false,
    freeDimensionOverrides: dims,
    extra: {session: {disable_prepacking: '1', use_device_allocator_for_initializers: '1', use_ort_model_bytes_directly: '1', use_ort_model_bytes_for_initializers: '1'}},
  })
}

/** Box-Muller noise for the starting latent. */
function noise(size, scale) {
  const out = new Float32Array(size)
  for (let i = 0; i < size; i += 2) {
    const u = Math.random() || 1e-9
    const v = Math.random()
    const r = Math.sqrt(-2 * Math.log(u)) * scale
    out[i] = r * Math.cos(2 * Math.PI * v)
    if (i + 1 < size) out[i + 1] = r * Math.sin(2 * Math.PI * v)
  }
  return out
}

/** A float tensor's values as Float32Array, whether the model gave float16 or float32. */
async function floats(tensor) {
  const data = tensor.location === 'gpu-buffer' ? await tensor.getData() : tensor.data
  if (data instanceof Float32Array) return data
  if (typeof Float16Array === 'function' && data instanceof Float16Array) return Float32Array.from(data)
  if (data instanceof Uint16Array) return Float32Array.from(data, half)
  return Float32Array.from(data)
}

function half(h) {
  const s = (h & 0x8000) >> 15
  const e = (h & 0x7c00) >> 10
  const f = h & 0x03ff
  if (e === 0) return (s ? -1 : 1) * 2 ** -14 * (f / 1024)
  if (e === 31) return f ? NaN : (s ? -1 : 1) * Infinity
  return (s ? -1 : 1) * 2 ** (e - 15) * (1 + f / 1024)
}

function toHalf(value) {
  const f32 = new Float32Array([value])
  const i = new Uint32Array(f32.buffer)[0]
  const s = (i >> 16) & 0x8000
  let e = ((i >> 23) & 0xff) - 127 + 15
  let m = i & 0x7fffff
  if (e <= 0) return s
  if (e >= 31) return s | 0x7c00
  m += 0x1000 // round
  if (m & 0x800000) {
    m = 0
    e++
  }
  return s | (e << 10) | (m >> 13)
}

/** A float tensor in the type the model wants for that input. */
function floatTensor(type, values, dims) {
  if (type === 'float16') {
    const out = new Uint16Array(values.length)
    for (let i = 0; i < values.length; i++) out[i] = toHalf(values[i])
    return new ort.Tensor('float16', out, dims)
  }
  return new ort.Tensor('float32', values, dims)
}

function inputType(sess, name) {
  const meta = sess.inputMetadata
  if (Array.isArray(meta)) return meta.find((m) => m.name === name)?.type ?? 'float32'
  return meta?.[name]?.type ?? 'float32'
}

/**
 * @param {{model: object, prompt: string, backend: string, device: object, signal?: AbortSignal,
 *   onStatus?: (text: string) => void}} options
 * @returns {Promise<Blob>} a PNG
 */
export async function generateImage({model, prompt, backend, device, signal, onStatus = () => {}}) {
  const useGpu = backend !== 'cpu' && device.webgpu
  if (!useGpu && backend !== 'cpu') {
    throw new Error('Making pictures needs WebGPU, which this browser does not have. Try Chrome, Edge or Safari 26, or pick CPU in Advanced settings to try anyway (very slow).')
  }
  const provider = useGpu ? 'webgpu' : 'wasm'
  await runtime()
  const key = `${model.store.kind}:${model.id}:${provider}`
  if (held?.key !== key) {
    await release()
    const read = async (path, label) => {
      signal?.throwIfAborted()
      onStatus(`Loading ${label}`)
      const r = await model.store.response(model, path, signal)
      return r.arrayBuffer()
    }
    const vocab = JSON.parse(new TextDecoder().decode(await read('tokenizer/vocab.json', 'the word list')))
    const merges = new TextDecoder().decode(await read('tokenizer/merges.txt', 'the word list'))
    const tokenizer = new ClipTokenizer(vocab, merges)
    held = {tokenizer}
    try {
      held.text = await session(await read('text_encoder/model.onnx', 'the text encoder (1 of 3)'), provider, {batch_size: 1})
      signal?.throwIfAborted()
      held.unet = await session(await read('unet/model.onnx', 'the image model (2 of 3)'), provider,
        {batch_size: 1, num_channels: 4, height: 64, width: 64, sequence_length: 77})
      signal?.throwIfAborted()
      held.vae = await session(await read('vae_decoder/model.onnx', 'the decoder (3 of 3)'), provider,
        {batch_size: 1, num_channels_latent: 4, height_latent: 64, width_latent: 64})
      held.key = key
    } catch (e) {
      await release()
      throw e
    }
  }
  signal?.throwIfAborted()
  const {tokenizer, text, unet, vae} = held

  onStatus('Reading your words')
  const ids = tokenizer.encode(prompt)
  const idType = inputType(text, 'input_ids') === 'int64' ? 'int64' : 'int32'
  const idTensor = idType === 'int64'
    ? new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length])
    : new ort.Tensor('int32', Int32Array.from(ids), [1, ids.length])
  const encoded = await text.run({input_ids: idTensor})
  const hidden = encoded.last_hidden_state ?? Object.values(encoded)[0]

  onStatus('Drawing')
  const shape = [1, 4, 64, 64]
  const latent = noise(4 * 64 * 64, SIGMA)
  const scaled = latent.map((x) => x / Math.sqrt(SIGMA * SIGMA + 1))
  const tType = inputType(unet, 'timestep')
  const timestep = tType === 'int64' ? new ort.Tensor('int64', BigInt64Array.from([999n]), [1])
    : tType === 'float16' ? floatTensor('float16', [999], [1]) : new ort.Tensor('float32', Float32Array.from([999]), [1])
  const out = await unet.run({
    sample: floatTensor(inputType(unet, 'sample'), scaled, shape),
    timestep,
    encoder_hidden_states: hidden,
  })
  const predicted = await floats(out.out_sample ?? Object.values(out)[0])
  signal?.throwIfAborted()

  // One Euler step from sigma to zero: x0 = x - sigma * eps. Then undo the VAE scale.
  const clean = new Float32Array(latent.length)
  for (let i = 0; i < latent.length; i++) clean[i] = (latent[i] - SIGMA * predicted[i]) / VAE_SCALE

  onStatus('Finishing the picture')
  const decoded = await vae.run({latent_sample: floatTensor(inputType(vae, 'latent_sample'), clean, shape)})
  const pixels = await floats(decoded.sample ?? Object.values(decoded)[0])
  return toPng(pixels, 512, 512)
}

/** CHW floats in -1..1 to a PNG. */
async function toPng(chw, w, h) {
  const canvas = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), {width: w, height: h})
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(w, h)
  const plane = w * h
  for (let i = 0; i < plane; i++) {
    for (let c = 0; c < 3; c++) {
      const v = (chw[c * plane + i] / 2 + 0.5) * 255
      img.data[i * 4 + c] = Math.max(0, Math.min(255, Math.round(v)))
    }
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  if (canvas.convertToBlob) return canvas.convertToBlob({type: 'image/png'})
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

/** Let the picture models go (before chat or music needs the memory). */
export async function release() {
  const old = held
  held = null
  for (const s of [old?.text, old?.unet, old?.vae]) await s?.release?.().catch(() => {})
}
