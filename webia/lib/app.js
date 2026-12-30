// Webia's page: one conversation, with a tool for each request.

import {answerPrompt, citedParts} from './answer.js'
import {detect, modernWasm, tasks, configuration} from './device.js'
import {laptop, laptopModels, importToFolder, importToStick} from './gguf.js'
import {READY} from './catalog-data.js'
import {StickStore, FolderStore, BrowserStore, browserSpace} from './library.js'
import {parseLink, isBareRepo, listFiles, groupGguf, modelId} from './links.js'
import {searchHub, short, kindOf} from './hf.js'
import {formatSize, encodeWav} from './audio.js'
import * as wllama from './engines/llm.js'
import * as omni from './engines/omni.js'
import * as native from './engines/native.js'

const $ = (s, root = document) => root.querySelector(s)
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue
    if (k === 'class') n.className = v
    else if (k === 'text') n.textContent = v
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v)
    else n.setAttribute(k, v === true ? '' : v)
  }
  for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) n.append(kid)
  return n
}

// GGUF models run on llama.cpp (wllama) or omni.cpp, both in the tab; `llm` is the one in use.
let llm = wllama

const prompts = {
  chat: 'Message Webia',
  answer: 'Search the web via local Retrofind',
  hear: 'Attach audio to transcribe',
  speak: 'Enter text to read aloud',
  image: 'Describe a picture',
  music: 'Describe some music',
  video: 'Describe a short video',
}
const KIND_NAMES = {answer: 'LvW-Answer GGUF', chat: 'chat', vision: 'vision', hear: 'transcription', speak: 'speech', image: 'image', music: 'music', video: 'video'}

// Video lengths offered, with the time a MacBook Air M4 needs (measured for 5 frames, scaled for the rest).
const VIDEO_LENGTHS = [
  {frames: 5, label: '5 frames, about 17 min on a fast laptop'},
  {frames: 9, label: '9 frames, about 25 min'},
  {frames: 17, label: '17 frames, about 40 min'},
]

const prefs = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(`webia.${key}`)
      return v === null ? fallback : JSON.parse(v)
    } catch {
      return fallback
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`webia.${key}`, JSON.stringify(value))
    } catch {
      // private window: the choice lasts this visit only
    }
  },
}

const state = {
  device: null,
  stores: {stick: null, folder: null, browser: BrowserStore.supported() ? new BrowserStore() : null},
  place: null, // the store downloads go to
  models: [],
  session: [],
  voice: prefs.get('voice', ''),
  backend: prefs.get('backend', 'auto'),
  runner: prefs.get('runner', 'auto'), // wllama | omni | native
  native: prefs.get('native', 'mistralrs'), // which native engine, when runner is native
  picked: {...prefs.get('picked', {})}, // mode -> "store:id"
  history: [], // chat messages for the model
  attachment: null, // {kind: 'image'|'audio', name, data: ArrayBuffer, url}
  running: null, // AbortController of the current answer
  videoFrames: prefs.get('videoFrames', 5),
  // Magenta RealTime: part, length and the three guidance strengths.
  magenta: {role: '', seconds: 10, style: 1.4, audio: 0.6, roleCfg: 3.6, ...prefs.get('magenta', {})},
  download: null, // AbortController of the current download
}

/* ---------- start ---------- */

async function start() {
  if (location.protocol === 'file:') return
  state.device = await detect()
  state.stores.stick = await StickStore.detect()
  if (!state.stores.stick && !state.device.threads) await isolate()
  await restoreFolder()
  choosePlace()
  const engines = state.stores.stick ? await native.engines() : []
  for (const opt of $('#native').options) {
    const engine = engines?.find(e => e.name === opt.value)
    opt.disabled = !engine?.supported || !!engine.needs
    if (engine?.needs) opt.textContent += ' · needs ' + engine.needs
  }
  $('#runner option[value=native]').disabled = !$('#native option:enabled')
  $('#backend option[value=webgpu]').disabled = !state.device.webgpu
  for (const key of ['backend', 'runner', 'native']) {
    const select = $('#' + key)
    const allowed = [...select.options].filter(o => !o.disabled)
    if (!allowed.some(o => o.value === state[key])) state[key] = allowed[0]?.value
    select.value = state[key]
  }
  $('#native-pick').hidden = state.runner !== 'native'
  if (!VIDEO_LENGTHS.some(v => v.frames === state.videoFrames)) state.videoFrames = 5
  for (const v of VIDEO_LENGTHS) $('#length').append(el('option', {value: v.frames, text: v.label, selected: v.frames === state.videoFrames}))
  $('#tool option[value=answer]').disabled = !state.stores.stick
  wire()
  await refreshModels()
  const params = new URLSearchParams(location.search)
  if (params.get('models') !== null) openModels()
}

/**
 * Hosted Webia (not from the stick): a service worker adds the headers that
 * turn on wasm threads. They apply from the next load, so reload once.
 */
async function isolate() {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return
  try {
    await navigator.serviceWorker.register('sw.js')
    await navigator.serviceWorker.ready
    if (!navigator.serviceWorker.controller && !sessionStorage.getItem('webia.isolating')) {
      sessionStorage.setItem('webia.isolating', '1')
      location.reload()
    }
  } catch {
    // Threads stay off: chat still works, on one thread.
  }
}

/* ---------- places (where models are kept) ---------- */

const DB = 'webia'
function idb(op) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1)
    open.onupgradeneeded = () => open.result.createObjectStore('kv')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const tx = open.result.transaction('kv', 'readwrite')
      const req = op(tx.objectStore('kv'))
      tx.oncomplete = () => resolve(req?.result)
      tx.onerror = () => reject(tx.error)
    }
  })
}

async function restoreFolder() {
  try {
    const handle = await idb((s) => s.get('folder'))
    if (!handle) return
    state.savedHandle = handle
    if ((await handle.queryPermission?.({mode: 'read'})) === 'granted') {
      state.stores.folder = new FolderStore({handle})
    }
  } catch {
    // IndexedDB off (private window) or no handle: pick again.
  }
}

async function pickFolder() {
  if (state.savedHandle && !state.stores.folder) {
    // Reconnect the stick folder picked last time.
    try {
      if ((await state.savedHandle.requestPermission({mode: 'read'})) === 'granted') {
        state.stores.folder = new FolderStore({handle: state.savedHandle})
        choosePlace()
        await refreshModels()
        return
      }
    } catch {
      // fall through to a new pick
    }
  }
  if (window.showDirectoryPicker) {
    try {
      const handle = await window.showDirectoryPicker({id: 'webia-models', mode: 'read'})
      state.stores.folder = new FolderStore({handle})
      state.savedHandle = handle
      idb((s) => s.put(handle, 'folder')).catch(() => {})
      choosePlace()
      await refreshModels()
    } catch (e) {
      if (e?.name !== 'AbortError') toastError(e)
    }
    return
  }
  $('#folder-input').click()
}

function choosePlace(kind) {
  const order = [kind, 'stick', 'folder', 'browser'].filter(Boolean)
  for (const k of order) {
    const store = state.stores[k]
    if (store && store.writable) {
      state.place = store
      return
    }
  }
  state.place = null
}

function placeName(store) {
  if (!store) return 'nowhere'
  return {laptop: laptop.label, stick: 'the USB stick', folder: store.label, browser: 'this browser'}[store.kind]
}

/* ---------- models ---------- */

const keyOf = (m) => `${m.store.kind}:${m.id}`

async function refreshModels() {
  const all = []
  const warnings = []
  const available = []
  for (const store of Object.values(state.stores)) {
    if (!store) continue
    try {
      for (const m of await store.list()) all.push({...m, store})
      if (store.writable) available.push(store)
    } catch (e) {
      warnings.push(`Cannot read ${store.label}. Reconnect it and reopen Models.`)
      console.warn(store.label, e)
    }
  }
  state.warnings = warnings
  if (!available.includes(state.place)) state.place = available[0] ?? null
  state.models = all.concat(state.session)
  renderStatus()
  if ($('#models').open) renderModels()
}

function task() {
  return state.attachment?.kind === 'image' ? 'vision' : $('#tool').value
}

const config = (model, role = task()) => configuration(state.device, model, role, state)

function currentModel(role = task()) {
  const list = state.models.filter(m => tasks(m).includes(role) && !config(m, role).warning)
  return list.find(m => keyOf(m) === state.picked[role]) ??
    list.find(m => m.kind === role) ?? list.find(m => keyOf(m) === state.picked.chat) ?? list[0]
}

function pickModel(model, role = model.kind) {
  state.picked[role] = keyOf(model)
  if (model.store !== laptop) prefs.set('picked', {...prefs.get('picked', {}), [role]: keyOf(model)})
  renderStatus()
}

function summary(model) {
  const c = config(model)
  const loaded = llm.loaded()
  const label = {wllama: 'llama.cpp', omni: 'omni.cpp', sdturbo: 'SD-Turbo', musicgen: 'MusicGen', 'music-m': 'Music-M.rs', zonos3: 'ZONOS3-Mini', karume: 'Karume'}[c.engine] ?? c.engine
  const active = loaded?.key === keyOf(model) && state.loadedBackend === c.backend
  if (active && llm === native && loaded.info.engine === c.engine) return loaded.backend
  if (active && llm === omni && c.engine === 'omni') return loaded.backend
  if (active && llm === wllama && c.engine === 'wllama') return label + ' · ' + loaded.backend
  return label + ' · ' + {webgpu: 'WebGPU', cpu: 'CPU', native: 'Native'}[c.backend]
}

function renderStatus(role = task()) {
  const box = $('#status-model')
  const engine = $('#status-engine')
  box.replaceChildren()
  engine.textContent = ''
  const model = currentModel(role)
  if (model) {
    box.append(el('button', {class: 'link', type: 'button', text: model.name, title: 'Change model', onclick: openModels}))
    engine.textContent = ' · ' + (role === task() ? summary(model) : KIND_NAMES[role]) + ' · ' + placeName(model.store)
    return
  }
  const options = READY.filter(r => tasks(r).includes(role) && !config(r, role).warning)
  const ready = options.find(r => r.default && (r.kind === role || role === 'vision')) ?? options[0]
  box.append(`No ${KIND_NAMES[role]} model. `)
  if (ready && state.place) {
    box.append(el('button', {class: 'link', type: 'button', text: `Get ${ready.name}`, onclick: () => downloadReady(ready).catch(toastError)}))
    engine.textContent = ` · ${formatSize(ready.size)} · ${placeName(state.place)} · ${ready.licence}`
  } else {
    const candidate = READY.find(r => tasks(r).includes(role))
    box.append(el('button', {class: 'link', type: 'button', text: 'Open Models', onclick: openModels}))
    engine.textContent = !state.place ? ' · Choose storage' : candidate ? ' · ' + config(candidate, role).warning : ''
  }
}

async function openFiles(files) {
  const models = await laptopModels(files)
  for (const m of models) {
    m.store = laptop
    if (state.session.some(x => x.id === m.id) || models.some(x => x !== m && x.id === m.id)) throw new Error('That model name is already open. Choose a different name.')
  }
  state.session.push(...models)
  await refreshModels()
  const model = models.find(m => !config(m, m.kind).warning) ?? models[0]
  const role = tasks(model).includes(task()) ? task() : tasks(model)[0]
  if (config(model, role).warning) return openModels()
  pickModel(model, role)
  $('#models').close()
  toast(`Opened ${model.name} for this session. Save to drive in Models to keep it.`, null)
  state.timer = setTimeout(hideToast, 3500)
}

async function saveModel(model) {
  if (state.download) throw new Error('Wait for the current transfer to finish.')
  const store = state.stores.stick ?? state.stores.folder
  if (!store?.writable) {
    if (!state.device.folderWrite) throw new Error('Start Webia locally or use a browser with writable folder access.')
    await pickFolder()
    if (state.stores.folder?.writable) return saveModel(model)
    return
  }
  const ctl = new AbortController()
  state.download = ctl
  const progress = (done, total) => toast(`Saving ${model.name} · ${formatSize(done)} of ${formatSize(total)}`, done / total)
  toast(`Saving to ${placeName(store)}`, 0)
  try {
    if (store.kind === 'stick') await importToStick(model, ctl.signal, progress)
    else await importToFolder(model, store.handle, ctl.signal, progress)
    await refreshModels()
    const saved = state.models.find(m => m.id === model.id && m.store === store && m.complete)
    if (!saved) throw new Error('Could not reopen the saved model. Check the drive.')
    pickModel(saved)
    toast(`Saved ${model.name} to ${placeName(store)}.`, 1)
    state.timer = setTimeout(hideToast, 3500)
  } catch (e) {
    hideToast()
    if (e.name !== 'AbortError') throw e
  } finally {
    state.download = null
  }
}

/* ---------- the box ---------- */

function wire() {
  const q = $('#q')
  const grow = () => {
    q.style.height = 'auto'
    q.style.height = `${Math.min(q.scrollHeight, window.innerHeight * 0.4)}px`
  }
  q.addEventListener('input', grow)
  q.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault()
      $('#box').requestSubmit()
    }
  })
  $('#box').addEventListener('submit', (e) => {
    e.preventDefault()
    submit().catch(toastError)
  })
  $('#search-form').onsubmit = e => {
    e.preventDefault()
    search($('#query').value.trim()).catch(toastError)
  }
  $('#new-chat').onclick = newChat
  $('#attach').onclick = () => $('#attach-file').click()
  $('#attach-file').onchange = e => {
    const file = e.target.files[0]
    if (file) attach(file).catch(toastError)
    e.target.value = ''
  }
  $('#open-gguf').onclick = () => $('#gguf-files').click()
  $('#gguf-files').onchange = e => {
    if (e.target.files.length) openFiles([...e.target.files]).catch(toastError)
    e.target.value = ''
  }
  $('#mic').onclick = () => record().catch(toastError)
  $('#tool').onchange = e => selectTool(e.target.value)
  $('#length').onchange = e => {
    state.videoFrames = Number(e.target.value)
    prefs.set('videoFrames', state.videoFrames)
  }
  for (const [id, key] of [['part', 'role'], ['seconds', 'seconds'], ['style', 'style'], ['audio', 'audio'], ['role', 'roleCfg']]) {
    const input = $('#magenta-' + id)
    input.value = state.magenta[key]
    input.onchange = () => {
      state.magenta[key] = key === 'role' ? input.value : Number(input.value)
      prefs.set('magenta', state.magenta)
    }
  }
  // Off by default: cloning from the raw sample scored as well or better (LvW-Clone card).
  $('#clean-sample').checked = prefs.get('cleanSample', false)
  $('#clean-sample').onchange = e => prefs.set('cleanSample', e.target.checked)
  for (const key of ['backend', 'runner', 'native', 'voice']) {
    $('#' + key).onchange = e => {
      state[key] = e.target.value
      prefs.set(key, state[key])
      $('#native-pick').hidden = state.runner !== 'native'
      renderStatus()
      renderModels()
    }
  }
  $('#open-models').onclick = openModels
  $('#models').onclose = () => document.body.append($('#toast'))
  $('#pick-folder').addEventListener('click', () => pickFolder().catch(toastError))
  $('#folder-input').addEventListener('change', async (e) => {
    const files = [...(e.target.files ?? [])]
    if (!files.length) return
    state.stores.folder = new FolderStore({files})
    choosePlace(state.place?.kind ?? 'browser')
    await refreshModels()
  })
  $('#link-form').addEventListener('submit', (e) => {
    e.preventDefault()
    const link = parseLink($('#link').value) ?? (isBareRepo($('#link').value) ? parseLink(`hf:${$('#link').value.trim()}`) : null)
    if (!link) return toastError(new Error('That is not a Hugging Face, ModelScope, GitHub or GitLab model link.'))
    addFromLink(link).catch(toastError)
  })
  $('#toast-cancel').addEventListener('click', () => state.download?.abort())

  // The picker and drag-and-drop share validation and never replace the folder.
  document.addEventListener('dragover', (e) => e.preventDefault())
  document.addEventListener('drop', (e) => {
    e.preventDefault()
    const f = e.dataTransfer?.files?.[0]
    if (!f) return
    if ([...e.dataTransfer.files].some(file => /\.gguf$/i.test(file.name))) openFiles([...e.dataTransfer.files]).catch(toastError)
    else attach(f).catch(toastError)
  })
}

function draft(text) {
  $('#q').value = text
  $('#q').dispatchEvent(new Event('input'))
  $('#q').focus()
}

/** Magenta RealTime can play along with an attached track. */
const playsAlong = tool => tool === 'music' && currentModel('music')?.engine === 'music-m'

function selectTool(tool) {
  $('#tool').value = tool
  $('#q').placeholder = prompts[tool]
  if (state.attachment && !(state.attachment.kind === 'image' ? tool === 'chat' : ['hear', 'speak'].includes(tool) || playsAlong(tool))) clearAttachment()
  renderStatus()
  $('#q').focus()
}

async function submit() {
  if (state.running) {
    state.running.abort()
    const working = $('#thread .working')
    if (working) working.textContent = 'Stopping'
    return
  }
  if (recorder) return recorder.state === 'recording' && recorder.stop()
  const text = $('#q').value.trim()
  const role = task()
  if (role === 'hear' && !state.attachment) return $('#attach-file').click()
  if (!text && !state.attachment) return
  if (role === 'speak' && !text) return
  if (role === 'music' && !text && !playsAlong(role)) return
  if (!currentModel(role)) {
    renderStatus()
    toast(`Choose a compatible ${KIND_NAMES[role]} model to continue. Your draft is still here.`, null)
    state.timer = setTimeout(hideToast, 3500)
    return
  }
  const attachment = state.attachment
  clearAttachment()
  if (role !== 'hear') draft('')
  selectTool('chat')
  await execute(role, text, attachment)
}

async function attach(file) {
  const kind = file.type.startsWith('image/') ? 'image' : file.type.startsWith('audio/') || /\.(wav|mp3|m4a|ogg|flac|webm)$/i.test(file.name) ? 'audio' : null
  if (!kind) throw new Error('Add a picture or an audio file.')
  const history = state.history
  const data = await file.arrayBuffer()
  if (history !== state.history) return
  clearAttachment()
  state.attachment = {kind, name: file.name, data, file, url: URL.createObjectURL(file)}
  selectTool(kind === 'image' ? 'chat' : task() === 'speak' || playsAlong(task()) ? task() : 'hear')
  const box = $('#attachment')
  box.replaceChildren(
    kind === 'image' ? el('img', {src: state.attachment.url, alt: ''}) : el('span', {text: '♪'}),
    el('span', {text: file.name}),
    el('button', {type: 'button', class: 'link', text: 'Remove', onclick: () => { clearAttachment(); selectTool('chat') }}),
  )
  box.hidden = false
}

function clearAttachment() {
  if (state.attachment) URL.revokeObjectURL(state.attachment.url)
  state.attachment = null
  $('#attachment').hidden = true
  $('#attachment').replaceChildren()
}

function newChat() {
  state.running?.abort()
  if (recorder?.state === 'recording') recorder.stop()
  state.history = []
  clearAttachment()
  for (const node of $('#thread').querySelectorAll('[src]')) {
    node.pause?.()
    URL.revokeObjectURL(node.src)
    node.removeAttribute('src')
    node.load?.()
  }
  $('#thread').replaceChildren()
  document.body.classList.replace('talking', 'home')
  draft('')
  selectTool('chat')
  if (!state.download) hideToast()
  if (!state.running) releaseMedia().catch(toastError)
}

/* ---------- the conversation ---------- */

function talking() {
  document.body.classList.replace('home', 'talking')
  $('#results').hidden = true
}

function addMessage(role, who) {
  talking()
  const body = el('div', {class: 'body'})
  const msg = el('div', {class: `msg ${role}`}, el('div', {class: 'who', text: who}), body)
  $('#thread').append(msg)
  msg.scrollIntoView({block: 'end'})
  return {msg, body}
}

/** Plain text with code blocks, paragraphs, `code` and **bold**: never HTML from the model. */
function renderText(target, text) {
  target.replaceChildren()
  const parts = text.split(/```[^\n]*\n?/)
  parts.forEach((part, i) => {
    if (i % 2) {
      target.append(el('pre', {}, el('code', {text: part.replace(/\n$/, '')})))
      return
    }
    for (const para of part.split(/\n{2,}/)) {
      if (!para.trim()) continue
      const p = el('p')
      for (const [j, bit] of para.split(/(`[^`\n]+`|\*\*[^*\n]+\*\*)/).entries()) {
        if (j % 2 && bit.startsWith('`')) p.append(el('code', {text: bit.slice(1, -1)}))
        else if (j % 2) p.append(el('strong', {text: bit.slice(2, -2)}))
        else p.append(...bit.split('\n').flatMap((line, k) => (k ? [el('br'), line] : [line])))
      }
      target.append(p)
    }
  })
}

function busy(on) {
  for (const control of document.querySelectorAll('#advanced select, #mic')) control.disabled = on
  const send = $('#send')
  send.setAttribute('aria-label', on ? 'Stop' : 'Send')
  send.title = on ? 'Stop' : 'Send'
  send.innerHTML = on
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
}

async function ensureLoaded(model, role, say, signal) {
  const key = keyOf(model)
  const settings = config(model, role)
  if (settings.warning) throw new Error(settings.warning)
  const next = settings.backend === 'native' ? native : settings.engine === 'omni' ? omni : wllama
  const loaded = llm.loaded()
  if (next === llm && loaded?.key === key && state.loadedBackend === settings.backend &&
      (next !== native || loaded.info.engine === settings.engine)) return
  await llm.unload()
  await releaseMedia()
  signal.throwIfAborted()
  llm = next
  const paths = model.files.map(f => f.path).filter(p => /\.gguf$/i.test(p))
  if (llm === native) {
    const path = [model.base, paths.find(p => !/mmproj/i.test(p))].filter(Boolean).join('/')
    await native.load({key, engine: settings.engine, path, say, signal})
  } else {
    say(`Reading ${model.name} from ${placeName(model.store)}`)
    const blobs = await model.store.blobs(model, paths, (done, total) => say(`Reading ${model.name} · ${Math.round(done / Math.max(total, 1) * 100)}%`), signal)
    signal.throwIfAborted()
    say(`Starting ${model.name}`)
    try {
      await llm.load({key, blobs, names: paths, ...settings})
    } catch (e) {
      if (settings.backend !== 'webgpu' || state.backend !== 'auto' || signal.aborted) throw e
      say('Retrying on CPU')
      await llm.load({key, blobs, names: paths, ...settings, backend: 'cpu'})
    }
  }
  state.loadedBackend = settings.backend
  signal.throwIfAborted()
}

const action = (text, fn) => el('button', {class: 'link', type: 'button', text, onclick: () => Promise.resolve().then(fn).catch(toastError)})

async function execute(role, text, attachment, {dictate = false, read = false} = {}) {
  if (state.running || recorder) throw new Error('Finish or stop the current request first.')
  const model = currentModel(role)
  if (!model) return renderStatus(role)
  const ctl = new AbortController()
  const {signal} = ctl
  state.running = ctl
  busy(true)
  const prompt = role === 'vision' && !text ? 'What is in this picture?' : text
  if (!dictate && !read) {
    const mine = addMessage('user', 'You')
    if (role === 'vision') mine.body.before(el('img', {class: 'thumb', src: URL.createObjectURL(attachment.file), alt: attachment.name}))
    if (role === 'hear') mine.body.append(el('audio', {controls: true, src: URL.createObjectURL(attachment.file)}))
    else mine.body.textContent = prompt || 'Play along'
    if (role === 'music' && attachment) mine.body.append(el('audio', {controls: true, src: URL.createObjectURL(attachment.file)}))
  }
  const reply = addMessage('assistant', dictate ? 'Dictation' : model.name)
  const working = el('span', {class: 'working', text: 'Starting'})
  reply.body.append(working)
  const say = t => { if (!signal.aborted) working.textContent = t }
  const tools = el('div', {class: 'tools'})
  const history = state.history
  const retry = action('Retry', () => execute(role, text, attachment, {dictate, read}))
  const showText = value => { if (!signal.aborted) renderText(reply.body, value) }
  try {
    let output
    if (role === 'answer') {
      say('Searching with Retrofind')
      const response = await fetch('/api/retrofind', {method: 'POST', body: text, signal})
      if (!response.ok) throw new Error('Start Retrofind on localhost port 8898 and try again.')
      const {results} = await response.json()
      const hits = results.filter(r => /^https?:\/\//i.test(r.url) && r.content?.trim()).slice(0, 5)
      if (!hits.length) return showText('Not in these results')
      const list = el('ol', {class: 'sources'}, hits.map(r => el('li', {},
        el('a', {text: r.title, href: r.url, rel: 'noreferrer', target: '_blank'}),
        el('p', {text: r.content}))))
      reply.msg.append(list)
      reply.body.classList.add('search-answer')
      await ensureLoaded(model, role, say, signal)
      say('Reading results')
      const messages = [{role: 'user', content: answerPrompt(text, hits)}]
      const answer = await wllama.chat({messages, signal, temperature: 0, maxTokens: 64, onText: () => {}})
      signal.throwIfAborted()
      reply.body.replaceChildren(...citedParts(answer, hits).map(p => typeof p === 'string' ? p :
        el('a', {text: p.text, title: p.hit.title, href: p.hit.url, rel: 'noreferrer', target: '_blank'})))
    } else if (['image', 'music', 'video'].includes(role)) {
      const file = await generate(model, role, prompt, say, signal, attachment)
      signal.throwIfAborted()
      showMedia(file, role, prompt, reply, tools)
    } else if (model.engine === 'zonos3') {
      const {wav, cleaned} = await speakClone(model, text, attachment, say, signal)
      signal.throwIfAborted()
      showMedia(wav, role, text, reply, tools)
      if (cleaned) tools.append(el('a', {href: URL.createObjectURL(cleaned), download: 'webia-cleaned-sample.wav', text: 'Cleaned sample'}))
    } else {
      await ensureLoaded(model, role, say, signal)
      if (role === 'hear') {
        say('Transcribing')
        const samples = await toSamples(attachment.data, 16000)
        output = await llm.transcribe({samples, signal, onText: showText})
        signal.throwIfAborted()
        if (dictate) {
          if (!output) throw new Error('No speech heard. Try recording again.')
          draft([$('#q').value, output].filter(Boolean).join(' '))
          reply.msg.remove()
          if (!$('#thread').childElementCount) document.body.classList.replace('talking', 'home')
          return
        }
        tools.append(action('Use in chat', () => { selectTool('chat'); draft(output) }))
      } else if (role === 'speak') {
        say('Speaking')
        const voices = llm.voices()
        const voice = voices.includes(state.voice) ? state.voice : ''
        listVoices(voices.map(v => ({id: v, name: v})))
        if (attachment && llm === omni) throw new Error('Voice samples require llama.cpp in Advanced settings.')
        const reference = attachment ? encodeWav(await toSamples(attachment.data, 24000), 24000).buffer : undefined
        const file = await llm.speak({text, voice: voice || voices[0], reference, signal})
        signal.throwIfAborted()
        showMedia(file, role, text, reply, tools)
      } else {
        say('Thinking')
        const turn = {role: 'user', content: prompt}
        const messages = state.history.slice(-10)
        messages.push(role === 'vision' ? {...turn, image: attachment.data} : turn)
        output = await llm.chat({messages, signal, onText: showText})
        signal.throwIfAborted()
        if (output) state.history.push(turn, {role: 'assistant', content: output})
      }
      if (output !== undefined) {
        showText(output || (role === 'hear' ? '(no speech heard)' : '(no answer)'))
        if (output) tools.append(copyButton(output), action('Read aloud', () => execute('speak', output, null, {read: true})))
      }
    }
  } catch (e) {
    const stopped = signal.aborted || e.name === 'AbortError'
    reply.body.replaceChildren(el('div', {class: stopped ? 'muted' : 'error', text: stopped ? 'Stopped.' : e.message}))
  } finally {
    tools.append(retry)
    reply.msg.append(tools)
    if (state.history !== history) await releaseMedia().catch(toastError)
    state.running = null
    busy(false)
    renderStatus()
    reply.msg.scrollIntoView({block: 'nearest'})
  }
}

/** Decode any audio the browser can read to mono samples at a rate. */
async function toSamples(data, rate) {
  const Ctx = window.OfflineAudioContext ?? window.webkitOfflineAudioContext
  const probe = new (window.AudioContext ?? window.webkitAudioContext)()
  let decoded
  try {
    decoded = await probe.decodeAudioData(data.slice(0))
  } catch {
    throw new Error('This browser could not read that audio file. Try a WAV or MP3.')
  } finally {
    probe.close?.()
  }
  const length = Math.ceil(decoded.duration * rate)
  const off = new Ctx(1, Math.max(1, length), rate)
  const src = off.createBufferSource()
  src.buffer = decoded
  src.connect(off.destination)
  src.start()
  const out = await off.startRendering()
  return out.getChannelData(0)
}

let recorder = null
async function record() {
  if (recorder) return recorder.state === 'recording' && recorder.stop()
  if (!state.device.mic) throw new Error('Microphone unavailable. Attach an audio file instead.')
  if (!currentModel('hear')) return renderStatus('hear')
  const history = state.history
  const mic = $('#mic')
  mic.disabled = true
  let stream
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio: true})
    if (history !== state.history || state.running) return
    const chunks = []
    recorder = new MediaRecorder(stream)
    recorder.ondataavailable = e => chunks.push(e.data)
    recorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop())
      recorder = null
      mic.classList.remove('send')
      mic.title = 'Dictate'
      mic.setAttribute('aria-label', mic.title)
      mic.setAttribute('aria-pressed', 'false')
      const file = new Blob(chunks, {type: chunks[0]?.type || 'audio/webm'})
      try {
        const data = await file.arrayBuffer()
        if (history === state.history) await execute('hear', '', {data, file}, {dictate: true})
      } catch (error) {
        toastError(error)
      }
    }
    recorder.start()
    mic.classList.add('send')
    mic.title = 'Stop recording'
    mic.setAttribute('aria-label', mic.title)
    mic.setAttribute('aria-pressed', 'true')
    $('#status-engine').textContent = ' · Recording… press the microphone again to stop'
  } finally {
    if (recorder?.state !== 'recording') {
      stream?.getTracks().forEach(t => t.stop())
      recorder = null
    }
    mic.disabled = false
  }
}

/** Let picture and music models go before a llama.cpp model needs the memory. */
// Engines that keep their model in memory after an answer.
const held = new Set()

async function releaseMedia(keep) {
  for (const name of [...held]) {
    if (name === keep) continue
    held.delete(name)
    await (await import(`./engines/${name}.js`)).release()
  }
}

function listVoices(voices) {
  $('#voice').replaceChildren(el('option', {value: '', text: 'Model default'}), ...voices.map(v => el('option', {value: v.id, text: v.name, selected: v.id === state.voice})))
}

/** LvW-Clone: speak in the voice of the attached sample, or in one of ZONOS3-Mini's own voices. */
async function speakClone(model, text, sample, onStatus, signal) {
  await llm.unload()
  await releaseMedia()
  signal.throwIfAborted()
  // shortcut: the vendored engine can't be stopped, so it stays in memory until the page reloads; fix when upstream can.
  const clone = await import('./engines/zonos3.js')
  const reference = sample ? await toSamples(sample.data, 16000) : null
  const result = await clone.speak({model, store: model.store, text, reference, voice: state.voice, cleanFirst: prefs.get('cleanSample', false), signal, onStatus})
  listVoices(clone.voices())
  return result
}

async function generate(model, role, prompt, onStatus, signal, track) {
  await llm.unload()
  const options = {model, prompt, backend: config(model, role).backend, device: state.device, signal, onStatus}
  if (role === 'image') {
    const {generateImage} = await import('./engines/image.js')
    await releaseMedia('image')
    held.add('image')
    return generateImage(options)
  }
  if (model.engine === 'music-m') {
    const {generateMagenta} = await import('./engines/magenta.js')
    await releaseMedia('magenta')
    signal.throwIfAborted()
    held.add('magenta')
    const {role: part, seconds, style, audio, roleCfg} = state.magenta
    return generateMagenta({model, prompt, seconds, track: track?.data, role: part, guidance: {style, audio, role: roleCfg}, signal, onStatus})
  }
  if (track) throw new Error('Playing along with a track needs Magenta RealTime. Choose it in Models.')
  await releaseMedia()
  signal.throwIfAborted()
  if (role === 'music') {
    const {store, ...source} = model
    source.store = store.kind
    if (store.kind !== 'stick') source.files = model.files.map(f => ({path: f.path, file: store.file(model, f.path)}))
    const worker = new Worker(new URL('./engines/music-worker.js', import.meta.url), {type: 'module'})
    try {
      return await new Promise((resolve, reject) => {
        worker.onmessage = ({data}) => {
          if (data.status) onStatus(data.status)
          else if (data.audio) resolve(data.audio)
          else reject(new Error(data.error))
        }
        worker.onerror = e => reject(new Error(e.message || 'Music generation stopped.'))
        signal.addEventListener('abort', () => reject(signal.reason), {once: true})
        worker.postMessage({model: source, prompt, backend: options.backend})
      })
    } finally {
      worker.terminate()
    }
  }
  const {generateVideo, toVideoFile} = await import('./engines/video.js')
  const steps = Number(new URLSearchParams(location.search).get('videoSteps')) || 20
  const clip = await generateVideo({...options, frames: state.videoFrames, steps})
  signal.throwIfAborted()
  onStatus('Making the video file')
  const file = await toVideoFile(clip, {hold: 4})
  if (file) return file
  const first = document.createElement('canvas')
  first.width = clip.frames[0].width
  first.height = clip.frames[0].height
  first.getContext('2d').putImageData(clip.frames[0], 0, 0)
  return new Promise(resolve => first.toBlob(resolve, 'image/png'))
}

function showMedia(file, role, prompt, reply, tools) {
  const url = URL.createObjectURL(file)
  const type = file.type.split('/')[0]
  const ext = type === 'image' ? 'png' : type === 'audio' ? 'wav' : file.type.includes('mp4') ? 'mp4' : 'webm'
  const name = `webia-${role}.${ext}`
  if (type === 'image') {
    reply.body.replaceChildren(el('img', {class: 'shot', src: url, alt: prompt, onload: () => reply.msg.scrollIntoView({block: 'nearest'})}))
    if (role === 'video') reply.body.append('Video encoding unavailable. Showing the first frame.')
    tools.append(action('Use in chat', () => attach(new File([file], name, {type: file.type}))))
  } else {
    reply.body.replaceChildren(el(type, {controls: true, src: url, playsinline: true, loop: type === 'video', autoplay: role === 'speak'}))
  }
  tools.append(el('a', {href: url, download: name, text: 'Download'}), copyButton(prompt, file))
}

function copyButton(text, file) {
  const canCopy = file && window.ClipboardItem?.supports?.(file.type)
  const button = action(file && !canCopy ? 'Copy prompt' : 'Copy', async () => {
    if (canCopy) await navigator.clipboard.write([new ClipboardItem({[file.type]: file})])
    else await navigator.clipboard.writeText(text)
    button.textContent = 'Copied'
  })
  return button
}

/* ---------- search ---------- */

async function search(text) {
  const results = $('#results')
  results.hidden = false
  results.replaceChildren(el('p', {class: 'muted', text: 'Searching Hugging Face…'}))
  const mode = ['hear', 'speak'].includes(task()) ? task() : 'chat'
  const ready = READY.filter((r) => r.kind === mode)
  let found = []
  let error = null
  try {
    found = await searchHub(text, {mode})
  } catch (e) {
    error = e
  }
  results.replaceChildren()
  if (ready.length && !text) {
    results.append(el('h2', {text: 'Ready to use'}), ...ready.map(readyRow))
  }
  results.append(el('h2', {text: text ? `GGUF models for “${text}”` : `Popular ${KIND_NAMES[mode]} models on Hugging Face`}))
  if (error) results.append(el('p', {class: 'error', text: error.message}))
  else if (!found.length) results.append(el('p', {class: 'empty', text: 'Nothing found. Try fewer words, or paste a model link.'}))
  for (const m of found) {
    results.append(el('div', {class: 'result'},
      el('div', {},
        el('div', {class: 'name', text: m.id}),
        el('div', {class: 'meta', text: [`${short(m.downloads)} downloads`, `${short(m.likes)} likes`, m.task, m.gated && 'needs sign-in on Hugging Face'].filter(Boolean).join(' · ')}),
      ),
      el('button', {class: 'button', type: 'button', text: 'Choose', disabled: m.gated, onclick: () => addFromLink({host: 'hf', repo: m.id}).catch(toastError)}),
    ))
  }
  results.scrollIntoView({block: 'nearest'})
}

function readyRow(r) {
  const warning = config({...r, store: state.place}, r.kind).warning
  const have = state.models.find((m) => m.id === r.id && m.complete)
  return el('div', {class: 'result'},
    el('div', {},
      el('div', {class: 'name'}, r.name, el('span', {class: 'kind', text: KIND_NAMES[r.kind]})),
      el('div', {class: 'does', text: r.does}),
      el('div', {class: 'meta', text: `${formatSize(r.size)} · ${r.licence} · ${placeName(state.place)}${warning ? ' · ' + warning : ''}`}),
    ),
    have
      ? el('button', {class: 'button', type: 'button', text: 'Use', disabled: !!config(have, r.kind).warning, onclick: () => { pickModel(have, r.kind); $('#models').close() }})
      : el('button', {class: 'button primary', type: 'button', text: 'Download', disabled: !state.place || !!warning, onclick: () => downloadReady(r).catch(toastError)}),
  )
}

/* ---------- adding models ---------- */

function readyModel(r) {
  return {
    ...r,
    page: `https://huggingface.co/${r.repo}`,
    files: r.files.map((f) => ({...f, url: f.url ?? `https://huggingface.co/${r.repo}/resolve/${r.commit}/${f.path.split('/').map(encodeURIComponent).join('/')}`})),
  }
}

async function downloadReady(r) {
  await addModel(readyModel(r))
}

async function addFromLink(link) {
  const body = $('#add-body')
  body.replaceChildren(el('p', {class: 'muted', text: 'Looking it up…'}))
  if (!$('#add').open) $('#add').showModal()
  let info
  try {
    info = await listFiles(link, {server: Boolean(state.stores.stick)})
  } catch (e) {
    body.replaceChildren(el('p', {class: 'error', text: e.message}))
    return
  }
  const {choices, projectors} = groupGguf(info.files)
  body.replaceChildren(
    el('p', {}, el('strong', {text: info.name}), ' · ', el('a', {href: info.page, target: '_blank', rel: 'noopener', text: 'open page'})),
  )
  if (info.licence) body.append(el('p', {class: 'hint', text: `Licence: ${info.licence}`}))
  if (info.note) body.append(el('p', {class: 'note', text: info.note}))
  if (!choices.length) {
    if (!info.note) body.append(el('p', {class: 'empty', text: 'No GGUF model files there. Webia runs GGUF files; look for a repository whose name ends in -GGUF.'}))
    return
  }
  const limit = modernWasm(state.device) ? Infinity : 2e9
  const list = el('div', {class: 'choices', role: 'radiogroup'})
  choices.forEach((c, i) => {
    const big = c.size > limit
    list.append(el('label', {},
      el('span', {}, el('input', {type: 'radio', name: 'quant', value: String(i), checked: i === 0}), ' ', c.label),
      el('span', {class: 'muted', text: `${c.size ? formatSize(c.size) : 'size unknown'}${c.files.length > 1 ? ` · ${c.files.length} parts` : ''}${big ? ' · too big for this browser' : ''}`}),
    ))
  })
  body.append(el('p', {class: 'hint', text: 'Pick a size. Smaller is faster and needs less memory; bigger answers better. Q4_K_M is a good start.'}), list)
  let withProjector = null
  if (projectors.length) {
    const p = projectors[0]
    withProjector = el('input', {type: 'checkbox', checked: true})
    body.append(el('label', {class: 'row'}, withProjector,
      ` Also get ${p.path.split('/').pop()}${p.size ? ` (${formatSize(p.size)})` : ''}: lets the model see pictures or hear audio.`))
  }
  const where = placeName(state.place)
  const go = el('button', {class: 'button primary', type: 'button', text: `Download to ${where}`, disabled: info.needsServer || !state.place})
  body.append(el('div', {class: 'row', style: 'margin-top:1rem'}, go))
  if (!state.place) body.append(el('p', {class: 'note', text: 'There is nowhere to save models in this browser. Start Webia from the USB stick, or pick a folder in Models.'}))
  go.addEventListener('click', async () => {
    const choice = choices[Number(body.querySelector('input[name=quant]:checked')?.value ?? 0)]
    const files = [...choice.files]
    if (withProjector?.checked) files.push(projectors[0])
    const kind = kindOf({task: info.task, name: info.name})
    const model = {
      id: modelId(info.name, choice.quant || choice.label.replace(/\.gguf$/i, '')),
      name: `${info.name.split('/').pop().replace(/-GGUF$/i, '')}${choice.quant ? ` ${choice.quant}` : ''}`,
      kind, engine: 'gguf', host: link.host, repo: link.repo, page: info.page, commit: info.ref, licence: info.licence,
      vision: Boolean(withProjector?.checked) && kind === 'chat',
      files: files.map((f) => ({...f, path: f.path.split('/').pop()})),
      size: files.reduce((a, f) => a + (f.size ?? 0), 0),
    }
    $('#add').close()
    await addModel(model).catch(toastError)
  })
}

async function addModel(model) {
  const store = state.place
  if (!store) {
    openModels()
    throw new Error('Choose where to keep models first.')
  }
  if (state.download) throw new Error('One download at a time: wait for the current one to finish.')
  if (store.kind === 'browser' && model.size) {
    const space = await browserSpace()
    if (space && space.free < model.size * 1.05) {
      throw new Error(`This browser has ${formatSize(space.free)} free for models; ${model.name} needs ${formatSize(model.size)}. Use a USB stick.`)
    }
  }
  const ctl = new AbortController()
  state.download = ctl
  toast(`Downloading ${model.name} to ${placeName(store)}`, 0)
  try {
    await store.add(model, {
      signal: ctl.signal,
      onProgress: (done, total) => toast(`Downloading ${model.name}: ${formatSize(done)}${total ? ` of ${formatSize(total)}` : ''}`, total ? done / total : null),
    })
    await refreshModels()
    const added = state.models.find((m) => m.store === store && m.id === model.id)
    if (!added?.complete) throw new Error('Could not reopen the model. Check the drive and try again.')
    pickModel(added, model.kind)
    toast(`${model.name} is ready.`, 1)
    state.timer = setTimeout(hideToast, 2500)
    if ($('#models').open) renderModels()
  } catch (e) {
    hideToast()
    if (e?.name !== 'AbortError') throw e
  } finally {
    state.download = null
  }
}

/* ---------- models panel ---------- */

function openModels() {
  renderModels()
  if (!$('#models').open) $('#models').showModal()
  $('#notifications').append($('#toast'))
  refreshModels()
}

function renderModels() {
  const places = $('#places')
  places.replaceChildren()
  for (const [kind, store] of Object.entries(state.stores)) {
    if (!store) continue
    const sub = {stick: 'Webia is running from the stick', folder: store.writable ? 'Picked folder' : 'Read only in this browser', browser: 'Private storage of this browser'}[kind]
    places.append(el('button', {class: 'place', type: 'button', 'aria-pressed': String(state.place === store), disabled: !store.writable && kind !== 'folder',
      onclick: () => { if (store.writable) { choosePlace(kind); renderStatus(); renderModels() } }}, placeName(store), el('small', {text: sub})))
  }
  const hint = $('#place-hint')
  hint.textContent = state.stores.stick
    ? `Downloads go to ${placeName(state.place)}.`
    : state.device?.folderWrite
      ? 'Pick the models folder on your USB stick to read and save models there.'
      : `${state.device?.browser ?? 'This browser'} can read models from a picked folder, but saves downloads in its own storage. Start Webia from the stick to save onto it.`
  $('#pick-folder').textContent = state.savedHandle && !state.stores.folder ? 'Reconnect my USB stick' : 'Use my USB stick…'
  $('#pick-folder').parentElement.hidden = Boolean(state.stores.stick)

  const mine = $('#mine')
  mine.replaceChildren()
  if (!state.models.length) mine.append(el('p', {class: 'empty', text: 'Open a GGUF above or download a model below.'}))
  for (const m of state.models) {
    const size = m.files.reduce((a, f) => a + (f.size ?? 0), 0)
    const role = tasks(m).includes(task()) ? task() : tasks(m)[0]
    const inUse = currentModel(role) === m
    const warning = config(m, role).warning
    mine.append(el('div', {class: 'result'},
      el('div', {},
        el('div', {class: 'name'}, m.name, el('span', {class: 'kind', text: tasks(m).map(t => KIND_NAMES[t] ?? t).join(' · ')})),
        el('div', {class: 'meta', text: [formatSize(size), placeName(m.store), m.licence, warning || 'Compatible'].filter(Boolean).join(' · ')}),
      ),
      el('div', {class: 'row'},
        el('button', {class: inUse ? 'button' : 'button primary', type: 'button', text: inUse ? 'In use' : 'Use', disabled: !!warning,
          onclick: () => { pickModel(m, role); $('#models').close() }}),
        m.store === laptop && el('button', {class: 'button', text: 'Save to drive', onclick: () => saveModel(m).catch(toastError)}),
        (m.store.writable || m.store.kind === 'stick') && el('button', {class: 'link', type: 'button', text: 'Delete', onclick: () => removeModel(m).catch(toastError)}),
      ),
    ))
  }

  const ready = $('#ready')
  ready.replaceChildren(...READY.map(readyRow))
  renderDevice()
}

async function removeModel(m) {
  if (state.running || state.download) throw new Error('Finish the current task before deleting a model.')
  const sure = await confirmInline(`Delete ${m.name} from ${placeName(m.store)}?`)
  if (!sure) return
  if (llm.loaded()?.key === keyOf(m)) await llm.unload()
  await m.store.remove(m)
  await refreshModels()
  renderModels()
}

/** A yes/no inside the panel (browser confirm() dialogs block automation and look out of place). */
function confirmInline(question) {
  return new Promise((resolve) => {
    const bar = el('div', {class: 'note row'}, question,
      el('button', {class: 'button', type: 'button', text: 'Delete', onclick: () => { bar.remove(); resolve(true) }}),
      el('button', {class: 'link', type: 'button', text: 'Keep', onclick: () => { bar.remove(); resolve(false) }}))
    $('#mine').before(bar)
  })
}

function renderDevice() {
  const d = state.device
  const model = currentModel()
  const c = model && config(model)
  const rows = [
    ['Model', model?.name ?? 'None selected'],
    ['Acceleration', model ? summary(model) : d.webgpu ? 'WebGPU available' : 'CPU'],
    ['Storage', placeName(state.place)],
    ['Browser', `${d.browser} · ${d.cores} cores${c ? ' · ' + c.threads + ' CPU threads' : ''}${d.memory ? ' · ~' + d.memory + ' GB RAM' : ''}`],
  ]
  if (state.stores.stick?.info.free) rows.push(['Drive at launch', formatSize(state.stores.stick.info.free) + ' free'])
  const warnings = [...(state.warnings ?? [])]
  if (!modernWasm(d)) warnings.push('GGUF limit around 2 GB in this browser.')
  if (!d.mic) warnings.push('Microphone unavailable.')
  if (!state.place) warnings.push('No writable storage. Choose a folder.')
  if (state.savedHandle && !state.stores.folder) warnings.push('Reconnect your folder to use its models.')
  if (state.runner === 'native' && c && c.backend !== 'native') warnings.push('Using the browser for this task or source.')
  for (const m of state.models) {
    const reason = config(m, m.kind).warning
    if (reason) warnings.push(m.name + ' · ' + reason + (m.complete && m.kind === 'chat' && m.engine !== 'omni' && m.store.kind === 'stick' && !$('#runner option[value=native]').disabled ? '. Try Native in Advanced settings.' : ''))
  }
  if (warnings.length) rows.push(['Check', warnings.join(' ')])
  $('#device').replaceChildren(...rows.flatMap(([k, v]) => [el('dt', {text: k}), el('dd', {text: v})]))
}

/* ---------- toast ---------- */

function toast(text, fraction) {
  clearTimeout(state.timer)
  $('#toast').hidden = false
  $('#toast-text').textContent = text
  const bar = $('#toast-bar')
  bar.hidden = fraction === null
  if (fraction === null) {
    $('#toast-cancel').hidden = !state.download
    return
  }
  if (Number.isFinite(fraction)) bar.value = fraction
  else bar.removeAttribute('value')
  $('#toast-cancel').hidden = !state.download || fraction >= 1
}

function hideToast() {
  $('#toast').hidden = true
}

function toastError(e) {
  console.error(e)
  toast(e?.message ?? String(e), null)
  state.timer = setTimeout(hideToast, 6000)
}

start().catch(toastError)
