// Feed a known WAV through Chromium's fake microphone. No microphone hardware is opened.
import assert from 'node:assert/strict'
import {open, answer, cap} from './lib.mjs'
cap(300000)
assert.ok(process.env.WAV)
const {ctx, page, logs} = await open({wav: process.env.WAV, profile: process.env.OUT + '/profile-voice'})
try {
  await page.fill('#q', 'Draft')
  await page.click('#mic')
  await page.waitForSelector('#mic[aria-pressed=true]')
  await page.waitForTimeout(4600)
  await page.click('#mic')
  await page.waitForFunction(() => document.querySelector('#q').value.length > 6, null, {timeout: 90000})
  const draft = await page.inputValue('#q')
  assert.match(draft, /^Draft /)
  assert.equal(await page.locator('.msg').count(), 0)
  console.log('Dictation', draft)
  await page.fill('#q', 'Only say hello.')
  await page.click('#send')
  const result = await answer(page)
  assert.ok(result.text && !result.error)
  await page.getByText('Read aloud', {exact: true}).click()
  assert.equal((await answer(page)).error, null)
  const audio = page.locator('.assistant audio')
  await audio.waitFor()
  const url = await audio.getAttribute('src')
  console.log('Read aloud', result.text, await audio.evaluate(a => a.duration))
  await page.click('#new-chat')
  assert.equal(await page.evaluate(u => fetch(u).then(() => true, () => false), url), false)
} finally {
  console.log(logs.slice(-4))
  await ctx.close()
}
process.exit(0)
