// Real network check of pasted links on each host. Needs webia-serve on :7377
// (for ModelScope listings and GitHub release downloads). node tests/live/links.mjs
import {parseLink, listFiles, groupGguf} from '../../webia/lib/links.js'

const SERVE = process.env.SERVE ?? 'http://localhost:7377'
const ORIGIN = 'http://localhost:8000' // a plain web page somewhere else
const viaServer = (url, opts) => fetch(String(url).startsWith('/') ? SERVE + url : url, opts)
let failed = 0

/** The first 4 bytes and the CORS header, as a browser page would get them. */
async function peek(url) {
  const r = await fetch(url, {headers: {Range: 'bytes=0-3', Origin: ORIGIN}})
  const bytes = new Uint8Array(await r.arrayBuffer()).slice(0, 4)
  const cors = r.headers.get('access-control-allow-origin')
  return {status: r.status, magic: new TextDecoder().decode(bytes), cors: cors === '*' || cors === ORIGIN}
}

async function check(label, input, {server = false, gguf = true, wantNeedsServer = false} = {}) {
  try {
    const link = parseLink(input)
    const info = await listFiles(link, {server, fetch: viaServer})
    if (wantNeedsServer) {
      const ok = info.needsServer && info.files.length === 0 && info.note
      console.log(ok ? 'ok  ' : 'FAIL', label, '-> says it needs the stick:', info.note)
      failed += ok ? 0 : 1
      return
    }
    const file = gguf ? groupGguf(info.files).choices[0]?.files[0] : info.files[0]
    if (!file) throw new Error(`no file (${info.note ?? 'empty listing'})`)
    const p = await peek(file.url)
    const ok = p.status < 300 && (!gguf || p.magic === 'GGUF') && p.cors
    console.log(ok ? 'ok  ' : 'FAIL', label, `-> ${info.files.length} file(s), picked ${file.path} (${p.status}, ${JSON.stringify(p.magic)}, CORS ${p.cors ? 'yes' : 'no'})`)
    failed += ok ? 0 : 1
  } catch (e) {
    console.log('FAIL', label, '->', e.message)
    failed++
  }
}

await check('Hugging Face repo', 'https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF')
await check('ModelScope file link', 'https://modelscope.cn/models/Qwen/Qwen2.5-0.5B-Instruct-GGUF/resolve/master/qwen2.5-0.5b-instruct-q4_k_m.gguf')
await check('ModelScope repo without the stick', 'https://modelscope.cn/models/Qwen/Qwen2.5-0.5B-Instruct-GGUF', {wantNeedsServer: true})
await check('ModelScope repo with the stick', 'https://modelscope.cn/models/Qwen/Qwen2.5-0.5B-Instruct-GGUF', {server: true})
await check('GitHub file link', 'https://github.com/ggml-org/llama.cpp/blob/master/models/ggml-vocab-bert-bge.gguf')
await check('GitHub repo', 'https://github.com/ggml-org/llama.cpp')
await check('GitLab file link (rewritten to the API)', 'https://gitlab.com/gitlab-org/gitlab-runner/-/blob/main/README.md', {gguf: false})

// The stick's server downloads a GitHub release file, which a page can't.
const assets = await (await fetch('https://api.github.com/repos/ggml-org/llama.cpp/releases?per_page=10')).json()
const asset = assets.flatMap((r) => r.assets).find((a) => /-ui\.tar\.gz$/.test(a.name))
const direct = await peek(asset.browser_download_url)
const start = await fetch(`${SERVE}/api/download`, {method: 'POST', body: JSON.stringify({id: 'livecheck', files: [{url: asset.browser_download_url, path: asset.name, size: asset.size}]})})
const {job} = await start.json()
let state = 'running'
for (let i = 0; i < 240 && state === 'running'; i++) {
  await new Promise((r) => setTimeout(r, 500))
  state = (await (await fetch(`${SERVE}/api/jobs`)).json()).find((j) => j.id === job)?.state
}
await fetch(`${SERVE}/api/models/livecheck`, {method: 'DELETE'})
const ok = !direct.cors && state === 'done'
console.log(ok ? 'ok  ' : 'FAIL', `GitHub release file (${(asset.size / 1e6).toFixed(1)} MB) -> page blocked: ${!direct.cors}, stick download: ${state}`)
failed += ok ? 0 : 1
process.exit(failed)
