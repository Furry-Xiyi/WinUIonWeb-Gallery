
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const routes = [...(await readFile(new URL('../src/gallery/router.ts', import.meta.url), 'utf8'))
  .matchAll(/^\s+(\w+): \(\) => import\('\.\/pages\//gm)].map(match => match[1]).filter(route => route !== 'component')
routes.push('search')

const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser
try {
  browser = await chromium.launch({ channel: process.env.INPUT_BROWSER_CHANNEL ?? 'msedge', headless: true })
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1400, height: 940 } })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
  const errors = []
  page.on('pageerror', error => errors.push(page.url() + ': ' + error.message))
  page.on('console', message => {
    if (message.type() === 'error' && /TypeError|ReferenceError|SyntaxError|Failed to fetch dynamically imported module/.test(message.text())) errors.push(page.url() + ': ' + message.text())
  })
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]').first()
  await welcome.click({ timeout: 20000 })
  const app = page.locator('#app')
  assert.match(await page.title(), /WinUI on Web/)
  const registered = await app.evaluate(node => {
    const components = node.__vue_app__?._context.components
    return ['Button', 'ScrollViewer', 'NavigationView', 'ControlExample'].every(name => Boolean(components?.[name]))
  })
  assert(registered, 'Gallery and installed library components are both registered')
  for (const route of routes) {
    await page.evaluate(async route => {
      const router = document.querySelector('#app').__vue_app__.config.globalProperties.$router
      const result = await router.push('/' + route)
      if (result && result.type !== 16) throw result
      if (router.currentRoute.value.name !== route) throw new Error('Router did not reach ' + route)
    }, route)
    await page.waitForTimeout(35)
  }
  assert.deepEqual(errors, [])
  console.log('Packed-library production Gallery loaded ' + routes.length + ' routes without runtime errors.')
} finally {
  await browser?.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}

