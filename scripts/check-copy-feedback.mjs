import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = createServer(async (req,res) => {
  const path = new URL(req.url,'http://localhost').pathname.replace(/^\/WinUIonWeb\//,'')
  if(path.includes('..')) return res.writeHead(403).end()
  const rel = path || 'index.html'
  try {
    const types = { html:'text/html', js:'text/javascript', css:'text/css', png:'image/png', woff2:'font/woff2' }
    res.writeHead(200, {'Content-Type':types[rel.split('.').at(-1)] ?? 'application/octet-stream'}).end(await readFile(join('dist',rel)))
  } catch { if(!res.headersSent) res.writeHead(404); res.end() }
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const base='http://127.0.0.1:'+server.address().port+'/WinUIonWeb/'
const browser=await chromium.launch({channel:'msedge',headless:true})
try {
  const context=await browser.newContext({locale:'en-US',viewport:{width:1500,height:1000},permissions:['clipboard-read','clipboard-write'],acceptDownloads:true})
  const page=await context.newPage()
  page.setDefaultTimeout(12000)
  await page.goto(base+'#/animatedicon')
  const close=page.locator('[data-template-part="CloseButton"]').first()
  await close.click()
  const firstExample=page.locator('.control-example-root').first()
  const play=firstExample.locator('.example-display button').first()
  const before=await play.boundingBox()
  const sourcePicker = firstExample.locator('.example-options .win-combo-btn')
  assert.match((await sourcePicker.innerText()).trim(), /Find|\u67e5\u627e|\u641c\u7d22/i)
  await sourcePicker.click()
  const sources = await page.getByRole('option').allTextContents()
  const copyIndex = sources.findIndex(name=>/^(Copy|\u590d\u5236)$/i.test(name.trim()))
  assert.equal(copyIndex,4,'Copy belongs after the Chevron options')
  assert.match(sources[copyIndex+1].trim(), /Find|\u67e5\u627e|\u641c\u7d22/i)
  await page.getByRole('option',{ name:/^(Copy|\u590d\u5236)$/i }).click()
  const icon=play.locator('[data-animated-icon-source="AnimatedCopyVisualSource"]')
  await icon.waitFor()
  assert.equal(await page.getByRole('button',{name:/Download Lottie|\u4e0b\u8f7d Lottie/i}).count(),0)
  const after=await play.boundingBox()
  assert.deepEqual([before.width,before.height],[after.width,after.height])
  for(let attempt=0;attempt<2;attempt++){
    await play.click()
    await page.waitForFunction(()=>{
      const copy=document.querySelector('[data-animated-icon-source="AnimatedCopyVisualSource"]')
      const mark=copy?.querySelectorAll('svg path')[1]
      return copy?.getAttribute('data-animated-icon-playing')==='true' && Number(mark?.getAttribute('opacity'))>.9
    })
    await page.waitForFunction(()=>document.querySelector('[data-animated-icon-source="AnimatedCopyVisualSource"]')?.getAttribute('data-animated-icon-playing')==='false')
  }
  const headerTheme=page.locator('.win-page-header button').filter({has:page.locator('.win-font-icon')})
  assert.ok(await headerTheme.evaluateAll(nodes=>nodes.some(node=>node.textContent.includes(String.fromCodePoint(0xe706)))))
  const logo=page.locator('.control-example-root').filter({hasText:'LottieLogo1'}).last()
  const logoPlayer=logo.locator('.win-animated-visual-player')
  await logoPlayer.waitFor()
  assert.equal(await logoPlayer.locator('.lottie-mark').count(),0,'must not use placeholder')
  const frame=await logoPlayer.locator('svg').innerHTML()
  await logo.locator('.example-display button').first().click()
  await logoPlayer.locator('svg').waitFor()
  await page.waitForTimeout(350)
  assert.notEqual(await logoPlayer.locator('svg').innerHTML(),frame,'the official logo should advance')
  await page.evaluate(()=>{ location.hash='#/colors' })
  const tabs=page.locator('.color-selector .win-selector-bar-item')
  await tabs.first().waitFor()
  const total=await tabs.count()
  assert.equal(total,6)
  let observed=0
  for(let i=0;i<total;i++){
    await tabs.nth(i).click()
    await page.waitForTimeout(160)
    const controls=page.locator('.gallery-color-tile button:has(.win-copy-feedback-icon)')
    const dimensions=await controls.evaluateAll(nodes=>nodes.map(x=>[x.offsetWidth,x.offsetHeight]))
    assert.ok(dimensions.every(([w,h])=>w===30&&h===30),JSON.stringify(dimensions))
    observed+=dimensions.length
    if(i===0){
      await controls.first().click()
      await controls.first().locator('[data-copy-playing="true"]').waitFor()
      assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).includes('Brush'))
    }
  }
  assert.ok(observed>=90,'Actual copy controls observed: '+observed)
  await page.evaluate(()=>{ location.hash='#/iconography' })
  await page.locator('.search-box input').fill('GlobalNavButton')
  await page.waitForFunction(()=>document.querySelector('.icon-details .code-row code')?.textContent==='GlobalNavButton')
  const preview = await page.locator('.preview-box').evaluate(box=>{
    const frame=box.getBoundingClientRect()
    const icon=box.querySelector('.win-font-icon').getBoundingClientRect()
    return [frame.width,frame.height,icon.width,icon.height,
      (icon.left+icon.right-frame.left-frame.right)/2,(icon.top+icon.bottom-frame.top-frame.bottom)/2]
  })
  assert.deepEqual(preview,[66,66,48,48,0,0],'Copy animation must not shift the large Iconography glyph')
  console.log('Copy success, original logo playback, unchanged preview dimensions, theme glyph and '+observed+' square buttons across six color tabs passed')
} finally {await browser.close();server.close()}
