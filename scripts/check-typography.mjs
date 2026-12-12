
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { typographyStyles } from 'winuionweb'
const s = await preview({preview:{host:'127.0.0.1',port:0}})
const b = await chromium.launch({channel:'msedge'})
const base = 'http://127.0.0.1:' + s.httpServer.address().port + '/WinUIonWeb/'
try {
 for(const [locale, title, design, toggle, copy] of [
 ['en-US','Typography','Design','Toggle theme','Copy to clipboard'],
 ['zh-CN','排版','设计','切换主题','复制到剪贴板']
 ]) {
  const ctx=await b.newContext({viewport:{width:1330,height:900},locale,reducedMotion:'reduce',colorScheme:'light',permissions:['clipboard-read','clipboard-write']})
  const p=await ctx.newPage()
  p.setDefaultTimeout(9000)
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.goto(base, { waitUntil: 'domcontentloaded', timeout: 25000 })
  const notice=p.locator('.content-dialog-close[data-template-part="CloseButton"]').first(); if(await notice.isVisible()) await notice.click()
  await p.getByText(design,{exact:true}).first().click()
  await p.getByText(title,{exact:true}).first().click()
  await p.waitForURL('**/#/typography')
  const page=p.locator('.typography-page')
  await page.locator('img[src*="Typography.light"]').waitFor()
  const expect=Object.entries(typographyStyles).map(([k,r])=>[k,r.fontSize+'px',r.lineHeight+'px',String(r.fontWeight)])
  const styles=await page.locator('.typography-sample-text').evaluateAll(els=>els.map(e=>{const v=getComputedStyle(e);return [[...e.classList].find(x=>x.endsWith('TextBlockStyle')),v.fontSize,v.lineHeight,v.fontWeight]}))
  assert.deepEqual(styles,expect)
  const image=await page.locator('img[src*="Typography.light"]').boundingBox()

  const button=page.locator('button[aria-label^="'+(locale==='zh-CN'?'显示排版说明':'Show typography')+'"]').first()
  const loc=await button.boundingBox()
  assert(Math.abs(loc.x-image.x-650)<3 && Math.abs(loc.y-image.y-60)<3,JSON.stringify({loc,image}))
  await button.click()
  await p.locator('.teaching-tip-container').waitFor({state:'visible'})
  const cssBefore=await p.locator('html').getAttribute('class')
  await p.getByRole('button',{name:toggle,exact:true}).click()
  await page.locator('img[src*="Typography.dark"]').waitFor()
  assert.equal(await p.locator('html').getAttribute('class'),cssBefore)
  await page.getByRole('button',{name:copy,exact:true}).first().click()
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),'CaptionTextBlockStyle')
  await p.setViewportSize({width:460,height:600})
  const inner=page.locator('.typography-horizontal .win-scroll-viewer-viewport').first()
  const frame=p.locator('.gallery-page-scroll .win-scroll-viewer-viewport').first()
  assert(await inner.evaluate(e=>e.scrollWidth>e.clientWidth&&e.scrollHeight===e.clientHeight))
  await frame.evaluate(e=>{e.scrollTop=0});await inner.evaluate(e=>{e.scrollLeft=0})
  const xy=await inner.boundingBox();await p.mouse.move(xy.x+130,Math.min(xy.y+75,485))
  await p.mouse.wheel(170,0);await p.waitForTimeout(300)
  assert(await inner.evaluate(e=>e.scrollLeft>0))
  await p.mouse.wheel(0,200);await p.waitForTimeout(400)
  assert(await frame.evaluate(e=>e.scrollTop>0))
  assert.deepEqual(errors,[])
  if(locale==='en-US') {
    await p.setViewportSize({width:1330,height:900})
    await p.evaluate(async () => { const app=document.querySelector('#app').__vue_app__; await app.config.globalProperties.$router.push('/button') })
    const sample=p.locator('.page-view .example-display .win-btn').first()
    await sample.waitFor()
    const main=await sample.evaluate(el=>{ const s=getComputedStyle(el); return [s.fontSize,s.lineHeight] })
    assert.deepEqual(main,['14px','20px'])
  }
  console.log(locale+': 9 exact styles, navigation, anchored tips, copy, scoped theme and scrolling passed')
  await ctx.close()
 }
}finally{await b.close();await new Promise(r=>s.httpServer.close(r))}

