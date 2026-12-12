
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview:{ host:'127.0.0.1', port:0 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/'
const browser = await chromium.launch({ channel:'msedge' })
try {
  for (const [theme, locale] of [['light','en-US'], ['dark','zh-CN']]) {
    const page = await browser.newPage({ locale, colorScheme:theme, viewport:{width:1440,height:900}, reducedMotion:'reduce' })
    await page.addInitScript(theme => localStorage.setItem('winui-theme-setting', theme), theme)
    await page.goto(url+'accessibilitycolorcontrast')
    const notice = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await notice.isVisible()) await notice.click()
    const inputs = page.locator('.inline-color-picker input')
    await inputs.nth(1).waitFor()
    for (const width of [1440, 1050, 900, 742, 701, 620, 500, 440, 360, 320]) {
      await page.setViewportSize({ width, height:900 })
      // Wait for both NavigationView and the CSS container query to settle.
      await page.waitForFunction(() => [...document.querySelectorAll('.inline-color-picker input')].every(el => {
        const box = el.closest('.win-textbox').getBoundingClientRect()
        const host = el.closest('.contrast-checker').getBoundingClientRect()
        return box.width >= 119.5 && box.right <= host.right + 1
      }), null, {timeout:5000})
      const stats = await inputs.evaluateAll(fields => fields.map(el => {
        const r = el.getBoundingClientRect()
        return { x:r.x, top:r.top, right:r.right, width:r.width }
      }))
      assert.ok(stats.every(box=>box.width >= 100), JSON.stringify({ width,stats }))
      if(Math.abs(stats[0].top-stats[1].top)<1) assert.ok(stats[0].right<=stats[1].x)
    }
    await inputs.first().fill('#888888')
    await page.waitForFunction(()=>document.querySelector('.contrast-ratio')?.textContent.trim() === '3.54:1')
    await page.setViewportSize({width:1240,height:900})
    await page.goto(url+'expander')
    const example = page.locator('.page-view.active .example-display .win-expander').first()
    const code = page.locator('.page-view.active .code-expander').first()
    await code.waitFor()
    for (const exp of [example, code]) {
      const button=exp.locator('.win-expander-header')
      if ((await button.getAttribute('aria-expanded'))!=='true') await button.click()
      await exp.locator('.win-expander-content').waitFor()
    }
    const paints = el => {
      const fill = selector => getComputedStyle(el.querySelector(selector)).backgroundColor
      return [getComputedStyle(el).backgroundColor, fill('.win-expander-header'), fill('.win-expander-content')]
    }
    await page.mouse.move(0,0)
    await page.waitForFunction(() => !document.querySelector('.code-expander .win-expander-header:hover'))
    assert.deepEqual(await code.evaluate(paints),await example.evaluate(paints),'code Expander uses stock background colors')
    await page.close()
    console.log(theme+' '+locale+': 320–1440 px contrast editors and both stock Expander paints passed')
  }
} finally { await browser.close(); server.httpServer.close() }

