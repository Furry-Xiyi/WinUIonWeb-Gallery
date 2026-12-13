import assert from 'node:assert/strict'
import { preview } from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright')
const server=await preview({build:{outDir:process.env.GALLERY_FOCUS_DIST??'dist'},preview:{host:'127.0.0.1',port:0}})
const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/'
const browser=await chromium.launch({channel:'msedge'})
try {
 const p=await browser.newPage({viewport:{width:1440,height:950}})
 const outer='.page-view.active :is(.gallery-page-scroll, .gallery-home-scroll, .settings-page-scroll, .color-section-scroll) > .win-scroll-viewer-viewport'
 for (const route of ['','button','geometry','colors','settings','scrollviewer']) {
   await p.goto(url+route)
   if(!route) await p.locator('.content-dialog-close').first().click()
   await p.locator(outer).first().waitFor({timeout:7000}).catch(err=>{throw new Error(route+': '+err.message)})
   const pageHost=p.locator('.page-view.active').last()
   assert.equal(await pageHost.getAttribute('tabindex'),null,route+' page wrapper has no tab stop')
   assert.equal(await pageHost.evaluate(el=>getComputedStyle(el).overflow),'clip',route+' page wrapper must not be a scroll container')
   const scroller=p.locator(outer).filter({visible:true}).first()
   assert.equal(await scroller.getAttribute('tabindex'),'-1',route+' outer page is not a Tab stop')
   await scroller.focus()
   assert.equal(await p.evaluate(outer=>{ const el=document.activeElement; return !el?.matches(outer) || getComputedStyle(el).outlineStyle==='none' },outer),true,route+' no outer focus ring')
   for (const key of ['Tab','Shift+Tab']) {
     await scroller.focus()
     await p.keyboard.press(key)
     const getFocus=()=>p.evaluate(outer=>{
       const element=document.activeElement
       return {onPage:element?.matches(outer+', .page-view, .win-nav-content, .win-nav-content-inner'),tag:element?.tagName}
     },outer)
     let focused=await getFocus()
     if (focused.tag==='BODY') {
       // Edge can traverse browser chrome when the viewport is the last stop.
       await p.keyboard.press(key)
       focused=await getFocus()
     }
     assert.notEqual(focused.tag,'BODY',route+' '+key+' must reach an interactive control')
     assert.equal(focused.onPage,false,route+' '+key+' must skip layout containers')
   }
   if (route==='scrollviewer') assert.ok(await p.locator('.control-example-root .win-scroll-viewer-viewport[tabindex="0"]').count())
 }
 console.log('Home and five Gallery routes leave page scroll hosts out of tab order and keep the inner ScrollViewer focusable')
} finally {await browser.close(); await new Promise(resolve=>server.httpServer.close(resolve))}
