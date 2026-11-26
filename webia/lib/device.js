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
    cores: navigator.hardwareConcurrency ?? 4,
    folderWrite: typeof window.showDirectoryPicker === 'function',
    opfs: Boolean(navigator.storage?.getDirectory),
    mic: Boolean(navigator.mediaDevices?.getUserMedia),
    fileUrl: location.protocol === 'file:',
  }
}

/** Whether llama.cpp gets the modern (64-bit, WebGPU) build here, or the older 32-bit one with a ~2 GB limit. */
export const modernWasm = (d) => d.memory64 && d.jspi
