// Small helpers: audio in the shape llama.cpp's speech models take, the words
// out of their answers, and byte counts for people.

/** What a speech model is given: 16 kHz mono. */
export const SAMPLE_RATE = 16_000

/** Seconds of audio per request: well inside every audio projector's window. */
const WINDOW_SECONDS = 30

/**
 * Samples as a 16-bit PCM WAV file: the format llama.cpp's audio decoder
 * reads on every build, and the smallest lossless one it takes.
 *
 * @param {Float32Array} samples mono, -1…1
 * @param {number} [rate]
 * @returns {Uint8Array}
 */
export function encodeWav(samples, rate = SAMPLE_RATE) {
  const bytes = new Uint8Array(44 + samples.length * 2)
  const view = new DataView(bytes.buffer)
  const text = (offset, value) => {
    for (let index = 0; index < value.length; index++) bytes[offset + index] = value.charCodeAt(index)
  }
  text(0, 'RIFF')
  view.setUint32(4, 36 + samples.length * 2, true)
  text(8, 'WAVE')
  text(12, 'fmt ')
  view.setUint32(16, 16, true) // the size of this chunk
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, 1, true) // mono
  view.setUint32(24, rate, true)
  view.setUint32(28, rate * 2, true) // bytes a second
  view.setUint16(32, 2, true) // bytes a frame
  view.setUint16(34, 16, true) // bits a sample
  text(36, 'data')
  view.setUint32(40, samples.length * 2, true)
  for (let index = 0; index < samples.length; index++) {
    const sample = Math.max(-1, Math.min(1, samples[index] || 0))
    view.setInt16(44 + index * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true)
  }
  return bytes
}

/**
 * A recording cut into windows of WINDOW_SECONDS, the last one shorter.
 *
 * No overlap: a window boundary can split a word, but an overlap makes the
 * model write the same words twice, which is worse to read and harder to
 * undo than one word cut in half.
 *
 * @param {Float32Array} samples
 * @param {number} [rate]
 * @returns {Float32Array[]}
 */
export function windows(samples, rate = SAMPLE_RATE) {
  const size = WINDOW_SECONDS * rate
  const out = []
  for (let start = 0; start < samples.length; start += size) out.push(samples.subarray(start, start + size))
  return out
}

/**
 * The words from a model's answer, without the markers some models add.
 *
 * Qwen3-ASR starts with `language English<asr_text>`; reasoning models wrap
 * a preamble in <think>; others quote the transcript or add "Transcript:".
 *
 * @param {string} text
 * @returns {string}
 */
export function cleanTranscript(text) {
  return String(text ?? '')
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .replace(/(^|\s)language\s+[^\s<]*\s*<asr_text>/gi, '$1')
    .replace(/<\/?asr_text>/gi, '')
    .replace(/^\s*(transcript(ion)?|text)\s*:\s*/i, '')
    .replace(/^\s*["“](.*)["”]\s*$/s, '$1')
    .replace(/[ \t]+/g, ' ')
    .trim()
}

/** A byte count as the panel shows it. */
export function formatSize(bytes) {
  if (bytes >= 1e9) return `${(bytes / 1e9).toFixed(2)} GB`
  return `${Math.max(1, Math.round(bytes / 1e6))} MB`
}
