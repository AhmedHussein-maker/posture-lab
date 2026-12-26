import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE=process.env.BASE_URL||'http://127.0.0.1:8123/index.html', OUT=process.env.OUT_DIR||'/downloads/tables', PORT=9711;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-tb2','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
await S('Page.navigate',{url:BASE});await sleep(1900);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();document.querySelector('[data-action="accept"]').click();}const k='postureLab.state.v1';const s=JSON.parse(localStorage.getItem(k));s.unitTests={};for(let i=1;i<=5;i++)s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem(k,JSON.stringify(s));return true;})()`);
await sleep(400);await S('Page.reload');await sleep(1700);
const cases=[['1','1','tb01-lesson1-1-table'],['3','3','tb02-lesson3-3-table'],['4','4','tb03-lesson4-4-table']];
for(const [u,n,name] of cases){
  await ev(`location.hash='#/lesson/${u}/${n}'`);await sleep(1300);
  const info=await ev(`(()=>{const w=[...document.querySelectorAll('.table-wrap')];return {tables:w.map(t=>({cols:t.querySelectorAll('thead th').length,rows:t.querySelectorAll('tbody tr').length})),caps:[...document.querySelectorAll('.table-cap')].map(c=>c.textContent.replace(/\\s+/g,' ').trim()),paras:[...document.querySelectorAll('.screen p')].filter(p=>p.textContent.length>60).length,placeholder:document.body.textContent.includes('يُستورد')};})()`);
  console.log('lesson '+u+'/'+n+' =',JSON.stringify(info));
  await ev(`(()=>{const t=document.querySelector('.table-wrap');if(t){t.scrollIntoView({block:'center'});}return true;})()`);await sleep(500);
  await shot(name);
}
// حقيبة الأدوات + قراءة
await ev(`location.hash='#/toolkit'`);await sleep(1200);
console.log('toolkit =',JSON.stringify(await ev(`({rows:document.querySelectorAll('.row').length,links:[...document.querySelectorAll('a.row')].map(a=>a.getAttribute('href')).slice(0,12)})`)));
await shot('tb04-toolkit');
await ev(`location.hash='#/read/intro'`);await sleep(1200);
console.log('intro =',JSON.stringify(await ev(`({title:document.querySelector('.appbar__title').textContent,chars:document.body.textContent.length,paras:[...document.querySelectorAll('.screen p')].filter(p=>p.textContent.length>60).length})`)));
await shot('tb05-intro');
await ev(`location.hash='#/read/a'`);await sleep(1200);
console.log('annex a =',JSON.stringify(await ev(`({title:document.querySelector('.appbar__title').textContent,tables:document.querySelectorAll('.table-wrap').length,cols:[...document.querySelectorAll('.table-wrap thead th')].length})`)));
await shot('tb06-annex-a');
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('errors',JSON.stringify(errs));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
