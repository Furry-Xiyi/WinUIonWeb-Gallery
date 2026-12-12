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
    console.log('Home:', locale, width, expectedColumns, 'clickable columns; correct author, repo, docs')
    await page.close()
  }
} finally {
  await browser?.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}

