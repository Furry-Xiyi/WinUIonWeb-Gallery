import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.GALLERY_TEST_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ headless: true, channel: 'msedge' })
  for (const locale of ['en-US', 'zh-CN']) {
    const zh = locale === 'zh-CN'
    const context = await browser.newContext({ viewport: { width: zh ? 670 : 1440, height: 900 }, locale })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(process.env.GALLERY_TEST_URL ?? ('http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/chart'))
    const welcome = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await welcome.isVisible()) await welcome.click().catch(() => {})
    const card = id => page.locator(`[data-chart-example="${id}"]`)
    const chart = id => card(id).locator('svg[role="img"]')
    await chart('line').waitFor()
    await page.waitForFunction(() => document.querySelectorAll('[data-chart-example] svg[role="img"]').length === 7)
    await chart('line').locator('g[clip-path] path').waitFor({ timeout: 3500 })
    assert.equal(await chart('line').locator('g[clip-path] path').count(), 1, 'declarative Chart.Data and Chart.Axes must generate a line')
    assert.ok(await chart('line').getByText(zh ? '一月' : 'Jan', { exact: true }).isVisible())
    await card('line').getByRole('switch').click()
    assert.equal(await card('line').locator('figcaption').count(), 0)
    const bars = chart('bar').locator('g[clip-path] rect')
    assert.equal(await bars.count(), 4)
    const extent = () => bars.first().evaluate(el => [Number(el.getAttribute('width')), Number(el.getAttribute('height'))])
    const [verticalW, verticalH] = await extent()
    await card('bar').getByRole('combobox').first().click()
    await page.getByRole('option', { name: zh ? '水平' : 'Horizontal', exact: true }).click()
    const [horizontalW, horizontalH] = await extent()
    assert.notDeepEqual([horizontalW, horizontalH], [verticalW, verticalH])
    await card('axes').getByRole('switch').first().click()
    assert.equal(await chart('axes').locator('.chart-axis').count(), 0)
    assert.equal(await chart('styled').locator('g[clip-path] rect').count(), 6)
    await card('styled').getByRole('checkbox').nth(1).click()
    assert.equal(await chart('styled').locator('g[clip-path] rect').count(), 0)
    assert.ok(await chart('markers').getByText(zh ? '峰值' : 'Peak', {exact:true}).isVisible())
    await card('markers').getByRole('switch').last().click()
    assert.equal(await chart('markers').locator('.chart-label').count(), 0)
    const timeLabels = await chart('time').locator('.chart-axis').last().textContent()
    await card('time').getByRole('combobox').last().click()
    await page.getByRole('option', {name:zh ? '短日期' : 'shortdate', exact:true}).click()
    assert.notEqual(await chart('time').locator('.chart-axis').last().textContent(), timeLabels)
    await card('live').getByRole('button', { name: zh ? '添加样本' : 'Add sample' }).click()
    assert.match(await card('live').getByRole('status').innerText(), /176.*6/)
    assert.deepEqual(errors, [])
    console.log('Chart:', locale, '7 interactive examples passed')
    await context.close()
  }
} finally {
  await browser?.close()
  if (server) await new Promise(resolve => server.httpServer.close(resolve))
}



