import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base=process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try {
 const page=await browser.newPage({viewport:{width:1500,height:970},locale:'en-US'})
 await page.goto(base+'#/colors')
 const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
 if(await welcome.isVisible()) await welcome.click()
 const tabs=page.locator('.color-selector .win-selector-bar-item')
 await tabs.first().waitFor()
 let count=0
 for(let i=0;i<6;i++){
  await tabs.nth(i).click()
  const buttons=page.locator('.color-tile-copy')
  await buttons.first().waitFor()
  const metrics=await buttons.evaluateAll(nodes=>nodes.map(b=>{
   const box=b.getBoundingClientRect(), tile=b.parentElement.getBoundingClientRect(), icon=b.querySelector('.win-copy-feedback-icon').getBoundingClientRect()
   return [box.width,box.height,Math.round(tile.right-box.right),Math.round(box.top-tile.top),icon.width,icon.height,Math.round(icon.left-box.left),Math.round(icon.top-box.top)]
  }))
  for(const row of metrics)assert.deepEqual(row,[30,30,12,12,16,16,7,7])
  count+=metrics.length
  if(i===0){
   await buttons.first().hover()
   await page.getByRole('tooltip',{name:'Copy brush name'}).waitFor()
  }
 }
 await tabs.getByText('Signal',{exact:true}).click()
 const bar=page.locator('.color-section-content .win-infobar')
 await bar.waitFor()
 for(const width of [1500,700]){
  await page.setViewportSize({width,height:970})
  const [full,presenter]=await bar.evaluate(el=>[el.offsetWidth,el.parentElement.clientWidth])
  assert.ok(full>0)
  assert.equal(full,presenter)
 }
 console.log(count,'copy buttons: placement, size, tooltip; Signal InfoBar stretches')
} finally { await browser.close() }

