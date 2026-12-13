import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 920 }, locale: 'en-US' })
  await page.addInitScript(() => {
    window.penFeedback = []
    window.winUIOnWebInkPen = {
      Begin: (id, tool) => window.penFeedback.push(['begin', id, tool]),
      End: id => window.penFeedback.push(['end', id]),
    }
  })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
  await page.goto(base + '#/inkcanvas')
  const intro = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if (await intro.isVisible()) await intro.click()
  // The toolbar example explicitly enables pen, mouse and touch.
  const canvas = page.locator('svg.wui-ink-canvas').nth(1)
  await canvas.scrollIntoViewIfNeeded()
  const box = await canvas.boundingBox()
  assert.ok(box)
  const x = box.x + 30, y = box.y + Math.min(30, box.height / 2)
  const cdp = await page.context().newCDPSession(page)
  const pen = (type, pointX = x, pointY = y) => cdp.send('Input.dispatchMouseEvent', {
    type, x: pointX, y: pointY, button: type === 'mouseMoved' ? 'none' : 'left',
    buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'pen', force: .5,
  })
  await page.mouse.click(x, y)
  assert.deepEqual(await page.evaluate(() => window.penFeedback), [])
  await pen('mousePressed')
  await pen('mouseMoved', x + 10, y + 4)
  await pen('mouseReleased', x + 10, y + 4)
  let output = await page.evaluate(() => window.penFeedback)
  assert.deepEqual(output, [['begin', output[0]?.[1], 'BallpointPen'], ['end', output[0]?.[1]]])
  assert.ok(Number.isInteger(output[0][1]))
  await pen('mousePressed')
  await pen('mouseMoved', x, box.y - 8)
  await page.waitForFunction(() => window.penFeedback.length === 4)
  await pen('mouseReleased')
  output = await page.evaluate(() => window.penFeedback)
  assert.equal(output.length, 4, 'leaving the canvas ends haptics once, even with pointer capture')
  assert.notEqual(output[0][1], output[2][1])
  assert.equal(output[2][1], output[3][1])
  assert.ok(await canvas.locator('path').count(), 'haptic calls did not replace rendering')
  await page.getByRole('button', { name: 'Pencil', exact: true }).first().click()
  await canvas.scrollIntoViewIfNeeded()
  const pencilBox = await canvas.boundingBox()
  assert.ok(pencilBox)
  await pen('mousePressed', pencilBox.x + 30, pencilBox.y + 25)
  await pen('mouseReleased', pencilBox.x + 31, pencilBox.y + 25)
  output = await page.evaluate(() => window.penFeedback)
  assert.equal(output[4]?.[2], 'Pencil')
  assert.deepEqual(output[5], ['end', output[4][1]])
  console.log('Ink: trusted pen start/end/exit, mouse ignores haptics, inking preserved.')
} finally {
  await browser.close()
  server.httpServer.closeAllConnections()
  server.httpServer.close()
}
