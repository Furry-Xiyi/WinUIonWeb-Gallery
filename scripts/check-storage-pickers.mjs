import assert from 'node:assert/strict'
import { readFile, mkdtemp, writeFile, unlink, rmdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base = process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
const fixture = await mkdtemp(join(tmpdir(), 'gallery-storage-picker-'))
try {
  await writeFile(join(fixture, 'folder-fixture.txt'), 'folder fixture')
  const page = await browser.newPage({ viewport: { width: 1500, height: 950 }, locale: 'en-US', acceptDownloads: true })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  // Use the real browser file inputs/downloads, isolated from the user's files.
  await page.addInitScript(() => {
    window.showOpenFilePicker = undefined
    window.showDirectoryPicker = undefined
    window.showSaveFilePicker = undefined
  })
  await page.goto(base + '#/storagepickers')
  const intro = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if (await intro.isVisible()) await intro.click()
  const gallery = page.locator('.storage-pickers-page')
  await gallery.waitFor()
  assert.equal(await gallery.locator('.control-example-root').count(), 5)
  const txt = name => ({ name, mimeType: 'text/plain', buffer: Buffer.from(name) })
  async function choose(label, files) {
    const prompt = page.waitForEvent('filechooser')
    await gallery.getByRole('button', { name: label, exact: true }).click()
    const chooser = await prompt
    await chooser.setFiles(files)
  }
  await choose('Pick a single file', txt('One.txt'))
  await gallery.getByText('Picked: One.txt', { exact: true }).waitFor()
  await choose('Pick multiple files', [txt('Two.txt'), txt('Three.txt')])
  await gallery.getByText(/Two.txt.*Three.txt/s).waitFor()
  const dl = page.waitForEvent('download')
  await gallery.getByRole('button', { name: 'Save a file', exact: true }).click()
  const download = await dl
  assert.equal(download.suggestedFilename(), 'NewDocument.txt')
  assert.equal(await readFile(await download.path(), 'utf8'), 'Hello, WinUI!')
  await choose('Pick a folder', fixture)
  await gallery.getByText('Picked: ' + fixture.split(/[\\/]/).at(-1), { exact: true }).waitFor()
  const png = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 250
    canvas.height = 125
    canvas.getContext('2d').fillRect(0, 0, 250, 125)
    return canvas.toDataURL().split(',')[1]
  })
  await choose('Pick a file', { name: 'Test.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') })
  await gallery.getByText(/Returned size: 200 × 100/).waitFor()
  await gallery.locator('.win-image-host img').waitFor()
  const combo = gallery.locator('.control-example-root').first().getByRole('combobox').first()
  await combo.click()
  await page.getByRole('option', { name: 'Text Files (*.txt)', exact: true }).click()
  await page.evaluate(() => {
    window.showOpenFilePicker = async options => {
      window.pickerOptions = options
      return [{ name: 'Native.txt' }]
    }
  })
  await gallery.getByRole('button', { name: 'Pick a single file', exact: true }).click()
  await gallery.getByText('Picked: Native.txt', { exact: true }).waitFor()
  assert.deepEqual(await page.evaluate(() => window.pickerOptions.types[0].accept), { 'text/plain': ['.txt'] })
  await page.evaluate(() => {
    window.showOpenFilePicker = async () => { throw new DOMException('Cancelled', 'AbortError') }
  })
  await gallery.getByRole('button', { name: 'Pick a single file', exact: true }).click()
  await gallery.getByText('No file selected.', { exact: true }).waitFor()
  assert.deepEqual(errors, [])
  const chinese = await browser.newPage({ locale: 'zh-CN', viewport: { width: 1440, height: 900 } })
  await chinese.goto(base + '#/storagepickers')
  const chineseIntro = chinese.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if (await chineseIntro.isVisible()) await chineseIntro.click()
  await chinese.locator('.storage-pickers-page').getByRole('button', { name: '选取单个文件', exact: true }).waitFor()
  await chinese.locator('.storage-pickers-page').getByText('建议的起始位置').first().waitFor()
  console.log('Storage pickers: all five examples, cancellation, file filters, and Chinese labels verified.')
} finally {
  await browser.close()
  await unlink(join(fixture, 'folder-fixture.txt')).catch(() => {})
  await rmdir(fixture)
}

