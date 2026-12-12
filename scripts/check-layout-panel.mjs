import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.GALLERY_TEST_URL ? null : await preview({ build: { outDir: process.env.GALLERY_TEST_DIST ?? 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
let browser
const near = (actual, expected, note) => assert.ok(Math.abs(actual - expected) < 1, note + ': ' + actual + ' expected ' + expected)
try {
  browser = await chromium.launch({ headless: true, channel: 'msedge' })
  for (const locale of ['en-US', 'zh-CN']) {
    const zh = locale === 'zh-CN'
    const context = await browser.newContext({ viewport: { width: zh ? 580 : 1440, height: 900 }, locale })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(process.env.GALLERY_TEST_URL ?? ('http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/layoutpanel'))
    const root = page.locator('.layout-panel-sample')
    await root.waitFor()
    const welcome = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await welcome.isVisible()) await welcome.click().catch(() => {})
    const content = root.locator('.win-layout-panel-content')
    const children = content.locator(':scope > [data-layout-panel-child]')
    assert.equal(await children.count(), 9)
    assert.equal(await content.getAttribute('data-layout-type'), 'FeaturedTileLayout')
    const [lead, second, third, fourth] = await Promise.all([0,1,2,3].map(i => children.nth(i).boundingBox()))
    near(second.y, third.y, 'equal row start')
    near(lead.width, second.width + third.width + 8, 'featured spans two columns')
    near(third.x - second.x - second.width, 8, 'column spacing')
    near(fourth.y - third.y - third.height, 8, 'row height from the taller item')
    assert.equal(await root.evaluate(el => getComputedStyle(el).paddingLeft), '12px')
    assert.equal(await root.evaluate(el => getComputedStyle(el).borderTopWidth), '1px')
    assert.ok(await children.first().getByText(zh ? '焦点项目' : 'Featured item', {exact:true}).isVisible())
    await page.locator('label.win-radio-button').filter({ hasText: zh ? '垂直堆叠' : 'Vertical stack' }).click()
    assert.equal(await content.getAttribute('data-layout-type'), 'StackLayout')
    const [stackLead, stackSecond, stackThird] = await Promise.all([0,1,2].map(i => children.nth(i).boundingBox()))
    near(stackLead.width, stackSecond.width, 'stack children share panel width')
    near(stackThird.y - stackSecond.y - stackSecond.height, 8, 'stack spacing')
    const slider = page.getByRole('slider')
    await slider.focus()
    await slider.press('ArrowRight')
    assert.equal(await content.evaluate(el => getComputedStyle(el).rowGap), '10px')
    await page.locator('label.win-radio-button').filter({ hasText: zh ? '焦点磁贴' : 'Featured tile' }).click()
    assert.equal(await content.getAttribute('data-layout-type'), 'FeaturedTileLayout')
    assert.equal(await content.evaluate(el => getComputedStyle(el).columnGap), '10px')
    assert.equal(await children.count(), 9)
    assert.deepEqual(errors, [])
    console.log('LayoutPanel:', locale, 'featured sizing, StackLayout swap, spacing and chrome passed')
    await context.close()
  }
} finally {
  await browser?.close()
  if (server) await new Promise(resolve => server.httpServer.close(resolve))
}


