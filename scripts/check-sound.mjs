import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = await preview({ build: { outDir: process.env.GALLERY_TEST_DIST ?? 'dist' }, preview: { host: '127.0.0.1', port: 0 } })
const browser = await chromium.launch({ channel: 'msedge' })
const url = `http://127.0.0.1:${server.httpServer.address().port}/WinUIonWeb/#/sound`
try {
  for (const [locale, width] of [['en-US', 1440], ['zh-CN', 600]]) {
    const page = await browser.newPage({ locale, viewport: { width, height: 900 } })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.addInitScript(() => {
      window.played = []
      window.panners = []
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        const result = start.apply(this, args)
        window.played.push({ frames: this.buffer.length, rate: this.buffer.sampleRate })
        return result
      }
      const createPanner = AudioContext.prototype.createPanner
      AudioContext.prototype.createPanner = function () {
        const panner = createPanner.apply(this)
        window.panners.push(panner)
        return panner
      }
    })
    await page.goto(url)
    const intro = page.locator('.content-dialog-close').first()
    if (await intro.isVisible()) await intro.click()
    const labels = locale === 'zh-CN'
      ? ['聚焦', '调用', '显示', '隐藏', '移至上一项', '移至下一项', '返回']
      : ['Focus', 'Invoke', 'Show', 'Hide', 'MovePrevious', 'MoveNext', 'GoBack']
    const samples = page.locator('.sound-page .control-example-root')
    const soundToggle = samples.first().getByRole('switch')
    const spatialToggle = samples.nth(1).getByRole('checkbox')
    const play = samples.nth(2).getByRole('button', { name: labels[0], exact: true })
    await play.waitFor()
    assert.equal(await samples.count(), 3)
    const expanders = page.locator('.sound-page .code-expander')
    await expanders.nth(2).waitFor()
    assert.equal(await expanders.count(), 3)
    assert.equal(await spatialToggle.isDisabled(), true)

    await play.click()
    assert.equal(await page.evaluate(() => window.played.length), 0)
    await soundToggle.click()
    assert.equal(await spatialToggle.isEnabled(), true)
    await page.waitForFunction(() => window.played.length === 1)
    await page.evaluate(() => { window.played.length = 0 })
    const clips = [4276, 48978, 79024, 61358, 35328, 30956, 63538]
    for (const [index, label] of labels.entries()) {
      await samples.nth(2).getByRole('button', { name: label, exact: true }).click()
      await page.waitForFunction(count => window.played.length === count, index + 1)
      const clip = await page.evaluate(() => window.played.at(-1))
      assert.ok(Math.abs(clip.frames / clip.rate - clips[index] / 96000) < 0.0001)
    }
    await spatialToggle.click()
    await page.waitForFunction(() => window.played.length === 8)
    await page.evaluate(() => { window.played.pop(); window.panners.length = 0 })
    await play.click()
    await page.waitForFunction(() => window.played.length === 8)
    assert.deepEqual(await page.evaluate(() => window.panners.map(panner => panner.panningModel)), ['HRTF'])
    const nextFocus = await page.evaluate(() => window.played.at(-1))
    assert.ok(Math.abs(nextFocus.frames / nextFocus.rate - 4230 / 96000) < 0.0001)
    await soundToggle.click()
    assert.equal(await spatialToggle.isDisabled(), true)
    await play.click()
    assert.equal(await page.evaluate(() => window.played.length), 8)
    assert.deepEqual(errors, [])
    await page.close()
    console.log(`${locale}: 3 official examples, 7 sound types, authentic clip durations, focus variants, spatial panner and sound-off passed`)
  }
} finally {
  await browser.close()
  await new Promise(resolve => server.httpServer.close(resolve))
}
