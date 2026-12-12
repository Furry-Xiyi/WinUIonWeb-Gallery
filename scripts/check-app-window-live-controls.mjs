
import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
let b
try{
 b=await chromium.launch({channel:'msedge',headless:true})
 const p=await b.newPage({locale:'en-US',viewport:{width:1400,height:1000}})
 await p.addInitScript(()=>{
  window.checks=[]
  window.winUIOnWebDesktop={Platform:'win32',GetCapabilities:async()=>({}),
   ShowAppWindow:async options=>{window.checks.push(['show',options]);return true},
   UpdateAppWindows:async options=>{window.checks.push(['update',options]);return true}}
 })
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/appwindow')
 const welcome=p.locator('.content-dialog-close[data-template-part=CloseButton]')
 if(await welcome.isVisible())await welcome.click({timeout:1500}).catch(()=>{})
 const page=p.locator('.app-window-page')
 await page.locator('[data-app-window-mode=custom]').click()
 await p.waitForFunction(()=>window.checks.some(([op,v])=>op==='show'&&v.Mode==='custom'))
 await page.locator('input').first().fill('Live UI title')
 await p.waitForFunction(()=>window.checks.some(([op,v])=>op==='update'&&v.Mode==='custom'&&v.Title==='Live UI title'))
 await page.getByRole('switch',{name:'Always on top'}).click()
 await p.waitForFunction(()=>window.checks.some(([op,v])=>op==='update'&&v.Mode==='overlapped'&&v.AlwaysOnTop===true))
 assert.ok(await p.evaluate(()=>window.checks.some(([op,v])=>op==='update'&&v.Mode==='custom')))
 console.log('AppWindow controls dispatch in-place updates after opening the sample.')
}finally{await b?.close();await new Promise(r=>server.httpServer.close(r))}

