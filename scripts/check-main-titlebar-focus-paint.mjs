import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({
  build: { outDir:process.env.GALLERY_TEST_DIST ?? 'dist' },
  preview: { host:'127.0.0.1', port:0 },
})
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/home'
const browser = await chromium.launch({ channel:'msedge', headless:true })
try {
  for (const width of [360,1440]) {
    const page = await browser.newPage({ viewport:{ width, height:720 }, locale:'en-US', deviceScaleFactor:1, colorScheme:'dark' })
    await page.goto(url)
    const welcome = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await welcome.isVisible()) await welcome.click()
    const bar = page.locator('.gallery-titlebar')
    const toggle = bar.locator('[data-nav-pane-toggle]')
    await toggle.waitFor()
    const app = page.locator('.gallery-app-content')
    await app.click({ position:{ x:width-10, y:500 } })
    let reached = false
    for (let i=0; i<50 && !reached; ++i) {
      await page.keyboard.press('Tab')
      reached = await toggle.evaluate(el => el.matches(':focus-visible') && document.activeElement === el)
    }
    assert.ok(reached, 'Tab reaches the Gallery pane toggle: ' + width)
    const data = await toggle.evaluate(el => {
      const bar = el.closest('.gallery-titlebar')
      const ring = el.querySelector('.win-focus-visual')
      const { x, width, bottom } = ring.getBoundingClientRect()
      return { x, width, ringBottom:bottom, barBottom:bar.getBoundingClientRect().bottom, opacity:getComputedStyle(ring).opacity,
        paint:getComputedStyle(ring).borderBottomColor, ox:getComputedStyle(bar).overflowX, oy:getComputedStyle(bar).overflowY,
        searchClips:getComputedStyle(bar.querySelector('.win-titlebar-content')).overflow }
    })
    assert.equal(data.ox,'clip')
    assert.equal(data.oy,'visible')
    assert.equal(data.searchClips,'hidden')
    assert.equal(data.opacity,'1')
    assert.ok(data.ringBottom > data.barBottom + 1, JSON.stringify(data))
    const clip = { x:Math.ceil(data.x + data.width / 2)-2, y:Math.ceil(data.barBottom), width:5, height:Math.floor(data.ringBottom)-Math.ceil(data.barBottom) }
    const focused = await page.screenshot({ clip })
    await toggle.evaluate(el => el.blur())
    const unfocused = await page.screenshot({ clip })
    const pixels = await page.evaluate(async ({ focused, unfocused }) => {
      const surface = document.createElement('canvas')
      const ctx = surface.getContext('2d')
      async function rgb(base64) {
        const image = new Image()
        image.src = 'data:image/png;base64,' + base64
        await image.decode()
        surface.width = image.width
        surface.height = image.height
        ctx.drawImage(image,0,0)
        return Array.from(ctx.getImageData(0,0,image.width,image.height).data)
      }
      return Promise.all([rgb(focused),rgb(unfocused)])
    }, { focused:focused.toString('base64'), unfocused:unfocused.toString('base64') })
    const expected = data.paint.match(/\d+/g).slice(0,3).map(Number)
    let painted = 0
    for (let i=0;i<pixels[0].length;i+=4) {
      if (expected.every((n, j) => Math.abs(pixels[0][i+j]-n)<=2) && expected.some((_,j)=>Math.abs(pixels[0][i+j]-pixels[1][i+j])>15)) ++painted
    }
    assert.ok(painted >= 4, 'focus stroke must be painted below the titlebar: ' + JSON.stringify({width,data,painted,pixels}))
    console.log(JSON.stringify({ width, barBottom:data.barBottom, ringBottom:data.ringBottom, painted }))
    await page.close()
  }
} finally {
  await browser.close()
  await new Promise(resolve=>server.httpServer.close(resolve))
}
