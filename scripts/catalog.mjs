// Pins the ready-to-download models: asks Hugging Face for each repo's current
// commit, file sizes and SHA-256s, and writes webia/lib/catalog-data.js.
// Run with `node scripts/catalog.mjs` when the list below changes.
import {writeFile} from 'node:fs/promises'

// Magenta RealTime 3 (Music-M.rs): the codec and the text part of MusicCoCa, shared by both sizes.
const MUSIC_M_SHARED = ['spectrostream/codec.safetensors', 'musiccoca/spm.model', 'musiccoca/text_encoder.tflite',
  'musiccoca/pretrained_vector_quantizer.tflite', 'musiccoca/mapper.tflite']

const LIST = [
  {id: 'smollm2-135m', kind: 'chat', name: 'SmolLM2 135M', engine: 'gguf', repo: 'bartowski/SmolLM2-135M-Instruct-GGUF',
    files: ['SmolLM2-135M-Instruct-Q4_K_M.gguf'], licence: 'Apache-2.0',
    does: 'A tiny test model. Its answers are weak, but it loads in seconds on any computer.'},
  {id: 'qwen3.5-0.8b', kind: 'chat', name: 'Qwen3.5 0.8B', engine: 'gguf', repo: 'ggml-org/Qwen3.5-0.8B-GGUF',
    files: ['Qwen3.5-0.8B-Q4_0.gguf', 'mmproj-Qwen3.5-0.8B-Q8_0.gguf'], licence: 'Apache-2.0', vision: true, default: true,
    does: 'Small chat model that can also look at a picture you add. A good first model.'},
  {id: 'smolvlm-256m', kind: 'chat', name: 'SmolVLM 256M', engine: 'gguf', repo: 'ggml-org/SmolVLM-256M-Instruct-GGUF',
    files: ['SmolVLM-256M-Instruct-Q8_0.gguf', 'mmproj-SmolVLM-256M-Instruct-Q8_0.gguf'], licence: 'Apache-2.0', vision: true,
    does: 'Very small picture describer. Fast, short answers.'},
  {id: 'qwen3-asr-0.6b', kind: 'hear', name: 'Qwen3-ASR 0.6B', engine: 'gguf', repo: 'ggml-org/Qwen3-ASR-0.6B-GGUF',
    files: ['Qwen3-ASR-0.6B-Q8_0.gguf', 'mmproj-Qwen3-ASR-0.6B-Q8_0.gguf'], licence: 'Apache-2.0', default: true,
    does: 'Speech to text in many languages. Talk into the microphone or drop an audio file.'},
  {id: 'lfm3-omni-2b', kind: 'speak', name: 'LFM3-Omni 2B', engine: 'gguf', repo: 'ggml-org/LFM3-Omni-2B-GGUF',
    files: ['LFM3-Omni-2B-Q4_K_M.gguf', 'mmproj-LFM3-Omni-2B-Q8_0.gguf'], licence: 'LFM Open License v1.0 (free below $10M yearly revenue)', default: true,
    does: 'Reads text out loud in a few built-in voices. It can also chat and listen.'},
  {id: 'qwen3-tts-1.7b', kind: 'speak', name: 'Qwen3-TTS 1.7B', engine: 'gguf', repo: 'ggml-org/Qwen3-TTS-12Hz-1.7B-Base-GGUF',
    files: ['Qwen3-TTS-12Hz-1.7B-Base-Q4_K_M.gguf', 'mmproj-Qwen3-TTS-12Hz-1.7B-Base-Q8_0.gguf'], licence: 'Apache-2.0',
    does: 'Reads text out loud in the voice of a short recording you give it.'},
  {id: 'sd-turbo', kind: 'image', name: 'SD-Turbo', engine: 'sdturbo', repo: 'schmuell/sd-turbo-ort-web',
    files: ['text_encoder/model.onnx', 'unet/model.onnx', 'vae_decoder/model.onnx',
      'tokenizer/merges.txt', 'tokenizer/vocab.json', 'tokenizer/tokenizer_config.json', 'tokenizer/special_tokens_map.json'],
    licence: 'Stability AI non-commercial research licence', default: true, needsGpu: true,
    does: 'Makes a 512 × 512 picture from a sentence in one step. Needs WebGPU.'},
  {id: 'musicgen-small', kind: 'music', name: 'MusicGen small', engine: 'musicgen', repo: 'Xenova/musicgen-small',
    files: ['config.json', 'generation_config.json', 'preprocessor_config.json', 'tokenizer.json', 'tokenizer_config.json', 'special_tokens_map.json',
      'onnx/text_encoder_quantized.onnx', 'onnx/decoder_model_merged_quantized.onnx', 'onnx/encodec_decode.onnx'],
    licence: 'CC-BY-NC-4.0 (non-commercial only)', default: true,
    does: 'Makes a short piece of instrumental music from a description.'},
  {id: 'music-m-q4', kind: 'music', name: 'Magenta RealTime 3 (q4)', engine: 'music-m', quant: 'q4', repo: 'Lucasgitguy-co/Music-M.rs',
    files: ['q4/config.json', 'q4/model-00001-of-00003.safetensors', 'q4/model-00002-of-00003.safetensors', 'q4/model-00003-of-00003.safetensors', ...MUSIC_M_SHARED],
    licence: "CC-BY-4.0 and Google's terms of use", needsGpu: true,
    does: "Google's live music model. Describe music, or add a track and pick a part, and it plays along. Needs WebGPU."},
  {id: 'music-m-q8', kind: 'music', name: 'Magenta RealTime 3 (q8)', engine: 'music-m', quant: 'q8', repo: 'Lucasgitguy-co/Music-M.rs',
    files: ['q8/config.json', ...[1, 2, 3, 4, 5, 6].map((i) => `q8/model-0000${i}-of-00006.safetensors`), ...MUSIC_M_SHARED],
    licence: "CC-BY-4.0 and Google's terms of use", needsGpu: true,
    does: 'The same, a bit closer to the original and slower. For a stick with room to spare.'},
]

// Video: Wan2.2 TI2V 5B for the Karume WebGPU runtime. Its karume.json lists every part with size
// and SHA-256 (some parts live in a second repo, the umT5 text encoder); take the parts of one quant.
const KARUME = {repo: 'hdae/karume-wan2.2', model: 'ti2v-5b', quant: 'f16+dit8'}
async function karume() {
  const info = await (await fetch(`https://huggingface.co/api/models/${KARUME.repo}`)).json()
  const commit = info.sha
  const manifestUrl = `https://huggingface.co/${KARUME.repo}/resolve/${commit}/karume.json`
  const text = await (await fetch(manifestUrl)).text()
  const manifest = JSON.parse(text)
  const m = manifest.models[KARUME.model]
  const files = new Map()
  const add = (repo, revision, path, size, sha256) => {
    const local = `${repo}/${path}`
    if (!files.has(local)) files.set(local, {path: local, size, sha256, url: `https://huggingface.co/${repo}/resolve/${revision}/${path}`})
  }
  const {createHash} = await import('node:crypto')
  add(KARUME.repo, commit, 'karume.json', Buffer.byteLength(text), createHash('sha256').update(text).digest('hex'))
  for (const [component, dtype] of Object.entries(m.quants[KARUME.quant].weights)) {
    for (const part of m.weights[component][dtype].container.parts) add(part.repo ?? KARUME.repo, part.revision ?? commit, part.path, part.size, part.sha256)
  }
  for (const asset of Object.values(m.assets)) add(KARUME.repo, commit, asset.path, asset.size, asset.sha256)
  const list = [...files.values()]
  return {id: 'wan2.2-5b', kind: 'video', name: 'Wan2.2 5B (experimental)', engine: 'karume', repo: KARUME.repo, host: 'hf', commit,
    quant: KARUME.quant, licence: 'Apache-2.0', needsGpu: true, default: true,
    does: 'Makes a short 1280 × 704 video clip from a sentence. Very slow: about 17 minutes for 5 frames on a MacBook Air M4.',
    files: list, size: list.reduce((a, f) => a + f.size, 0)}
}

// LvW-Clone: our cleaner GGUF plus the parts of ZONOS3-Mini's web export that speaker-embedding cloning reads.
// The ZONOS3 files are `streamed`: the stick keeps a copy; other places let the engine fetch them from Hugging Face.
const CLONE = {repo: 'Lucasgitguy-co/LvW-Clone-GGUF', cleaner: 'lvw-clone-cleaner-f16.gguf', zonos: 'Zyphra/ZONOS3-Mini',
  zonosDirs: ['web/backbone/', 'web/zac/', 'web/spk/', 'web/voices/', 'web/laci/', 'web/companions/']}
async function lvwClone() {
  const pin = async (repo) => {
    const info = await (await fetch(`https://huggingface.co/api/models/${repo}?blobs=true`)).json()
    return {commit: info.sha, siblings: info.siblings}
  }
  const ours = await pin(CLONE.repo)
  const z = await pin(CLONE.zonos)
  const {createHash} = await import('node:crypto')
  const files = []
  const add = async (repo, commit, s, local, streamed) => {
    const url = `https://huggingface.co/${repo}/resolve/${commit}/${s.rfilename.split('/').map(encodeURIComponent).join('/')}`
    let sha256 = s.lfs?.sha256
    if (!sha256) sha256 = createHash('sha256').update(Buffer.from(await (await fetch(url)).arrayBuffer())).digest('hex')
    files.push({path: local, size: s.size, sha256, url, ...(streamed && {streamed: true})})
  }
  const cleaner = ours.siblings.find((s) => s.rfilename === CLONE.cleaner)
  if (!cleaner) throw new Error(`${CLONE.repo}: no ${CLONE.cleaner}`)
  await add(CLONE.repo, ours.commit, cleaner, `cleaner/${CLONE.cleaner}`, false)
  for (const s of z.siblings.filter((x) => CLONE.zonosDirs.some((d) => x.rfilename.startsWith(d)))) await add(CLONE.zonos, z.commit, s, s.rfilename, true)
  return {id: 'lvw-clone', kind: 'speak', name: 'LvW-Clone (ZONOS3-Mini)', engine: 'zonos3', repo: CLONE.repo, host: 'hf',
    commit: ours.commit, zonosCommit: z.commit, licence: 'Apache-2.0', needsGpu: true,
    does: 'Speaks in the voice of a short recording you add, in 43 languages. An optional cleaner can tidy a noisy sample first. Needs WebGPU.',
    files, size: files.reduce((a, f) => a + f.size, 0)}
}

const out = []
for (const item of LIST) {
  const r = await fetch(`https://huggingface.co/api/models/${item.repo}?blobs=true`)
  if (!r.ok) throw new Error(`${item.repo}: ${r.status}`)
  const info = await r.json()
  const files = item.files.map((path) => {
    const s = info.siblings.find((f) => f.rfilename === path)
    if (!s) throw new Error(`${item.repo}: no ${path}`)
    return {path, size: s.size, ...(s.lfs?.sha256 && {sha256: s.lfs.sha256})}
  })
  out.push({...item, host: 'hf', commit: info.sha, files, size: files.reduce((a, f) => a + f.size, 0)})
}

out.push(await lvwClone())
out.push(await karume())

const body = `// Written by scripts/catalog.mjs: the ready-to-download models, pinned to a
// commit, with each file's size and SHA-256. Do not edit by hand.
export const READY = ${JSON.stringify(out, null, 2)}
`
await writeFile(new URL('../webia/lib/catalog-data.js', import.meta.url), body)
console.log(out.map((m) => `${m.id} ${(m.size / 1e9).toFixed(2)} GB`).join('\n'))
