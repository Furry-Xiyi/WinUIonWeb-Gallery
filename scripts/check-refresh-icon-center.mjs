
import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
let browser
try{
 browser=await chromium.launch({headless:true,channel:'msedge'})
 for(const width of [1420,500]){
  const context=await browser.newContext({viewport:{width,height:920},hasTouch:true,locale:width>1000?'en-US':'zh-CN'})
  const page=await context.newPage()
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/pulltorefresh')
  const welcome=page.locator('.content-dialog-close[data-template-part=CloseButton]')
  if(await welcome.isVisible())await welcome.click({timeout:1800}).catch(()=>{})
  const root=page.locator('.win-refresh-container').first()
  await root.scrollIntoViewIfNeeded()
  const box=await root.boundingBox()
  const x=Math.round(box.x+box.width/2), y=Math.round(Math.max(120,box.y+35))
  const cdp=await context.newCDPSession(page)
  const touch=(type,dy=0)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+dy,id:1}]})
  await touch('touchStart')
  for(const dy of [12,24,38,50,64,80]) await touch('touchMove',dy)
  const data=await root.evaluate(el=>{
   const r=el.querySelector('.win-refresh-visualizer'), glyph=r.querySelector('.win-icon-text-block')??r.querySelector('.win-icon-element');
   const [a,b,c]=[el,r,glyph].map(x=>x.getBoundingClientRect())
   return {axis:(c.left+c.right-a.left-a.right)/2,container:b.width,glyph:c.width,transform:getComputedStyle(r.parentElement).transform}
  })
  assert.ok(Math.abs(data.axis)<0.75,JSON.stringify(data))
  assert.notEqual(data.transform,'none')
  await touch('touchEnd')
  console.log('Pull-to-refresh drag centered:',width,data)
  await context.close()
 }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r))}

