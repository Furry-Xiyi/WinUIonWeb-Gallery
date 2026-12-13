import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const targets = [
  ['iPhone WebKit', webkit, {}, devices['iPhone 15'], 'en-US'],
  ['Android Chromium', chromium, { channel: 'msedge' }, devices['Pixel 7'], 'en-US'],
  ['Desktop Edge', chromium, { channel: 'msedge' }, { viewport: { width: 1200, height: 870 } }, 'zh-CN'],
]
const assertPlacement = async (flyout, point, side) => {
  const box = await flyout.boundingBox()
  assert.ok(box, 'menu has a rendered rectangle')
  assert.ok(Math.abs(box.x - point.x) <= 1, 'left edge matches the press')
  const edge = side === 'up' ? box.y + box.height : box.y
  assert.ok(Math.abs(edge - point.y) <= 1, 'menu ' + side + ' anchors to press, got ' + edge + ' vs ' + point.y)
}
const pointer = (target, type, point) => target.evaluate((el, { type, point }) => {
  const box = el.getBoundingClientRect()
  const coordinates = { x: box.left + 8 + (point.dx || 0), y: box.top + box.height / 2 }
  el.dispatchEvent(new PointerEvent(type, {
    bubbles: true, composed: true, cancelable: true, pointerType: 'touch',
    isPrimary: point.primary ?? true, pointerId: point.id ?? 97, button: 0,
    clientX: coordinates.x, clientY: coordinates.y,
  }))
  return coordinates
}, { type, point })

try {
  for (const [name, engine, launch, device, locale] of targets) {
    const browser = await engine.launch({ ...launch, headless: true })
    try {
      const page = await browser.newPage({ ...device, locale, reducedMotion: 'reduce' })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.addInitScript(() => {
        window.clipboardReads = 0
        window.copies = []
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
          readText: async () => { window.clipboardReads++; return 'Clipboard sample' },
          writeText: async (text) => { window.copies.push(text) },
        } })
      })
      await page.goto(base + '#/button')
      const intro = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
      if (await intro.isVisible()) await intro.click()
      const generic = page.getByRole('menuitem', { name: locale === 'zh-CN' ? '\u590d\u5236\u9875\u9762\u94fe\u63a5' : 'Copy page link', exact: true })
      const linkAction = page.getByRole('menuitem', { name: locale === 'zh-CN' ? '\u590d\u5236\u94fe\u63a5' : 'Copy link', exact: true })
      const main = page.locator('.gallery-app-content .page-view [class*="page-title"], .gallery-app-content .page-view .win-page-header').first()
      await main.waitFor()
      assert.equal(await page.locator('.win-page-header-copy-button').count(), 0)
      await main.click({ button: 'right' })
      assert.equal(await generic.isVisible(), false)
      assert.deepEqual(await page.evaluate(() => window.copies), [])
      assert.equal(await page.evaluate(() => window.clipboardReads), 0)

      // Use a fixed hit surface so viewport geometry is identical across engines.
      await page.evaluate(() => {
        const surface = document.createElement('a')
        surface.href = 'https://example.com/'
        surface.id = 'context-placement-fixture'
        surface.style.cssText = 'position:fixed;left:30px;top:2px;height:calc(100dvh - 4px);width:130px;z-index:9000'
        document.body.append(surface)
      })
      const hit = page.locator('#context-placement-fixture')
      const menu = page.locator('.win-menu-flyout-presenter:visible')
      await page.mouse.click(50, 12, { button: 'right' })
      await linkAction.waitFor()
      await assertPlacement(menu, { x: 50, y: 12 }, 'down')
      await page.keyboard.press('Escape')
      await linkAction.waitFor({ state: 'hidden' })
      const holdPoint = await pointer(hit, 'pointerdown', { dx: 26 })
      await linkAction.waitFor()
      await assertPlacement(menu, holdPoint, 'up')
      await pointer(hit, 'pointerup', { dx: 26 })
      await page.keyboard.press('Escape')
      await linkAction.waitFor({ state: 'hidden' })
      await hit.evaluate(el => el.remove())

      // Test the common touch dispatcher without relying on the OS callout.
      await pointer(main, 'pointerdown', {})
      await page.waitForTimeout(570)
      assert.equal(await generic.isVisible(), false)
      await pointer(main, 'pointerup', {})
      await page.keyboard.press('Escape')
      await generic.waitFor({ state: 'hidden' })
      await pointer(main, 'pointerdown', {})
      await pointer(main, 'pointermove', { dx: 45 })
      await page.waitForTimeout(570)
      assert.equal(await generic.isVisible(), false)
      await pointer(main, 'pointerup', {})
      await pointer(main, 'pointerdown', {})
      await pointer(main, 'pointerdown', { primary: false, id: 98 })
      await page.waitForTimeout(570)
      assert.equal(await generic.isVisible(), false)

      // TextBox keeps its own menu, and does not ask to read the clipboard
      // until the user explicitly activates Paste.
      await page.goto(base + '?contextMenuTest=textbox#/textbox')
      if (await intro.isVisible()) await intro.click()
      const input = page.locator('.example-display input').first()
      await input.fill('Example')
      await input.scrollIntoViewIfNeeded()
      await input.focus()
      await input.evaluate(el => el.select())
      await page.waitForTimeout(250)
      const textPoint = await pointer(input, 'pointerdown', {})
      const flyout = page.locator('.win-commandbar-flyout:visible').first()
      const label = locale === 'zh-CN' ? '复制' : 'Copy'
      await flyout.waitFor()
      const copy = flyout.getByRole('button', { name: label, exact: true })
        .or(flyout.getByRole('menuitem', { name: label, exact: true })).first()
      await copy.waitFor()
      await assertPlacement(flyout, textPoint, textPoint.y >= (await flyout.boundingBox()).height ? 'up' : 'down')
      await pointer(input, 'pointerup', {})
      assert.equal(await generic.isVisible(), false)
      assert.equal(await page.evaluate(() => window.clipboardReads), 0)
      await copy.click()
      assert.equal(await page.evaluate(() => window.copies.at(-1)), 'Example')
      assert.deepEqual(errors, [])
      console.log(name + ': right click, long press, drag/pinch cancellation and control-specific menus passed')
    } finally {
      await browser.close()
    }
  }
} finally {
  server.httpServer.close()
}
