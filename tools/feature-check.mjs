// اختبار بوابة الوحدة + القراءة الصوتية + مكان الوسائط + الإعدادات — بمقاس موبايل حقيقي.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const OUT = process.env.OUT_DIR || '/downloads/features';
const PORT = 9444;
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const server = process.env.BASE_URL ? null : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/posture-lab', stdio: 'ignore' });
if (server) await sleep(900);

const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-feat',
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars',
  '--window-size=390,844', 'about:blank'
], { stdio: 'ignore' });

let wsUrl = null;
for (let i = 0; i < 60; i++) {
  try { const r = await fetch(`http://127.0.0.1:${PORT}/json/version`); const j = await r.json(); wsUrl = j.webSocketDebuggerUrl; if (wsUrl) break; } catch {}
  await sleep(300);
}
if (!wsUrl) { console.error('FAIL: chrome'); process.exit(1); }

const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let idc = 0; const pending = new Map(); const events = [];
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); }
  else if (m.method) events.push(m);
};
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
  const id = ++idc; pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('timeout ' + method)); } }, 30000);
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable');
await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 });
await S('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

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
const goto = async (hash, wait = 900) => { await evalJs(`location.hash = '${hash}'`); await sleep(wait); };

await S('Page.navigate', { url: BASE });
await sleep(1800);
await evalJs(`document.querySelector('[data-action="toggle-check"]').click(); document.querySelector('[data-action="accept"]').click(); true`);
await sleep(800);

// ---------- ١. القفل قبل أي إنجاز ----------
await goto('#/units');
const lockedCount = await evalJs(`document.querySelectorAll('.row--locked').length`);
const lockedMeta = await evalJs(`document.querySelector('.row--locked .row__meta')?.textContent || ''`);
console.log('locked rows =', lockedCount, '| meta =', JSON.stringify(lockedMeta));
await shot('f01-units-locked');

await goto('#/unit/3');
const lockBody = await evalJs(`document.body.innerText.includes('مقفلة') && document.body.innerText.includes('اختبار الوحدة ٢')`);
console.log('locked unit screen =', lockBody);
await shot('f02-unit-locked');

// ---------- ٢. بوابة الوحدة: تجهيز وحدة ١ مكتملة ----------
await evalJs(`(() => {
  const k = 'postureLab.state.v1';
  const s = JSON.parse(localStorage.getItem(k));
  s.lessons = {};
  for (let i = 1; i <= 6; i++) s.lessons['1-' + i] = { at: new Date().toISOString() };
  s.last = { u: 1, l: 6 };
  localStorage.setItem(k, JSON.stringify(s));
  return true;
})()`);
await S('Page.reload'); await sleep(1500);
await goto('#/unit/1');
const gateReady = await evalJs(`document.querySelector('.gate--ready') !== null`);
console.log('gate ready card =', gateReady);
await shot('f03-unit-gate-ready');

// ---------- ٣. اختبار النجاح: إجابات صحيحة ----------
const QS = await evalJs(`(async () => { const m = await import('./assets/js/data/questions.js'); return m.QUESTIONS.map(q => ({ q: q.q, a: q.answer })); })()`);
console.log('questions loaded =', QS.length);

async function answerAll(correct) {
  for (let step = 0; step < 40; step++) {
    const done = await evalJs(`document.querySelector('[data-action="again"]') !== null`);
    if (done) return true;
    const qText = await evalJs(`document.querySelector('.q-card__text')?.textContent || ''`);
    if (!qText) { await sleep(200); continue; }
    const item = QS.find(x => x.q === qText);
    const idx = item ? (correct ? item.a : (item.a + 1) % 4) : 0;
    await evalJs(`(() => { const o = document.querySelector('[data-opt="${idx}"]'); if (o) o.click(); return true; })()`);
    await sleep(160);
    await evalJs(`(() => { const b = document.querySelector('.quiz-foot [data-fx="next"]'); if (b && !b.disabled) b.click(); return true; })()`);
    await sleep(260);
  }
  return false;
}

await goto('#/test/1');
await shot('f04-test-start');
const finishedPass = await answerAll(true);
const passText = await evalJs(`document.body.innerText`);
const passed = passText.includes('نجحتِ') || passText.includes('نجحت');
console.log('pass finished =', finishedPass, '| passed =', passed);
await shot('f05-test-pass');

await goto('#/units');
const lockedAfterPass = await evalJs(`document.querySelectorAll('.row--locked').length`);
const unit2Unlocked = await evalJs(`!document.querySelectorAll('.rows .row')[1].classList.contains('row--locked')`);
console.log('locked after pass =', lockedAfterPass, '| unit2 unlocked =', unit2Unlocked);

// ---------- ٤. اختبار الرسوب ----------
await goto('#/test/2');
const finishedFail = await answerAll(false);
const failText = await evalJs(`document.body.innerText`);
const failed = failText.includes('أقل من') && failText.includes('ارجع للوحدة');
console.log('fail finished =', finishedFail, '| fail screen =', failed);
await shot('f06-test-fail');

await goto('#/units');
const unit3StillLocked = await evalJs(`document.querySelectorAll('.rows .row')[2].classList.contains('row--locked')`);
console.log('unit3 still locked =', unit3StillLocked);

// ---------- ٥. الإعدادات: نسبة النجاح ----------
await goto('#/settings');
const th0 = await evalJs(`document.querySelector('#thVal')?.textContent`);
await evalJs(`(() => { const b = [...document.querySelectorAll('[data-step]')].find(x => x.dataset.step === '5'); b.click(); b.click(); return true; })()`);
await sleep(500);
const th1 = await evalJs(`document.querySelector('#thVal')?.textContent`);
const thStored = await evalJs(`JSON.parse(localStorage.getItem('postureLab.state.v1')).settings.passThreshold`);
console.log('threshold', th0, '->', th1, '| stored =', thStored);
await shot('f07-settings');

// ---------- ٦. الدرس: الوسائط + الصوت ----------
await goto('#/lesson/1/2');
const mediaExists = await evalJs(`document.querySelector('[data-media]') !== null`);
const mediaEmpty = await evalJs(`document.querySelector('.media__empty-t')?.textContent || ''`);
const mediaPos = await evalJs(`(() => {
  const m = document.querySelector('[data-media]'); const p = document.querySelector('p');
  if (!m || !p) return null;
  const a = m.getBoundingClientRect(), b = p.getBoundingClientRect();
  return { mediaTop: Math.round(a.top), firstParaTop: Math.round(b.top) };
})()`);
const speakStatus = await evalJs(`document.querySelector('#speakStatus')?.textContent || ''`);
const speakBtnDisabled = await evalJs(`document.querySelector('[data-action="speak"]')?.disabled`);
console.log('media =', mediaExists, '| empty label =', JSON.stringify(mediaEmpty), '| pos =', JSON.stringify(mediaPos));
console.log('speak status =', JSON.stringify(speakStatus), '| play disabled =', speakBtnDisabled);
await shot('f08-lesson-media-speak');

// الضغط على زر التشغيل يلزم يعطي رسالة واضحة لو مفيش صوت عربي
if (!speakBtnDisabled) {
  await evalJs(`document.querySelector('[data-action="speak"]').click(); true`);
  await sleep(600);
  const afterClick = await evalJs(`document.querySelector('#speakStatus')?.textContent || ''`);
  console.log('after speak click =', JSON.stringify(afterClick));
}

// ---------- ٧. البطاقة: مكان الوسائط ----------
await goto('#/activity/1');
const actMedia = await evalJs(`document.querySelector('[data-media]') !== null`);
const actMediaLabel = await evalJs(`document.querySelector('.media__cap')?.textContent.trim() || ''`);
console.log('activity media =', actMedia, '|', JSON.stringify(actMediaLabel));
await shot('f09-activity-media');

// ---------- ٨. الأخطاء ----------
const errors = events.filter(e =>
  (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)) ||
  (e.method === 'Runtime.exceptionThrown')
).map(e => e.params.entry?.text || e.params.exceptionDetails?.text);
console.log('console errors/warnings =', JSON.stringify(errors));

console.log('DONE');
ws.close(); chrome.kill('SIGKILL'); if (server) server.kill('SIGKILL');
process.exit(0);
