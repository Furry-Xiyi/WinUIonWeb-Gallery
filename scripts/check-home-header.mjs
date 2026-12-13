import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ build: { outDir: process.env.GALLERY_TEST_DIST ?? 'dist' },
  preview: { host: '127.0.0.1', port: 0 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
let browser
try {
  browser = await chromium.launch({ headless: true, channel: 'msedge' })
  for (const [locale, width, expectedColumns] of [['en-US', 1440, 3], ['en-US', 730, 2], ['zh-CN', 390, 1]]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, locale, colorScheme: width === 730 ? 'dark' : 'light' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url)
    const header = page.locator('.home-page-header')
    await header.waitFor()
    const notice = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await notice.isVisible()) await notice.click()
    const team = header.locator('.home-team-tile')
    assert.ok(await team.getByText(locale === 'zh-CN' ? '项目团队' : 'Project team', { exact: true }).isVisible())
    assert.ok(await team.getByText(locale === 'zh-CN' ? '惜忆' : 'Furry-Xiyi', { exact: true }).isVisible())
    const members = team.getByRole('link')
    assert.deepEqual(await members.evaluateAll(el => el.map(a => a.href)), [
      'https://github.com/Furry-Xiyi', 'https://github.com/xiaowumin-mark', 'https://github.com/zhouchentao666'
    ])
    for (const handle of ['xiaowumin-mark', 'zhouchentao666'])
      assert.ok(await team.getByText(handle, { exact: true }).isVisible())
    const avatars = team.locator('.home-team-avatar img')
    assert.equal(await avatars.count(), 3)
    for (const img of await avatars.all()) {
      assert.ok(await img.evaluate(async el => {
        await el.decode()
        return el.naturalWidth > 0 && (el.src.startsWith(location.origin) || el.src.startsWith('data:image/'))
      }))
    }
    const other = header.locator('.win-home-header-tile').getByRole('link')
    assert.deepEqual(await other.evaluateAll(el => el.map(a => a.href)), [
      'https://github.com/Furry-Xiyi/WinUIonWeb', 'https://learn.microsoft.com/windows/apps/develop/'
    ])
    assert.deepEqual(await header.locator('.win-home-header-tile-corner, .home-team-external').allTextContents(),
      Array(5).fill(String.fromCharCode(0xe7ac)))
    const layout = await header.locator('.home-header-tiles').evaluate(el => {
      const rects = [...el.children].map(card => card.getBoundingClientRect())
      const linksFit = [...el.querySelectorAll('a')].every(link => {
        const bounds = link.getBoundingClientRect()
        const card = link.closest('.home-team-tile, .win-home-header-tile').getBoundingClientRect()
        return bounds.width > 0 && bounds.height > 0 && bounds.left >= card.left - 1 && bounds.right <= card.right + 1
          && bounds.left >= -1 && bounds.right <= innerWidth + 1
      })
      return { cols: rects.filter(x => Math.abs(x.top - rects[0].top) <= 1).length, linksFit }
    })
    assert.deepEqual(layout, { cols: expectedColumns, linksFit: true })
    await members.first().focus()
    await page.keyboard.press('Tab')
    assert.ok(await members.nth(1).evaluate(el => el === document.activeElement))
    assert.deepEqual(errors, [])
    console.log('Home team:', locale, width, expectedColumns, 'columns; 3 decoded local avatars and accessible GitHub links')
    await page.close()
  }
} finally {
  await browser?.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}

