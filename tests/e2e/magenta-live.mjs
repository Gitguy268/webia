// Live Magenta RealTime through webia-serve: Chromium's fake microphone plays TRACK, Webia
// downloads Music-M.rs onto the stick, starts it, and streams for 30 s. Needs the model on the
// stick (models/music-m-q4).
// URL=http://localhost:7391/ TRACK=some.wav node magenta-live.mjs
import {open, cap, ready} from './lib.mjs'

cap(900000)
if (!process.env.TRACK) throw new Error('set TRACK to a 48 kHz WAV for the fake microphone')
const {ctx, page, logs} = await open({args: [
  '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-audio-capture=${process.env.TRACK}`,
  '--autoplay-policy=no-user-gesture-required',
]})
let failed = false
try {
  await ready(page, 'Magenta RealTime 3 (q4)')
  await page.click('.modes button[data-mode=music]')
  await page.selectOption('select[aria-label="Part to play"]', 'bass')
  await page.fill('#q', 'funky bass')
  const t0 = Date.now()
  await page.click('button:has-text("Play live")')
  await page.waitForFunction(() => window.webiaLive?.()?.received > 0, null, {timeout: 600000})
  console.log(`first music after ${((Date.now() - t0) / 1000).toFixed(1)} s`)
  const start = await page.evaluate(() => window.webiaLive())
  const t1 = Date.now()
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(5000)
    if (i === 2) {
      // Change the description and the part while playing.
      await page.fill('#q', 'ambient piano')
      await page.keyboard.press('Enter')
      await page.selectOption('select[aria-label="Part to play"]', 'other')
    }
    console.log('status:', (await page.locator('.msg.assistant .body').last().textContent()).trim())
  }
  const end = await page.evaluate(() => window.webiaLive())
  const secs = (Date.now() - t1) / 1000
  const got = (end.received - start.received) * 0.04
  console.log(`${secs.toFixed(1)} s of clock, ${got.toFixed(1)} s of music received, ${end.late} gaps`)
  if (got < secs * 0.95) { console.log('FAIL: music came slower than real time'); failed = true }
  await page.click('button:has-text("Stop live")')
  const engines = await page.evaluate(async () => (await (await fetch('/api/engines')).json()).find((e) => e.name === 'music-m'))
  console.log('engine after stop:', JSON.stringify(engines))
} finally {
  console.log(logs.filter((l) => /error|warn/i.test(l)).slice(0, 20).join('\n'))
  await Promise.race([ctx.close(), new Promise((resolve) => setTimeout(resolve, 5000))])
  process.exit(failed ? 1 : 0)
}
