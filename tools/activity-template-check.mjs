/* فحص قالب الأنشطة: كل الـ٢١ بطاقة لازم يكون شكلها واحد
   (نفس الأقسام بنفس الترتيب، نفس عدد الحقول، وسائط موجودة، بلا تمرير أفقي، بلا أخطاء كونسول). */
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const OUT = process.env.OUT_DIR || '/downloads/activity-template';
const PORT = Number(process.env.CDP_PORT || 9861);
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const server = process.env.BASE_URL ? null : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/pl/app', stdio: 'ignore' });
if (server) await sleep(900);
const chrome = spawn('google-chrome', ['--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-acttpl', '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars', '--window-size=390,844', 'about:blank'], { stdio: 'ignore' });
let wsUrl = null;
for (let i = 0; i < 60; i++) { try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); const j = await r.json(); wsUrl = j.webSocketDebuggerUrl; if (wsUrl) break; } catch {} await sleep(300); }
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
const ev = async e => { const r = await S('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result?.value; };
const shot = async n => { const { data } = await S('Page.captureScreenshot', { format: 'png', fromSurface: true }); fs.writeFileSync(`${OUT}/${n}.png`, Buffer.from(data, 'base64')); };

await S('Page.navigate', { url: BASE }); await sleep(2500);
// الموافقة: نستنى الشاشة تظهر فعلًا (على الموقع اللايف التحميل الأول أبطأ)
let accepted = false;
for (let i = 0; i < 25; i++) {
  accepted = await ev(`(()=>{const c=document.querySelector('[data-action="toggle-check"]');if(!c)return false;c.click();const a=document.querySelector('[data-action="accept"]');if(a)a.click();return true;})()`);
  if (accepted) break;
  await sleep(400);
}
await sleep(800); await S('Page.reload'); await sleep(2500);

const expected = ['الخطوات', 'الأمان', 'التقويم', 'التدرج'];
const rows = [];
for (let id = 1; id <= 21; id++) {
  await ev(`location.hash='#/activity/${id}'`); await sleep(650);
  const r = await ev(`(() => {
    const labels = [...document.querySelectorAll('.block__k')].map(b => b.textContent.trim());
    return {
      id: ${id},
      title: (document.querySelector('.appbar__title') || {}).textContent || '',
      fields: document.querySelectorAll('.act-detail__grid .field').length,
      labels,
      hasMedia: !!document.querySelector('figure.media'),
      mediaBadge: (document.querySelector('.media__badge') || {}).textContent || '',
      hasVideo: !!document.querySelector('[data-media-play]'),
      hasCallout: !!document.querySelector('.callout'),
      hasSave: !!document.querySelector('[data-action="save"]'),
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      emptyBlocks: [...document.querySelectorAll('.block--locked')].length
    };
  })()`);
  rows.push(r);
  if ([1, 8, 15, 21].includes(id)) { await ev('window.scrollTo(0,0)'); await sleep(250); await shot(`activity-${String(id).padStart(2, '0')}`); }
}
const errs = events.filter(e => (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') || e.method === 'Runtime.exceptionThrown').map(e => e.params.entry?.text || e.params.exceptionDetails?.text);

const bad = rows.filter(r => r.labels.join('|') !== expected.join('|') || r.fields !== 3 || !r.hasMedia || !r.hasCallout || !r.hasSave || r.overflowX !== 0);
console.log(JSON.stringify(rows.map(r => ({ id: r.id, labels: r.labels.join(','), fields: r.fields, media: r.mediaBadge, video: r.hasVideo, ov: r.overflowX })), null, 0));
console.log('\nكل الـ٢١ زي بعض =', bad.length === 0);
if (bad.length) console.log('مختلف:', JSON.stringify(bad, null, 1));
console.log('أخطاء كونسول =', JSON.stringify(errs));
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ rows, errs }, null, 2));
ws.close(); chrome.kill(); if (server) server.kill();
process.exit(bad.length || errs.length ? 1 : 0);
