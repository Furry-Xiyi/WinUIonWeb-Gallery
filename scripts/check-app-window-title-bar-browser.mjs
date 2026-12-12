import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const previewServer = process.env.GALLERY_TEST_URL ? null : await preview({
  preview: { host:'127.0.0.1', port:0 },
})
const url = process.env.GALLERY_TEST_URL ?? 'http://127.0.0.1:' + previewServer.httpServer.address().port + '/WinUIonWeb/#/appwindowtitlebar'
let browser
try {
  browser = await chromium.launch({ channel:'msedge', headless:true })
  for (const locale of ['en-US','zh-CN']) {
    const page = await browser.newPage({ locale, viewport:{ width:locale === 'zh-CN' ? 690 : 1440, height:900 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url)
    const root = page.locator('.app-window-title-bar-page')
    await root.waitFor()
    const notice = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await notice.isVisible()) await notice.click()
    const chinese = locale === 'zh-CN'
    assert.ok(await root.getByText(chinese ? /此 API 网页版无法实现/ : /This API is unavailable in the browser/).isVisible())
    const buttons = root.locator('button[data-titlebar-example]')
    assert.equal(await buttons.count(),3)
    assert.equal(await buttons.locator('xpath=self::*[@disabled]').count(),3)
    const colors = root.locator('.titlebar-color-selector')
    assert.equal(await colors.count(),12)
    const firstColumn = await colors.nth(0).boundingBox()
    const secondColumn = await colors.nth(6).boundingBox()
    assert.ok(firstColumn && secondColumn && secondColumn.x >= firstColumn.x + firstColumn.width,
      'the two native color groups occupy separate columns')
    const color = root.getByRole('button',{ name:chinese ? '背景色' : 'BackgroundColor', exact:true })
    await color.locator('.win-split-secondary-button').click()
    await page.locator('.win-color-picker:visible').first().waitFor({state:'visible',timeout:5000})
    assert.deepEqual(errors,[])
    console.log(locale+': three examples, native limitations, and interactive color picker')
    await page.close()
  }
} finally {
  await browser?.close()
  if (previewServer) await new Promise(resolve => previewServer.httpServer.close(resolve))
}





