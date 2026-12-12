import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.XAML_TOOLS_URL ? null : await preview({
  ...(process.env.XAML_TOOLS_DIST ? { build: { outDir: process.env.XAML_TOOLS_DIST } } : {}),
  preview: { host: '127.0.0.1', port: 0 }
})
const base = process.env.XAML_TOOLS_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const browser = await chromium.launch({ channel: 'msedge' })
try {
  for (const [locale,width] of [['en-US',1280],['zh-CN',740]]) {
    const zh = locale === 'zh-CN'
    const page = await browser.newPage({ locale, viewport: { width, height: 900 } })
    const errors = []
    const outbound = []
    page.on('pageerror', e => errors.push(e.message))
    page.on('request', request => {
      if (!request.url().startsWith(base) && !request.url().startsWith('data:')) outbound.push(request.url())
    })
    await page.goto(base + '#/customxamlconditionals')
    await page.getByText(zh ? '解析时评估' : 'Parse-time evaluation', { exact:true }).waitFor()
    const conditional = page.getByRole('button', { name: zh ? '背景取决于启用的标志' : 'Background depends on the active flag' })
    assert.equal(await conditional.evaluate(el => getComputedStyle(el.querySelector('.win-button-content-presenter')).backgroundColor), 'rgb(16, 124, 16)')
    const heading = page.locator('.xaml-conditional-page .example-display').getByText(zh ? '使用条件 Setter 设置样式的标题' : 'Heading styled with conditional Setters', { exact:true })
    assert.equal(await heading.evaluate(el => getComputedStyle(el).fontSize), '28px')
    assert.equal(await page.locator('.xaml-conditional-page .example-display').getByText(zh ? '旧版模式' : 'Legacy mode',{exact:true}).count(), 0)
    const notice = page.locator('.content-dialog-close[data-template-part=CloseButton]')
    if (await notice.isVisible()) await notice.click()
    await page.goto(base + '#/scratchpad')
    const editor = page.locator('.scratch-pad-editor [role=textbox]')
    await editor.waitFor()
    const load = page.getByRole('button', { name: zh ? '加载' : 'Load', exact:true })
    await load.click()
    const status = page.locator('.scratch-pad [aria-live=polite]')
    await status.getByText(zh ? '加载成功。' : 'Load successful.').waitFor()
    assert.ok(await page.getByRole('button', { name: zh ? '单击我！' : 'Click me!' }).isVisible())
    await editor.fill('<StackPanel><CheckBox Content="Ready"/><TextBlock Text="Hello, XAML!"/></StackPanel>')
    await editor.press('F5')
    await page.getByText('Hello, XAML!', {exact:true}).waitFor()
    const check = page.getByRole('checkbox', {name:'Ready'})
    await check.click()
    assert.equal(await check.getAttribute('aria-checked'), 'true')
    const unsafe = [
      '<Image Source="https://preview.invalid/probe.png" />',
      '<Button Click="CodeBehind" Content="No" />',
      '<TextBlock Text="{x:Bind UnsupportedExpression}" />',
      '<TextBlock>{Binding Something}</TextBlock>',
      '<TextBlock xmlns="urn:custom" Text="No"/>',
      '<!DOCTYPE dummy><TextBlock Text="No"/>',
      '<TextBlock Text="MissingEnd">'
    ]
    for (const example of unsafe) {
      await editor.fill(example)
      await load.click()
      await status.getByText(zh ? /此预览不支持|XAML 格式无效/ : /Not supported|Invalid XAML/).waitFor()
      assert.ok(await page.getByText('Hello, XAML!', {exact:true}).isVisible(), 'invalid preview preserves previous output')
    }
    assert.deepEqual(outbound, [], 'untrusted source should not make requests')
    await page.locator('.scratch-pad').getByRole('button', {name:zh?'重置':'Reset',exact:true}).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', {name:zh?'取消':'Cancel',exact:true}).click()
    await dialog.waitFor({state:'hidden'})
    assert.ok(await page.getByText('Hello, XAML!', {exact:true}).isVisible())
    await page.locator('.scratch-pad').getByRole('button', {name:zh?'重置':'Reset',exact:true}).click()
    await dialog.getByRole('button', {name:zh?'重置':'Reset',exact:true}).click()
    await page.getByText(zh ? '单击“加载”以加载下方的内容。' : 'Click the Load button to load the content below.',{exact:true}).waitFor()
    assert.deepEqual(errors, [])
    console.log(locale, 'conditional elements, styles, Scratch Pad editing/F5/reset, malformed and blocked markup passed')
    await page.close()
  }
} finally {
  await browser.close()
  if (server) await new Promise(resolve => server.httpServer.close(resolve))
}
