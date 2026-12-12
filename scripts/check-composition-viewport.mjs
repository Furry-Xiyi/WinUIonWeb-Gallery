import assert from 'node:assert/strict'
import { preview } from 'vite'

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.COMPOSITION_TEST_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 0 } })
const base = process.env.COMPOSITION_TEST_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const width of [1500, 1000, 690, 390]) {
    const p = await browser.newPage({ locale:'en-US', viewport:{ width, height:900 }, reducedMotion:'reduce' })
    await p.goto(base + '#/composition')
    const notice = p.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await notice.isVisible()) await notice.click()
    const slider = name => p.getByRole('slider', { name, exact:true })
    const geometry = selector => p.locator(selector).evaluate(element => {
      const sample = element.getBoundingClientRect()
      const scene = element.parentElement.getBoundingClientRect()
      const frame = element.closest('.example-display').getBoundingClientRect()
      const contents = getComputedStyle(element).transform
      return {
        x: sample.left, y: sample.top, w: sample.width, h: sample.height,
        center: sample.left + sample.width / 2,
        stageW: scene.width, stageH: scene.height,
        minX: frame.left, maxX: frame.right,
        angle: contents === 'none' ? '' : contents,
      }
    })
    const epsilon = 1
    const inside = (layout, label) => {
      assert.ok(layout.x >= layout.minX - epsilon, label + ' crossed preview left edge: ' + JSON.stringify(layout))
      assert.ok(layout.x + layout.w <= layout.maxX + epsilon, label + ' crossed preview right edge: ' + JSON.stringify(layout))
    }
    const start = await geometry('.composition-element')
    assert.equal(Math.round(start.stageH), 240)
    assert.ok(Math.abs(start.center - (start.minX + start.maxX) / 2) < epsilon, 'The tile is centered in its own drawing stage')
    await slider('Translation X').press('Home')
    const left = await geometry('.composition-element')
    inside(left, 'negative X')
    assert.ok(Math.abs(start.x - left.x - 80) < epsilon, 'Preserve native -80 offset')
    await slider('Translation X').press('End')
    const right = await geometry('.composition-element')
    inside(right, 'positive X')
    assert.ok(Math.abs(right.x - start.x - 80) < epsilon, 'Preserve native +80 offset')
    await slider('Rotation').press('Home')
    for (let i = 0; i < 30; i++) await slider('Rotation').press('ArrowRight')
    inside(await geometry('.composition-element'), 'positive X and rotation')
    await slider('Translation X').press('Home')
    inside(await geometry('.composition-element'), 'negative X and rotation')
    await slider('Horizontal scale').press('End')
    await slider('Horizontal skew').press('Home')
    if (width >= 690) inside(await geometry('.composition-matrix'), 'scale + negative skew')
    await slider('Horizontal skew').press('End')
    if (width >= 690) inside(await geometry('.composition-matrix'), 'scale + positive skew')
    await slider('Left and right inset').press('End')
    await slider('Top and bottom inset').press('End')
    assert.match(await p.locator('.composition-clip').evaluate(el => getComputedStyle(el).clipPath), /inset\(40px 70px\)/)
    await p.close()
    console.log(width + 'px: centered native stage, both ±80 horizontal extremes, rotation, preserved intentional InsetClip')
  }
} finally {
  await browser.close()
  server?.httpServer.close()
}
