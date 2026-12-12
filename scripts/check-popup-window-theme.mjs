import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const html = '<!doctype html><html class="theme-light"><head><link rel="stylesheet" href="/style.css"><script type="importmap">{"imports":{"vue":"/vue.mjs","mathlive/ssr":"/math.mjs"}}</script><style>body{padding:160px}#scope{padding:24px;width:550px}</style></head><body><div id="app"></div><script type="module" src="/test.mjs"></script></body></html>'
const script = String.raw`import { createApp, h, ref, resolveComponent } from 'vue'
import plugin from '/index.js'
const name = ref(''), current = ref(null), open = ref(false), tipOptions = ref({})
const acrylic = '{ThemeResource AcrylicInAppFillColorDefaultBrush}'
window.fixture = { setTip(options) { open.value = false; tipOptions.value = { ...options, ...(options.Background === null ? { Background: undefined } : {}), Target: document.getElementById('anchor') }; name.value = 'tip' }, set(nameValue) { open.value = false; name.value = nameValue },
 open() {
  const target = document.getElementById('anchor')
  const api = current.value
  switch (name.value) {
   case 'auto': api.IsSuggestionListOpen = true; break
   case 'combo': api.IsDropDownOpen = true; break
   case 'dialog': void api.ShowAsync(); break
   case 'popup': open.value = true; break
   case 'tip': open.value = true; break
   case 'tooltip': api.show(); break
   case 'flyout': case 'menu': case 'commandFlyout': void api.ShowAt(target); break
  }
 } }
const app = createApp({ render() {
 const c = resolveComponent
 const props = { ref:current, key:name.value }
 const border = () => h(c('Border'), { Background:acrylic, Padding:10, MinWidth:140 }, { default:() => h(c('TextBlock'), { Text:'Sample' }) })
 const handlers = {
   combo: () => h(c('ComboBox'), { ...props, ItemsSource:['Alpha','Beta'], SelectedIndex:0, Width:180 }),
   auto: () => h(c('AutoSuggestBox'), { ...props, ItemsSource:['Alpha','Beta'], Width:180 }),
   number: () => h(c('NumberBox'), { ...props, SpinButtonPlacementMode:'Compact', Value:3, Width:140 }),
   menu: () => h(c('MenuFlyout'), props, {default:() => h(c('MenuFlyoutItem'), {Text:'Open'})}),
   flyout: () => h(c('Flyout'), props, {default:border}),
   command: () => h(c('CommandBar'), { ...props, Width:300, PrimaryCommands:[h(c('AppBarButton'), {Icon:'Copy',Label:'Copy'})], SecondaryCommands:[h(c('AppBarButton'), {Label:'Delete'})] }),
   commandFlyout: () => h(c('CommandBarFlyout'), { ...props, PrimaryCommands:[h(c('AppBarButton'), {Icon:'Copy',Label:'Copy'})], SecondaryCommands:[h(c('AppBarButton'), {Label:'Delete'})] }),
   date: () => h(c('DatePicker'), props),
   time: () => h(c('TimePicker'), props),
   calendar: () => h(c('CalendarDatePicker'), props),
   dialog: () => h(c('ContentDialog'), {...props, Title:'Dialog', CloseButtonText:'Close', Background:acrylic }),
   popup: () => h(c('Popup'), {...props, IsOpen:open.value, HorizontalOffset:220, VerticalOffset:100 }, {default:border}),
   tip: () => h(c('TeachingTip'), {...props, Title:'Tip', IsOpen:open.value, Background:acrylic, CloseButtonContent:'Close', ...tipOptions.value }),
   tooltip: () => h(c('ToolTip'), {...props, Content:'Tooltip', PlacementTarget:'#anchor' }),
   grid: () => border(),
 }
 return h('main',{id:'scope','data-theme':'light',class:'win-theme-scope'}, [
   h('div',{class:'win-theme-scope'},[ h('button',{id:'anchor'},'Anchor'), handlers[name.value]?.() ]),
 ])
} })
app.use(plugin)
app.mount('#app')`
const paths = {'/vue.mjs':'node_modules/vue/dist/vue.esm-browser.prod.js','/math.mjs':'node_modules/mathlive/mathlive-ssr.min.mjs'}
const server = createServer(async (req,res) => {
 try {
  const p = new URL(req.url,'http://localhost').pathname
  if (p === '/') return res.writeHead(200, {'Content-Type':'text/html'}).end(html)
  if (p === '/test.mjs') return res.writeHead(200, {'Content-Type':'text/javascript'}).end(script)
  const file = paths[p] || join('node_modules/winuionweb/dist-lib', basename(p))
  res.writeHead(200, {'Content-Type':p.endsWith('.css')?'text/css':'text/javascript'}).end(await readFile(file))
 } catch { res.destroy() }
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const browser = await chromium.launch({ channel:'msedge', headless:true })
try {
 const page = await browser.newPage({ locale:'en-US', colorScheme:'light', reducedMotion:'reduce', viewport:{ width:1220,height:920 } })
 const errors=[]
 page.on('pageerror', e=>errors.push(e.message))
 await page.goto('http://127.0.0.1:' + server.address().port)
 const scope = page.locator('#scope')
 await scope.waitFor()
 const snapshots = []
 for (const [name, selector, trigger, brush = true] of [
  ['combo','.win-combo-flyout:not(.is-closing)'],
  ['auto','.win-asb-popup'],
  ['number','.win-number-compact-popup','input'],
  ['flyout','.flyout-presenter:not(.is-closing)'],
  ['menu','.win-menu-flyout-presenter:not(.is-closing)'],
  ['commandFlyout','.win-commandbar-flyout:not(.is-closing)'],
  ['command','.commandbar-overflow-content-root','.commandbar-overflow-button'],
  ['date','.date-time-picker-presenter','.picker-button'],
  ['time','.date-time-picker-presenter','.picker-button'],
  ['calendar','.calendar-picker-flyout','.picker-hit-target',false],
  ['dialog','.content-dialog-container'],
  ['popup','.win-popup-root'],
  ['tip','.teaching-tip-container'],
  ['tooltip','.win-tooltip'],
  ['grid','#scope .win-border',null],
 ]){
   await page.evaluate(n => { window.fixture.set(''); document.querySelector('#scope').dataset.theme = 'light' }, name)
   await page.evaluate(n => window.fixture.set(n), name)
   if (trigger === 'input') await scope.locator('input').focus()
   else if (trigger) await scope.locator(trigger).click({timeout:5000})
   else await page.evaluate(() => window.fixture.open())
   const popup = page.locator(selector).first()
   await popup.waitFor({timeout:5000})
   const inspect = () => popup.evaluate(el => ({
     theme: el.classList.contains('theme-dark') || el.dataset.theme==='dark' ? 'dark' : 'light',
     paint: [...el.querySelectorAll('.win-acrylic-luminosity')].map(layer => layer.style.backgroundColor),
     background: getComputedStyle(el).backgroundColor,
   }))
   const light = await inspect()
   await scope.evaluate(el => {el.dataset.theme='dark'})
   const dark = await (async () => {
     for (let i=0;i<70;i++){
       const current = await inspect()
       if ((name==='grid' || current.theme==='dark') && (brush ? current.paint.length && JSON.stringify(current.paint)!==JSON.stringify(light.paint) : current.background!==light.background)) return current
       await page.waitForTimeout(25)
     }
     throw Error(name + ': ' + JSON.stringify({ light, dark:await inspect(), errors }))
   })()
   assert.equal(await page.locator('html').getAttribute('class'),'theme-light')
   snapshots.push([name, light.paint, dark.paint])
   console.log(name + ': OK')
 }

 await page.locator('body').evaluate(el => { el.style.background = 'repeating-linear-gradient(90deg, #ee263c 0 4px, #006aca 4px 8px)'; el.style.minHeight = '100vh' })
 await scope.evaluate(el => {el.dataset.theme='light'})
 const tip = page.locator('.teaching-tip-root.teaching-tip-container:not([aria-hidden=true])')
 const openTip = async options => {
   await page.evaluate(options => window.fixture.setTip(options), options)
   await tip.waitFor({state:'hidden'})
   await page.evaluate(() => window.fixture.open())
   await tip.waitFor()
   return tip.evaluate(el => {
     const material = el.querySelector('.teaching-tip-material')
     const body = el.querySelector('.teaching-tip-content-root-grid')
     const arrow = el.querySelector('.teaching-tip-tail-polygon')
     const clip = el.querySelector('clipPath rect')
     return { outer:el.offsetWidth, body:body.offsetWidth, acrylicLayers:el.querySelectorAll('.win-acrylic-visual').length,
       clipWidth:Number(clip.getAttribute('width')), filter:getComputedStyle(material).backdropFilter,
       paint:getComputedStyle(material).backgroundColor,
       tone:material.querySelector('.win-acrylic-luminosity')?.style.backgroundColor,
       fallback:material.querySelector('.win-acrylic-fallback')?.style.opacity,
       bodyRect:body.getBoundingClientRect().toJSON(), arrow:arrow?.getBoundingClientRect().toJSON() }
   })
 }
 const persistent = await openTip({ Background: null, Title:'Short' })
 assert.equal(persistent.outer,320); assert.equal(persistent.body,304); assert.equal(persistent.acrylicLayers,0)
 assert.equal(persistent.paint,'rgb(249, 249, 249)')
 const long = await openTip({ Background:null, Title:'Two lines of teaching text that need the full available width to wrap according to the native template.' })
 assert.equal(long.outer,336)
 const custom = await openTip({ Width:240, Title:'Custom Width', IsLightDismissEnabled:true })
 assert.equal(custom.outer,240); assert.equal(custom.body,224); assert.equal(custom.clipWidth,224)
 assert.equal(custom.acrylicLayers,1); assert.notEqual(custom.filter,'none'); assert.equal(custom.fallback,'0')
 const rgb=await page.screenshot()
 const pixels=await page.evaluate(async ({png,card,tail})=>{
   const img=new Image(); img.src='data:image/png;base64,'+png; await img.decode()
   const canvas=new OffscreenCanvas(img.width,img.height), context=canvas.getContext('2d')
   context.drawImage(img,0,0)
   const scan=(x,y,w)=>Array.from(context.getImageData(Math.round(x),Math.round(y),w,1).data).filter((_,i)=>i%4===0)
   const spread=a=> Math.max(...a)-Math.min(...a)
   const out=scan(card.left+8,card.bottom+20,20)
   const inside=scan(card.left+8,card.bottom-5,20)
   const arrow=scan(tail.left+6,tail.top+2,8)
   return { outside:spread(out), inside:spread(inside), arrow:spread(arrow) }
 },{png:rgb.toString('base64'),card:custom.bodyRect,tail:custom.arrow})
 assert(pixels.outside>120&&pixels.inside<80&&pixels.arrow<80, JSON.stringify(pixels))
 await scope.evaluate(el=>{el.dataset.theme='dark'})
 await page.waitForFunction(prior=>document.querySelector('.teaching-tip-root.teaching-tip-container .win-acrylic-luminosity')?.style.backgroundColor!==prior,custom.tone)
 assert.equal(await tip.locator('.win-acrylic-visual').count(),1)
 await page.setViewportSize({width:215,height:380})
 await page.waitForFunction(()=> (document.querySelector('.teaching-tip-root.teaching-tip-container')?.offsetWidth ?? Infinity) <= innerWidth)
 console.log('TeachingTip width 320–336, explicit width, narrow viewport, continuous body/tail blur, and live dark theme checked.',pixels)

 assert.deepEqual(errors,[])
 console.log('Verified live local-theme updates without touching the outer document: ' + snapshots.length + ' component paths.')
} finally { await browser.close(); await new Promise(resolve=>server.close(resolve)) }

