// Chat with a picture, speech to text and text to speech, on real models.
import {open, ready, answer, cap} from './lib.mjs'
const OUT = process.env.OUT
const MEDIA = `${OUT}/media`
cap(Number(process.env.CAP ?? 1500000))
const only = (process.env.ONLY ?? 'vision,hear,speak').split(',')
const {ctx, page, logs} = await open({profile: `${OUT}/profile`})
const results = {}

async function save(kind, selector, name) {
  if (results[kind].error) throw new Error(results[kind].error)
  const reply = page.locator('.msg.assistant').last()
  await reply.locator(selector).waitFor()
  const download = page.waitForEvent('download')
  await reply.getByText('Download', {exact: true}).click()
  await (await download).saveAs(`${OUT}/${name}`)
}

try {
  if (only.includes('vision')) {
    await ready(page, 'Qwen3.5 0.8B')
    await page.selectOption('#tool', 'chat')
    await page.setInputFiles('#attach-file', `${MEDIA}/red-circle.png`)
    await page.waitForSelector('#attachment:not([hidden])')
    await page.fill('#q', 'What shape and colour is in this picture? Answer in a few words.')
    await page.keyboard.press('Enter')
    results.vision = await answer(page)
    if (!results.vision.text || results.vision.error) throw new Error(results.vision.error || 'Missing vision response')
    console.log('vision:', results.vision, await page.textContent('#status'))
    await page.screenshot({path: `${OUT}/vision.png`})
  }
  if (only.includes('hear')) {
    await ready(page, 'Qwen3-ASR 0.6B')
    await page.selectOption('#tool', 'hear')
    await page.setInputFiles('#attach-file', process.env.HEAR_FILE ?? `${MEDIA}/speech.wav`)
    await page.waitForSelector('#attachment:not([hidden])')
    await page.click('#send')
    results.hear = await answer(page)
    console.log('hear:', results.hear)
    await page.locator('.assistant').last().getByText('Use in chat').click()
    if (!results.hear.text || await page.inputValue('#q') !== results.hear.text) throw new Error('Missing transcript draft')
    await page.screenshot({path: `${OUT}/hear.png`})
  }
  if (only.includes('speak')) {
    await ready(page, 'LFM3-Omni 2B')
    await page.selectOption('#tool', 'speak')
    await page.fill('#q', 'Hello from Webia. This voice runs in your browser.')
    await page.keyboard.press('Enter')
    results.speak = await answer(page)
    await save('speak', 'audio', 'speak.wav')
    console.log('speak:', results.speak)
    await page.screenshot({path: `${OUT}/speak.png`})
  }
  if (only.includes('clone')) {
    await ready(page, 'LvW-Clone', 1800000)
    await page.selectOption('#tool', 'speak')
    await page.setInputFiles('#attach-file', process.env.CLONE_REF ?? `${MEDIA}/speech.wav`)
    await page.waitForSelector('#attachment:not([hidden])')
    await page.fill('#q', process.env.CLONE_TEXT ?? 'Hello from Webia. This copied voice runs in your browser.')
    const t0 = Date.now()
    await page.keyboard.press('Enter')
    results.clone = await answer(page, 1200000)
    console.log('clone:', results.clone, `${((Date.now() - t0) / 1000).toFixed(1)} s`)
    const {writeFileSync} = await import('node:fs')
    for (const [sel, name] of [['audio', 'clone.wav'], ['a[download="webia-cleaned-sample.wav"]', 'clone-cleaned.wav']]) {
      const el = page.locator(`.msg.assistant ${sel}`).last()
      const src = await (sel === 'audio' ? el.getAttribute('src') : el.getAttribute('href')).catch(() => null)
      if (!src) continue
      const b64 = await page.evaluate(async (u) => { const b = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s) }, src)
      writeFileSync(`${OUT}/${name}`, Buffer.from(b64, 'base64'))
      console.log(name, 'bytes', Buffer.from(b64, 'base64').length)
    }
    await page.screenshot({path: `${OUT}/clone.png`})
    // Again with the cleaner switched on (Advanced settings; off by default)
    await page.evaluate(() => { document.querySelector('#advanced').open = true })
    await page.click('#open-models')
    await page.check('#clean-sample')
    await page.keyboard.press('Escape')
    await page.selectOption('#tool', 'speak')
    await page.setInputFiles('#attach-file', process.env.CLONE_REF ?? `${MEDIA}/speech.wav`)
    await page.waitForSelector('#attachment:not([hidden])')
    await page.fill('#q', process.env.CLONE_TEXT ?? 'Hello from Webia. This copied voice runs in your browser.')
    await page.keyboard.press('Enter')
    results.cloneCleaned = await answer(page, 1200000)
    const cleanedLink = await page.locator('.msg.assistant a[download="webia-cleaned-sample.wav"]').count()
    console.log('clone with cleaner:', results.cloneCleaned, 'cleaned-sample link:', cleanedLink)
    await page.screenshot({path: `${OUT}/clone-cleaned.png`})
  }
  if (only.includes('image')) {
    await ready(page, 'SD-Turbo', 1200000)
    await page.selectOption('#tool', 'image')
    await page.fill('#q', process.env.PROMPT ?? 'a red apple on a wooden table, photo')
    const t0 = Date.now()
    await page.keyboard.press('Enter')
    results.image = await answer(page, 600000)
    console.log('image:', results.image, `${((Date.now() - t0) / 1000).toFixed(1)} s`)
    await save('image', 'img.shot', 'image.png')
    await page.screenshot({path: `${OUT}/image-page.png`})
  }
  if (only.includes('music')) {
    await ready(page, 'MusicGen small', 1200000)
    await page.selectOption('#tool', 'music')
    await page.fill('#q', 'calm piano melody with soft drums')
    const t0 = Date.now()
    await page.keyboard.press('Enter')
    results.music = await answer(page, 900000)
    console.log('music:', results.music, `${((Date.now() - t0) / 1000).toFixed(1)} s`)
    await save('music', 'audio', 'music.wav')
  }
  if (only.includes('video')) {
    await ready(page, 'Wan2.2 5B', 4800000)
    await page.selectOption('#tool', 'video')
    await page.fill('#q', 'A cat walks on the grass, realistic style.')
    const t0 = Date.now()
    await page.keyboard.press('Enter')
    const tick = setInterval(async () => console.log('video status:', await page.locator('.msg.assistant .body').last().textContent().catch(() => '')), 120000)
    results.video = await answer(page, 3600000)
    clearInterval(tick)
    console.log('video:', results.video, `${((Date.now() - t0) / 60000).toFixed(1)} min`)
    await save('video', 'video', 'video.webm')
    await page.screenshot({path: `${OUT}/video-page.png`})
  }
} finally {
  console.log(logs.slice(-25).join('\n'))
  await ctx.close()
}
process.exit(0)
