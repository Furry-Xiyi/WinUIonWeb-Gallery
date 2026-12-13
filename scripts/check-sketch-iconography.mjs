import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 }, reducedMotion: 'reduce' })
  const start = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/'
  await page.goto(start + 'iconography')
  await page.getByRole('dialog').getByRole('button').last().click()
  await page.locator('.iconography-page .search-box input').fill('sketch')
  for (const [name, code] of [
    ['Pencil', 0xed63], ['PencilFill', 0xf0c6], ['Design', 0xeb3c],
    ['InkingToolFill2', 0xe829], ['InkingToolFill', 0xe88f], ['Handwriting', 0xe929],
  ]) {
    if (code === 0xe929) await page.locator('.iconography-page .search-box input').fill('E929')
    const item = page.locator('.icon-card').filter({ has: page.getByText(name, { exact: true }) })
    await item.first().waitFor({ state: 'visible' })
    await item.first().click()
    const glyph = page.locator('.icon-details .preview-box .win-font-icon-glyph').first()
    await glyph.waitFor({state:'visible'})
    assert.ok((await glyph.textContent()).includes(String.fromCodePoint(code)), name)
    assert.ok((await page.locator('.icon-details .svg-row').textContent()).includes('<svg'), name + ' SVG')
  }
  await page.goto(start + 'inkcanvas')
  const pencil = page.locator('.ink-tool-layered-glyph').filter({ hasText: String.fromCodePoint(0xed63) }).first()
  await pencil.waitFor({state:'attached'})
  const base = pencil.locator('.ink-tool-glyph-outline')
  const fill = pencil.locator('.ink-tool-glyph-color')
  assert.equal((await base.textContent()).trim(), String.fromCodePoint(0xed63))
  assert.equal((await fill.textContent()).trim(), String.fromCodePoint(0xf0c6))
  console.log('Sketch search, six Gallery cards, their SVG, and the InkToolbar pencil overlay passed.')
} finally {
  await browser.close()
  server.httpServer.closeAllConnections()
  server.httpServer.close()
}
