// Magenta RealTime 3 (Music-M.rs) in the tab: text only, then playing a bass part along with
// an attached track. Needs the model on the stick (models/music-m-q4) and a WebGPU browser.
// URL=http://localhost:7391/ TRACK=some.wav node magenta.mjs
// Hosted (plain web server, model downloaded from Hugging Face into the browser's storage):
// URL=http://localhost:7392/ PROFILE=/some/empty/folder node magenta.mjs
import {writeFileSync, mkdirSync} from 'node:fs'
import {open, cap, ready, answer} from './lib.mjs'

cap(5400000)
const OUT = new URL('./out/', import.meta.url).pathname
mkdirSync(OUT, {recursive: true})
const {ctx, page, logs} = await open({profile: process.env.PROFILE})
try {
  if (process.env.PROFILE) await page.waitForTimeout(1500) // the service worker turns on isolation after one reload
  let t0 = Date.now()
  await ready(page, 'Magenta RealTime 3 (q4)', 3600000)
  console.log(`model ready after ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  await page.evaluate(() => { document.querySelector('#advanced').open = true })
  await page.click('#open-models')
  await page.selectOption('#magenta-seconds', '10')
  await page.selectOption('#magenta-part', 'bass')
  await page.keyboard.press('Escape')
  await page.selectOption('#tool', 'music')

  const save = async (name) => {
    const src = await page.locator('.msg.assistant audio').last().getAttribute('src')
    const b64 = await page.evaluate(async (u) => { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s) }, src)
    writeFileSync(`${OUT}${name}`, Buffer.from(b64, 'base64'))
  }

  const tick = setInterval(async () => console.log('status:', await page.locator('.msg.assistant .body').last().textContent().catch(() => ''), '|', await page.textContent('#status').catch(() => '')), 20000)
  await page.fill('#q', 'funky bass and drums')
  t0 = Date.now()
  await page.keyboard.press('Enter')
  const text = await answer(page, 900000)
  console.log('text only:', text.error ?? 'made a clip', `${((Date.now() - t0) / 1000).toFixed(1)} s`)
  if (text.error) throw new Error(text.error)
  await save('magenta-text.wav')

  if (process.env.TRACK) {
    await page.selectOption('#tool', 'music')
    await page.setInputFiles('#attach-file', process.env.TRACK)
    t0 = Date.now()
    await page.click('#send')
    const along = await answer(page, 900000)
    console.log('with a track:', along.error ?? 'made a clip', `${((Date.now() - t0) / 1000).toFixed(1)} s`)
    if (along.error) throw new Error(along.error)
    await save('magenta-track.wav')
  }
  clearInterval(tick)
} finally {
  console.log(logs.filter((l) => /error|warn/i.test(l)).slice(0, 20).join('\n'))
  // WebGPU workers can keep the browser from closing; don't wait on it.
  await Promise.race([ctx.close(), new Promise((resolve) => setTimeout(resolve, 5000))])
  process.exit(process.exitCode ?? 0)
}
