
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {preview} from 'vite'
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const baselineDir=process.env.GALLERY_BASELINE_DIST
const hosts=[]
const browser=await chromium.launch({channel:'msedge'})
async function start(outDir){
 const server=await preview({ ...(outDir?{build:{outDir}}:{}), preview:{host:'127.0.0.1',port:0} })
 hosts.push(server)
 return 'http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/'
}
async function capture(base, locale, stage) {
 const page=await browser.newPage({locale, viewport:{width:1440,height:920}, reducedMotion:'reduce'})
 page.setDefaultTimeout(12000)
 const errors=[]
 const states=[]
 page.on('pageerror', error=>errors.push(error.message))
 try {
  for(const [route,count] of [['appwindow',7],['systembackdrops',3],['badgenotificationmanager',2],['tableview',8],['scratchpad',0]]) {
   await page.goto('about:blank')
   await page.goto(base+route)
   const notice=page.locator('.content-dialog-close[data-template-part=CloseButton]')
   if(await notice.isVisible()) await notice.click()
   const active=page.locator('.page-view.active')
   const body=count ? active.locator('.example-container').first() : active.locator('.scratch-pad')
   await body.waitFor()
   await page.mouse.move(0,0)
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))})
   const png=await body.screenshot({animations:'disabled',caret:'hide'})
   if(process.env.GALLERY_DIFF_DIR){
    mkdirSync(process.env.GALLERY_DIFF_DIR,{recursive:true})
    writeFileSync(join(process.env.GALLERY_DIFF_DIR,[stage,locale,route].join('-')+'.png'),png)
   }
   const snapshot={route,size:await body.boundingBox(), pixels:createHash('sha256').update(png).digest('hex'),sources:[]}
   if(count){
    const panes=active.locator('.code-expander')
    await panes.nth(count-1).waitFor()
    assert.equal(await panes.count(),count,route)
    for(const pane of await panes.all()){
     await pane.locator('.win-expander-header').click()
     const source=pane.locator('.code-content')
     await source.waitFor()
     const one=(await source.innerText()).trim()
     assert.ok(one.length>12,route)
     const tabs=[one]
     const cs=pane.getByText('C#',{exact:true})
     if(await cs.isVisible() && !one.includes('namespace WinUIGallery')){
      await cs.click()
      tabs.push((await source.innerText()).trim())
     }
     snapshot.sources.push(tabs)
     await pane.locator('.win-expander-header').click()
    }
   }
   // Top/left can vary as the viewport returns to the route; the region size must not.
   delete snapshot.size.x
   delete snapshot.size.y
   states.push(snapshot)
  }
  assert.deepEqual(errors,[])
  return states
 } finally {await page.close()}
}

try {
 const current=await start()
 const baseline=baselineDir ? await start(baselineDir) : ''
 for(const locale of ['en-US','zh-CN']){
  const actual=await capture(current, locale, 'after')
  if(baseline){
   const before=await capture(baseline, locale, 'before')
   for(let i=0;i<before.length;i++){
    assert.deepEqual(actual[i], before[i], locale+' '+before[i].route)
   }
  }
  console.log(locale+': five pages, twenty code panes'+(baseline?', and five identical rendered regions':'')+' passed')
 }
}finally{
 await browser.close()
 for(const server of hosts) server.httpServer.close()
}

