import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright');
const html='<!doctype html><html class="theme-light"><head><link rel="stylesheet" href="/style.css"><script type="importmap">{"imports":{"vue":"/vue.mjs","mathlive/ssr":"/math.mjs"}}</script></head><body><div id="app"></div><script type="module" src="/test.mjs"></script></body></html>';
const script=String.raw`import {createApp,h,resolveComponent} from "vue";import plugin from "/index.js";
const brush="{ThemeResource AcrylicInAppFillColorDefaultBrush}";
const root=createApp({render(){return h("div",{style:{padding:"0px",display:"grid",gap:"90px",justifyContent:"center"}},[
 h("style",".win-acrylic-noise{visibility:hidden!important}html,body{padding:0;margin:0;min-height:100%;background:linear-gradient(90deg,#f02527 0 50%,#183bed 50% 100%) fixed}"),
 h(resolveComponent("Rectangle"),{id:"sample",Fill:brush,Width:660,Height:70}),
 h(resolveComponent("Grid"),{id:"grid",Background:brush,Padding:"12",Width:660,Height:70}),
]);}});root.use(plugin);root.mount("#app");`;
const paths={'/vue.mjs':'node_modules/vue/dist/vue.esm-browser.prod.js','/math.mjs':'node_modules/mathlive/mathlive-ssr.min.mjs'};
const server=createServer(async(q,s)=>{try{
 const p=new URL(q.url,'http://localhost').pathname;
 if(p==='/')return s.writeHead(200,{'Content-Type':'text/html'}).end(html);
 if(p==='/test.mjs')return s.writeHead(200,{'Content-Type':'text/javascript'}).end(script);
 const file=paths[p]||path.join('dist-lib',path.basename(p));
 const bytes=await readFile(file); return s.writeHead(200,{'Content-Type':p.endsWith('.css')?'text/css':'text/javascript'}).end(bytes);
}catch{s.writeHead(404).end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:660,height:500}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 const clipSample=async(sel)=>{const el=page.locator(sel),box=await el.boundingBox();const png=await page.screenshot({clip:{x:Math.floor(box.x),y:Math.floor(box.y),width:Math.floor(box.width),height:Math.floor(box.height)}});return page.evaluate(async data=>{const img=new Image();img.src='data:image/png;base64,'+data;await img.decode();const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const ctx=c.getContext('2d');ctx.drawImage(img,0,0);const mean=(x)=>{const data=ctx.getImageData(x,Math.floor(c.height/2)-5,10,10).data;return [0,1,2].map(i=>Math.round(data.filter((_,d)=>d%4===i).reduce((a,b)=>a+b)/100));};return [210,300,330,360,450].map(x=>Array.from(ctx.getImageData(x,Math.floor(c.height/2),1,1).data).slice(0,3));},png.toString('base64'));};
 for(const theme of ['light','dark']){
  await page.evaluate(t=>document.documentElement.className='theme-'+t,theme);await page.waitForTimeout(650);
  const sample=await clipSample('#sample');const grid=await clipSample('#grid');

  // Same inputs were rendered through Windows Direct2D using the WinUI
  // default-preset blur, luminosity, and color effects (noise omitted).
  const reference = theme === 'dark'
    ? [[134,8,9],[126,8,30],[86,16,94],[32,30,159],[7,37,188]]
    : [[253,219,219],[248,219,225],[236,220,238],[223,222,248],[217,223,252]];
  for (const [name,result] of Object.entries({sample,grid})) {
    for (const [i,rgb] of result.entries()) {
      for (const [channel,value] of rgb.entries()) {
        assert.ok(Math.abs(value-reference[i][channel])<=5,
          [theme, name, i, channel, value, reference[i][channel]].join(' '));
      }
    }
  }
  console.log(theme,{sample,grid});
 }
 assert.deepEqual(errors,[]);
}finally{await browser.close();server.close();}
