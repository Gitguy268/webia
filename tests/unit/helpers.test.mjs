import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash, randomBytes} from 'node:crypto'
import {Sha256} from '../../webia/lib/sha256.js'
import {encodeWav, windows, cleanTranscript, formatSize, SAMPLE_RATE} from '../../webia/lib/audio.js'

test('streamed SHA-256 matches Node for any chunking', () => {
  for (const size of [0, 1, 55, 56, 63, 64, 65, 1000, 70_001]) {
    const data = randomBytes(size)
    const hash = new Sha256()
    for (let at = 0; at < size; at += 977) hash.update(data.subarray(at, at + 977))
    assert.equal(hash.hex(), createHash('sha256').update(data).digest('hex'), `size ${size}`)
  }
})

test('WAV header and samples', () => {
  const wav = encodeWav(Float32Array.from([0, 1, -1, 2]))
  const view = new DataView(wav.buffer)
  assert.equal(new TextDecoder().decode(wav.subarray(0, 4)), 'RIFF')
  assert.equal(view.getUint32(24, true), SAMPLE_RATE)
  assert.equal(view.getUint32(40, true), 8)
  assert.deepEqual([0, 1, 2, 3].map((i) => view.getInt16(44 + i * 2, true)), [0, 32767, -32768, 32767])
})

test('long recordings are cut into 30 second windows', () => {
  const parts = windows(new Float32Array(SAMPLE_RATE * 65))
  assert.deepEqual(parts.map((p) => p.length / SAMPLE_RATE), [30, 30, 5])
})

test('model markers are taken out of a transcript', () => {
  assert.equal(cleanTranscript('language English<asr_text>Hello there.'), 'Hello there.')
  assert.equal(cleanTranscript('<think>hm</think> Transcript: "Hi."'), 'Hi.')
})

test('sizes for people', () => {
  assert.equal(formatSize(105_454_432), '105 MB')
  assert.equal(formatSize(13_017_000_000), '13.02 GB')
})
