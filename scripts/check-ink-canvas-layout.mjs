import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 920 }, locale: 'en-US' })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
  await page.goto(base + '#/inkcanvas')
  const intro = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if (await intro.isVisible()) await intro.click()
  await page.locator('.wui-ink-canvas').first().waitFor()
  const layouts = () => page.locator('.wui-ink-canvas').evaluateAll(canvases => canvases.map(canvas => {
    const canvasRect = canvas.getBoundingClientRect()
    const area = canvas.closest('.example-display').getBoundingClientRect()
    return { delta: Math.abs(canvasRect.left + canvasRect.width / 2 - (area.left + area.width / 2)), width: canvasRect.width, area: area.width }
  }))
  for (const width of [1440, 820, 390]) {
    await page.setViewportSize({ width, height: 920 })
    await page.waitForFunction(() => [...document.querySelectorAll('.wui-ink-canvas')].every(canvas => {
      const rect = canvas.getBoundingClientRect()
      const area = canvas.closest('.example-display').getBoundingClientRect()
      return rect.width > 0 && Math.abs(rect.left + rect.width / 2 - area.left - area.width / 2) < 1
    }), null, { timeout: 4000 }).catch(async error => { console.log(width, await layouts()); throw error })
    const measured = await layouts()
    assert.equal(measured.length, 3)
    assert.ok(measured.every(item => item.width <= Math.min(item.area, 600)), JSON.stringify(measured))
  }

  await page.setViewportSize({ width: 1280, height: 920 })
  for (const [name, rear, front, defaultColor, picked, cssColor] of [
    ['Ballpoint pen', 0xe88f, 0xe76d, 'rgb(0, 0, 0)', '#e61b1b', 'rgb(230, 27, 27)'],
    ['Highlighter', 0xe891, 0xe7e6, 'rgb(255, 230, 0)', '#44c8f5', 'rgb(68, 200, 245)'],
  ]) {
    const button = page.getByRole('button', { name, exact: true }).first()
    await button.scrollIntoViewIfNeeded()
    const fill = button.locator('.ink-tool-glyph-color')
    const outline = button.locator('.ink-tool-glyph-outline')
    assert.equal(await fill.locator('.win-font-icon-glyph').textContent(), String.fromCodePoint(rear))
    assert.equal(await outline.locator('.win-font-icon-glyph').textContent(), String.fromCodePoint(front))
    assert.equal(await button.locator('.ink-tool-color').count(), 0)
    assert.equal(await fill.evaluate(el => getComputedStyle(el).color), defaultColor)
    assert.equal(await outline.evaluate(el => getComputedStyle(el).zIndex), '1')
    const [a,b] = await Promise.all([fill.boundingBox(), outline.boundingBox()])
    assert.ok(a && b && Math.abs(a.x - b.x) < 1 && Math.abs(a.y - b.y) < 1, 'foreground and fill glyphs share a center')
    if ((await button.getAttribute('aria-pressed')) !== 'true') await button.click()
    await button.click()
    await page.getByRole('button', { name: picked, exact: true }).click()
    assert.equal(await fill.evaluate(el => getComputedStyle(el).color), cssColor)
    assert.notEqual(await outline.evaluate(el => getComputedStyle(el).color), cssColor)
    await page.keyboard.press('Escape')
  }
  console.log('Three centered responsive canvases; layered ballpoint/highlighter glyphs change fill color without tinting their outline.')
} finally {
  await browser.close()
  server.httpServer.closeAllConnections()
  server.httpServer.close()
}
