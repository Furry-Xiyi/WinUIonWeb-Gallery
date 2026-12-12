import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  for (const locale of ['en-US', 'zh-CN']) {
    const page = await browser.newPage({ locale, viewport: { width: 1280, height: 860 } })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(base + '#/itemsview')
    const lists = page.locator('.control-example-root .win-items-view')
    await lists.nth(2).waitFor()
    const overview = page.locator('.content-dialog-close')
    if (await overview.isVisible()) await overview.click()
    const targets = page.locator('.itemsview-layouts-example .example-display .win-items-view')
    await targets.first().waitFor()
    const properties = await targets.first().evaluate(el => ({ max: getComputedStyle(el).maxWidth, width: el.getBoundingClientRect().width }))
    assert.equal(properties.max, '500px')
    assert.ok(properties.width > 0 && properties.width <= 500)
    await page.setViewportSize({ width: 460, height: 740 })
    assert.ok(await targets.first().evaluate(el => el.getBoundingClientRect().width < 460))
    await page.setViewportSize({ width: 1280, height: 860 })
    await page.evaluate(() => { location.hash = '#/selectorbar' })
    const selector = page.locator('.selectorbar-colors-view')
    await selector.locator('.layout-uniformgridlayout').waitFor()
    const colors = page.locator('.selectorbar-sample-stack .win-selector-bar')
    const button = colors.getByText(/^(Plum|梅红|梅色|李子色)$/i)
    if (await button.count()) await button.first().click()
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('ItemsView Stretch/MaxWidth and SelectorBar UniformGridLayout passed in both languages.')
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
