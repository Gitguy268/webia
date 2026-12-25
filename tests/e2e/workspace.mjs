// No weights or external network needed. Run against webia-serve.
import assert from 'node:assert/strict'
import {chromium, firefox, webkit} from 'playwright'
import {URL, cap} from './lib.mjs'

cap(180000)
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch()
  try {
    const page = await browser.newPage({viewport: {width: 320, height: 640}, colorScheme: 'dark'})
    const searches = []
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.route('https://huggingface.co/**', route => {
      searches.push(route.request().url())
      return route.fulfill({json: []})
    })
    await page.route('**/api/models', route => route.fulfill({json: []}))
    await page.route('**/api/engines', route => route.fulfill({json: []}))
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'gpu', {value: undefined})
      Object.defineProperty(navigator, 'deviceMemory', {value: 2})
      Object.defineProperty(navigator, 'mediaDevices', {value: undefined})
      for (const [k,v] of Object.entries({runner: 'native', backend: 'webgpu', videoFrames: 900})) localStorage.setItem('webia.' + k, JSON.stringify(v))
    })
    await page.goto(URL)
    await page.waitForSelector('#status-model button')
    assert.match(await page.textContent('#status'), /Apache-2.0/)
    assert.equal(await page.inputValue('#backend'), 'auto')
    assert.equal(await page.inputValue('#runner'), 'auto')
    assert.equal(await page.inputValue('#length'), '5')
    await page.fill('#q', 'private draft')
    await page.keyboard.press('Enter')
    assert.equal(await page.inputValue('#q'), 'private draft')
    await page.click('#mic')
    assert.match(await page.textContent('#toast-text'), /Microphone unavailable/)
    await page.selectOption('#tool', 'video')
    assert.match(await page.textContent('#status'), /memory|WebGPU/)
    await page.click('#open-models')
    await page.click('#advanced summary')
    assert.equal(await page.evaluate(() => document.querySelector('#models').scrollWidth > document.querySelector('#models').clientWidth), false)
    assert.deepEqual(searches, [])
    await page.fill('#query', 'public model')
    await page.click('#search')
    await page.waitForSelector('#results .empty')
    assert.equal(searches.length, 1)
    assert.match(searches[0], /public\+model/)
    assert.ok(!searches[0].includes('private'))
    await page.keyboard.press('Escape')
    await page.evaluate(() => {
      const transfer = new DataTransfer()
      transfer.items.add(new File(['bad'], 'invalid.gguf'))
      document.dispatchEvent(new DragEvent('drop', {dataTransfer: transfer}))
    })
    await page.waitForFunction(() => document.querySelector('#toast-text').textContent.includes('GGUF header'))
    assert.deepEqual(errors, [])
    console.log(engine.name(), 'OK')
  } finally {
    await browser.close()
  }
}
