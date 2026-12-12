import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  for (const locale of ['en-US', 'zh-CN']) {
    const page = await browser.newPage({ locale, viewport: { width: 1500, height: 950 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => {
      window.__calls = { notifications: [], badge: [], jump: [] }
      window.winUIOnWebDesktop = {
        Platform: 'win32',
        GetCapabilities: async () => ({ Notifications: true, Badges: true, JumpList: true }),
        ShowNotification: async options => { window.__calls.notifications.push(options); return true },
        SetBadge: async count => { window.__calls.badge.push(count ?? 'dot'); return true },
        ClearBadge: async () => { window.__calls.badge.push('clear'); return true },
        SetJumpList: async tasks => { window.__calls.jump.push(tasks); return true },
      }
      localStorage.setItem('winui-nav-position', 'Left')
    })
    await page.goto(base + '#/appnotification')
    const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if (await welcome.isVisible()) await welcome.click()
    const t = (en, zh) => locale === 'zh-CN' ? zh : en
    await page.getByRole('button', { name: t('Show notification', '显示通知'), exact: true }).click()
    assert.equal(await page.evaluate(() => window.__calls.notifications.at(0).LaunchUrl), '#/appnotification')
    assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 0)
    await page.evaluate(() => location.hash = '/badgenotificationmanager')
    await page.getByRole('button', { name: t('Set badge as count', '设置数字徽章'), exact: true }).click()
    await page.getByRole('button', { name: t('Set badge indicator', '设置圆点徽章'), exact: true }).click()
    await page.getByRole('button', { name: t('Clear badge', '清除徽章'), exact: true }).last().click()
    assert.deepEqual(await page.evaluate(() => window.__calls.badge), [5, 'dot', 'clear'])
    await page.evaluate(() => location.hash = '/shell')
    await page.locator('.gallery-section-page .gallery-control-item-title').filter({ hasText: t('JumpList', '跳转列表') }).click()
    await page.getByRole('button', { name: t('Add sample tasks', '添加示例任务'), exact: true }).click()
    await page.getByRole('button', { name: t('Clear tasks', '清除任务'), exact: true }).click()
    assert.deepEqual(await page.evaluate(() => window.__calls.jump.map(items => items.map(item => item.Route))), [
      ['#/home', '#/appnotification', '#/badgenotificationmanager'], [],
    ])
    assert.deepEqual(errors, [])
    await page.close()
  }
  console.log('Desktop Gallery adapter routes notifications, badges, and Windows JumpList through the host; en-US and zh-CN pass.')
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
