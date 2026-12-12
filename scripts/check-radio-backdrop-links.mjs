import assert from 'node:assert/strict'
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base=process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser=await chromium.launch({channel:process.env.INPUT_BROWSER_CHANNEL ?? 'msedge',headless:true})
try {
 const page=await browser.newPage({viewport:{width:1440,height:950},locale:'en-US'})
 await page.goto(base+'#/radiobutton')
 const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
 if(await welcome.isVisible()) await welcome.click()
 const radio=page.locator('.example-display .win-radio-button').first()
 await radio.waitFor()
 const sizes=await radio.evaluate(el=>{
  const r=el.getBoundingClientRect(), g=el.querySelector('.win-radio-glyph').getBoundingClientRect(), t=el.querySelector('.win-radio-content')
  return [r.width,r.height,g.width,g.height,g.top-r.top,t.getBoundingClientRect().left-r.left,getComputedStyle(t).fontSize]
 })
 assert.deepEqual(sizes,[120,32,20,20,6,28,'14px'])
 await radio.click({position:{x:10,y:14}})
 assert.equal(await radio.locator('input').isChecked(),true)
 await page.evaluate(()=>location.hash='/colors')
 const selector=page.locator('.color-selector')
 await selector.getByText('Background',{exact:true}).click()
 const links=page.locator('.color-section-content .win-text-hyperlink')
 await links.first().waitFor()
 assert.equal(await links.count(),4)
 assert.deepEqual(await links.evaluateAll(items=>items.map(a=>a.getAttribute('href'))),['#/systembackdrops','#/systembackdropelement','#/systembackdrops','#/systembackdropelement'])
 await links.first().click()
 await page.waitForURL('**/#/systembackdrops')
 console.log('RadioButton dimensions and rich inline backdrop links passed')
} finally { await browser.close() }

