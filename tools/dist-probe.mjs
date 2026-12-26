import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE='https://ahmedhussein-maker.github.io/posture-lab/index.html', PORT=9777;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-ds','--no-first-run','--no-default-browser-check','--disable-gpu','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
await S('Page.navigate',{url:BASE});await sleep(2500);
for(let i=0;i<6;i++){const ok=await ev(`(()=>{try{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}return !!localStorage.getItem('postureLab.state.v1');}catch(e){return false;}})()`);if(ok)break;await sleep(700);}
await ev(`location.hash='#/settings'`);await sleep(1000);
console.log('version',JSON.stringify(await ev(`document.body.innerText.match(/v\\d+/g)`)));
const dist=await ev(`(async()=>{ const m=await import('./assets/js/data/questions.js'); const out={}; for(const u of [3,4,5,6]){ const qs=m.QUESTIONS.filter(q=>q.unit===u); const pos=[0,0,0,0]; for(const q of qs.filter(q=>q.type==='mcq')) pos[q.answer]++; const tfp=[0,0]; for(const q of qs.filter(q=>q.type==='tf')) tfp[q.answer]++; out[u]={mcq:pos,tf:tfp,total:qs.length}; } return out; })()`);
console.log('dist',JSON.stringify(dist));
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');process.exit(0);
