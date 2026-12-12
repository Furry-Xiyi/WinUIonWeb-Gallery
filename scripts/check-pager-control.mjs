import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.PAGER_TEST_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = process.env.PAGER_TEST_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/pagercontrol'
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const [locale, next, prev, first, last] of [
    ['en-US', 'Next page', 'Previous page', 'First page', 'Last page'],
    ['zh-CN', '下一页', '上一页', '第一页', '最后一页'],
  ]) {
    const page = await browser.newPage({ locale, viewport: { width: 1430, height: 940 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(12000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url)
    await page.locator('[data-automation-id=PagerControlBasic]').waitFor()
    const welcome = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await welcome.isVisible()) await welcome.click()
    const select = id => page.locator('[data-automation-id=PagerControl' + id + ']')
    const button = (host, name) => host.getByRole('button', { name, exact: true })
    const field = host => host.locator('input')
    const basic = select('Basic')
    assert.equal(await basic.getAttribute('data-display-mode'), 'NumberBox')
    assert.equal(await field(basic).inputValue(), '3')
    const shape = await button(basic, next).boundingBox()
    assert(shape && shape.width === 40 && shape.height === 40)
    await button(basic, last).click()
    assert.equal(await field(basic).inputValue(), '12')
    assert(await button(basic, next).isDisabled())
    await button(basic, prev).click()
    assert.equal(await field(basic).inputValue(), '11')
    await button(basic, first).click()
    await field(basic).fill('6')
    await field(basic).press('Enter')
    assert.equal(await field(basic).inputValue(), '6')
    await button(basic, next).click()
    assert.equal(await field(basic).inputValue(), '7')
    const numbered = select('NumberBox')
    assert.equal(await field(numbered).inputValue(), '10')
    const panel = select('ButtonPanel')
    assert.equal(await panel.locator('[aria-current=page]').innerText(), '5')
    await panel.locator('.pager-page-button').getByText('6', { exact: true }).click()
    assert.equal(await panel.locator('[aria-current=page]').innerText(), '6')
    await paneIndicator(panel)
    await button(panel, last).click()
    assert.equal(await panel.locator('[aria-current=page]').innerText(), '20')
    const unlimited = select('UnboundedNumberBox')
    assert.equal(await field(unlimited).inputValue(), '100')
    assert.equal(await button(unlimited, last).count(), 0)
    await button(unlimited, next).click()
    assert.equal(await field(unlimited).inputValue(), '101')
    const unlimitedPanel = select('UnboundedButtonPanel')
    assert.equal(await button(unlimitedPanel, last).count(), 0)
    assert.equal(await unlimitedPanel.locator('[aria-current=page]').innerText(), '100')
    await button(unlimitedPanel, first).click()
    assert.equal(await unlimitedPanel.locator('[aria-current=page]').innerText(), '1')
    assert.deepEqual(errors, [])
    console.log(locale + ': all five official live examples passed')
    await page.close()
  }
} finally {
  await browser.close()
  if (server) await new Promise(resolve => server.httpServer.close(resolve))
}
async function paneIndicator(panel) {
  const current = await panel.locator('[aria-current=page]').boundingBox()
  const underline = await panel.locator('.pager-current-indicator').boundingBox()
  assert(current && underline && Math.abs(current.x - underline.x) < 1 && Math.abs(current.width - underline.width) < 1)
}
