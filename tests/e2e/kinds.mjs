// Chat with a picture, speech to text and text to speech, on real models.
import {open, ready, answer, cap} from './lib.mjs'
const OUT = process.env.OUT
const MEDIA = `${OUT}/media`
cap(Number(process.env.CAP ?? 1500000))
const only = (process.env.ONLY ?? 'vision,hear,speak').split(',')
const {ctx, page, logs} = await open({profile: `${OUT}/profile`})
const results = {}
try {
  if (only.includes('vision')) {
    await ready(page, 'Qwen3.5 0.8B')
    await page.click('.modes button[data-mode=chat]')
    await page.setInputFiles('#attach-file', `${MEDIA}/red-circle.png`)
    await page.fill('#q', 'What shape and colour is in this picture? Answer in a few words.')
    await page.keyboard.press('Enter')
    results.vision = await answer(page)
    console.log('vision:', results.vision, await page.textContent('#status'))
    await page.screenshot({path: `${OUT}/vision.png`})
  }
  if (only.includes('hear')) {
    await ready(page, 'Qwen3-ASR 0.6B')
    await page.click('.modes button[data-mode=hear]')
    await page.setInputFiles('#attach-file', process.env.HEAR_FILE ?? `${MEDIA}/speech.wav`)
    await page.click('#attachment .button.primary')
    results.hear = await answer(page)
    console.log('hear:', results.hear)
    await page.screenshot({path: `${OUT}/hear.png`})
  }
  if (only.includes('speak')) {
    await ready(page, 'LFM3-Omni 2B')
    await page.click('.modes button[data-mode=speak]')
    await page.fill('#q', 'Hello from Webia. This voice runs in your browser.')
    await page.keyboard.press('Enter')
    results.speak = await answer(page)
    const src = await page.locator('.msg.assistant audio').last().getAttribute('src').catch(() => null)
    if (src) {
      const b64 = await page.evaluate(async (u) => { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s) }, src)
      const {writeFileSync} = await import('node:fs')
      writeFileSync(`${OUT}/speak.wav`, Buffer.from(b64, 'base64'))
      console.log('speak: wav bytes', Buffer.from(b64, 'base64').length)
    }
    console.log('speak:', results.speak)
    await page.screenshot({path: `${OUT}/speak.png`})
  }
} finally {
  console.log(logs.slice(-25).join('\n'))
  await ctx.close()
}
process.exit(0)
