import { preview } from 'vite'
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const make = () => browser.newPage({ locale: 'en-US', viewport: { width: 1250, height: 860 } })
  const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/systembackdropelement'
  const web = await make()
  await web.goto(url)
  await web.locator('.win-system-backdrop-element[data-system-backdrop-state="Fallback"]').waitFor()
  assert.equal(await web.locator('[data-gallery-native-region-hole]').count(), 0)
  await web.close()
  const page = await make()
  await page.addInitScript(() => {
    window.__regionCalls = []
    window.__windowCalls = []
    window.winUIOnWebBackdrop = {
      IsSupported: async () => true,
      SupportsThin: async () => true,
      Apply: async (_id, material) => { window.__windowCalls.push(material); return true },
      SupportsRegion: async () => true,
      ApplyRegion: async (kind, shape, profile) => { window.__regionCalls.push({ kind, shape, profile }); return true },
      ClearRegion: async () => { window.__regionCalls.push(null); return true },
    }
  })
  await page.goto(url)
  const surface = page.locator('.backdrop-element-example .win-system-backdrop-element')
  await surface.waitFor()
  const close = page.locator('.content-dialog-close')
  if (await close.isVisible()) await close.click()
  await page.evaluate(() => dispatchEvent(new Event('focus')))
  await page.locator('[data-gallery-native-system-region="acrylic"]').waitFor()
  assert.equal(await page.locator('[data-gallery-native-region-hole]').count(), 3)
  const base = await page.evaluate(() => window.__regionCalls.find(entry => entry))
  assert.equal(await surface.locator('.win-acrylic-noise').count(), 1)
  assert.equal(await surface.evaluate(el => getComputedStyle(el).backdropFilter), 'none')
  assert.ok(base.profile.luminosity >= 225 && base.profile.luminosity <= 245)
  assert.equal(base.profile.tint, base.profile.luminosityColor)
  await page.setViewportSize({ width: 1050, height: 720 })
  await page.waitForFunction(old => JSON.stringify(window.__regionCalls.at(-1)?.shape) !== JSON.stringify(old), base.shape)
  const slider = page.locator('.example-options [role=slider]')
  await slider.focus()
  await slider.press('End')
  await page.waitForFunction(() => Math.round(parseFloat(getComputedStyle(document.querySelector('.backdrop-element-example .win-system-backdrop-element')).borderTopLeftRadius)) === 50)
  const combo = page.locator('.example-options button[role=combobox]')
  await combo.click()
  await page.getByRole('option', { name: /thin acrylic|acrylic thin/i }).click()
  await surface.evaluate(el => el.dataset.galleryAcrylicOverlay)
  await page.locator('[data-gallery-acrylic-overlay=Thin]').waitFor()
  const thin = await page.evaluate(() => window.__regionCalls.at(-1).profile)
  assert.equal(thin.tint, base.profile.tint)
  assert.equal(thin.luminosityColor, base.profile.luminosityColor)
  assert.ok(Math.abs(thin.luminosity - base.profile.luminosity / 2) <= 1)
  await combo.click()
  await page.getByRole('option', { name: 'Mica Alt', exact: true }).click()
  await page.waitForFunction(() => window.__regionCalls.at(-1)?.kind === 2)
  assert.deepEqual([...new Set(await page.evaluate(() => window.__windowCalls))], ['mica'])
  await page.locator('button').filter({ hasText: 'Click Me' }).click()
  await page.evaluate(() => { location.hash = '/home' })
  await page.locator('[data-gallery-native-region-hole]').first().waitFor({ state: 'detached' })
  assert.equal(await page.evaluate(() => window.__regionCalls.at(-1)), null)
  async function inspectRootBrush(kind, material) {
    await page.evaluate(value => localStorage.setItem('winui-material-setting', value), material)
    await page.reload()
    await page.evaluate(() => dispatchEvent(new Event('focus')))
    const host = page.locator('#app[data-gallery-window-acrylic=' + kind + ']')
    const visual = host.locator('> .win-acrylic-visual')
    await visual.locator('.win-acrylic-noise').waitFor()
    const styles = await visual.evaluate(el => ({
      hostFilter: getComputedStyle(el.parentElement).backdropFilter,
      visualFilter: getComputedStyle(el).backdropFilter,
      blurFilter: getComputedStyle(el.querySelector('.win-acrylic-backdrop')).backdropFilter,
      tint: getComputedStyle(el.querySelector('.win-acrylic-tint')).backgroundColor,
      luminosity: getComputedStyle(el.querySelector('.win-acrylic-luminosity')).backgroundColor,
      noise: getComputedStyle(el.querySelector('.win-acrylic-noise')).opacity,
      brushOpacity: getComputedStyle(el).opacity,
    }))
    assert.equal(await page.evaluate(() => window.__windowCalls.at(-1)), material)
    assert.ok([styles.hostFilter, styles.visualFilter, styles.blurFilter].every(value => value === 'none'))
    assert.equal(styles.noise, '0.02')
    assert.equal(styles.brushOpacity, '1')
    const toLayer = color => {
      const values = color.slice(color.indexOf('(') + 1, -1).split(',').map(Number)
      return { rgb: values[0] * 65536 + values[1] * 256 + values[2], alpha: Math.round((values[3] ?? 1) * 255) }
    }
    return { tint: toLayer(styles.tint), luminosity: toLayer(styles.luminosity) }
  }
  for (const [kind, material, profile] of [['Base', 'acrylic', base.profile], ['Thin', 'acrylic-thin', thin]]) {
    const actual = await inspectRootBrush(kind, material)
    const reducedByte = alpha => Math.max(0, alpha - Math.round(.25 * 255))
    // The native profile and browser paint quantize the original and adjusted opacities separately.
    assert.ok(Math.abs(actual.tint.alpha - reducedByte(profile.tintAlpha)) <= 1)
    if (actual.tint.alpha > 0) assert.equal(actual.tint.rgb, profile.tint)
    assert.equal(actual.luminosity.rgb, profile.luminosityColor)
    assert.ok(Math.abs(actual.luminosity.alpha - reducedByte(profile.luminosity)) <= 1)
  }
  console.log('Window overlay: native acrylic retained, mixing minus .25, original 2% noise and no extra blur.')
  console.log('Backdrop element: browser fallback; native geometry update; Base/Thin mix; Mica Alt; unchanged window Mica; click and cleanup.')
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
