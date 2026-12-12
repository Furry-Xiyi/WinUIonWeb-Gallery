import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview:{ host:'127.0.0.1', port:0 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/'
const browser = await chromium.launch({ channel:'msedge' })
const entries = [['binding',7,'.binding-page'], ['templates',4,'.templates-page'], ['customusercontrols',3,'.custom-user-controls-page'], ['customxamlconditionals',3,'.xaml-conditional-page'], ['xamlresources',4,'.resources-page'], ['xamlstyles',2,'.styles-page']]
try {
  for (const [locale,width] of [['en-US',1440],['zh-CN',690]]) {
    const zh = locale === 'zh-CN'
    const page = await browser.newPage({ locale, viewport:{width,height:900}, reducedMotion:'reduce' })
    page.setDefaultTimeout(14000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    for (const [route,count,root] of entries) {
      await page.goto(url + route)
      const exp = page.locator('.page-view.active').locator(root).locator('.code-expander')
      await exp.nth(count-1).waitFor()
      assert.equal(await exp.count(),count,route)
      const notice = page.locator('.content-dialog-close[data-template-part=CloseButton]')
      if (await notice.isVisible()) await notice.click()
      for (const pane of await exp.all()) {
        const expandable = pane.locator('[aria-expanded=false]').first()
        await expandable.click()
        const content = pane.locator('.code-content')
        await content.waitFor()
        const initial = (await content.innerText()).trim()
        assert.ok(initial.length > 12, route)
        const cs = pane.getByText('C#', { exact:true })
        if (await cs.isVisible()) {
          await cs.click()
          await page.waitForFunction(initial => {
            const open = [...document.querySelectorAll('.page-view.active .code-expander .code-content')]
              .find(el => el.getBoundingClientRect().height > 0)
            return open?.innerText.trim().length > 12 && open.innerText.trim() !== initial
          }, initial)
        }
        await pane.locator('[aria-expanded=true]').first().click()
      }
    }
    await page.goto(url + 'scratchpad')
    const scratch = page.locator('.page-view.active .scratch-pad')
    await scratch.waitFor()
    const header = page.locator('.page-view.active .win-page-header-title')
    assert.equal((await header.innerText()).trim(),zh ? '\u8349\u7a3f\u677f' : 'Scratch Pad')
    const bounds = await scratch.evaluate(el => {
      const box = el.getBoundingClientRect(), scroller = el.closest('.scratch-pad-scroll').getBoundingClientRect()
      return {left:box.left-scroller.left,right:scroller.right-box.right,bottom:scroller.bottom-box.bottom}
    })
    assert.ok(bounds.left>=16 && bounds.right>=16 && bounds.bottom>=16,JSON.stringify(bounds))
    assert.deepEqual(errors,[])
    await page.close()
    console.log(locale + ': all 23 source panes expand with source; Scratch Pad title and insets verified')
  }
} finally { await browser.close(); server.httpServer.close() }
