import {groupGguf, modelId, SPLIT} from './links.js'
import {kindOf} from './hf.js'
import {manifestOf} from './library.js'

export async function laptopModels(files) {
  const names = new Set()
  if (!files.length || files.length > 200) throw new Error('Choose 1 to 200 GGUF files.')
  for (const f of files) {
    const name = f.name.toLowerCase()
    if (!name.endsWith('.gguf') || /^[.]|[\\/:*?"<>|\x00]/.test(name) || names.has(name)) throw new Error('Choose uniquely named GGUF files.')
    names.add(name)
    const h = new DataView(await f.slice(0, 24).arrayBuffer())
    const tensors = h.byteLength === 24 ? Number(h.getBigUint64(8, true)) : 0
    if (!tensors || h.getUint32(0) !== 0x47475546 || ![2, 3].includes(h.getUint32(4, true)) ||
        h.getBigUint64(16, true) > (f.size - 24 - tensors * 24) / 12) {
      throw new Error(`Invalid or truncated GGUF header in ${f.name}.`)
    }
  }
  const {choices, projectors} = groupGguf(files.map(file => ({file, path: file.name, size: file.size})))
  if (!choices.length || projectors.length > 1 || (projectors.length && (choices.length !== 1 || SPLIT.test(projectors[0].path))) ||
      choices.flatMap(c => c.files).length + projectors.length !== files.length) {
    throw new Error('Choose a model with all its parts and at most one matching mmproj file.')
  }
  return choices.map(({label, files}) => {
    files.forEach(({path}, i) => {
      const match = SPLIT.exec(path)
      if (match ? Number(match[1]) !== i + 1 || Number(match[2]) !== files.length : files.length !== 1) {
        throw new Error(`Missing or inconsistent parts for ${label}. Select every shard together.`)
      }
    })
    const name = label.slice(0, -5)
    const kind = /lfm3[- ]omni/i.test(name) && projectors.length ? 'speak' : kindOf({name})
    return {name, id: 'local-' + modelId(name).replace(/[.]+$/, ''), engine: 'gguf', kind,
      vision: kind === 'chat' && !!projectors.length, files: [...files, ...projectors]}
  })
}

export const laptop = {
  kind: 'laptop', label: 'Computer · this session',
  blobs: model => model.files.map(f => f.file),
}

export function importToStick(model, signal, progress) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted()
    const xhr = new XMLHttpRequest()
    xhr.open('POST', '/api/import')
    xhr.responseType = 'json'
    xhr.upload.onprogress = e => progress(e.loaded, e.total)
    xhr.onload = () => xhr.status === 201 ? resolve() : reject(new Error(xhr.response?.error || 'Drive import failed.'))
    xhr.onerror = () => reject(new Error('Cannot reach Webia. Check the drive and restart the local server.'))
    xhr.onabort = () => reject(signal.reason)
    signal.addEventListener('abort', () => xhr.abort(), {once: true})
    xhr.send(new Blob([JSON.stringify(manifestOf(model)), '\n', ...laptop.blobs(model)]))
  })
}

export async function importToFolder(model, handle, signal, progress) {
  if (!handle || await handle.requestPermission({mode: 'readwrite'}) !== 'granted') throw new Error('Choose a writable models folder to save to the drive.')
  // Folder handles have no exclusive directory creation. Serialize saves across tabs.
  await navigator.locks.request('webia-import', {signal}, async () => {
    try {
      await handle.getDirectoryHandle(model.id)
      throw new Error('That destination already exists. Existing files were kept.')
    } catch (e) {
      if (e.name !== 'NotFoundError') throw e
    }
    const dir = await handle.getDirectoryHandle(model.id, {create: true})
    const total = model.files.reduce((sum, f) => sum + f.size, 0)
    let done = 0
    // A disconnected drive may retain this marker. Never guess a model from its partial files.
    for await (const name of dir.keys()) throw new Error(`Destination contains ${name}. Existing files were kept.`)
    const created = []
    const create = async name => {
      const file = await dir.getFileHandle(name, {create: true})
      created.push(name)
      return file
    }
    try {
      await create('import.part')
      for (const {file, path, size} of model.files) {
        signal.throwIfAborted()
        const target = await create(path)
        const stream = file.stream().pipeThrough(new TransformStream({transform(chunk, controller) {
          controller.enqueue(chunk)
          done += chunk.length
          progress(done, total)
        }}))
        await stream.pipeTo(await target.createWritable(), {signal})
        if ((await target.getFile()).size !== size) throw new Error('Incomplete file on drive.')
      }
      signal.throwIfAborted()
      const manifest = await create('webia.json')
      await new Blob([JSON.stringify(manifestOf(model))]).stream().pipeTo(await manifest.createWritable(), {signal})
      await dir.removeEntry('import.part')
    } catch (error) {
      try {
        for (const name of created.reverse()) await dir.removeEntry(name)
        await handle.removeEntry(model.id)
      } catch {
        // The drive may be gone. Leave the marker until all other files are removed.
      }
      throw error
    }
  })
}
