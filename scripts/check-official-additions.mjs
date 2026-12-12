import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host:'127.0.0.1', port:0 } })
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/'
const browser = await chromium.launch({ channel:'msedge', headless:true })
const entries = [
  ['pagercontrol','PagerControl','分页控件',true],
  ['layoutpanel','LayoutPanel','布局面板',true],
  ...(process.env.GALLERY_MORE === '1' ? [
    ['binding','Binding','绑定'],
    ['templates','Templates','模板'],
    ['customusercontrols','Custom & User Controls','自定义控件和用户控件'],
    ['customxamlconditionals','XAML Conditions','XAML 条件'],
    ['scratchpad','Scratch Pad','草稿板'],
    ['accessibilitykeyboard','Keyboard Navigation','键盘导航'],
    ['accessibilitycolorcontrast','Color Contrast','色彩对比'],
  ] : []),
]
try {
  for (const [locale, width] of [['en-US',1280],['zh-CN',750]]) {
    const page = await browser.newPage({ locale, viewport:{width,height:900}, reducedMotion:'reduce' })
    page.setDefaultTimeout(16000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    for (const [path,en,zh,experimental] of entries) {
      await page.goto(base + path)
      const header = page.locator('.page-view.active .win-page-header-title').filter({ hasText: locale==='zh-CN'?zh:en })
      await header.waitFor()
      const activePage = page.locator('.page-view.active').filter({has:page.locator('.win-page-header-title').filter({hasText:locale==='zh-CN'?zh:en})})
      assert.equal(await activePage.locator('.gallery-experimental-banner').count(),experimental?1:0,path)
      await activePage.locator('.gallery-page-scroll, .control-example-root, .scratch-pad').first().waitFor()
    }
    assert.deepEqual(errors,[])
    await page.close()
    console.log(locale+': official titles, routes and experimental badges verified for '+entries.length+' pages')
  }
} finally {
  await browser.close()
  server.httpServer.close()
}