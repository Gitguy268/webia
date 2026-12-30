// What this browser can do, checked once at start.

// The smallest wasm module with a 64-bit memory: valid only where memory64 works.
const MEMORY64 = new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 5, 3, 1, 4, 1])

export async function detect() {
  const ua = navigator.userAgent
  const browser = /Firefox\//.test(ua) ? 'Firefox' : /Edg\//.test(ua) ? 'Edge' : navigator.brave ? 'Brave'
    : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'this browser'
  let gpu = null
  if (navigator.gpu) {
    try {
      const adapter = await navigator.gpu.requestAdapter()
      if (adapter) gpu = {name: adapter.info?.description || adapter.info?.vendor || 'GPU', f16: adapter.features.has('shader-f16')}
    } catch {
      gpu = null
    }
  }
  let memory64 = false
  try {
    memory64 = WebAssembly.validate(MEMORY64)
  } catch {
    memory64 = false
  }
  return {
    browser,
    gpu,
    webgpu: Boolean(gpu),
    threads: globalThis.crossOriginIsolated === true,
    memory64,
    jspi: typeof WebAssembly.Suspending === 'function',
    memory: navigator.deviceMemory,
    cores: navigator.hardwareConcurrency ?? 4,
    folderWrite: typeof window.showDirectoryPicker === 'function',
    opfs: Boolean(navigator.storage?.getDirectory),
    mic: Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder),
    fileUrl: location.protocol === 'file:',
  }
}

/** Whether llama.cpp gets the modern (64-bit, WebGPU) build here, or the older 32-bit one with a ~2 GB limit. */
export const modernWasm = (d) => d.memory64 && d.jspi

export function tasks(model) {
  if (model.files?.some(f => /lvw[-_ ]answer.*\.gguf$/i.test(f.path))) return ['answer']
  const kind = model.kind ?? 'chat'
  if (model.engine === 'gguf' && /lfm3[- ]omni/i.test(model.name)) {
    return model.files.some(f => /mmproj/i.test(f.path)) ? ['chat', 'hear', 'speak'] : ['chat']
  }
  return [kind, ...(kind === 'chat' && model.vision ? ['vision'] : []), ...(model.audio && kind !== 'hear' ? ['hear'] : [])]
}

export function configuration(device, model, task, {backend, runner, native}) {
  const size = model.files.reduce((sum, f) => sum + (f.size || 0), 0)
  const gguf = ['gguf', 'omni'].includes(model.engine ?? 'gguf')
  const omni = task !== 'answer' && (model.engine === 'omni' || runner === 'omni')
  const local = task === 'chat' && gguf && model.engine !== 'omni' && runner === 'native' &&
    (model.store?.kind === 'stick' || (native === 'strata' && model.store?.kind !== 'laptop'))
  const engine = local ? native : gguf ? omni ? 'omni' : 'wllama' : model.engine
  const gpu = device.webgpu && backend !== 'cpu' && (!gguf || modernWasm(device)) &&
    (backend === 'webgpu' || ((task !== 'music' || model.needsGpu) && (!gguf || device.browser !== 'Firefox')))
  const memory = device.memory
  const context = memory <= 2 ? 1024 : memory <= 4 || size > 3e9 ? 2048 : 4096
  const threads = device.threads ? Math.max(1, Math.min(8, device.cores - 1)) : 1
  let warning = ''
  if (model.complete === false || !model.files.length) warning = 'Incomplete model'
  else if (!local && gguf && (!modernWasm(device) || (omni && !gpu)) && size > 2e9) warning = 'Exceeds the 2 GB browser limit'
  // Some browsers cap deviceMemory at 8 GB even on larger machines.
  else if (!local && memory && ((memory !== 8 && size > memory * 9e8) || (memory < 8 && task === 'video'))) warning = 'Too large for available memory'
  else if (omni && gguf && !device.threads) warning = 'omni.cpp needs browser isolation'
  else if (task === 'hear' && !device.threads && !omni) warning = 'Transcription needs browser isolation'
  else if (!gpu && (task === 'video' || (model.needsGpu && backend !== 'cpu'))) warning = 'Requires WebGPU'
  else if (task === 'video' && !device.gpu?.f16) warning = 'Requires WebGPU shader-f16'
  return {engine, backend: local ? 'native' : gpu ? 'webgpu' : 'cpu', context, threads, warning}
}
