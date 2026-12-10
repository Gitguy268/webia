// Webia's page: the box, the modes, the models panel and the conversation.

import {detect, modernWasm} from './device.js'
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

const MODES = {
  chat: {placeholder: 'Ask anything, search models, or paste a model link', engines: ['gguf', 'omni']},
  hear: {placeholder: 'Press the microphone, or add an audio file, to turn speech into text', engines: ['gguf', 'omni']},
  speak: {placeholder: 'Type something to hear it read out loud', engines: ['gguf', 'omni']},
  image: {placeholder: 'Describe a picture to make', engines: ['sdturbo']},
  music: {placeholder: 'Describe some music, e.g. "calm piano with soft rain"', engines: ['musicgen', 'music-m']},
  video: {placeholder: 'Describe a short video, e.g. "a cat walks on the grass"', engines: ['karume']},
}
const KIND_NAMES = {chat: 'chat', hear: 'speech to text', speak: 'voice', image: 'image', music: 'music', video: 'video'}

// Video lengths offered, with the time a MacBook Air M4 needs (measured for 5 frames, scaled for the rest).
const MUSIC_LENGTHS = [10, 20, 30, 60]
const MUSIC_ROLES = ['bass', 'drums', 'other', 'bass+drums', 'bass+other', 'drums+other', 'bass+drums+other']

/** Music mode with Magenta RealTime: it can play along with an attached track. */
function musicM(mode = state.mode) {
  return mode === 'music' && currentModel('music')?.engine === 'music-m'
}

function musicOptions() {
  const o = state.musicM
  const save = () => prefs.set('musicM', o)
  const part = el('select', {'aria-label': 'Part to play'},
    el('option', {value: '', text: 'any part', selected: !o.role}),
    ...MUSIC_ROLES.map((r) => el('option', {value: r, text: r, selected: o.role === r})))
  part.addEventListener('change', () => { o.role = part.value; save(); state.live?.update({role: o.role}) })
  const length = el('select', {'aria-label': 'Music length'},
    ...MUSIC_LENGTHS.map((n) => el('option', {value: String(n), text: `${n} s`, selected: o.seconds === n})))
  length.addEventListener('change', () => { o.seconds = Number(length.value); save() })
  const slider = (label, key, max) => {
    const out = el('output', {text: o[key].toFixed(1)})
    const input = el('input', {type: 'range', min: '0', max: String(max), step: '0.1', value: String(o[key]), 'aria-label': label})
    input.addEventListener('input', () => {
      o[key] = Number(input.value)
      out.textContent = o[key].toFixed(1)
      save()
      state.live?.update({guidance: {style: o.style, audio: o.audio, role: o.roleCfg}})
    })
    return el('label', {class: 'slider'}, el('span', {text: label}), input, out)
  }
  const more = el('details', {class: 'music-guidance'}, el('summary', {text: 'Guidance'}),
    slider('Description', 'style', 4), slider('Track', 'audio', 4), slider('Part', 'roleCfg', 8))
  const items = [part, ' · ', length, ' · ', more]
  // Live: the microphone in, the accompaniment out, through Music-M.rs on the stick (webia-serve).
  if (state.stores.stick && currentModel('music')?.store?.kind === 'stick') {
    items.push(' · ', el('button', {class: 'link', type: 'button', text: state.live ? 'Stop live' : 'Play live',
      title: 'Play along with the microphone in real time (use headphones)', onclick: () => toggleLive().catch(toastError)}))
  }
  return items
}

async function toggleLive() {
  if (state.live) {
    const live = state.live
    state.live = null
    await live.stop()
    renderStatus()
    return
  }
  const model = currentModel('music')
  const reply = addMessage('assistant', model.name)
  reply.body.append(el('span', {class: 'working', text: 'Starting live music'}))
  const say = (t) => { if (reply.body.firstChild) reply.body.firstChild.textContent = t }
  await llm.unload()
  await releaseMedia()
  const {startLive} = await import('./engines/magenta-live.js')
  const o = state.musicM
  try {
    state.live = await startLive({model, prompt: $('#q').value.trim(), role: o.role,
      guidance: {style: o.style, audio: o.audio, role: o.roleCfg}, say})
    window.webiaLive = () => state.live?.counts() ?? null // read by tests/e2e/magenta-live.mjs
  } catch (e) {
    reply.body.replaceChildren(el('div', {class: 'error', text: e.message}))
  }
  renderStatus()
}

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
  mode: 'chat',
  backend: prefs.get('backend', 'auto'),
  runner: prefs.get('runner', 'wllama'), // wllama | omni | native
  native: prefs.get('native', 'mistralrs'), // which native engine, when runner is native
  picked: prefs.get('picked', {}), // mode -> "store:id"
  history: [], // chat messages for the model
  attachment: null, // {kind: 'image'|'audio', name, data: ArrayBuffer, url}
  running: null, // AbortController of the current answer
  videoFrames: prefs.get('videoFrames', 5),
  // Magenta RealTime (engine music-m): part, length and the three guidance strengths.
  musicM: {role: '', seconds: 10, style: 1.4, audio: 0.6, roleCfg: 3.6, ...prefs.get('musicM', {})},
  live: null, // a running live Magenta session: {update, stop}
  download: null, // AbortController of the current download
}

/* ---------- start ---------- */

async function start() {
  if (location.protocol === 'file:') return
  state.device = await detect()
  state.stores.stick = await StickStore.detect()
  if (!state.stores.stick && !state.device.threads) await isolate()
  await restoreFolder()
  choosePlace(prefs.get('place', null))
  wire()
  setMode(prefs.get('mode', 'chat'))
  $('#backend').value = state.backend
  if (!state.stores.stick) {
    // Native engines are programs webia-serve starts, so a hosted copy can't offer them.
    const opt = $('#runner option[value="native"]')
    opt.disabled = true
    opt.textContent = 'Native (USB stick only)'
    if (state.runner === 'native') state.runner = 'wllama'
  }
  $('#runner').value = state.runner
  $('#native').value = state.native
  $('#native-pick').hidden = state.runner !== 'native'
  if (!state.device.webgpu) $('#backend option[value="webgpu"]').textContent = 'WebGPU (not here)'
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
      if ((await state.savedHandle.requestPermission({mode: 'readwrite'})) === 'granted') {
        state.stores.folder = new FolderStore({handle: state.savedHandle})
        choosePlace('folder')
        await refreshModels()
        return
      }
    } catch {
      // fall through to a new pick
    }
  }
  if (window.showDirectoryPicker) {
    try {
      const handle = await window.showDirectoryPicker({id: 'webia-models', mode: 'readwrite'})
      state.stores.folder = new FolderStore({handle})
      state.savedHandle = handle
      idb((s) => s.put(handle, 'folder')).catch(() => {})
      choosePlace('folder')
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
      prefs.set('place', k)
      return
    }
  }
  state.place = state.stores.folder ?? null
}

function placeName(store) {
  if (!store) return 'nowhere'
  return {stick: 'the USB stick', folder: store.label, browser: 'this browser'}[store.kind]
}

/* ---------- models ---------- */

const keyOf = (m) => `${m.store.kind}:${m.id}`

async function refreshModels() {
  const all = []
  for (const store of Object.values(state.stores)) {
    if (!store) continue
    try {
      for (const m of await store.list()) all.push({...m, store})
    } catch (e) {
      console.warn('Could not list models in', store.label, e)
    }
  }
  state.models = all
  renderStatus()
  if ($('#models').open) renderModels()
}

function modelsFor(mode) {
  const engines = MODES[mode].engines
  return state.models.filter((m) => m.complete !== false && engines.includes(m.engine ?? 'gguf'))
    .sort((a, b) => (b.kind === mode) - (a.kind === mode))
}

function currentModel(mode = state.mode) {
  const list = modelsFor(mode)
  const want = state.picked[mode]
  return list.find((m) => keyOf(m) === want) ?? list.find((m) => (m.kind ?? 'chat') === mode) ?? null
}

function pickModel(model, mode = model.kind ?? state.mode) {
  state.picked[mode] = keyOf(model)
  prefs.set('picked', state.picked)
  if (MODES[mode]) setMode(mode)
  renderStatus()
}

/* ---------- the status line under the box ---------- */

function renderStatus() {
  const box = $('#status-model')
  const engine = $('#status-engine')
  box.replaceChildren()
  engine.textContent = ''
  const m = currentModel()
  if (!m) {
    const ready = READY.find((r) => r.kind === state.mode && r.default)
    box.append(`No ${KIND_NAMES[state.mode]} model yet. `)
    if (ready) {
      box.append(el('button', {class: 'link', type: 'button', text: `Get ${ready.name} (${formatSize(ready.size)})`, onclick: () => downloadReady(ready)}))
      box.append(' or ')
    }
    box.append(el('button', {class: 'link', type: 'button', text: 'choose one', onclick: openModels}))
    return
  }
  box.append(el('button', {class: 'link', type: 'button', text: m.name, title: 'Change model', onclick: openModels}))
  if (state.mode === 'video') {
    const length = el('select', {'aria-label': 'Video length'}, ...VIDEO_LENGTHS.map((v) => el('option', {value: String(v.frames), text: v.label, selected: v.frames === state.videoFrames})))
    length.addEventListener('change', () => { state.videoFrames = Number(length.value); prefs.set('videoFrames', state.videoFrames) })
    box.append(' · ', length)
  }
  if (musicM()) box.append(' · ', ...musicOptions())
  if (state.mode === 'music') {
    $('#attach').hidden = !musicM()
    if (!musicM() && state.attachment) clearAttachment()
  }
  const here = llm.loaded()
  if (here?.key === keyOf(m)) engine.textContent = ` · on ${here.backend}`
  else engine.textContent = ` · on ${placeName(m.store)}`
}

/* ---------- modes ---------- */

function setMode(mode) {
  if (!MODES[mode]) mode = 'chat'
  state.mode = mode
  prefs.set('mode', mode)
  for (const b of document.querySelectorAll('.modes button')) b.setAttribute('aria-pressed', String(b.dataset.mode === mode))
  $('#q').placeholder = MODES[mode].placeholder
  $('#mic').hidden = !(mode === 'hear' && state.device?.mic)
  $('#search').hidden = !['chat', 'hear', 'speak'].includes(mode)
  $('#attach').hidden = !(['chat', 'hear', 'speak'].includes(mode) || musicM(mode))
  $('#attach').title = {chat: 'Add a picture', hear: 'Add an audio file', speak: 'Add a voice sample to copy', music: 'Add a track to play along with'}[mode] ?? ''
  $('#attach-file').accept = mode === 'chat' ? 'image/*' : 'audio/*'
  clearAttachment()
  renderStatus()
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
  $('#search').addEventListener('click', () => search(q.value.trim()).catch(toastError))
  $('#attach').addEventListener('click', () => $('#attach-file').click())
  $('#attach-file').addEventListener('change', (e) => {
    const f = e.target.files?.[0]
    if (f) attach(f).catch(toastError)
    e.target.value = ''
  })
  $('#mic').addEventListener('click', () => record().catch(toastError))
  for (const b of document.querySelectorAll('.modes button')) b.addEventListener('click', () => setMode(b.dataset.mode))
  $('#backend').addEventListener('change', (e) => {
    state.backend = e.target.value
    prefs.set('backend', state.backend)
    llm.unload().then(renderStatus)
  })
  $('#runner').addEventListener('change', (e) => {
    state.runner = e.target.value
    prefs.set('runner', state.runner)
    $('#native-pick').hidden = state.runner !== 'native'
    llm.unload().then(renderStatus)
  })
  $('#native').addEventListener('change', (e) => {
    state.native = e.target.value
    prefs.set('native', state.native)
    llm.unload().then(renderStatus)
  })
  $('#open-models').addEventListener('click', openModels)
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

  // Drop a file anywhere: a picture or audio is attached, a .gguf is used for this visit.
  document.addEventListener('dragover', (e) => e.preventDefault())
  document.addEventListener('drop', (e) => {
    e.preventDefault()
    const f = e.dataTransfer?.files?.[0]
    if (!f) return
    if (/\.gguf$/i.test(f.name)) useDroppedGguf([...e.dataTransfer.files]).catch(toastError)
    else attach(f).catch(toastError)
  })
}

async function submit() {
  const q = $('#q')
  const text = q.value.trim()
  const link = parseLink(text)
  if (link && (link.host !== 'url' || /\.gguf$/i.test(text))) {
    q.value = ''
    return addFromLink(link)
  }
  if (state.running) {
    state.running.abort()
    return
  }
  switch (state.mode) {
    case 'chat': {
      if (!text && !state.attachment) return
      if (!currentModel('chat')) return search(text)
      q.value = ''
      q.dispatchEvent(new Event('input'))
      return ask(text)
    }
    case 'hear':
      if (state.attachment?.kind === 'audio') return hear(state.attachment)
      throw new Error('Press the microphone to record, or add an audio file with the paper clip.')
    case 'speak':
      if (!text) return
      return say(text)
    case 'image':
      if (!text) return
      return make('image', text)
    case 'music':
      if (state.live) {
        // While playing live, the box changes the description.
        state.live.update({prompt: text})
        q.value = ''
        return
      }
      if (!text && !(musicM() && state.attachment?.kind === 'audio')) return
      return make('music', text)
    case 'video':
      if (!text) return
      return make('video', text)
  }
}

async function attach(file) {
  const kind = file.type.startsWith('image/') ? 'image' : file.type.startsWith('audio/') || /\.(wav|mp3|m4a|ogg|flac|webm)$/i.test(file.name) ? 'audio' : null
  if (!kind) throw new Error('Add a picture or an audio file.')
  if (kind === 'image' && state.mode !== 'chat') setMode('chat')
  if (kind === 'audio' && state.mode === 'chat') setMode('hear')
  const data = await file.arrayBuffer()
  state.attachment = {kind, name: file.name, data, url: URL.createObjectURL(file)}
  const box = $('#attachment')
  box.replaceChildren(
    kind === 'image' ? el('img', {src: state.attachment.url, alt: ''}) : el('span', {text: '♪'}),
    el('span', {text: file.name}),
    el('button', {type: 'button', class: 'link', text: 'Remove', onclick: clearAttachment}),
  )
  if (kind === 'audio' && state.mode === 'hear') box.append(el('button', {type: 'button', class: 'button primary', text: 'Turn into text', onclick: () => hear(state.attachment).catch(toastError)}))
  box.hidden = false
}

function clearAttachment() {
  if (state.attachment?.url) URL.revokeObjectURL(state.attachment.url)
  state.attachment = null
  $('#attachment').hidden = true
  $('#attachment').replaceChildren()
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
  msg.scrollIntoView({block: 'end', behavior: 'smooth'})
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
  const send = $('#send')
  send.setAttribute('aria-label', on ? 'Stop' : 'Send')
  send.title = on ? 'Stop' : 'Send'
  send.innerHTML = on
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="1.5"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
}

async function run(task) {
  const ctl = new AbortController()
  state.running = ctl
  busy(true)
  try {
    return await task(ctl.signal)
  } finally {
    state.running = null
    busy(false)
    renderStatus()
  }
}

/** Load the model for a mode, saying how far along it is. */
async function ensureLoaded(model, say) {
  const key = keyOf(model)
  // A model folder can ask for omni (webia.json "engine": "omni"); otherwise the Engine menu decides.
  // Native engines only chat; Hear and Speak stay in the tab.
  const next = model.engine === 'omni' ? omni
    : state.runner === 'native' && state.mode === 'chat' ? native
      : state.runner === 'omni' ? omni : wllama
  if (next !== llm) {
    await llm.unload()
    llm = next
  }
  const paths = model.files.map((f) => f.path).filter((p) => /\.gguf$/i.test(p))
  if (llm === native) {
    if (model.store?.kind !== 'stick' && state.native !== 'strata') {
      throw new Error('Native engines read models from the USB stick, and this model is in the browser or a picked folder.')
    }
    await releaseMedia()
    return native.load({key, engine: state.native, path: paths.find((p) => !/mmproj/i.test(p)), say})
  }
  if (llm.loaded()?.key === key && state.loadedBackend === state.backend) return
  say(`Reading ${model.name} from ${placeName(model.store)}`)
  const blobs = await model.store.blobs(model, paths, (done, total) => say(`Reading ${model.name}: ${Math.round((done / Math.max(total, 1)) * 100)}%`))
  say(`Starting ${model.name}`)
  await releaseMedia()
  await llm.load({key, blobs, names: paths, backend: state.backend})
  state.loadedBackend = state.backend
}

async function ask(text) {
  const model = currentModel('chat')
  const image = state.attachment?.kind === 'image' ? state.attachment : null
  const audio = state.attachment?.kind === 'audio' ? state.attachment : null
  clearAttachment()
  const mine = addMessage('user', 'You')
  if (image) mine.body.before(el('img', {class: 'thumb', src: URL.createObjectURL(new Blob([image.data])), alt: image.name}))
  mine.body.textContent = text || (image ? 'What is in this picture?' : '')
  const turn = {role: 'user', content: text || (image ? 'What is in this picture?' : ''), ...(image && {image: image.data}), ...(audio && {audio: audio.data})}
  state.history.push(turn)
  const reply = addMessage('assistant', model.name)
  reply.body.append(el('span', {class: 'working', text: 'Thinking'}))
  await run(async (signal) => {
    try {
      await ensureLoaded(model, (t) => { reply.body.firstChild.textContent = t })
      const answer = await llm.chat({
        messages: state.history.slice(-12),
        signal,
        onText: (soFar) => renderText(reply.body, soFar),
      })
      state.history.push({role: 'assistant', content: answer})
      if (!answer.trim()) reply.body.textContent = '(no answer)'
    } catch (e) {
      state.history.pop()
      if (e?.name === 'AbortError' || signal.aborted) reply.body.append(el('div', {class: 'muted', text: 'Stopped.'}))
      else reply.body.replaceChildren(el('div', {class: 'error', text: e.message}))
    }
  })
}

/** Speech to text: from an audio file or a recording. */
async function hear(audioFile) {
  const model = currentModel('hear')
  if (!model) return openModels()
  clearAttachment()
  const mine = addMessage('user', 'You')
  mine.body.append(el('audio', {controls: true, src: URL.createObjectURL(new Blob([audioFile.data]))}))
  const reply = addMessage('assistant', model.name)
  reply.body.append(el('span', {class: 'working', text: 'Listening'}))
  await run(async (signal) => {
    try {
      const samples = await toSamples(audioFile.data, 16000)
      await ensureLoaded(model, (t) => { reply.body.firstChild.textContent = t })
      reply.body.firstChild.textContent = 'Writing it down'
      const text = await llm.transcribe({samples, signal, onText: (soFar) => renderText(reply.body, soFar)})
      renderText(reply.body, text || '(no speech heard)')
      if (text) reply.msg.append(el('div', {class: 'tools'}, copyButton(text)))
    } catch (e) {
      reply.body.replaceChildren(el('div', {class: 'error', text: e.message}))
    }
  })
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
  if (recorder) {
    recorder.stop()
    return
  }
  if (!currentModel('hear')) return openModels()
  const stream = await navigator.mediaDevices.getUserMedia({audio: true})
  const chunks = []
  recorder = new MediaRecorder(stream)
  recorder.ondataavailable = (e) => chunks.push(e.data)
  recorder.onstop = async () => {
    stream.getTracks().forEach((t) => t.stop())
    recorder = null
    $('#mic').classList.remove('send')
    $('#mic').title = 'Record'
    const blob = new Blob(chunks, {type: chunks[0]?.type || 'audio/webm'})
    hear({kind: 'audio', name: 'recording', data: await blob.arrayBuffer()}).catch(toastError)
  }
  recorder.start()
  $('#mic').classList.add('send')
  $('#mic').title = 'Stop recording'
  toast('Recording… press the microphone again to stop.', null)
  setTimeout(hideToast, 2500)
}

/** Text to speech. */
async function say(text) {
  const model = currentModel('speak')
  if (!model) return openModels()
  const reference = state.attachment?.kind === 'audio' ? state.attachment : null
  $('#q').value = ''
  const mine = addMessage('user', 'You')
  mine.body.textContent = text
  const reply = addMessage('assistant', model.name)
  reply.body.append(el('span', {class: 'working', text: 'Getting the voice ready'}))
  await run(async (signal) => {
    try {
      await ensureLoaded(model, (t) => { reply.body.firstChild.textContent = t })
      reply.body.firstChild.textContent = 'Speaking'
      const voices = llm.voices()
      const voice = state.voice && voices.includes(state.voice) ? state.voice : voices[0]
      let ref
      if (reference) ref = encodeWav(await toSamples(reference.data, 24000), 24000).buffer
      const wav = await llm.speak({text, voice, reference: ref, signal})
      const url = URL.createObjectURL(wav)
      reply.body.replaceChildren(el('audio', {controls: true, autoplay: true, src: url}))
      const tools = el('div', {class: 'tools'}, el('a', {href: url, download: 'webia-speech.wav', text: 'Save'}))
      if (voices.length > 1) {
        const sel = el('select', {'aria-label': 'Voice'}, ...voices.map((v) => el('option', {value: v, text: v, selected: v === voice})))
        sel.addEventListener('change', () => { state.voice = sel.value })
        tools.append(sel)
      }
      reply.msg.append(tools)
    } catch (e) {
      reply.body.replaceChildren(el('div', {class: 'error', text: e.message}))
    }
    reply.msg.scrollIntoView({block: 'end', behavior: 'smooth'})
  })
}

/** Let picture and music models go before a llama.cpp model needs the memory. */
async function releaseMedia() {
  if (state.usedImage) await (await import('./engines/image.js')).release()
  if (state.usedMusic) await releaseMusic()
  state.usedImage = state.usedMusic = false
}

async function releaseMusic() {
  const [musicgen, magenta] = await Promise.all([import('./engines/music.js'), import('./engines/magenta.js')])
  musicgen.release()
  magenta.release()
}

/** Image or music from a prompt. */
async function make(mode, text) {
  const model = currentModel(mode)
  if (!model) {
    const ready = READY.find((r) => r.kind === mode && r.default)
    if (ready) return downloadReady(ready)
    return openModels()
  }
  $('#q').value = ''
  // Magenta RealTime plays along with an attached track.
  const track = mode === 'music' && model.engine === 'music-m' && state.attachment?.kind === 'audio' ? state.attachment : null
  if (track) clearAttachment()
  const mine = addMessage('user', 'You')
  mine.body.textContent = track ? `${text || 'Play along'} (with ${track.name})` : text
  const reply = addMessage('assistant', model.name)
  reply.body.append(el('span', {class: 'working', text: 'Starting'}))
  const say = (t) => { if (reply.body.firstChild) reply.body.firstChild.textContent = t }
  await run(async (signal) => {
    try {
      await llm.unload() // pictures, music and video need the memory
      if (mode === 'image') {
        const {generateImage} = await import('./engines/image.js')
        state.usedImage = true
        if (state.usedMusic) await releaseMusic()
        const png = await generateImage({model, prompt: text, backend: state.backend, device: state.device, signal, onStatus: say})
        const url = URL.createObjectURL(png)
        reply.body.replaceChildren(el('img', {class: 'shot', src: url, alt: text, onload: () => reply.msg.scrollIntoView({block: 'end', behavior: 'smooth'})}))
        reply.msg.append(el('div', {class: 'tools'}, el('a', {href: url, download: 'webia-image.png', text: 'Save'})))
      } else if (mode === 'video') {
        await releaseMedia()
        const {generateVideo, toVideoFile} = await import('./engines/video.js')
        const steps = Number(new URLSearchParams(location.search).get('videoSteps')) || 20 // fewer only for quick tests
        const clip = await generateVideo({model, prompt: text, frames: state.videoFrames, steps, device: state.device, signal, onStatus: say})
        say('Making the video file')
        // A few frames last a fraction of a second at 24 fps, so each is held for 4 frame times.
        const file = await toVideoFile(clip, {hold: 4})
        const first = document.createElement('canvas')
        first.width = clip.frames[0].width
        first.height = clip.frames[0].height
        first.getContext('2d').putImageData(clip.frames[0], 0, 0)
        if (file) {
          const url = URL.createObjectURL(file)
          reply.body.replaceChildren(el('video', {controls: true, loop: true, autoplay: true, muted: true, playsinline: true, src: url, poster: first.toDataURL('image/jpeg', 0.8)}))
          reply.msg.append(el('div', {class: 'tools'}, el('a', {href: url, download: `webia-video.${file.type.includes('mp4') ? 'mp4' : 'webm'}`, text: 'Save'}),
            el('span', {class: 'muted', text: `${clip.frames.length} frames, shown at a quarter speed`})))
        } else {
          first.className = 'shot'
          reply.body.replaceChildren(first)
        }
      } else if (model.engine === 'music-m') {
        const {generateMagenta} = await import('./engines/magenta.js')
        state.usedMusic = true
        if (state.usedImage) await (await import('./engines/image.js')).release()
        const o = state.musicM
        const wav = await generateMagenta({model, prompt: text, seconds: o.seconds, track: track?.data ?? null, role: o.role,
          guidance: {style: o.style, audio: o.audio, role: o.roleCfg}, signal, onStatus: say})
        const url = URL.createObjectURL(wav)
        reply.body.replaceChildren(el('audio', {controls: true, src: url}))
        reply.msg.append(el('div', {class: 'tools'}, el('a', {href: url, download: 'webia-music.wav', text: 'Save'}),
          el('span', {class: 'muted', text: track ? 'with your track mixed in' : ''})))
      } else {
        const {generateMusic} = await import('./engines/music.js')
        state.usedMusic = true
        if (state.usedImage) await (await import('./engines/image.js')).release()
        const wav = await generateMusic({model, prompt: text, seconds: 10, backend: state.backend, device: state.device, signal, onStatus: say})
        const url = URL.createObjectURL(wav)
        reply.body.replaceChildren(el('audio', {controls: true, src: url}))
        reply.msg.append(el('div', {class: 'tools'}, el('a', {href: url, download: 'webia-music.wav', text: 'Save'})))
      }
    } catch (e) {
      reply.body.replaceChildren(el('div', {class: 'error', text: e.message}))
    }
    reply.msg.scrollIntoView({block: 'end', behavior: 'smooth'})
  })
}

function copyButton(text) {
  return el('button', {class: 'link', type: 'button', text: 'Copy', onclick: (e) => {
    navigator.clipboard?.writeText(text).then(() => { e.target.textContent = 'Copied' }).catch(() => {})
  }})
}

/** GGUF files dropped on the page: used for this visit, from where they are. */
async function useDroppedGguf(files) {
  const store = new FolderStore({files: files.map((f) => Object.defineProperty(f, 'webkitRelativePath', {value: `dropped/${f.name}`}))})
  state.stores.folder = store
  await refreshModels()
  const m = state.models.find((x) => x.store === store)
  if (m) pickModel(m, 'chat')
  toast(`Using ${files.map((f) => f.name).join(', ')} for this visit.`, null)
  setTimeout(hideToast, 3000)
}

/* ---------- search ---------- */

async function search(text) {
  const results = $('#results')
  results.hidden = false
  results.replaceChildren(el('p', {class: 'muted', text: 'Searching Hugging Face…'}))
  const mode = ['chat', 'hear', 'speak'].includes(state.mode) ? state.mode : 'chat'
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
  if (document.body.classList.contains('talking')) results.scrollIntoView({behavior: 'smooth'})
}

function readyRow(r) {
  const have = state.models.find((m) => m.id === r.id && m.complete !== false)
  return el('div', {class: 'result'},
    el('div', {},
      el('div', {class: 'name'}, r.name, el('span', {class: 'kind', text: KIND_NAMES[r.kind]})),
      el('div', {class: 'does', text: r.does}),
      el('div', {class: 'meta', text: `${formatSize(r.size)} · ${r.licence}${r.needsGpu && !state.device?.webgpu ? ' · needs WebGPU, which this browser lacks' : ''}`}),
    ),
    have
      ? el('button', {class: 'button', type: 'button', text: 'Use', onclick: () => { pickModel(have, r.kind); $('#models').close() }})
      : el('button', {class: 'button primary', type: 'button', text: 'Download', onclick: () => downloadReady(r).catch(toastError)}),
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
    if (added) pickModel(added, model.kind)
    toast(`${model.name} is ready.`, 1)
    setTimeout(hideToast, 2500)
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
}

function renderModels() {
  const places = $('#places')
  places.replaceChildren()
  for (const [kind, store] of Object.entries(state.stores)) {
    if (!store) continue
    const sub = {stick: 'Webia is running from the stick', folder: store.writable ? 'Picked folder' : 'Read only in this browser', browser: 'Private storage of this browser'}[kind]
    places.append(el('button', {class: 'place', type: 'button', 'aria-pressed': String(state.place === store), disabled: !store.writable && kind !== 'folder',
      onclick: () => { if (store.writable) { choosePlace(kind); renderModels() } }}, placeName(store), el('small', {text: sub})))
  }
  const hint = $('#place-hint')
  hint.textContent = state.stores.stick
    ? 'Downloads go straight onto the USB stick.'
    : state.device?.folderWrite
      ? 'Pick the models folder on your USB stick to read and save models there.'
      : `${state.device?.browser ?? 'This browser'} can read models from a picked folder, but saves downloads in its own storage. Start Webia from the stick to save onto it.`
  $('#pick-folder').textContent = state.savedHandle && !state.stores.folder ? 'Reconnect my USB stick' : 'Use my USB stick…'
  $('#pick-folder').hidden = Boolean(state.stores.stick)
  $('#pick-folder').nextElementSibling.hidden = Boolean(state.stores.stick)

  const mine = $('#mine')
  mine.replaceChildren()
  if (!state.models.length) mine.append(el('p', {class: 'empty', text: 'None yet. Download one below, or paste a model link in the box.'}))
  for (const m of state.models) {
    const size = m.files.reduce((a, f) => a + (f.size ?? 0), 0)
    const inUse = Object.values(state.picked).includes(keyOf(m))
    mine.append(el('div', {class: 'result'},
      el('div', {},
        el('div', {class: 'name'}, m.name, el('span', {class: 'kind', text: KIND_NAMES[m.kind ?? 'chat'] ?? m.kind})),
        el('div', {class: 'meta', text: [formatSize(size), placeName(m.store), m.licence, m.complete === false && 'incomplete: download again'].filter(Boolean).join(' · ')}),
      ),
      el('div', {class: 'row'},
        el('button', {class: inUse ? 'button' : 'button primary', type: 'button', text: inUse ? 'In use' : 'Use', disabled: m.complete === false,
          onclick: () => { pickModel(m, m.kind ?? 'chat'); $('#models').close() }}),
        (m.store.writable || m.store.kind === 'stick') && el('button', {class: 'link', type: 'button', text: 'Delete', onclick: () => removeModel(m).catch(toastError)}),
      ),
    ))
  }

  const ready = $('#ready')
  ready.replaceChildren(...READY.map(readyRow))
  renderDevice()
}

async function removeModel(m) {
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
  if (!d) return
  const rows = [
    ['Browser', d.browser],
    ['WebGPU', d.webgpu ? `yes (${d.gpu.name})` : 'no: models run on the CPU'],
    ['Threads', d.threads ? `on (${d.cores} cores)` : 'off: one CPU thread'],
    ['llama.cpp build', modernWasm(d) ? 'modern (64-bit, large models)' : 'compatible (32-bit, models up to about 2 GB)'],
    ['Running from', state.stores.stick ? `USB stick (webia-serve ${state.stores.stick.info.version})` : location.host || 'this computer'],
  ]
  if (state.stores.stick?.info.free) rows.push(['Free on the stick', formatSize(state.stores.stick.info.free)])
  $('#device').replaceChildren(...rows.flatMap(([k, v]) => [el('dt', {text: k}), el('dd', {text: v})]))
}

/* ---------- toast ---------- */

function toast(text, fraction) {
  $('#toast').hidden = false
  $('#toast-text').textContent = text
  const bar = $('#toast-bar')
  bar.hidden = fraction === null
  if (fraction === null) return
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
  $('#toast-cancel').hidden = true
  setTimeout(hideToast, 6000)
}

start().catch(toastError)
