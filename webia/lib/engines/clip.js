// CLIP's byte-pair tokenizer, for Stable Diffusion prompts. Built from the
// model's own vocab.json and merges.txt, so nothing else has to be fetched.

const START = 49406
const END = 49407
const LENGTH = 77

/** GPT-2's byte to printable-character table, which CLIP reuses. */
function byteTable() {
  const bs = []
  for (let i = 33; i <= 126; i++) bs.push(i)
  for (let i = 161; i <= 172; i++) bs.push(i)
  for (let i = 174; i <= 255; i++) bs.push(i)
  const cs = [...bs]
  let n = 0
  for (let b = 0; b < 256; b++) {
    if (!bs.includes(b)) {
      bs.push(b)
      cs.push(256 + n++)
    }
  }
  const table = new Array(256)
  bs.forEach((b, i) => { table[b] = String.fromCodePoint(cs[i]) })
  return table
}

const PATTERN = /<\|startoftext\|>|<\|endoftext\|>|'s|'t|'re|'ve|'m|'ll|'d|[\p{L}]+|[\p{N}]|[^\s\p{L}\p{N}]+/giu

export class ClipTokenizer {
  /**
   * @param {Record<string, number>} vocab from vocab.json
   * @param {string} merges the text of merges.txt
   */
  constructor(vocab, merges) {
    this.vocab = vocab
    this.bytes = byteTable()
    const lines = merges.split('\n').slice(1, 49152 - 256 - 2 + 1)
    this.ranks = new Map(lines.filter(Boolean).map((line, i) => [line, i]))
    this.cache = new Map()
  }

  bpe(token) {
    if (this.cache.has(token)) return this.cache.get(token)
    let word = [...token.slice(0, -1)].concat(`${token.at(-1)}</w>`)
    if (word.length === 1) return word
    for (;;) {
      let best = null
      let bestRank = Infinity
      for (let i = 0; i < word.length - 1; i++) {
        const rank = this.ranks.get(`${word[i]} ${word[i + 1]}`)
        if (rank !== undefined && rank < bestRank) {
          bestRank = rank
          best = i
        }
      }
      if (best === null) break
      const [a, b] = [word[best], word[best + 1]]
      const next = []
      for (let i = 0; i < word.length; i++) {
        if (i < word.length - 1 && word[i] === a && word[i + 1] === b) {
          next.push(a + b)
          i++
        } else next.push(word[i])
      }
      word = next
      if (word.length === 1) break
    }
    this.cache.set(token, word)
    return word
  }

  /** Token ids for a prompt: start, the text, end, padded with end to 77. */
  encode(text) {
    const clean = String(text).replace(/\s+/g, ' ').trim().toLowerCase()
    const ids = [START]
    for (const match of clean.matchAll(PATTERN)) {
      const bytes = new TextEncoder().encode(match[0])
      const token = [...bytes].map((b) => this.bytes[b]).join('')
      for (const piece of this.bpe(token)) {
        const id = this.vocab[piece]
        if (id !== undefined) ids.push(id)
      }
    }
    const out = ids.slice(0, LENGTH - 1)
    out.push(END)
    while (out.length < LENGTH) out.push(END)
    return out
  }
}
