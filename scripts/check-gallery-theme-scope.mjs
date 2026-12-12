import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base = process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser = await chromium.launch({ channel: process.env.INPUT_BROWSER_CHANNEL ?? 'msedge', headless: true })
try {
 const page=await browser.newPage({ viewport:{width:1440,height:950}, locale:'en-US', colorScheme:'light' })
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+'#/colors')
 const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
 if(await welcome.isVisible())await welcome.click()
 const themeButton=()=>page.locator('.page-view.active').getByRole('button',{name:/theme/i}).filter({visible:true}).first()
 const snapshot=(selector)=>page.locator(selector).first().evaluate(el=>{
   const s=getComputedStyle(el), token=el.querySelector('[data-syntax]')
   return [s.color,s.backgroundColor,s.getPropertyValue('--TextFillColorPrimaryBrush').trim(),token?getComputedStyle(token).color:null]
 })
 const intro=await snapshot('.color-xaml-grid > .win-text-block')
 const upperCode=await snapshot('.color-example')
 const card='.color-section-content .win-grid'
 const cardBefore=await snapshot(card)
 const sample='.color-section-content .win-grid .win-text-block'
 const sampleBefore=await snapshot(sample)
 await themeButton().click()
 await page.locator('.color-section-scroll .example-theme-wrapper[data-theme=dark]').waitFor()
 assert.deepEqual(await snapshot('.color-xaml-grid > .win-text-block'),intro)
 assert.deepEqual(await snapshot('.color-example'),upperCode)
 assert.notEqual((await snapshot(card))[1],cardBefore[1])
 assert.notEqual((await snapshot(sample))[0],sampleBefore[0])
 for(const route of ['button','infobar','slider']){
   await page.evaluate(route=>location.hash='/'+route,route)
   const expander=page.locator('.page-view.active .code-expander').first()
   await expander.waitFor()
   await expander.locator('.win-expander-header[aria-expanded]').first().click()
   const code=expander.locator('.win-sample-code')
   await code.waitFor()
   const before=await snapshot('.page-view.active .code-expander')
   const syntax=await snapshot('.page-view.active .code-expander .win-sample-code')
   const preview=await snapshot('.page-view.active .example-container')
   await themeButton().click()
   await page.locator('.page-view.active .control-example-theme[data-theme=dark]').first().waitFor()
   assert.notEqual((await snapshot('.page-view.active .example-container'))[1],preview[1],route)
   assert.deepEqual(await snapshot('.page-view.active .code-expander'),before,route)
   assert.deepEqual(await snapshot('.page-view.active .code-expander .win-sample-code'),syntax,route)
   assert.equal(await code.isVisible(),true)
 }
 assert.deepEqual(errors,[])
 console.log('Color page and shared source code theme isolation passed')
} finally { await browser.close() }

