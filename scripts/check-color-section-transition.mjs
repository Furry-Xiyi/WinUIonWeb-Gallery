import assert from 'node:assert/strict'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base = process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  for (const reducedMotion of ['no-preference', 'reduce']) {
    const page = await browser.newPage({ reducedMotion, viewport: { width: 1500, height: 970 }, locale: 'en-US' })
    await page.addInitScript(() => {
      window.colorSectionSlides = []
      const animate = Element.prototype.animate
      Element.prototype.animate = function (keyframes, options) {
        const animation = animate.call(this, keyframes, options)
        if (this.matches('.color-section-content > .win-frame-navigation-page')) {
          const frames = animation.effect.getKeyframes()
          if (frames[0]?.transform?.startsWith('translateX(')) {
            window.colorSectionSlides.push([frames[0].transform, frames.at(-1).transform])
          }
        }
        return animation
      }
    })
    await page.goto(base + '#/colors')
    const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if (await welcome.isVisible()) await welcome.click()
    const tabs = page.locator('.color-selector .win-selector-bar-item')
    const section = page.locator('.color-section-content')
    await section.locator('.color-tile-copy').first().waitFor()
    assert.deepEqual(await page.evaluate(() => window.colorSectionSlides), [])
    for (const [label, index, sign] of [['Fill', 1, 1], ['Text', 2, -1]]) {
      const tab = tabs.getByText(label, { exact: true })
      await tab.click()
      await page.waitForFunction(() => {
        const layers = document.querySelectorAll('.color-section-content > .win-frame-navigation-page')
        return layers.length === 1 && layers[0].style.opacity !== '0' && !layers[0].getAnimations().length
      })
      const slides = await page.evaluate(() => window.colorSectionSlides)
      if (reducedMotion === 'reduce') {
        assert.deepEqual(slides, [])
      } else {
        assert.deepEqual(slides.slice((index - 1) * 2), [
          [`translateX(${sign * 200}px)`, 'translateX(0px)'],
          ['translateX(0px)', `translateX(${sign * -150}px)`],
        ])
      }
    }
    await page.close()
  }
  console.log('Color Frame uses direction-aware page transitions and respects reduced motion')
} finally {
  await browser.close()
}
