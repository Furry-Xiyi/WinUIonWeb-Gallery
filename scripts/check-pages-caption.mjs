import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ base:'/WinUIonWeb-Gallery/', build: { outDir:process.env.GALLERY_PAGES_TEST_DIR }, preview:{host:'127.0.0.1',port:0} })
const browser = await chromium.launch({ channel:'msedge' })
try {
 const url='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb-Gallery/'
 const p=await browser.newPage({viewport:{width:1440,height:950}})
 await p.goto(url)
 await p.locator('.content-dialog-close').first().click()
 await p.locator('.gallery-titlebar').waitFor()
 assert.equal(await p.locator('[data-titlebar-caption-button]').count(),0)
 assert.ok(await p.locator('.gallery-titlebar .win-titlebar-pane-toggle-button').isVisible())
 console.log('GitHub Pages uses its own base and no system caption controls')
} finally {await browser.close(); server.httpServer.closeAllConnections(); await new Promise(r=>server.httpServer.close(r))}
