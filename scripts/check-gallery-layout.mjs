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
  try {const bytes=await readFile(join(dir,'dist',rel));const body=rel.endsWith(".html")?bytes.toString().replace("<head>","<head><script>Object.defineProperty(navigator,'language',{get:()=>"+JSON.stringify(locale)+"});</script>"):bytes;res.writeHead(200,{'Content-Type':mime[rel.split('.').pop()]??'application/octet-stream'}).end(body);}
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
 const waitFor=async exp=>{for(let i=0;i<22;i++){if(await evaluate(exp))return;await delay(70);}throw Error(exp);};
 const click=async exp=>{
   const point=await evaluate('(()=>{const e='+exp+';e.scrollIntoView({block:"nearest"});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()');
   for(const type of ['mousePressed','mouseReleased'])await cdp('Input.dispatchMouseEvent',{type,...point,button:'left',clickCount:1});
   await delay(350);
 };
 const close='document.querySelector(\'[data-template-part="CloseButton"]\')';
 await waitFor(close);
 await click(close);
 const routeEntries=[...((await readFile(join(dir,'src/gallery/router.ts'),'utf8')).matchAll(/^\s+(\w+): \(\) => import\('\.\/pages\/([^']+)'\)/gm))];
 const results=[];
 for(const [,route,file] of routeEntries){
  const markup=await readFile(join(dir,'src/gallery/pages',file),'utf8');
  if(!/<ControlExample(?:\s|Base)/.test(markup))continue;
  if(process.env.LAYOUT_FILTER && !new RegExp(process.env.LAYOUT_FILTER).test(route))continue; const widths=[1536,700,390];
  for(const width of widths){
   await cdp('Emulation.setDeviceMetricsOverride',{width,height:940,deviceScaleFactor:1,mobile:false});
   if(await evaluate('location.hash!=='+JSON.stringify('#/'+route))) {
    await evaluate('window.previousExample=document.querySelector(".control-example-root");location.hash='+JSON.stringify('#/'+route));
   }else await evaluate('window.previousExample=null');
   try{
    await waitFor('location.hash==='+JSON.stringify('#/'+route)+' && document.querySelector(".control-example-root") && window.previousExample!==document.querySelector(".control-example-root")');
    await delay(180);
    const metrics=await evaluate('('+(() => {
      return [...document.querySelectorAll('.example-options')].map(e=>{
       const r=e.getBoundingClientRect(), host=e.closest('.example-container').getBoundingClientRect();
       const controls=[...e.querySelectorAll('input:not([type=hidden]),select,textarea,button,[role=switch],[role=combobox]')].filter(i=>i.getBoundingClientRect().width>0&&i.getBoundingClientRect().height>0&&getComputedStyle(i).visibility!=='hidden'&&getComputedStyle(i).opacity!=='0');
       const collisions=[];
       for(let a=0;a<controls.length;a++)for(let b=a+1;b<controls.length;b++){
        const l=controls[a],m=controls[b]; if(l.contains(m)||m.contains(l))continue;
        let x=l.getBoundingClientRect(),y=m.getBoundingClientRect();
        if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>3 && Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>3)collisions.push([l.getAttribute('aria-label')||l.value||l.className,m.getAttribute('aria-label')||m.value||m.className]);
       }
       const outside=controls.filter(i=>{const b=i.getBoundingClientRect();return b.right>r.right+2||b.left<r.left-2||b.bottom>r.bottom+2||b.top<r.top-2}).map(i=>i.getAttribute('aria-label')||i.className);
       const numbers=[...e.querySelectorAll('.win-number-box')].map(n=>({row:n.getAttribute('grid.row'),col:n.getAttribute('grid.column'),y:Math.round(n.getBoundingClientRect().top-r.top),left:Math.round(n.getBoundingClientRect().left-r.left),width:Math.round(n.getBoundingClientRect().width)}));
       return {controls:controls.length,collisions,outside,numbers,width:Math.round(r.width),host:Math.round(host.width)};
      });
    }).toString()+')()');
    if(route==='slider'){
      const range=metrics.find(panel=>panel.numbers.length===4);
      if(!range || range.numbers.some((box,i)=>box.row!==String(i)||box.col!=='1'||(i>0&&box.y<=range.numbers[i-1].y))){
        throw Error('Slider range fields must occupy Grid rows 0–3 in column 1');
      }
    }
    results.push({route,width,metrics});
   }catch(error){results.push({route,width,error:String(error)})}
  }
 }
 const {writeFile}=await import('node:fs/promises');
 await writeFile(join(tmpdir(),'layout-'+(process.env.RUN_LAYOUT||'before')+'.json'),JSON.stringify(results,null,2));
 for(const {route,width,metrics,error} of results)if(error||metrics.some(m=>m.outside.length||m.collisions.length))console.log(JSON.stringify({route,width,error,metrics:metrics?.filter(m=>m.collisions.length||m.outside.length)}));
 console.log('Scanned',new Set(results.map(r=>r.route)).size,'routes');
 if(!results.length || results.some(({error,metrics})=>error||metrics.some(m=>m.outside.length||m.collisions.length))) process.exitCode=1;
 } finally {ws?.close();child.kill();server.close();}


