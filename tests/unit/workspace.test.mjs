import {test} from 'node:test'
import assert from 'node:assert/strict'
import {laptop, laptopModels, importToFolder} from '../../webia/lib/gguf.js'
import {configuration, tasks} from '../../webia/lib/device.js'
import {modelsFromFiles} from '../../webia/lib/library.js'

function file(name) {
  const data = new Uint8Array(80)
  data.set([71, 71, 85, 70, 3, 0, 0, 0, 1])
  return new File([data], name)
}

test('direct files stay in place, sorted by part with projector last', async () => {
  const parts = ['a-00001-of-00002.gguf', 'a-00002-of-00002.gguf', 'mmproj.gguf'].map(file)
  const [m] = await laptopModels([...parts].reverse())
  assert.deepEqual(tasks(m), ['chat', 'vision'])
  laptop.blobs(m).forEach((blob, i) => assert.equal(blob, parts[i]))
  assert.equal((await laptopModels([file('a.gguf'), file('b.gguf')])).length, 2)
  for (const bad of [[parts[0]], [parts[2]], [parts[0], parts[0]], [file('../bad.gguf')],
    [parts[0], file('a-00002-of-00003.gguf')], [file('a.gguf'), file('b.gguf'), parts[2]],
    [new File(['GGUF'], 'x.gguf')], [new File([new Uint8Array(80)], 'x.gguf')]]) {
    await assert.rejects(laptopModels(bad))
  }
})

test('incomplete hosted copies are hidden and missing write permission is recoverable', async () => {
  const files = [{path: 'x/import.part'}, {path: 'x/m.gguf', size: 80}]
  assert.deepEqual(await modelsFromFiles(files), [])
  await assert.rejects(importToFolder({}, {requestPermission: async () => 'denied'}), /writable/)
})

const device = {browser: 'Chrome', memory64: true, jspi: true, memory: 16, webgpu: true, gpu: {f16: true}, threads: true, cores: 12}
const chat = {kind: 'chat', engine: 'gguf', files: [{size: 3e9}], store: {kind: 'stick'}}
const native = {runner: 'native', native: 'mistralrs'}

test('compatible engines and memory budgets follow the actual device and model source', () => {
  const auto = configuration(device, chat, 'chat', {})
  assert.equal(auto.engine, 'wllama')
  assert.equal(auto.backend, 'webgpu')
  assert.equal(auto.threads, 8)
  const small = configuration({...device, memory: 2, webgpu: false, threads: false}, chat, 'chat', {})
  assert.equal(small.backend, 'cpu')
  assert.equal(small.threads, 1)
  assert.equal(small.context, 1024)
  assert.match(small.warning, /memory/)
  assert.match(configuration({...device, jspi: false}, chat, 'chat', {}).warning, /2 GB/)
  assert.equal(configuration(device, {...chat, engine: 'omni'}, 'chat', native).engine, 'omni')
  assert.equal(configuration(device, {...chat, store: laptop}, 'chat', native).engine, 'wllama')
  assert.equal(configuration(device, chat, 'chat', native).engine, 'mistralrs')
  assert.equal(configuration(device, chat, 'vision', native).engine, 'wllama')
  assert.match(configuration(device, {...chat, engine: 'karume'}, 'video', {backend: 'cpu'}).warning, /WebGPU/)
  assert.equal(configuration(device, {...chat, engine: 'musicgen'}, 'music', {}).backend, 'cpu')
  assert.equal(configuration(device, {...chat, engine: 'music-m', needsGpu: true}, 'music', {}).backend, 'webgpu')
  assert.match(configuration({...device, threads: false}, chat, 'hear', {}).warning, /isolation/)
})
