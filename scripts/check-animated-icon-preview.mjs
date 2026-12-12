
import {preview} from 'vite'
import assert from 'node:assert/strict'
const {chromium} = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const v=await preview({preview:{host:'127.0.0.1',port:0}});let b
try{
 b=await chromium.launch({channel:'msedge',headless:true})
 for (const [locale,width] of [['en-US',1460],['zh-CN',490]]) {
 const p=await b.newPage({viewport:{width,height:950},locale})
 p.on('pageerror',e=>console.log('ERR',e.message))
 await p.goto('http://127.0.0.1:'+v.httpServer.address().port+'/WinUIonWeb/#/animatedicon')
 const modal=p.locator('.content-dialog-close[data-template-part=CloseButton]')
 if(await modal.isVisible())await modal.click()
 const ico=p.locator('.animated-icon-example button .win-animated-icon').first()
 const inspect=()=>ico.evaluate(el=>({kind:el.dataset.animatedIconSource,button:[el.closest('button').offsetWidth,el.closest('button').offsetHeight],icon:[el.offsetWidth,el.offsetHeight],state:el.dataset.animatedIconState}))
 await ico.waitFor();
 const check = async kind => {
  await p.locator('.animated-icon-preview-button [data-animated-icon-source="'+kind+'"]').waitFor();
  const data = await inspect(); assert.equal(data.kind, kind); assert.deepEqual(data.button,[75,62]); assert.deepEqual(data.icon,[48,48]);
  assert.ok(await ico.locator('svg.win-animated-icon-visual > *').count());
 };
 await check('AnimatedFindVisualSource')
 const c=p.locator('.animated-icon-kind [role=combobox],.animated-icon-kind[role=combobox]').first()
 const opts=p.getByRole('option')
 const variants=['Back','ChevronDownSmall','ChevronRightDownSmall','ChevronUpDownSmall','Copy','Find','GlobalNavigationButton','Settings','Find','Copy'];
 for (const variant of variants) {
  await c.click();
  const index=['Back','ChevronDownSmall','ChevronRightDownSmall','ChevronUpDownSmall','Copy','Find','GlobalNavigationButton','Settings'].indexOf(variant);
  await opts.nth(index).click();
  await check('Animated'+variant+'VisualSource');
 }
 await p.locator('.animated-icon-preview-button').click();
 await p.locator('.animated-icon-preview-button [data-animated-icon-state="Copied"]').waitFor();
 console.log(locale+': 8 visual sources, 75 x 62 stable, copy feedback works');
 await p.close();
 }
}finally{await b?.close();await new Promise(r=>v.httpServer.close(r))}

