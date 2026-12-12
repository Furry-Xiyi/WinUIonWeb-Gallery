
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server=await preview({preview:{host:'127.0.0.1', port:0}})
const browser=await chromium.launch({channel:'msedge',headless:true})
const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/'
try {
 for(const lang of ['en-US','zh-CN']){
 const page=await browser.newPage({locale:lang,viewport:{width:1400,height:950},reducedMotion:'reduce'})
 page.setDefaultTimeout(6500)
 for(const [route,name,count] of [['geometry',lang==='zh-CN'?'显示圆角':'Show Geometry',3],['typography',lang==='zh-CN'?'显示排版说明':'Show typography',5]]) {
  await page.goto(url+'#/'+route,{waitUntil:'domcontentloaded',timeout:20000})
  const notice=page.locator('.content-dialog-close[data-template-part="CloseButton"]').first()
  if(await notice.isVisible())await notice.click()
  const buttons=page.getByRole('button',{name:new RegExp('^'+name,'i')})
  await buttons.first().waitFor()
  assert.equal(await buttons.count(),count)
  for(let i=0;i<count;i++){
   const button=buttons.nth(i)
   await button.click()
   const tip=page.locator('.teaching-tip-root.teaching-tip-container:not([aria-hidden=true])')
   await tip.waitFor({state:'visible'})
   const data=await tip.evaluate((tip, index)=>{
     const btn=[...document.querySelectorAll('.win-canvas button[aria-label]')].filter(x=>/^(Show Geometry|Show typography|显示圆角|显示排版说明)/i.test(x.getAttribute('aria-label')??''))[index]
     const r=btn.getBoundingClientRect(), q=tip.getBoundingClientRect()
     const tail = tip.querySelector('.teaching-tip-tail-material, .teaching-tip-tail-polygon')
     const tr=tail?.getBoundingClientRect()
     const dx=Math.max(r.left-q.right,q.left-r.right,0)
     const dy=Math.max(r.top-q.bottom,q.top-r.bottom,0)
     const material=tip.querySelector('.teaching-tip-material'); return {dx,dy,hasTail:!!tail, blur:getComputedStyle(material).backdropFilter, acrylicCount:tip.querySelectorAll('.win-acrylic-visual').length, tip:[q.x,q.y,q.width,q.height],button:[r.x,r.y],tail:tr?[tr.x,tr.y]:null}
   },i)
   console.log(lang,route,i,JSON.stringify(data))
   assert.equal(data.tip[2],route==='geometry'?208:184)
   assert(data.blur!=='none' && data.acrylicCount===1,'hotspot must use the continuous in-app acrylic')
   assert(data.hasTail && Math.hypot(data.dx,data.dy)<34,'tip is not adjacent to the clicked button')
   await button.focus()
   await page.keyboard.press('Escape')
   if(await tip.isVisible()){const close=tip.getByRole('button',{name:lang==='zh-CN'?'关闭':'Close'});if(await close.count())await close.first().click()}
   await tip.waitFor({state:'hidden'})
  }
 }
 await page.close()
 }
 console.log('All 16 anchored TeachingTip cases passed.')
} finally { await browser.close();await new Promise(r=>server.httpServer.close(r)) }

