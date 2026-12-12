import assert from 'node:assert/strict'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const base = process.env.TEXT_CHECK_URL ?? 'http://127.0.0.1:63179/WinUIonWeb/'
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const page = await browser.newPage({ viewport: {width: 1440,height: 960}, locale: 'en-US' })
  // Synthetic clipboard; tests cannot read or overwrite any user's clipboard.
  await page.addInitScript(() => {
    const clipboard = new EventTarget()
    clipboard.onclipboardchange = null
    window.clipboardProbe = {text: '', items: [], reads: 0, writes: 0}
    const probe = window.clipboardProbe
    clipboard.writeText = async value => { probe.writes++; probe.text = value; probe.items = [] }
    clipboard.readText = async () => { probe.reads++; return probe.text }
    clipboard.write = async items => {
      probe.writes++
      probe.items = await Promise.all(items.map(async item => {
        const png = await item.getType('image/png')
        return {types: ['image/png'], getType: async () => png}
      }))
    }
    clipboard.read = async () => { probe.reads++; return probe.items }
    Object.defineProperty(navigator, 'clipboard', {value: clipboard, configurable: true})
  })
  const pageErrors = []
  page.on('pageerror', error => pageErrors.push(error.message))
  await page.goto(base + '#/clipboard')
  const welcome = page.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if (await welcome.isVisible()) await welcome.click()
  const surface = page.locator('.clipboard-page')
  await surface.waitFor()
  assert.equal(await surface.locator('.control-example-root').count(), 6)
  assert.equal(await page.evaluate(() => window.clipboardProbe.reads), 0)
  const click = name => surface.getByRole('button', { name, exact: true }).click()
  await click('Copy Text to the Clipboard')
  await surface.getByText('Text copied to clipboard!', { exact: true }).waitFor()
  assert.equal((await page.evaluate(() => window.clipboardProbe.text)).trim(), 'This text will be copied to the clipboard.')
  await click('Paste Text from the Clipboard')
  await surface.getByRole('status').filter({ hasText:'This text will be copied to the clipboard.' }).waitFor()
  await click('Copy Image to Clipboard')
  await surface.getByText('Image copied to clipboard.', { exact: true }).waitFor()
  await click('Paste Image from Clipboard')
  await surface.getByText('Image pasted from clipboard.', { exact: true }).waitFor()
  const pastedImage = surface.getByRole('img', {name: 'Pasted image from clipboard'}).locator('img')
  await pastedImage.waitFor()
  assert.ok(await pastedImage.evaluate(image => image.naturalWidth > 0 || image.src.startsWith('blob:')))
  await click('Show Clipboard Formats')
  await surface.getByRole('status').filter({hasText:'image/png'}).waitFor()
  await click('Paste Files from Clipboard')
  await surface.getByRole('button', { name: 'Paste Files from Clipboard', exact: true }).evaluate(el => {
    const data = new DataTransfer()
    data.items.add(new File(['fixture'], 'gallery-example.txt', {type:'text/plain'}))
    el.dispatchEvent(new ClipboardEvent('paste', {clipboardData: data, bubbles:true, cancelable:true}))
  })
  await surface.getByRole('status').filter({hasText:'gallery-example.txt'}).waitFor()
  const afterFiles = await page.evaluate(() => window.clipboardProbe.writes)
  await click('Copy with Options')
  await surface.getByText(/Nothing was copied/).waitFor()
  assert.equal(await page.evaluate(() => window.clipboardProbe.writes), afterFiles)
  await click('Clear Clipboard')
  await surface.getByText(/Current clipboard content was replaced/).waitFor()
  assert.equal(await page.evaluate(() => window.clipboardProbe.text), '')
  const monitor = surface.getByRole('switch', {name:'Monitor ContentChanged'})
  const readsBeforeMonitor = await page.evaluate(() => window.clipboardProbe.reads)
  await monitor.focus()
  await page.keyboard.press('Space')
  await surface.getByText('Monitoring clipboard changes…', {exact:true}).waitFor()
  await page.evaluate(() => {
    const changed = new Event('clipboardchange')
    Object.defineProperty(changed,'types',{value:['text/plain']})
    navigator.clipboard.dispatchEvent(changed)
  })
  await surface.getByRole('status').filter({hasText:'Clipboard content changed!'}).waitFor()
  assert.equal(await page.evaluate(() => window.clipboardProbe.reads), readsBeforeMonitor)
  await monitor.focus()
  await page.keyboard.press('Space')
  await surface.getByText('Stopped monitoring clipboard changes.', {exact:true}).waitFor()
  const zh = await browser.newPage({locale:'zh-CN'})
  await zh.goto(base + '#/clipboard')
  const welcomeZh = zh.locator('.content-dialog-close[data-template-part="CloseButton"]')
  if (await welcomeZh.isVisible()) await welcomeZh.click()
  const localized = zh.locator('.clipboard-page')
  await localized.getByRole('button', {name:'复制文件到剪贴板',exact:true}).click()
  await localized.getByText('网页不能把 Windows 文件列表写入剪贴板。',{exact:true}).waitFor()
  await localized.getByRole('button', {name:'按选项复制',exact:true}).click()
  await localized.getByText('网页无法控制剪贴板历史记录或跨设备同步，未复制文本。',{exact:true}).waitFor()
  assert.deepEqual(pageErrors, [])
  console.log('Clipboard: six official samples, text, PNG, files paste, history limit, formats and clear passed using an isolated fixture.')
} finally { await browser.close() }

