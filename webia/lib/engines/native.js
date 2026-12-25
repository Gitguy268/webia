// Native engines (colibri, mistral.rs, Strata): programs webia-serve runs next to the browser, for
// models too big for a tab. Only from the USB stick or a local start, never on a hosted copy. The
// page talks to the running engine through webia-serve at /engine/v1/, with the same calls as llm.js.

let current = null // {key, info: {engine, model}, backend}

async function api(path, body, signal) {
  const r = await fetch(path, body === undefined ? {cache: 'no-store', signal} : {
    method: 'POST', signal, headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
  })
  const data = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(data.error || `webia-serve answered ${r.status}`)
  return data
}

/** What webia-serve says about each engine, or null when there is no webia-serve (hosted copy). */
export async function engines() {
  try {
    return await api('/api/engines')
  } catch {
    return null
  }
}

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const loaded = () => current

/**
 * Start an engine on a GGUF from the stick, downloading the engine first if it isn't there.
 *
 * @param {{key: string, engine: string, path?: string, say: (text: string) => void}} options
 *   path: the .gguf inside the stick's models folder (not needed for Strata, which uses its own)
 */
export async function load({key, engine, path, say, signal}) {
  let st = (await api('/api/engines', undefined, signal)).find((e) => e.name === engine)
  if (!st?.supported) throw new Error(`${st?.label ?? engine} doesn't run on this computer.`)
  if (st.needs) throw new Error(`${st.label} needs ${st.needs}.`)
  if (!st.installed && !st.ownModels) {
    if (!st.installing) await api(`/api/engines/${engine}/install`, {})
    for (;;) {
      st = (await api('/api/engines', undefined, signal)).find((e) => e.name === engine)
      if (st.error) throw new Error(`${st.label} download failed: ${st.error}`)
      if (st.installed && !st.installing) break
      say(`Downloading ${st.label} to the stick: ${Math.round((st.done / Math.max(st.total, 1)) * 100)}%`)
      await pause(500)
    }
  }
  if (current?.key === key) return
  current = null
  say(`Starting ${st.label} (the first start can take a minute)`)
  const {model} = await api(`/api/engines/${engine}/start`, {model: path ?? ''}, signal)
  current = {key, info: {engine, model}, backend: `${st.label}${st.ownModels ? ` (${model})` : ''}`}
}

export async function unload() {
  if (!current) return
  const {engine} = current.info
  current = null
  await api(`/api/engines/${engine}/stop`, {}).catch(() => {})
}

/**
 * Chat, streaming the answer. Text only: pictures and audio stay with the in-tab engines.
 *
 * @param {{messages: {role: string, content: string, image?: ArrayBuffer, audio?: ArrayBuffer}[],
 *   onText: (soFar: string) => void, signal?: AbortSignal, temperature?: number, maxTokens?: number}} options
 */
export async function chat({messages, onText, signal, temperature = 0.7, maxTokens = 1024}) {
  if (!current) throw new Error('No native engine is running.')
  if (messages.some((m) => m.image || m.audio)) throw new Error('Native engines here take text only. Choose llama.cpp in Advanced settings for pictures and audio.')
  const r = await fetch('/engine/v1/chat/completions', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    signal,
    body: JSON.stringify({
      model: current.info.model,
      messages: messages.map((m) => ({role: m.role, content: m.content})),
      stream: true, temperature, max_tokens: maxTokens,
      chat_template_kwargs: {enable_thinking: false},
    }),
  })
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error?.message ?? `the engine answered ${r.status}`)
  const reader = r.body.pipeThrough(new TextDecoderStream()).getReader()
  let text = ''
  let thought = ''
  let rest = ''
  for (;;) {
    const {value, done} = await reader.read()
    if (done) break
    rest += value
    const lines = rest.split('\n')
    rest = lines.pop()
    for (const line of lines) {
      if (!line.startsWith('data:')) continue
      const data = line.slice(5).trim()
      if (data === '[DONE]') return text || thought
      const delta = JSON.parse(data).choices?.[0]?.delta ?? {}
      if (delta.reasoning_content) {
        thought += delta.reasoning_content
        if (!text) onText(thought)
      }
      if (delta.content) {
        text += delta.content
        onText(text)
      }
    }
  }
  return text || thought
}
