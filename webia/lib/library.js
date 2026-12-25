// Where models live. Every place uses the same layout, so a stick filled by one
// way works with the others:
//
//   models/<id>/webia.json      what the model is (name, kind, engine, files)
//   models/<id>/<files>         the model files
//   models/<anything>.gguf      a loose GGUF someone copied over by hand
//
// The places:
// - stick:   webia-serve is running from the USB stick; files come over
//            localhost and downloads land on the stick.
// - folder:  the person picked the stick's models folder. Files are read from
//            it directly (never copied). Chromium can also write to it.
// - browser: the browser's own private storage (OPFS), when there is no stick.

import {Sha256} from './sha256.js'

/** A model's manifest written next to its files. */
export function manifestOf(model) {
  const {id, name, kind, engine, files, licence, vision, audio, repo, host, commit, page, does, needsGpu, quant} = model
  // streamed: files the engine fetches itself when the model is not on the stick (see engines/zonos3.js)
  return {
    webia: 1, id, name, kind, engine, licence, vision, audio, repo, host, commit, page, does, needsGpu, quant,
    files: files.map(({path, size, sha256, streamed}) => ({path, size, sha256, streamed})),
    zonosCommit: model.zonosCommit,
    added: new Date().toISOString(),
  }
}

/** Turn listed files (path relative to the models folder, size) into models. */
export function modelsFromFiles(entries, readManifest) {
  return (async () => {
    const byFolder = new Map()
    const loose = []
    for (const e of entries) {
      const parts = e.path.split('/')
      if (parts.some((p) => p.startsWith('.'))) continue
      if (parts.length === 1) {
        if (/\.gguf$/i.test(e.path)) loose.push(e)
        continue
      }
      const folder = parts[0]
      if (!byFolder.has(folder)) byFolder.set(folder, [])
      byFolder.get(folder).push({...e, path: parts.slice(1).join('/')})
    }
    const out = []
    for (const [folder, files] of byFolder) {
      if (files.some(f => f.path === 'import.part')) continue
      const manifestFile = files.find((f) => f.path === 'webia.json')
      const rest = files.filter((f) => f.path !== 'webia.json' && !f.path.endsWith('.part') && !f.path.endsWith('.crswap'))
      let manifest = null
      if (manifestFile) {
        try {
          manifest = await readManifest(folder, manifestFile)
        } catch {
          manifest = null
        }
      }
      if (manifest) {
        // Only complete models count: every listed file present.
        const have = new Map(rest.map((f) => [f.path, f]))
        const complete = (manifest.files ?? []).every((f) => f.streamed || have.has(f.path) && (!f.size || have.get(f.path).size === f.size))
        out.push({...manifest, id: folder, base: folder, complete,
          files: (manifest.files ?? []).map((f) => ({...f, size: have.get(f.path)?.size ?? f.size}))})
      } else {
        const gguf = rest.filter((f) => /\.gguf$/i.test(f.path))
        if (!gguf.length) continue
        const projector = gguf.find((f) => /mmproj/i.test(f.path))
        const main = gguf.filter((f) => f !== projector)
        if (!main.length) continue
        out.push({id: folder, base: folder, name: folder, kind: 'chat', engine: 'gguf', complete: true,
          vision: Boolean(projector), files: [...main, ...(projector ? [projector] : [])], guessed: true})
      }
    }
    for (const f of loose) {
      out.push({id: f.path, base: '', name: f.path.replace(/\.gguf$/i, ''), kind: 'chat', engine: 'gguf', complete: true,
        files: [{path: f.path, size: f.size}], guessed: true})
    }
    return out.sort((a, b) => a.name.localeCompare(b.name))
  })()
}

const joinPath = (model, path) => (model.base ? `${model.base}/${path}` : path)

/** Fetch with progress, as a stream of chunks. */
async function* download(url, {signal, onBytes}) {
  const r = await fetch(url, {signal, mode: 'cors'})
  if (!r.ok) throw new Error(`Download failed: the site answered ${r.status}.`)
  const reader = r.body.getReader()
  let n = 0
  for (;;) {
    const {done, value} = await reader.read()
    if (done) break
    n += value.length
    onBytes(n)
    yield value
  }
}

function checkFile(file, got, hash) {
  if (file.size && got !== file.size) throw new Error(`${file.path} is ${got} bytes, expected ${file.size}. Try the download again.`)
  if (file.sha256 && hash && hash.hex() !== file.sha256) throw new Error(`${file.path} did not match its checksum. Try the download again.`)
}

/** The stick, through webia-serve. */
export class StickStore {
  kind = 'stick'
  label = 'USB stick'
  writable = true

  constructor(info) {
    this.info = info
  }

  static async detect() {
    try {
      const r = await fetch('/api/info', {cache: 'no-store'})
      if (!r.ok || !r.headers.get('X-Webia')) return null
      return new StickStore(await r.json())
    } catch {
      return null
    }
  }

  async list() {
    const r = await fetch('/api/models', {cache: 'no-store'})
    const items = (await r.json()) ?? []
    const entries = []
    for (const m of items) {
      for (const f of m.files) entries.push(f)
      if (m.manifest) entries.push({path: `${m.id}/webia.json`, manifest: m.manifest})
    }
    return modelsFromFiles(entries, async (_, f) => f.manifest)
  }

  url(model, path) {
    return `/models/${joinPath(model, path).split('/').map(encodeURIComponent).join('/')}`
  }

  async response(model, path, signal) {
    const r = await fetch(this.url(model, path), {signal, cache: 'no-store'})
    if (!r.ok) throw new Error(`Could not read ${path} from the stick.`)
    return r
  }

  /** The files of a GGUF model as Blobs, read over localhost. */
  async blobs(model, paths, onProgress = () => {}, signal) {
    const total = paths.reduce((a, p) => a + (model.files.find((f) => f.path === p)?.size ?? 0), 0)
    let before = 0
    const out = []
    for (const p of paths) {
      const r = await this.response(model, p, signal)
      const chunks = []
      const reader = r.body.getReader()
      for (;;) {
        const {done, value} = await reader.read()
        if (done) break
        chunks.push(value)
        before += value.length
        onProgress(before, total)
      }
      out.push(new Blob(chunks))
    }
    return out
  }

  async add(model, {onProgress = () => {}, signal} = {}) {
    const r = await fetch('/api/download', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({id: model.id, manifest: manifestOf(model), files: model.files.map(({url, path, size, sha256}) => ({url, path, size, sha256}))}),
    })
    const body = await r.json()
    if (!r.ok) throw new Error(body.error ?? `The stick answered ${r.status}.`)
    const job = body.job
    const cancel = () => fetch(`/api/jobs/${job}`, {method: 'DELETE'}).catch(() => {})
    if (signal?.aborted) cancel()
    else signal?.addEventListener('abort', cancel, {once: true})
    for (;;) {
      await new Promise((res) => setTimeout(res, 500))
      const jobs = await (await fetch('/api/jobs', {cache: 'no-store'})).json()
      const j = jobs.find((x) => x.id === job)
      if (!j) throw new Error('The download disappeared. Is Webia still running on the stick?')
      onProgress(j.done, j.total || model.size || 0, j.file)
      if (j.state === 'done') return
      if (j.state === 'cancelled') throw new DOMException('Download cancelled', 'AbortError')
      if (j.state === 'failed') throw new Error(j.error)
    }
  }

  async remove(model) {
    const r = await fetch(`/api/models/${encodeURIComponent(model.id)}`, {method: 'DELETE'})
    if (!r.ok) throw new Error((await r.json()).error ?? 'Could not delete it.')
  }
}

/** A folder the person picked: File objects, plus a handle where the browser can write. */
export class FolderStore {
  kind = 'folder'

  /**
   * @param {{files?: File[], handle?: FileSystemDirectoryHandle}} source
   */
  constructor({files, handle}) {
    this.handle = handle ?? null
    this.files = new Map()
    this.writable = Boolean(handle)
    this.label = handle ? `Folder “${handle.name}”` : 'Picked folder'
    if (files) {
      for (const f of files) {
        // webkitRelativePath starts with the picked folder's own name.
        const rel = (f.webkitRelativePath || f.name).split('/').slice(1).join('/') || f.name
        this.files.set(rel, f)
      }
      const top = files[0]?.webkitRelativePath?.split('/')[0]
      if (top) this.label = `Folder “${top}”`
    }
  }

  async refresh() {
    if (!this.handle) return
    this.files = new Map()
    const walk = async (dir, prefix, depth) => {
      for await (const [name, entry] of dir.entries()) {
        if (name.startsWith('.')) continue
        if (entry.kind === 'file') this.files.set(prefix + name, await entry.getFile())
        else if (depth < 8) await walk(entry, `${prefix}${name}/`, depth + 1)
      }
    }
    await walk(this.handle, '', 0)
  }

  async list() {
    await this.refresh()
    const entries = [...this.files].map(([path, f]) => ({path, size: f.size, file: f}))
    return modelsFromFiles(entries, async (_, e) => JSON.parse(await e.file.text()))
  }

  file(model, path) {
    const f = this.files.get(joinPath(model, path))
    if (!f) throw new Error(`${path} is missing from the folder.`)
    return f
  }

  async response(model, path) {
    return new Response(this.file(model, path))
  }

  async blobs(model, paths) {
    return paths.map((p) => this.file(model, p))
  }

  async add(model, {onProgress = () => {}, signal} = {}) {
    if (!this.handle) throw new Error('This browser can only read the picked folder, not write to it.')
    if ((await this.handle.queryPermission?.({mode: 'readwrite'})) !== 'granted') {
      if ((await this.handle.requestPermission?.({mode: 'readwrite'})) !== 'granted') throw new Error('Webia needs permission to save into the folder.')
    }
    const dir = await this.handle.getDirectoryHandle(model.id, {create: true})
    const total = model.files.filter((f) => !f.streamed).reduce((a, f) => a + (f.size ?? 0), 0)
    let before = 0
    for (const file of model.files.filter((f) => !f.streamed)) {
      let target = dir
      const parts = file.path.split('/')
      for (const p of parts.slice(0, -1)) target = await target.getDirectoryHandle(p, {create: true})
      const fh = await target.getFileHandle(parts.at(-1), {create: true})
      const w = await fh.createWritable()
      const hash = file.sha256 ? new Sha256() : null
      let got = 0
      try {
        for await (const chunk of download(file.url, {signal, onBytes: (n) => onProgress(before + n, total, file.path)})) {
          hash?.update(chunk)
          got += chunk.length
          await w.write(chunk)
        }
        checkFile(file, got, hash)
        await w.close()
      } catch (e) {
        await w.abort().catch(() => {})
        throw e
      }
      before += got
    }
    const mf = await dir.getFileHandle('webia.json', {create: true})
    const w = await mf.createWritable()
    await w.write(JSON.stringify(manifestOf(model), null, 2))
    await w.close()
  }

  async remove(model) {
    if (!this.handle) throw new Error('Delete it from the folder yourself: this browser can only read it.')
    await this.handle.removeEntry(model.base || model.id, {recursive: true})
  }
}

/** The browser's private storage (OPFS). Written from a worker, which every browser supports. */
export class BrowserStore {
  kind = 'browser'
  label = 'This browser'
  writable = true

  static supported() {
    return typeof navigator !== 'undefined' && Boolean(navigator.storage?.getDirectory)
  }

  async root() {
    const top = await navigator.storage.getDirectory()
    return top.getDirectoryHandle('webia-models', {create: true})
  }

  async list() {
    const root = await this.root()
    const entries = []
    const walk = async (dir, prefix, depth) => {
      for await (const [name, entry] of dir.entries()) {
        if (entry.kind === 'file') {
          const f = await entry.getFile()
          entries.push({path: prefix + name, size: f.size, file: f})
        } else if (depth < 8) await walk(entry, `${prefix}${name}/`, depth + 1)
      }
    }
    await walk(root, '', 0)
    this.files = new Map(entries.map((e) => [e.path, e.file]))
    return modelsFromFiles(entries, async (_, e) => JSON.parse(await e.file.text()))
  }

  file(model, path) {
    const f = this.files?.get(joinPath(model, path))
    if (!f) throw new Error(`${path} is missing from this browser's storage.`)
    return f
  }

  async response(model, path) {
    return new Response(this.file(model, path))
  }

  async blobs(model, paths) {
    return paths.map((p) => this.file(model, p))
  }

  async add(model, {onProgress = () => {}, signal} = {}) {
    navigator.storage.persist?.().catch(() => {}) // not awaited: Firefox would wait on a prompt
    const worker = new Worker(new URL('./opfs-writer.js', import.meta.url), {type: 'module'})
    const call = (msg, transfer = []) => new Promise((resolve, reject) => {
      const id = Math.random()
      const on = (e) => {
        if (e.data.id !== id) return
        worker.removeEventListener('message', on)
        e.data.error ? reject(new Error(e.data.error)) : resolve(e.data)
      }
      worker.addEventListener('message', on)
      worker.postMessage({...msg, id}, transfer)
    })
    const total = model.files.filter((f) => !f.streamed).reduce((a, f) => a + (f.size ?? 0), 0)
    let before = 0
    try {
      for (const file of model.files.filter((f) => !f.streamed)) {
        const path = `${model.id}/${file.path}`
        await call({op: 'open', path})
        const hash = file.sha256 ? new Sha256() : null
        let got = 0
        // Batch small network chunks into 8 MB writes.
        let pending = []
        let pendingBytes = 0
        const flush = async () => {
          if (!pendingBytes) return
          const buf = new Uint8Array(pendingBytes)
          let at = 0
          for (const c of pending) {
            buf.set(c, at)
            at += c.length
          }
          pending = []
          pendingBytes = 0
          await call({op: 'write', data: buf}, [buf.buffer])
        }
        for await (const chunk of download(file.url, {signal, onBytes: (n) => onProgress(before + n, total, file.path)})) {
          hash?.update(chunk)
          got += chunk.length
          pending.push(chunk)
          pendingBytes += chunk.length
          if (pendingBytes >= 8 << 20) await flush()
        }
        await flush()
        await call({op: 'close'})
        checkFile(file, got, hash)
        before += got
      }
      const text = new TextEncoder().encode(JSON.stringify(manifestOf(model), null, 2))
      await call({op: 'open', path: `${model.id}/webia.json`})
      await call({op: 'write', data: text}, [text.buffer])
      await call({op: 'close'})
    } catch (e) {
      await call({op: 'abort'}).catch(() => {})
      await this.remove(model).catch(() => {})
      throw e
    } finally {
      worker.terminate()
    }
  }

  async remove(model) {
    const root = await this.root()
    await root.removeEntry(model.base || model.id, {recursive: true})
  }
}

/** Free and used space for the browser's own storage. */
export async function browserSpace() {
  try {
    const {quota, usage} = await navigator.storage.estimate()
    return {free: quota - usage, used: usage}
  } catch {
    return null
  }
}
