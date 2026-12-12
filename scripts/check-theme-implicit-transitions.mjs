
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({preview:{host:'127.0.0.1',port:0}})
const b = await chromium.launch({channel:'msedge'})
const url = process.env.TRANSITIONS_TEST_URL ?? 'http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/'
try {
  for (const locale of ['en-US', 'zh-CN']) {
    const zh = locale === 'zh-CN'
    const t = (en, cn) => zh ? cn : en
    const page = await b.newPage({ locale, viewport:{width:1400,height:1000} })
    page.setDefaultTimeout(10000)
    await page.addInitScript(() => {
      window.themeMotionMeasurements = []
      const animate = Element.prototype.animate
      Element.prototype.animate = function (frames, options) {
        if (this.matches('.theme-transition-popup, .theme-reposition-grid .win-rectangle, .theme-content-refresh .win-list-item, [data-entrance-added]'))
          window.themeMotionMeasurements.push({ selector: this.className, frames, options })
        return animate.call(this, frames, options)
      }
    })
    const measurements = () => page.evaluate(() => window.themeMotionMeasurements)
    const errors=[]; page.on('pageerror', e => errors.push(e.message))
    const card = (i) => page.locator('.control-example-root').nth(i)
    const btn = (en, cn) => page.getByRole('button',{name:t(en,cn),exact:true})
    const target = (name) => page.locator('[data-implicit-target="'+name+'"]')
    async function initial(route, expected) {
      await page.goto(url + route)
      const modal = page.locator('.content-dialog-close').first()
      if (await modal.isVisible()) await modal.click()
      await page.waitForFunction(count => document.querySelectorAll(".control-example-root").length === count, expected)
      await card(expected - 1).waitFor()
      assert.equal(await page.locator('.control-example-root').count(),expected)
      assert.equal(await page.locator('.code-expander').count(),expected)
    }
    await initial('implicittransition', 6)
    const measured = await target('opacity').evaluate(x => {
      const style = getComputedStyle(x)
      const box = x.getBoundingClientRect()
      return { width:box.width,height:box.height, margin:style.marginLeft, easing:style.transitionTimingFunction, duration:style.transitionDuration }
    })
    assert.deepEqual(measured, { width:50,height:50,margin:'45px',easing:'cubic-bezier(0.8, 0, 0.2, 1)',duration:'0.3s' })
    assert.equal(await card(0).evaluate(x => getComputedStyle(x).marginTop), '16px')
    assert.equal(await page.locator('.implicit-brush').evaluate(x => getComputedStyle(x).transitionDuration), '0.15s')
    assert.equal(await page.locator('.implicit-brush').evaluate(x => getComputedStyle(x).transitionTimingFunction), 'linear')
    const opacity = card(0).locator('input').first()
    await opacity.fill('0.8')
    await opacity.press('Enter')
    await btn('Set Opacity','设置不透明度').click()
    await page.waitForFunction(() => Number(getComputedStyle(document.querySelector('[data-implicit-target="opacity"]')).opacity) === 0.8)
    await btn('Set Rotation','设置旋转').click()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-implicit-target="rotation"]')).transform.startsWith('matrix(0.707'))
    await btn('Set Scale to (2.0, 2.0, 2.0)','将缩放设为 (2.0, 2.0, 2.0)').click()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-implicit-target="scale"]')).transform === 'matrix3d(2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 1)')
    await btn('Set Translation to (100, 100, 100)','将平移设为 (100, 100, 100)').click()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-implicit-target="translation"]')).getPropertyValue('--implicit-translationz').trim() === '100px')
    await btn('Change Background Color','更改背景颜色').click()
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.implicit-brush')).backgroundColor === 'rgb(255, 255, 0)')
    const initialTheme = await page.locator('.implicit-theme').evaluate(x=>getComputedStyle(x).backgroundColor)
    await btn('Change Theme','更改主题').click()
    await page.waitForFunction(old => getComputedStyle(document.querySelector('.implicit-theme')).backgroundColor !== old,initialTheme)
    await initial('themetransition',5)
    await btn('Add five','添加五个').click()
    assert.equal(await page.locator('[data-entrance-added]').count(),10)
    assert.equal(await page.locator('[data-entrance-added="true"]').count(),5)
    const entrances = (await measurements()).filter(r=>r.options.duration===667).slice(-5)
    assert.equal(entrances.length,5)
    for (const [i, motion] of entrances.entries()) {
      assert.equal(motion.options.delay, i*35)
      assert.deepEqual(motion.frames.translate, ['0px 28px','0px 0px'])
    }
    assert.equal((await page.locator('[data-entrance-added="true"]').first().boundingBox()).width,50)
    await btn('Clear all','全部清除').click()
    assert.equal(await page.locator('[data-entrance-added]').count(),0)
    const blue = page.locator('.theme-reposition-grid .win-rectangle').last()
    const x = (await blue.boundingBox()).x
    await btn('Reposition','重新定位').click()
    await page.waitForFunction(start => document.querySelector('.theme-reposition-grid .win-rectangle:last-child').getBoundingClientRect().left < start - 70,x)
    await btn('Refresh data','刷新数据').click()
    await page.getByText(t('Updated content 4','已更新内容 4'),{exact:true}).waitFor()
    await btn('Add and Del','添加并删除').click()
    await page.getByText(t('New Item 10','新项 10'),{exact:true}).waitFor()
    await btn('Show Popup','显示弹出窗口').click()
    await btn('Close Popup','关闭弹出窗口').click()
    await page.locator('.theme-transition-popup').waitFor({state:'hidden'})
    await page.waitForFunction(button => document.activeElement === button, await btn('Show Popup','显示弹出窗口').elementHandle())
    const recorded = await measurements()
    assert(recorded.some(r=>r.options.duration===367 && r.frames.translate?.[0]?.startsWith('85')))
    assert(recorded.some(r=>r.options.duration===500 && r.frames.translate?.[0]==='0px 28px'))
    assert(recorded.some(r=>r.options.duration===170 && r.options.delay===50))
    assert(recorded.some(r=>r.options.duration===367 && r.frames.translate?.[0]==='0px 40px'))
    assert(recorded.some(r=>r.options.duration===83 && r.options.delay===83 && r.frames.opacity?.[0]===0))
    assert(recorded.some(r=>r.options.duration===83 && r.frames.opacity?.[1]===0))
    assert.deepEqual(errors,[])
    await page.close()
    console.log(locale + ': all 11 transition examples, source panes, and popup focus passed')
  }
} finally { await b.close(); await new Promise(resolve => server.httpServer.close(resolve)) }
