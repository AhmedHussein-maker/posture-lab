// اختبار فعلي للتطبيق عبر Chrome DevTools Protocol — مقاس موبايل حقيقي.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = 'http://127.0.0.1:8123/index.html';
const OUT = '/downloads/shots';
const PORT = 9222;
fs.mkdirSync(OUT, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));

// ---------- تشغيل السيرفر ----------
const server = spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], {
  cwd: '/workspace/posture-lab', stdio: 'ignore'
});
await sleep(900);

// ---------- تشغيل كروم ----------
const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-profile',
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--hide-scrollbars',
  '--window-size=390,844', 'about:blank'
], { stdio: 'ignore' });

let wsUrl = null;
for (let i = 0; i < 60; i++) {
  try {
    const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
    const j = await r.json();
    wsUrl = j.webSocketDebuggerUrl;
    if (wsUrl) break;
  } catch {}
  await sleep(300);
}
if (!wsUrl) { console.error('FAIL: chrome not reachable'); process.exit(1); }

// ---------- عميل CDP بسيط ----------
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let idc = 0;
const pending = new Map();
const events = [];
ws.onmessage = ev => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
  } else if (msg.method) {
    events.push(msg);
  }
};
function send(method, params = {}, sessionId) {
  const id = ++idc;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('timeout ' + method)); } }, 30000);
  });
}

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);

await S('Page.enable');
await S('Runtime.enable');
await S('Log.enable');
await S('Network.enable');
await S('Emulation.setDeviceMetricsOverride', {
  width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
  screenWidth: 390, screenHeight: 844
});
await S('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
await S('Emulation.setUserAgentOverride', {
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  platform: 'iPhone'
});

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
const wait = ms => sleep(ms);

// ---------- ١. أول فتح: شاشة الموافقة ----------
await S('Page.navigate', { url: BASE });
await wait(1600);
const overflow = await evalJs('document.documentElement.scrollWidth - window.innerWidth');
console.log('overflow(consent)=', overflow);
await shot('01-consent');

// ---------- ٢. الموافقة فعليًا بالضغط على الواجهة ----------
await evalJs(`document.querySelector('[data-action="toggle-check"]').click();
  document.querySelector('[data-action="accept"]').click(); true`);
await wait(900);
console.log('after accept hash =', await evalJs('location.hash'));
console.log('consent saved =', await evalJs(`JSON.parse(localStorage.getItem('postureLab.state.v1')||'{}').consent !== null`));

// ---------- ٣. بذر بيانات عرض (تقدم + محفوظات + نتيجة اختبار) ----------
await evalJs(`(() => {
  const k = 'postureLab.state.v1';
  const s = JSON.parse(localStorage.getItem(k));
  const lessons = {};
  const first = [[1,1],[1,2],[1,3],[1,4],[1,5],[1,6],[2,1],[2,2],[2,3],[2,4],[2,5],[2,6],[3,1]];
  for (const [u,l] of first) lessons[u+'-'+l] = { at: new Date().toISOString() };
  s.lessons = lessons;
  s.bookmarks = [1,2,4,9,10,11,15];
  s.last = { u: 5, l: 2 };
  s.quizzes = { '4': [{ score: 4, total: 4, at: new Date(Date.now()-86400000).toISOString() }] };
  localStorage.setItem(k, JSON.stringify(s));
  return Object.keys(lessons).length;
})()`);
await S('Page.navigate', { url: BASE + '#/' });
await wait(1200);
await S('Page.reload');
await wait(1500);
console.log('overflow(home)=', await evalJs('document.documentElement.scrollWidth - window.innerWidth'));
await shot('02-home');

// ---------- ٤. بقية الشاشات ----------
const goto = async (hash, name, extraWait = 800) => {
  await evalJs(`location.hash = '${hash}'`);
  await wait(extraWait);
  const of = await evalJs('document.documentElement.scrollWidth - window.innerWidth');
  console.log('overflow(' + hash + ')=', of);
  if (name) await shot(name);
};

await goto('#/units', '03-units');
await goto('#/unit/5', '04-unit');
await goto('#/lesson/5/2', '05-lesson');
await goto('#/activities', '06-activities');

// فلترة فعلية: هدف «توازن» ثم عمر «٤–٥»
await evalJs(`document.querySelector('[data-family="balance"]').click(); true`);
await wait(400);
const filtered = await evalJs(`document.querySelectorAll('#actList .act').length`);
console.log('filtered balance cards =', filtered);
await shot('06b-activities-filtered');
await evalJs(`document.querySelector('[data-family="all"]').click(); true`);
await wait(300);

await goto('#/activity/1', '07-activity');

// اختبار: اختيار إجابة خاطئة ثم التحقق (لإظهار التصحيح والشرح)
await goto('#/quiz/5', '08-quiz');
await evalJs(`document.querySelectorAll('[data-opt]')[2].click(); true`);
await wait(300);
await evalJs(`document.querySelector('.quiz-foot [data-fx="next"]').click(); true`);
await wait(600);
await shot('09-quiz-checked');
const quizState = await evalJs(`document.querySelector('.explain .block__k')?.textContent || ''`);
console.log('quiz feedback =', quizState);

const finished = await evalJs(`(async () => {
  for (let k=0;k<60;k++){
    if (document.querySelector('[data-action="again"]')) break;
    const b = document.querySelector('.quiz-foot [data-fx="next"]');
    if (b && !b.disabled) { b.click(); }
    else { const o = [...document.querySelectorAll('[data-opt]')].find(x => !x.disabled); if (o) o.click(); else break; }
    await new Promise(r => setTimeout(r, 120));
  }
  return !!document.querySelector('[data-action="again"]');
})()`);
console.log('quiz finished =', finished);
await wait(400);
await shot('09b-quiz-result');

await goto('#/progress', '10-progress');
await goto('#/toolkit', '11-toolkit');

// ---------- ٥. الوضع الليلي ----------
await evalJs(`location.hash = '#/'`);
await wait(700);
await evalJs(`document.querySelector('[data-action="toggle-theme"]').click(); true`);
await wait(800);
console.log('theme =', await evalJs('document.documentElement.getAttribute("data-theme")'));
await shot('12-home-dark');
await evalJs(`document.querySelector('[data-action="toggle-theme"]').click(); true`);
await wait(500);

// ---------- ٦. التثبيت: manifest ----------
const manifest = await S('Page.getAppManifest');
console.log('manifest.url =', manifest.url);
console.log('manifest.errors =', JSON.stringify(manifest.errors));
const parsed = JSON.parse(manifest.data || '{}');
console.log('manifest name/short =', parsed.name, '/', parsed.short_name);
console.log('manifest display =', parsed.display, '| icons =', (parsed.icons || []).map(i => i.sizes).join(','));

// ---------- ٧. service worker + الأوفلاين ----------
await wait(1200);
const swInfo = await evalJs(`(async () => {
  const reg = await navigator.serviceWorker.getRegistration();
  const keys = await caches.keys();
  const c = await caches.open(keys[0]);
  const reqs = await c.keys();
  return { scope: reg?.scope || null, active: !!reg?.active, keys, cached: reqs.length,
           sample: reqs.slice(0,4).map(r => new URL(r.url).pathname) };
})()`);
console.log('SW =', JSON.stringify(swInfo));

await S('Network.emulateNetworkConditions', {
  offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0
});
await S('Page.reload');
await wait(2000);
const offlineText = await evalJs(`document.body.innerText.slice(0,120)`);
const offlineHasHome = await evalJs(`document.body.innerText.includes('أهلًا بك')`);
console.log('offline renders home =', offlineHasHome);
console.log('offline text head =', JSON.stringify(offlineText));
await shot('13-home-offline');
await S('Network.emulateNetworkConditions', {
  offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1
});

// ---------- ٨. أخطاء الكونسول ----------
await evalJs(`location.hash = '#/progress'`);
await wait(700);
await evalJs(`document.querySelector('[data-action="delete"]').click(); true`);
await wait(400);
await evalJs(`document.querySelector('.modal [data-x="ok"]').click(); true`);
await wait(1600);
console.log('storage after delete =', await evalJs(`localStorage.getItem('postureLab.state.v1')`));
console.log('hash after delete =', await evalJs('location.hash'));
console.log('consent screen shown =', await evalJs(`document.body.innerText.includes('قبل ما نبدأ')`));
await shot('14-after-delete');

const errors = events.filter(e =>
  (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)) ||
  (e.method === 'Runtime.exceptionThrown')
).map(e => e.params.entry?.text || e.params.exceptionDetails?.text);
console.log('console errors/warnings =', JSON.stringify(errors));

console.log('DONE');
ws.close();
chrome.kill('SIGKILL');
server.kill('SIGKILL');
process.exit(0);
