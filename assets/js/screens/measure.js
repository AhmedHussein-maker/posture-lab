/**
 * أداة القياس القبلية/البعدية ومقياس الدافعية — قسم مستقل تمامًا عن بنك الـ٣٤٤ سؤال
 * وعن اختبارات الوحدات.
 * قواعد ثابتة (اعتماد الدكتور ٣١ ديسمبر ٢٠٢٦):
 *  - الدخول بكود الطالبة فقط (S-2026-014). لا اسم ولا بريد ولا رقم ولا صورة.
 *  - نموذجان متكافئان (أ) و(ب): كل طالبة تاخد واحد قبلي وواحد بعدي بالتبادل.
 *  - ٣٦ بندًا لكل نموذج، مدة ٤٠ دقيقة، بلا تصحيح فوري أثناء التطبيق.
 *  - كل حاجة تتسجل محليًا على الجهاز، ولا يُرسل أي شيء لأي خدمة خارجية.
 *  - تصدير النتيجة في ملف واحد بكود الطالبة.
 *  - القفل في النص: ترجع تكمل من نفس البند، والوقت المتبقي من الـ٤٠ دقيقة.
 */
import { ar, esc, icon, toast } from '../ui.js';
import { MEASURE } from '../data/measure.js';
import { usage } from '../usage.js';
import { store } from '../store.js';

const KEY = 'pl-measure-v1';
const CODE_RE = /^[A-Za-z]-?\d{4}-?\d{1,4}$/;
const LETTERS = ['أ', 'ب', 'ج', 'د'];

function loadDB() {
  try {
    const raw = localStorage.getItem(KEY);
    const db = raw ? JSON.parse(raw) : null;
    if (db && db.byCode) return db;
  } catch (e) { /* تجاهل */ }
  return { code: null, byCode: {} };
}
function saveDB(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('تعذّر الحفظ على الجهاز'); }
}
function normCode(v) { return String(v || '').trim().toUpperCase().replace(/\s+/g, ''); }
function hashCode(c) {
  let h = 0;
  for (let i = 0; i < c.length; i++) h = (h * 31 + c.charCodeAt(i)) % 100003;
  return h;
}
/** النموذج القبلي: يتحدد من الكود نفسه، والبعدي هو التاني — فالتبادل يوزّع النموذجين. */
function formFor(code, phase) {
  const first = hashCode(code) % 2 === 0 ? 'A' : 'B';
  if (phase === 'pre') return first;
  return first === 'A' ? 'B' : 'A';
}
function rec(db, code) {
  if (!db.byCode[code]) db.byCode[code] = { pre: null, post: null, mot: null };
  return db.byCode[code];
}
function remainingSec(attempt) {
  const spent = Math.floor((Date.now() - attempt.startedAt) / 1000);
  return Math.max(0, MEASURE.minutes * 60 - spent);
}
function mmss(sec) {
  const t = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  return t.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
}
function scoreOf(attempt) {
  const items = MEASURE.forms[attempt.form];
  let correct = 0;
  const byUnit = {};
  items.forEach(it => {
    const ok = Number(attempt.answers[it.n]) === it.key;
    if (ok) correct++;
    byUnit[it.unit] = byUnit[it.unit] || { c: 0, t: 0 };
    byUnit[it.unit].t++;
    if (ok) byUnit[it.unit].c++;
  });
  return { correct, total: items.length, byUnit };
}

/* ------------------------------ الشاشة الرئيسية للأداة ------------------------------ */
export function measureScreen() {
  const db = loadDB();
  const code = db.code;
  const r = code ? rec(db, code) : null;
  const phaseRow = (phase, label, desc) => {
    const a = r ? r[phase] : null;
    const form = code ? formFor(code, phase) : null;
    let status = 'لم تبدأ';
    let href = '#/measure/' + phase;
    let cta = 'ابدأ';
    if (a && a.finishedAt) {
      const sc = scoreOf(a);
      status = `${ar(sc.correct)} من ${ar(sc.total)} · ${ar(Math.round((sc.correct / sc.total) * 100))}٪`;
      cta = 'النتيجة';
    } else if (a && Object.keys(a.answers).length) {
      status = `جارٍ — ${ar(Object.keys(a.answers).length)} من ${ar(MEASURE.itemsPerForm)}`;
      cta = 'أكمل';
    }
    const locked = phase === 'post' && !(r && r.pre && r.pre.finishedAt);
    return `<a class="row ${locked ? 'is-locked' : ''}" href="${locked ? '#/measure' : href}" ${locked ? 'data-locked="1"' : ''}>
      <span class="row__num">${form ? esc(form === 'A' ? 'أ' : 'ب') : '؟'}</span>
      <span class="row__body">
        <span class="row__title">${esc(label)}</span>
        <span class="row__meta">${esc(desc)} · ${esc(status)}</span>
      </span>
      <span class="row__chev">${icon('chevronLeft', 18)}</span>
    </a>`;
  };

  const body = `
    <div class="card" style="margin-top:6px">
      <div class="card__title">أداة القياس القبلية/البعدية</div>
      <p style="font-size:0.875rem;line-height:1.8;color:var(--muted)">
        نموذجان متكافئان (أ) و(ب)، كل نموذج ${ar(MEASURE.itemsPerForm)} بندًا اختيارًا من متعدد، والمدة ${ar(MEASURE.minutes)} دقيقة.
        كل طالبة تطبّق نموذجًا قبليًّا وآخر بعديًّا مختلفًا عنه، بالتبادل.
      </p>
      <p style="font-size:0.8125rem;line-height:1.8;color:var(--brand-ink);font-weight:600">
        قسم مستقل عن بنك الأسئلة وعن اختبارات الوحدات · بلا تصحيح فوري أثناء التطبيق.
      </p>
    </div>

    ${code ? `
      <div class="card">
        <div class="card__title">كود الطالبة</div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px">
          <span class="chip" dir="ltr" style="font-weight:700">${esc(code)}</span>
          <button class="btn btn--ghost btn--sm" data-mx="change-code">تغيير الكود</button>
        </div>
      </div>
      <div class="section-head"><h2>الخطوات</h2></div>
      <div class="rows">
        ${phaseRow('pre', 'الاختبار القبلي', 'قبل التدريس')}
        ${phaseRow('post', 'الاختبار البعدي', 'بعد التدريس · نموذج مختلف')}
        <a class="row" href="#/measure/motivation">
          <span class="row__num">${icon('quiz', 16)}</span>
          <span class="row__body">
            <span class="row__title">مقياس الدافعية والاتجاه</span>
            <span class="row__meta">${ar(18)} بندًا · ${ar(3)} أبعاد · سؤالان مفتوحان${r && r.mot && r.mot.finishedAt ? ' · مكتمل' : ''}</span>
          </span>
          <span class="row__chev">${icon('chevronLeft', 18)}</span>
        </a>
      </div>
      <div style="margin:14px 0 6px">
        <button class="btn btn--block" data-mx="export">${icon('download', 17)} تصدير النتيجة (ملف واحد)</button>
      </div>
      <p class="note">الملف اسمه كود الطالبة، وجواه كل الإجابات والدرجات والأبعاد والأسئلة المفتوحة. مفيش أي إرسال لأي مكان.</p>
      <p class="note note--center">كل ما تسجّله الأداة محفوظ على هذا الجهاز فقط.</p>
    ` : `
      <div class="card">
        <div class="card__title">الدخول بكود الطالبة</div>
        <p style="font-size:0.875rem;line-height:1.8;color:var(--muted)">
          اكتبي الكود بالصيغة S-2026-014. لا اسم ولا بريد ولا رقم هاتف ولا صورة — الكود وحده.
        </p>
        <label class="field">
          <span class="field__label">كود الطالبة</span>
          <input class="input" id="mxCode" dir="ltr" inputmode="text" autocomplete="off" placeholder="S-2026-014">
        </label>
        <button class="btn btn--block" data-mx="save-code">متابعة</button>
        <p class="note" id="mxErr" hidden style="color:var(--danger)">الصيغة غير صحيحة. مثال: S-2026-014</p>
      </div>
    `}
  `;

  return {
    tab: 'home',
    title: 'أداة القياس',
    appbar: { title: 'أداة القياس', sub: 'قبلي/بعدي + مقياس الدافعية', back: '#/' },
    body,
    mount(el) {
      el.addEventListener('click', e => {
        const act = e.target.closest('[data-mx]');
        if (!act) {
          const locked = e.target.closest('[data-locked]');
          if (locked) { e.preventDefault(); toast('الاختبار البعدي يتاح بعد إنهاء القبلي'); }
          return;
        }
        const a = act.dataset.mx;
        if (a === 'save-code') {
          const v = normCode(el.querySelector('#mxCode').value);
          const err = el.querySelector('#mxErr');
          if (!CODE_RE.test(v)) { if (err) err.hidden = false; return; }
          if (err) err.hidden = true;
          const db2 = loadDB(); db2.code = v; rec(db2, v); saveDB(db2);
          window.dispatchEvent(new HashChangeEvent('hashchange'));
          return;
        }
        if (a === 'change-code') {
          const db2 = loadDB(); db2.code = null; saveDB(db2);
          window.dispatchEvent(new HashChangeEvent('hashchange'));
          return;
        }
        if (a === 'export') {
          const db2 = loadDB();
          if (!db2.code) return;
          const name = exportCsv(db2, db2.code);
          toast(`تم تصدير ${name}`);
        }
      });
    }
  };
}

/* ------------------------------ الاختبار ------------------------------ */
export function measureTestScreen(phase) {
  if (phase !== 'pre' && phase !== 'post') return measureScreen();
  const db = loadDB();
  const code = db.code;
  if (!code) return measureScreen();
  const r = rec(db, code);
  if (phase === 'post' && !(r.pre && r.pre.finishedAt)) return measureScreen();

  const form = formFor(code, phase);
  const items = MEASURE.forms[form];
  let attempt = r[phase];
  if (!attempt || attempt.finishedAt) {
    if (attempt && attempt.finishedAt) {
      // نتيجة سابقة: نعرضها بدل ما نبدأ من جديد
      return resultScreen(phase, attempt, form);
    }
    attempt = { form, answers: {}, startedAt: Date.now(), finishedAt: null, index: 0 };
    r[phase] = attempt;
    saveDB(db);
  }
  attempt.form = form;

  const firstUnanswered = items.find(it => attempt.answers[it.n] === undefined);
  const st = { i: attempt.index || 0 };
  if (attempt.index === undefined || attempt.answers[items[st.i].n] !== undefined) {
    st.i = firstUnanswered ? items.indexOf(firstUnanswered) : items.length - 1;
  }
  let timerId = null;
  let foot = null;
  let bodyEl = null;

  function persist() {
    attempt.index = st.i;
    r[phase] = attempt;
    saveDB(db);
  }
  function finish(auto) {
    if (attempt.finishedAt) return;
    attempt.finishedAt = new Date().toISOString();
    attempt.elapsedSec = Math.floor((Date.now() - attempt.startedAt) / 1000);
    if (auto) attempt.auto = true;
    persist();
  }
  function itemView() {
    const it = items[st.i];
    const picked = attempt.answers[it.n];
    const opts = it.o.map((o, i) => `<button class="opt ${picked === i ? 'is-selected' : ''}" data-mxopt="${i}">
        <span class="opt__letter">${LETTERS[i]}</span>
        <span class="opt__text">${esc(o)}</span>
      </button>`).join('');
    const answered = Object.keys(attempt.answers).length;
    return `<div class="quiz-head">
        <span class="chip chip--sm">بند ${ar(it.n)} من ${ar(items.length)}</span>
        <span class="chip chip--sm">الوحدة ${ar(it.unit)}</span>
        <span class="chip chip--sm">${ar(answered)} أُجيب</span>
      </div>
      <div class="segments">${items.map((_, i) => `<i class="${attempt.answers[items[i].n] !== undefined ? 'is-done' : (i === st.i ? 'is-now' : '')}"></i>`).join('')}</div>
      <div class="q" style="margin-top:12px">
        <div class="q__stem" data-ar-content dir="rtl">${esc(it.q)}</div>
        <div class="q__opts">${opts}</div>
      </div>
      <p class="note note--center">النموذج (${form === 'A' ? 'أ' : 'ب'}) · بلا رجوع إلى الكتاب · الوقت المتبقي في الأعلى</p>`;
  }
  function sync() {
    if (!bodyEl) return;
    bodyEl.innerHTML = itemView();
    if (foot) {
      const prev = foot.querySelector('[data-fx="prev"]');
      const next = foot.querySelector('[data-fx="next"]');
      const fin = foot.querySelector('[data-fx="finish"]');
      const answered = attempt.answers[items[st.i].n] !== undefined;
      prev.disabled = st.i === 0;
      next.disabled = !answered;
      next.textContent = st.i === items.length - 1 ? 'إنهاء وعرض النتيجة' : 'البند التالي';
      fin.hidden = Object.keys(attempt.answers).length < items.length;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return {
    tab: 'home',
    title: phase === 'pre' ? 'الاختبار القبلي' : 'الاختبار البعدي',
    appbar: {
      title: phase === 'pre' ? 'الاختبار القبلي' : 'الاختبار البعدي',
      sub: `النموذج (${form === 'A' ? 'أ' : 'ب'}) · ${ar(items.length)} بندًا · ${ar(MEASURE.minutes)} دقيقة`,
      back: '#/measure',
      actions: [{ action: 'timer', text: mmss(remainingSec(attempt)), cls: 'timer', id: 'mxTimer' }]
    },
    body: `<div id="mxBody">${itemView()}</div>`,
    mount(el) {
      bodyEl = el.querySelector('#mxBody');
      const timerEl = document.getElementById('mxTimer');
      const tick = () => {
        const left = remainingSec(attempt);
        if (timerEl) timerEl.textContent = mmss(left);
        if (left === 0 && !attempt.finishedAt) {
          finish(true);
          clearInterval(timerId);
          window.location.hash = '#/measure';
          toast('انتهى الوقت — تم حفظ ما أجبتِ عنه');
        }
      };
      timerId = setInterval(tick, 1000);
      tick();

      foot = document.createElement('div');
      foot.className = 'quiz-foot';
      foot.innerHTML = `<div style="display:flex;gap:8px">
        <button class="btn btn--ghost" data-fx="prev">السابق</button>
        <button class="btn" style="flex:1" data-fx="next">البند التالي</button>
      </div>
      <button class="btn btn--ghost btn--block" data-fx="finish" hidden style="margin-top:8px">إنهاء الآن</button>`;
      document.body.appendChild(foot);
      sync();

      el.addEventListener('click', e => {
        const o = e.target.closest('[data-mxopt]');
        if (!o) return;
        const it = items[st.i];
        attempt.answers[it.n] = Number(o.dataset.mxopt);
        persist();
        sync();
      });

      foot.addEventListener('click', e => {
        if (e.target.closest('[data-fx="prev"]')) { st.i = Math.max(0, st.i - 1); persist(); sync(); return; }
        if (e.target.closest('[data-fx="next"]')) {
          if (st.i === items.length - 1) {
            const left = items.filter(it => attempt.answers[it.n] === undefined).length;
            if (left) { toast(`باقي ${ar(left)} بندًا بلا إجابة`); return; }
            finish(false);
            window.location.hash = '#/measure';
            return;
          }
          st.i = Math.min(items.length - 1, st.i + 1);
          persist(); sync();
        }
        if (e.target.closest('[data-fx="finish"]')) {
          finish(false);
          window.location.hash = '#/measure';
        }
      });
    },
    cleanup() {
      if (timerId) clearInterval(timerId);
      if (foot) { foot.remove(); foot = null; }
    }
  };
}

/* ------------------------------ نتيجة الاختبار ------------------------------ */
function resultScreen(phase, attempt, form) {
  const items = MEASURE.forms[form];
  const sc = scoreOf(attempt);
  const p = Math.round((sc.correct / sc.total) * 100);
  const units = Object.keys(sc.byUnit).sort().map(u => {
    const x = sc.byUnit[u];
    return `<div class="row"><span class="row__num">${ar(u)}</span><span class="row__body">
      <span class="row__title">الوحدة ${ar(u)}</span>
      <span class="row__meta">${ar(x.c)} من ${ar(x.t)}</span></span></div>`;
  }).join('');
  const wrong = items.filter(it => Number(attempt.answers[it.n]) !== it.key);
  const wrongRows = wrong.length ? wrong.map(it => `<div class="row">
      <span class="row__num">${ar(it.n)}</span>
      <span class="row__body">
        <span class="row__title" data-ar-content dir="rtl">${esc(it.q)}</span>
        <span class="row__meta">الإجابة الصحيحة: ${LETTERS[it.key]} · ص ${ar(it.page)} من الكتاب</span>
      </span></div>`).join('') : '<p class="note">كل البنود صحيحة.</p>';

  return {
    tab: 'home',
    title: 'نتيجة الاختبار',
    appbar: { title: phase === 'pre' ? 'نتيجة القبلي' : 'نتيجة البعدي', sub: `النموذج (${form === 'A' ? 'أ' : 'ب'})`, back: '#/measure' },
    body: `
      <div class="card" style="margin-top:6px;text-align:center">
        <div class="stat__num" style="font-size:2.2rem">${ar(sc.correct)}<span style="font-size:1rem;color:var(--muted)"> / ${ar(sc.total)}</span></div>
        <div class="stat__label">${ar(p)}٪</div>
        <p class="note" style="margin-top:6px">الزمن المستغرق ${mmss(attempt.elapsedSec || 0)} من ${ar(MEASURE.minutes)} دقيقة${attempt.auto ? ' · انتهى الوقت' : ''}</p>
      </div>
      <div class="section-head"><h2>حسب الوحدات</h2></div>
      <div class="rows">${units}</div>
      <div class="section-head"><h2>البنود التي تحتاج مراجعة (${ar(wrong.length)})</h2></div>
      <div class="rows">${wrongRows}</div>
      <div style="margin:14px 0"><a class="btn btn--block" href="#/measure">رجوع لأداة القياس</a></div>
      <p class="note note--center">النتيجة محفوظة على هذا الجهاز فقط.</p>
    `
  };
}

/* ------------------------------ مقياس الدافعية ------------------------------ */
export function measureMotivationScreen() {
  const db = loadDB();
  const code = db.code;
  if (!code) return measureScreen();
  const r = rec(db, code);
  const prev = r.mot || { answers: {}, open: {}, finishedAt: null };
  const st = { answers: { ...(prev.answers || {}) }, open: { ...(prev.open || {}) } };
  let n = 0;
  const rows = MEASURE.dimensions.map((d, di) => {
    const items = d.items.map(text => {
      n++;
      const idx = n;
      const btns = MEASURE.likert.map((lab, li) => {
        const val = 5 - li; // موافق بشدة = ٥
        const on = st.answers[idx] === val;
        return `<button class="likert__b ${on ? 'is-on' : ''}" data-lk="${idx}" data-val="${val}" title="${esc(lab)}">${ar(val)}</button>`;
      }).join('');
      return `<div class="likert">
        <div class="likert__q" data-ar-content dir="rtl">${ar(idx)}. ${esc(text)}</div>
        <div class="likert__row">${btns}</div>
      </div>`;
    }).join('');
    return `<div class="section-head"><h2>${esc(d.title)}</h2></div><div class="card">${items}</div>`;
  }).join('');

  const openBoxes = MEASURE.open.map((q, i) => `<div class="card">
      <div class="card__title" data-ar-content dir="rtl">${esc(q)}</div>
      <textarea class="input" data-open="${i}" rows="4" style="width:100%;margin-top:8px" dir="rtl">${esc(st.open[i] || '')}</textarea>
    </div>`).join('');

  return {
    tab: 'home',
    title: 'مقياس الدافعية',
    appbar: { title: 'مقياس الدافعية والاتجاه', sub: `${ar(18)} بندًا · خمس درجات`, back: '#/measure' },
    body: `
      <div class="card" style="margin-top:6px">
        <p style="font-size:0.875rem;line-height:1.8;color:var(--muted)">
          ${MEASURE.likert.map((l, i) => `${esc(l)} (${ar(5 - i)})`).join(' · ')}
        </p>
      </div>
      ${rows}
      <div class="section-head"><h2>سؤالان مفتوحان</h2></div>
      ${openBoxes}
      <div style="margin:14px 0"><button class="btn btn--block" data-mx="save-mot">حفظ المقياس</button></div>
      <p class="note note--center">محفوظ على هذا الجهاز فقط، ويخرج مع ملف التصدير.</p>
    `,
    mount(el) {
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-lk]');
        if (b) {
          const idx = b.dataset.lk;
          st.answers[idx] = Number(b.dataset.val);
          b.parentElement.querySelectorAll('[data-lk]').forEach(x => x.classList.remove('is-on'));
          b.classList.add('is-on');
          return;
        }
        if (e.target.closest('[data-mx="save-mot"]')) {
          el.querySelectorAll('[data-open]').forEach(t => { st.open[t.dataset.open] = t.value; });
          const db2 = loadDB();
          const rr = rec(db2, db2.code);
          const done = Object.keys(st.answers).length;
          rr.mot = { answers: st.answers, open: st.open, finishedAt: done === 18 ? new Date().toISOString() : null };
          saveDB(db2);
          toast(done === 18 ? 'تم حفظ المقياس' : `تم الحفظ — ${ar(done)} من ${ar(18)} بندًا`);
          window.location.hash = '#/measure';
        }
      });
    }
  };
}

/* ------------------------------ التصدير ------------------------------ */
function csvCell(v) {
  const s = String(v === undefined || v === null ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function exportCsv(db, code) {
  const r = rec(db, code);
  const rows = [];
  const push = (...c) => rows.push(c.map(csvCell).join(','));
  push('كود الطالبة', code);
  push('تاريخ التصدير', new Date().toISOString());
  push('الأداة', 'اختبار قبلي/بعدي ٣٦ بندًا + مقياس دافعية ١٨ بندًا');
  push('');
  ['pre', 'post'].forEach(phase => {
    const a = r[phase];
    const label = phase === 'pre' ? 'قبلي' : 'بعدي';
    if (!a || !a.finishedAt) { push(`الاختبار ${label}`, 'لم يُكمل'); push(''); return; }
    const items = MEASURE.forms[a.form];
    const sc = scoreOf(a);
    push(`الاختبار ${label}`, 'النموذج ' + (a.form === 'A' ? 'أ' : 'ب'), 'الدرجة', sc.correct, 'من', sc.total,
      'النسبة', Math.round((sc.correct / sc.total) * 100) + '%', 'الزمن (ثانية)', a.elapsedSec || 0, a.auto ? 'انتهى الوقت' : '');
    push('المرحلة', 'رقم البند', 'الوحدة', 'الدرس', 'صفحة الكتاب', 'الإجابة', 'الصحيح', 'صحيح؟');
    items.forEach(it => {
      const picked = a.answers[it.n];
      push(label, it.n, it.unit, it.lesson, it.page,
        picked === undefined ? '—' : LETTERS[picked], LETTERS[it.key],
        picked === undefined ? 'بلا إجابة' : (Number(picked) === it.key ? '1' : '0'));
    });
    push('');
  });
  const mot = r.mot;
  push('مقياس الدافعية');
  if (mot && Object.keys(mot.answers || {}).length) {
    push('البعد', 'رقم البند', 'العبارة', 'الدرجة (١–٥)');
    let k = 0;
    MEASURE.dimensions.forEach(d => d.items.forEach(text => {
      k++;
      push(d.title, k, text, (mot.answers || {})[k] === undefined ? '' : mot.answers[k]);
    }));
    MEASURE.open.forEach((q, i) => { push('سؤال مفتوح', i + 1, q, (mot.open || {})[i] || ''); });
  } else {
    push('لم يُكمل');
  }
  // ---------- سجل الاستخدام (محلي بالكامل) ----------
  const u = usage.get();
  push('');
  push('سجل الاستخدام');
  push('أول استخدام', u.firstAt || '—', 'آخر استخدام', u.lastAt || '—');
  push('إجمالي زمن الاستخدام (دقيقة)', Math.round((u.totalSec || 0) / 60), 'عدد الجلسات', (u.sessions || []).length);
  push('مرات تشغيل الصوت', u.audioPlays || 0, 'مرات تشغيل الفيديو', u.videoPlays || 0);
  push('');
  push('الشاشات المفتوحة', 'عدد المرات');
  Object.keys(u.screens || {}).sort().forEach(k => push(k, u.screens[k]));
  push('');
  push('الجلسات', 'التاريخ', 'الثواني');
  (u.sessions || []).forEach((x, i) => push(i + 1, x.at, x.sec));
  const st = store.get();
  push('');
  push('الدروس المكتملة', 'الدرس', 'التاريخ');
  Object.keys(st.lessons || {}).sort().forEach(k => push(k.split('-')[0], k, (st.lessons[k] || {}).at || ''));
  push('');
  push('محاولات اختبارات الوحدات', 'الوحدة', 'الدرجة', 'من', 'التاريخ');
  Object.keys(st.quizzes || {}).sort().forEach(unit => (st.quizzes[unit] || []).forEach((a, i) => {
    push(i + 1, unit, a.score, a.total, a.at || '');
  }));
  Object.keys(st.unitTests || {}).sort().forEach(unit => {
    const t2 = st.unitTests[unit] || {};
    if (t2.best) push('اختبار نهاية الوحدة', unit, t2.best.score, t2.best.total, t2.best.at || '');
  });

  const csv = '\uFEFF' + rows.join('\r\n') + '\r\n';
  const name = `${code}.csv`;
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return name;
}
