/* فحص موضع السهم والعلامة على إطار الصورة، بصورة تجريبية مؤقتة داخل المتصفح فقط (لا تُحفظ في المشروع). */
import fs from 'node:fs';
import { spawn } from 'node:child_process';
const LANG=process.env.SHOT_LANG||'ar';
const BASE='http://127.0.0.1:8123/index.html';
const OUT='/downloads/balance-arrow';
const PORT=9821;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
fs.mkdirSync(OUT,{recursive:true});
const server=spawn('python3',['-m','http.server','8123','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-bal2','--no-first-run','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
const shot=async n=>{const{data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(`${OUT}/${n}.png`,Buffer.from(data,'base64'));};
await S('Page.navigate',{url:BASE});await sleep(2200);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.settings=s.settings||{};s.settings.lang=${JSON.stringify(LANG)};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(300);await S('Page.reload');await sleep(1800);
await ev(`location.hash='#/balance'`);await sleep(1200);
const res=await ev(`(async () => {
  const frame=document.querySelector('.bl-frame');
  frame.querySelector('.bl-empty')?.remove();
  const img=document.createElement('img');
  img.className='bl-img'; img.src='./media/sitting.jpg';
  frame.prepend(img);
  await new Promise(r=>{img.onload=r;img.onerror=r;setTimeout(r,1500);});
  const dot=document.createElement('span'); dot.className='bl-dot'; dot.style.cssText='--x:44%;--y:24%';
  const arrow=document.createElement('span'); arrow.className='bl-arrow'; arrow.style.cssText='--x:44%;--y:24%';
  arrow.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5.5 19.4 12 13 18.5"/></svg>';
  frame.append(dot); frame.append(arrow);
  const f=frame.getBoundingClientRect(), d=dot.getBoundingClientRect(), a=arrow.getBoundingClientRect();
  return {frame:{w:Math.round(f.width),h:Math.round(f.height)},
    dotCenter:{x:Math.round(d.left+d.width/2-f.left),y:Math.round(d.top+d.height/2-f.top)},
    arrow:{left:Math.round(a.left-f.left),right:Math.round(a.right-f.left),top:Math.round(a.top-f.top),w:Math.round(a.width)}};
})()`);
console.log(JSON.stringify(res));
await shot(`arrow-${LANG}`);
ws.close();chrome.kill('SIGKILL');server.kill('SIGKILL');process.exit(0);
