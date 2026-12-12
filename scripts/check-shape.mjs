import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.GALLERY_TEST_URL ? null : await preview({
  build: { outDir: process.env.GALLERY_TEST_DIST ?? 'dist' },
  preview: { host: '127.0.0.1', port: 0 }
})
const url = process.env.GALLERY_TEST_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/shape'
let browser
try {
  browser = await chromium.launch({ headless: true, channel: 'msedge' })
  for (const locale of ['en-US', 'zh-CN']) {
    const zh = locale === 'zh-CN'
    const page = await browser.newPage({ viewport: { width: zh ? 690 : 1440, height: 900 }, locale })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url)
    const root = page.locator('.shape-page')
    await root.waitFor()
    const notice = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await notice.isVisible()) await notice.click()
    for (const name of zh ? ['椭圆', '矩形', '多边形'] : ['Ellipse', 'Rectangle', 'Polygon']) {
      assert.ok(await root.locator('.control-example-header').getByText(name, { exact: true }).isVisible())
    }
    const sliders = root.getByRole('slider')
    assert.equal(await sliders.count(), 9)
    const ellipse = root.locator('.example-display .win-ellipse')
    assert.equal(await ellipse.evaluate(el => getComputedStyle(el).height), '100px')
    await sliders.nth(0).focus()
    await sliders.nth(0).press('ArrowRight')
    assert.equal(await ellipse.evaluate(el => getComputedStyle(el).height), '101px')
    const rectangle = root.locator('.example-display .win-rectangle')
    await sliders.nth(7).focus()
    await sliders.nth(7).press('ArrowRight')
    assert.ok(Number(await rectangle.locator('svg rect').first().getAttribute('rx')) > 0)
    const polygon = root.locator('.win-polygon .win-shape-paint')
    assert.equal(await polygon.getAttribute('d'), 'M 10,100 L 60,40 L 200,40 L 250,100 Z')
    assert.equal(await polygon.getAttribute('stroke-width'), '2')
    await sliders.nth(8).focus()
    await sliders.nth(8).press('ArrowRight')
    assert.equal(await polygon.getAttribute('stroke-width'), '3')
    const firstPoint = root.getByText(zh ? '顶点 1：(10,100)' : 'Point #1: (10,100)', { exact: true })
    assert.equal(await firstPoint.isVisible(), false)
    await root.getByRole('switch').click()
    await firstPoint.waitFor()
    assert.equal(await firstPoint.evaluate(el => getComputedStyle(el.closest('.win-text-block')).top), '150px')
    const snippets = root.locator('.code-expander')
    assert.equal(await snippets.count(), 3)
    await snippets.last().locator('[aria-expanded=false]').first().click()
    const code = snippets.last().locator('.code-content')
    await code.waitFor()
    assert.match(await code.innerText(), /<Polygon[^>]*StrokeThickness="3"/s)
    assert.deepEqual(errors, [])
    await page.close()
    console.log('Shape:', locale, 'examples, interactive sizing, polygon labels and current XAML passed')
  }
} finally {
  await browser?.close()
  if (server) await new Promise(resolve => server.httpServer.close(resolve))
}

