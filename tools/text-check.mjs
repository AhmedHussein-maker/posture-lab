// اختبار نصوص الكتاب داخل الدروس: العرض، العناوين الفرعية، والقراءة الصوتية.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const OUT = process.env.OUT_DIR || '/downloads/text';
const PORT = 9777;
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const server = process.env.BASE_URL ? null : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/posture-lab', stdio: 'ignore' });
if (server) await sleep(900);

const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-text',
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

// صوت عربي وهمي لمحاكاة النطق
await S('Page.addScriptToEvaluateOnNewDocument', { source: `
  (function () {
    const fake = { name: 'Arabic Test Voice', lang: 'ar-EG', default: true, localService: true, voiceURI: 'test-ar' };
    Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => [fake], configurable: true });
    window.__spoken = null;
    Object.defineProperty(window.speechSynthesis, 'speak', { value: (u) => { window.__spoken = { text: u.text, lang: u.lang }; setTimeout(() => u.onend && u.onend(), 600); }, configurable: true });
    Object.defineProperty(window.speechSynthesis, 'cancel', { value: () => { window.__cancelled = true; }, configurable: true });
  })();
` });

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
await sleep(1900);
await evalJs(`(() => { const c=document.querySelector('[data-action="toggle-check"]'); if(c){c.click(); document.querySelector('[data-action="accept"]').click();} return true; })()`);
await sleep(600);
// فتح الوحدات كلها لأجل الاختبار فقط (اجتياز اختبارات ١..٥)
await evalJs(`(() => { const k='postureLab.state.v1'; const s=JSON.parse(localStorage.getItem(k)); s.unitTests={}; for (let i=1;i<=5;i++) s.unitTests[i]={best:{score:10,total:10,pct:100,at:new Date().toISOString()},attempts:1,passed:true,passedAt:new Date().toISOString()}; localStorage.setItem(k,JSON.stringify(s)); return true; })()`);
await S('Page.reload'); await sleep(1700);

const targets = [['1','1','t01-unit1-lesson1'], ['3','3','t02-unit3-lesson3'], ['5','2','t03-unit5-lesson2'], ['6','5','t04-unit6-lesson5']];
for (const [u, n, name] of targets) {
  await evalJs(`location.hash = '#/lesson/${u}/${n}'`); await sleep(1300);
  const info = await evalJs(`(() => {
    const body = document.querySelector('.screen') || document.body;
    const hs = [...document.querySelectorAll('.lesson-h')].map(h => h.textContent);
    const ps = [...document.querySelectorAll('.screen p')].map(p => p.textContent).filter(t => t.length > 60);
    const txt = ps.join(' ');
    return {
      headings: hs.slice(0, 6),
      headingCount: hs.length,
      paraCount: ps.length,
      chars: txt.length,
      placeholder: document.body.textContent.includes('يُستورد إلى التطبيق'),
      speak: !!document.querySelector('[data-action="speak"]'),
      head: txt.slice(0, 80),
      overflowX: document.documentElement.scrollWidth > 391
    };
  })()`);
  console.log(`lesson ${u}/${n} =`, JSON.stringify(info));
  await shot(name);
}

// صورة إضافية داخل درس طويل بعد التمرير لعناوين فرعية
await evalJs(`location.hash = '#/lesson/5/2'`); await sleep(1200);
await evalJs(`window.scrollTo(0, 900); true`); await sleep(500);
await shot('t05-lesson5-2-scrolled');
await evalJs(`window.scrollTo(0, 1900); true`); await sleep(500);
await shot('t06-lesson5-2-headings');

// القراءة الصوتية على درس من الوحدة ٣
await evalJs(`location.hash = '#/lesson/3/3'`); await sleep(1300);
await evalJs(`document.querySelector('[data-action="speak"]').click(); true`);
await sleep(300);
console.log('speak =', JSON.stringify(await evalJs(`({ status: document.querySelector('#speakStatus').textContent, len: window.__spoken && window.__spoken.text.length, lang: window.__spoken && window.__spoken.lang, head: window.__spoken && window.__spoken.text.slice(0,70) })`)));
await shot('t07-lesson3-3-speaking');

// الصور المؤقتة في البطاقات الست
for (const c of [4, 6, 7, 14, 17, 21]) {
  await evalJs(`location.hash = '#/activity/${c}'`); await sleep(1100);
  const info = await evalJs(`(() => {
    const fig = document.querySelector('[data-media]');
    const img = fig && fig.querySelector('.media__cover');
    return {
      badge: fig ? fig.querySelector('.media__badge').textContent : null,
      cap: fig ? fig.querySelector('.media__cap').textContent.replace(/\s+/g,' ').trim().slice(0,90) : null,
      src: img ? img.getAttribute('src') : null,
      loaded: img ? (img.complete && img.naturalWidth) : null
    };
  })()`);
  console.log('card ' + c + ' =', JSON.stringify(info));
}
await evalJs(`location.hash = '#/activity/14'`); await sleep(900);
await shot('t08-card14-temp-image');
await evalJs(`location.hash = '#/activity/4'`); await sleep(900);
await shot('t09-card4-temp-image');

const errors = events.filter(e => (e.method === 'Log.entryAdded' && ['error'].includes(e.params.entry.level)) || e.method === 'Runtime.exceptionThrown').map(e => e.params.entry?.text || e.params.exceptionDetails?.text);
console.log('console errors =', JSON.stringify(errors));
console.log('DONE');
ws.close(); chrome.kill('SIGKILL'); if (server) server.kill('SIGKILL');
process.exit(0);
