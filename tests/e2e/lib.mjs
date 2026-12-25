// Shared helpers for Webia's browser tests.
import {chromium, firefox, webkit} from 'playwright'

export const URL = process.env.URL ?? 'http://localhost:7377/'

export function cap(ms) {
  setTimeout(() => { console.error(`TIMEOUT after ${ms / 1000}s`); process.exit(2) }, ms).unref?.()
}

export async function open({browser = 'chromium', profile, wav, headless = true} = {}) {
  const engine = {chromium, firefox, webkit}[browser]
  const opts = {headless, viewport: {width: 1280, height: 860}}
  if (browser === 'chromium') opts.args = ['--enable-unsafe-webgpu', '--use-angle=metal']
  if (wav) opts.args.push('--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-audio-capture=' + wav)
  const ctx = profile ? await engine.launchPersistentContext(profile, opts) : await (await engine.launch(opts)).newContext({viewport: opts.viewport})
  const page = ctx.pages?.()[0] ?? await ctx.newPage()
  const logs = []
  page.on('console', (m) => { if (m.type() !== 'debug') logs.push(`${m.type()}: ${m.text()}`) })
  page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`))
  await page.goto(URL)
  await page.waitForFunction(() => document.querySelector('#status-model')?.textContent.trim().length > 0, null, {timeout: 20000})
  return {ctx, page, logs}
}

/** Download a ready model through the Models panel (or just use it if it is there). */
export async function ready(page, name, timeout = 600000) {
  await page.click('#open-models')
  const btn = page.locator('#ready .result', {hasText: name}).locator('button')
  if ((await btn.textContent()) === 'Download') {
    await btn.click()
    await page.waitForFunction((n) => { const t = document.querySelector('#toast-text')?.textContent ?? ''; return (t.includes(n) && t.includes(' is ready')) || (!t.startsWith('Downloading') && t.length > 0 && !document.querySelector('#toast').hidden) }, name, {timeout})
    const t = await page.textContent('#toast-text')
    if (!(t.includes(name) && t.includes(' is ready'))) throw new Error(`download failed: ${t}`)
  } else {
    await btn.click()
  }
  if (await page.locator('#models[open]').count()) await page.keyboard.press('Escape')
}

/** Wait for the last answer to finish and return its text. */
export async function answer(page, timeout = 300000) {
  await page.waitForFunction(() => {
    const m = [...document.querySelectorAll('.msg.assistant')].pop()
    return m && !m.querySelector('.working') && !document.querySelector('#send[aria-label=Stop]')
  }, null, {timeout})
  const last = page.locator('.msg.assistant').last()
  return {text: (await last.locator('.body').textContent()).trim(), error: await last.locator('.error').count() ? await last.locator('.error').textContent() : null}
}
