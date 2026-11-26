// Writes downloaded model files into the browser's private storage (OPFS).
// A worker with a sync access handle is the one way every browser can write
// big files there (Safari has no createWritable on the main thread).

let handle = null
let at = 0

async function open(path) {
  let dir = await navigator.storage.getDirectory()
  dir = await dir.getDirectoryHandle('webia-models', {create: true})
  const parts = path.split('/')
  for (const p of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(p, {create: true})
  const file = await dir.getFileHandle(parts.at(-1), {create: true})
  handle = await file.createSyncAccessHandle()
  handle.truncate(0)
  at = 0
}

self.onmessage = async (e) => {
  const {id, op} = e.data
  try {
    if (op === 'open') await open(e.data.path)
    else if (op === 'write') {
      const data = e.data.data
      let off = 0
      while (off < data.length) off += handle.write(data.subarray(off), {at: at + off})
      at += data.length
    } else if (op === 'close') {
      handle.flush()
      handle.close()
      handle = null
    } else if (op === 'abort') {
      handle?.close()
      handle = null
    }
    self.postMessage({id})
  } catch (err) {
    self.postMessage({id, error: err?.name === 'QuotaExceededError' ? 'This browser has no more room for models. Delete one, or use a USB stick.' : String(err?.message ?? err)})
  }
}
