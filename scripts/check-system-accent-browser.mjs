import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/button'
const targets = [
  ...['dark', 'light'].flatMap(colorScheme => [
    [webkit, {}, { ...devices['iPhone 15'], colorScheme }],
    [chromium, { channel: 'msedge' }, { ...devices['Pixel 7'], colorScheme }],
    [chromium, { channel: 'msedge' }, { viewport: { width: 1200, height: 850 }, colorScheme }],
  ]),
]
try {
  for (const [engine, launch, device] of targets) {
    const browser = await engine.launch({ ...launch, headless: true })
    try {
      const page = await browser.newPage({ ...device, locale: 'en-US', reducedMotion: 'reduce' })
      await page.goto(url)
      await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--winui-system-accent-color'))
      const browserColor = await page.evaluate(() => {
        const probe = document.createElement('span')
        probe.style.color = 'AccentColor'
        document.body.append(probe)
        const expected = getComputedStyle(probe).color
        probe.remove()
        const actual = document.documentElement.style.getPropertyValue('--winui-system-accent-color').trim()
        return { expected, actual }
      })
      assert.equal(browserColor.actual, '#0078D4', engine.name() + ' browser default maps to Windows blue')
      const accentSelector = '.example-display button[aria-label*="Accent" i] .win-button-content-presenter'
      const theme = device.colorScheme
      const accent = page.locator(accentSelector).first()
      const waitForFill = fill => page.waitForFunction(({ selector, fill }) => {
        const button = document.querySelector(selector)
        return button && getComputedStyle(button).backgroundColor === fill
      }, { selector: accentSelector, fill })
      await waitForFill(theme === 'dark' ? 'rgb(96, 205, 255)' : 'rgb(0, 95, 184)')

      // Exercise the browser path as if the browser exposed a newly changed OS color.
      await page.evaluate(() => {
        const original = window.getComputedStyle.bind(window)
        window.getComputedStyle = (element, pseudo) => {
          const computed = original(element, pseudo)
          if (element instanceof HTMLElement && element.style.visibility === 'hidden' && element.style.color.toLowerCase() === 'accentcolor') {
            return new Proxy(computed, { get(target, key) {
              if (key === 'color') return 'rgb(89, 44, 126)'
              const result = Reflect.get(target, key, target)
              return typeof result === 'function' ? result.bind(target) : result
            } })
          }
          return computed
        }
      })
      await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--winui-system-accent-color') === 'rgb(89, 44, 126)')
      if (theme === 'dark') await waitForFill('rgb(155, 128, 178)')
      // Inject deliberately non-linear light/dark variants to catch mixing instead of using the native palette.
      await page.addInitScript(() => {
        const observer = new MutationObserver(() => {
          if (!document.documentElement) return
          document.documentElement.dataset.gallerySystemAccent = JSON.stringify({
            AccentColor: '#8c2899', AccentColorDark1: '#62207f', AccentColorLight2: '#d090f5',
            LightThemeAccentColor: '#62207f', DarkThemeAccentColor: '#d090f5',
          })
          observer.disconnect()
        })
        observer.observe(document, { childList: true, subtree: true })
        window.winUIOnWebSystemAccent = { Subscribe: cb => {
          window.publishAccent = cb
          return () => { window.publishAccent = undefined }
        } }
      })
      await page.reload()
      await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--winui-system-accent-color') === '#8c2899')
      await page.waitForFunction(theme => document.documentElement.classList.contains('theme-' + theme), theme)
      await accent.waitFor()
      const priorFill = await accent.evaluate(button => getComputedStyle(button).backgroundColor)
      const expectedFill = theme === 'dark' ? 'rgb(130, 240, 172)' : 'rgb(21, 122, 67)'
      await page.evaluate(() => window.publishAccent({
        AccentColor: '#29834a', AccentColorDark1: '#157a43', AccentColorDark2: '#124b3d',
        AccentColorLight2: '#82f0ac', LightThemeAccentColor: '#157a43', DarkThemeAccentColor: '#82f0ac',
      }))
      const diagnostic = () => accent.evaluate(button => {
        const computed = getComputedStyle(button)
        return {
          fill: computed.backgroundColor,
          globalDark: document.documentElement.style.getPropertyValue('--winui-system-accent-color-dark'),
          accent: computed.getPropertyValue('--AccentFillColorDefaultBrush'),
          base: computed.getPropertyValue('--accent-base'),
          classes: button.className,
          inline: button.style.cssText,
        }
      })
      await page.waitForFunction(({ expectedFill }) => {
        const accent = document.querySelector('.example-display button[aria-label*="Accent" i] .win-button-content-presenter')
        return accent && getComputedStyle(accent).backgroundColor === expectedFill
      }, { expectedFill }, { timeout: 4000 }).catch(async error => { console.log({ priorFill, ...(await diagnostic()) }); throw error })
      assert.notEqual(await accent.evaluate(button => getComputedStyle(button).backgroundColor), priorFill)
      assert.equal(await accent.evaluate(button => getComputedStyle(button).backgroundColor),
        expectedFill)
      const system = await page.evaluate(() => {
        const root = document.documentElement
        const css = getComputedStyle(root)
        return [css.getPropertyValue('--SystemAccentColor').trim(), root.style.getPropertyValue('--winui-system-accent-dark-2')]
      })
      assert.deepEqual(system, ['#29834a', '#124b3d'])
      await page.waitForFunction(() => document.documentElement.style.getPropertyValue('--winui-system-accent-color') === '#29834a')
      assert.ok(await page.evaluate(() => Boolean(document.documentElement.style.getPropertyValue('--winui-system-accent-light-2'))))
      console.log(engine.name(), theme, browserColor, 'native palette updates without reloading')
    } finally {
      await browser.close()
    }
  }
} finally {
  server.httpServer.close()
}
