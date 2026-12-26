/* سكرين شوت الثيمات التلاتة: الإعدادات (عربي/إنجليزي) + درس أخضر + سؤال اختبار أحمر بإجابة صح وغلط. */
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const OUT='/downloads/accents'; fs.mkdirSync(OUT,{recursive:true});
const PORT=Number(process.env.CDP_PORT||9991);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-acc','--no-first-run','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,300));return r.result?.value;};
const shot=async n=>{const{data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(data,'base64'));};
await S('Page.navigate',{url:'http://127.0.0.1:8123/index.html'});await sleep(2000);
await ev(`(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister();const ks=await caches.keys();for(const k of ks)await caches.delete(k);}catch(e){}const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}return true;})()`);
await sleep(400);
const setState=async(accent,lang)=>ev(`(()=>{const raw=localStorage.getItem('postureLab.state.v1');const s=raw?JSON.parse(raw):{};s.settings=s.settings||{};s.settings.lang='${lang}';s.accent='${accent}';s.theme='light';s.unitTests={};for(let i=1;i<=5;i++)s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));return true;})()`);
const report={};
for(const accent of ['blue','green','red']){
  for(const lang of ['ar','en']){
    await setState(accent,lang);
    await S('Page.reload');await sleep(1500);
    await ev(`location.hash='#/settings'`);await sleep(1200);
    await shot(`${accent}-settings-${lang}`);
    const m=await ev(`(()=>{const rows=[...document.querySelectorAll('.set-row')].map(r=>({k:r.querySelector('.set-row__k').textContent.trim(),n:r.querySelectorAll('.seg__b').length,w:Math.round(r.getBoundingClientRect().width),h:Math.round(r.getBoundingClientRect().height)}));const btns=[...document.querySelectorAll('.set-row .seg__b')].map(b=>{const r=b.getBoundingClientRect();return {t:b.textContent.trim(),w:Math.round(r.width),h:Math.round(r.height)}});return {rows,btns,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth};})()`);
    report[`${accent}-${lang}`]=m;
  }
}
// درس باللون الأخضر
await setState('green','ar'); await S('Page.reload'); await sleep(1500);
await ev(`location.hash='#/lesson/1/1'`); await sleep(1400); await shot('green-lesson-ar');
// سؤال اختبار في الثيم الأحمر: إجابة غلط (الأول) ثم الصح
await setState('red','ar'); await S('Page.reload'); await sleep(1500);
await ev(`location.hash='#/quiz/1'`); await sleep(1600);
const pick=await ev(`(()=>{const opts=[...document.querySelectorAll('.opt')];if(!opts.length)return 'no-opts';opts[opts.length-1].click();return opts.length;})()`);
await sleep(700); await shot('red-quiz-selected');
const chk=await ev(`(()=>{const b=[...document.querySelectorAll('.quiz-foot button, .quiz-foot .btn')].pop();if(!b)return 'no-btn';b.click();return b.textContent.trim();})()`);
await sleep(900); await shot('red-quiz-wrong');
const marks=await ev(`(()=>{const o=[...document.querySelectorAll('.opt')].map(x=>({cls:x.className,letter:x.querySelector('.opt__letter').textContent.trim()}));const badge=[...document.querySelectorAll('.badge')].map(b=>b.textContent.trim());const bc=[...document.querySelectorAll('.opt')].map(x=>getComputedStyle(x).borderColor);return {o,badge,bc};})()`);
report.redQuiz={pick,chk,marks};
report.errors=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log(JSON.stringify(report,null,1));
ws.close();chrome.kill('SIGKILL');server.kill('SIGKILL');process.exit(0);
