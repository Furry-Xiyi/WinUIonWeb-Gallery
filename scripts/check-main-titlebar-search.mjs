import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/home'
  for (const uwp of [false, true]) {
    const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1200, height: 800 } })
    const errors = []
    if (uwp) await page.addInitScript(() => { window.__WINUI_ON_WEB_UWP_APP__ = true })
    page.on('pageerror', e => errors.push(e.message))
    await page.goto(url)
    const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    await welcome.waitFor()
    await welcome.click()
    const bar = page.locator('.gallery-titlebar')
    const inline = bar.locator('.gallery-titlebar-search input')
    const button = bar.locator('.gallery-titlebar-search-button')
    const compact = page.locator('.gallery-compact-search-popup input')
    const suggestions = page.locator('.win-asb-popup')
    const settle = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done)))))
    const resize = async width => { await page.setViewportSize({ width, height: 800 }); await settle() }
    const state = () => bar.evaluate(el => {
      const content = el.querySelector('.win-titlebar-content-presenter').getBoundingClientRect()
      const active = el.querySelector('.gallery-titlebar-search-button') ?? el.querySelector('.gallery-titlebar-search')
      const box = active?.getBoundingClientRect()
      return { width: Math.round(content.width * 10) / 10, icon: active?.classList.contains('gallery-titlebar-search-button'),
        collapsed: el.classList.contains('is-compact'), inside: !!box && box.width > 0 && box.left >= content.left - 1 && box.right <= content.right + 1 }
    })
    await inline.waitFor()
    await page.keyboard.press('Control+f')
    assert.ok(await inline.evaluate(el => document.activeElement === el))
    await inline.fill('slider')
    await suggestions.waitFor()
    await resize(360)
    await button.waitFor()
    assert.equal(await inline.count(), 0)
    assert.equal(await suggestions.count(), 0)
    assert.equal((await state()).inside, true)
    await button.click()
    await compact.waitFor()
    assert.equal(await compact.inputValue(), 'slider')
    await compact.fill('button')
    await suggestions.waitFor()
    await resize(1200)
    await inline.waitFor()
    assert.equal(await compact.count(), 0)
    assert.equal(await suggestions.count(), 0)
    assert.equal(await inline.inputValue(), 'button')
    // Check that crossing the threshold is independent of resize direction.
    let transition = false
    for (const width of [360, 380, 400, 420, 440, 460, 480, 500, 530, 560, 600, 700]) {
      await resize(width)
      const fromLeft = await state()
      await resize(1200)
      await resize(width)
      const fromRight = await state()
      assert.deepEqual(fromRight, fromLeft, JSON.stringify({ uwp, width, fromRight, fromLeft }))
      assert.ok(fromRight.inside, JSON.stringify({ uwp, width, fromRight }))
      assert.equal(fromRight.icon, fromRight.width < 160, JSON.stringify({ uwp, width, fromRight }))
      transition ||= !fromRight.icon
    }
    assert.ok(transition)
    await resize(360)
    await page.keyboard.press('Control+f')
    await compact.waitFor()
    await compact.fill('slider')
    const option = suggestions.getByRole('option').filter({ hasText: /^Slider$/ })
    await option.click()
    await page.waitForURL('**/#/slider')
    assert.equal(await compact.count(), 0)
    assert.equal(await suggestions.count(), 0)
    await button.click()
    await compact.waitFor()
    await page.keyboard.press('Escape')
    await compact.waitFor({ state: 'detached' })
    assert.ok(await button.evaluate(el => el === document.activeElement))
    await button.click()
    await compact.waitFor()
    await page.locator('.gallery-app-content').click({ position: { x: 3, y: 240 } })
    await compact.waitFor({ state: 'detached' })
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('Gallery main search: Edge + UWP insets, bidirectional resize, popup teardown, keyboard, click and focus passed.')
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
