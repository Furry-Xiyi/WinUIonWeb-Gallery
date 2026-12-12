
import assert from 'node:assert/strict'
import { readFileSync,readdirSync } from 'node:fs'
import { preview } from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/iconography'
const fonts=readdirSync('dist/assets').filter(n=>/^WinUIOnWeb-FluentIcons.*\.woff2$/i.test(n))
const expected=readFileSync('../WinUIonWeb/src/assets/Fonts/WinUIOnWeb-FluentIcons.woff2')
const external=fonts.some(name=>readFileSync('dist/assets/'+name).equals(expected))
const embedded=readdirSync('dist/assets').filter(n=>n.endsWith('.css')).some(name=>readFileSync('dist/assets/'+name,'utf8').includes(expected.toString('base64')))
assert.ok(external||embedded,'Gallery actually ships the updated licensed font')
const browser=await chromium.launch({channel:'msedge'})
try {
 for(const [locale,w] of [['en-US',1440],['zh-CN',690]]){
  const page=await browser.newPage({locale,viewport:{width:w,height:900},reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  await page.goto(url)
  const modal=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if(await modal.isVisible()) await modal.click()
  const search=page.locator('.search-box input')
  await search.waitFor()
  for(const code of ['E704','E7C6','E7C7','E8C7','EBA5','ED5F','F5F7','F600','F89A']){
   await search.fill(code)
   const glyph=String.fromCodePoint(parseInt(code,16))
   const preview=page.locator('.preview-box .win-font-icon').filter({hasText:glyph})
   await preview.waitFor()
   assert.ok((await page.locator('.svg-row').textContent()).includes('viewBox='))
   assert.ok(await page.locator('.detail-section').filter({hasText:'&#x'+code+';'}).count() >= 1)
  }
  await page.locator('.svg-row button').click()
  const downloadEvent=page.waitForEvent('download')
  await page.getByRole('menuitem',{name:locale==='zh-CN'?/保存 SVG/:/Save SVG/}).click()
  const download=await downloadEvent
  assert.equal(download.suggestedFilename(),'FolderSelect.svg')
  const svg=readFileSync(await download.path(),'utf8')
  assert.ok(svg.includes('<svg') && svg.includes('<path'))
  const distinct=await page.evaluate(async()=>{
   const font='48px "WinUIOnWeb Fluent Icons"'
   const codes=[0xE7C6,0xE7C7,0xEBA5,0xF5F7,0xF5FD,0xF607]
   await document.fonts.load(font, String.fromCodePoint(...codes))
   const canvas=document.createElement('canvas');canvas.width=80;canvas.height=84
   const g=canvas.getContext('2d',{willReadFrequently:true})
   g.font=font
   const ink=code=>{
    g.clearRect(0,0,80,84)
    g.fillText(String.fromCodePoint(code),10,58)
    const p=g.getImageData(0,0,80,84).data
    let sum=0,hash=1
    for(let i=3;i<p.length;i+=4){sum+=p[i];hash=(Math.imul(31,hash)+p[i])|0}
    return {sum,hash}
   }
   const missing=ink(0xE000).hash
   const all=codes.map(ink)
   return all.every(a=>a.sum>0 && a.hash!==missing) && new Set(all.map(x=>x.hash)).size===codes.length
  })
  assert.ok(distinct,'existing codepoints render distinguishable licensed Fluent outlines')
  await search.fill('F1AD') // Windows Insider mark remains unsupported; no lookalike.
  await page.locator('.preview-unavailable').waitFor()
  console.log(locale+': bundled WOFF2, codepoint search, preview/SVG and unmapped marker passed')
  await page.close()
 }
} finally{await browser.close();server.httpServer.close()}

