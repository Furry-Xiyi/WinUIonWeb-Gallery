import { preview } from 'vite'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({channel:'msedge',headless:true})
try {
  const page=await browser.newPage({locale:'en-US'})
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/tabview')
  const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if(await welcome.isVisible())await welcome.click()
  const launch=page.getByRole('button',{name:'Click here to launch the sample'})
  const [popup]=await Promise.all([page.waitForEvent('popup'),launch.click()])
  await popup.locator('.tabview-window-tabs [role="tab"]').first().waitFor()
  assert.equal(await popup.locator('[data-titlebar-caption-button]').count(),0)
  assert.equal(await popup.locator('.tabview-window-drag-region').count(),1)
  assert.equal(await popup.locator('.tabview-window-tabs [role="tab"]').count(),3)
  console.log('Browser TabView popup and opening-tab transfer pass; no Electron caption.')
} finally {await browser.close(); await new Promise(resolve=>server.httpServer.close(resolve))}
