import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host:'127.0.0.1',port:0 } })
const browser = await chromium.launch({channel:'msedge'})
try {
  const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/colors'
  const p=await browser.newPage({viewport:{width:1440,height:950},locale:'en-US'})
  await p.addInitScript(()=>{
    localStorage.setItem('winui-nav-position','Left')
    window.__navMoves=0
    const animate=Element.prototype.animate
    Element.prototype.animate=function(...args){
      if(this.classList.contains('win-nav-indicator')) window.__navMoves++
      return animate.apply(this,args)
    }
  })
  await p.goto(url)
  const intro=p.locator('.content-dialog-close[data-template-part=CloseButton]')
  await intro.click()
  const nav=p.locator('.win-nav-left-panel')
  const design=nav.locator('[data-navigation-value]').filter({has:p.getByText('Design',{exact:true})}).first()
  const colors=nav.locator('[data-navigation-value]').filter({has:p.getByText('Color',{exact:true})}).first()
    try { await design.waitFor({timeout:8000}) } catch (error) {
    console.error(await p.evaluate(()=>({url:location.href,pane:document.querySelector('.win-nav-left-panel')?.className, items:[...document.querySelectorAll('[data-navigation-value]')].slice(0,25).map(el=>[el.getAttribute('data-navigation-value'),el.textContent.trim()])})))
    throw error
  }
  const groupId=await design.getAttribute('data-navigation-value')
  const waitExpanded=expanded=>p.waitForFunction(({groupId,expanded})=>{
    const el=document.querySelector('.win-nav-left-panel [data-navigation-value="'+groupId+'"]')
    return el && (el.getAttribute('aria-expanded')==='true')===expanded
  },{groupId,expanded},{timeout:8000})
  if(await design.getAttribute('aria-expanded')!=='true') await design.getByText('Design',{exact:true}).click()
  await waitExpanded(true)
  await colors.waitFor()
  const original=await p.url()
  const statusBefore=await colors.evaluate(el=>({current:el.getAttribute('aria-current'),selected:el.getAttribute('aria-selected')}))
  assert.equal(statusBefore.current,'page','Start from a selected child')
  await p.waitForTimeout(700)
  await p.evaluate(()=>window.__navMoves=0)
  await design.getByText('Design',{exact:true}).click()
  await waitExpanded(false)
  await p.waitForTimeout(750)
  assert.equal(await design.getAttribute('aria-expanded'),'false')
  assert.equal(await p.url(),original)
  assert.ok(await p.evaluate(()=>window.__navMoves)>0,'The child indicator should animate into the collapsed parent')
  await p.evaluate(()=>window.__navMoves=0)
  await design.getByText('Design',{exact:true}).click()
  await waitExpanded(true)
  await p.waitForTimeout(750)
  assert.equal(await p.url(),original)
  assert.ok(await p.evaluate(()=>window.__navMoves)>0,'The indicator should animate back to the selected child')
  assert.deepEqual(await colors.evaluate(el=>({current:el.getAttribute('aria-current'),selected:el.getAttribute('aria-selected')})),statusBefore)
  console.log('Design parent collapses and expands; indicator animates both ways without selecting the parent')
} finally {await browser.close(); await new Promise(resolve=>server.httpServer.close(resolve))}
