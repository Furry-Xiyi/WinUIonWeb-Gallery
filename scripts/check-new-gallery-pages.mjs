
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({preview:{host:'127.0.0.1',port:0}})
const base='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/'
const browser=await chromium.launch({channel:'msedge',headless:true})
const entries=[
 ['accessibilityscreenreader','Screen Reader','\u5c4f\u5e55\u9605\u8bfb\u5668','Accessibility','\u8f85\u52a9\u529f\u80fd','AccessibilityScreenReader'],
 ['shape','Shape','\u5f62\u72b6','Styles','\u6837\u5f0f','Shape'],
 ['appwindowtitlebar','AppWindowTitleBar','\u5e94\u7528\u7a97\u53e3\u6807\u9898\u680f','Windowing','\u7a97\u53e3','AppWindowTitleBar'],
 ['sound','Sound','\u58f0\u97f3','Media','\u5a92\u4f53','Sound'],
]
try {
 for(const [locale,width] of [['en-US',1440],['zh-CN',1250]]) {
  const zh=locale==='zh-CN'
  const page=await browser.newPage({locale,viewport:{width,height:900},reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'home',{waitUntil:'domcontentloaded'})
  const modal=page.locator('.content-dialog-close[data-template-part=CloseButton]')
  if(await modal.isVisible())await modal.click()
  for(const [route,en,cn,enGroup,zhGroup,folder] of entries){
   const nav=page.locator('.win-nav-group-header:visible')
   const byLabel=text=>nav.filter({has:page.locator('.label').getByText(text,{exact:true})}).first()
   const group=byLabel(zh?zhGroup:enGroup)
   await group.waitFor()
   if(await group.getAttribute('aria-expanded')==='false')await group.click()
   const item=group.locator('..').locator('.win-nav-group-child').filter({has:page.locator('.label').getByText(zh?cn:en,{exact:true})})
   await item.click()
   await page.waitForURL('**/#/'+route)
   const current=page.locator('.page-view.active')
   await current.locator('.win-page-header-title').getByText(zh?cn:en,{exact:true}).or(current.locator('.win-page-header-title').filter({hasText:zh?cn:en})).first().waitFor()
   assert.equal(await item.getAttribute('aria-current'),'page')
   await current.locator('.code-expander').first().waitFor()
   const exp=current.locator('.code-expander').first()
   await exp.locator('.win-expander-header').click()
   await exp.locator('.code-content').waitFor()
   const source=(await exp.locator('.code-content').innerText()).trim()
   assert.ok(source.length>10,route+' has native sample source '+folder)
  }
  assert.deepEqual(errors,[])
  console.log(locale+': four group entries navigate to localized pages with sample source')
  await page.close()
 }
}finally{await browser.close();server.httpServer.close()}

