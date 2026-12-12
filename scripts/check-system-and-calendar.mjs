import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base=process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 for(const [locale,text,system,cards] of [
  ['en-US','Text','System',['Clipboard','Storage pickers']],
  ['zh-CN','文本','系统',['剪贴板','存储选取器']]
 ]){
  const page=await browser.newPage({locale,viewport:{width:1500,height:950}})
  await page.addInitScript(()=>{localStorage.setItem('winui-nav-position','Left');localStorage.setItem('winui-theme-setting','dark')})
  const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'#/system')
  const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if(await welcome.isVisible())await welcome.click()
  const headers=page.locator('.win-nav-group-header .label')
  await headers.first().waitFor()
  const titles=(await headers.allTextContents()).map(s=>s.trim())
  assert.ok(titles.includes(system),titles.join(','))
  assert.equal(titles[titles.indexOf(system)+1],text)
  const items=page.locator('.gallery-section-page .gallery-control-item-title')
  await items.first().waitFor()
  assert.deepEqual((await items.allTextContents()).map(s=>s.trim()),cards)
  for(const [i,route] of ['clipboard','storagepickers'].entries()){
   await page.evaluate(route=>location.hash='/'+route,route)
   const title=page.locator('.win-page-header-title')
   await page.waitForFunction(label=>document.querySelector('.win-page-header-title')?.textContent.trim()===label,cards[i])
   assert.equal((await title.textContent()).trim(),cards[i])
   if(route==="clipboard"){
    const shell=page.locator(".clipboard-page")
    await shell.waitFor()
    assert.equal(await shell.evaluate(el=>getComputedStyle(el).paddingLeft),"36px")
    await page.setViewportSize({width:590,height:850})
    assert.equal(await shell.evaluate(el=>getComputedStyle(el).paddingLeft),"16px")
    await page.setViewportSize({width:1500,height:950})
   }
  }
  await page.evaluate(()=>location.hash='/calendardatepicker')
  await page.locator('.picker-hit-target').first().click()
  const popup=page.locator('.calendar-picker-flyout')
  await popup.waitFor()
  assert.equal(await popup.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(44, 44, 44)')
  const header=popup.locator('.calendar-header-button')
  const month=(await header.textContent()).trim()
  for(const cmd of ['previous','next']){
   const button=popup.locator('[data-cmd='+cmd+']')
   assert.equal(await button.getAttribute('title'),null)
   const label=await button.getAttribute('aria-label')
   await button.hover()
   await page.getByRole('tooltip',{name:label,exact:true}).waitFor()
   await button.click()
   if(cmd==='previous') await page.waitForFunction(month=>document.querySelector('.calendar-picker-flyout .calendar-header-button')?.textContent.trim()!==month,month)
   else await page.waitForFunction(month=>document.querySelector('.calendar-picker-flyout .calendar-header-button')?.textContent.trim()===month,month)
  }
  assert.equal((await header.textContent()).trim(),month)
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('System group locale, navigation and CalendarDatePicker background/ToolTips verified')
}finally{await browser.close()}

