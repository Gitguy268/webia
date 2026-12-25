// Run against a disposable webia-serve library. SAVE=1 imports a new copy.
import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {open, answer, cap} from './lib.mjs'

cap(300000)
const {GGUF, SAVE, BROWSER: browser} = process.env
const original = statSync(GGUF)
const {ctx, page, logs} = await open({browser})
try {
  const transfers = []
  page.on('request', r => { if (/\/api\/(import|download)|\/models\//.test(r.url())) transfers.push(r.url()) })
  await page.setViewportSize({width: 360, height: 740})
  await page.emulateMedia({colorScheme: 'dark'})
  await page.click('#open-models')
  const chooser = page.waitForEvent('filechooser')
  await page.click('#open-gguf')
  await (await chooser).setFiles(GGUF)
  await page.waitForSelector('#models', {state: 'hidden'})
  assert.match(await page.textContent('#status'), /this session/)
  await page.fill('#q', 'Name a colour in one word.')
  await page.keyboard.press('Enter')
  const reply = await answer(page)
  console.log(browser ?? 'chromium', reply, await page.textContent('#status'))
  assert.ok(reply.text && !reply.error)
  assert.deepEqual(transfers, [])
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
  await page.click('#new-chat')
  assert.equal(await page.locator('.msg').count(), 0)
  if (SAVE) {
    await page.click('#open-models')
    await page.getByText('Save to drive', {exact: true}).click()
    await page.waitForFunction(() => document.querySelector('#toast-text').textContent.startsWith('Saved '))
    await page.reload()
    await page.waitForSelector('#status-model button')
    assert.doesNotMatch(await page.textContent('#status'), /this session/)
    assert.equal(statSync(GGUF).mtimeMs, original.mtimeMs)
    console.log('Reopened', await page.textContent('#status'))
  }
} finally {
  console.log(logs.slice(-6))
  await ctx.close()
}
process.exit(0)
