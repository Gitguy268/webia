// Webia served by a plain web server (no webia-serve): models in the browser's
// storage (MODE=browser) or read from a picked stick folder (MODE=folder).
import {open, ready, answer, cap} from './lib.mjs'
cap(Number(process.env.CAP ?? 600000))
const OUT = process.env.OUT
const browser = process.env.BROWSER ?? 'chromium'
const mode = process.env.MODE ?? 'browser'
const {ctx, page, logs} = await open({browser, profile: `${OUT}/profile-${browser}`})
try {
  // The service worker turns on isolation after one reload.
  await page.waitForTimeout(1500)
  console.log(browser, 'isolated:', await page.evaluate(() => crossOriginIsolated), 'sw:', await page.evaluate(() => Boolean(navigator.serviceWorker?.controller)))
  if (mode === 'browser') {
    await ready(page, 'SmolLM2 135M', 300000)
  } else {
    await page.click('#open-models')
    await page.setInputFiles('#folder-input', process.env.FOLDER)
    await page.waitForFunction(() => document.querySelectorAll('#mine .result').length > 0, null, {timeout: 60000})
    const mine = await page.locator('#mine .result .name').allTextContents()
    console.log('models in folder:', mine.join(' | '))
    await page.locator('#mine .result', {hasText: 'SmolLM2'}).locator('button', {hasText: /Use|In use/}).click()
    if (await page.locator('#models[open]').count()) await page.keyboard.press('Escape')
  }
  console.log('status:', (await page.textContent('#status')).replace(/\s+/g, ' ').trim())
  await page.click('.modes button[data-mode=chat]')
  await page.fill('#q', 'Name a colour.')
  await page.keyboard.press('Enter')
  const a = await answer(page, 300000)
  console.log('answer:', a, '|', (await page.textContent('#status')).replace(/\s+/g, ' ').trim())
  console.log('device:', (await page.evaluate(() => { document.querySelector('#open-models').click(); return document.querySelector('#device').innerText })).replace(/\n/g, ' / '))
  await page.screenshot({path: `${OUT}/hosted-${browser}-${mode}.png`})
} finally {
  console.log(logs.filter((l) => !/onnxruntime/.test(l)).slice(-12).join('\n'))
  await ctx.close()
}
process.exit(0)
