import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium, webkit, devices } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
const url = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/#/home'
const targets = [
  ['iPhone WebKit', webkit, {}, devices['iPhone 15']],
  ['Android Chromium', chromium, { channel: 'msedge' }, devices['Pixel 7']],
]
try {
  for (const [name, engine, launch, device] of targets) {
    const browser = await engine.launch({ ...launch, headless: true })
    try {
      for (const enabled of [true, false]) {
        const page = await browser.newPage({ ...device, locale: 'en-US', reducedMotion: enabled ? 'no-preference' : 'reduce' })
        await page.addInitScript(sounds => {
          localStorage.setItem('winui-ui-sounds', String(sounds))
          window.searchCues = { tracks: [], sounds: [], keyboardHiddenAt: 0 }
          const animate = Element.prototype.animate
          Element.prototype.animate = function (keyframes, options) {
            if (this.closest('.page-view')) window.searchCues.tracks.push({ time: performance.now(), duration: options?.duration })
            return animate.call(this, keyframes, options)
          }
          if (!window.AudioBufferSourceNode) return
          const start = AudioBufferSourceNode.prototype.start
          AudioBufferSourceNode.prototype.start = function (...args) {
            window.searchCues.sounds.push(Math.round(this.buffer.length * 96000 / this.buffer.sampleRate))
            return start.apply(this, args)
          }
        }, enabled)
        await page.goto(url)
        const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
        if (await welcome.isVisible()) await welcome.tap()
        await page.locator('[aria-controls=gallery-compact-search-popup]').tap()
        await page.locator('#gallery-compact-search-popup input').fill('toggle')
        const option = page.locator('.win-asb-popup [role=option]').filter({ hasText: /^ToggleSwitch$/ })
        await option.waitFor()
        // Let the search button's own cue and any startup animation finish first.
        await page.waitForTimeout(700)
        await page.evaluate(simulateKeyboard => {
          window.searchCues.sounds.length = 0
          window.searchCues.tracks.length = 0
          if (!simulateKeyboard) return
          const viewport = window.visualViewport
          const height = viewport.height
          Object.defineProperty(viewport, 'height', { configurable: true, value: height - 240 })
          document.addEventListener('pointerup', () => {
            setTimeout(() => {
              delete viewport.height
              window.searchCues.keyboardHiddenAt = performance.now()
              viewport.dispatchEvent(new Event('resize'))
            }, 110)
          }, { once: true })
        }, enabled)
        await option.tap()
        await page.waitForURL('**/#/toggleswitch')
        if (enabled) {
          const hasAudio = await page.evaluate(() => typeof AudioContext !== 'undefined')
          if (hasAudio) await page.waitForFunction(() => window.searchCues.sounds.length > 0)
          const cues = await page.evaluate(() => window.searchCues)
          assert.ok(cues.keyboardHiddenAt > 0 && cues.tracks.length > 0, name + ': route animates after keyboard hide')
          assert.ok(cues.tracks.every(track => track.time >= cues.keyboardHiddenAt), name + ': no route track before keyboard hide')
          if (hasAudio) {
            assert.equal(cues.sounds.length, 1, name)
            assert.ok(Math.abs(cues.sounds[0] - 48978) < 8, name + ': WinUI Invoke cue')
          } else {
            console.log(name + ': this WebKit port does not implement Web Audio')
          }
        } else {
          await page.waitForTimeout(350)
          const cues = await page.evaluate(() => window.searchCues)
          assert.deepEqual(cues.sounds, [], name + ': sound disabled')
          assert.deepEqual(cues.tracks, [], name + ': reduced motion')
        }
        await page.close()
      }
      console.log(name + ': transition after keyboard and preference checks passed; Invoke verified where Web Audio is available')
    } finally {
      await browser.close()
    }
  }
} finally {
  server.httpServer.close()
}
