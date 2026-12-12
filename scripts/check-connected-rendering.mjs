import assert from 'node:assert/strict'
import { preview } from 'vite'
import { mkdtemp, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const { chromium, _electron } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const desktopInject = process.env.CONNECTED_DESKTOP_MAIN
const server = process.env.CONNECTED_TEST_URL || desktopInject ? null : await preview({
  ...(process.env.MOTION_GALLERY_DIST ? { build:{ outDir:process.env.MOTION_GALLERY_DIST } } : {}),
  preview:{host:'127.0.0.1',port:0},
})
const base=desktopInject ? 'gallery://app/WinUIonWeb/' : process.env.CONNECTED_TEST_URL ?? 'http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/'
const browser=desktopInject ? null : await chromium.launch({channel:'msedge'})
let shell
async function newPage(locale,width) {
  if (!desktopInject) return browser.newPage({locale,viewport:{width,height:920},reducedMotion:'no-preference'})
  const profile=await mkdtemp(join(tmpdir(),'connected-shell-smoke-'))
  const bootstrap=join(profile,'bootstrap.cjs')
  await writeFile(bootstrap, [
    "const path=require('node:path');",
    "const {app,BrowserWindow}=require('electron');",
    "app.setPath('userData',path.join(__dirname,'user-data'));",
    "app.commandLine.appendSwitch('disable-renderer-backgrounding');",
    "app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');",
    "BrowserWindow.prototype.show=function(){this.webContents.setBackgroundThrottling(false); };",
    "require(process.env.CONNECTED_DESKTOP_MAIN);",
  ].join(' '))
  const executablePath=process.env.CONNECTED_ELECTRON_PATH ?? fileURLToPath(new URL('../../WinUIonWebDesktop/node_modules/electron/dist/electron.exe',import.meta.url))
  shell=await _electron.launch({executablePath,args:[bootstrap,'--lang='+locale,'--gallery-route=#/connectedanimation'],env:{...process.env,CONNECTED_DESKTOP_MAIN:desktopInject}})
  const p=await shell.firstWindow()
  await shell.evaluate(({BrowserWindow},size)=>BrowserWindow.getAllWindows()[0]?.setContentSize(size.width,size.height),{width,height:920})
  await p.emulateMedia({ reducedMotion:'no-preference' })
  return p
}
try {
  for(const [locale,width] of [['en-US',1280],['zh-CN',740]].filter(([locale]) => !process.env.CONNECTED_LOCALE || process.env.CONNECTED_LOCALE === locale)) {
    const p=await newPage(locale,width)
    const zh=desktopInject ? await p.evaluate(()=>navigator.language.startsWith('zh')) : locale==='zh-CN'
    p.setDefaultTimeout(7000)
    const freezeSnapshots=() => {
      // Freeze immediately before the first presentation so the test can
      // sample actual layout rectangles and decoded photo opacity at 3 times.
      if(window.__connectedFrozen) return
      window.__connectedFrozen=true
      const animate=Element.prototype.animate
      Element.prototype.animate=function(...args){
        const effect=animate.apply(this,args)
        if (this.closest('[data-connected-snapshot="running"]')) {
          effect.pause()
          effect.currentTime=0
        }
        return effect
      }
    }
    await p.addInitScript(freezeSnapshots)
    await p.goto(base+'#/connectedanimation')
    await p.evaluate(freezeSnapshots)
    const click = async (target) => desktopInject ? target.evaluate(el=>el.click()) : target.click()
    const scroll = async (target) => desktopInject ? target.evaluate(el=>el.scrollIntoView({ block:'nearest' })) : target.scrollIntoViewIfNeeded()
    const close=p.locator('.content-dialog-close[data-template-part="CloseButton"]')
    if(await close.isVisible()) await click(close)

    async function assertPaintedMotion(before,duration,photo,target,source,reflow = false) {
      const layer=p.locator('[data-connected-snapshot="running"]')
      await layer.waitFor({state:'visible'})
      const hidden = node => node.evaluate(el => {
        const style = getComputedStyle(el)
        return Number(style.opacity) === 0 || style.visibility === 'hidden'
      })
      assert.ok(await hidden(target),'The live destination must not paint behind the transfer.')
      if (source) assert.ok(await hidden(source),'The live source must not paint behind the transfer.')
      if (reflow) {
        await target.evaluate(async el=>{
          const s = document.createElement('style')
          s.textContent = '[data-connected-test-shift] { translate: 12px 7px !important; }'
          document.head.append(s)
          const frame = () => new Promise(resolve=>requestAnimationFrame(resolve))
          await frame()
          el.setAttribute('data-connected-test-shift','')
          await frame()
          await frame()
        })
      }
      const state=await layer.evaluate((el, duration)=>{
        const motion=el.getAnimations({subtree:true})
        const get=()=>{
          const r=el.getBoundingClientRect()
          return {x:r.x,y:r.y,w:r.width,h:r.height, opacities:[...el.children].map(child=>Number(getComputedStyle(child).opacity))}
        }
        const images=[...el.children].map(child=>{
          const image=child.querySelector('img')
          return image && {w:image.naturalWidth,src:image.currentSrc}
        })
        const set=t=>{motion.forEach(animation=>animation.currentTime=t);return get()}
        const start=set(0), middle=set(duration/2), finish=set(duration)
        const timing=motion.find(animation=>animation.effect.target===el)?.effect.getTiming()
        motion.forEach(animation=>animation.finish())
        return {start,middle,finish,images,timing}
      },duration)
      assert.equal(state.timing.duration,duration)
      assert(Math.abs(state.start.x-before.x)<3 && Math.abs(state.start.y-before.y)<3,
        'Transfer must still paint at source coordinates before moving: '+JSON.stringify(state))
      assert(Math.abs(state.start.w-before.width)<3 && Math.abs(state.start.h-before.height)<3)
      const difference=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.w-b.w)+Math.abs(a.h-b.h)
      assert(difference(state.start,state.middle)>5 && difference(state.middle,state.finish)>5, JSON.stringify(state))
      assert.deepEqual(state.start.opacities,[1,0])
      assert(state.middle.opacities.every(opacity=>opacity>0 && opacity<1))
      assert.deepEqual(state.finish.opacities,[0,1])
      if(photo) {
        assert(state.images.every(image=>image?.w>0 && /LandscapeImage/.test(image.src)),JSON.stringify(state.images))
        assert.equal(state.images[0].src,state.images[1].src)
      }
      await layer.waitFor({state:'detached'})
      const live = await target.boundingBox()
      assert.ok(live, 'The live destination remains arranged.')
      const expected = { x:live.x, y:live.y, w:live.width, h:live.height }
      assert(difference(state.finish,expected)<2, 'The last animated frame must align with the live destination: '+JSON.stringify({finish:state.finish,expected}))
      assert.equal(await hidden(target),false,'Only the live element paints after the handoff.')
      if (reflow) await target.evaluate(el=>el.removeAttribute('data-connected-test-shift'))

    }

    for(const kind of ['List','Card','Repeater']) {
      const sample=p.locator('.connected-'+kind)
      await scroll(sample)
      const tile=sample.locator('.connected-source-visual').first()
      await scroll(tile)
      await tile.locator('img').first().waitFor()
      await p.waitForFunction(el=>el.querySelector('img')?.complete && el.querySelector('img')?.naturalWidth,await tile.elementHandle())
      const from=await tile.boundingBox()
      if (kind === 'List') {
        await p.evaluate(()=>{
          const complete = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'complete').get
          window.__holdConnectedDecode = true
          Object.defineProperty(HTMLImageElement.prototype,'complete',{
            configurable:true,
            get(){
              if (window.__holdConnectedDecode && this.closest('.connected-detail-image')) return false
              return complete.call(this)
            },
          })
        })
      }
      await click(tile)
      const detail=sample.locator('.connected-detail-image,.connected-detail-card')
      if (kind === 'List'){
        await detail.and(p.locator('[data-connected-staging]')).waitFor()
        assert.equal(await detail.evaluate(el=>getComputedStyle(el).opacity),'0')
        assert.equal(await p.locator('[data-connected-snapshot="prepared"]').count(),1)
        await p.evaluate(()=>{ window.__holdConnectedDecode = false })
      }
      await assertPaintedMotion(from,300,true,detail,kind==='Card'?tile:null,kind==='Card').catch(error=>{ throw new Error(kind+' forward failed', {cause:error}) })
      const back=sample.getByRole('button',{name:zh?/^(?:关闭|返回)$/:/^(?:Close|Go Back)$/})
      await scroll(back)
      const oldDetail=await detail.boundingBox()
      await click(back)
      await assertPaintedMotion(oldDetail,200,true,tile).catch(async error=>{
        const evidence=await sample.evaluate(el=>({
          tiles:[...el.querySelectorAll('.connected-source-visual')].map(tile=>({w:tile.clientWidth,h:tile.clientHeight,img:tile.querySelector('img')?.naturalWidth})),
          detail:!!el.querySelector('.connected-detail-image,.connected-detail-card'),
          media:matchMedia('(prefers-reduced-motion: reduce)').matches,
          layers:[...document.querySelectorAll('[data-connected-snapshot]')].map(e=>e.dataset.connectedSnapshot),
        }))
        throw new Error(kind+' return failed: '+JSON.stringify(evidence),{cause:error})
      })
      await tile.waitFor()
    }
    const nav=p.getByRole('button',{name:zh?'导航':'Navigate',exact:true})
    await scroll(nav)
    const simple=p.locator('.connected-demo-frame .connected-simple-source-tile')
    const from=await simple.boundingBox()
    await click(nav)
    await assertPaintedMotion(from,300,false,p.locator('.connected-demo-frame .connected-simple-destination-tile'))
    const controlled=await p.locator('.connected-demo-frame .connected-simple-destination-tile').getAttribute('style')
    assert(!/opacity:\s*0\s*!important/.test(controlled))
    await scroll(nav)
    const simpleDetail = p.locator('.connected-demo-frame .connected-simple-destination-tile')
    const fromSimpleDetail = await simpleDetail.boundingBox()
    await click(nav)
    await assertPaintedMotion(fromSimpleDetail,300,false,simple)
    await p.emulateMedia({ reducedMotion:'reduce' })
    await click(nav)
    await simpleDetail.waitFor()
    assert.equal(await p.locator('[data-connected-snapshot],[data-connected-transfer-hidden],[data-connected-staging]').count(),0)
    if (shell) { await shell.close(); shell = null } else await p.close()
    console.log(locale+': image continuity, viewport-level motion, crossfade samples and stable handoff passed for all 4 Connected examples')
  }
} finally {
  await shell?.close()
  await browser?.close()
  if(server) await new Promise(resolve=>server.httpServer.close(resolve))
}

