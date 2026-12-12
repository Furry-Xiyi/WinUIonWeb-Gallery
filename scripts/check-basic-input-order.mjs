import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base = process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser = await chromium.launch({ headless: true, channel: process.env.INPUT_BROWSER_CHANNEL ?? 'msedge' })

// WinUI Gallery commit 07ff476: MainWindow preserves BasicInput JSON order,
// while SectionPage explicitly sorts the same entries by their titles.
const navOrder = {
  'en-US': ['Button', 'DropDownButton', 'HyperlinkButton', 'RepeatButton', 'ToggleButton', 'SplitButton', 'ToggleSplitButton', 'CheckBox', 'ColorPicker', 'ComboBox', 'RadioButton', 'RatingControl', 'Slider', 'ToggleSwitch'],
  'zh-CN': ['按钮', '下拉按钮', '超链接按钮', '重复按钮', '切换按钮', '拆分按钮', '切换拆分按钮', '复选框', '颜色选取器', '组合框', '单选按钮', '评级控件', '滑块', '切换开关']
}
const sectionOrder = ['Button', 'CheckBox', 'ColorPicker', 'ComboBox', 'DropDownButton', 'HyperlinkButton', 'RadioButton', 'RatingControl', 'RepeatButton', 'Slider', 'SplitButton', 'ToggleButton', 'ToggleSplitButton', 'ToggleSwitch']
try {
  for (const locale of ['en-US', 'zh-CN']) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, locale })
    await page.addInitScript(() => localStorage.setItem('winui-nav-position', 'Left'))
    await page.goto(base + '#/buttons')
    const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if (await welcome.isVisible()) await welcome.click()
    const nav = page.locator('.win-nav-group').filter({ has: page.locator('.win-nav-group-header.is-selected') }).first()
    await nav.waitFor()
    const children = nav.locator('.win-nav-group-child .label')
    assert.deepEqual((await children.allTextContents()).map(title => title.trim()), navOrder[locale], locale)
    if (locale === 'en-US') {
      const cards = page.locator('.gallery-section-page .gallery-control-item-title')
      await cards.first().waitFor()
      assert.deepEqual((await cards.allTextContents()).map(title => title.trim()), sectionOrder)
    }
    await page.close()
  }
} finally {
  await browser.close()
}
console.log('Basic input matches WinUI Gallery: catalog order in navigation, alphabetic section cards.')

