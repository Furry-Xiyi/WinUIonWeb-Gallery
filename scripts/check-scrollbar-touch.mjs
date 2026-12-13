const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const fromSource = process.argv.includes('--source');
const source = file => fileURLToPath(new URL('../../WinUIonWeb/src/' + file, import.meta.url));
const server = await createServer({
  cacheDir: 'node_modules/.vite-scrollbar-touch-test',
  optimizeDeps: { entries: ['scripts/fixtures/scrollbar-touch.ts'] },
  server: { host:'127.0.0.1', port:0, ...(fromSource ? { fs: { allow: [
    fileURLToPath(new URL('..', import.meta.url)), fileURLToPath(new URL('../../WinUIonWeb', import.meta.url)),
  ] } } : {}) },
  ...(fromSource ? { resolve: { dedupe: ['vue'], alias: [
    { find: /^winuionweb$/, replacement: source('index.ts') },
    { find: /^winuionweb\/runtime$/, replacement: source('runtime.ts') },
    { find: /^winuionweb\/style\.css$/, replacement: source('styles/theme.css') },
  ] } } : {}),
});
await server.listen();
const base='http://127.0.0.1:'+server.httpServer.address().port+'/WinUIonWeb/';
const browser = await chromium.launch({channel:'msedge',headless:true});
try {
const page=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:800,height:740}});
page.on('pageerror',e=>console.log('PAGE ERROR',e.message));
await page.route('**/winuionweb-scroll-fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body></body>'}));await page.goto(base+'winuionweb-scroll-fixture');
await page.evaluate(async()=>{
 const { createApp, h, ScrollViewer: Viewer, setUISettingsHostAdapter } = await import('/WinUIonWeb/scripts/fixtures/scrollbar-touch.ts');
 let changePolicy;
 setUISettingsHostAdapter({ Read: () => ({ AutoHideScrollBars: false }), Subscribe: notify => { changePolicy = notify; return () => {} } });
 window.useAutoHideScrollBars = () => changePolicy({ AutoHideScrollBars: true });
 document.querySelectorAll('[inert]').forEach(e=>e.inert=false);document.querySelectorAll('.content-dialog-container').forEach(e=>e.style.display='none');const holder=document.createElement('div'); holder.id='scroll-check'; holder.style='position:fixed;inset:0;background:white;z-index:999999;padding:30px'; document.body.append(holder);
 createApp({render:()=>h('div', {style:'display:flex;gap:20px'}, ['fit','overflow','horizontal','auto'].map((key,i)=>h('div',{id:key},[h(Viewer,{Width:148,Height:300,VerticalScrollBarVisibility:i===2?'Disabled':i===3?'Auto':'Visible',HorizontalScrollBarVisibility:i===2?'Visible':'Disabled'},{default:()=>h('div',{style:'height:'+(i===1?'950px':'100px')+';width:'+(i===2?'950px':'125px')}, key)})])))}).mount(holder);
});
await page.waitForTimeout(300);
const state=async(key)=>await page.locator('#'+key+' .win-scroll-viewer-viewport').evaluate(e=>({x:e.scrollLeft,y:e.scrollTop}));
const bounds=async(selector)=>{const b=await page.locator(selector).boundingBox();assert(b,selector);return b};
const css=async(selector,prop)=>await page.locator(selector).evaluate((e,p)=>getComputedStyle(e)[p],prop);
const axialGeometry=(key)=>page.locator('#'+key+' .win-scrollbar').evaluate(bar=>{
 const axis=bar.getAttribute('aria-orientation')==='vertical'?'y':'x';
 const start=axis==='y'?'top':'left', end=axis==='y'?'bottom':'right';
 const visual=bar.querySelector('.scrollbar-thumb-visual'), rect=visual.getBoundingClientRect();
 const inset=getComputedStyle(visual,'::before'), pan=bar.querySelector('.scrollbar-panning-thumb').getBoundingClientRect();
 return { expanded:[rect[start]+parseFloat(inset[start]),rect[end]-parseFloat(inset[end])], panning:[pan[start],pan[end]] };
});
const sameThumb=(data, key)=>assert.ok(data.expanded.every((position,index)=>Math.abs(position-data.panning[index])<=0.5),
 key+' must keep the same visible endpoints when it swaps to the panning indicator: '+JSON.stringify(data));
assert.equal(await css('#fit .scrollbar-thumb','display'),'none');
assert.equal(await css('#fit .scrollbar-panning-thumb','display'),'none');
assert.equal(await css('#fit .scrollbar-track','opacity'),'1');
assert.equal(await css('#fit .scrollbar-button.increase','opacity'),'1');
assert.equal(await page.locator('#auto .win-scrollbar').count(),0);
const cdp=await page.context().newCDPSession(page);
const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
const center=(b)=>[b.x+b.width/2,b.y+b.height/2];
const tap=async(x,y)=>{await touch('touchStart',x,y);await touch('touchEnd',x,y);await page.waitForTimeout(40)};
const drag=async(x,y,dx,dy,hold=650)=>{await touch('touchStart',x,y);await page.waitForTimeout(hold);for(let i=1;i<=6;i++){await touch('touchMove',x+dx*i/6,y+dy*i/6);await page.waitForTimeout(20)} await touch('touchEnd',0,0);await page.waitForTimeout(90)};
const vibrations=()=>page.evaluate(()=>window.vibrationCalls);
const mockVibration=()=>page.evaluate(()=>{
 window.vibrationCalls=[];
 Object.defineProperty(navigator,'vibrate',{configurable:true,value:(duration)=>{
  window.vibrationCalls.push(duration);
  return true;
 }});
});
await mockVibration();
await tap(...center(await bounds('#overflow .increase')));
assert.equal((await state('overflow')).y,16);
await drag(...center(await bounds('#overflow .scrollbar-thumb')),0,70,0);
assert.equal((await state('overflow')).y,16);
assert.deepEqual(await vibrations(),[],'arrow taps and a thumb move before the hold do not vibrate');
const [shortX,shortY]=center(await bounds('#overflow .scrollbar-thumb'));
await tap(shortX,shortY);
await page.waitForTimeout(420);
assert.deepEqual(await vibrations(),[],'releasing before the hold does not vibrate');
await touch('touchStart',shortX,shortY);
await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
await page.waitForTimeout(420);
assert.deepEqual(await vibrations(),[],'a canceled hold does not vibrate');
await drag(...center(await bounds('#overflow .scrollbar-thumb')),0,70);
assert((await state('overflow')).y>180);
assert.deepEqual(await vibrations(),[10],'successful touch hold vibrates exactly once, not on moves');
await drag(...center(await bounds('#horizontal .scrollbar-thumb')),55,0);
assert((await state('horizontal')).x>300);
sameThumb(await axialGeometry('horizontal'),'horizontal');
assert.deepEqual(await vibrations(),[10,10],'horizontal thumb uses the same successful-hold feedback');
const before=(await state('overflow')).y;
await drag(...center(await bounds('#overflow .win-scroll-viewer-viewport')),0,-75,0);
assert((await state('overflow')).y>before);
await page.evaluate(()=>window.useAutoHideScrollBars());
await page.waitForTimeout(1000);
const edge=await bounds('#overflow .win-scrollbar');
const root=page.locator('#overflow .win-scrollbar');
assert.equal(await root.getAttribute('data-indicator-state'),'None');
const offset=(await state('overflow')).y;
await tap(edge.x+6,edge.y+edge.height-6);
assert.equal((await state('overflow')).y,offset+16);
await page.waitForTimeout(700);
const vp=await bounds('#overflow .win-scroll-viewer-viewport');
const start=(await state('overflow')).y;
await touch('touchStart',vp.x+30,vp.y+100);
await page.waitForTimeout(30);
assert.equal(await root.getAttribute('data-indicator-state'),'TouchIndicator');
await touch('touchEnd',0,0);
const pan=await bounds('#overflow .scrollbar-panning-thumb');
const [x,y]=center(pan);
await touch('touchStart',x,y);
await root.evaluate(el=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('thumb expansion did not animate')),3000);el.addEventListener('transitionstart', function onStart(e){if(e.propertyName==='width'&&e.target.classList.contains('scrollbar-thumb-visual')){clearTimeout(timer);el.removeEventListener('transitionstart',onStart);resolve()} })}));
await touch('touchMove',x,y+35);
assert((await state('overflow')).y>start,'drag updates the scroll position during the expansion');
const widthDuringDrag=Number.parseFloat(await css('#overflow .scrollbar-thumb-visual','width'));assert(widthDuringDrag<12,'expansion has not finished on the first drag update');
await page.waitForFunction(()=>getComputedStyle(document.querySelector('#overflow .scrollbar-thumb-visual')).width==='12px')
const expandedEndpoints=(await axialGeometry('overflow')).expanded;
await root.evaluate(el=>{window.thumbFold=[];const thumb=el.querySelector('.scrollbar-thumb-visual');for(const n of ['transitionstart','transitionend'])thumb.addEventListener(n,e=>{if(e.propertyName==='width')window.thumbFold.push(n)},{once:true})})
await touch('touchEnd',0,0);
assert((await state('overflow')).y>start);
await page.waitForFunction(()=>{
 const bar=document.querySelector('#overflow .win-scrollbar'), width=parseFloat(getComputedStyle(bar.querySelector('.scrollbar-thumb-visual')).width)
 return bar.classList.contains('touch-collapsing') && width<12 && width>8
})
assert.equal(await css('#overflow .scrollbar-mouse-root','visibility'),'visible')
await page.waitForFunction(()=>!document.querySelector('#overflow .win-scrollbar').classList.contains('touch-collapsing'))
assert.ok((await page.evaluate(()=>window.thumbFold)).includes('transitionstart'),'release plays reverse width transition')
sameThumb({expanded:expandedEndpoints,panning:(await axialGeometry('overflow')).panning},'vertical release');
assert.deepEqual(await vibrations(),[10,10,10],'collapsed panning thumb also vibrates only once when it expands');
await page.evaluate(()=>Object.defineProperty(navigator,'vibrate',{configurable:true,value:undefined}));
const noHapticsBefore=(await state('horizontal')).x;
const [horizontalX,horizontalY]=center(await bounds('#horizontal .scrollbar-thumb'));
await drag(horizontalX,horizontalY,-35,0);
assert((await state('horizontal')).x<noHapticsBefore,'touch dragging works with no vibration API');
await mockVibration();
const [mouseX,mouseY]=center(await bounds('#horizontal .scrollbar-thumb'));
await page.mouse.move(mouseX,mouseY);
await page.mouse.down();
await page.waitForTimeout(450);
await page.mouse.move(mouseX+24,mouseY);
await page.mouse.up();
assert.deepEqual(await vibrations(),[],'mouse thumb drags never vibrate');
console.log('PASS scrollbar touch haptic success/cancel/silent fallback; no-overflow retains track/arrows; Auto hides entire bar; CDP touch arrow/vertical thumb/horizontal thumb/content swipe/hidden edge/TouchIndicator thumb.');
} finally {await browser.close();await server.close()}

