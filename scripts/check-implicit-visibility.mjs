
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview:{ host:'127.0.0.1', port:0 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/implicittransition'
const browser = await chromium.launch({ channel:'msedge' })
try {
  for (const [width, colorScheme] of [[1440,'light'],[1440,'dark'],[660,'light'],[660,'dark'],[320,'dark']]) {
    const page = await browser.newPage({ locale:'en-US', viewport:{width,height:960}, colorScheme, reducedMotion:'reduce' })
    await page.goto(url)
    const close = page.locator('.content-dialog-close').first()
    if (await close.isVisible()) await close.click()
    const rotation = page.locator('[data-implicit-target=rotation]')
    await rotation.waitFor()
    assert.match(await rotation.evaluate(e=>getComputedStyle(e).backgroundImage), /^linear-gradient/)
    const screenshot = await rotation.screenshot({ animations:'disabled' })
    const pixels = await page.evaluate(async data => {
      const png = new Image()
      png.src = 'data:image/png;base64,' + data
      await png.decode()
      const canvas = document.createElement('canvas')
      canvas.width=png.width; canvas.height=png.height
      const ctx=canvas.getContext('2d')
      ctx.drawImage(png,0,0)
      return [2, png.height-3].map(row => Array.from(ctx.getImageData(25,row,1,1).data))
    }, screenshot.toString('base64'))
    assert.notDeepEqual(pixels[0], pixels[1], 'rotation background must draw a visible gradient')
    const accent = await page.locator('[data-implicit-target=opacity]').evaluate(e=>getComputedStyle(e).backgroundColor)
    assert.notEqual(accent, 'rgba(0, 0, 0, 0)')
    const button = name => page.getByRole('button',{name,exact:true})
    const metrics = (name) => page.locator('[data-implicit-target='+name+']').evaluate(el=>{
      const viewport=el.closest('.implicit-motion-preview').querySelector('.win-scroll-viewer-viewport')
      const shape=el.getBoundingClientRect(), clip=viewport.getBoundingClientRect()
      return {left:shape.left, top:shape.top, width:shape.width,height:shape.height,maxScroll:viewport.scrollWidth-viewport.clientWidth,
        fits:shape.right<=clip.right+1 && shape.left>=clip.left-1 && shape.bottom<=clip.bottom+1 && shape.top>=clip.top-1}
    })
    async function expose(name) {
      await page.locator('[data-implicit-target='+name+']').evaluate(el=>{
        const viewport=el.closest('.implicit-motion-preview').querySelector('.win-scroll-viewer-viewport')
        const shape=el.getBoundingClientRect(), clip=viewport.getBoundingClientRect()
        if(shape.right>clip.right) viewport.scrollLeft += shape.right-clip.right+3
      })
      assert((await metrics(name)).fits, name+' must fit inside the accessible preview')
    }
    await button('Set Translation to (200, 200, 200)').click()
    assert.equal((await metrics('translation')).height,50)
    if(width>=660) assert((await metrics('translation')).fits,'full translation is visible without horizontal scrolling')
    else assert((await metrics('translation')).maxScroll > 0, 'compact viewport permits horizontal scrolling')
    await expose('translation')
    const scaleInput=page.locator('.implicit-transition-example').nth(2).locator('input').filter({visible:true}).last()
    await scaleInput.fill('5')
    await scaleInput.press('Enter')
    await button('Set custom scale').click()
    assert.equal((await metrics('scale')).height,250)
    await expose('scale')
    const swatch = page.locator('.implicit-brush')
    assert.equal(await swatch.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(0, 0, 255)')
    await button('Change Background Color').click()
    assert.equal(await swatch.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 255, 0)')
    const themeGrid = page.locator('.implicit-theme')
    const previous = await themeGrid.evaluate(e=>getComputedStyle(e).backgroundColor)
    await button('Change Theme').click()
    assert.notEqual(await themeGrid.evaluate(e=>getComputedStyle(e).backgroundColor),previous)
    await themeGrid.getByRole('button',{name:'Action',exact:true}).waitFor()
    await themeGrid.getByRole('checkbox',{name:'Option',exact:true}).waitFor()
    await page.close()
    console.log(width,colorScheme,': gradient pixels; visible 200-DIP translation and 5× scale; both swatch colors and theme controls passed')
  }
} finally { await browser.close(); await new Promise(resolve=>server.httpServer.close(resolve)) }
