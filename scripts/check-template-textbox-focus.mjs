
import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview:{ host:'127.0.0.1', port:0 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/'
const browser = await chromium.launch({ channel:'msedge' })
try {
  for (const theme of ['light','dark']) {
    const page = await browser.newPage({ colorScheme:theme, viewport:{width:1280,height:900}, reducedMotion:'reduce' })
    await page.addInitScript(theme => localStorage.setItem('winui-theme-setting', theme), theme)
    await page.goto(url+'templates')
    const field = page.locator('.templates-content-element input')
    await field.waitFor()
    const notice = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await notice.isVisible()) await notice.click()
    const inspect = () => field.evaluate(el => {
      const root = el.closest('.win-textbox')
      const part = root.querySelector('.win-textbox-focus-border')
      return [el === document.activeElement, getComputedStyle(part).display, root.querySelectorAll('.win-textbox-clear-button').length]
    })
    await field.click()
    await page.keyboard.type('test')
    assert.equal(await field.inputValue(),'test')
    assert.deepEqual(await inspect(),[true,'none',0])
    await page.keyboard.press('Shift+Tab')
    assert.equal((await inspect())[0],false)
    await page.keyboard.press('Tab')
    assert.deepEqual(await inspect(),[true,'none',0])
    assert.equal(await field.evaluate(el => {
      let parent = el.closest('.win-textbox').parentElement
      while (parent && !parent.classList.contains('templates-textbox')) {
        if (getComputedStyle(parent).borderTopWidth === '2px' && getComputedStyle(parent).borderBottomWidth === '2px') return true
        parent = parent.parentElement
      }
      return false
    }),true,'custom outer border still visible')

    await page.goto(url+'binding')
    const defaultField=page.locator('.one-way-example input').first()
    await defaultField.click()
    assert.equal(await defaultField.evaluate(el=>getComputedStyle(el.closest('.win-textbox').querySelector('.win-textbox-focus-border')).display),'block')
    await page.close()
    console.log(theme+': mouse/keyboard focus, input, custom border and stock TextBox verified')
  }
} finally { await browser.close(); server.httpServer.close() }

