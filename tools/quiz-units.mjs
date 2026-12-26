import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE='https://ahmedhussein-maker.github.io/posture-lab/index.html', OUT='/downloads/quiz', PORT=9788;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-qu','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
const shot=async n=>{const{data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(data,'base64'));};
await S('Page.navigate',{url:BASE});await sleep(2600);
for(let i=0;i<6;i++){const ok=await ev(`(()=>{try{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}return !!localStorage.getItem('postureLab.state.v1');}catch(e){return false;}})()`);if(ok)break;await sleep(700);}
await ev(`location.hash='#/settings'`);await sleep(900);
console.log('version',JSON.stringify(await ev(`document.body.innerText.match(/v\\d+/g)`)));
for(const u of [1,3,4,5,6]){
  await ev(`location.hash='#/quiz/${u}'`);await sleep(1300);
  const r=await ev(`(()=>{const t=document.body.innerText;const m=t.match(/اختبار الوحدة [٠-٩]+\\s*·\\s*[٠-٩]+ أسئلة/);return {head:m?m[0]:t.slice(0,60).replace(/\\n/g,' '),opts:document.querySelectorAll('.opt, [data-opt]').length,q:t.includes('السؤال ١')};})()`);
  console.log('unit',u,JSON.stringify(r));
  if(u===5) await shot('qz05-unit5-quiz');
}
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');process.exit(0);
