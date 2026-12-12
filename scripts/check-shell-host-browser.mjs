import { preview } from 'vite'
import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage({ locale: 'en-US' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.addInitScript(() => {
    const calls = []
    Object.assign(window, {
      shellCalls: calls,
      winUIOnWebDesktop: {
        Platform: 'win32',
        GetCapabilities: async () => ({
          Notifications: true,
          NotificationFeatures: { HeroImage: true, Sound: true, Progress: true, Controls: true },
          Badges: true, BadgeDot: false, BadgeGlyphs: true, JumpList: true,
        }),
        ShowNotification: async options => { calls.push(['notification', options]); return true },
        SetBadge: async count => { calls.push(['count', count]); return true },
        SetBadgeGlyph: async glyph => { calls.push(['glyph', glyph]); return true },
        ClearBadge: async () => true,
        SetJumpList: async tasks => { calls.push(['tasks', tasks]); return true },
      },
    })
  })
  const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/'
  const calls = () => page.evaluate(() => window.shellCalls)
  const open = async route => {
    await page.goto(base + route)
    const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if (await welcome.isVisible()) await welcome.click()
  }
  const button = name => page.getByRole('button', { name, exact: true })
  await open('appnotification')
  await button('Show notification').click({ timeout: 8000 })
  await page.waitForFunction(() => window.shellCalls.some(([name]) => name === 'notification'))
  assert.equal((await calls()).find(([name]) => name === 'notification')[1].LaunchUrl, '#/appnotification')

  await open('badgenotificationmanager')
  await button('Set badge as count').click({ timeout: 8000 })
  await page.waitForFunction(() => window.shellCalls.some(([name]) => name === 'count'))
  await button('Set badge glyph').click({ timeout: 8000 })
  await page.waitForFunction(() => window.shellCalls.some(([name]) => name === 'glyph'))
  assert.deepEqual((await calls()).slice(-2), [['count', 5], ['glyph', 'Activity']])

  await open('jumplist')
  await button('Add sample tasks').click({ timeout: 8000 })
  await page.waitForFunction(() => window.shellCalls.some(([name]) => name === 'tasks'))
  assert.deepEqual((await calls()).find(([name]) => name === 'tasks')[1].map(task => task.Route),
    ['#/home', '#/appnotification', '#/badgenotificationmanager'])
  assert.deepEqual(errors, [])
  console.log('Production Gallery pages dispatch notification, badge count/glyph, and JumpList to a simulated native host.')
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
