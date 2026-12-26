/* سكرين شوت نهائي + فحص مقيس: لغتان، وضع نهاري/ليلي، حالة إجابة الاختبار. */
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const PORT=Number(process.env.CDP_PORT||9911);
const BASE='http://127.0.0.1:8123/index.html';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const OUT=process.env.OUT_DIR||'/downloads/final';
const ACCENT=process.env.ACCENT||'blue';
fs.mkdirSync(OUT,{recursive:true});
const server=spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-fin','--no-first-run','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
const AUDIT=`(() => {
  const px=v=>parseFloat(v)||0;
  const rgb=s=>{const m=String(s).match(/[\\d.]+/g); if(!m) return null; return [ +m[0], +m[1], +m[2], m[3]===undefined?1:+m[3] ];};
  const lin=c=>{c/=255; return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);};
  const L=c=>0.2126*lin(c[0])+0.7152*lin(c[1])+0.0722*lin(c[2]);
  const over=(f,b)=>{const a=f[3]; return [f[0]*a+b[0]*(1-a), f[1]*a+b[1]*(1-a), f[2]*a+b[2]*(1-a), 1];};
  const gradFirst=s=>{ const m=String(s).match(/rgba?\\([^)]+\\)/g); if(!m) return null; let best=null; for(const g of m){ const c=rgb(g); if(c && (!best || L(c)>L(best))) best=c; } return best; };
  const opaqueBg=el=>{ let e=el; while(e && e.nodeType===1){ const c=rgb(getComputedStyle(e).backgroundColor); if(c && c[3]>0.95) return c; e=e.parentElement; } return [255,255,255,1]; };
  const bgOf=el=>{ let e=el; while(e && e.nodeType===1){ const st=getComputedStyle(e);
      if(st.backgroundImage && st.backgroundImage!=='none'){ const g=gradFirst(st.backgroundImage); if(g) return g[3]>0.95? g : over(g, opaqueBg(e.parentElement)); }
      const c=rgb(st.backgroundColor); if(c && c[3]>0.95) return c; e=e.parentElement; } return [255,255,255,1]; };
  const ratio=(a,b)=>{const la=L(a),lb=L(b); const hi=Math.max(la,lb),lo=Math.min(la,lb); return (hi+0.05)/(lo+0.05);};
  const bad=[], small=[], fonts={};
  for(const el of document.querySelectorAll('body *')){
    const st=getComputedStyle(el);
    if(st.display==='none'||st.visibility==='hidden'||px(st.opacity)===0) continue;
    const r=el.getBoundingClientRect(); if(!r.width||!r.height) continue;
    const txt=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue.trim()).join(' ').trim();
    const fs=px(st.fontSize);
    if(txt){
      fonts[fs]=(fonts[fs]||0)+1;
      const fg=rgb(st.color), bg=bgOf(el);
      if(fg){ const f=over(fg,bg); const bold=parseInt(st.fontWeight,10)>=700; const need=(fs>=24||(bold&&fs>=18.66))?3:4.5;
        const cr=ratio(f,bg); if(cr<need-0.005) bad.push({t:txt.slice(0,36),cr:Math.round(cr*100)/100,need}); }
    }
    if(el.matches('a,button,input,select,textarea,[role="button"]')) if(r.width<44||r.height<44) small.push({w:Math.round(r.width),h:Math.round(r.height),t:txt.slice(0,20)});
  }
  return {contrast:bad, small, fonts, overflowX:document.documentElement.scrollWidth-document.documentElement.clientWidth, wm:document.body.classList.contains('wm-on')};
})()`;

async function setState(lang, theme){
  await ev(`(()=>{const raw=localStorage.getItem('postureLab.state.v1');const s=raw?JSON.parse(raw):{};s.settings=s.settings||{};s.settings.lang='${lang}';s.theme='${theme}';s.accent='${ACCENT}';s.unitTests={};for(let i=1;i<=5;i++)s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));return true;})()`);
  await S('Page.reload');await sleep(1700);
}

await S('Page.navigate',{url:BASE});await sleep(2200);
await ev(`(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister();const ks=await caches.keys();for(const k of ks)await caches.delete(k);}catch(e){}const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}return true;})()`);
await sleep(400);

const report={};
for(const [lang,theme] of [['ar','light'],['en','light'],['ar','dark']]){
  await setState(lang,theme);
  const tag=`${lang}-${theme}`;
  report[tag]={};
  for(const [route,name] of [['/','home'],['/units','units'],['/lesson/1/1','lesson'],['/quiz','quiz'],['/settings','settings']]){
    await ev(`location.hash='#${route}'`);await sleep(1200);
    await ev(`window.scrollTo(0,0)`);await sleep(150);
    report[tag][name]=await ev(AUDIT);
    await shot(`${tag}-${name}`);
  }
}
// حالة الإجابة في الاختبار (عربي)
await setState('ar','light');
await ev(`location.hash='#/quiz/1'`);await sleep(1200);
await ev(`document.querySelector('.opt').click()`);await sleep(250);
await ev(`document.querySelector('.quiz-foot .btn').click()`);await sleep(500);
report['quiz-answered']=await ev(AUDIT);
await shot('ar-light-quiz-answered');
// شاشة خط الاتزان (لازم تبقى بلا علامة مائية)
await ev(`location.hash='#/balance'`);await sleep(1000);
report['balance']=await ev(AUDIT);
await shot('ar-light-balance');
// الإنجليزية: حالة الإجابة
await setState('en','light');
await ev(`location.hash='#/quiz/1'`);await sleep(1100);
await ev(`document.querySelector('.opt').click()`);await sleep(250);
await ev(`document.querySelector('.quiz-foot .btn').click()`);await sleep(500);
report['quiz-answered-en']=await ev(AUDIT);
await shot('en-light-quiz-answered');

report.errors=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log(JSON.stringify(report,null,1));
ws.close();chrome.kill('SIGKILL');server.kill('SIGKILL');process.exit(0);
