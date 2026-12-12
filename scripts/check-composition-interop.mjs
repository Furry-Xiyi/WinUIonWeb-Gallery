import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.COMPOSITION_TEST_URL ? null : await preview({ preview: { host:'127.0.0.1', port:0 } })
const base = process.env.COMPOSITION_TEST_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const chinese of [false, true]) {
    const page = await browser.newPage({ locale: chinese ? 'zh-CN' : 'en-US', viewport: { width: chinese ? 690 : 1500, height: 1000 } })
    page.setDefaultTimeout(12000)
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const open = async route => {
      await page.goto(base + '#/' + route)
      const modal = page.locator('.content-dialog-close[data-template-part=CloseButton]')
      if (await modal.isVisible()) await modal.click()
    }
    const translate = (en, zh) => chinese ? zh : en
    const slider = (en, zh) => page.getByRole('slider', { name: translate(en, zh), exact: true })
    const css = (selector, property) => page.locator(selector).evaluate((el, name) => getComputedStyle(el)[name], property)

    await open('composition')
    await page.getByText(translate('Get and transform the Visual backing a XAML element', '获取 XAML 元素的视觉对象'), { exact: true }).waitFor()
    assert.equal(await page.locator('.composition-page .control-example-header').count(), 4)
    const oldTranslation = await css('.composition-element', 'transform')
    await slider('Translation X', 'X 轴平移').press('End')
    assert.notEqual(await css('.composition-element', 'transform'), oldTranslation)
    const oldAnchor = await css('.composition-child', 'transform')
    await slider('AnchorPoint X', '锚点 X').press('Home')
    assert.notEqual(await css('.composition-child', 'transform'), oldAnchor)
    const oldScale = await css('.composition-matrix', 'transform')
    await slider('Horizontal scale', '水平缩放').press('End')
    assert.notEqual(await css('.composition-matrix', 'transform'), oldScale)
    await slider('Top and bottom inset', '上下内缩').press('End')
    assert.match(await css('.composition-clip', 'clipPath'), /40px/)

    await open('xamlcompinterop')
    await page.getByText(translate('Use a natural motion composition animation on a UIElement', '在 UIElement 上使用自然运动合成动画'), { exact: true }).waitFor()
    assert.equal(await page.locator('.animation-interop-page .control-example-header').count(), 5)
    assert.equal(await page.locator('.interop-orbit-button').count(), 8)
    const square = page.locator('.interop-square')
    const positions = await page.locator('.interop-linked').evaluate(el => {
      const host = el.getBoundingClientRect()
      return ['.interop-square', '.interop-circle'].map(selector => {
        const r = el.querySelector(selector).getBoundingClientRect()
        return ((r.left + r.width / 2) - host.left) / host.width
      })
    })
    assert.ok(Math.abs(positions[0] - .25) < .015 && Math.abs(positions[1] - .75) < .015, positions.join(','))
    await square.scrollIntoViewIfNeeded()
    await page.mouse.move(0, 0)
    await square.hover()
    await page.waitForFunction(() => {
      const rect = new DOMMatrix(getComputedStyle(document.querySelector('.interop-square')).transform)
      const ellipse = new DOMMatrix(getComputedStyle(document.querySelector('.interop-circle')).transform)
      return rect.a > 1.4 && ellipse.a < .75 && Math.abs(rect.a * ellipse.a - 1) < .01
    })
    const natural = page.locator('.interop-natural')
    await natural.focus()
    await page.waitForFunction(() => new DOMMatrix(getComputedStyle(document.querySelector('.interop-natural')).transform).a > 1.4)
    await page.locator('.interop-stack-button').first().scrollIntoViewIfNeeded()
    await page.mouse.move(0, 0)
    await page.locator('.interop-stack-button').first().hover()
    await page.waitForFunction(() => new DOMMatrix(getComputedStyle(document.querySelectorAll('.interop-stack-position')[1]).transform).f > 20)
    assert.equal(await css('.interop-natural', 'transformOrigin'), '0px 0px')
    const orbitPoints = await page.locator('.interop-orbit-button').evaluateAll(buttons => buttons.map(el => el.offsetLeft + ':' + el.offsetTop))
    assert.equal(new Set(orbitPoints).size, 8)
    const oldRadius = await page.locator('.interop-orbit').evaluate(el => el.clientHeight)
    await slider('Change radius', '改变半径').press('End')
    assert.ok(await page.locator('.interop-orbit').evaluate(el => el.clientHeight) > oldRadius)
    const oldFont = await css('.interop-offset-text', 'fontSize')
    await slider('Change font size', '改变字号').press('End')
    assert.notEqual(await css('.interop-offset-text', 'fontSize'), oldFont)
    const textElement = page.locator('.interop-offset-text')
    await textElement.scrollIntoViewIfNeeded()
    await page.locator('.interop-offset-popup:visible').waitFor()
    if (!chinese) {
      await page.waitForFunction(() => {
        const target = document.querySelector('.interop-offset-text').getBoundingClientRect()
        const popup = document.querySelector('.interop-offset-popup').getBoundingClientRect()
        return popup.left >= target.right && Math.abs((popup.top + popup.height / 2) - (target.top + target.height / 2)) < 3
      })
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log((chinese ? 'zh-CN' : 'en-US') + ': 4 Composition and 5 Animation interop cards; live transforms, reciprocal scaling, orbit and responsive text.')
  }
} finally {
  await browser.close()
  server?.httpServer.close()
}
