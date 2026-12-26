/* سكرين شوت للشاشات المطلوبة بلغة/مظهر محددين، مع كاش معطّل. */
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const LANG=process.env.SHOT_LANG||'ar';
const THEME=process.env.THEME||'light';
const OUT=process.env.OUT_DIR||`/downloads/shots-${LANG}`;
const PORT=Number(process.env.CDP_PORT||9891);
const BASE=process.env.BASE_URL||'http://127.0.0.1:8123/index.html';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-sh2','--no-first-run','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
let wsUrl=null;for(let i=0;i<60;i++){try{const r=await fetch(`http://127.0.0.1:${PORT}/json/version`);const j=await r.json();wsUrl=j.webSocketDebuggerUrl;if(wsUrl)break;}catch{}await sleep(300);}
const ws=new WebSocket(wsUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
let idc=0;const pending=new Map();const events=[];
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){const{resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(new Error(JSON.stringify(m.error))):resolve(m.result);}else if(m.method)events.push(m);};
const send=(m,p,s)=>new Promise((resolve,reject)=>{const id=++idc;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method:m,params:p,...(s?{sessionId:s}:{})}));setTimeout(()=>{if(pending.has(id)){pending.delete(id);reject(new Error('timeout '+m));}},30000);});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});
const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
const S=(m,p)=>send(m,p,sessionId);
await S('Page.enable');await S('Runtime.enable');await S('Log.enable');await S('Network.enable');await S('Network.setCacheDisabled',{cacheDisabled:true});
await S('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:844});
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,400));return r.result?.value;};
const shot=async n=>{const{data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(data,'base64'));};
await S('Page.navigate',{url:BASE});await sleep(2300);
await ev(`(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister();const ks=await caches.keys();for(const k of ks)await caches.delete(k);}catch(e){}return true;})()`);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.settings=s.settings||{};s.settings.lang=${JSON.stringify(LANG)};s.theme=${JSON.stringify(THEME)};s.unitTests={};for(let i=1;i<=5;i++)s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(400);await S('Page.reload');await sleep(1900);
const routes=(process.env.SHOT_ROUTES||'/|/units|/lesson/1/1|/quiz|/settings').split('|');
const names=(process.env.SHOT_NAMES||'home|units|lesson|quiz|settings').split('|');
for(let i=0;i<routes.length;i++){
  await ev(`location.hash='#${routes[i]}'`);await sleep(1300);
  await ev(`window.scrollTo(0,0)`);await sleep(200);
  await shot(`${String(i+1).padStart(2,'0')}-${names[i]||'shot'}`);
}
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
