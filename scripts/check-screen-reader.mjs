import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = `http://127.0.0.1:${server.httpServer.address().port}/WinUIonWeb/#/accessibilityscreenreader`
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const [locale, width] of [['en-US', 1440], ['zh-CN', 600]]) {
    const page = await browser.newPage({ locale, viewport: { width, height: 1000 } })
    const l = (en, zh) => locale === 'zh-CN' ? zh : en
    page.setDefaultTimeout(15000)
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url)
    const intro = page.locator('.content-dialog-close').first()
    if (await intro.isVisible()) await intro.click()
    const demo = page.locator('.screen-reader-page')
    await demo.getByRole('heading', { name: l('Screen Reader', '屏幕阅读器'), level: 1, exact: true }).waitFor()
    assert.equal(await demo.locator('.control-example-root').count(), 11)
    assert.equal(await demo.locator('.code-expander').count(), 11)
    assert.equal(await demo.getByRole('button', { name: l('Download survey', '下载问卷'), exact: true }).count(), 1)
    for (const [en, zh] of [['Name', '姓名'], ['Nickname', '昵称'], ['Email', '电子邮箱'], ['Searching Photos:', '搜索照片：']]) {
      assert.equal(await demo.getByRole('textbox', { name: l(en, zh), exact: true }).count(), 1)
    }
    const photoInput = demo.getByRole('textbox', { name: l('Searching Photos:', '搜索照片：'), exact: true })
    await photoInput.fill('test')
    assert.equal(await photoInput.inputValue(), 'test')
    const cache = demo.getByRole('checkbox', { name: l('Clear cache on exit', '退出时清除缓存'), exact: true })
    await cache.focus()
    await page.keyboard.press('Space')
    assert.equal(await cache.getAttribute('aria-checked'), 'true')
    const contacts = demo.getByRole('listbox', { name: l('Contacts', '联系人'), exact: true })
    assert.equal(await contacts.getByRole('option').count(), 4)
    const students = demo.getByRole('listbox', { name: l('Students', '学生'), exact: true })
    assert.equal(await students.getByRole('option').count(), 4)
    assert.equal(await demo.getByRole('listbox', { name: l('Shared with me', '与我共享'), exact: true }).getByRole('option').count(), 3)
    for (const [role, en, zh] of [
      ['navigation', 'Sample navigation', '示例导航'], ['search', 'Sample search', '示例搜索'],
      ['region', 'Sample main content', '示例主要内容'], ['complementary', 'Current viewers', '当前浏览者']
    ]) assert.equal(await demo.getByRole(role, { name: l(en, zh), exact: true }).count(), 1)
    assert.equal(await demo.getByRole('img', { name: l('Grapes', '葡萄'), exact: true }).count(), 1)
    assert.equal(await demo.locator('.win-image-host[aria-hidden=true]').count(), 1)
    await page.waitForFunction(() =>
      [...document.querySelectorAll('.screen-reader-page .win-image-host')].every(img => img.dataset.imageLoadState === 'ready'))
    const cols = await demo.locator('.screen-reader-landmarks').evaluate(el => getComputedStyle(el).display === 'flex' ? 1 : getComputedStyle(el).gridTemplateColumns.split(' ').length)
    assert.equal(cols, width >= 690 ? 3 : 1)
    const cdp = await page.context().newCDPSession(page)
    const { nodes } = await cdp.send('Accessibility.getFullAXTree')
    const named = (role, name) => nodes.find(node => !node.ignored && node.role?.value === role && node.name?.value === name)
    assert.equal(named('textbox', l('Email', '电子邮箱'))?.description?.value, 'test@example.com')
    assert.equal(named('CheckBox', l('Clear cache on exit', '退出时清除缓存'))?.description?.value ??
      named('checkbox', l('Clear cache on exit', '退出时清除缓存'))?.description?.value,
    l('Deletes all cached items when closing the browser. This includes cookies, images, and browsing history.', '关闭浏览器时删除缓存项目，包括 Cookie、图片和浏览历史。'))
    await demo.locator('.code-expander .win-expander-header').first().click()
    await demo.getByText(/Button Content="Download survey"/).first().waitFor()
    assert.deepEqual(errors, [])
    await page.close()
    console.log(`${locale}: 11 source expanders, browser AX names/descriptions, live input/checkbox, landmarks, loaded images, and responsive layout passed`)
  }
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
