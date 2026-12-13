import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { preview } from 'vite'

const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const css = (await Promise.all((await readdir('dist/assets'))
  .filter(file => file.endsWith('.css')).map(file => readFile('dist/assets/' + file, 'utf8')))).join('\n')
assert.match(css, /\.win-sample-code\[[^\]]+\]\{[^{}]*-webkit-text-size-adjust:100%[^{}]*text-size-adjust:100%/)
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const targets = [
  ['iPhone WebKit', webkit, {}, devices['iPhone 15'], false],
  ['Android Chromium', chromium, { channel: 'msedge' }, devices['Pixel 7'], false],
  ['Desktop Edge', chromium, { channel: 'msedge' }, { viewport: { width: 1200, height: 900 } }, true],
]

try {
  for (const [name, engine, launch, device, graph] of targets) {
    const browser = await engine.launch({ ...launch, headless: true })
    try {
      const context = await browser.newContext({ ...device, locale: 'en-US', reducedMotion: 'reduce' })
      await context.addInitScript(() => localStorage.setItem('winui-theme-setting', 'light'))
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto(base + '#/acrylic')
      const intro = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
      if (await intro.isVisible()) await intro.click()
      const surface = page.locator('.acrylic-example-grid .win-acrylic-visual').first()
      await surface.waitFor({ timeout: 10000 })
      await surface.scrollIntoViewIfNeeded()
      const measure = () => surface.evaluate(el => ({
        filter: getComputedStyle(el).backdropFilter || getComputedStyle(el).getPropertyValue('-webkit-backdrop-filter'),
        tint: getComputedStyle(el.querySelector('.win-acrylic-tint')).visibility,
        noise: getComputedStyle(el.querySelector('.win-acrylic-noise')).backgroundImage !== 'none',
      }))
      const acrylic = await measure()
      assert.match(acrylic.filter, graph ? /url\(/ : /blur\(30px\)/, name)
      assert.equal(acrylic.tint, graph ? 'hidden' : 'visible', name)
      assert.equal(acrylic.noise, true, name)

      // Make sure the active material changes real pixels, rather than just parsing in CSS.
      const box = await surface.boundingBox()
      const viewport = page.viewportSize()
      const x = Math.ceil(Math.max(0, box.x)) + 2
      const y = Math.ceil(Math.max(0, box.y)) + 2
      const clip = { x, y, width: Math.floor(Math.min(viewport.width, box.x + box.width) - x - 2),
        height: Math.floor(Math.min(viewport.height, box.y + box.height) - y - 2) }
      const shot = async () => (await page.screenshot({ clip, scale: 'css' })).toString('base64')
      const painted = await shot()
      await surface.evaluate(el => { el.style.visibility = 'hidden' })
      const bare = await shot()
      await surface.evaluate(el => { el.style.visibility = '' })
      const delta = await page.evaluate(async ({ painted, bare }) => {
        const pixels = async data => {
          const image = new Image()
          image.src = 'data:image/png;base64,' + data
          await image.decode()
          const canvas = document.createElement('canvas')
          canvas.width = image.width
          canvas.height = image.height
          const ctx = canvas.getContext('2d')
          ctx.drawImage(image, 0, 0)
          return ctx.getImageData(0, 0, image.width, image.height).data
        }
        const a = await pixels(painted)
        const b = await pixels(bare)
        return a.reduce((sum, n, i) => sum + Math.abs(n - b[i]), 0) / a.length
      }, { painted, bare })
      assert.ok(delta > 2, name + ': active acrylic must visibly change the backdrop')

      if (!graph) {
        await page.goto(base + '#/combobox')
        const combo = page.locator('.example-display').getByRole('combobox').first()
        await combo.click()
        const flyout = page.locator('.win-combo-flyout:not(.is-closing)').first()
        await flyout.waitFor()
        const filter = await flyout.evaluate(el =>
          getComputedStyle(el).backdropFilter || getComputedStyle(el).getPropertyValue('-webkit-backdrop-filter'))
        assert.match(filter, /blur\(30px\)/, name + ': combo flyout backdrop')
      }

      await page.goto(base + '#/button')
      const expander = page.locator('.code-expander').first()
      await expander.locator('.win-expander-header').click()
      const code = expander.locator('.win-sample-code > code')
      await code.waitFor()
      const typography = await code.evaluate(el => {
        const style = getComputedStyle(el)
        return { size: style.fontSize, supportsAdjustment: CSS.supports('text-size-adjust', '100%')
          || CSS.supports('-webkit-text-size-adjust', '100%'), adjust: style.getPropertyValue('text-size-adjust')
          || style.getPropertyValue('-webkit-text-size-adjust') }
      })
      assert.equal(typography.size, '14px', name)
      // The Windows WebKit port has no text autosizer. Confirm the shipped
      // declaration above, and assert its effective value on supporting engines.
      if (typography.supportsAdjustment) assert.equal(typography.adjust, graph ? 'auto' : '100%', name)
      assert.deepEqual(errors, [], name)
      console.log(name, { acrylic: acrylic.filter, pixelDelta: delta, ...typography })
    } finally {
      await browser.close()
    }
  }
} finally {
  server.httpServer.close()
}
