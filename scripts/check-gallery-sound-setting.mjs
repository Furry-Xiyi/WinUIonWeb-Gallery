
import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/'
const browser=await chromium.launch({channel:'msedge'})
try{
  for(const [locale,width] of [['en-US',1440],['zh-CN',740]]){
    const zh=locale==='zh-CN'
    const page=await browser.newPage({locale,viewport:{width,height:900},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      window.__gallerySounds=0
      const play=AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start=function(...args){
        const result=play.apply(this,args)
        window.__gallerySounds++
        return result
      }
    })
    await page.goto(url+'settings',{waitUntil:'domcontentloaded'})
    const intro=page.locator('.content-dialog-close[data-template-part=CloseButton]')
    await intro.click()
    const sound=page.getByRole('switch',{name:zh?'\u58f0\u97f3':'Sound',exact:true})
    await sound.waitFor()
    assert.equal(await sound.getAttribute('aria-checked'),'false')
    await sound.click()
    await page.waitForFunction(()=>localStorage.getItem('winui-ui-sounds')==='true')
    await page.reload({waitUntil:'domcontentloaded'})
    await intro.click()
    await sound.waitFor()
    assert.equal(await sound.getAttribute('aria-checked'),'true')
    if(width>=1000){
      await page.locator('.win-nav-item:visible').filter({has:page.locator('.label').getByText('Home',{exact:true})}).first().click()
      await page.waitForFunction(()=>window.__gallerySounds===1)
    }
    await page.goto(url+'sound',{waitUntil:'domcontentloaded'})
    const demo=page.locator('.sound-page').getByRole('switch')
    await demo.waitFor()
    assert.equal(await demo.getAttribute('aria-checked'),'true')
    await demo.click()
    await page.waitForFunction(()=>localStorage.getItem('winui-ui-sounds')==='false')
    await page.goto(url+'settings',{waitUntil:'domcontentloaded'})
    await sound.waitFor()
    assert.equal(await sound.getAttribute('aria-checked'),'false')
    assert.deepEqual(errors,[])
    await page.close()
    console.log(locale+': Settings sound persists, affects Gallery navigation, and stays synced with demo')
  }
}finally{await browser.close(); server.httpServer.close()}

