/**
 * سجل الاستخدام المحلي — القسم ٩ من مسودة أداة القياس.
 * يسجّل على جهاز الطالبة فقط: الشاشات المفتوحة، زمن كل جلسة، مرات تشغيل الصوت والفيديو.
 * (الدروس المكتملة ومحاولات الاختبار ودرجاتها موجودة في مخزن التطبيق ويُضمّها التصدير.)
 * لا يُرسل أي شيء لأي خدمة خارجية ولا يُزامَن مع أي قاعدة بيانات.
 */
const KEY = 'pl-usage-v1';
const MAX_SESSIONS = 400;

function blank() {
  return { firstAt: null, lastAt: null, screens: {}, audioPlays: 0, videoPlays: 0, sessions: [], totalSec: 0 };
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    const v = raw ? JSON.parse(raw) : null;
    if (v && typeof v === 'object') return { ...blank(), ...v };
  } catch (e) { /* تجاهل */ }
  return blank();
}
function save(v) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* المساحة ضاقت — مش مشكلة */ }
}
let startedAt = null;
let lastEnd = 0;

export const usage = {
  /** شاشة اتفتحت (المسار زي /lesson/1/1). */
  screen(path) {
    if (!path || path === '/consent') return;
    const v = load();
    v.screens[path] = (v.screens[path] || 0) + 1;
    const now = new Date().toISOString();
    if (!v.firstAt) v.firstAt = now;
    v.lastAt = now;
    save(v);
  },
  /** تشغيل الصوت (قراءة درس بصوت). */
  audio() {
    const v = load(); v.audioPlays++; v.lastAt = new Date().toISOString(); save(v);
  },
  /** تشغيل فيديو نشاط. */
  video() {
    const v = load(); v.videoPlays++; v.lastAt = new Date().toISOString(); save(v);
  },
  /** بداية جلسة استخدام. */
  start() {
    if (startedAt) return;
    startedAt = Date.now();
  },
  /** نهاية الجلسة: تُسجَّل مرة واحدة حتى لو الإخفاء اتنادى أكتر من مرة. */
  end() {
    if (!startedAt) return;
    const sec = Math.round((Date.now() - startedAt) / 1000);
    startedAt = null;
    if (sec < 2) return;
    if (Date.now() - lastEnd < 1500) return;
    lastEnd = Date.now();
    const v = load();
    const now = new Date().toISOString();
    v.sessions.push({ at: now, sec });
    if (v.sessions.length > MAX_SESSIONS) v.sessions = v.sessions.slice(-MAX_SESSIONS);
    v.totalSec = (v.totalSec || 0) + sec;
    v.lastAt = now;
    if (!v.firstAt) v.firstAt = now;
    save(v);
  },
  get() { return load(); }
};
