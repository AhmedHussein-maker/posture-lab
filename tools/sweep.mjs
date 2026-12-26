import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE=process.env.BASE_URL||'https://ahmedhussein-maker.github.io/posture-lab/index.html';
const OUT=process.env.OUT_DIR||'/downloads/sweep', PORT=9733;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-sw','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
await S('Page.navigate',{url:BASE});await sleep(2600);
for(let i=0;i<6;i++){
  const ok=await ev(`(()=>{try{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const k='postureLab.state.v1';const raw=localStorage.getItem(k);if(!raw)return false;const s=JSON.parse(raw);s.unitTests={};for(let i=1;i<=5;i++)s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem(k,JSON.stringify(s));return true;}catch(e){return false;}})()`);
  if(ok) break;
  await sleep(800);
}
await sleep(400);await S('Page.reload');await sleep(1800);
const probe=`(()=>{const t=document.body.innerText;const stray=t.includes('class="lesson-h')||t.includes('<h3')||t.includes('undefined');const bad=['يُستورد','قيد الاستكمال','مكان محجوز للوسائط','بلا صورة بعد','تُستبدل'].filter(s=>t.includes(s));const ps=[...document.querySelectorAll('.screen p')].map(p=>p.textContent.trim()).filter(x=>x.length>0);return {stray,bad,chars:ps.reduce((a,b)=>a+b.length,0),paras:ps.length,tables:document.querySelectorAll('.table-wrap').length,title:(document.querySelector('.appbar__title')||{}).textContent||''};})()`;
const rows=[];
const counts={1:6,2:6,3:7,4:5,5:7,6:5};
for(let u=1;u<=6;u++){for(let n=1;n<=counts[u];n++){await ev(`location.hash='#/lesson/${u}/${n}'`);await sleep(700);rows.push({route:`lesson ${u}-${n}`,...(await ev(probe))});}}
for(let c=1;c<=21;c++){await ev(`location.hash='#/activity/${c}'`);await sleep(600);rows.push({route:`activity ${c}`,...(await ev(probe))});}
for(const [hash,name] of [['/','home'],['/units','units'],['/activities','activities'],['/quiz','quiz'],['/progress','progress'],['/toolkit','toolkit'],['/settings','settings'],['/read/intro','read intro'],['/read/a','read a'],['/read/b','read b'],['/read/c','read c'],['/read/d','read d'],['/read/e','read e'],['/read/f','read f'],['/read/g','read g'],['/read/h','read h'],['/read/library','read library'],['/read/refs','read refs']]){await ev(`location.hash='#${hash}'`);await sleep(750);rows.push({route:name,...(await ev(probe))});}
fs.writeFileSync('/tmp/sweep.json',JSON.stringify(rows,null,1));
const problems=rows.filter(r=>r.stray||r.bad.length||r.chars<200);
console.log('routes checked',rows.length);
console.log('problems =',JSON.stringify(problems));
console.log('lessons ok =',rows.filter(r=>r.route.startsWith('lesson ')&&r.chars>300).length,'/36');
const errs=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log('console errors count',errs.length,JSON.stringify(errs.slice(0,3)));
ws.close();chrome.kill('SIGKILL');process.exit(0);
