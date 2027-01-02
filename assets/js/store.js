/**
 * مخزن الحالة — واجهة واحدة للشاشات.
 * الشاشات لا تعرف من أين تأتي البيانات: LocalRepo الآن، SupabaseRepo لاحقًا.
 */
import { CONFIG } from './config.js';
import { LocalRepo } from './data/local-repo.js';
import { createSupabaseRepo } from './data/supabase-repo.js';
import { UNITS, getUnit, allLessons } from './data/curriculum.js';

const DEFAULT_STATE = {
  schema: 1,
  consent: null,          // { accepted:true, at:ISO, version }
  lessons: {},            // { '5-2': { at: ISO } }
  bookmarks: [],          // [activityId]
  last: { u: 1, l: 1 },   // آخر درس مفتوح
  quizzes: {},            // { '5': [ {score,total,at} ] }
  unitTests: {},          // { '1': { best:{score,total,pct,at}, passed, attempts } }
  settings: { passThreshold: 70, lang: 'ar', fontSize: 16 }, // نسبة النجاح + لغة الواجهة + حجم النص
  theme: null,            // 'light' | 'dark' | null
  accent: 'blue',         // 'blue' | 'green' | 'red' — لون التطبيق
  createdAt: null
};

const repo = CONFIG.backend === 'supabase'
  ? createSupabaseRepo(CONFIG.supabase)
  : new LocalRepo();

let state = { ...DEFAULT_STATE };
const listeners = new Set();

function emit() { listeners.forEach(fn => { try { fn(state); } catch (e) { console.warn(e); } }); }

export const store = {
  async init() {
    const loaded = await repo.load();
    if (loaded && typeof loaded === 'object') {
      state = { ...DEFAULT_STATE, ...loaded };
      if (!Array.isArray(state.bookmarks)) state.bookmarks = [];
      if (!state.lessons || typeof state.lessons !== 'object') state.lessons = {};
      if (!state.quizzes || typeof state.quizzes !== 'object') state.quizzes = {};
      if (!state.unitTests || typeof state.unitTests !== 'object') state.unitTests = {};
      if (!state.settings || typeof state.settings !== 'object') state.settings = { passThreshold: 70 };
      if (!Number.isFinite(state.settings.passThreshold)) state.settings.passThreshold = 70;
      if (![14, 16, 18].includes(state.settings.fontSize)) state.settings.fontSize = 16;
      if (!['blue', 'green', 'red'].includes(state.accent)) state.accent = 'blue';
    }
    emit();
    return state;
  },

  get() { return state; },

  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  async _commit(mutator) {
    const next = JSON.parse(JSON.stringify(state));
    mutator(next);
    state = next;
    await repo.save(state);
    emit();
    return state;
  },

  /* ---------- الموافقة ---------- */
  hasConsent() { return Boolean(state.consent && state.consent.accepted); },
  consentDate() { return state.consent ? state.consent.at : null; },
  async acceptConsent() {
    return this._commit(s => {
      s.consent = { accepted: true, at: new Date().toISOString(), version: CONFIG.consentVersion };
      if (!s.createdAt) s.createdAt = s.consent.at;
    });
  },

  /* ---------- الدروس ---------- */
  lessonKey(u, l) { return `${u}-${l}`; },
  isLessonDone(u, l) { return Boolean(state.lessons[this.lessonKey(u, l)]); },
  async setLessonDone(u, l, done = true) {
    return this._commit(s => {
      const k = `${u}-${l}`;
      if (done) s.lessons[k] = { at: new Date().toISOString() };
      else delete s.lessons[k];
      s.last = { u: Number(u), l: Number(l) };
    });
  },
  async setLast(u, l) {
    if (state.last && state.last.u === Number(u) && state.last.l === Number(l)) return state;
    return this._commit(s => { s.last = { u: Number(u), l: Number(l) }; });
  },
  lastLesson() {
    const { u, l } = state.last || {};
    const unit = getUnit(u);
    const lesson = unit ? unit.lessons.find(x => x.n === Number(l)) : null;
    if (lesson) return { unitId: Number(u), lesson };
    const first = UNITS[0].lessons[0];
    return { unitId: 1, lesson: first };
  },

  /* ---------- البطاقات المحفوظة ---------- */
  isBookmarked(id) { return state.bookmarks.includes(Number(id)); },
  async toggleBookmark(id) {
    return this._commit(s => {
      const i = s.bookmarks.indexOf(Number(id));
      if (i >= 0) s.bookmarks.splice(i, 1);
      else s.bookmarks.push(Number(id));
    });
  },

  /* ---------- الاختبارات ---------- */
  attempts(unitId) { return state.quizzes[String(unitId)] || []; },
  async recordQuiz(unitId, score, total) {
    return this._commit(s => {
      const k = String(unitId);
      if (!Array.isArray(s.quizzes[k])) s.quizzes[k] = [];
      s.quizzes[k].push({ score, total, at: new Date().toISOString() });
    });
  },
  bestQuiz() {
    let best = null;
    for (const [unit, list] of Object.entries(state.quizzes)) {
      for (const a of list) {
        const pct = Math.round((a.score / a.total) * 100);
        if (!best || pct > best.pct) best = { unit: Number(unit), pct, score: a.score, total: a.total, at: a.at };
      }
    }
    return best;
  },
  lastQuiz() {
    let last = null;
    for (const [unit, list] of Object.entries(state.quizzes)) {
      for (const a of list) {
        if (!last || new Date(a.at) > new Date(last.at)) last = { unit: Number(unit), ...a };
      }
    }
    return last;
  },

  /* ---------- بوابة نهاية الوحدة ---------- */
  passThreshold() { return state.settings.passThreshold; },
  lang() { return state.settings.lang === 'en' ? 'en' : 'ar'; },
  fontSize() { return state.settings.fontSize || 16; },
  async setFontSize(v) { return this._commit(s => { s.settings.fontSize = [14, 16, 18].includes(Number(v)) ? Number(v) : 16; }); },

  async setLang(v) { return this._commit(s => { s.settings.lang = v === 'en' ? 'en' : 'ar'; }); },
  async setPassThreshold(n) {
    const v = Math.max(50, Math.min(100, Math.round(Number(n) / 5) * 5));
    return this._commit(s => { s.settings.passThreshold = v; });
  },
  unitTest(unitId) { return state.unitTests[String(unitId)] || null; },
  unitPassed(unitId) { const t = this.unitTest(unitId); return Boolean(t && t.passed); },
  async recordUnitTest(unitId, score, total) {
    const pct = total ? Math.round((score / total) * 100) : 0;
    const threshold = state.settings.passThreshold;
    return this._commit(s => {
      const k = String(unitId);
      const prev = s.unitTests[k] || { best: null, passed: false, attempts: 0, passedAt: null };
      const best = !prev.best || pct > prev.best.pct
        ? { score, total, pct, at: new Date().toISOString() }
        : prev.best;
      s.unitTests[k] = {
        best,
        attempts: (prev.attempts || 0) + 1,
        passed: prev.passed || pct >= threshold,
        passedAt: prev.passed ? prev.passedAt : (pct >= threshold ? new Date().toISOString() : null),
        lastPct: pct,
        lastAt: new Date().toISOString()
      };
    });
  },
  /* الوحدة الأولى مفتوحة دائمًا. أي وحدة تفتح بعد اجتياز اختبار الوحدة السابقة،
     والوحدة تفضل مفتوحة لو الطالبة نجحت فيها بالفعل حتى لو رفعت النسبة بعد كده. */
  isUnitUnlocked(unitId) {
    const id = Number(unitId);
    if (id <= 1) return true;
    // القفل يمنع التقدّم للأمام بس، ومينفعش يمنع الرجوع:
    // ١) وحدة عدّت اختبارها تفضل مفتوحة للمراجعة.
    if (this.unitPassed(id)) return true;
    // ٢) أي وحدة فيها تقدّم (درس واحد مكتمل أو أكتر) تفضل مفتوحة مهما كان حال اللي قبلها.
    const u = getUnit(id);
    if (u && u.lessons.some(l => this.isLessonDone(id, l.n))) return true;
    // ٣) غير كده: تتفتح باجتياز الوحدة اللي قبلها.
    if (this.unitPassed(id - 1)) return true;
    // ٤) قاعدة الاتساق: ممنوع تكون وحدة متقدّمة مفتوحة والوحدة اللي قبلها مقفولة.
    // أي وحدة بعدها فيها تقدّم أو متعدّية تفتحها هي كمان، وإلا الطالبة تقدر تدخل
    // وحدة ٦ ومتقدرش تفتح ٥ — وده اللي بيلخبط الترتيب.
    for (const u of UNITS) {
      if (u.id <= id) continue;
      if (this.unitPassed(u.id)) return true;
      if (u.lessons.some(l => this.isLessonDone(u.id, l.n))) return true;
    }
    return false;
  },
  unitGate(unitId) {
    const u = getUnit(unitId);
    if (!u) return 'missing';
    if (this.unitPassed(u.id)) return 'passed';
    if (!this.isUnitUnlocked(u.id)) return 'locked';
    const done = u.lessons.filter(l => this.isLessonDone(u.id, l.n)).length;
    return done === u.lessons.length ? 'ready' : 'open';
  },

  /* ---------- إصلاح ترتيب الوحدات ---------- */
  /** وحدات اتسجل اجتياز اختبارها قبل ما دروسها تكتمل — أثر أي محاولة قديمة من غير دروس. */
  unitOrderIssues() {
    const out = [];
    for (const u of UNITS) {
      const t = state.unitTests[String(u.id)];
      if (!t || !t.passed) continue;
      const done = u.lessons.filter(l => this.isLessonDone(u.id, l.n)).length;
      if (done < u.lessons.length) out.push({ unitId: u.id, ordinal: u.ordinal, done, total: u.lessons.length });
    }
    return out;
  },
  /** يمسح تسجيل الاجتياز للوحدات الناقصة فقط. الدروس المكتملة وسجل المحاولات يفضلوا زي ما هم. */
  async repairUnitOrder() {
    const issues = this.unitOrderIssues();
    if (!issues.length) return { cleared: [], lessonsKept: completedCount() };
    await this._commit(s => {
      for (const it of issues) {
        const k = String(it.unitId);
        if (s.unitTests[k]) { s.unitTests[k].passed = false; s.unitTests[k].passedAt = null; }
      }
    });
    return { cleared: issues.map(i => i.unitId), lessonsKept: completedCount() };
  },

  /* ---------- المظهر ---------- */
  theme() { return state.theme; },
  async setTheme(t) { return this._commit(s => { s.theme = t; }); },

  accent() { return state.accent || 'blue'; },
  async setAccent(a) { return this._commit(s => { s.accent = ['blue', 'green', 'red'].includes(a) ? a : 'blue'; }); },

  /* ---------- الحذف ---------- */
  async resetAll() {
    await repo.clear();
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    emit();
    return state;
  }
};

/* ---------- حسابات مشتقة ---------- */
export function completedCount() {
  return Object.keys(store.get().lessons).length;
}
export function totalLessons() {
  return allLessons().length;
}
export function overallPercent() {
  const total = totalLessons();
  return total ? Math.round((completedCount() / total) * 100) : 0;
}
export function unitDone(unitId) {
  const u = getUnit(unitId);
  if (!u) return 0;
  return u.lessons.filter(l => store.isLessonDone(u.id, l.n)).length;
}
export function unitPercent(unitId) {
  const u = getUnit(unitId);
  if (!u) return 0;
  return Math.round((unitDone(u.id) / u.lessons.length) * 100);
}
export function unitsInProgress() {
  return UNITS.filter(u => unitDone(u.id) > 0 && unitDone(u.id) < u.lessons.length).length;
}
