import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.FUNDAMENTALS_TEST_URL ? null : await preview({preview:{host:'127.0.0.1',port:0}})
const url = process.env.FUNDAMENTALS_TEST_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const browser = await chromium.launch({channel:'msedge'})
try {
 for (const locale of ['en-US','zh-CN']) {
  const p = await browser.newPage({locale, colorScheme:'light', viewport:{width:locale === 'en-US' ? 1500 : 660,height:1000}})
  p.setDefaultTimeout(10000)
  await p.addInitScript(() => localStorage.setItem('winui-theme-setting','light'))
  const errors = []; p.on('pageerror',e=>errors.push(e.message))
  const open = async (route, sel) => {
   await p.goto(url+'#/'+route)
   const modal=p.locator('.content-dialog-close[data-template-part="CloseButton"]')
   if(await modal.isVisible()) await modal.click()
   await p.locator(sel).waitFor()
  }
  const computed = (selector, property) => p.locator(selector).evaluate((el, key) => getComputedStyle(el)[key], property)
  const checkExpanders = async (page, expected) => {
    const exp = p.locator(page + ' .code-expander')
    await p.waitForFunction(([page, expected])=>document.querySelectorAll(page + ' .code-expander').length === expected,[page,expected])
    for (let i=0;i<expected;i++) {
      const header=exp.nth(i).locator('[aria-expanded]').first()
      await header.click()
      const section=exp.nth(i).locator('.source-code-presenter')
      await section.waitFor()
      await p.waitForFunction(el=>!!el.textContent?.trim(),await section.elementHandle())
      assert.equal(await header.getAttribute('aria-expanded'),'true')
      await header.click()
    }
  }
  await open('xamlresources','.resources-page')
  assert.equal(await p.locator('.resources-page .control-example-root').count(),4)
  await p.locator('.resource-hierarchy-demo').getByText(locale === "zh-CN" ? "使用控件级资源" : "Using control-level resources", {exact:true}).waitFor()
  for (const c of ['rgb(0, 120, 212)','rgb(169, 77, 193)','rgb(226, 36, 26)']) {
    assert.ok(await p.locator('.resource-hierarchy-demo').evaluate((el,c)=>[el,...el.querySelectorAll('*')].some(e=>getComputedStyle(e).backgroundColor===c),c),c)
  }
  const image=p.locator('.theme-resource-image img')
  await p.waitForFunction(()=>{const img=document.querySelector('.theme-resource-image img'); return img?.src.includes('Light_Image') && img?.complete && img.naturalWidth>0})
  const baseBefore=await computed('.static-resource-demo','backgroundColor')
  const bindingBefore=await computed('.theme-resource-binding-demo','backgroundColor')
  const stillBefore=await computed('.one-time-resource-demo','backgroundColor')
  await p.locator('.win-page-header-right-actions .win-page-header-action').first().click()
  await p.waitForFunction(()=>{const img=document.querySelector('.theme-resource-image img'); return img?.src.includes('Dark_Image') && img?.complete && img.naturalWidth>0})
  assert.notEqual(await computed('.dynamic-resource-demo','backgroundColor'),baseBefore)
  assert.equal(await computed('.static-resource-demo','backgroundColor'),baseBefore)
  assert.notEqual(await computed('.theme-resource-binding-demo','backgroundColor'),bindingBefore)
  assert.equal(await computed('.one-time-resource-demo','backgroundColor'),stillBefore)
  await checkExpanders('.resources-page',4)
  await open('xamlstyles','.styles-page')
  assert.equal(await p.locator('.styles-page .control-example-root').count(),2)
  const btns=p.locator('.keyed-style-demo button')
  assert.equal(await btns.count(),3)
  const widths=await btns.evaluateAll(elements=>elements.map(el=>getComputedStyle(el).minWidth))
  assert.deepEqual(widths.slice(1),['200px','200px'])
  const colors=await btns.evaluateAll(elements=>elements.map(el=>[getComputedStyle(el.querySelector('.win-button-content-presenter')).backgroundColor,getComputedStyle(el.querySelector('.win-button-content-presenter')).backgroundImage,getComputedStyle(el).getPropertyValue('--ButtonBackground')]))
  assert.notDeepEqual(colors[2],colors[1]); assert.equal(colors[2][0], 'rgb(253, 231, 233)'); assert.equal(await btns.nth(1).locator('.win-acrylic-visual').count(),1)
  const texts=await p.locator('.implicit-style-demo .win-text-block').evaluateAll(elements=>elements.map(el=>[getComputedStyle(el).fontSize,getComputedStyle(el).fontFamily,getComputedStyle(el).fontWeight]))
  assert.equal(texts.length,2)
  for(const [size,family,weight] of texts) {assert.equal(size,'16px'); assert.match(family,/Consolas/);assert.equal(weight,'700')}
  await checkExpanders('.styles-page',2)
  assert.deepEqual(errors,[])
  await p.close()
  console.log(locale + ': six official demos, both illustrations, fixed vs reactive brushes, style overrides, six source panes')
 }
} finally {await browser.close();server?.httpServer.close()}

