/* فحص تصميمي مقيس: تباين النص، أهداف اللمس، أحجام الخطوط، أخطاء الكونسول. */
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const LANG=process.env.SHOT_LANG||'ar';
const THEME=process.env.THEME||'light';
const ACCENT=process.env.ACCENT||'blue';
const PORT=Number(process.env.CDP_PORT||9871);
const BASE=process.env.BASE_URL||'http://127.0.0.1:8123/index.html';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-da','--no-first-run','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,500));return r.result?.value;};
await S('Page.navigate',{url:BASE});await sleep(2300);
await ev(`(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister();const ks=await caches.keys();for(const k of ks)await caches.delete(k);}catch(e){}return true;})()`);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.settings=s.settings||{};s.settings.lang=${JSON.stringify(LANG)};s.theme=${JSON.stringify(THEME)};s.accent=${JSON.stringify(ACCENT)};s.unitTests={};for(let i=1;i<=5;i++)s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(400);await S('Page.reload');await sleep(1900);

const AUDIT=`(() => {
  const px=v=>parseFloat(v)||0;
  const rgb=s=>{const m=String(s).match(/[\\d.]+/g); if(!m) return null; return [ +m[0], +m[1], +m[2], m[3]===undefined?1:+m[3] ];};
  const lin=c=>{c/=255; return c<=0.03928?c/12.92:Math.pow((c+0.055)/1.055,2.4);};
  const L=c=>0.2126*lin(c[0])+0.7152*lin(c[1])+0.0722*lin(c[2]);
  const over=(fg,bg)=>{const a=fg[3]; return [fg[0]*a+bg[0]*(1-a), fg[1]*a+bg[1]*(1-a), fg[2]*a+bg[2]*(1-a), 1];};
  const gradFirst=s=>{ const m=String(s).match(/rgba?\([^)]+\)/g); if(!m) return null; let best=null; for(const g of m){ const c=rgb(g); if(c && (!best || L(c)>L(best))) best=c; } return best; };
  const opaqueBg=el=>{ let e=el; while(e && e.nodeType===1){ const c=rgb(getComputedStyle(e).backgroundColor); if(c && c[3]>0.95) return c; e=e.parentElement; } return [255,255,255,1]; };
  const bgOf=el=>{ let e=el; while(e && e.nodeType===1){ const st=getComputedStyle(e);
      if(st.backgroundImage && st.backgroundImage!=='none'){ const g=gradFirst(st.backgroundImage); if(g) return g[3]>0.95? g : over(g, opaqueBg(e.parentElement)); }
      const c=rgb(st.backgroundColor); if(c && c[3]>0.95) return c; e=e.parentElement; } return [255,255,255,1]; };
  const ratio=(a,b)=>{const la=L(a),lb=L(b); const hi=Math.max(la,lb),lo=Math.min(la,lb); return (hi+0.05)/(lo+0.05);};
  const fonts={}, contrast=[], small=[];
  const els=[...document.querySelectorAll('body *')];
  for(const el of els){
    const st=getComputedStyle(el);
    if(st.display==='none'||st.visibility==='hidden'||px(st.opacity)===0) continue;
    const r=el.getBoundingClientRect(); if(!r.width||!r.height) continue;
    const txt=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue.trim()).join(' ').trim();
    const fs=px(st.fontSize);
    if(txt){
      fonts[fs]=(fonts[fs]||0)+1;
      const fg=rgb(st.color), bg=bgOf(el);
      if(fg){
        const f=over(fg,bg);
        const bold=parseInt(st.fontWeight,10)>=700;
        const large= fs>=24 || (bold && fs>=18.66);
        const need=large?3:4.5;
        const cr=ratio(f,bg);
        if(cr<need-0.005) contrast.push({t:txt.slice(0,40),fs:Math.round(fs*10)/10,cr:Math.round(cr*100)/100,need,fg:st.color,bg:'rgb('+bg.slice(0,3).map(Math.round).join(',')+')'});
      }
    }
    if(el.matches('a,button,input,select,textarea,[role="button"],[data-save]')){
      if(r.width<44||r.height<44) small.push({tag:el.tagName.toLowerCase(),cls:(el.className||'').toString().slice(0,40),w:Math.round(r.width),h:Math.round(r.height),t:txt.slice(0,24)});
    }
  }
  return {contrast, small, fonts, overflowX:document.documentElement.scrollWidth-document.documentElement.clientWidth};
})()`;

const routes=(process.env.ROUTES||'/|/units|/unit/1|/lesson/1/1|/activities|/activity/1|/quiz|/quiz/1|/progress|/toolkit|/plan|/balance|/settings').split('|');
const out={lang:LANG,theme:THEME,routes:{}};
for(const r of routes){
  await ev(`location.hash='#${r}'`);await sleep(1100);
  const a=await ev(AUDIT);
  out.routes[r]={contrast:a.contrast.length, contrastSamples:a.contrast.slice(0,6), smallTargets:a.small.length, smallSamples:a.small.slice(0,6), fonts:a.fonts, overflowX:a.overflowX};
}
out.errors=events.filter(e=>(e.method==='Log.entryAdded'&&e.params.entry.level==='error')||e.method==='Runtime.exceptionThrown').map(e=>e.params.entry?.text||e.params.exceptionDetails?.text);
console.log(JSON.stringify(out,null,1));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
