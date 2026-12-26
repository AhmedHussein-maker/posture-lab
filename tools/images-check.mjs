// التحقق من ظهور صور البطاقات فعليًا (أبعاد الصورة المرسومة) + الأهداف الجديدة + حجم اختبار الوحدة.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const OUT = process.env.OUT_DIR || '/downloads/images';
const PORT = 9666;
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const server = process.env.BASE_URL ? null : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/posture-lab', stdio: 'ignore' });
if (server) await sleep(900);

const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-img',
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars',
  '--window-size=390,844', 'about:blank'
], { stdio: 'ignore' });

let wsUrl = null;
for (let i = 0; i < 60; i++) {
  try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); const j = await r.json(); wsUrl = j.webSocketDebuggerUrl; if (wsUrl) break; } catch {}
  await sleep(300);
}
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let idc = 0; const pending = new Map(); const events = [];
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } else if (m.method) events.push(m); };
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++idc; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('timeout ' + method)); } }, 30000); });

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable'); await S('Network.enable');
await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 });

const evalJs = async (expression) => {
  const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('JS: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result?.value;
};
const shot = async (name) => {
  const { data } = await S('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
  console.log('shot', name);
};
const goto = async (hash, wait = 1100) => { await evalJs(`location.hash = '${hash}'`); await sleep(wait); };

await S('Page.navigate', { url: BASE });
await sleep(1800);
await evalJs(`(() => { const c = document.querySelector('[data-action="toggle-check"]'); if (c) { c.click(); document.querySelector('[data-action="accept"]').click(); } return true; })()`);
await sleep(700);
await evalJs(`(() => { const k='postureLab.state.v1'; const s=JSON.parse(localStorage.getItem(k)); s.lessons={}; for (let i=1;i<=6;i++) s.lessons['1-'+i]={at:new Date().toISOString()}; localStorage.setItem(k, JSON.stringify(s)); return true; })()`);
await S('Page.reload'); await sleep(1600);

const cardCheck = async (id, name) => {
  await goto(`#/activity/${id}`, 1200);
  const info = await evalJs(`(() => {
    const img = document.querySelector('.media__cover');
    const fig = document.querySelector('[data-media]');
    return {
      hasImg: !!img,
      src: img ? img.getAttribute('src') : null,
      natural: img ? img.naturalWidth + 'x' + img.naturalHeight : null,
      complete: img ? img.complete : null,
      badge: fig ? (fig.querySelector('.media__badge')||{}).textContent : null,
      cap: fig ? (fig.querySelector('.media__cap')||{}).textContent.trim().slice(0,80) : null,
      title: document.querySelector('.appbar__title')?.textContent
    };
  })()`);
  console.log(name, JSON.stringify(info));
  await shot(name);
  return info;
};

await cardCheck(1, 'i01-card-1');
await cardCheck(9, 'i02-card-9');
await cardCheck(4, 'i03-card-4-noimage');

// الأهداف الجديدة
await goto('#/unit/1', 1200);
const objInfo = await evalJs(`(() => {
  const items = [...document.querySelectorAll('.card ul li')].map(li => li.textContent.trim());
  return { count: items.length, first: items[0] ? items[0].slice(0, 70) : null, hasOld: document.body.innerText.includes('تعرّف تعريفًا شاملًا للقوام') };
})()`);
console.log('unit1 objectives =', JSON.stringify(objInfo));
await shot('i04-unit1-objectives');

// حجم اختبار الوحدة
await goto('#/test/1', 1200);
const gateInfo = await evalJs(`({ sub: document.querySelector('.appbar__sub')?.textContent, segs: document.querySelectorAll('.segments i').length })`);
console.log('gate =', JSON.stringify(gateInfo));
await shot('i05-unit-test-15');

// عدّ الصور المحمّلة في البنك
await goto('#/activities', 1000);
const listInfo = await evalJs(`({ cards: document.querySelectorAll('.act').length })`);
console.log('bank =', JSON.stringify(listInfo));
await shot('i06-bank');

const errors = events.filter(e => (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)) || e.method === 'Runtime.exceptionThrown').map(e => e.params.entry?.text || e.params.exceptionDetails?.text);
console.log('console errors =', JSON.stringify(errors));
const failed = events.filter(e => e.method === 'Network.loadingFailed').length;
console.log('network failures =', failed);
console.log('DONE');
ws.close(); chrome.kill('SIGKILL'); if (server) server.kill('SIGKILL');
process.exit(0);
