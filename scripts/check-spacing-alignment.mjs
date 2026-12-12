
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({preview:{host:'127.0.0.1',port:0}})
const browser = await chromium.launch({channel:'msedge',headless:true})
const URL='http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/spacing'
try {
  for(const [locale,colorScheme,width] of [['zh-CN','dark',1397],['en-US','light',450]]) {
    const page=await browser.newPage({locale,colorScheme,viewport:{width,height:888},reducedMotion:'reduce'})
    await page.goto(URL,{waitUntil:'domcontentloaded',timeout:20000})
    const notice=page.locator('.content-dialog-close[data-template-part="CloseButton"]').first()
    if(await notice.isVisible()) await notice.click()
    await page.locator('.design-tile-grid .win-text-block').filter({hasText:'48epx'}).waitFor()
    const expected=[4,8,12,16,24,36,48]
    const measured=await page.locator('.design-tile-grid').evaluate((table,widths)=>widths.map(w=>{
      const label=[...table.querySelectorAll('.win-text-block')].find(x=>x.textContent.trim()===w+'epx')
      const row=label?.parentElement, swatch=row?.querySelector(':scope > .win-border')
      const R=row.getBoundingClientRect(), S=swatch.getBoundingClientRect(), T=label.getBoundingClientRect()
      return {w:S.width,h:S.height, rowDelta:S.y+S.height/2-R.y-R.height/2,
        textDelta:S.y+S.height/2-T.y-T.height/2, left:S.left-R.left}
    }),expected)
    console.log(locale,colorScheme,width,measured)
    assert.equal(measured.length,7)
    for(let i=0;i<7;i++){
      const m=measured[i]
      assert(Math.abs(m.w-expected[i])<.5 && Math.abs(m.h-20)<.5)
      assert(Math.abs(m.rowDelta)<.7 && Math.abs(m.textDelta)<.7)
      assert(Math.abs(m.left-86)<.7)
    }
    await page.close()
  }
} finally { await browser.close(); await new Promise(done=>server.httpServer.close(done)) }

