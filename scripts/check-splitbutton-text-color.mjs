import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base=process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},locale:'en-US'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+'#/splitbutton')
 const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
 if(await welcome.isVisible()) await welcome.click()
 const editor=page.locator('.win-reb-editor').first()
 await editor.waitFor()
 assert.equal(await editor.evaluate(el=>getComputedStyle(el).color),'rgb(0, 128, 0)')
 await editor.fill('Alpha beta gamma')
 async function select(word){
   await editor.evaluate((el,word)=>{
     el.focus()
     const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT)
     let text
     while((text=walker.nextNode()) && !text.textContent.includes(word)){}
     const index=text.textContent.indexOf(word)
     const range=document.createRange();range.setStart(text,index);range.setEnd(text,index+word.length)
     const selection=getSelection();selection.removeAllRanges();selection.addRange(range)
   },word)
 }
 const palette=page.locator('.flyout-presenter:visible')
 const selected=()=>page.evaluate(()=>getSelection().toString())
 const colored=()=>editor.locator('font[color="#ff0000"],span[style*="color: rgb(255, 0, 0)"]').allTextContents()
 await select('beta')
 await page.locator('.win-split-secondary-button').first().click()
 await palette.getByLabel('Red',{exact:true}).click()
 await palette.waitFor({state:'hidden'})
 assert.equal(await selected(),'beta')
 assert.deepEqual(await colored(),['beta'])
 assert.equal(await editor.textContent(),'Alpha beta gamma')
 await select('gamma')
 await page.locator('.win-split-main-button').first().click()
 assert.equal(await selected(),'gamma')
 assert.deepEqual(await colored(),['beta','gamma'])
 const headerIcon=page.locator('.win-page-header-api-button .win-font-icon')
 await headerIcon.waitFor()
 assert.equal(await headerIcon.evaluate(el=>{
   const probe=document.createElement('i');probe.style.color='var(--AccentTextFillColorPrimaryBrush)';el.parentElement.append(probe)
   const matches=getComputedStyle(el).color===getComputedStyle(probe).color;probe.remove();return matches
 }),true)
 assert.deepEqual(errors,[])
 console.log('SplitButton swatch and primary action preserved selection; page API icon uses accent brush.')
}finally{await browser.close()}

