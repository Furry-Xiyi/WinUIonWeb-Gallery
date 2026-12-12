// Run after npm run build with Node 22+ and Microsoft Edge installed.

import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
const edge=process.env.EDGE_PATH ?? process.env['ProgramFiles(x86)']+'/Microsoft/Edge/Application/msedge.exe';
const dir=process.cwd();
const locale=process.env.LAYOUT_LOCALE ?? 'en-US';
const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',woff2:'font/woff2',png:'image/png',svg:'image/svg+xml'};
const server=createServer(async (req,res)=>{
  const p=new URL(req.url,'http://localhost').pathname;
  let rel=p.replace(/^\/WinUIonWeb\//,'').replace(/^\//,'');
  if(rel.includes('..')) return res.writeHead(403).end();
  if(!rel || !rel.split('/').pop().includes('.')) rel='index.html';
  try {const bytes=await readFile(join(process.env.GALLERY_DIST || join(dir,'dist'),rel));const body=rel.endsWith(".html")?bytes.toString().replace("<head>","<head><script>Object.defineProperty(navigator,'language',{get:()=>"+JSON.stringify(locale)+"});</script>"):bytes;res.writeHead(200,{'Content-Type':mime[rel.split('.').pop()]??'application/octet-stream'}).end(body);}
  catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const profile=await mkdtemp(join(tmpdir(),'winuionweb-gallery-layout-'));
const child=spawn(edge,['--headless=new','--disable-gpu','--no-first-run','--disable-extensions','--disable-sync','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let ws;
try {
 let port;
 for(let i=0;i<100;i++){try{port=(await readFile(join(profile,'DevToolsActivePort'),'utf8')).split(/\r?\n/)[0];break;}catch{await delay(120);}}
 if(!port)throw Error('Edge headless CDP port was not ready');
 const pages=await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
 ws=new WebSocket(pages.find(p=>p.type==='page').webSocketDebuggerUrl);
 await new Promise((ok,no)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',no,{once:true});});
 let id=0;const pending=new Map();
 ws.addEventListener('message',({data})=>{const m=JSON.parse(data);const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.no(Error(m.error.message)):p.ok(m.result);}});
 const cdp=(method,params={})=>new Promise((ok,no)=>{const key=++id;pending.set(key,{ok,no});ws.send(JSON.stringify({id:key,method,params}));});
 const evaluate=async exp=>{const obj=await cdp('Runtime.evaluate',{expression:exp,returnByValue:true,awaitPromise:true});if(obj.exceptionDetails)throw Error(obj.exceptionDetails.exception?.description??obj.exceptionDetails.text);return obj.result.value;};
 await cdp('DOM.enable');await cdp('CSS.enable');
 const url='http://127.0.0.1:'+server.address().port+'/WinUIonWeb/';
 await cdp('Emulation.setDeviceMetricsOverride',{width:1536,height:976,deviceScaleFactor:1.25,mobile:false});
 await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});
 await cdp('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]});
 await cdp('Emulation.setLocaleOverride',{locale:locale});
 await cdp('Page.addScriptToEvaluateOnNewDocument',{source:'Object.defineProperty(Navigator.prototype,"language",{get:()=>'+JSON.stringify(locale)+'})'});
 await cdp('Page.navigate',{url});
 const waitFor=async exp=>{for(let i=0;i<70;i++){if(await evaluate(exp))return;await delay(70);}throw Error(exp);};
 const click=async exp=>{
   const point=await evaluate('(()=>{const e='+exp+';e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
   for(const type of ['mousePressed','mouseReleased'])await cdp('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
   await delay(350);
 };
 const close='document.querySelector(\'[data-template-part="CloseButton"]\')';
 await waitFor(close);
 await click(close);

 const near=(got,expected,label)=>{if(Math.abs(got-expected)>.1)throw Error(label+': '+got+' != '+expected);};
 const equals=(got,expected,label)=>{if(got!==expected)throw Error(label+': '+got+' != '+expected);};
 const get=(sel)=>'document.querySelector('+JSON.stringify(sel)+')';
 const go=async (route,selector)=>{
  await evaluate('location.hash='+JSON.stringify('#/'+route));
  await waitFor(get(selector));
  await delay(180);
 };
 const moveAway=async()=>cdp('Input.dispatchMouseEvent',{type:'mouseMoved',x:1,y:1});
 const force=async (selector,forcedPseudoClasses)=>{
  const {root}=await cdp('DOM.getDocument');
  const {nodeId}=await cdp('DOM.querySelector',{nodeId:root.nodeId,selector});
  if(!nodeId)throw Error('Missing fixture: '+selector);
  await cdp('CSS.forcePseudoState',{nodeId,forcedPseudoClasses});
  await delay(380);
 };
 const metrics=async (selector,key)=>{
  return evaluate('('+((selector,key)=>{
   const e=document.querySelector(selector);const p=document.createElement('span');e.appendChild(p);p.style.color='var(--'+key+')';const s=getComputedStyle(e),r=e.getBoundingClientRect();
   const out={width:r.width,height:r.height,fill:s.backgroundColor,thickness:s.borderTopWidth,brush:getComputedStyle(p).color};p.remove();return out;
  }).toString()+')('+JSON.stringify(selector)+','+JSON.stringify(key)+')');
 };
 const check=async()=>{
  const box='.example-display .win-checkbox.is-unchecked .checkbox-box';
  await moveAway();
  await go('checkbox',box);
  const normal=await metrics(box,'CheckBoxCheckBackgroundFillUnchecked');
  equals(normal.fill,normal.brush,'CheckBox default fill');near(normal.width,20,'CheckBox glyph');
  await force('.example-display .win-checkbox.is-unchecked',['hover']);const over=await metrics(box,'CheckBoxCheckBackgroundFillUncheckedPointerOver');equals(over.fill,over.brush,'CheckBox hover fill');
  const three='document.querySelectorAll(".example-display [role=checkbox]")[1]';
  await evaluate(three+'.click()');
  equals(await evaluate(three+'.getAttribute("aria-checked")'),'true','CheckBox first click selects');
  await evaluate(three+'.click()');
  equals(await evaluate(three+'.getAttribute("aria-checked")'),'mixed','CheckBox second click enters three-state mixed');
  const mixedBox='.example-display [role=checkbox][aria-checked="mixed"]';
  await force(mixedBox,['hover']);
  const mixed=await metrics(mixedBox+' .checkbox-box','CheckBoxCheckBackgroundFillIndeterminatePointerOver');
  equals(mixed.fill,mixed.brush,'CheckBox indeterminate hover fill');
  await moveAway();
  const radio='.example-display .win-radio-button';
  await go('radiobutton',radio);
  await evaluate(get(radio)+'.querySelector("input").click()');
  const dot=radio+'.is-checked .win-radio-check';
  await moveAway();await delay(200);near((await metrics(dot,'RadioButtonCheckGlyphFill')).width,12,'RadioButton checked marker');
  await force(radio+'.is-checked',['hover']);near((await metrics(dot,'RadioButtonCheckGlyphFillPointerOver')).width,14,'RadioButton hover marker');
  await force(radio+'.is-checked',['hover','active']);
  await delay(220);near((await metrics(dot,'RadioButtonCheckGlyphFillPressed')).width,10,'RadioButton pressed marker');
  await force(radio+'.is-checked',[]);
  await moveAway();
  const sw='.example-display .win-switch:not(.is-on) .track';
  await go('toggleswitch',sw);
  const track=await metrics(sw,'ToggleSwitchFillOff');near(track.width,40,'ToggleSwitch track width');near(track.height,20,'ToggleSwitch track height');
  await force('.example-display .win-switch-wrap',['hover']);
  const switchHover=await metrics(sw,'ToggleSwitchFillOffPointerOver');equals(switchHover.fill,switchHover.brush,'ToggleSwitch off track when hovering label');
  await evaluate(get('.example-display .win-switch-wrap')+'.click()');
  await delay(350); const swOn='.example-display .win-switch.is-on .track';
  equals((await metrics(swOn,'ToggleSwitchFillOn')).thickness,'0px','ToggleSwitch normal on outline');
  await cdp('Emulation.setEmulatedMedia',{features:[{name:'forced-colors',value:'active'}]});
  await delay(160);equals((await metrics(swOn,'ToggleSwitchFillOn')).thickness,'1px','ToggleSwitch forced-colors on outline');
 };
 await check();
 console.log('WinUI Gallery CheckBox, RadioButton, ToggleSwitch visual states passed in Edge.');
} finally { ws?.close();child.kill();server.close(); }
