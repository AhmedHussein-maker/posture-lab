import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE=process.env.BASE_URL||'https://ahmedhussein-maker.github.io/posture-lab/index.html', OUT=process.env.OUT_DIR||'/downloads/act', PORT=9755;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-act','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
let wsUrl=null;
for(let i=0;i<60;i++){try{const r=await fetch(`http://127.0.0.1:${PORT}/json/version`);const j=await r.json();wsUrl=j.webSocketDebuggerUrl;if(wsUrl)break;}catch{}await sleep(300);}
const ws=new WebSocket(wsUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
let idc=0;const pending=new Map();const events=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){const{resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(new Error(JSON.stringify(m.error))):resolve(m.result);}else if(m.method)events.push(m);};
const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++idc;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));setTimeout(()=>{if(pending.has(id)){pending.delete(id);reject(new Error('timeout '+method));}},30000);});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});
const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
const S=(m,p)=>send(m,p,sessionId);
await S('Page.enable');await S('Runtime.enable');await S('Log.enable');
await S('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:844});
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result?.value;};
const shot=async n=>{const{data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(data,'base64'));console.log('shot',n);};
await S('Page.navigate',{url:BASE});await sleep(2500);
for(let i=0;i<6;i++){const ok=await ev(`(()=>{try{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}return !!localStorage.getItem('postureLab.state.v1');}catch(e){return false;}})()`);if(ok)break;await sleep(700);}
await ev(`location.hash='#/activities'`);await sleep(1500);
console.log('card =',JSON.stringify(await ev(`(()=>{
  const c=document.querySelector('.act'); if(!c) return {found:false, listHtml:(document.getElementById('actList')||{}).innerHTML?.slice(0,200)};
  const t=c.querySelector('.act__title'), m=c.querySelector('.act__meta'), d=c.querySelector('.act__desc');
  const cs=e=>{const s=getComputedStyle(e);return {color:s.color,bg:s.backgroundColor,fs:s.fontSize,disp:s.display,vis:s.visibility,w:Math.round(e.getBoundingClientRect().width),h:Math.round(e.getBoundingClientRect().height),x:Math.round(e.getBoundingClientRect().left)};};
  return {found:true, text:c.innerText.replace(/\\n/g,' | '), title:cs(t), meta:cs(m), desc:cs(d), card:cs(c), scrollW:document.documentElement.scrollWidth, listCount:document.querySelectorAll('.act').length};
})()`)));
console.log('metaStyle =',JSON.stringify(await ev(`(()=>{const m=document.querySelector('.act__meta');const s=getComputedStyle(m);const a=m.closest('a');const as=getComputedStyle(a);return {wrap:s.flexWrap,width:s.width,disp:s.display,aWidth:as.width,aDisplay:as.display,aMinW:as.minWidth,anchorRect:Math.round(a.getBoundingClientRect().width)};})()`)));
console.log('chips =',JSON.stringify(await ev(`(()=>[...document.querySelectorAll('.act__meta .chip')].slice(0,4).map(c=>({t:c.textContent.trim().slice(0,30),w:Math.round(c.getBoundingClientRect().width),ws:getComputedStyle(c).whiteSpace,shrink:getComputedStyle(c).flexShrink})))()`)));
console.log('overflowers =',JSON.stringify(await ev(`(()=>{const out=[];document.querySelectorAll('*').forEach(e=>{if(e.scrollWidth>e.clientWidth+2&&e.clientWidth>0){out.push({tag:e.tagName,cls:(e.className||'').toString().slice(0,36),sw:e.scrollWidth,cw:e.clientWidth,ov:getComputedStyle(e).overflowX});}});return out.slice(0,12);})()`)));
console.log('wide =',JSON.stringify(await ev(`(()=>{const out=[];document.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width>395||r.right>395.5){out.push({tag:e.tagName,cls:(e.className||'').toString().slice(0,40),w:Math.round(r.width),l:Math.round(r.left),r:Math.round(r.right),sw:e.scrollWidth,cw:e.clientWidth});}});return out.slice(0,14);})()`)));
await shot('ac01-list-top');
// سكرين لكارت واحد كامل
const clip=await ev(`(()=>{const c=document.querySelector('.act');const r=c.getBoundingClientRect();return {x:r.left+window.scrollX,y:r.top+window.scrollY,width:r.width,height:r.height};})()`);
const {data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true,clip:{x:clip.x,y:clip.y,width:clip.width,height:clip.height,scale:2}});
fs.writeFileSync(`${OUT}/ac02-one-card.png`,Buffer.from(data,'base64'));
console.log('shot ac02-one-card', JSON.stringify(clip));
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');process.exit(0);
