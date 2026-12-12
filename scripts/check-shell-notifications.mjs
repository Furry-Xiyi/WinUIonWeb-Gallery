import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.SHELL_CHECK_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = process.env.SHELL_CHECK_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
let browser
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true })
  for (const [locale, scrolling, cards] of [
    ['en-US', 'Scrolling', ['App notifications', 'Badge notifications']],
    ['zh-CN', '滚动', ['应用通知', '徽章通知']],
  ]) {
    const context = await browser.newContext({ locale, viewport: { width: 1500, height: 950 } })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => { localStorage.setItem('winui-nav-position', 'Left') })
    await page.goto(base + '#/shell')
    const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if (await welcome.isVisible()) await welcome.click()
    const headers = page.locator('.win-nav-group-header .label')
    await headers.first().waitFor()
    const groups = (await headers.allTextContents()).map(text => text.trim())
    assert.ok(groups.includes(scrolling), groups.join(','))
    assert.equal(groups[groups.indexOf(scrolling) + 1], locale === 'en-US' ? 'Shell' : '系统外壳')
    const items = page.locator('.gallery-section-page .gallery-control-item-title')
    await items.first().waitFor()
    assert.deepEqual((await items.allTextContents()).map(text => text.trim()), cards)
    await items.first().click()
    await page.locator('.app-notification-page').waitFor()
    await page.locator('.win-page-header-title').filter({ hasText: cards[0] }).waitFor()
    assert.equal(await page.locator('.app-notification-page button:disabled').count() >= 2, true)
    if (locale === 'en-US') {
      assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0)
      await context.grantPermissions(['notifications'])
      for (const button of ['Show notification', 'Show informational notification with a logo', 'Show visual notification with a hero image']) {
        await page.getByRole('button', { name: button, exact: true }).click()
      }
      await page.waitForFunction(async () => (await (await navigator.serviceWorker.getRegistration())?.getNotifications())?.length === 3)
      const notifications = await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.getRegistration()
        const notifications = await registration.getNotifications()
        const result = notifications.map(n => ({ tag: n.tag, title: n.title, icon: n.icon, image: n.image, url: n.data?.LaunchUrl }))
        notifications.forEach(n => n.close())
        return result
      })
      assert.ok(notifications.every(n => n.url === base + '#/appnotification' && n.icon))
      assert.match(notifications.find(n => n.tag.endsWith('-image')).image, /LandscapeImage5/)
    } else {
      const session = await context.newCDPSession(page)
      const { targetInfo } = await session.send('Target.getTargetInfo')
      await session.send('Browser.setPermission', { permission: { name: 'notifications' }, setting: 'denied', origin: new URL(base).origin, browserContextId: targetInfo.browserContextId })
      await page.getByRole('button', { name: '显示通知', exact: true }).click()
      await page.getByText('通知已被阻止。', { exact: false }).waitFor()
      assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0)
    }
    const shellGroup = page.locator('.win-nav-group-header').filter({ hasText: groups[groups.indexOf(scrolling) + 1] })
    const appNav = page.locator('.win-nav-group-child').filter({ hasText: cards[0] })
    const badgeNav = page.locator('.win-nav-group-child').filter({ hasText: cards[1] })
    if (!await badgeNav.isVisible()) await shellGroup.locator('.win-nav-group-chevron').click()
    await badgeNav.click()
    await page.waitForURL('**/#/badgenotificationmanager')
    await page.locator('.badge-notifications-page').waitFor()
    await appNav.click()
    await page.waitForURL('**/#/appnotification')
    await page.locator('.app-notification-page').waitFor()
    await badgeNav.click()
    await page.waitForURL('**/#/badgenotificationmanager')
    await page.locator('.badge-notifications-page').waitFor()
    await page.locator('.win-page-header-title').filter({ hasText: cards[1] }).waitFor()
    // Capture the real API boundary without creating a system-level badge in the test profile.
    await page.evaluate(() => {
      window.__badgeCalls = []
      Object.defineProperties(navigator, {
        setAppBadge: { value: (...args) => { window.__badgeCalls.push(args); return Promise.resolve() }, configurable: true },
        clearAppBadge: { value: () => { window.__badgeCalls.push('clear'); return Promise.resolve() }, configurable: true },
      })
    })
    await page.getByRole('button', { name: locale === 'en-US' ? 'Set badge as count' : '设置数字徽章', exact: true }).click()
    await page.getByRole('button', { name: locale === 'en-US' ? 'Set badge indicator' : '设置圆点徽章', exact: true }).click()
    await page.getByRole('button', { name: locale === 'en-US' ? 'Clear badge' : '清除徽章', exact: true }).last().click()
    assert.deepEqual(await page.evaluate(() => window.__badgeCalls), [[5], [], 'clear'])
    assert.deepEqual(errors, [])
    await context.close()
  }
  console.log('Shell group order, both locales, real service-worker notifications, denied permission, and badge API calls passed.')
} finally {
  await browser?.close()
  if (server) await new Promise(resolve => server.httpServer.close(resolve))
}
