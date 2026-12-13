import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/home'
const targets = [
  ['iPhone WebKit', webkit, {}, devices['iPhone 15']],
  ['Android Chromium', chromium, { channel: 'msedge' }, devices['Pixel 7']],
]
try {
  for (const [name, engine, launch, device] of targets) {
    const browser = await engine.launch({ ...launch, headless: true })
    try {
      const page = await browser.newPage({ ...device, locale: 'en-US', reducedMotion: 'reduce' })
      await page.goto(url)
      const closeIntro = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
      if (await closeIntro.isVisible()) await closeIntro.tap()
      const button = page.locator('[aria-controls=gallery-compact-search-popup]')
      const panel = page.locator('#gallery-compact-search-popup')
      const input = panel.locator('input')
      await button.tap()
      await input.fill('toggle')
      const option = page.locator('.win-asb-popup [role=option]').filter({ hasText: /^ToggleSwitch$/ })
      await option.waitFor()
      // Reproduce a real-device focus race without the simulator's missing
      // software keyboard. The legacy behavior closed the panel before tap-up.
      await page.evaluate(() => {
        document.addEventListener('pointerdown', event => {
          if (!event.target.closest('.win-asb-item')) return
          document.querySelector('#gallery-compact-search-popup input').blur()
          window.dispatchEvent(new Event('blur'))
        }, { once: true })
      })
      await option.tap()
      await page.waitForURL('**/#/toggleswitch')
      assert.equal(await panel.count(), 0, name)

      await button.tap()
      await input.fill('slider')
      const list = page.locator('.win-asb-popup')
      const row = list.getByRole('option').first()
      await row.waitFor()
      // A cancelled drag must neither select a row nor dismiss the compact panel.
      await row.evaluate(target => {
        const props = { pointerId: 41, pointerType: 'touch', isPrimary: true, bubbles: true }
        target.dispatchEvent(new PointerEvent('pointerdown', { ...props, clientX: 24, clientY: 150 }))
        target.dispatchEvent(new PointerEvent('pointermove', { ...props, clientX: 24, clientY: 205 }))
        target.dispatchEvent(new PointerEvent('pointercancel', props))
      })
      assert.ok(page.url().endsWith('#/toggleswitch'), name)
      assert.equal(await list.isVisible(), true, name)
      await input.press('Escape')
      await panel.waitFor({ state: 'detached' })

      await button.tap()
      await input.fill('button')
      await list.waitFor()
      const outside = await page.evaluate(() => {
        const surface = '.gallery-compact-search-popup, .win-asb-popup, .gallery-titlebar-search-button'
        for (let y = 240; y < innerHeight - 24; y += 36) {
          for (const x of [24, Math.floor(innerWidth / 2), innerWidth - 24]) {
            const target = document.elementFromPoint(x, y)
            if (target?.closest('.gallery-app-content') && !target.closest(surface)) return { x, y }
          }
        }
        throw new Error('No clickable point outside compact search')
      })
      await page.touchscreen.tap(outside.x, outside.y)
      await panel.waitFor({ state: 'detached' })
      assert.ok(page.url().endsWith('#/toggleswitch'), name)
      console.log(name + ': tap after blur, cancelled drag, Escape, and outside tap passed')
    } finally {
      await browser.close()
    }
  }
} finally {
  server.httpServer.close()
}
