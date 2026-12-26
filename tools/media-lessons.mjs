import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE=process.env.BASE_URL||'http://127.0.0.1:8123/index.html', OUT=process.env.OUT_DIR||'/downloads/bend', PORT=9795;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-ml','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--autoplay-policy=no-user-gesture-required','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
await S('Page.navigate',{url:BASE});await sleep(2200);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.unitTests=s.unitTests||{};s.unitTests[1]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(400);await S('Page.reload');await sleep(1800);
for (const [u,n] of [[2,1],[2,2],[2,5],[2,6],[1,1]]) {
  await ev(`location.hash='#/lesson/${u}/${n}'`);await sleep(1200);
  const info = await ev(`(()=>{const v=document.getElementById('view');const first=v.firstElementChild? v.firstElementChild.tagName : null;const bad=/<h3 class="lesson-h">|class="lesson-h>/.test(v.textContent);const hs=v.querySelectorAll('h3.lesson-h').length;const stray=v.textContent.includes('class="lesson-h');return {first,headings:hs,strayText:stray,media:!!v.querySelector('[data-media]')};})()`);
  console.log(`lesson ${u}/${n}`, JSON.stringify(info));
  if(u===2&&n===6){await ev(`document.querySelector('[data-media-play]').click();true`);await sleep(1800);console.log('playing', JSON.stringify(await ev(`(()=>{const x=document.querySelector('video.media__video');return x?{paused:x.paused,t:Math.round(x.currentTime*10)/10,w:x.videoWidth}:null;})()`)));await shot('bd04-lesson2-6-fixed');}
  if(u===2&&n===1){await shot('bd05-lesson2-1-fixed');}
}
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
