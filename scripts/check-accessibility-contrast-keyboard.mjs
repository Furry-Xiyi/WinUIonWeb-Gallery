
import assert from 'node:assert/strict'
import { preview, createServer } from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE??'playwright')
const server=process.env.ACCESSIBILITY_TEST_USE_DEV==='1'
  ? await createServer({server:{host:'127.0.0.1',port:0}})
  : await preview({preview:{host:'127.0.0.1',port:0}})
if ('listen' in server) await server.listen()
const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/'
const browser=await chromium.launch({channel:'msedge'})
try{
 for(const [locale,width] of [['en-US',1400],['zh-CN',600]]){
  const zh=locale==='zh-CN', l=(en,cn)=>zh?cn:en
  const page=await browser.newPage({locale,viewport:{width,height:1000}})
  page.setDefaultTimeout(13000)
  const errors=[]; page.on('pageerror',e=>errors.push(e.message))
  async function route(name){
   await page.goto(url+name)
   const intro=page.locator('.content-dialog-close').first()
   if(await intro.isVisible()) await intro.click()
  }
  await route('accessibilitycolorcontrast')
  const ratio=page.locator('.contrast-ratio')
  await ratio.waitFor()
  assert.equal((await ratio.textContent()).trim(),'21:1')
  const emitStatus=()=>page.locator('.contrast-result').allTextContents()
  assert.deepEqual((await emitStatus()).map(s=>s.trim()),[l('Pass','通过'),l('Pass','通过'),l('Pass','通过')])
  const fg=page.getByRole('textbox',{name:l('Text Color','文本颜色'),exact:true})
  await fg.fill('#888888')
  await page.waitForFunction(()=>document.querySelector('.contrast-ratio').textContent.trim()==='3.54:1')
  assert.deepEqual((await emitStatus()).map(s=>s.trim()),[l('Fail','未通过'),l('Pass','通过'),l('Pass','通过')])
  await fg.fill('#FFFFFF')
  await page.waitForFunction(()=>document.querySelector('.contrast-ratio').textContent.trim()==='1:1')
  assert.deepEqual((await emitStatus()).map(s=>s.trim()),[l('Fail','未通过'),l('Fail','未通过'),l('Fail','未通过')])
  await fg.fill('incorrect')
  assert.equal((await ratio.textContent()).trim(),'1:1')
  const panel=page.locator('.contrast-panels'); assert((await panel.boundingBox()).width<=width)
  await route('accessibilitykeyboard')
  await page.waitForFunction(()=>document.querySelectorAll('.control-example-root').length===6)
  assert.equal(await page.locator('.code-expander').count(),6)
  const button=(en,cn)=>page.getByRole('button',{name:l(en,cn),exact:true})
  const focus=()=>page.evaluate(()=>document.activeElement?.textContent.trim())
  await button('First','第一个').focus()
  await page.keyboard.press('Tab'); assert.equal(await focus(),l('Second','第二个'))
  await page.keyboard.press('Tab'); assert.equal(await focus(),l('Third','第三个'))
  await button('First stop','第一停靠点').focus()
  await page.keyboard.press('Tab'); assert.equal(await focus(),l('Second stop','第二停靠点'))
  await page.keyboard.press('Tab'); assert.equal(await focus(),l('Third stop','第三停靠点'))
  await page.keyboard.press('Tab'); assert.notEqual(await focus(),l('Not a stop','不是停靠点'))
  await button("Boil 'em",'煮土豆').focus()
  await page.keyboard.press('ArrowRight'); assert.equal(await focus(),l("Mash 'em",'压成泥'))
  await page.keyboard.press('Home'); assert.equal(await focus(),l("Mash 'em",'压成泥'))
  await page.keyboard.press('Tab'); assert.equal(await focus(),l("Stick 'em in a stew",'放进炖菜'))
  const colors=page.getByRole('listbox',{name:l('Colors','颜色'),exact:true})
  const rows=colors.getByRole('option')
  await colors.scrollIntoViewIfNeeded()
  await rows.first().evaluate(el=>el.focus({preventScroll:true}))
  const ancestorScroll=()=>colors.evaluate(el=>{
   const offsets=[]
   for(let ancestor=el.parentElement;ancestor;ancestor=ancestor.parentElement){
    if(ancestor.scrollHeight>ancestor.clientHeight || ancestor.scrollWidth>ancestor.clientWidth)
      offsets.push([ancestor.scrollLeft,ancestor.scrollTop])
   }
   return offsets
  })
  const initialScroll=await ancestorScroll()
  assert(initialScroll.some(([,top])=>top>0),'Demo must be inside a scrolled page for the boundary regression')
  for(const [key,index] of [['ArrowUp',0],['Home',0],['PageUp',0],['ArrowDown',1],['ArrowLeft',1],['ArrowRight',1],['End',3],['ArrowDown',3],['PageDown',3],['PageUp',0],['PageDown',3],['ArrowUp',2],['Home',0]]){
   await page.keyboard.press(key)
   assert(await rows.nth(index).evaluate(el=>el===document.activeElement),key+' did not focus row '+index)
  }
  await page.waitForTimeout(300) // Allow any leaked Chromium scroll animation to finish.
  assert.deepEqual(await ancestorScroll(),initialScroll,'Navigation keys scrolled the surrounding page')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Escape')
  assert(await rows.nth(1).evaluate(el=>el===document.activeElement),'Escape was intercepted')
  await page.keyboard.press('Tab')
  assert(!await colors.evaluate(el=>el.contains(document.activeElement)),'Tab must leave the list')
  await page.keyboard.press('Shift+Tab')
  assert(await rows.nth(1).evaluate(el=>el===document.activeElement),'Shift+Tab should re-enter at the remembered row')
  const rectangle=page.locator('[data-keyboard-color]')
  await page.keyboard.press('Control+b')
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-keyboard-color]')).backgroundColor==='rgb(0, 0, 255)')
  await page.keyboard.press('Control+g')
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-keyboard-color]')).backgroundColor==='rgb(127, 255, 0)')
  await page.keyboard.press('Control+r')
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('[data-keyboard-color]')).backgroundColor==='rgb(255, 0, 0)')
  const file=page.getByRole('menuitem',{name:l('File','文件'),exact:true})
  await file.scrollIntoViewIfNeeded()
  await page.keyboard.press('Alt')
  assert.equal(await file.getAttribute('data-gallery-keyboard-tip'),'F')
  await page.keyboard.press('f')
  await page.getByRole('menuitem',{name:l('New','新建'),exact:true}).waitFor()
  await page.keyboard.press('n')
  await page.waitForFunction(name=>document.querySelector('.keyboard-access-announcement').textContent.trim()===name,l('New','新建'))
  assert.deepEqual(errors,[])
  await page.close()
  console.log(locale+': threshold checks, manual/automatic tab order, ListView navigation/scroll isolation, XY focus, accelerator and nested access key passed')
 }
}finally{await browser.close(); if('close' in server)await server.close();else await new Promise(resolve=>server.httpServer.close(resolve))}
