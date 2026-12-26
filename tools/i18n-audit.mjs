import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE=process.env.BASE_URL||'http://127.0.0.1:8124/index.html';
const PORT=9798;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const server=process.env.BASE_URL?null:spawn('python3',['-m','http.server','8124','--bind','127.0.0.1'],{cwd:'/workspace/posture-lab',stdio:'ignore'});
if(server) await sleep(900);
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-aud','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
await S('Network.enable');await S('Network.setCacheDisabled',{cacheDisabled:true});
await S('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:844});
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(JSON.stringify(r.exceptionDetails).slice(0,600));return r.result?.value;};
await S('Page.navigate',{url:BASE});await sleep(2300);
await ev(`(async()=>{try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.unregister();const ks=await caches.keys();for(const k of ks)await caches.delete(k);}catch(e){}return true;})()`);
await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(c){c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();}const raw=localStorage.getItem('postureLab.state.v1');if(raw){const s=JSON.parse(raw);s.settings=s.settings||{};s.settings.lang='en';s.unitTests={};for(let i=1;i<=5;i++)s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()};localStorage.setItem('postureLab.state.v1',JSON.stringify(s));}return true;})()`);
await sleep(500);await S('Page.reload');await sleep(1900);
const collect = `(() => {
  const out=[];
  const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode(n){
    let p=n.parentElement; while(p){ if(p.hasAttribute && p.hasAttribute('data-ar-content')) return NodeFilter.FILTER_REJECT; if(p.tagName==='NOSCRIPT') return NodeFilter.FILTER_REJECT; p=p.parentElement; }
    return NodeFilter.FILTER_ACCEPT;
  }});
  while(w.nextNode()){ const t=w.currentNode.nodeValue.replace(/[\\u200e\\u200f]/g,'').trim(); if(/[\\u0600-\\u06FF]/.test(t) && t.length>1){ let p=w.currentNode.parentElement; let chain=[]; for(let i=0;i<4&&p;i++){ chain.push(p.tagName.toLowerCase()+(p.className&&typeof p.className==='string'?'.'+p.className.trim().split(' ').filter(Boolean).slice(0,2).join('.'):'')); p=p.parentElement; } out.push(t+' @@ '+chain.join(' < ')); } }
  return out;
})()`;
const routes = (process.env.ROUTES||'/|/units|/unit/1|/lesson/1/1|/activities|/activity/1|/quiz|/quiz/1|/progress|/toolkit|/read/a|/settings').split('|');
const found = new Map();
for (const r of routes) {
  await ev(`location.hash='#${r}'`); await sleep(1100);
  const list = await ev(collect);
  for (const s of list) found.set(s, (found.get(s)||0)+1);
}
const arr=[...found.keys()].sort();
const digitList = await ev(`(() => {
  const out=[];
  const w=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {acceptNode(n){
    let p=n.parentElement; while(p){ if(p.hasAttribute && p.hasAttribute('data-ar-content')) return NodeFilter.FILTER_REJECT; if(p.tagName==='NOSCRIPT') return NodeFilter.FILTER_REJECT; p=p.parentElement; }
    return NodeFilter.FILTER_ACCEPT;
  }});
  while(w.nextNode()){ const t=w.currentNode.nodeValue.replace(/[\\u200e\\u200f]/g,'').trim(); if(/[\\u0660-\\u0669]/.test(t)) out.push(t); }
  return [...new Set(out)];
})()`);
fs.writeFileSync('/tmp/i18n-digits.json', JSON.stringify(digitList,null,1));
console.log('arabic-digit strings', digitList.length, JSON.stringify(digitList.slice(0,10)));
fs.writeFileSync('/tmp/i18n-missing.json', JSON.stringify(arr,null,1));
console.log('routes',routes.length,'missing strings',arr.length);
console.log(arr.join('\n'));
ws.close();chrome.kill('SIGKILL');if(server)server.kill('SIGKILL');process.exit(0);
