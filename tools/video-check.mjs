// تشغيل الفيديو فعليًا داخل الدرس والتقاط صورة أثناء التشغيل.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const OUT = process.env.OUT_DIR || '/downloads/video';
const PORT = 9888;
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const server = process.env.BASE_URL ? null : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/posture-lab', stdio: 'ignore' });
if (server) await sleep(900);

const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-video',
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars',
  '--autoplay-policy=no-user-gesture-required', '--window-size=390,844', 'about:blank'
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

await S('Page.navigate', { url: BASE });
await sleep(2000);
await evalJs(`(() => { const c = document.querySelector('[data-action="toggle-check"]'); if (c) { c.click(); document.querySelector('[data-action="accept"]').click(); } return true; })()`);
await sleep(700);
// فتح وحدة ٢: نفك القفل بتعليم الوحدة ١ كمُجتازة (اختبار) لأجل الاختبار فقط
await evalJs(`(() => { const k='postureLab.state.v1'; const s=JSON.parse(localStorage.getItem(k)); s.unitTests={'1':{best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()}}; localStorage.setItem(k, JSON.stringify(s)); return true; })()`);
await S('Page.reload'); await sleep(1600);

await evalJs(`location.hash = '#/lesson/2/1'`); await sleep(1400);
console.log('media before =', JSON.stringify(await evalJs(`(() => { const f=document.querySelector('[data-media]'); const img=f&&f.querySelector('.media__cover'); return { hasVideoAttr: f ? !!f.getAttribute('data-video') : null, cover: img ? img.getAttribute('src') : null, coverLoaded: img ? img.complete && img.naturalWidth>0 : null, badge: f ? f.querySelector('.media__badge').textContent : null }; })()`)));
await shot('w01-lesson-video-before');

await evalJs(`document.querySelector('[data-media-play]').click(); true`);
await sleep(2200);
const playing = await evalJs(`(() => { const v = document.querySelector('video.media__video'); return v ? { exists: true, paused: v.paused, t: Math.round(v.currentTime*10)/10, dur: Math.round(v.duration*10)/10, w: v.videoWidth, h: v.videoHeight, err: v.error ? v.error.code : null } : { exists: false }; })()`);
console.log('video playing =', JSON.stringify(playing));
await shot('w02-lesson-video-playing');

// درس الجلوس وبطاقة المشي
await evalJs(`location.hash = '#/lesson/2/2'`); await sleep(1200);
console.log('sitting lesson video =', JSON.stringify(await evalJs(`(() => { const f=document.querySelector('[data-media]'); return { v: f ? f.getAttribute('data-video') : null }; })()`)));
await shot('w03-lesson-sitting');

await evalJs(`location.hash = '#/activity/1'`); await sleep(1200);
console.log('card1 video =', JSON.stringify(await evalJs(`(() => { const f=document.querySelector('[data-media]'); return { v: f ? f.getAttribute('data-video') : null, badge: f ? f.querySelector('.media__badge').textContent : null }; })()`)));
await evalJs(`document.querySelector('[data-media-play]').click(); true`);
await sleep(1800);
console.log('card video playing =', JSON.stringify(await evalJs(`(() => { const v = document.querySelector('video.media__video'); return v ? { paused: v.paused, t: Math.round(v.currentTime*10)/10, w: v.videoWidth } : null; })()`)));
await shot('w04-card-video-playing');

const errors = events.filter(e => (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)) || e.method === 'Runtime.exceptionThrown').map(e => e.params.entry?.text || e.params.exceptionDetails?.text);
console.log('console errors =', JSON.stringify(errors));
console.log('DONE');
ws.close(); chrome.kill('SIGKILL'); if (server) server.kill('SIGKILL');
process.exit(0);
