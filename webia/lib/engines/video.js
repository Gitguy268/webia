// Video from a sentence: Wan2.2 TI2V 5B on the Karume WebGPU runtime.
//
// Experimental and slow: on a MacBook Air M4 a 5-frame clip takes about 17
// minutes (text encoder 1.5 min, 20 denoising steps 11 min, decoder 4 min).
// Karume normally fetches its files from Hugging Face and keeps a copy in the
// browser's cache. Here it reads them as a local directory instead: whole files
// and byte ranges straight from the model's own folder (the USB stick, a picked
// folder or the browser's storage), so the 13 GB are never copied.

const KARUME = new URL('../../vendor/karume/', import.meta.url).href

/**
 * A Karume directory adapter over one repo's files in the model folder: whole files and exact
 * byte ranges, read straight from the stick (HTTP range requests to webia-serve) or from a
 * picked folder or the browser's storage (File.slice). Nothing is copied.
 */
function adapter(model, repo) {
  const read = async (path, offset, length, signal) => {
    const full = `${repo}/${path}`
    if (model.store.kind === 'stick') {
      const headers = length === undefined ? undefined : {Range: `bytes=${offset}-${offset + length - 1}`}
      const r = await fetch(model.store.url(model, full), {headers, signal, cache: 'no-store'})
      if (!r.ok) throw new Error(`${full}: the stick answered ${r.status}`)
      const bytes = new Uint8Array(await r.arrayBuffer())
      if (length !== undefined && bytes.length !== length) throw new Error(`${full}: got ${bytes.length} bytes at ${offset}, wanted ${length}`)
      return bytes
    }
    const file = model.store.file(model, full)
    const part = length === undefined ? file : file.slice(offset, offset + length)
    const bytes = new Uint8Array(await part.arrayBuffer())
    if (length !== undefined && bytes.length !== length) throw new Error(`${full}: the file is shorter than expected`)
    return bytes
  }
  return {
    readFile: (path, {signal} = {}) => read(path, 0, undefined, signal),
    readFileRange: (path, offset, length, {signal} = {}) => read(path, offset, length, signal),
  }
}

/**
 * @param {{model: object, prompt: string, frames?: number, steps?: number, device: object,
 *   signal?: AbortSignal, onStatus?: (text: string) => void}} options
 * @returns {Promise<{frames: ImageData[], fps: number}>}
 */
export async function generateVideo({model, prompt, frames = 5, steps = 20, device, signal, onStatus = () => {}}) {
  if (!device.webgpu) throw new Error('Video needs WebGPU, which this browser does not have. Try Chrome, Edge or Safari 26.')
  const {Ti2vPipeline, frameToRgba, localDirectory} = await import(`${KARUME}karume.js`)
  // The files sit under <repo>/<path>; the main repo holds karume.json, others are cross-repo parts.
  const repos = [...new Set(model.files.map((f) => f.path.split('/').slice(0, 2).join('/')))]
  const crossRepo = Object.fromEntries(repos.filter((r) => r !== model.repo)
    .map((r) => [r, localDirectory(adapter(model, r), {label: `${model.name}: ${r}`})]))
  const source = localDirectory(adapter(model, model.repo), {label: `${model.name}: ${model.repo}`, crossRepo})

  onStatus('Opening the video model')
  const pipeline = await Ti2vPipeline.fromPretrained(source, {quant: model.quant ?? 'f16+dit8', signal})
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
  stream.getTracks().forEach(track => track.stop())
  return new Blob(chunks, {type: type.split(';')[0]})
}
