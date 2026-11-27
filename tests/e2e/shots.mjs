// README pictures, from a running Webia with the models downloaded.
import {open, answer, cap} from './lib.mjs'
cap(900000)
const OUT = process.env.SHOTS
const MEDIA = process.env.MEDIA
const {ctx, page} = await open({profile: `${process.env.OUT}/profile-shots`})
await page.setViewportSize({width: 1200, height: 760})
await page.waitForTimeout(800)
await page.screenshot({path: `${OUT}/home.png`})
// chat about a picture
await page.click('#open-models')
await page.locator('#mine .result', {hasText: 'Qwen3.5'}).locator('button', {hasText: /Use|In use/}).click()
if (await page.locator('#models[open]').count()) await page.keyboard.press('Escape')
await page.click('.modes button[data-mode=chat]')
await page.setInputFiles('#attach-file', `${MEDIA}/photo.jpg`)
await page.waitForSelector('#attachment:not([hidden])')
await page.fill('#q', 'What is in this picture? One sentence.')
await page.keyboard.press('Enter')
await answer(page)
await page.waitForTimeout(500)
await page.screenshot({path: `${OUT}/chat.png`})
// a picture
await page.click('.modes button[data-mode=image]')
await page.fill('#q', 'a lighthouse on a cliff at sunset, photo')
await page.keyboard.press('Enter')
await answer(page, 600000)
await page.waitForTimeout(500)
await page.screenshot({path: `${OUT}/image.png`})
// models panel
await page.click('#open-models')
await page.waitForTimeout(400)
await page.screenshot({path: `${OUT}/models.png`})
await page.keyboard.press('Escape')
await page.goto(`${process.env.URL ?? 'http://localhost:7377/'}setup.html`)
await page.waitForTimeout(500)
await page.screenshot({path: `${OUT}/setup.png`})
// dark home
await page.emulateMedia({colorScheme: 'dark'})
await page.goto(process.env.URL ?? 'http://localhost:7377/')
await page.waitForTimeout(800)
await page.screenshot({path: `${OUT}/home-dark.png`})
await ctx.close()
process.exit(0)
