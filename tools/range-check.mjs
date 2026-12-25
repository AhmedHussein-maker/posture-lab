// قياس اتجاه مدى الأرقام فعليًا بمواضع الحروف على الشاشة (لا بقراءة الصورة).
// في العربية يُكتب المدى من اليسار إلى اليمين: الرقم الأول يجب أن يكون على يسار الثاني.
import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8123/index.html';
const PORT = 9333;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const server = process.env.BASE_URL ? null : spawn('python3', ['-m', 'http.server', '8123', '--bind', '127.0.0.1'], { cwd: '/workspace/posture-lab', stdio: 'ignore' });
if (server) await sleep(900);

const chrome = spawn('google-chrome', [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--user-data-dir=/tmp/cdp-range',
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
let idc = 0; const pending = new Map();
ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { const { resolve, reject } = pending.get(m.id); pending.delete(m.id); m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result); } };
const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => { const id = ++idc; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) })); setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('timeout ' + method)); } }, 30000); });

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S('Page.enable'); await S('Runtime.enable');
await S('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, screenWidth: 390, screenHeight: 844 });

const evalJs = async (expression) => {
  const r = await S('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('JS: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result?.value;
};

await S('Page.navigate', { url: BASE });
await sleep(1800);
await evalJs(`document.querySelector('[data-action="toggle-check"]').click(); document.querySelector('[data-action="accept"]').click(); true`);
await sleep(800);

const MEASURE = String.raw`(() => {
  const DIG = /[\u0660-\u0669]/;
  const RANGE = /([\u0660-\u0669]+)[\u200e\u200f]*[\u2013-][\u200e\u200f]*([\u0660-\u0669]+)/;
  const textNodeWithDigits = (el) => {
    for (const n of el.childNodes) if (n.nodeType === 3 && DIG.test(n.data)) return n;
    for (const n of el.childNodes) { if (n.nodeType === 1) { const t = textNodeWithDigits(n); if (t) return t; } }
    return null;
  };
  const xOf = (node, i) => { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); return r.getBoundingClientRect().x; };
  const out = [];
  const sels = ['.hero__meta', '.row__page', '.row__meta', '.chip--sm', '.field__v', '.chips .chip', '.block__v', '.sub', '.note', '.act__desc'];
  for (const sel of sels) {
    document.querySelectorAll(sel).forEach((el, i) => {
      const node = textNodeWithDigits(el);
      if (!node) return;
      const s = node.data;
      const m = s.match(RANGE);
      if (!m) return;
      const i1 = m.index, i2 = m.index + m[0].length - m[2].length;
      const x1 = xOf(node, i1), x2 = xOf(node, i2);
      out.push({ label: sel + '#' + i, text: s.trim().slice(0, 44), first: m[1], second: m[2],
                 x1: Math.round(x1), x2: Math.round(x2), ok: x1 < x2 });
    });
  }
  return out;
})()`;

const run = async (hash, label) => {
  await evalJs(`location.hash = '${hash}'`);
  await sleep(900);
  const res = await evalJs(MEASURE);
  console.log('== ' + label + ' — ' + res.length + ' ranges');
  for (const r of res) console.log((r.ok ? 'OK   ' : 'FLIP ') + r.label + '  «' + r.text + '»  ' + r.first + '@' + r.x1 + ' / ' + r.second + '@' + r.x2);
  return res.filter(r => !r.ok).length;
};

let bad = 0, total = 0;
for (const [hash, label] of [['#/', 'home'], ['#/activities', 'activities'], ['#/activity/1', 'activity'], ['#/units', 'units'], ['#/unit/5', 'unit'], ['#/lesson/5/2', 'lesson'], ['#/toolkit', 'toolkit'], ['#/progress', 'progress']]) {
  bad += await run(hash, label);
}
console.log('TOTAL FLIPPED =', bad);

ws.close(); chrome.kill('SIGKILL'); if (server) server.kill('SIGKILL');
process.exit(0);
