import fs from 'node:fs';
import { spawn } from 'node:child_process';
const BASE=process.env.BASE_URL, OUT='/downloads/en-all', PORT=9801;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const chrome=spawn('google-chrome',['--headless=new',`--remote-debugging-port=${PORT}`,'--user-data-dir=/tmp/cdp-consent','--no-first-run','--no-default-browser-check','--disable-gpu','--hide-scrollbars','--window-size=390,844','about:blank'],{stdio:'ignore'});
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
const ev=async e=>{const r=await S('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw new Error(r.exceptionDetails.text);return r.result?.value;};
await S('Page.navigate',{url:BASE});await sleep(2600);
// اضبط اللغة إنجليزي قبل الموافقة
await ev(`(()=>{const raw=localStorage.getItem('postureLab.state.v1');const s=raw?JSON.parse(raw):{};s.settings=s.settings||{};s.settings.lang='en';s.consent=undefined;localStorage.setItem('postureLab.state.v1',JSON.stringify(s));return true;})()`);
await S('Page.reload');await sleep(2200);
const lo=await ev(`(()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){let p=n.parentElement;while(p){if(p.hasAttribute&&p.hasAttribute('data-ar-content'))return NodeFilter.FILTER_REJECT;if(p.tagName==='NOSCRIPT')return NodeFilter.FILTER_REJECT;p=p.parentElement;}return NodeFilter.FILTER_ACCEPT;}});while(w.nextNode()){const t=w.currentNode.nodeValue.replace(/[\\u200e\\u200f]/g,'').trim();if(/[\\u0600-\\u06FF]/.test(t)&&t.length>1)out.push(t);}return [...new Set(out)];})()`);
const{data}=await S('Page.captureScreenshot',{format:'png',fromSurface:true});
fs.writeFileSync(`${OUT}/13-consent.png`,Buffer.from(data,'base64'));
console.log('consent ar-leftover',lo.length,JSON.stringify(lo));
ws.close();chrome.kill('SIGKILL');process.exit(0);
