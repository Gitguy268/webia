// Video from a sentence: Wan2.2 TI2V 5B on the Karume WebGPU runtime.
//
// Experimental and slow: on a MacBook Air M4 a 5-frame clip takes about 17
// minutes (text encoder 1.5 min, 20 denoising steps 11 min, decoder 4 min).
// Karume normally fetches its files from Hugging Face and keeps a copy in the
// browser's cache. Here its fetch is answered from the model's own folder (the
// USB stick, a picked folder or the browser's storage) and its cache is a
// stand-in that keeps nothing, so the 13 GB are never copied a second time.

const KARUME = new URL('../../vendor/karume/', import.meta.url).href

/** A CacheStorage that stores nothing. */
const noCache = {
  async open() {
    return {async match() {}, async put() {}, async delete() { return false }, async keys() { return [] }, async matchAll() { return [] }}
  },
  async has() { return false },
  async delete() { return false },
  async keys() { return [] },
  async match() {},
}

/** One file (or a byte range of it) from the model folder, as a fetch Response. */
async function fileResponse(model, path, range) {
  if (model.store.kind === 'stick') {
    return fetch(model.store.url(model, path), range ? {headers: {Range: range}} : undefined)
  }
  const file = model.store.file(model, path)
  const m = range && /bytes=(\d+)-(\d*)/.exec(range)
  if (!m) return new Response(file, {headers: {'Content-Length': String(file.size)}})
  const start = Number(m[1])
  const end = m[2] ? Number(m[2]) : file.size - 1
  return new Response(file.slice(start, end + 1), {
    status: 206,
    headers: {'Content-Range': `bytes ${start}-${end}/${file.size}`, 'Content-Length': String(end - start + 1)},
  })
}

/**
 * @param {{model: object, prompt: string, frames?: number, steps?: number, device: object,
 *   signal?: AbortSignal, onStatus?: (text: string) => void}} options
 * @returns {Promise<{frames: ImageData[], fps: number}>}
 */
export async function generateVideo({model, prompt, frames = 5, steps = 20, device, signal, onStatus = () => {}}) {
  if (!device.webgpu) throw new Error('Video needs WebGPU, which this browser does not have. Try Chrome, Edge or Safari 26.')
  const {Ti2vPipeline, frameToRgba} = await import(`${KARUME}karume.js`)
  const local = new Set(model.files.map((f) => f.path))
  const fromFolder = async (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input.url)
    const m = /^\/([^/]+\/[^/]+)\/resolve\/[^/]+\/(.+)$/.exec(url.pathname)
    if (url.hostname === 'huggingface.co' && m) {
      const path = `${m[1]}/${decodeURIComponent(m[2])}`
      if (local.has(path)) {
        const headers = new Headers(init?.headers ?? (typeof input === 'string' ? undefined : input.headers))
        return fileResponse(model, path, headers.get('Range'))
      }
    }
    return fetch(input, init)
  }

  onStatus('Opening the video model')
  const pipeline = await Ti2vPipeline.fromPretrained(
    {repo: model.repo, revision: model.commit},
    {quant: model.quant, fetch: fromFolder, caches: noCache, signal},
  )
  const started = performance.now()
  const minutes = () => `${Math.round((performance.now() - started) / 60000)} min`
  try {
    const video = await pipeline.generate({
      prompt, frames, steps, signal, seed: Math.floor(Math.random() * 2 ** 31),
      onEvent: (e) => {
        if (e.kind === 'stage' && e.at === 'start') {
          onStatus({text_encoder: 'Reading your words', transformer: 'Drawing the frames', vae_decoder: 'Finishing the frames'}[e.component] ?? 'Working')
        } else if (e.kind === 'denoise-step') {
          onStatus(`Drawing the frames: step ${e.step + 1} of ${e.steps} (${minutes()} so far)`)
        } else if (e.kind === 'vae-tile') {
          onStatus(`Finishing the frames: ${e.tile + 1} of ${e.tiles} (${minutes()} so far)`)
        }
      },
    })
    const out = []
    for (let f = 0; f < video.frames; f++) {
      const rgba = frameToRgba(video, f)
      out.push(new ImageData(new Uint8ClampedArray(rgba.buffer, rgba.byteOffset, rgba.byteLength), video.width, video.height))
    }
    return {frames: out, fps: video.fps ?? 24}
  } finally {
    await pipeline.dispose?.()
  }
}

/**
 * Frames to a video file the browser can play: WebM in Chrome and Firefox, MP4 in Safari.
 * Each frame is shown for `hold` frame times so a short clip can be seen.
 */
export async function toVideoFile({frames, fps}, {hold = 1} = {}) {
  const [first] = frames
  const canvas = document.createElement('canvas')
  canvas.width = first.width
  canvas.height = first.height
  const ctx = canvas.getContext('2d')
  ctx.putImageData(first, 0, 0)
  const type = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find((t) => window.MediaRecorder?.isTypeSupported?.(t))
  if (!type) return null
  const stream = canvas.captureStream(fps)
  const recorder = new MediaRecorder(stream, {mimeType: type, videoBitsPerSecond: 8_000_000})
  const chunks = []
  recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data)
  const done = new Promise((resolve) => { recorder.onstop = resolve })
  recorder.start()
  for (const frame of frames) {
    for (let i = 0; i < hold; i++) {
      ctx.putImageData(frame, 0, 0)
      stream.getVideoTracks()[0]?.requestFrame?.()
      await new Promise((r) => setTimeout(r, 1000 / fps))
    }
  }
  recorder.stop()
  await done
  return new Blob(chunks, {type: type.split(';')[0]})
}
