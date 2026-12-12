import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base = process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser = await chromium.launch({ channel: process.env.INPUT_BROWSER_CHANNEL ?? 'msedge', headless: true })
try {
 const page = await browser.newPage({ viewport: { width: 1500, height: 960 }, locale: 'en-US' })
 const errors = []
 page.on('pageerror', error => errors.push(error.message))
 await page.goto(base+'#/infobar')
 const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
 if (await welcome.isVisible()) await welcome.click()
 const bar=page.locator('.win-infobar').first()
 const close=bar.locator('button.win-infobar-close-button')
 await close.waitFor()
 const read=()=>bar.evaluate(el=>{
   const glyph=el.querySelector('.win-infobar-standard-icon'), background=el.querySelector('.win-infobar-icon-background'), button=el.querySelector('.win-infobar-close-button')
   const box=button.getBoundingClientRect(), icon=button.querySelector('.win-viewbox').getBoundingClientRect()
   const getVar=(node,key)=>getComputedStyle(node).getPropertyValue(key).trim()
   return { glyph:glyph.textContent.trim().codePointAt(0), color:getComputedStyle(glyph).color, accent:getVar(glyph,'--SystemFillColorAttentionBrush'), inverse:getVar(background,'--InfoBarInformationalSeverityIconForeground'), background:getComputedStyle(el.querySelector('.win-infobar-content-root')).backgroundColor, button:[box.width,box.height], icon:[icon.width,icon.height,icon.x-box.x,icon.y-box.y], margin:getComputedStyle(button).margin, hover:getVar(button,'--ButtonBackgroundPointerOver'), appbar:getVar(button,'--AppBarButtonBackgroundPointerOver') }
 })
 const normal=await read()
 console.log(normal)
 assert.equal(normal.glyph,0xF167); assert.deepEqual(normal.button,[38,38]); assert.deepEqual(normal.icon,[16,16,11,11]); assert.equal(normal.margin,'5px')
 assert.equal(normal.hover,normal.appbar)
 assert.equal(await bar.locator('.win-infobar-standard-icon').evaluate(g=>{
    const s=getComputedStyle(g), p=document.createElement('span'); p.style.color=s.getPropertyValue('--InfoBarInformationalSeverityIconBackground'); g.append(p); const ok=getComputedStyle(p).color===s.color; p.remove(); return ok
 }),true)
 const combo=page.locator('.infobar-example').first().getByRole('combobox')
 for(const [name,code,badge] of [['Success',0xEC61,'Success'],['Warning',0xF736,'Caution'],['Error',0xEB90,'Critical']]){
   await combo.click()
   await page.getByRole('option',{name,exact:true}).click()
   await bar.locator('.win-infobar-standard-icon').filter({hasText:String.fromCodePoint(code)}).waitFor()
   const info=await read(); assert.notEqual(info.background,normal.background)
   assert.equal(await bar.locator('.win-infobar-standard-icon').evaluate((g,badge)=>{
     const s=getComputedStyle(g), p=document.createElement('span'); p.style.color=s.getPropertyValue('--SystemFillColor'+badge+'Brush'); g.append(p); const ok=getComputedStyle(p).color===s.color; p.remove(); return ok
   },badge),true)
   console.log(name,info.glyph,info.color,info.background)
 }
 const example2=page.locator('.infobar-example').nth(1)
 const actions=example2.getByRole('combobox').nth(1)
 for(const option of ['Button','Hyperlink']){
   await actions.click()
   await page.getByRole('option',{name:option,exact:true}).click()
   const action=example2.locator('.win-infobar-action').locator(option==='Button'?'button':'a,button').first()
   await action.waitFor()
   for(const width of [1500,700]){
     await page.setViewportSize({width,height:960})
     await action.scrollIntoViewIfNeeded()
     await page.waitForFunction(el=>{
       const r=el.getBoundingClientRect()
       const hit=document.elementFromPoint(r.left+2,r.top+r.height/2)
       return hit===el || el.contains(hit)
     },await action.elementHandle())
     assert.equal(await action.evaluate(el=>getComputedStyle(el.closest('.win-infobar-action')).overflowX),'visible')
     if(option==='Hyperlink'){
       const dimensions=await action.evaluate(el=>{
         const text=el.querySelector('.win-hyperlink-default-text') ?? el.querySelector('.win-hyperlink-content-presenter').firstElementChild
         return [text.clientWidth,text.scrollWidth,el.clientWidth,el.parentElement.clientWidth]
       })
       console.log('Hyperlink width',width,dimensions)
       assert.equal(dimensions[0],dimensions[1])
     }
   }
   await page.setViewportSize({width:1500,height:960})
 }
 await close.click()
 await bar.waitFor({state:'hidden'})
 await page.evaluate(()=>location.hash='/pipspager')
 const pager=page.locator('.win-pips-pager').nth(1)
 const prev=pager.locator('button.previous-page-button'), next=pager.locator('button.next-page-button')
 await next.waitFor()
 for(const arrow of [prev,next]){
   const result=await arrow.evaluate(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return [el.classList.contains('SubtleButtonStyle'),r.width,r.height,s.getPropertyValue('--ButtonBackgroundPointerOver').trim()===s.getPropertyValue('--SubtleButtonBackgroundPointerOver').trim()]})
   assert.deepEqual(result,[true,24,24,true])
 }
 assert.equal(await next.locator('.win-acrylic-layer').count(),0)
 await next.click()
 assert.equal(await pager.locator('.pip-button[aria-pressed=true]').getAttribute('data-page-index'),'1')
 await prev.click()
 assert.equal(await pager.locator('.pip-button[aria-pressed=true]').getAttribute('data-page-index'),'0')
 assert.deepEqual(errors,[])
 console.log('InfoBar and PipsPager passed')
} finally { await browser.close() }

