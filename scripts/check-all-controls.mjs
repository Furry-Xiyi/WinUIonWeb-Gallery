
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({preview:{host:'127.0.0.1',port:0}})
let browser
try{
 browser=await chromium.launch({headless:true,channel:'msedge'})
 const base='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/'
 for (const [locale,header,all,first,target] of [['en-US','Controls','All','Basic input','Button'],['zh-CN','控件','全部','基本输入','按钮']]){
  const page=await browser.newPage({viewport:{width:1460,height:900},locale})
  await page.addInitScript(()=>localStorage.setItem('winui-nav-position','Left'))
  await page.goto(base+'home')
  const welcome=page.locator('.content-dialog-close[data-template-part=CloseButton]')
  if(await welcome.isVisible())await welcome.click({timeout:2000}).catch(()=>{})
  const navHeader=page.locator('.win-nav-item-header').filter({hasText:new RegExp('^'+header+'$')})
  await navHeader.waitFor({timeout:10000})
  const nav=page.locator('.gallery-nav-host')
  const allItem=nav.locator('.win-nav-item').filter({has:page.locator('.label').filter({hasText:new RegExp('^'+all+'$')})}).first()
  await allItem.waitFor({timeout:10000})
  const order=await nav.evaluate((el,names)=>Array.from(el.querySelectorAll('.win-nav-item-header, .win-nav-item:not(.win-nav-group-child)')).map(node=>(node.querySelector('.label')??node).textContent.trim()).filter(label=>names.includes(label)),[header,all,first])
  assert.deepEqual(order,[header,all,first])
  await allItem.click()
  await page.waitForURL('**/#/all')
  const allPage=page.locator('.gallery-all-controls-page')
  await allPage.locator('.gallery-section-title').filter({hasText:new RegExp('^'+all+'$')}).waitFor()
  const cards=allPage.locator('.gallery-control-item-title')
  assert.ok(await cards.count()>=15)
  assert.equal(await allPage.getByText(locale==='zh-CN'?'图标设计':'Iconography',{exact:true}).count(),0)
  await cards.filter({hasText:new RegExp('^'+target+'$')}).click()
  await page.waitForURL('**/#/button')
  console.log(locale+': header order correct and All cards open their pages')
  await page.close()
 }
} finally {
 await browser?.close()
 await new Promise(r=>server.httpServer.close(r))
}

