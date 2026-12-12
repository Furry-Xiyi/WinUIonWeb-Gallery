
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { preview } from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/'
const browser=await chromium.launch({channel:'msedge'})
const coverage=JSON.parse(readFileSync('src/gallery/samples/Iconography/FluentIconCoverage.json','utf8'))
const catalog=JSON.parse(readFileSync('src/gallery/samples/Iconography/IconsData.json','utf8').replace(/^\uFEFF/,''))
const covered=catalog.filter(icon=>coverage[parseInt(icon.Code,16).toString(16).toUpperCase().padStart(4,'0')]).length
for(const code of ['E799','F0E2','E90C','EA69']) assert.ok(coverage[code],code+' missing from font map')
console.log('WinUI codepoint map:',Object.keys(coverage).length,'total aliases;',covered+'/'+catalog.length,'catalog entries;', ['E799','F0E2','E90C','EA69'].map(c=>[c,coverage[c]]))
try {
 for(const locale of ['en-US','zh-CN']){
  const page=await browser.newPage({locale,viewport:{width:1420,height:900},reducedMotion:'reduce'})
  page.setDefaultTimeout(8000)
  await page.goto(url+'home',{waitUntil:'domcontentloaded'})
  const intro=page.locator('.content-dialog-close[data-template-part=CloseButton]')
  if(await intro.isVisible())await intro.click()
  const zh=locale==='zh-CN'
  const nav=page.locator('.win-nav-item:visible')
  const item=(en,cn)=>nav.filter({has:page.locator('.label').getByText(zh?cn:en,{exact:true})}).first()
  const icon=locator=>locator.locator('.icon:not(.win-nav-group-chevron)').first()
  for(const [en,cn,count] of [['Fundamentals','基础知识',7],['Accessibility','辅助功能',3]]){
    const group=item(en,cn)
    await group.waitFor()
    await group.click()
    assert.equal(await group.getAttribute('aria-expanded'),'true')
    assert.ok(await icon(group).isVisible(),en+' parent retains its icon')
    const children=group.locator('..').locator('.win-nav-group-child')
    assert.equal(await children.count(),count)
    for(const child of await children.all()) assert.equal(await icon(child).count(),0)
  }
  await item('Design','设计').click()
  assert.equal((await icon(item('Geometry','几何形状')).textContent()).trim(),'')
  assert.equal((await icon(item('Spacing','间距')).textContent()).trim(),'')
  assert.equal((await icon(item('Media','媒体')).textContent()).trim(),'')
  await page.goto(url+'settings',{waitUntil:'domcontentloaded'})
  const spot=page.locator('.win-settings-card').filter({hasText:locale==='zh-CN'?'\u5bfc\u822a\u7a97\u683c\u4f4d\u7f6e':'Navigation pane position'})
  await spot.waitFor()
  assert.equal((await spot.locator('.win-settings-card-icon').textContent()).trim(),'\uE90C')
  const next=await spot.evaluate(el=>el.nextElementSibling?.nextElementSibling?.querySelector('.win-expander-header .win-expander-header-icon')?.textContent.trim())
  assert.equal(next,'\uE8AB','sound is between pane position and page transition')
  assert.ok(await spot.getByRole('combobox').isEnabled())
  await page.close()
  console.log(locale+': navigation glyphs and Settings order passed')
 }
} finally {await browser.close();server.httpServer.close()}

