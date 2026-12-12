import assert from 'node:assert/strict'
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base=process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try {
 const page=await browser.newPage({viewport:{width:1250,height:650},hasTouch:true,locale:'en-US'})
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto(base+'#/colorpicker')
 const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
 if(await welcome.isVisible())await welcome.click()
 const spectrum=page.locator('.cp-spectrum').first()
 const thumb=page.locator('.cp-spectrum-thumb').first()
 const cdp=await page.context().newCDPSession(page)
 const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x===undefined?[]:[{x,y,id:1}]})
 const zoom=()=>page.locator('.gallery-page-scroll .win-scroll-viewer-viewport').first().evaluate(el=>el.scrollTop)
 async function drag(shape){
  await spectrum.scrollIntoViewIfNeeded()
  await spectrum.evaluate(el=>{
   window.touchLog=[]
   for(const n of ['pointerdown','pointermove','pointerup','pointercancel','gotpointercapture','lostpointercapture']){
    el.addEventListener(n,e=>window.touchLog.push([n,e.pointerType]),{once:true})
   }
  })
  const box=await spectrum.boundingBox()
  const before=await zoom(), start=await thumb.getAttribute('style')
  const positions=[]
  await send('touchStart',box.x+180,box.y+198)
  for(let i=0;i<12;i++){
   await send('touchMove',box.x+169-i*6,box.y+185-i*9)
   await page.waitForTimeout(19)
   positions.push(await thumb.getAttribute('style'))
  }
  await send('touchEnd')
  assert.ok(new Set(positions).size>=10,shape)
  assert.notEqual(positions.at(-1),start,shape)
  assert.equal(await zoom(),before,shape+' must not scroll the surrounding page')
  const events=await page.evaluate(()=>window.touchLog)
  assert.equal(events.some(([name])=>name==='pointercancel'),false,shape)
  for(const name of ['pointerdown','pointermove','pointerup','lostpointercapture']) assert.ok(events.some(e=>e[0]===name&&e[1]==='touch'),shape+name)
  return box
 }
 await drag('Box')
 await page.locator('.example-options .win-radio-button').filter({hasText:'Ring'}).first().click()
 await page.locator('.cp-spectrum-area.cp-ring').first().waitFor()
 const box=await drag('Ring')
 const before=await thumb.getAttribute('style')
 await page.mouse.click(box.x+210,box.y+111)
 assert.notEqual(await thumb.getAttribute('style'),before)
 assert.deepEqual(errors,[])
 console.log('ColorPicker touch Box/Ring: continuous drag, no page scroll, capture release; mouse works')
} finally { await browser.close() }

