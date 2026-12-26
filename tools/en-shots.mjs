import fs from 'node:fs';
import { spawn } from 'node:child_process';
const LANG=process.env.SHOT_LANG||'en';
const BASE=process.env.BASE_URL||'http://127.0.0.1:8123/index.html', OUT=process.env.OUT_DIR||'/downloads/en-all', PORT=9799;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-shotsA','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
await S('Page.navigate',{url:BASE});await sleep(2500);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.settings=s.settings||{};s.settings.lang=${JSON.stringify(LANG)};s.unitTests={};for(let i=1;i<=5;i++)s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(500);await S('Page.reload');await sleep(2200);
const ver = await ev(`(document.querySelector('.version__v')||{}).textContent||''`);
const leftover = `(() => {
  const out=[];
  const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode(n){
    let p=n.parentElement; while(p){ if(p.hasAttribute && p.hasAttribute('data-ar-content')) return NodeFilter.FILTER_REJECT; p=p.parentElement; }
    return NodeFilter.FILTER_ACCEPT;
  }});
  while(w.nextNode()){ const t=w.currentNode.nodeValue.replace(/[\\u200e\\u200f]/g,'').trim(); if(/[\\u0600-\\u06FF]/.test(t)&&t.length>1) out.push(t); }
  return [...new Set(out)];
})()`;
const CUSTOM = process.env.SHOT_ROUTES ? process.env.SHOT_ROUTES.split(',').map(x=>{const [h,n]=x.split(':');return [h,n];}) : null;
const routes=CUSTOM||[[process.env.SHOT_HOME||'/','01-home'],['/units','02-units'],['/unit/1','03-unit'],['/lesson/1/1','04-lesson'],['/activities','05-activities'],['/activity/15','06-activity'],['/quiz','07-quiz'],['/quiz/1','08-quiz-unit'],['/progress','09-progress'],['/toolkit','10-toolkit'],['/read/a','11-read'],['/settings','12-settings']];
let total=0;
for (const [hash,name] of routes) {
  await ev(`location.hash='#${hash}'`);await sleep(1400);
  const lo=await ev(leftover);
  total+=lo.length;
  console.log(name,'ar-leftover:',lo.length, lo.slice(0,3).join(' | '));
  await shot(name);
}
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('version-line',JSON.stringify(ver));
console.log('total-leftover',total);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
