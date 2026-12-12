import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const url = process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser = await chromium.launch({ channel: process.env.INPUT_BROWSER_CHANNEL ?? 'msedge', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1450, height: 950 }, locale: 'en-US', colorScheme: 'light', reducedMotion: 'reduce' })
  await page.addInitScript(() => localStorage.setItem('winui-theme-setting', 'light'))
  await page.goto(url + '#/colors')
  const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if (await welcome.isVisible()) await welcome.click()
  await page.locator('.color-selector').getByText('Background', { exact: true }).click()
  const themeButton = page.locator('.win-page-header').getByRole('button', { name: /theme/i })
  const paints = page.locator('.color-section-content .win-acrylic-tint')
  await paints.last().waitFor({ state: 'attached' })
  const sample = () => paints.evaluateAll(items => items.flatMap(tint => {
    const style = getComputedStyle(tint)
    if (!style.getPropertyValue('--acrylic-tint').includes('winui-acrylic-accent') &&
        !tint.getAttribute('style')?.includes('winui-acrylic-accent')) return []
    const colors = document.createElement('canvas').getContext('2d')
    const paint = color => {
      colors.clearRect(0, 0, 1, 1)
      colors.fillStyle = color
      colors.fillRect(0, 0, 1, 1)
      return Array.from(colors.getImageData(0, 0, 1, 1).data)
    }
    const fallback = tint.closest('.win-acrylic-visual').querySelector('.win-acrylic-fallback')
    const floods = [...tint.closest('.win-acrylic-visual').querySelectorAll('feFlood')].map(node => {
      const css = getComputedStyle(node)
      const [r, g, b, colorAlpha] = paint(css.floodColor)
      return [r, g, b, Math.round(colorAlpha * Number(css.floodOpacity))]
    })
    return [{ tint: paint(style.backgroundColor), fallback: paint(getComputedStyle(fallback).backgroundColor), floods }]
  }))
  const setVars = values => page.evaluate(values => Object.entries(values).forEach(([key, value]) => document.documentElement.style.setProperty('--winui-' + key, value)), values)
  const samePaint = (actual, expected, label) => assert.ok(actual.every((value, i) => Math.abs(value - expected[i]) <= 1), label + ': ' + JSON.stringify({ actual, expected }))
  const wait = () => page.waitForTimeout(100)
  await setVars({
    'system-accent-color': '#2475ce', 'system-accent-color-dark': '#4cc2ff',
    'system-accent-light-3': '#aee6f6', 'system-accent-dark-1': '#1c5cb2', 'system-accent-dark-2': '#123c8e'
  })
  await wait()
  const light = await sample()
  assert.equal(light.length, 3)
  for (const tile of light) {
    samePaint(tile.fallback, [174, 230, 246, 255], 'Light native shade')
    samePaint(tile.tint, [174, 230, 246, 204], 'Light tint')
    samePaint(tile.floods[0], [174, 230, 246, 230], 'Light graph luminosity')
    samePaint(tile.floods[1], [174, 230, 246, 204], 'Light graph tint')
  }
  await themeButton.click()
  await page.locator('.color-section-scroll .example-theme-wrapper[data-theme=dark]').waitFor({ state: 'attached' })
  await wait()
  const dark = await sample()
  assert.equal(dark.length, 3)
  for (const [i, tile] of dark.entries()) {
    const rgb = i === dark.length - 1 ? [28, 92, 178] : [18, 60, 142]
    samePaint(tile.fallback, [...rgb, 255], 'Dark native shade')
    samePaint(tile.tint, [...rgb, 204], 'Dark tint')
    samePaint(tile.floods[0], [...rgb, 204], 'Dark graph luminosity')
    samePaint(tile.floods[1], [...rgb, 204], 'Dark graph tint')
  }
  await page.evaluate(() => ['dark-1', 'dark-2'].forEach(shade => document.documentElement.style.removeProperty('--winui-system-accent-' + shade)))
  await wait()
  const fallback = await sample()
  samePaint(fallback.at(-1).fallback, [27, 89, 157, 255], 'Browser shade from common base')
  await setVars({ 'system-accent-color-dark': '#f099cc' })
  await wait()
  assert.deepEqual(await sample(), fallback, 'Dark control accent must not tint acrylic')
  await setVars({ 'acrylic-accent-dark-1': '#ab4411' })
  await wait()
  samePaint((await sample()).at(-1).fallback, [171, 68, 17, 255], 'Local acrylic shade override')
  console.log('Accent Acrylic Light3/Dark1/Dark2 graph verified in Edge; native palette, browser fallback and theme independence passed.')
} finally { await browser.close() }

