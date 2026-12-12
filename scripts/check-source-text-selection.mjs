import assert from 'node:assert/strict'
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base=process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser=await chromium.launch({channel:process.env.INPUT_BROWSER_CHANNEL ?? 'msedge',headless:true})
try{
 for(const mode of ['dark','light']){
  const context=await browser.newContext({viewport:{width:1440,height:950},locale:'en-US',permissions:['clipboard-read','clipboard-write']})
  await context.addInitScript(mode=>localStorage.setItem('winui-theme-setting',mode),mode)
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(base+'#/button')
  await page.evaluate(()=>{ document.documentElement.style.setProperty('--winui-system-accent-color-light','#0057a2'); document.documentElement.style.setProperty('--winui-system-accent-color-dark','#7ad2ff') })
  const intro=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if(await intro.isVisible()) await intro.click()
  const expander=page.locator('.code-expander').first()
  await expander.locator('.win-expander-header').click()
  const code=expander.locator('.win-sample-code')
  await code.waitFor()
  const themeColor=()=>code.locator('[data-syntax="xmlName"]').first().evaluate(el=>getComputedStyle(el).color)
  assert.equal(await themeColor(),mode==='dark'?'rgb(95, 130, 232)':'rgb(163, 21, 21)')
  await page.locator('.win-page-header').getByRole('button',{name:/theme/i}).click()
  assert.equal(await themeColor(),mode==='dark'?'rgb(95, 130, 232)':'rgb(163, 21, 21)')
  const selectedColors=el=>{const s=getComputedStyle(el,'::selection'), p=document.createElement('span'); p.style.backgroundColor='var(--TextControlSelectionHighlightColor)';p.style.color='var(--TextOnAccentFillColorSelectedTextBrush)';el.parentElement.appendChild(p);const expected=getComputedStyle(p);const r=[s.backgroundColor,s.color,expected.backgroundColor,expected.color];p.remove();return r}
  let colors=await code.locator('[data-syntax="xmlName"]').first().evaluate(selectedColors)
  assert.deepEqual(colors.slice(0,2),colors.slice(2))
  assert.equal(colors[0],'rgb(0, 87, 162)')
  await code.click({button:'right',position:{x:3,y:8}})
  const selectAll=page.getByRole('menuitem',{name:/Select all/i})
  await selectAll.click()
  const text=await code.locator('code').textContent()
  assert.equal(await page.evaluate(()=>window.getSelection().toString()),text)
  await code.click({button:'right',position:{x:8,y:8}})
  await page.getByRole('menuitem',{name:/Copy/i}).filter({visible:true}).last().click()
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),text)
  await page.evaluate(()=>location.hash='/textbox')
  const input=page.locator('.example-display input').first()
  await input.fill('selection brush')
  await input.selectText()
  colors=await input.evaluate(selectedColors)
  assert.deepEqual(colors.slice(0,2),colors.slice(2))
  assert.equal(colors[0],'rgb(0, 87, 162)')
  assert.deepEqual(errors,[])
  console.log(mode,'syntax, selection brushes, context menu and clipboard passed')
  await context.close()
 }
} finally { await browser.close() }

