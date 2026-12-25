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
  last: { u: 5, l: 2 },   // آخر درس مفتوح
  quizzes: {},            // { '5': [ {score,total,at} ] }
  theme: null,            // 'light' | 'dark' | null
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

  /* ---------- المظهر ---------- */
  theme() { return state.theme; },
  async setTheme(t) { return this._commit(s => { s.theme = t; }); },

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
