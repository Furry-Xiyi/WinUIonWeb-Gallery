import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const theme of ['light','dark']) {
    const page = await browser.newPage({ locale: 'en-US', colorScheme: theme, reducedMotion: 'reduce' })
    await page.addInitScript(() => {
      const original = window.getComputedStyle.bind(window)
      window.getComputedStyle = (element, pseudo) => {
        const computed = original(element, pseudo)
        if (element instanceof HTMLElement && element.style.visibility === 'hidden' && element.style.color.toLowerCase() === 'accentcolor') {
          return new Proxy(computed, { get(target, key) {
            if (key === 'color') return 'rgb(0, 117, 255)'
            const value = Reflect.get(target, key, target)
            return typeof value === 'function' ? value.bind(target) : value
          } })
        }
        return computed
      }
    })
    const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/hyperlinkbutton'
    await page.goto(url)
    const link = page.locator('.example-display .win-hyperlink-button:not(.disabled)').first()
    await link.waitFor()
    const notice = page.getByRole('button', { name: /^(I understand|我知道了)$/ })
    if (await notice.isVisible()) await notice.click()
    await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--winui-system-accent-color') === '#0078D4')
    const color = () => link.evaluate(element => getComputedStyle(element).color)
    assert.equal(await color(), theme === 'dark' ? 'rgb(166, 216, 255)' : 'rgb(0, 69, 120)')
    await link.hover()
    assert.equal(await color(), theme === 'dark' ? 'rgb(166, 216, 255)' : 'rgb(0, 57, 102)')
    await page.mouse.down()
    assert.equal(await color(), theme === 'dark' ? 'rgb(96, 205, 255)' : 'rgb(0, 95, 184)')
    await page.close()
    console.log(theme + ' HyperlinkButton fallback rest, hover and press passed')
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
