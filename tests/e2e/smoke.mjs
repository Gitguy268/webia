// Quick look: home page, download SmolLM2 to the stick, ask it something.
import {chromium} from 'playwright'
const OUT = process.env.OUT ?? '.'
const URL = process.env.URL ?? 'http://localhost:7377/'
setTimeout(() => { console.error('TIMEOUT'); process.exit(2) }, Number(process.env.CAP ?? 300000))
const ctx = await chromium.launchPersistentContext(`${OUT}/profile`, {headless: true, args: ['--enable-unsafe-webgpu', '--use-angle=metal'], viewport: {width: 1280, height: 860}})
const page = ctx.pages()[0] ?? await ctx.newPage()
const logs = []
page.on('console', (m) => logs.push(`${m.type()}: ${m.text()}`))
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))
await page.goto(URL)
await page.waitForTimeout(1500)
await page.screenshot({path: `${OUT}/home.png`})
console.log('status:', await page.textContent('#status'))
console.log('isolated:', await page.evaluate(() => crossOriginIsolated))
const step = process.env.STEP ?? 'home'
if (step !== 'home') {
  await page.click('.modes button[data-mode=chat]')
  const get = page.locator('#status-model button', {hasText: 'Get SmolLM2'})
  if (await get.count()) {
    // default is Qwen; use the models panel to download SmolLM2 instead
  }
  await page.click('#open-models')
  await page.waitForTimeout(500)
  await page.screenshot({path: `${OUT}/models.png`})
  const row = page.locator('#ready .result', {hasText: 'SmolLM2'})
  const btn = row.locator('button')
  console.log('ready button:', await btn.textContent())
  if ((await btn.textContent()) === 'Download') {
    await btn.click()
    await page.waitForFunction(() => document.querySelector('#toast-text')?.textContent.includes('is ready'), null, {timeout: 240000})
  } else await btn.click()
  if (await page.locator('#models[open]').count()) await page.keyboard.press('Escape')
  console.log('status after:', await page.textContent('#status'))
  await page.fill('#q', 'Say hello in five words.')
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => {
    const m = [...document.querySelectorAll('.msg.assistant .body')].pop()
    return m && !m.querySelector('.working') && m.textContent.trim().length > 3 && !document.querySelector('#send[aria-label=Stop]')
  }, null, {timeout: 120000})
  console.log('answer:', await page.locator('.msg.assistant .body').last().textContent())
  console.log('status:', await page.textContent('#status'))
  await page.screenshot({path: `${OUT}/chat.png`})
}
console.log(logs.filter((l) => !l.startsWith('debug')).slice(-30).join('\n'))
await ctx.close()
process.exit(0)
