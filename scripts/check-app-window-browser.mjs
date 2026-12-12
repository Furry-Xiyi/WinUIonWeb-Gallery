
import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const v=await preview({preview:{host:'127.0.0.1',port:0}})
let b
try{
 b=await chromium.launch({channel:'msedge',headless:true})
 const base='http://127.0.0.1:'+v.httpServer.address().port+'/WinUIonWeb/#/'
 for(const locale of ['zh-CN','en-US']){
  const page=await b.newPage({locale,viewport:{width:1400,height:925}})
  const errors=[]; page.on('pageerror',e=>errors.push(e.message))
  for(const route of ['appwindow','appnotification','badgenotificationmanager','jumplist']){
   await page.goto(base+route); console.log(locale,route)
   const modal=page.locator('.content-dialog-close[data-template-part=CloseButton]')
   if(await modal.isVisible())await modal.click({timeout:1500}).catch(()=>{})
   await page.getByText(locale==='zh-CN'?/API 网页版无法实现/:/API cannot be implemented in the web version/).first().waitFor({timeout:10000})
   if(route==='appwindow'){
    const buttons=page.locator('[data-app-window-mode]')
    assert.equal(await buttons.count(),7)
    assert.equal(await buttons.locator('xpath=self::*[@disabled]').count(),7)
   }
  }
  assert.deepEqual(errors,[])
  console.log(locale+': AppWindow, notifications, badges, Jump List web limitations verified')
  await page.close()
 }
}finally{await b?.close();await new Promise(r=>v.httpServer.close(r))}

