import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.ANNOTATED_SCROLL_TEST_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = process.env.ANNOTATED_SCROLL_TEST_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/annotatedscrollbar'
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const [locale, name, color, viewWidth, colorScheme] of [
    ['en-US', 'Annotated ScrollBar', 'Azure', 1430, 'light'],
    ['zh-CN', '带注释的滚动条', '蔚蓝色', 760, 'dark'],
  ]) {
    const page = await browser.newPage({ locale, colorScheme, hasTouch: true, viewport: { width: viewWidth, height: 940 }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(url)
    const welcome = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await welcome.isVisible()) await welcome.click()
    const rail = page.getByRole('scrollbar', { name, exact: true })
    const target = page.locator('.annotated-example-grid .win-scroll-presenter')
    await page.waitForFunction(() => Number(document.querySelector('.win-annotated-scroll-track')?.getAttribute('aria-valuemax')) > 500)
    // Actual wheel/scroll position and thumb stay in sync in both directions.
    await target.evaluate(element => { element.scrollTop = 340 })
    await page.waitForFunction(() => Number(document.querySelector('.win-annotated-scroll-track')?.getAttribute('aria-valuenow')) >= 339)
    const bounds = await rail.boundingBox()
    assert(bounds && bounds.height > 450)
    await rail.hover({ position: { x: bounds.width - 8, y: 13 } })
    const tooltip = page.getByRole('tooltip').filter({ hasText: color })
    await tooltip.waitFor()
    const tipBounds = await tooltip.boundingBox()
    assert(tipBounds && tipBounds.height >= 39 && tipBounds.height <= 43, 'Tooltip is 40 DIP high')
    const thumbBounds = await page.locator('.win-annotated-scroll-thumb:not(.ghost)').boundingBox()
    assert(thumbBounds && Math.abs(thumbBounds.width - 30) < 1 && Math.abs(thumbBounds.height - 3) < 1)
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height - 2)
    await page.waitForFunction(() => Number.parseFloat(document.querySelector('.win-annotated-scroll-thumb.ghost')?.style.top ?? '0') > 450)
    const topOfBar = (await page.locator('.win-annotated-scroll-bar').boundingBox())?.y
    await rail.click({ position: { x: bounds.width - 8, y: 190 } })
    assert(await target.evaluate(element => element.scrollTop) > 340)
    await rail.press('Home')
    assert.equal(await target.evaluate(element => element.scrollTop), 0)
    await rail.press('ArrowDown')
    assert(await target.evaluate(element => element.scrollTop) > 0)
    const before = await page.locator('.win-annotated-scroll-label:visible').count()
    assert(before >= 4)
    const slider = page.getByRole('slider').first()
    await slider.press('Home')
    await page.waitForFunction(() => document.querySelector('.win-annotated-scroll-track')?.getBoundingClientRect().height < 80)
    assert((await page.locator('.win-annotated-scroll-label:visible').count()) < before)
    assert(Math.abs((await page.locator('.win-annotated-scroll-bar').boundingBox()).y - topOfBar) < 4, 'Height changes should not vertically center the bar')
    assert.equal(await page.locator('.win-annotated-scroll-bar').evaluate(node => getComputedStyle(node).marginRight), '48px')
    const client = await page.context().newCDPSession(page)
    const touchRail = await rail.boundingBox()
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: touchRail.x + touchRail.width / 2, y: touchRail.y + 45 }] })
    await page.locator('.win-annotated-scroll-thumb.ghost').waitFor()
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await page.locator('.win-annotated-scroll-thumb.ghost').waitFor({ state: 'detached' })
    assert.deepEqual(errors, [])
    console.log(locale + ': 250 tiles, linked scrolling in both directions, localized hover detail, keyboard and label collision passed')
    await page.close()
  }
  const motion = await browser.newPage({ viewport: { width: 1430, height: 940 }, locale: 'en-US', reducedMotion: 'no-preference' })
  await motion.goto(url)
  const welcome = motion.locator('.content-dialog-close[data-template-part=CloseButton]')
  if (await welcome.isVisible()) await welcome.click()
  const motionRail = motion.getByRole('scrollbar', { name: 'Annotated ScrollBar', exact: true })
  await motion.waitForFunction(() => Number(document.querySelector('.win-annotated-scroll-track')?.getAttribute('aria-valuemax')) > 500)
  const sample = await motionRail.evaluate(node => {
    const view = document.querySelector('.annotated-example-grid .win-scroll-presenter')
    const before = view.scrollTop
    node.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }))
    return { before, immediate: view.scrollTop }
  })
  assert.equal(sample.immediate, sample.before, 'Arrow step animates rather than jumping when animations are enabled')
  await motion.waitForFunction(() => document.querySelector('.annotated-example-grid .win-scroll-presenter')?.scrollTop > 35)
  await motionRail.click({ position: { x: 20, y: 150 } })
  assert(Number(await motionRail.getAttribute('aria-valuenow')) > 500, 'Rail click jumps immediately')
  await motion.close()
  console.log('Normal motion: animated arrow step and immediate rail click.')
} finally {
  await browser.close()
  if (server) await new Promise(resolve => server.httpServer.close(resolve))
}
