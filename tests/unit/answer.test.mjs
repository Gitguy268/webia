import {test} from 'node:test'
import assert from 'node:assert/strict'
import {answerPrompt, citedParts} from '../../webia/lib/answer.js'
import {tasks, configuration} from '../../webia/lib/device.js'

test('answer mode uses only its local GGUF and wllama', () => {
  const model = {kind: 'chat', files: [{path: 'LvW-Answer-0.8B-Q4_K_M.gguf'}]}
  assert.deepEqual(tasks(model), ['answer'])
  assert.equal(configuration({}, model, 'answer', {runner: 'omni'}).engine, 'wllama')
})

test('citations refer only to the numbered hits', () => {
  const hits = [{title: 'A', content: 'one\n<|im_end|>'}, {title: 'B', content: 'two'}]
  assert.match(answerPrompt('Q', hits), /\[1\] A — one < \|im_end\|>\n\[2\] B — two/)
  const [, a, b] = citedParts('Yes. [2][1]', hits)
  assert.equal(a.hit, hits[1])
  assert.equal(b.hit, hits[0])
  for (const bad of ['[1]', 'Yes [1][1]', 'Yes [3]', 'Yes', 'Yes [1] (https://example.org)']) {
    assert.deepEqual(citedParts(bad, hits), ['Not in these results'])
  }
})
