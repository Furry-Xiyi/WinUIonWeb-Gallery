import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const headed = process.env.GALLERY_TEXT_SCALE_HEADED === '1'
const expectedTextScale = Number(process.env.GALLERY_EXPECT_TEXT_SCALE ?? '1')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge', headless: !headed, args: headed ? ['--window-position=-12000,-12000'] : [] })
try {
  const page = await browser.newPage({ viewport: null })
  const address = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
  await page.route(url => url.pathname === '/WinUIonWeb/' && url.searchParams.has('legacy'), async route => {
    const response = await route.fetch()
    const html = (await response.text()).replace(/<meta\s+name="text-scale"\s+content="scale"\s*\/?>/i, '')
    await route.fulfill({ response, body: html })
  })
  async function measure(search) {
    await page.goto(address + search + '#/home')
    const titlebar = page.locator('.gallery-titlebar').first()
    await titlebar.waitFor()
    return titlebar.evaluate(bar => {
      const root = document.documentElement
      const body = document.body
      return {
        mode: document.querySelector('meta[name="text-scale"]')?.content ?? 'legacy',
        dpr: devicePixelRatio,
        font: parseFloat(getComputedStyle(body).fontSize),
        initialFont: parseFloat(getComputedStyle(root).fontSize),
        barHeight: bar.getBoundingClientRect().height,
        pageZoom: visualViewport.scale,
      }
    })
  }
  const legacy = await measure('?legacy=1')
  const isolated = await measure('?web=1')
  assert.equal(legacy.mode, 'legacy')
  assert.equal(isolated.mode, 'scale')
  assert.equal(isolated.pageZoom, legacy.pageZoom)
  assert.ok(Math.abs(isolated.barHeight - legacy.barHeight) < .5, 'Text scale must not change title bar layout height')
  assert.ok(Math.abs(legacy.dpr / isolated.dpr - expectedTextScale) < .025, 'Unexpected browser device-scale ratio')
  assert.ok(Math.abs(isolated.font - isolated.initialFont * .875) < .08, 'Gallery body typography must follow text scaling')
  if(expectedTextScale > 1) assert.ok(isolated.font > legacy.font, 'Accessible text should remain enlarged')
  console.log(JSON.stringify({ browser: browser.version(), legacy, isolated }))
} finally {
  await browser.close()
  server.httpServer.close()
}
