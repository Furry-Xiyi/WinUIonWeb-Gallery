import assert from 'node:assert/strict'
import { createServer } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await createServer({ cacheDir: 'node_modules/.vite-ink-fountain-test', optimizeDeps: { entries: ['scripts/fixtures/ink-fountain.ts'] }, server: { host:'127.0.0.1', port:0 } })
await server.listen()
const base='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/'
const browser = await chromium.launch({channel:'msedge', headless:true})
try {
  const page = await browser.newPage({locale:'zh-CN'})
  await page.route('**/ink-fountain-test', route => route.fulfill({contentType:'text/html', body:'<!doctype html><body><main id="ink"></main></body>'}))
  await page.goto(base+'ink-fountain-test')
  await page.evaluate(async()=>{
    const {createApp,h,nextTick,ref,WinUI,InkToolbar,InkCanvas,InkToolbarFountainPenButton}=await import('/WinUIonWeb/scripts/fixtures/ink-fountain.ts')
    const canvas=ref(null), toolbar=ref(null)
    const app = createApp({
      render: () => h('div', [
        h(InkToolbar,{InitialControls:'None', ActiveTool:'FountainPen',ref:toolbar, TargetInkCanvas:canvas.value},{default:()=>h(InkToolbarFountainPenButton)}),
        h(InkCanvas, {ref:canvas, InputDeviceTypes:'Mouse|Pen',style:{width:'240px',height:'160px'}}),
      ])
    })
    app.use(WinUI,{locale:'zh-CN'})
    if(app.component('InkToolbarFountainPenButton')!==InkToolbarFountainPenButton) throw Error('Missing global FountainPen registration')
    app.mount('#ink')
    await nextTick()
    if(toolbar.value.ActiveTool!=='FountainPen') throw Error('FountainPen was not selected')
    window.inkModel={ get canvas(){return canvas.value} }
  })
  const button=page.getByRole('button',{name:'钢笔',exact:true})
  const fill=button.locator('.ink-tool-glyph-color .win-font-icon-glyph')
  const outline=button.locator('.ink-tool-glyph-outline .win-font-icon-glyph')
  assert.equal(await fill.textContent(),String.fromCodePoint(0xf0c7))
  assert.equal(await outline.textContent(),String.fromCodePoint(0xedfb))
  await page.evaluate(()=>document.fonts.ready)
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('DOM.enable')
  await cdp.send('CSS.enable')
  const {root}=await cdp.send('DOM.getDocument')
  for(const layer of ['color','outline']){
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'.ink-tool-glyph-'+layer+' .win-font-icon-glyph'})
    const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId})
    assert.ok(fonts.some(font=>font.isCustomFont && font.glyphCount===1),'Missing bundled font glyph for '+layer+': '+JSON.stringify(fonts))
  }
  await button.click()
  await page.getByRole('button',{name:'#e61b1b',exact:true}).click()
  assert.equal(await fill.evaluate(el=>getComputedStyle(el).color),'rgb(230, 27, 27)')
  await page.keyboard.press('Escape')
  await page.getByRole('button',{name:'#e61b1b',exact:true}).waitFor({state:'hidden'})
  const rect=await page.locator('.wui-ink-canvas').boundingBox()
  assert.ok(rect)
  await page.mouse.move(rect.x+20,rect.y+25)
  await page.mouse.down()
  await page.mouse.move(rect.x+55,rect.y+55)
  await page.mouse.up()
  const drawn=await page.evaluate(()=>window.inkModel.canvas.GetStrokes()[0])
  assert.equal(drawn.tool,'FountainPen')
  assert.equal(drawn.color,'#e61b1b')
  const model=await page.evaluate(async()=>{
    const canvas=window.inkModel.canvas
    const data=JSON.stringify({format:'winuionweb-ink',version:1,strokes:[
      {tool:'FountainPen',color:'#e61b1b',width:3,points:[{x:4,y:12,pressure:.8},{x:27,y:17,pressure:.9}]}
    ]})
    await canvas.InkPresenter.StrokeContainer.LoadAsync(data)
    return JSON.parse(await canvas.InkPresenter.StrokeContainer.SaveAsync())
  })
  assert.equal(model.strokes[0].tool,'FountainPen')
  assert.equal(await page.locator('.wui-ink-canvas path').count(),1)
  console.log('FountainPen is a localized opt-in API; bundled glyphs, color and ink round-trip passed.')
} finally {await browser.close();await server.close()}
