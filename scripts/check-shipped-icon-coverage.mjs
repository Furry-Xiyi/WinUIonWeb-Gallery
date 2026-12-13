import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage()
  await page.goto('http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/iconography')
  const codes = process.argv.length > 2 ? process.argv.slice(2).map(code => Number.parseInt(code, 16)) : [0xe766, 0xe762, 0xea98, 0xe956, 0xf28b, 0xedfb, 0xf0c7]
  await page.evaluate(async codes => {
    for (const code of codes) {
      const item = document.createElement('span')
      item.id = 'glyph-' + code
      item.style.font = '24px "WinUIOnWeb Fluent Icons", monospace'
      item.textContent = String.fromCodePoint(code)
      document.body.append(item)
    }
    await document.fonts.load('24px "WinUIOnWeb Fluent Icons"', String.fromCodePoint(...codes))
  }, codes)
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const { root } = await cdp.send('DOM.getDocument')
  for (const code of codes) {
    const label = code.toString(16).toUpperCase()
    const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '#glyph-' + code })
    const { fonts } = await cdp.send('CSS.getPlatformFontsForNode', { nodeId })
    assert.ok(fonts.some(font => font.isCustomFont && font.glyphCount === 1 && font.familyName.includes('Fluent')), label+': '+JSON.stringify(fonts))
  }
  if (process.env.EXPECTED_ICON_FONT) {
    const bytes = await readFile(process.env.EXPECTED_ICON_FONT, 'base64')
    const differences = await page.evaluate(async ({ bytes, codes }) => {
      const expected = await new FontFace('AuditExpected', 'url(data:font/woff2;base64,' + bytes + ')').load()
      document.fonts.add(expected)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 72
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      function glyph(code, family) {
        ctx.clearRect(0, 0, 72, 72)
        ctx.font = '40px "' + family + '"'
        ctx.fillText(String.fromCodePoint(code), 8, 52)
        return ctx.getImageData(0, 0, 72, 72).data
      }
      return codes.filter(code => {
        const want = glyph(code, 'AuditExpected')
        return glyph(code, 'WinUIOnWeb Fluent Icons').some((channel, i) => channel !== want[i])
      })
    }, { bytes, codes })
    assert.deepEqual(differences, [], 'Gallery served different outlines from the current WOFF2')
    console.log('Gallery WOFF2 pixels match the current font for ' + codes.length + ' codepoints.')
  }
  console.log('Shipped WOFF2 renders new codepoints and existing ink layers without system font fallback.')
} finally {
  await browser.close()
  server.httpServer.closeAllConnections()
  server.httpServer.close()
}
