import assert from 'node:assert/strict'
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base=process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:950},locale:'en-US'})
 await page.goto(base+'#/titlebar')
 const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
 if(await welcome.isVisible()) await welcome.click()
 const launches=page.locator('.control-example-root .example-display button').filter({hasText:/show window/i})
 assert.equal(await launches.count(),2)
 for(const index of [0,1]){
  const [popup]=await Promise.all([page.waitForEvent('popup'),launches.nth(index).click()])
  const failures=[]
  popup.on('pageerror',e=>failures.push(e.message))
  const bar=popup.locator('.win-titlebar').first()
  await bar.waitFor()
  const settle=()=>popup.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
  const state=()=>bar.evaluate(el=>{
   const title=el.querySelector('.win-titlebar-title'), search=el.querySelector('.win-asb-anchor'), caption=el.ownerDocument.querySelector('[data-titlebar-caption-button="close"]')
   const searchBox=search?.getBoundingClientRect(), barBox=el.getBoundingClientRect(), lane=el.querySelector('.sample-titlebar-search-lane')?.getBoundingClientRect()
   return {offset:Math.round(((searchBox?.left??0)+(searchBox?.right??0)-(lane?.left??0)-(lane?.right??0))*50)/100,
     vertical:Math.round(((searchBox?.top??0)+(searchBox?.bottom??0)-barBox.top-barBox.bottom)*50)/100,
     right: searchBox?.right, left: searchBox?.left,
     inLane: !!searchBox && !!lane && searchBox.left>=lane.left-1 && searchBox.right<=lane.right+1,
     compact:el.classList.contains('is-compact'),title:title?.getClientRects().length>0, search:search?.getBoundingClientRect().width??0, captionRight:caption?.getBoundingClientRect().right, rootRight:el.getBoundingClientRect().right}
  })
  const resize=async width=>{await popup.setViewportSize({width,height:650});await settle();return state()}
  let wide=await resize(1200)
  assert.deepEqual([wide.compact,wide.title],[false,true],index)
  assert.ok(Math.abs(wide.offset)<=1 && Math.abs(wide.vertical)<=1 && wide.inLane,JSON.stringify({index,wide}))
  const ultra=await resize(345)
  assert.deepEqual([ultra.compact,ultra.title],[true,false],index)
  assert.ok(Math.abs(ultra.captionRight-ultra.rootRight)<=1,JSON.stringify({index,ultra}))
  const growing=await resize(600)
  await resize(1200)
  const shrinking=await resize(600)
  assert.deepEqual(growing,shrinking,index+' same width after both directions')
  for(let i=0;i<3;i++){
   const narrow=await resize(455)
   assert.equal(narrow.compact,true,index)
   assert.ok(narrow.search>=64 && narrow.inLane,JSON.stringify({index,narrow}))
   wide=await resize(1200)
   assert.equal(wide.title,true,index)
   assert.ok(Math.abs(wide.offset)<=1 && Math.abs(wide.vertical)<=1 && wide.search>=550 && wide.search<=580,JSON.stringify({index,wide}))
  }
  if(index===0){
   assert.equal((await resize(600)).compact,false)
   const toggle=popup.getByRole('button',{name:'Toggle extra title bar button'})
   await toggle.click();await settle();assert.equal((await state()).compact,true)
   await toggle.click();await settle();assert.equal((await state()).compact,false)
   assert.equal(await popup.locator('.titlebar-sample-window [data-xaml-ref=StatusText]').count(),1)
  }else{
   await resize(1200)
   await popup.getByText('Menu Item2',{exact:true}).click()
   await popup.getByText('Sample Page 2',{exact:true}).waitFor()
  }
  assert.deepEqual(failures,[])
  await popup.close()
 }
 console.log('TitleBar popups: both directions, direct narrow jump, preserved captions, native search column centering and right-button pushback, navigation, dynamic buttons')
}finally{await browser.close()}

