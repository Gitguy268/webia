// README pictures from a running Webia with Qwen3.5 and SD-Turbo installed.
import assert from 'node:assert/strict'
import {open, answer, cap} from './lib.mjs'
cap(900000)
const OUT = process.env.SHOTS
const {ctx, page} = await open({profile: `${process.env.OUT}/profile-shots`})
try {
  await page.setViewportSize({width: 1200, height: 900})
  await page.screenshot({path: `${OUT}/home.png`})
  await page.selectOption('#tool', 'image')
  await page.fill('#q', 'a lighthouse on a cliff at sunset, beautiful landscape photograph')
  await page.keyboard.press('Enter')
  assert.equal((await answer(page, 600000)).error, null)
  await page.locator('.shot').evaluate(img => img.decode())
  await page.screenshot({path: `${OUT}/image.png`})
  await page.getByText('Use in chat', {exact: true}).click()
  await page.waitForSelector('#attachment:not([hidden])')
  await page.fill('#q', 'Describe this picture in one short sentence.')
  await page.keyboard.press('Enter')
  const result = await answer(page)
  console.log(result)
  assert.ok(result.text && !result.error)
  await page.screenshot({path: `${OUT}/chat.png`})
} finally {
  await ctx.close()
}
