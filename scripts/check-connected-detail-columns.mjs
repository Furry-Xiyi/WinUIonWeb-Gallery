
import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/connectedanimation'
const browser=await chromium.launch({channel:'msedge'})
try {
 const page=await browser.newPage({locale:'zh-CN',viewport:{width:1440,height:900},reducedMotion:'reduce'})
 await page.goto(url,{waitUntil:'domcontentloaded'})
 const intro=page.locator('.content-dialog-close[data-template-part=CloseButton]')
 if(await intro.isVisible())await intro.click()
 for(const width of [1440,1080,780,560,360]){
  await page.setViewportSize({width,height:900})
  for(const kind of ['List','Repeater']){
   const sample=page.locator('.connected-'+kind)
   const thumbnail=sample.locator('.connected-source-visual').nth(1)
   await thumbnail.click()
   const hero=sample.locator('.connected-detail-hero')
   await hero.locator('.connected-detail-image img').waitFor()
   await page.waitForFunction(()=>{
     const hero=document.querySelector('.connected-detail-hero')
     const cell=hero?.querySelector('.connected-detail-media')?.getBoundingClientRect()
     const photo=hero?.querySelector('.connected-detail-image')?.getBoundingClientRect()
     const text=hero?.querySelector('.connected-detail-words')?.getBoundingClientRect()
     return cell && photo && text && photo.width>0 && photo.right <= cell.right+1 && photo.right<=text.left+1
   })
   assert.equal(await sample.locator('.connected-detail-words').isVisible(),true)
   await sample.getByRole('button',{name:'\u8fd4\u56de',exact:true}).click()
  }
  console.log(width+'px: List and ItemsRepeater item 2 photo/text columns do not overlap')
 }
}finally{await browser.close(); server.httpServer.close()}

