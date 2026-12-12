
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ headless: true, channel: 'msedge' })
  for (const [locale, width, density] of [['en-US', 1500, 1], ['zh-CN', 460, 1.25]]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 }, locale, deviceScaleFactor: density })
    await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/mediaplayerelement')
    const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if (await welcome.isVisible()) await welcome.click()
    const buttons = page.locator('.win-media-appbar-button:visible')
    await buttons.first().waitFor()
    await page.evaluate(() => document.fonts.ready)
    const result = await buttons.evaluateAll(list => list.map(button => {
      const viewbox = button.querySelector('.appbar-button-content-viewbox').getBoundingClientRect()
      const icon = button.querySelector('.win-media-glyph').getBoundingClientRect()
      const glyph = button.querySelector('.win-icon-text-block').getBoundingClientRect()
      const hit = button.getBoundingClientRect()
      return {
        part: button.dataset.templatePart,
        size: [hit.width, hit.height],
        offsets: [viewbox, icon, glyph].map(box => [(box.left + box.right - hit.left - hit.right) / 2, (box.top + box.bottom - hit.top - hit.bottom) / 2]),
        clipped: [viewbox, icon].some(box => glyph.top < box.top - 0.25 || glyph.bottom > box.bottom + 0.25),
      }
    }))
    assert.ok(result.some(button => /PlayPause/.test(button.part)), JSON.stringify(result))
    for (const button of result) {
      assert.deepEqual(button.size, [40, 40], button.part)
      assert.ok(button.offsets.flat().every(value => Math.abs(value) < 0.5), JSON.stringify(button))
      assert.equal(button.clipped, false, JSON.stringify(button))
    }
    console.log(locale + ': ' + result.map(button => button.part).join(', ') + ' all centered and unclipped')
    await page.close()
  }
} finally {
  await browser?.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}

