import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server = process.env.FUNDAMENTALS_TEST_URL ? null : await preview({preview:{host:'127.0.0.1',port:0}})
const url = process.env.FUNDAMENTALS_TEST_URL ?? 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const browser = await chromium.launch({channel:'msedge'})
try {
 for (const chinese of [false, true]) {
  const p = await browser.newPage({locale:chinese?'zh-CN':'en-US',viewport:{width:chinese?690:1500,height:1000}})
  p.setDefaultTimeout(10000)
  const trans = (en, zh) => chinese ? zh : en
  const errors = []; p.on('pageerror',e=>errors.push(e.message))
  const open = async (route, selector) => {
   await p.goto(url+'#/'+route)
   const modal=p.locator('.content-dialog-close[data-template-part="CloseButton"]')
   if(await modal.isVisible()) await modal.click()
   await p.locator(selector).waitFor()
  }
  await open('binding','.binding-page')
  assert.equal(await p.locator('.binding-page .control-example-header').count(),7)
  const one=p.locator('.one-way-example input'), two=p.locator('.two-way-example input')
  await one.nth(0).fill('one -> target')
  await p.waitForFunction(() => document.querySelectorAll('.one-way-example input')[1].value === 'one -> target')
  await one.nth(1).fill('local only')
  assert.equal(await one.nth(0).inputValue(),'one -> target')
  await two.nth(0).fill('both -> target')
  await p.waitForFunction(() => document.querySelectorAll('.two-way-example input')[1].value === 'both -> target')
  await two.nth(1).fill('target -> both')
  await p.waitForFunction(() => document.querySelectorAll('.two-way-example input')[0].value === 'target -> both')
  const converted=p.locator('.binding-page .example-display').getByText(trans('The input is not empty.','输入不为空。'),{exact:true})
  assert.equal(await converted.isVisible(),false)
  await p.locator('.binding-converter input').fill('has text')
  await converted.waitFor()
  await p.getByText(trans('Anonymous User','匿名用户'),{exact:true}).waitFor()
  const list=p.locator('.binding-master-details .win-list-item')
  await list.nth(2).click()
  await p.locator('.binding-selected-details').getByText(trans('Item 3','项目 3'),{exact:true}).waitFor()

  await open('templates','.templates-page')
  assert.equal(await p.locator('.templates-page .control-example-header').count(),4)
  await p.locator('.templates-content-element input').fill('custom textbox ready')
  assert.equal(await p.locator('.templates-content-element input').inputValue(),'custom textbox ready')
  for(const selector of ['.templates-dot-combo','.templates-code-combo']) {
   const combo=p.locator(selector).getByRole('combobox').or(p.locator(selector+'[role=combobox]')).first()
   await combo.click()
   await p.getByText(trans('Option 2','选项 2'),{exact:true}).filter({visible:true}).last().click()
   await p.locator(selector).getByText(trans('Option 2','选项 2'),{exact:true}).waitFor()
  }
  const listView=p.locator('.templates-list')
  const items=listView.locator('.win-list-item')
  assert.equal(await items.count(),20)
  const item0=items.first(), item1=items.nth(1), last=items.last()
  const verifyPainted = async item => {
    await item.scrollIntoViewIfNeeded()
    await item.evaluate(el => {
      const r=el.getBoundingClientRect()
      if (!r.width || !r.height || !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))) {
        throw new Error('Template item is clipped: '+el.textContent)
      }
    })
  }
  await verifyPainted(item0)
  assert.ok(Math.abs((await item0.boundingBox()).y - (await item1.boundingBox()).y)<1)
  await verifyPainted(last)
  await p.getByText('StackPanel',{exact:true}).filter({visible:true}).last().click()
  await p.waitForFunction(() => {
    const a = [...document.querySelectorAll('.templates-list .win-list-item')]
    return a[1].getBoundingClientRect().top > a[0].getBoundingClientRect().top + 5
  })
  await verifyPainted(item0)
  await verifyPainted(last)
  const stackOffset=await listView.locator('.win-scroll-viewer-viewport').evaluate(el=>el.scrollTop)
  assert.ok(stackOffset>0, 'ListView must scroll to the twentieth item')
  await p.getByText('WrapGrid',{exact:true}).filter({visible:true}).last().click()
  await verifyPainted(item0)
  assert.ok(Math.abs((await item0.boundingBox()).y - (await item1.boundingBox()).y)<1)


  await open('customusercontrols','.custom-user-controls-page')
  assert.equal(await p.locator('.custom-user-controls-page .control-example-header').count(),3)
  await p.getByRole('button',{name:trans('Increase','增加'),exact:true}).click()
  await p.getByRole('button',{name:trans('Decrease','减少'),exact:true}).click()
  await p.getByText('1',{exact:true}).filter({visible:true}).first().waitFor()
  await p.getByText('-1',{exact:true}).filter({visible:true}).first().waitFor()
  const submit=p.getByRole('button',{name:trans('Submit','提交'),exact:true})
  assert.equal(await submit.isEnabled(),false)
  const password=p.locator('input[type=password]')
  await password.fill('tiny')
  await p.getByText(trans('Too short!','密码太短！'),{exact:true}).waitFor()
  await password.fill('Enough42')
  await p.getByText(trans('Password is valid','密码有效'),{exact:true}).waitFor()
  assert.equal(await submit.isEnabled(),true)
  const convert=p.getByRole('button',{name:trans('Convert to Fahrenheit','转换为华氏度'),exact:true})
  assert.equal(await convert.isEnabled(),false)
  await p.getByPlaceholder(trans('Celsius','摄氏度'),{exact:true}).fill('100')
  await convert.click()
  await p.getByText(/212\.00°F/).waitFor()
  assert.deepEqual(errors,[])
  await p.close()
  console.log((chinese?'zh-CN':'en-US') + ': 14 Fundamentals examples, one/two-way, data templates, layout switching and custom controls passed')
 }
} finally { await browser.close(); server?.httpServer.close() }
