import { spawn } from 'node:child_process';
const BASE=process.env.BASE_URL||'http://127.0.0.1:8124/index.html', PORT=9803;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8124','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-probe','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,300));return r.result?.value;};
await S('Page.navigate',{url:BASE});await sleep(2400);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.settings=s.settings||{};s.settings.lang='en';localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(400);await S('Page.reload');await sleep(2000);
const out = await ev(`(()=>{
  const h1=document.querySelector('.h1');
  const cs=h1?getComputedStyle(h1):null;
  const tab=document.getElementById('tabbar');
  const tcs=tab?getComputedStyle(tab):null;
  const tb=tab?tab.getBoundingClientRect():null;
  const probe=[];
  for(const y of [tb?tb.top+4:0, tb?tb.top+20:0, tb?tb.top+40:0]){
    const el=document.elementFromPoint(195,y);
    probe.push({y:Math.round(y), tag:el?el.tagName+'.'+String(el.className).slice(0,40):null, text:el?(el.textContent||'').trim().slice(0,40):null});
  }
  const main=document.querySelector('main.screen');
  const mcs=main?getComputedStyle(main):null;
  return {h1:{text:h1&&h1.textContent, color:cs&&cs.color, bg:cs&&cs.backgroundColor, fontSize:cs&&cs.fontSize},
          parentColor: h1&&h1.parentElement?getComputedStyle(h1.parentElement).color:null,
          tab:{bg:tcs&&tcs.backgroundColor, backdrop:tcs&&tcs.backdropFilter, rect:tb&&{top:Math.round(tb.top),h:Math.round(tb.height)}},
          main:{padBottom:mcs&&mcs.paddingBottom, h:main&&Math.round(main.getBoundingClientRect().height)},
          probe,
          activeTabs:[...document.querySelectorAll('.tab.is-active')].map(a=>a.textContent.trim()),
          lastChildOfMain: main&&main.lastElementChild?main.lastElementChild.className+' :: '+main.lastElementChild.textContent.trim().slice(0,60):null,
          bodyScroll:{h:document.body.scrollHeight, inner:innerHeight},
          scrollY:Math.round(scrollY),
          appbar:(()=>{const a=document.getElementById('appbar');const r=a.getBoundingClientRect();const c=getComputedStyle(a);return {bg:c.backgroundColor,backdrop:c.backdropFilter,top:Math.round(r.top),bottom:Math.round(r.bottom),h:Math.round(r.height),pos:c.position};})(),
          h1rect:(()=>{const h=document.querySelector('.h1');const r=h.getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom)};})()};
})()`);
console.log(JSON.stringify({h1:out.h1,scrollY:out.scrollY,appbar:out.appbar,h1rect:out.h1rect,tab:out.tab},null,1));
await ev(`location.hash='#/settings'`);await sleep(1200);
const s2 = await ev(`(()=>({activeTabs:[...document.querySelectorAll('.tab.is-active')].map(a=>a.textContent.trim())}))()`);
console.log('settings',JSON.stringify(s2));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
