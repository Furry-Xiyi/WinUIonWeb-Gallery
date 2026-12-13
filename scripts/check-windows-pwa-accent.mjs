import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const profile = await mkdtemp(path.join(os.tmpdir(), 'wow-pwa-test-'))
let context
let session
let installed = false
const accent = () => {
  const el = document.createElement('span')
  el.style.color = 'AccentColor'
  document.body.appendChild(el)
  const color = getComputedStyle(el).color
  el.remove()
  return { color, accent: document.documentElement.style.getPropertyValue('--winui-system-accent-color'),
    cssDark: document.documentElement.style.getPropertyValue('--winui-system-accent-color-dark'),
    mode: ['standalone','window-controls-overlay','browser'].find(x => matchMedia('(display-mode: ' + x + ')').matches) }
}
try {
  context = await chromium.launchPersistentContext(profile, {
    ...(process.env.PWA_BROWSER_PATH ? { executablePath: process.env.PWA_BROWSER_PATH } : { channel: process.env.PWA_BROWSER_CHANNEL ?? 'msedge' }),
    headless: process.env.PWA_VISIBLE !== '1',
    args: ['--no-first-run', '--disable-sync', '--disable-background-networking', '--window-position=-2500,-2500', '--window-size=420,300'],
  })
  const page = context.pages()[0] ?? await context.newPage()
  await page.goto(base + '#/button')
  const manifest = page.locator('link[rel="manifest"]')
  await manifest.waitFor({ state: 'attached' })
  session = await context.newCDPSession(page)
  const list = await session.send('Page.getAppManifest')
  assert.equal(list.errors.some(error => error.critical), false, JSON.stringify(list.errors))
  const contents = JSON.parse(list.data)
  assert.equal(contents.start_url, base)
  assert.equal(new URL(contents.id ?? contents.start_url, base).href, base)
  assert.equal(new URL(contents.scope ?? './', base).href, base)
  const before = await page.evaluate(accent)
  console.log('Before PWA install:', before)

  await session.send('PWA.install', { manifestId: base, installUrlOrBundleUrl: base })
  installed = true
  await session.send('PWA.changeAppUserSettings', { manifestId: base, displayMode: 'standalone' })
  const launched = await session.send('PWA.launch', { manifestId: base, url: base + '#/button' })
  console.log('PWA launch target:', launched)
  let pwa
  for (let i = 0; i < 25 && !pwa; i++) {
    for (const candidate of context.pages()) {
      if (!candidate.url().startsWith(base)) continue
      if (await candidate.evaluate(() => matchMedia('(display-mode: standalone), (display-mode: window-controls-overlay)').matches).catch(() => false)) {
        pwa = candidate
        break
      }
    }
    if (!pwa) await new Promise(resolve => setTimeout(resolve, 400))
  }
  assert.ok(pwa, 'Browser did not open the installed app in standalone mode')
  await pwa.waitForFunction(() => document.documentElement.style.getPropertyValue('--winui-system-accent-color'))
  const after = await pwa.evaluate(accent)
  console.log('Installed PWA:', after)
  assert.ok(['standalone', 'window-controls-overlay'].includes(after.mode), JSON.stringify(after))
  assert.equal(after.accent, after.color, 'Gallery uses the color exposed in the installed window')
  if (process.env.WOW_PWA_EXPECT_ACCENT) assert.equal(after.color, process.env.WOW_PWA_EXPECT_ACCENT)
} finally {
  try {
    if (installed) await session.send('PWA.uninstall', { manifestId: base })
  } finally {
    await context?.close()
    server.httpServer.closeAllConnections()
    server.httpServer.close()
    // The only deleted path is the temp profile created by this run.
    if (path.dirname(profile) === path.resolve(os.tmpdir()) && path.basename(profile).startsWith('wow-pwa-test-'))
      await rm(profile, { recursive: true, force: true, maxRetries: 3 })
  }
}
