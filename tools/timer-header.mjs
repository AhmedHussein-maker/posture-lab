/* هيدر شاشة الاختبار: شريحة المؤقت بعرض كافٍ مع أوسع قيمة (٥٩:٥٩) وأصغر قيمة (٠٠:٠٠). */
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const OUT='/downloads/timer'; fs.mkdirSync(OUT,{recursive:true});
const PORT=Number(process.env.CDP_PORT||9831);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-timer','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
let wsUrl=null;
for(let i=0;i<60;i++){try{const r=await fetch(`http://127.0.0.1:${PORT}/json/version`);const j=await r.json();wsUrl=j.webSocketDebuggerUrl;if(wsUrl)break;}catch{}await sleep(300);}
const ws=new WebSocket(wsUrl);await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej;});
let idc=0;const pending=new Map();
ws.onmessage=ev=>{const m=JSON.parse(ev.data);if(m.id&&pending.has(m.id)){const{resolve,reject}=pending.get(m.id);pending.delete(m.id);m.error?reject(new Error(JSON.stringify(m.error))):resolve(m.result);}};
const send=(method,params={},sessionId)=>new Promise((resolve,reject)=>{const id=++idc;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params,...(sessionId?{sessionId}:{})}));setTimeout(()=>{if(pending.has(id)){pending.delete(id);reject(new Error('timeout '+method));}},30000);});
const {targetId}=await send('Target.createTarget',{url:'about:blank'});
const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
const S=(m,p)=>send(m,p,sessionId);
await S('Page.enable');await S('Runtime.enable');
await S('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:844});
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails));return r.result?.value;};
const shot=async(n,clip)=>{const{data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true,...(clip?{clip}:{})});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(data,'base64'));};
const out={};
for(const lang of ['ar','en']){
  await S('Page.navigate',{url:'http://127.0.0.1:8123/index.html#/quiz/1'});await sleep(1800);
  await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}return 1})()`);
  await sleep(300);
  await ev(`(()=>{try{const raw=localStorage.getItem('postureLab.state.v1');const s=raw?JSON.parse(raw):{};s.settings=s.settings||{};s.settings.lang=${JSON.stringify(lang)};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}catch(e){};return 1})()`);
  await S('Page.reload');await sleep(1600);
  await ev(`location.hash='#/quiz/1'`);await sleep(1700);
  const vals=lang==='ar'?['٠٠:٠٠','٥٩:٥٩']:['00:00','59:59'];
  out[lang]={};
  for(const v of vals){
    const m=await ev(`(()=>{const t=document.getElementById('quizTimer');if(!t)return {err:'no timer'};t.textContent=${JSON.stringify(v)};const r=t.getBoundingClientRect();const cs=getComputedStyle(t);return {text:t.textContent,w:Math.round(r.width),h:Math.round(r.height),left:Math.round(r.left),right:Math.round(r.right),scrollW:t.scrollWidth,clientW:t.clientWidth,overflow:t.scrollWidth>t.clientWidth+0.5,minW:cs.minWidth,fs:cs.fontSize,inside:r.left>=0&&r.right<=390};})()`);
    out[lang][v]=m;
    await shot(`${lang}-${v.replace(':','')}`,{x:0,y:0,width:390,height:120,scale:2});
  }
}
console.log(JSON.stringify(out,null,1));
ws.close();chrome.kill('SIGKILL');server.kill('SIGKILL');process.exit(0);
