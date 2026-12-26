/* فحص شاشة «خط الاتزان» (فيديو + النقاط الخمس): سكرين شوت، نصوص، ترجمة، أخطاء كونسول. */
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const LANG=process.env.SHOT_LANG||'ar';
const BASE=process.env.BASE_URL||'http://127.0.0.1:8123/index.html';
const OUT=process.env.OUT_DIR||`/downloads/balance-${LANG}`;
const PORT=Number(process.env.CDP_PORT||9811);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-bal','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
await S('Network.enable');await S('Network.setCacheDisabled',{cacheDisabled:true});
await S('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:844});
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result?.value;};
const shot=async n=>{const{data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(data,'base64'));};
await S('Page.navigate',{url:BASE});await sleep(2200);
// شيل أي service worker وكاش قديم عشان نفحص الملفات الحالية مش نسخة محفوظة
await ev(`(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister();const ks=await caches.keys();for(const k of ks)await caches.delete(k);}catch(e){}return true;})()`);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.settings=s.settings||{};s.settings.lang=${JSON.stringify(LANG)};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(400);await S('Page.reload');await sleep(2000);

const leftover=`(() => {const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){let p=n.parentElement;while(p){if(p.hasAttribute&&p.hasAttribute('data-ar-content'))return NodeFilter.FILTER_REJECT;p=p.parentElement;}return NodeFilter.FILTER_ACCEPT;}});while(w.nextNode()){const t=w.currentNode.nodeValue.replace(/[\\u200e\\u200f]/g,'').trim();if(/[\\u0600-\\u06FF]/.test(t)&&t.length>1&&!/تشغيل JavaScript/.test(t))out.push(t);}return [...new Set(out)];})()`;

await ev(`location.hash='#/toolkit'`);await sleep(1200);
const loT=await ev(leftover);await shot('01-toolkit');
await ev(`location.hash='#/balance'`);await sleep(1300);
const info=await ev(`(() => {
  const rows=[...document.querySelectorAll('.rows .row')].map(r=>r.querySelector('.row__title').textContent.trim()+' — '+r.querySelector('.row__meta').textContent.trim());
  const btns=[...document.querySelectorAll('[data-bl]')].map(b=>b.textContent.trim());
  const fig=document.querySelector('.media__frame');
  return {rows,btns,hasVideo:!!document.querySelector('#blVideo'),
    placeholder:(document.querySelector('.media__empty-t')||{}).textContent||null,
    figH:fig?Math.round(fig.getBoundingClientRect().height):null,
    overflowX:document.documentElement.scrollWidth-document.documentElement.clientWidth};
})()`);
const lo=await ev(leftover);
await shot('02-balance');
// الزرار من غير فيديو: لازم يطلع تنبيه، مش خطأ
const beforeClick=await ev(`(()=>({hash:location.hash, btns:document.querySelectorAll('button[data-bl]').length, bodyStart:document.getElementById('view').innerHTML.slice(0,60)}))()`);
const clickRes=await ev(`(()=>{const b=document.querySelector('button[data-bl="play"]');if(!b)return 'NO-BUTTON';b.click();return 'clicked';})()`);
await sleep(400);
const toastTxt=await ev(`(()=>{const t=document.querySelector('.toast');return t?t.textContent.trim():null;})()`);
await shot('03-after-play');
const lo2=await ev(leftover);
console.log(JSON.stringify({lang:LANG,info,beforeClick,clickRes,toast:toastTxt,leftover:lo,leftoverAfter:lo2,leftoverToolkit:loT},null,1));
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
