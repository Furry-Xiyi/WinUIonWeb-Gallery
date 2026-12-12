
import assert from 'node:assert/strict'
import {preview} from 'vite'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const server=await preview({preview:{host:'127.0.0.1',port:0}})
let b
try{
 b=await chromium.launch({channel:'msedge',headless:true})
 for(const [locale,label] of [['en-US','Vertical'],['zh-CN','垂直']]){
 const p=await b.newPage({locale,viewport:{width:1450,height:1000}})
 await p.goto('http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/#/wrappanel')
 const welcome=p.locator('.content-dialog-close[data-template-part=CloseButton]')
 if(await welcome.isVisible())await welcome.click({timeout:1600}).catch(()=>{})
 const first=p.locator('.wrap-basic')
 const rects=()=>first.evaluate(el=>Array.from(el.children, c=>c.getBoundingClientRect().toJSON()))
 await first.waitFor({timeout:8000})
 const hor=await rects()
 assert.equal(hor.length,10)
 assert.equal(hor[0].top,hor[1].top)
 assert.ok(hor[3].top>hor[0].top)
 assert.ok(Math.abs(hor[1].left-hor[0].right-8)<1)
 await p.locator('.wrap-panel-page label.win-radio-button').filter({hasText:label}).click({timeout:7500})
 await p.locator('.wrap-basic[data-orientation=Vertical]').waitFor({timeout:8000})
 const ver=await rects()
 assert.ok(Math.abs(ver[1].top-ver[0].bottom-8)<1)
 assert.equal(ver[0].left,ver[1].left)
 assert.ok(ver.some(r=>r.left>ver[0].left))
 const last=p.locator('.wrap-stretch .wrap-last')
 const w=await last.evaluate(el=>el.getBoundingClientRect().width)
 await p.locator('.wrap-panel-page [role=switch]').click({timeout:5000})
 await p.locator('.wrap-stretch[data-items-stretch=None]').waitFor({timeout:8000})
 const none=await last.evaluate(el=>el.getBoundingClientRect().width)
 assert.ok(w>none+30)
 console.log(locale+': both directions, item gap, line wrapping, and last-item stretch passed')
 await p.close()
 }
}finally{await b?.close();await new Promise(r=>server.httpServer.close(r))}

