import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const root = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/'
const browser = await chromium.launch({ channel: 'msedge' })
const routes = ['annotatedscrollbar','composition','xamlcompinterop','connectedanimation','easingfunction','implicittransition','themetransition']
try {
  for (const [width, locale, colorScheme] of [[739,'en-US','light'],[740,'zh-CN','dark']]) {
    for (const route of routes) {
    const page = await browser.newPage({ viewport: { width, height: 940 }, locale, colorScheme, reducedMotion: 'reduce' })
    page.setDefaultTimeout(10000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
      await page.goto(root + route)
      await page.keyboard.press('Escape')
      const card = page.locator('.official-example-layout .example-container.has-options').first()
      await card.waitFor()
      const measured = await card.evaluate(el => {
        const example = el.querySelector('.example-display').getBoundingClientRect()
        const options = el.querySelector('.example-options').getBoundingClientRect()
        const frame = el.closest('.control-example-frame').clientWidth
        return { frame, dx: options.x - example.x, dy: options.y - example.y, width: options.width }
      })
      assert(measured.frame >= 420 && measured.frame < 740, route + ' did not exercise the targeted compact container: ' + JSON.stringify(measured))
      assert(width === 740 ? measured.dx > 10 && Math.abs(measured.dy) < 1 && measured.width <= 320 : Math.abs(measured.dx) < 1 && measured.dy > 10,
        route + ' incorrectly placed options at ' + width + ': ' + JSON.stringify(measured))
      assert.deepEqual(errors,[])
      await page.close()
    }
    console.log(locale + ': all seven pages match the native 740-DIP window breakpoint at ' + width + 'px')
  }
} finally {
  await browser.close()
  server.httpServer.close()
}