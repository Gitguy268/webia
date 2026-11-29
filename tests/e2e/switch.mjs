// Switching modes frees one model before loading the next: chat, image, chat,
// music, chat on the same page. Needs the three models on the stick.
import {open, ready, answer, cap} from './lib.mjs'
cap(900000)
const {ctx, page, logs} = await open()
let failed = 0
async function step(mode, prompt, selector) {
  await page.click(`.modes button[data-mode=${mode}]`)
  await page.fill('#q', prompt)
  await page.keyboard.press('Enter')
  const a = await answer(page, 600000)
  const ok = !a.error && (selector ? await page.locator('.msg.assistant').last().locator(selector).count() : a.text.length)
  console.log(ok ? 'ok  ' : 'FAIL', mode, a.error ?? a.text.slice(0, 80))
  failed += ok ? 0 : 1
}
try {
  for (const name of ['Qwen3.5 0.8B', 'SD-Turbo', 'MusicGen small']) await ready(page, name)
  await step('chat', 'Name one fruit.')
  await step('image', 'a blue boat on a lake', 'img.shot')
  await step('chat', 'Name one animal.')
  await step('music', 'soft guitar', 'audio')
  await step('chat', 'Name one colour.')
} finally {
  console.log(logs.filter((l) => /^(error|pageerror)/.test(l) && !/onnxruntime/.test(l)).slice(-6).join('\n'))
  await ctx.close()
}
process.exit(failed)
