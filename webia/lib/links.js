// Model links: turn what someone pastes (a Hugging Face, ModelScope, GitHub or
// GitLab page, or a direct file link) into a list of downloadable GGUF files.
//
// What a browser page may read differs per host (checked 2026-11-26):
// - Hugging Face: listings and files both send CORS headers.
// - ModelScope: file links do; the repository file list does not, so that
//   list is read through webia-serve when Webia runs from a USB stick.
// - GitHub: the API and raw/LFS files do; release downloads do not, so those
//   go through webia-serve too.
// - GitLab: the API (including raw files) does; the /-/raw/ pages do not, so
//   links are rewritten to the API form.

/** The quant picked when a repository has several, best first. */
const QUANT_ORDER = ['Q4_K_M', 'Q4_K_S', 'Q4_0', 'IQ4_XS', 'IQ4_NL', 'Q5_K_M', 'Q5_K_S', 'Q5_0', 'Q6_K', 'Q8_0', 'Q3_K_L', 'Q3_K_M', 'IQ3_M', 'Q2_K', 'BF16', 'F16']

export const SPLIT = /-(\d{5})-of-(\d{5})\.gguf$/i

/**
 * Read a pasted link. Returns null when the text is not a model link.
 *
 * @param {string} input
 * @returns {null | {host: 'hf'|'modelscope'|'github'|'gitlab'|'url', repo?: string, ref?: string, path?: string,
 *   release?: string, url?: string}}
 */
export function parseLink(input) {
  const text = String(input ?? '').trim()
  if (!text || /\s/.test(text)) return null
  if (/^hf:/i.test(text)) return repoSpec('hf', text.slice(3))
  if (/^(ms|modelscope):/i.test(text)) return repoSpec('modelscope', text.replace(/^[a-z]+:/i, ''))
  if (/^gh:/i.test(text)) return repoSpec('github', text.slice(3))
  if (/^gl:/i.test(text)) return repoSpec('gitlab', text.slice(3))

  let url
  try {
    url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^www\./, '').toLowerCase()
  const parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent)

  if (host === 'huggingface.co' || host === 'hf.co' || host === 'hf-mirror.com') {
    if (parts[0] === 'datasets' || parts[0] === 'spaces' || parts.length < 2) return null
    const [owner, name, kind, ref, ...rest] = parts
    const link = {host: 'hf', repo: `${owner}/${name}`}
    if ((kind === 'blob' || kind === 'resolve' || kind === 'tree') && ref) {
      link.ref = ref
      if (rest.length && kind !== 'tree') link.path = rest.join('/')
    }
    return link
  }
  if (host === 'modelscope.cn' || host === 'modelscope.ai') {
    if (parts[0] !== 'models' || parts.length < 3) return null
    const [, owner, name, kind, ...rest] = parts
    const link = {host: 'modelscope', repo: `${owner}/${name}`}
    if (kind === 'resolve' && rest.length > 1) {
      link.ref = rest[0]
      link.path = rest.slice(1).join('/')
    } else if (kind === 'file' && rest[0] === 'view' && rest.length > 2) {
      link.ref = rest[1]
      link.path = rest.slice(2).join('/')
    }
    return link
  }
  if (host === 'raw.githubusercontent.com' || host === 'media.githubusercontent.com') {
    const p = host === 'media.githubusercontent.com' ? parts.slice(1) : parts
    if (p.length < 4) return null
    return {host: 'github', repo: `${p[0]}/${p[1]}`, ref: p[2], path: p.slice(3).join('/')}
  }
  if (host === 'github.com') {
    if (parts.length < 2) return null
    const [owner, name, kind, ...rest] = parts
    const link = {host: 'github', repo: `${owner}/${name.replace(/\.git$/, '')}`}
    if ((kind === 'blob' || kind === 'raw') && rest.length > 1) {
      link.ref = rest[0]
      link.path = rest.slice(1).join('/')
    } else if (kind === 'releases') {
      if (rest[0] === 'download' && rest.length > 2) {
        link.release = rest[1]
        link.path = rest.slice(2).join('/')
      } else if (rest[0] === 'tag' && rest[1]) {
        link.release = rest[1]
      } else {
        link.release = 'latest'
      }
    } else if (kind === 'tree' && rest[0]) {
      link.ref = rest[0]
    }
    return link
  }
  if (host === 'gitlab.com') {
    const dash = parts.indexOf('-')
    const project = (dash === -1 ? parts : parts.slice(0, dash)).join('/')
    if (project.split('/').length < 2) return null
    const link = {host: 'gitlab', repo: project.replace(/\.git$/, '')}
    if (dash !== -1) {
      const [kind, ref, ...rest] = parts.slice(dash + 1)
      if ((kind === 'blob' || kind === 'raw') && ref && rest.length) {
        link.ref = ref
        link.path = rest.join('/')
      } else if (kind === 'tree' && ref) {
        link.ref = ref
      } else if (kind === 'releases') {
        link.release = ref ?? 'latest'
      }
    }
    return link
  }
  if (/\.gguf$/i.test(url.pathname) && (url.protocol === 'https:' || url.protocol === 'http:')) {
    return {host: 'url', url: url.href, path: parts.at(-1)}
  }
  return null
}

function repoSpec(host, rest) {
  const m = /^([^@:\s]+?)(?:@([^:\s]+))?(?::(.+))?$/.exec(rest)
  if (!m || m[1].split('/').length < 2) return null
  return {host, repo: m[1].replace(/\/$/, ''), ...(m[2] && {ref: m[2]}), ...(m[3] && {pattern: m[3]})}
}

/** Whether text is a bare owner/repo, which the box treats as a Hugging Face repo. */
export const isBareRepo = (text) => /^[\w.-]+\/[\w.-]+$/.test(String(text).trim()) && !/\.\w{2,4}$/.test(text.trim())

/** The page to show for a link, for "open on Hugging Face" style buttons. */
export function pageOf(link) {
  switch (link.host) {
    case 'hf': return `https://huggingface.co/${link.repo}`
    case 'modelscope': return `https://modelscope.cn/models/${link.repo}`
    case 'github': return `https://github.com/${link.repo}`
    case 'gitlab': return `https://gitlab.com/${link.repo}`
    default: return link.url
  }
}

/** The direct download link of one file. */
export function fileUrl(link, path, ref) {
  const at = ref ?? link.ref
  const enc = (p) => p.split('/').map(encodeURIComponent).join('/')
  switch (link.host) {
    case 'hf': return `https://huggingface.co/${link.repo}/resolve/${encodeURIComponent(at ?? 'main')}/${enc(path)}`
    case 'modelscope': return `https://modelscope.cn/models/${link.repo}/resolve/${encodeURIComponent(at ?? 'master')}/${enc(path)}`
    case 'github': return `https://raw.githubusercontent.com/${link.repo}/${encodeURIComponent(at ?? 'HEAD')}/${enc(path)}`
    case 'gitlab': return `https://gitlab.com/api/v4/projects/${encodeURIComponent(link.repo)}/repository/files/${encodeURIComponent(path)}/raw?ref=${encodeURIComponent(at ?? 'HEAD')}&lfs=true`
    default: return link.url
  }
}

// A file in a GitHub repository is either stored as itself (served by raw.githubusercontent.com)
// or through Git LFS, where the tree holds a pointer of about 130 bytes and the real file is on
// media.githubusercontent.com. Each address answers 404 or the pointer for the other kind.
const LFS_POINTER = 1024
function githubFile(link, path, ref, size) {
  if (size === undefined || size < LFS_POINTER) {
    return {path, url: fileUrl(link, path, ref).replace('https://raw.githubusercontent.com/', 'https://media.githubusercontent.com/media/')}
  }
  return {path, size, url: fileUrl(link, path, ref)}
}

/** Whether a file name is a multimodal projector (images or audio in). */
export const isProjector = (name) => /(^|[/_-])mmproj[^/]*\.gguf$/i.test(name) || /mmproj/i.test(name.split('/').pop())

/** Quant tag of a file name, e.g. Q4_K_M. */
export function quantOf(name) {
  const base = name.split('/').pop().replace(SPLIT, '.gguf')
  const m = /(?:^|[-_.])((?:I?Q\d(?:_[A-Z0-9]+)*)|BF16|F16|F32)(?=[-_.])/i.exec(base)
  return m ? m[1].toUpperCase() : ''
}

/**
 * Group a repository's GGUF files into choices: one per quant (split files
 * joined), plus the projectors that go with them.
 *
 * @param {{path: string, size?: number, url: string, sha256?: string}[]} files
 * @returns {{choices: {label: string, quant: string, files: object[], size: number}[], projectors: object[]}}
 */
export function groupGguf(files) {
  const gguf = files.filter((f) => /\.gguf$/i.test(f.path))
  const projectors = gguf.filter((f) => isProjector(f.path))
  const models = gguf.filter((f) => !isProjector(f.path) && !/(^|\/)mtp-/i.test(f.path))
  const groups = new Map()
  for (const f of models) {
    const key = f.path.replace(SPLIT, '.gguf')
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(f)
  }
  const choices = [...groups].map(([key, parts]) => {
    parts.sort((a, b) => a.path.localeCompare(b.path))
    return {
      label: key.split('/').pop(),
      quant: quantOf(key),
      files: parts,
      size: parts.reduce((a, f) => a + (f.size ?? 0), 0),
    }
  })
  const rank = (c) => {
    const i = QUANT_ORDER.indexOf(c.quant)
    return i === -1 ? QUANT_ORDER.length : i
  }
  choices.sort((a, b) => rank(a) - rank(b) || a.size - b.size)
  projectors.sort((a, b) => projectorRank(a) - projectorRank(b))
  return {choices, projectors}
}

const projectorRank = (f) => (/q8_0/i.test(f.path) ? 0 : /f16/i.test(f.path) && !/bf16/i.test(f.path) ? 1 : /bf16/i.test(f.path) ? 2 : 3)

/**
 * List the GGUF files behind a link.
 *
 * @param {ReturnType<typeof parseLink>} link
 * @param {{server?: boolean, fetch?: typeof fetch}} [options] server: webia-serve is there to read and fetch for us
 * @returns {Promise<{name: string, page: string, ref?: string, licence?: string,
 *   files: {path: string, size?: number, url: string, sha256?: string}[], needsServer: boolean, note?: string}>}
 */
export async function listFiles(link, {server = false, fetch: get = globalThis.fetch} = {}) {
  const json = async (url, viaServer = false) => {
    const target = viaServer ? `/api/proxy?url=${encodeURIComponent(url)}` : url
    const r = await get(target, {headers: {Accept: 'application/json'}})
    if (r.status === 404) throw new Error('That repository or file was not found. Check the link.')
    if (r.status === 401 || r.status === 403) throw new Error('That repository is private or gated: open it on its website first, or pick another one.')
    if (!r.ok) throw new Error(`The site answered ${r.status}.`)
    return r.json()
  }
  const page = pageOf(link)
  const name = link.repo ?? link.path

  if (link.host === 'url') {
    return {name: link.path, page, files: [{path: link.path, url: link.url}], needsServer: false,
      note: 'A direct link: if your browser blocks it, start Webia from the USB stick and paste it again.'}
  }

  if (link.host === 'hf') {
    const info = await json(`https://huggingface.co/api/models/${link.repo}${link.ref ? `/revision/${encodeURIComponent(link.ref)}` : ''}?blobs=true`)
    const ref = info.sha ?? link.ref ?? 'main'
    let files = (info.siblings ?? []).filter((s) => /\.gguf$/i.test(s.rfilename)).map((s) => ({
      path: s.rfilename, size: s.size, url: fileUrl(link, s.rfilename, ref), ...(s.lfs?.sha256 && {sha256: s.lfs.sha256}),
    }))
    files = narrow(files, link)
    const licence = info.cardData?.license_name ?? info.cardData?.license
    return {name: link.repo, page, ref, licence: Array.isArray(licence) ? licence.join(', ') : licence, files, needsServer: false,
      gated: Boolean(info.gated), task: info.pipeline_tag}
  }

  if (link.host === 'modelscope') {
    const ref = link.ref ?? 'master'
    if (link.path) {
      return {name: link.repo, page, ref, files: [{path: link.path, url: fileUrl(link, link.path, ref)}], needsServer: false}
    }
    if (!server) {
      return {name: link.repo, page, ref, files: [], needsServer: true,
        note: 'ModelScope does not let a web page list a repository. Paste the link of one .gguf file, or start Webia from the USB stick.'}
    }
    const data = await json(`https://modelscope.cn/api/v1/models/${link.repo}/repo/files?Revision=${encodeURIComponent(ref)}&Recursive=true`, true)
    const list = data?.Data?.Files ?? []
    const files = narrow(list.filter((f) => f.Type !== 'tree' && /\.gguf$/i.test(f.Path)).map((f) => ({
      path: f.Path, size: f.Size, url: fileUrl(link, f.Path, ref), ...(f.Sha256 && {sha256: f.Sha256}),
    })), link)
    return {name: link.repo, page, ref, files, needsServer: false}
  }

  if (link.host === 'github') {
    if (link.release) {
      const tag = link.release === 'latest' ? 'latest' : `tags/${encodeURIComponent(link.release)}`
      const rel = await json(`https://api.github.com/repos/${link.repo}/releases/${tag}`)
      let files = (rel.assets ?? []).filter((a) => /\.gguf$/i.test(a.name)).map((a) => ({
        path: a.name, size: a.size, url: a.browser_download_url, ...(a.digest?.startsWith('sha256:') && {sha256: a.digest.slice(7)}),
      }))
      if (link.path) files = files.filter((f) => f.path === link.path)
      return {name: `${link.repo} ${rel.tag_name ?? ''}`.trim(), page, files, needsServer: !server,
        note: server ? undefined : 'GitHub release files can\'t be downloaded by a web page. Start Webia from the USB stick to fetch them, or download the file yourself and drop it on Webia.'}
    }
    const repoInfo = await json(`https://api.github.com/repos/${link.repo}`)
    const ref = link.ref ?? repoInfo.default_branch ?? 'main'
    if (link.path) {
      const enc = link.path.split('/').map(encodeURIComponent).join('/')
      const info = await json(`https://api.github.com/repos/${link.repo}/contents/${enc}?ref=${encodeURIComponent(ref)}`)
      return {name: link.repo, page, ref, files: [githubFile(link, link.path, ref, info.size)], needsServer: false}
    }
    const tree = await json(`https://api.github.com/repos/${link.repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`)
    let files = (tree.tree ?? []).filter((t) => t.type === 'blob' && /\.gguf$/i.test(t.path))
      .map((t) => githubFile(link, t.path, ref, t.size))
    let note
    if (!files.length) {
      // Most GitHub-hosted models are release files (repos cap files at 100 MB).
      try {
        const rel = await listFiles({...link, release: 'latest'}, {server, fetch: get})
        if (rel.files.length) return rel
      } catch {
        // no releases: fall through to "no GGUF files"
      }
      note = 'No .gguf files in this repository or its latest release.'
    }
    files = narrow(files, link)
    return {name: link.repo, page, ref, files, needsServer: false, note}
  }

  if (link.host === 'gitlab') {
    const id = encodeURIComponent(link.repo)
    if (link.release) {
      const rel = await json(`https://gitlab.com/api/v4/projects/${id}/releases/${link.release === 'latest' ? 'permalink/latest' : encodeURIComponent(link.release)}`)
      const files = (rel.assets?.links ?? []).filter((a) => /\.gguf$/i.test(a.name) || /\.gguf$/i.test(a.url)).map((a) => ({
        path: a.name.endsWith('.gguf') ? a.name : a.url.split('/').pop(), url: a.direct_asset_url ?? a.url,
      }))
      return {name: `${link.repo} ${rel.tag_name ?? ''}`.trim(), page, files, needsServer: !server,
        note: server ? undefined : 'GitLab release files may not allow web page downloads. If one fails, start Webia from the USB stick.'}
    }
    const project = await json(`https://gitlab.com/api/v4/projects/${id}`)
    const ref = link.ref ?? project.default_branch ?? 'main'
    if (link.path) {
      return {name: link.repo, page, ref, files: [{path: link.path, url: fileUrl(link, link.path, ref)}], needsServer: false}
    }
    const files = []
    for (let p = 1; p <= 10; p++) {
      const items = await json(`https://gitlab.com/api/v4/projects/${id}/repository/tree?recursive=true&per_page=100&page=${p}&ref=${encodeURIComponent(ref)}`)
      for (const t of items) {
        if (t.type === 'blob' && /\.gguf$/i.test(t.path)) files.push({path: t.path, url: fileUrl(link, t.path, ref)})
      }
      if (items.length < 100) break
    }
    return {name: link.repo, page, ref, files: narrow(files, link), needsServer: false}
  }
  throw new Error('Webia can\'t read that link.')
}

/** Keep the file a link points at (plus its projectors), or the ones a :pattern names. */
function narrow(files, link) {
  if (link.path) {
    const wanted = files.filter((f) => f.path === link.path)
    if (wanted.length) return [...wanted, ...files.filter((f) => isProjector(f.path) && f.path !== link.path)]
  }
  if (link.pattern) {
    const p = link.pattern.toLowerCase()
    const wanted = files.filter((f) => f.path.toLowerCase().includes(p))
    if (wanted.length) return [...wanted, ...files.filter((f) => isProjector(f.path) && !wanted.includes(f))]
  }
  return files
}

/** A folder-safe id for a model, from its repo and the quant chosen. */
export function modelId(repo, quant) {
  const base = String(repo).split('/').pop().replace(/-?gguf$/i, '')
  return `${base}${quant ? `-${quant}` : ''}`.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^[-.]+/, '').slice(0, 100) || 'model'
}
