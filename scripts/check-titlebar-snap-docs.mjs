import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host:'127.0.0.1', port:0 } })
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
let browser
try {
  browser = await chromium.launch({ channel:'msedge', headless:true })
  for (const [locale, heading, bridge] of [
    ['en-US', 'Windows 11 Snap Layouts with custom caption buttons', 'Electron bridge and Win32 message flow'],
    ['zh-CN', '自定义标题栏接入 Windows 11 原生贴靠布局', 'Electron 桥接与 Win32 消息流程'],
  ]) {
    const page = await browser.newPage({locale})
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(base + '#/titlebar')
    const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if (await welcome.isVisible()) await welcome.click()
    const section = page.locator('.titlebar-snap-layouts')
    await section.getByText(heading, {exact:true}).waitFor()
    const anchor = section.getByRole('link')
    assert.equal(await anchor.getAttribute('href'), 'https://learn.microsoft.com/windows/apps/desktop/modernize/ui/apply-snap-layout-menu')
    await section.getByText(bridge, {exact:true}).click()
    const code = section.locator('.snap-host-code')
    await code.waitFor()
    assert.match(await code.textContent(), /SubscribeCaptionButtonAction/)
    assert.match(await code.textContent(), /HTTRANSPARENT/)
    assert.match(await code.textContent(), /HTMAXBUTTON/)
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('TitleBar developer Snap documentation and code expander passed in English and Chinese.')
} finally {
  await browser?.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
