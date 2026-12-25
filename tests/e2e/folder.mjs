// Exercise the hosted write path against a private, disposable directory handle.
import assert from 'node:assert/strict'
import {open, cap} from './lib.mjs'
cap(60000)
const {ctx, page} = await open()
try {
  const result = await page.evaluate(async () => {
    const {laptopModels, importToFolder} = await import('./lib/gguf.js')
    const {FolderStore} = await import('./lib/library.js')
    const root = await navigator.storage.getDirectory()
    const handle = await root.getDirectoryHandle('picked', {create: true})
    const folder = new FolderStore({handle})
    const bytes = new Uint8Array(1024 * 1024)
    bytes.set([71, 71, 85, 70, 3, 0, 0, 0, 1])
    const [model] = await laptopModels([new File([bytes], 'example.gguf')])
    const save = async (abort = false) => {
      const ctl = new AbortController()
      try {
        await importToFolder(model, handle, ctl.signal, () => { if (abort) ctl.abort() })
        return 'saved'
      } catch (e) {
        return e.name === 'AbortError' ? 'cancelled' : e.message
      }
    }
    const cancel = await save(true)
    const partial = await folder.list()
    const saved = await save()
    const conflict = await save()
    const complete = await folder.list()
    return {cancel, partial, saved, conflict, complete: complete[0]?.complete}
  })
  console.log(result)
  assert.equal(result.cancel, 'cancelled')
  assert.deepEqual(result.partial, [])
  assert.equal(result.saved, 'saved')
  assert.match(result.conflict, /already exists/)
  assert.equal(result.complete, true)
} finally {
  await ctx.close()
}
process.exit(0)
