// The Hugging Face model search behind the box.

/** What to search for in each mode: llama.cpp GGUF models, by task. */
const TASK = {
  chat: '',
  hear: 'automatic-speech-recognition',
  speak: 'text-to-speech',
}

/**
 * Search Hugging Face for GGUF models.
 *
 * @param {string} query
 * @param {{mode?: string, limit?: number, signal?: AbortSignal}} options
 * @returns {Promise<{id: string, downloads: number, likes: number, task?: string, updated?: string, gated: boolean}[]>}
 */
export async function searchHub(query, {mode = 'chat', limit = 24, signal} = {}) {
  const p = new URLSearchParams({filter: 'gguf', sort: 'downloads', direction: '-1', limit: String(limit)})
  if (query) p.set('search', query)
  if (TASK[mode]) p.set('pipeline_tag', TASK[mode])
  const r = await fetch(`https://huggingface.co/api/models?${p}`, {signal})
  if (!r.ok) throw new Error(`Hugging Face answered ${r.status}. Are you online?`)
  const list = await r.json()
  return list.map((m) => ({
    id: m.id ?? m.modelId,
    downloads: m.downloads ?? 0,
    likes: m.likes ?? 0,
    task: m.pipeline_tag,
    updated: m.lastModified ?? m.createdAt,
    gated: Boolean(m.gated),
  }))
}

/** 1234567 -> "1.2M". */
export function short(n) {
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}k`
  return String(n)
}

/** The mode a model belongs in, from its task and name. */
export function kindOf({task, name = ''}) {
  if (task === 'automatic-speech-recognition' || /asr|whisper|speech-to-text/i.test(name)) return 'hear'
  if (task === 'text-to-speech' || /tts/i.test(name)) return 'speak'
  return 'chat'
}
