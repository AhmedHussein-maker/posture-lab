/* فحص شاشة «خط الاتزان» بعد تركيب الفيديوهات الثلاثة:
   تشغيل كل فيديو فعليًا + سكرين شوت أثناء التشغيل + فحص الأوفلاين بعد قطع الشبكة
   + الثيمات الثلاثة + الواجهة الإنجليزية. */
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const OUT = process.env.OUT_DIR || '/downloads/balance-videos';
const PORT = Number(process.env.CDP_PORT || 9821);
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const server = process.env.BASE_URL ? null
  : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/pl/app', stdio: 'ignore' });
if (server) await sleep(900);

const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-blvideos',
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
await S('Page.enable'); await S('Runtime.enable'); await S('Log.enable'); await S('Network.enable');
await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 });

const ev = async expr => {
  const r = await S('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('JS: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result?.value;
};
const shot = async name => {
  const { data } = await S('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, 'base64'));
  console.log('shot', name);
};
const results = [];
const ok = (label, pass, extra = '') => { results.push({ label, pass, extra }); console.log(`${pass ? 'PASS' : 'FAIL'} — ${label}${extra ? ' · ' + extra : ''}`); };

await S('Page.navigate', { url: BASE });
await sleep(2200);

// موافقة أول دخول
await ev(`(() => { const c = document.querySelector('[data-action="toggle-check"]'); if (c) { c.click(); const a = document.querySelector('[data-action="accept"]'); if (a) a.click(); } return true; })()`);
await sleep(600);
await S('Page.reload'); await sleep(1800);

// استنى الـservice worker يخلّص precache (فيه ٢.٦ ميجا فيديو)
const cacheState = await ev(`(async () => {
  try {
    const reg = await navigator.serviceWorker.ready;
    const names = await caches.keys();
    const want = ['balance-standing.mp4','balance-standing.jpg','balance-oneleg.mp4','balance-oneleg.jpg','balance-walk.mp4','balance-walk.jpg'];
    let missing = want;
    for (let i = 0; i < 60; i++) {
      const c = await caches.open(names[0]);
      const keys = (await c.keys()).map(r => r.url.split('/').pop());
      missing = want.filter(w => !keys.includes(w));
      if (!missing.length) break;
      await new Promise(r => setTimeout(r, 500));
    }
    const c = await caches.open(names[0]);
    const keys = (await c.keys()).map(r => r.url.split('/').pop());
    return { cacheName: names[0], total: keys.length, missing };
  } catch (e) { return { error: String(e) }; }
})()`);
ok('precache فيه الفيديوهات الستة', Array.isArray(cacheState.missing) && cacheState.missing.length === 0, JSON.stringify(cacheState));

await ev(`location.hash = '#/balance'`); await sleep(1200);

const meta = await ev(`(() => {
  const v = document.querySelector('#blVideo');
  const tabs = [...document.querySelectorAll('[data-bl-tab]')].map(b => ({ t: b.querySelector('.bl-tab__t').textContent.trim(), on: b.classList.contains('is-on') }));
  return {
    tabs, hasPlaceholder: !!document.querySelector('.media__empty'),
    poster: v && v.getAttribute('poster'), src: v && v.getAttribute('src'),
    controls: v ? v.hasAttribute('controls') : null,
    dur: (document.querySelector('[data-bl-dur]') || {}).textContent,
    note: (document.querySelector('[data-bl-note]') || {}).textContent,
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    tabH: [...document.querySelectorAll('.bl-tab')].map(b => Math.round(b.getBoundingClientRect().height)),
    frameH: Math.round(document.querySelector('.media__frame').getBoundingClientRect().height)
  };
})()`);
console.log('meta', JSON.stringify(meta));
ok('المكان المحجوز اتشال', meta.hasPlaceholder === false);
ok('ثلاثة أزرار اختيار + الأول مختار', meta.tabs.length === 3 && meta.tabs[0].on === true, meta.tabs.map(t => t.t).join(' | '));
ok('مفيش تمرير أفقي', meta.overflowX === 0, 'overflowX=' + meta.overflowX);
await shot('01-balance-poster');

// تشغيل كل فيديو من التلاتة والتصوير أثناء التشغيل
const videos = [
  { i: 0, name: '02-playing-standing', file: 'balance-standing' },
  { i: 1, name: '03-playing-oneleg', file: 'balance-oneleg' },
  { i: 2, name: '04-playing-walk', file: 'balance-walk' }
];
for (const v of videos) {
  await ev(`document.querySelector('[data-bl-tab="${v.i}"]').click(); true`);
  await sleep(900);
  const state = await ev(`(async () => {
    const el = document.querySelector('#blVideo');
    if (el.readyState < 1) { await new Promise(r => { el.addEventListener('loadedmetadata', r, { once: true }); setTimeout(r, 6000); }); }
    return { poster: el.getAttribute('poster'), src: el.getAttribute('src'), duration: el.duration, w: el.videoWidth, h: el.videoHeight, readyState: el.readyState };
  })()`);
  await ev(`document.querySelector('[data-bl="play"]').click(); true`);
  await sleep(2600);
  const play = await ev(`(() => { const el = document.querySelector('#blVideo'); return { paused: el.paused, t: Number(el.currentTime.toFixed(2)), err: el.error ? el.error.code : null }; })()`);
  await shot(v.name);
  ok(`فيديو ${v.i + 1}: غلاف ومصدر صح`, state.poster.includes(v.file) && state.src.includes(v.file), JSON.stringify({ poster: state.poster, src: state.src }));
  ok(`فيديو ${v.i + 1}: ٧٢٠×١٢٨٠ ومدة ${state.duration ? state.duration.toFixed(1) : '?'}ث`, state.w === 720 && state.h === 1280, `${state.w}×${state.h} rs=${state.readyState}`);
  ok(`فيديو ${v.i + 1}: بيشتغل فعليًا`, play.paused === false && play.t > 0.8 && play.err === null, JSON.stringify(play));
  await ev(`document.querySelector('#blVideo').pause(); true`);
}

// الثيمات الثلاثة على نفس الشاشة
for (const accent of ['blue', 'green', 'red']) {
  await ev(`(() => { const raw = localStorage.getItem('postureLab.state.v1'); const s = raw ? JSON.parse(raw) : {}; s.accent = ${JSON.stringify(accent)}; localStorage.setItem('postureLab.state.v1', JSON.stringify(s)); return true; })()`);
  await S('Page.reload'); await sleep(1500);
  await ev(`location.hash = '#/balance'`); await sleep(900);
  const bg = await ev(`(() => { const cs = getComputedStyle(document.documentElement); const tab = document.querySelector('.bl-tab.is-on'); return { accent: document.documentElement.getAttribute('data-accent'), bg: cs.getPropertyValue('--bg').trim(), brand: cs.getPropertyValue('--brand').trim(), tabBg: tab ? getComputedStyle(tab).backgroundColor : null }; })()`);
  ok(`ثيم ${accent}`, bg.accent === accent, JSON.stringify(bg));
  await shot(`05-theme-${accent}`);
}

// رجّع الأزرق + الواجهة الإنجليزية
await ev(`(() => { const raw = localStorage.getItem('postureLab.state.v1'); const s = raw ? JSON.parse(raw) : {}; s.accent = 'blue'; s.settings = s.settings || {}; s.settings.lang = 'en'; localStorage.setItem('postureLab.state.v1', JSON.stringify(s)); return true; })()`);
await S('Page.reload'); await sleep(1600);
await ev(`location.hash = '#/balance'`); await sleep(1000);
const en = await ev(`(() => ({
  tabs: [...document.querySelectorAll('.bl-tab__t')].map(b => b.textContent.trim()),
  note: (document.querySelector('[data-bl-note]') || {}).textContent,
  pick: (document.querySelector('.bl-pick__k') || {}).textContent,
  btns: [...document.querySelectorAll('[data-bl]')].map(b => b.textContent.trim()),
  dir: document.documentElement.getAttribute('dir')
}))()`);
console.log('en', JSON.stringify(en));
ok('الواجهة الإنجليزية: الأزرار والقوائم مترجمة', en.dir === 'ltr' && /Standing|Walking/.test(en.tabs.join(' ')), JSON.stringify(en.tabs));
await shot('06-en');
await ev(`document.querySelector('[data-bl-tab="1"]').click(); true`); await sleep(700);
const enNote = await ev(`(document.querySelector('[data-bl-note]') || {}).textContent`);
ok('تبديل الفيديو بالإنجليزي بيترجم الشرح', /Lift the foot/.test(String(enNote)), String(enNote));

// رجّع العربية
await ev(`(() => { const raw = localStorage.getItem('postureLab.state.v1'); const s = raw ? JSON.parse(raw) : {}; s.settings = s.settings || {}; s.settings.lang = 'ar'; localStorage.setItem('postureLab.state.v1', JSON.stringify(s)); return true; })()`);
await S('Page.reload'); await sleep(1500);

// قطع الشبكة تمامًا وإعادة التحميل: الفيديوهات لازم تشتغل من الكاش
await S('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
await S('Page.reload'); await sleep(2000);
const offlineHome = await ev(`({ hash: location.hash, home: !!document.querySelector('.hero'), sw: !!navigator.serviceWorker.controller })`);
ok('أوفلاين: الصفحة فتحت والـSW بيخدمها', offlineHome.sw === true, JSON.stringify(offlineHome));
await ev(`location.hash = '#/balance'`); await sleep(1200);
for (const v of videos) {
  await ev(`document.querySelector('[data-bl-tab="${v.i}"]').click(); true`);
  await sleep(700);
  const st = await ev(`(async () => {
    const el = document.querySelector('#blVideo');
    if (el.readyState < 1) { await new Promise(r => { el.addEventListener('loadedmetadata', r, { once: true }); setTimeout(r, 6000); }); }
    return { duration: el.duration, w: el.videoWidth, readyState: el.readyState, posterOk: el.getAttribute('poster').includes('${v.file}') };
  })()`);
  await ev(`document.querySelector('[data-bl="play"]').click(); true`);
  await sleep(2200);
  const play = await ev(`(() => { const el = document.querySelector('#blVideo'); return { paused: el.paused, t: Number(el.currentTime.toFixed(2)), err: el.error ? el.error.code : null }; })()`);
  ok(`أوفلاين ${v.i + 1}: الميتاداتا من الكاش`, st.w === 720 && st.readyState >= 1 && st.posterOk, JSON.stringify(st));
  ok(`أوفلاين ${v.i + 1}: بيشتغل بلا شبكة`, play.paused === false && play.t > 0.8 && play.err === null, JSON.stringify(play));
  if (v.i === 0) await shot('07-offline-playing-standing');
  if (v.i === 2) await shot('08-offline-playing-walk');
  await ev(`document.querySelector('#blVideo').pause(); true`);
}
const posterOffline = await ev(`(async () => { const r = await fetch('./media/balance-oneleg.jpg'); return { ok: r.ok, status: r.status, type: r.headers.get('content-type') }; })()`);
ok('أوفلاين: الغلاف بيجي من الكاش', posterOffline.ok === true, JSON.stringify(posterOffline));

// رجّع الشبكة، وافحص أخطاء الكونسول
await S('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
const errs = events.filter(e => e.method === 'Log.entryAdded' && e.params.entry.level === 'error').map(e => e.params.entry.text);
const exs = events.filter(e => e.method === 'Runtime.exceptionThrown').map(e => e.params.exceptionDetails.text);
ok('مفيش أخطاء كونسول', errs.length === 0 && exs.length === 0, JSON.stringify({ errs, exs }));

console.log('\n=== SUMMARY ===');
const failed = results.filter(r => !r.pass);
console.log(`${results.length - failed.length}/${results.length} passed`);
if (failed.length) { failed.forEach(f => console.log('FAILED:', f.label, f.extra)); }
fs.writeFileSync(`${OUT}/report.json`, JSON.stringify({ results, meta, en }, null, 2));

ws.close(); chrome.kill(); if (server) server.kill();
process.exit(failed.length ? 1 : 0);
