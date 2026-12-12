import assert from 'node:assert/strict'
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base=process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try {
 const page=await browser.newPage({viewport:{width:1440,height:900},locale:'en-US',hasTouch:true})
 const errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto(base+'#/semanticzoom')
 const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
 if(await welcome.isVisible())await welcome.click()
 const zoom=page.locator('.win-semantic-zoom')
 await zoom.waitFor()
 const getState=()=>zoom.evaluate(root=>{
   const wrapper=root.querySelector('.semantic-zoom-manipulated'), s=getComputedStyle(wrapper)
   const matrix=new DOMMatrixReadOnly(s.transform)
   const result={active:root.classList.contains('zoomed-in')?'in':'out',shared:matrix.a, state:root.classList.contains('is-changing-view'),animations:root.getAnimations({subtree:true}).filter(a=>a.effect.target===wrapper || a.effect.target?.classList.contains('semantic-zoom-presenter')).map(a=>[a.effect.target.className,a.effect.getTiming().duration,a.effect.getTiming().easing])}
   return result
 })
 const key=async input=>{await zoom.evaluate((el,key)=>el.dispatchEvent(new KeyboardEvent('keydown',{key,ctrlKey:true,bubbles:true,cancelable:true})),input)}
 const changing=zoom.locator('xpath=self::*[contains(@class,"is-changing-view")]')
 assert.equal((await getState()).shared,2)
 await key('-');await changing.waitFor({state:'attached'})
 const motion=await getState()
 assert.equal(motion.active,'out')
 assert.equal(motion.animations.filter(([name])=>name==='semantic-zoom-manipulated').length,0)
 const expected=[[150,'cubic-bezier(0, 0, 0, 1)'],[350,'cubic-bezier(0, 0, 0, 1)']]
 assert.deepEqual(motion.animations.filter(([name])=>name.includes('semantic-zoom-presenter')).map(a=>a.slice(1)).sort((a,b)=>a[0]-b[0]),expected)
 await changing.waitFor({state:'detached'})
 assert.equal((await getState()).shared,1)
 const group=zoom.locator('.zoomed-out-presenter .win-list-item').filter({hasText:/Basic Input/i}).first()
 await group.click()
 await changing.waitFor({state:'detached'})
 assert.equal((await getState()).active,'in')
 assert.equal((await getState()).shared,2)

 // Opt into the same ScrollViewer.ZoomMode attached property a host app can
 // set. The official Gallery sample leaves this property at its default.
 await zoom.evaluate(el=>{
   const instance=el.__vueParentComponent
   if(!instance?.props) throw Error('Touch fixture requires the Vite development build')
   instance.props['ScrollViewer.ZoomMode']='Enabled'
 })
 await page.waitForFunction(()=>document.querySelector('.win-semantic-zoom').style.touchAction==='none')
 await zoom.scrollIntoViewIfNeeded()
 const cdp=await page.context().newCDPSession(page)
 const box=await zoom.boundingBox(), x=Math.round(box.x+box.width/2), y=Math.round(box.y+150)
 const points=(distance,shift=0)=>[{x:x-distance/2+shift,y,id:1},{x:x+distance/2+shift,y,id:2}]
 const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
 await touch('touchStart',points(240))
 await touch('touchMove',points(228,12))
 await page.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.querySelector('.semantic-zoom-manipulated')).transform).a<1.95)
 assert.equal((await getState()).active,'in')
 await touch('touchEnd',[])
 await page.waitForFunction(()=>document.querySelector('.semantic-zoom-manipulated').getAnimations().length===1)
 await page.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.querySelector('.semantic-zoom-manipulated')).transform).a===2)
 await touch('touchStart',points(240))
 await touch('touchMove',points(196,12))
 await page.waitForFunction(()=>document.querySelector('.win-semantic-zoom').classList.contains('zoomed-out'))
 await touch('touchMove',points(234))
 await page.waitForFunction(()=>document.querySelector('.win-semantic-zoom').classList.contains('zoomed-in'))
 await touch('touchEnd',[])
 await changing.waitFor({state:'detached'})
 assert.equal((await getState()).shared,2)
 await page.emulateMedia({reducedMotion:'reduce'})
 await key('-');await changing.waitFor({state:'detached'})
 assert.equal((await getState()).active,'out')
 assert.deepEqual((await getState()).animations,[])
 assert.deepEqual(errors,[])
 await page.emulateMedia({reducedMotion:'no-preference'})
 await page.evaluate(()=>location.hash='/calendardatepicker')
 await page.locator('.picker-hit-target').first().click()
 const header=page.locator('.calendar-picker-flyout .calendar-header-button')
 await header.click()
 const calendarTiming=await page.locator('.calendar-picker-flyout .win-calendar-view').evaluate(el=>el.getAnimations({subtree:true})
  .filter(a=>a.effect.target?.classList.contains('calendar-view-panel'))
  .map(a=>[a.effect.getTiming().duration,a.effect.getTiming().easing,a.effect.getTiming().delay]).sort((a,b)=>a[0]-b[0]))
 assert.deepEqual(calendarTiming,[[150,expected[0][1],0],[350,expected[1][1],150]])
 console.log('Shared CalendarView transition, keyboard, group return, pinch snap/reversal and reduced motion passed in Edge')
} finally {await browser.close()}

