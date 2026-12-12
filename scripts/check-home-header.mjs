import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({
  build: { outDir: process.env.GALLERY_TEST_DIST ?? 'dist' },
  preview: { host: '127.0.0.1', port: 0 }
})
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
let browser
try {
  browser = await chromium.launch({ headless: true, channel: 'msedge' })
  for (const [locale, width, expectedColumns] of [['en-US', 1440, 3], ['en-US', 730, 2], ['zh-CN', 390, 1]]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, locale })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url)
    const header = page.locator('.home-page-header')
    await header.waitFor()
    const notice = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await notice.isVisible()) await notice.click()
    const links = header.getByRole('link')
    assert.deepEqual(await links.evaluateAll(items => items.map(link => link.href)), [
      'https://github.com/Furry-Xiyi',
      'https://github.com/Furry-Xiyi/WinUIonWeb',
      'https://learn.microsoft.com/windows/apps/develop/'
    ])
    assert.ok(await links.first().getByText(locale === 'zh-CN' ? '惜忆' : 'Furry-Xiyi', { exact: true }).isVisible())
    assert.ok(await links.last().getByText(locale === 'zh-CN' ? '微软开发指南' : 'Microsoft development guidelines').isVisible())
    const avatar = links.first().locator('.home-header-author-avatar img')
    await avatar.waitFor()
    const image = await avatar.evaluate(el => ({ local: el.src.startsWith(location.origin) || el.src.startsWith("data:image/jpeg;"), decoded: el.complete && el.naturalWidth > 0 }))
    assert.deepEqual(image, { local: true, decoded: true })
    assert.equal(await links.locator('.home-header-author-avatar').count(), 1)
    const corners = links.locator('.win-home-header-tile-corner')
    assert.equal(await corners.count(), 3)
    assert.deepEqual(await corners.allTextContents(), Array(3).fill(String.fromCharCode(0xe7ac)))
    const topRight = await corners.evaluateAll(elements => elements.every(element => {
      const glyph = element.querySelector('.win-font-icon-glyph')
      const box = glyph.getBoundingClientRect()
      const link = element.closest('a').getBoundingClientRect()
      return box.width > 0 && box.height > 0 && link.right - box.right >= 10 && link.right - box.right <= 20
        && box.top - link.top >= 10 && box.top - link.top <= 20
    }))
    assert.equal(topRight, true, 'each glyph occupies its card top-right')
    const glyphHasInk = await corners.first().locator('.win-font-icon-glyph').evaluate(async el => {
      const family = getComputedStyle(el).fontFamily
      const glyph = el.textContent
      await document.fonts.load('24px ' + family, glyph)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 48
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      ctx.font = '24px ' + family
      function draw(text) {
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.fillText(text, 2, 32)
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data.filter((_, i) => i % 4 === 3)
      }
      const actual = draw(glyph)
      const missing = draw(String.fromCodePoint(0xf8ff))
      return family.includes('WinUIOnWeb Fluent Icons') && actual.some(alpha => alpha > 0) && actual.some((alpha, i) => alpha !== missing[i])
    })
    assert.equal(glyphHasInk, true, 'E7AC resolves to icon ink, not a missing glyph')
    const result = await header.evaluate(el => {
      const links = [...el.querySelectorAll('a')]
      const obscured = links.some(link => {
        const b = link.getBoundingClientRect()
        return b.left < 0 || b.right > innerWidth + 1 || b.height < 80 || !link.contains(document.elementFromPoint((b.left+b.right)/2,(b.top+b.bottom)/2))
      })
      const firstY = links[0].getBoundingClientRect().top
      const columns = links.filter(link => Math.abs(link.getBoundingClientRect().top-firstY) < 1).length
      return { obscured, columns }
    })
    assert.deepEqual(result, { obscured: false, columns: expectedColumns }, 'layout at ' + width)
    assert.deepEqual(errors, [])
    console.log('Home:', locale, width, expectedColumns, 'clickable columns; local avatar and all 3 E7AC glyphs rendered')
    await page.close()
  }
} finally {
  await browser?.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}

