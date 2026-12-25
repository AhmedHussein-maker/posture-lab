// اختبار مسار الصوت الناجح: نُهيّئ صوتًا عربيًا وهميًا في الصفحة ونتأكد أن زر التشغيل/الإيقاف يعمل.
import fs from 'node:fs';
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const OUT = '/downloads/features';
const PORT = 9555;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const server = process.env.BASE_URL ? null : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/posture-lab', stdio: 'ignore' });
if (server) await sleep(900);

const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-tts',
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

// صوت عربي وهمي + محاكاة النطق
await S('Page.addScriptToEvaluateOnNewDocument', {
  source: `
    (function () {
      const fake = { name: 'Arabic Test Voice', lang: 'ar-EG', default: true, localService: true, voiceURI: 'test-ar' };
      const orig = window.speechSynthesis;
      Object.defineProperty(window.speechSynthesis, 'getVoices', { value: () => [fake], configurable: true });
      window.__spoken = null;
      Object.defineProperty(window.speechSynthesis, 'speak', {
        value: (u) => { window.__spoken = { text: u.text, lang: u.lang, rate: u.rate }; setTimeout(() => u.onend && u.onend(), 400); },
        configurable: true
      });
      Object.defineProperty(window.speechSynthesis, 'cancel', { value: () => { window.__cancelled = true; }, configurable: true });
    })();
  `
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

await S('Page.navigate', { url: BASE });
await sleep(1800);
await evalJs(`document.querySelector('[data-action="toggle-check"]').click(); document.querySelector('[data-action="accept"]').click(); true`);
await sleep(700);
await evalJs(`location.hash = '#/lesson/1/2'`);
await sleep(1200);

console.log('status at mount =', JSON.stringify(await evalJs(`document.querySelector('#speakStatus').textContent`)));
console.log('play disabled =', await evalJs(`document.querySelector('[data-action="speak"]').disabled`));

await evalJs(`document.querySelector('[data-action="speak"]').click(); true`);
await sleep(250);
console.log('while speaking =', JSON.stringify(await evalJs(`document.querySelector('#speakStatus').textContent`)));
console.log('stop disabled =', await evalJs(`document.querySelector('[data-action="speak-stop"]').disabled`));
console.log('spoken lang/text head =', JSON.stringify(await evalJs(`({ lang: window.__spoken && window.__spoken.lang, head: window.__spoken && window.__spoken.text.slice(0, 60), len: window.__spoken && window.__spoken.text.length })`)));
await shot('f10-lesson-speaking');

await sleep(500);
console.log('after end =', JSON.stringify(await evalJs(`document.querySelector('#speakStatus').textContent`)));

await evalJs(`document.querySelector('[data-action="speak"]').click(); true`);
await sleep(150);
await evalJs(`document.querySelector('[data-action="speak-stop"]').click(); true`);
await sleep(200);
console.log('after stop =', JSON.stringify(await evalJs(`document.querySelector('#speakStatus').textContent`)), '| cancel called =', await evalJs(`window.__cancelled === true`));

const errors = events.filter(e => (e.method === 'Log.entryAdded' && ['error', 'warning'].includes(e.params.entry.level)) || e.method === 'Runtime.exceptionThrown').map(e => e.params.entry?.text || e.params.exceptionDetails?.text);
console.log('console errors =', JSON.stringify(errors));
console.log('DONE');
ws.close(); chrome.kill('SIGKILL'); if (server) server.kill('SIGKILL');
process.exit(0);
