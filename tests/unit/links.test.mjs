import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parseLink, groupGguf, quantOf, isBareRepo, fileUrl, modelId, listFiles} from '../../webia/lib/links.js'
import {modelsFromFiles} from '../../webia/lib/library.js'

test('Hugging Face links', () => {
  assert.deepEqual(parseLink('https://huggingface.co/ggml-org/Qwen3.5-0.8B-GGUF'), {host: 'hf', repo: 'ggml-org/Qwen3.5-0.8B-GGUF'})
  assert.deepEqual(parseLink('huggingface.co/a/b/blob/main/x-Q4_K_M.gguf'), {host: 'hf', repo: 'a/b', ref: 'main', path: 'x-Q4_K_M.gguf'})
  assert.deepEqual(parseLink('https://hf.co/a/b/resolve/abc/dir/m.gguf?download=true'), {host: 'hf', repo: 'a/b', ref: 'abc', path: 'dir/m.gguf'})
  assert.deepEqual(parseLink('hf:a/b:Q8_0'), {host: 'hf', repo: 'a/b', pattern: 'Q8_0'})
  assert.equal(parseLink('https://huggingface.co/datasets/a/b'), null)
})

test('ModelScope links', () => {
  assert.deepEqual(parseLink('https://modelscope.cn/models/Qwen/Qwen2.5-0.5B-Instruct-GGUF'), {host: 'modelscope', repo: 'Qwen/Qwen2.5-0.5B-Instruct-GGUF'})
  assert.deepEqual(parseLink('https://www.modelscope.cn/models/Qwen/X/file/view/master/q4.gguf'), {host: 'modelscope', repo: 'Qwen/X', ref: 'master', path: 'q4.gguf'})
  assert.deepEqual(parseLink('https://modelscope.cn/models/Qwen/X/resolve/master/q4.gguf'), {host: 'modelscope', repo: 'Qwen/X', ref: 'master', path: 'q4.gguf'})
})

test('GitHub links', () => {
  assert.deepEqual(parseLink('https://github.com/o/r'), {host: 'github', repo: 'o/r'})
  assert.deepEqual(parseLink('https://github.com/o/r/releases'), {host: 'github', repo: 'o/r', release: 'latest'})
  assert.deepEqual(parseLink('https://github.com/o/r/releases/tag/v1'), {host: 'github', repo: 'o/r', release: 'v1'})
  assert.deepEqual(parseLink('https://github.com/o/r/releases/download/v1/m.gguf'), {host: 'github', repo: 'o/r', release: 'v1', path: 'm.gguf'})
  assert.deepEqual(parseLink('https://github.com/o/r/blob/main/models/m.gguf'), {host: 'github', repo: 'o/r', ref: 'main', path: 'models/m.gguf'})
  assert.deepEqual(parseLink('https://raw.githubusercontent.com/o/r/main/m.gguf'), {host: 'github', repo: 'o/r', ref: 'main', path: 'm.gguf'})
})

test('GitLab links, nested groups and the API form', () => {
  assert.deepEqual(parseLink('https://gitlab.com/g/sub/p'), {host: 'gitlab', repo: 'g/sub/p'})
  assert.deepEqual(parseLink('https://gitlab.com/g/p/-/blob/main/m.gguf'), {host: 'gitlab', repo: 'g/p', ref: 'main', path: 'm.gguf'})
  assert.deepEqual(parseLink('https://gitlab.com/g/p/-/raw/main/d/m.gguf?inline=false'), {host: 'gitlab', repo: 'g/p', ref: 'main', path: 'd/m.gguf'})
  assert.equal(fileUrl({host: 'gitlab', repo: 'g/p'}, 'd/m.gguf', 'main'),
    'https://gitlab.com/api/v4/projects/g%2Fp/repository/files/d%2Fm.gguf/raw?ref=main&lfs=true')
})

test('plain text is not a link', () => {
  assert.equal(parseLink('what is a llama'), null)
  assert.equal(parseLink('hello'), null)
  assert.equal(isBareRepo('ggml-org/Qwen3.5-0.8B-GGUF'), true)
  assert.equal(isBareRepo('and/or'), true) // the box asks before treating it so
  assert.equal(isBareRepo('a b/c'), false)
})

test('quants, splits and projectors', () => {
  assert.equal(quantOf('Qwen3.5-0.8B-Q4_0.gguf'), 'Q4_0')
  assert.equal(quantOf('SmolLM2-135M-Instruct-Q4_K_M.gguf'), 'Q4_K_M')
  assert.equal(quantOf('model-IQ4_XS-00001-of-00002.gguf'), 'IQ4_XS')
  const g = groupGguf([
    {path: 'm-Q8_0.gguf', size: 8},
    {path: 'm-Q4_K_M-00001-of-00002.gguf', size: 2},
    {path: 'm-Q4_K_M-00002-of-00002.gguf', size: 2},
    {path: 'mmproj-m-BF16.gguf', size: 3},
    {path: 'mmproj-m-Q8_0.gguf', size: 1},
    {path: 'mtp-m-Q4_0.gguf', size: 1},
    {path: 'README.md'},
  ].map((f) => ({...f, url: f.path})))
  assert.equal(g.choices[0].quant, 'Q4_K_M')
  assert.equal(g.choices[0].files.length, 2)
  assert.equal(g.choices[0].size, 4)
  assert.equal(g.choices.length, 2) // mtp drafts are not offered
  assert.equal(g.projectors[0].path, 'mmproj-m-Q8_0.gguf')
})

test('model ids are folder-safe', () => {
  assert.equal(modelId('ggml-org/Qwen3.5-0.8B-GGUF', 'Q4_0'), 'Qwen3.5-0.8B-Q4_0')
  assert.equal(modelId('../evil', ''), 'evil')
})

test('listFiles on Hugging Face pins the commit and keeps checksums', async () => {
  const fake = async (url) => {
    assert.match(url, /^https:\/\/huggingface\.co\/api\/models\/a\/b\?blobs=true$/)
    return new Response(JSON.stringify({sha: 'c0ffee', cardData: {license: 'apache-2.0'}, pipeline_tag: 'text-generation',
      siblings: [{rfilename: 'm-Q4_K_M.gguf', size: 5, lfs: {sha256: 'ab'}}, {rfilename: 'README.md', size: 1}]}))
  }
  const r = await listFiles({host: 'hf', repo: 'a/b'}, {fetch: fake})
  assert.equal(r.files.length, 1)
  assert.equal(r.files[0].url, 'https://huggingface.co/a/b/resolve/c0ffee/m-Q4_K_M.gguf')
  assert.equal(r.files[0].sha256, 'ab')
  assert.equal(r.licence, 'apache-2.0')
})

test('ModelScope repo listing needs the stick; file links do not', async () => {
  const r = await listFiles({host: 'modelscope', repo: 'Q/X'}, {fetch: () => assert.fail('no fetch')})
  assert.equal(r.needsServer, true)
  const f = await listFiles({host: 'modelscope', repo: 'Q/X', path: 'q4.gguf'})
  assert.equal(f.files[0].url, 'https://modelscope.cn/models/Q/X/resolve/master/q4.gguf')
})

test('models found in a folder: manifests, guessed folders and loose files', async () => {
  const manifest = {id: 'a', name: 'A', kind: 'hear', engine: 'gguf', files: [{path: 'a.gguf', size: 3}, {path: 'mmproj-a.gguf', size: 2}]}
  const list = await modelsFromFiles([
    {path: 'a/webia.json', manifest},
    {path: 'a/a.gguf', size: 3},
    {path: 'a/mmproj-a.gguf', size: 2},
    {path: 'b/b.gguf', size: 9},
    {path: 'b/mmproj-b.gguf', size: 1},
    {path: 'loose.gguf', size: 4},
    {path: 'c/webia.json', manifest: {...manifest, files: [{path: 'c.gguf', size: 3}]}},
    {path: '.Trashes/x.gguf', size: 1},
  ], async (_, e) => e.manifest)
  const by = Object.fromEntries(list.map((m) => [m.id, m]))
  assert.equal(by.a.kind, 'hear')
  assert.equal(by.a.complete, true)
  assert.equal(by.b.files[1].path, 'mmproj-b.gguf')
  assert.equal(by['loose.gguf'].files[0].path, 'loose.gguf')
  assert.equal(by.c.complete, false)
  assert.equal(list.length, 4)
})

test('GitHub: ordinary files come from raw, Git LFS pointers from media', async () => {
  const fake = async (url) => new Response(JSON.stringify(url.endsWith('/repos/o/r') ? {default_branch: 'main'}
    : {tree: [{type: 'blob', path: 'small.gguf', size: 627549}, {type: 'blob', path: 'big.gguf', size: 134}]}))
  const r = await listFiles({host: 'github', repo: 'o/r'}, {fetch: fake})
  assert.equal(r.files[0].url, 'https://raw.githubusercontent.com/o/r/main/small.gguf')
  assert.equal(r.files[0].size, 627549)
  assert.equal(r.files[1].url, 'https://media.githubusercontent.com/media/o/r/main/big.gguf')
  assert.equal(r.files[1].size, undefined)
})
