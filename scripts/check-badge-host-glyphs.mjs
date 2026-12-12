import assert from 'node:assert/strict'
import { preview } from 'vite'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const outDir=process.env.BADGE_TEST_DIST
const server = await preview({...(outDir ? {build:{outDir}} : {}),preview:{ host:'127.0.0.1',port:0 }})
const base = 'http://127.0.0.1:' + server.httpServer.address().port + '/WinUIonWeb/'
const browser = await chromium.launch({channel:'msedge',headless:true})
try {
  for (const [locale, title, strings] of [
    ['en-US','Windows taskbar badges',['Set badge glyph','Set badge indicator','Clear badge','Error','None']],
    ['zh-CN','Windows 任务栏徽章',['设置徽章符号','设置圆点徽章','清除徽章','错误','无']],
  ]) {
    const page=await browser.newPage({locale})
    await page.addInitScript(()=>{
      window.__badge=[]
      window.winUIOnWebDesktop = {
        Platform:'win32',
        GetCapabilities: async()=>({Badges:true,BadgeDot:false,BadgeGlyphs:true,Notifications:true,JumpList:true}),
        SetBadge: async value=>{window.__badge.push(value ?? 'dot');return true},
        SetBadgeGlyph: async value=>{window.__badge.push(value);return true},
        ClearBadge: async()=>{window.__badge.push('clear');return true},
      }
    })
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(base+'#/badgenotificationmanager')
    const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if(await welcome.isVisible())await welcome.click()
    await page.getByText(title,{exact:true}).waitFor()
    const set=page.getByRole('button',{name:strings[0],exact:true})
    const combo=page.getByRole('combobox',{name:'BadgeNotificationGlyph'})
    // Open only if the implementation maps its Header to the ARIA name; it
    // is the only ComboBox on this page.
    const picker=await combo.count()?combo:page.getByRole('combobox').last()
    await set.click()
    await picker.click()
    await page.getByRole('option',{name:strings[3],exact:true}).click()
    await page.waitForFunction(()=>window.__badge.at(-1)==='Error')
    await picker.click()
    await page.getByRole('option',{name:strings[4],exact:true}).click()
    await page.waitForFunction(()=>window.__badge.at(-1)==='clear')
    assert.equal(await page.getByRole('button',{name:strings[1],exact:true}).count(),0)
    await page.getByRole('button',{name:locale === 'zh-CN' ? '设置数字徽章' : 'Set badge as count',exact:true}).click()
    await page.getByRole('button',{name:strings[2],exact:true}).last().click()
    assert.deepEqual(await page.evaluate(()=>window.__badge),['Activity','Error','clear',5,'clear'])
    assert.deepEqual(errors,[])
    await page.close()
  }
  for (const [platform, dot] of [['darwin',true],['linux',false],['win32',false]]) {
    const page=await browser.newPage({locale:'en-US'})
    await page.addInitScript(([Platform,BadgeDot])=>{
      window.winUIOnWebDesktop={
        Platform,GetCapabilities:async()=>({Badges:Platform!=='win32',BadgeDot,BadgeGlyphs:false,Notifications:true,JumpList:false}),
        SetBadge:async()=>true,ClearBadge:async()=>true,
      }
    },[platform,dot])
    await page.goto(base+'#/badgenotificationmanager')
    const welcome=page.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if(await welcome.isVisible())await welcome.click()
    const button=page.getByRole('button',{name:'Set badge indicator',exact:true})
    if(platform==='win32'){
      await page.getByText('Install and launch the MSIX edition', {exact:false}).waitFor()
      assert.equal(await button.count(),0)
      assert.equal(await page.getByRole('button',{name:'Set badge as count',exact:true}).isEnabled(),false)
    } else {
      await button.waitFor()
      assert.equal(await button.isEnabled(),dot)
    }
    assert.equal(await page.getByRole('button',{name:'Set badge glyph',exact:true}).count(),0)
    await page.close()
  }
  console.log('Native Windows badge controls, unpackaged gating, and macOS/Linux capability notices passed.')
}finally{
  await browser.close()
  await new Promise(resolve=>server.httpServer.close(resolve))
}
