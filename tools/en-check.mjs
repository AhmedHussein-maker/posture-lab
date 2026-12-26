import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE=process.env.BASE_URL||'http://127.0.0.1:8123/index.html', OUT=process.env.OUT_DIR||'/downloads/en', PORT=9797;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-en','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
await S('Page.navigate',{url:BASE});await sleep(2300);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.settings=s.settings||{};s.settings.lang='en';s.unitTests=s.unitTests||{};s.unitTests[1]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(500);await S('Page.reload');await sleep(1900);
const leftover = `(() => {
  const out=[];
  const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode(n){
    let p=n.parentElement; while(p){ if(p.hasAttribute && p.hasAttribute('data-ar-content')) return NodeFilter.FILTER_REJECT; p=p.parentElement; }
    return NodeFilter.FILTER_ACCEPT;
  }});
  while(w.nextNode()){ const t=w.currentNode.nodeValue.trim(); if(/[\\u0600-\\u06FF]/.test(t)) out.push(t); }
  return [...new Set(out)].slice(0,25);
})()`;
for (const [hash,name] of [['/','en01-home'],['/lesson/1/1','en02-lesson'],['/quiz/1','en03-quiz']]) {
  await ev(`location.hash='#${hash}'`);await sleep(1300);
  const lo=await ev(leftover);
  console.log(name,'leftover-ar:',JSON.stringify(lo));
  await shot(name);
}
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
