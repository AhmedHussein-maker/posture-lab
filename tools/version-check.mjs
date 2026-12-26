// تحقق النسخة: رقم الإصدار في الإعدادات + الاسم + الأقفال + زر الصوت + الأهداف + تحديث الـSW.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const OUT = process.env.OUT_DIR || '/downloads/version';
const PORT = 9777;
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const server = process.env.BASE_URL ? null : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/posture-lab', stdio: 'ignore' });
if (server) await sleep(900);

const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-ver',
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
await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable');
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
const goto = async (hash, wait = 1000) => { await evalJs(`location.hash = '${hash}'`); await sleep(wait); };

await S('Page.navigate', { url: BASE });
await sleep(2200);
console.log('title =', await evalJs('document.title'));
console.log('consent name shown =', await evalJs(`document.body.innerText.includes('قوامي صح')`));
await evalJs(`(() => { const c = document.querySelector('[data-action="toggle-check"]'); if (c) { c.click(); document.querySelector('[data-action="accept"]').click(); } return true; })()`);
await sleep(900);

await goto('#/settings', 1100);
console.log('version =', JSON.stringify(await evalJs(`document.querySelector('#appVersion')?.textContent`)));
console.log('version card =', JSON.stringify(await evalJs(`document.querySelector('.version')?.innerText.replace(/\\n+/g, ' | ')`)));
await shot('v01-settings-version');

await goto('#/units', 900);
console.log('locked units =', await evalJs(`document.querySelectorAll('.row--locked').length`));

await goto('#/lesson/1/2', 1100);
console.log('speak card =', await evalJs(`document.querySelector('#speakCard') !== null`), '| media =', await evalJs(`document.querySelector('[data-media]') !== null`));

await goto('#/unit/1', 1100);
console.log('first objective =', JSON.stringify((await evalJs(`document.querySelector('.card ul li')?.textContent.trim()`))?.slice(0, 60)));
await shot('v02-unit1');

// حالة الـservice worker
await sleep(1500);
const swInfo = await evalJs(`(async () => {
  const reg = await navigator.serviceWorker.getRegistration();
  const keys = await caches.keys();
  return { active: !!reg?.active, controlling: !!navigator.serviceWorker.controller, keys };
})()`);
console.log('sw =', JSON.stringify(swInfo));

const errors = events.filter(e => (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)) || e.method === 'Runtime.exceptionThrown').map(e => e.params.entry?.text || e.params.exceptionDetails?.text);
console.log('console errors =', JSON.stringify(errors));
console.log('DONE');
ws.close(); chrome.kill('SIGKILL'); if (server) server.kill('SIGKILL');
process.exit(0);
