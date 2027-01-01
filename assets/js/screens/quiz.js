/** بنك الأسئلة: اختيار الوحدة، ثم أسئلة بسؤال واحد في الشاشة وتصحيح فوري. */
import { ar, pct, esc, icon } from '../ui.js';
import { store } from '../store.js';
import { UNITS, getUnit } from '../data/curriculum.js';
import { questionsForUnit, QUESTIONS } from '../data/questions.js';

const LETTERS_AR = ['أ', 'ب', 'ج', 'د'];
const LETTERS_EN = ['A', 'B', 'C', 'D'];
/** أحرف الخيارات بحسب لغة الواجهة (نص السؤال نفسه يبقى عربيًا). */
const LETTERS = () => (store.lang() === 'en' ? LETTERS_EN : LETTERS_AR);

/** عيّنة عشوائية بلا تكرار. */
function sample(list, n) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a.slice(0, n);
}

/* ------------------------------ اختيار الوحدة ------------------------------ */
export function quizListScreen() {
  const rows = UNITS.map(u => {
    const qs = questionsForUnit(u.id);
    const attempts = store.attempts(u.id);
    const best = attempts.reduce((m, a) => Math.max(m, Math.round((a.score / a.total) * 100)), -1);
    return `<a class="row" href="#/quiz/${u.id}">
      <span class="row__num">${ar(u.id)}</span>
      <span class="row__body">
        <span class="row__title" data-ar-content dir="rtl">${esc(u.title)}</span>
        <span class="row__meta">${ar(qs.length)} أسئلة متاحة${best >= 0 ? ` · أفضل نتيجة ${pct(best)}` : ' · لم تُحل بعد'}</span>
      </span>
      <span class="row__chev">${icon('chevronLeft', 18)}</span>
    </a>`;
  }).join('');

  return {
    tab: 'quiz',
    title: 'بنك الأسئلة',
    appbar: { title: 'بنك الأسئلة', sub: 'تدريب وتصحيح فوري · لا تُحتسب في درجة المادة', back: '#/' },
    body: `
      <div class="card" style="margin-top:6px">
        <div class="card__title">أسئلة تدريب</div>
        <p style="font-size:0.875rem;line-height:1.8;color:var(--muted)">
          ${ar(QUESTIONS.length)} سؤالًا موزعة على الوحدات، بسؤال واحد في الشاشة، وتلميح يشير إلى موضع المعلومة في الكتاب،
          وشرح للإجابة بعد التحقق.
        </p>
        <p style="font-size:0.8125rem;line-height:1.8;color:var(--brand-ink);font-weight:600">
          النسخة النهائية المعتمدة من الدكتور · كل سؤال من نص الكتاب، ومفتاح الإجابة ورقم الصفحة مصححان.
        </p>
      </div>
      <div class="section-head"><h2>اختيار الوحدة</h2></div>
      <div class="rows">${rows}</div>
      <div class="callout">
        <div class="callout__label">ملاحظة بحثية</div>
        <p>أسئلة التدريب هنا منفصلة تمامًا عن أداة القياس (الاختبار القبلي/البعدي). لو كانت أسئلة القياس هي نفسها أسئلة التدريب، تدربت الطالبات على الأداة قبل القياس ويهدد ذلك صدق النتيجة.</p>
      </div>
    `
  };
}

/* ------------------------------ الأسئلة ------------------------------ */
export function quizScreen(unitId, opts = {}) {
  const u = getUnit(unitId);
  if (!u) return null;
  const all = questionsForUnit(u.id);
  if (!all.length) return null;

  const gate = Boolean(opts.gate);
  // اختبار نهاية الوحدة لا يُفتح إلا بعد فتح وحدته نفسها (اجتياز اختبار الوحدة السابقة).
  if (gate && !store.isUnitUnlocked(u.id)) {
    const prevId = u.id - 1;
    return {
      tab: 'units',
      title: `اختبار الوحدة ${ar(u.id)}`,
      appbar: { title: `اختبار الوحدة ${ar(u.id)}`, sub: 'مقفل', back: `#/unit/${u.id}` },
      body: `
        <div class="card center" style="margin-top:10px;padding:26px 18px">
          <div class="lock-ico">${icon('lock', 30)}</div>
          <div class="card__title" style="margin-top:12px">اختبار الوحدة ${ar(u.id)} مقفل</div>
          <p class="sub" style="margin-top:8px;line-height:1.85">لازم تجتازي اختبار الوحدة ${ar(prevId)} بنسبة ${pct(store.passThreshold())} على الأقل، وبعدها يتفتح.</p>
          <div class="btn-row" style="margin-top:16px"><a class="btn btn--block" href="#/test/${prevId}">اختبار الوحدة ${ar(prevId)}</a></div>
          <div class="btn-row"><a class="btn btn--ghost btn--block" href="#/unit/${prevId}">رجوع للوحدة ${ar(prevId)}</a></div>
        </div>`
    };
  }
  // اختبار نهاية الوحدة: عيّنة عشوائية من البنك (١٠ أسئلة) بدل البنك كله،
  // فالمحاولة تبقى معقولة الطول والبنك يفضل للتدريب في شاشة بنك الأسئلة.
  // ١٥ سؤالًا لو البنك ٥٠+ (طلب الدكتور)، وإلا ١٠، وكل محاولة بعيّنة مختلفة.
  const GATE_SIZE = all.length >= 50 ? 15 : Math.min(10, all.length);
  const qs = gate && all.length > GATE_SIZE ? sample(all, GATE_SIZE) : all;
  const threshold = store.passThreshold();
  const attemptNo = store.attempts(u.id).length + 1;
  const state = { i: 0, selected: null, checked: false, correct: 0, finished: false, startedAt: Date.now() };
  let timerId = null;
  let foot = null;

  function elapsed() {
    const s = Math.floor((Date.now() - state.startedAt) / 1000);
    // دايماً خانتين لكل من الدقايق والثواني عشان عرض الشريحة ما يتغيّرش
    const txt = `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    return store.lang() === 'en' ? txt : txt.replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);
  }

  function segments() {
    return `<div class="segments">${qs.map((_, i) => `<i class="${i < state.i ? 'is-done' : (i === state.i ? 'is-now' : '')}"></i>`).join('')}</div>`;
  }

  function footerLabel() {
    if (!state.checked) return 'تحققي من الإجابة';
    return state.i === qs.length - 1 ? 'عرض النتيجة' : 'السؤال التالي';
  }

  function questionView() {
    const q = qs[state.i];
    const opts = q.options.map((o, i) => {
      let cls = '';
      if (state.checked) {
        if (i === q.answer) cls = 'is-correct';
        else if (i === state.selected) cls = 'is-wrong';
      } else if (i === state.selected) cls = 'is-selected';
      // دائرة الحرف أول عنصر: تقع في بداية السطر (يمين في RTL)، وفيها صح/خطأ بعد التحقق
      const mark = state.checked && i === q.answer ? icon('check', 18)
        : (state.checked && i === state.selected ? icon('close', 18) : LETTERS()[i]);
      return `<button class="opt ${cls}" data-opt="${i}" ${state.checked ? 'disabled' : ''}>
        <span class="opt__letter">${mark}</span>
        <span class="opt__text">${esc(o)}</span>
      </button>`;
    }).join('');

    const explain = state.checked
      ? `<div class="block explain" style="border-color:${state.selected === q.answer ? 'var(--brand)' : 'var(--danger)'}">
          <div class="block__k">${state.selected === q.answer ? 'إجابة صحيحة' : 'الإجابة الصحيحة: ' + LETTERS()[q.answer]}</div>
          <p class="block__v">${esc(q.explain)}</p>
          <div class="callout__page" style="text-align:right">${esc(q.page)}</div>
        </div>`
      : `<div class="block block--locked" style="display:flex;align-items:center;gap:8px;justify-content:space-between">
          <span class="block__v" style="font-size:0.8125rem">شرح الإجابة يظهر بعد التحقق</span>
          ${icon('lock', 16)}
        </div>`;

    return `
      ${segments()}
      <div class="q-card">
        <div class="q-card__n">السؤال ${ar(state.i + 1)}${state.checked
          ? ` · <span class="badge ${state.selected === q.answer ? 'badge--ok' : 'badge--danger'}">${state.selected === q.answer ? 'صحيحة' : 'خطأ'}</span>`
          : ''}</div>
        <div class="q-card__text" data-ar-content dir="rtl">${esc(q.q)}</div>
      </div>
      <div class="options" data-ar-content dir="rtl">${opts}</div>

      <div class="card card--tight" style="margin-top:14px">
        <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.8125rem">
          <span class="muted">${gate ? 'نهاية الوحدة' : 'أسئلة الوحدة'}</span><span>${ar(qs.length)} أسئلة · ${ar(qs.length)} دقائق</span>
        </div>
        <div style="display:flex;justify-content:space-between;gap:10px;font-size:0.8125rem;margin-top:6px">
          <span class="muted">المحاولة</span><span>${attemptNo === 1 ? 'الأولى' : `رقم ${ar(attemptNo)}`}</span>
        </div>
      </div>

      <div class="hint">
        <span class="hint__icon">${icon('bulb', 18)}</span>
        <div><div class="hint__label">تلميح</div><p>${esc(q.hint)}</p></div>
      </div>

      ${explain}

      <p class="note note--center">${gate ? `اختبار إلزامي لفتح الوحدة التالية · النجاح ${pct(threshold)}` : 'أسئلة تدريب داخل المقرر · لا تُحتسب في درجة المادة'}</p>
      <div class="quiz-spacer"></div>
    `;
  }

  function resultView() {
    const total = qs.length;
    const p = Math.round((state.correct / total) * 100);
    if (gate) {
      const passed = p >= threshold;
      const nextUnit = u.id + 1;
      return `
        <div class="card center ${passed ? 'result--pass' : 'result--fail'}" style="margin-top:10px;padding:26px 18px">
          <div class="result__badge">${icon(passed ? 'check' : 'lock', 22)}</div>
          <div style="font-family:var(--font-display);font-weight:700;font-size:2rem;margin-top:8px">${pct(p)}</div>
          <p class="sub" style="margin-top:6px">${ar(state.correct)} من ${ar(total)} إجابة صحيحة · المطلوب ${pct(threshold)}</p>
          <p class="note" style="margin-top:12px;line-height:1.9">
            ${passed
              ? (nextUnit <= 6 ? `تم اجتياز اختبار الوحدة ${ar(u.id)}، واتفتحت الوحدة ${ar(nextUnit)}.` : 'تم اجتياز اختبار آخر وحدة في المقرر.')
              : `النتيجة أقل من ${pct(threshold)}. الوحدة ${ar(u.id)} ${nextUnit <= 6 ? `والوحدة ${ar(nextUnit)} لسه مقفلة` : ''}، والدروس التي وقع فيها الخطأ تحتاج مراجعة.`}
          </p>
        </div>
        <div class="btn-row">
          ${passed
            ? (nextUnit <= 6
                ? `<a class="btn btn--block" href="#/unit/${nextUnit}">الوحدة ${ar(nextUnit)} ${icon('chevronLeft', 16)}</a>`
                : `<a class="btn btn--block" href="#/progress">تقدمي</a>`)
            : `<a class="btn btn--block" href="#/unit/${u.id}">ارجع للوحدة ${ar(u.id)}</a>`}
        </div>
        <div class="btn-row">
          <button class="btn btn--ghost" data-action="again">أعيدي المحاولة</button>
          <a class="btn btn--ghost" href="#/quiz">بنك الأسئلة</a>
        </div>
        <p class="note note--center">النتيجة محفوظة على جهازك فقط، ولا تُحتسب في درجة المادة.</p>
      `;
    }
    return `
      <div class="card center" style="margin-top:10px;padding:26px 18px">
        <div style="font-family:var(--font-display);font-weight:700;font-size:2rem">${pct(p)}</div>
        <p class="sub" style="margin-top:6px">${ar(state.correct)} من ${ar(total)} إجابة صحيحة</p>
        <p class="note" style="margin-top:10px">${p >= 80 ? 'مستوى مطمئن — تُراجَع الأسئلة التي وقع فيها الخطأ فقط.' : 'تُراجَع صفحات الكتاب المشار إليها في التلميحات، ثم تُعاد المحاولة.'}</p>
      </div>
      <div class="btn-row">
        <button class="btn" data-action="again">أعيدي المحاولة</button>
        <a class="btn btn--ghost" href="#/quiz">الوحدات</a>
      </div>
      <div class="btn-row">
        <a class="btn btn--ghost" href="#/progress">${icon('progress', 16)} تقدمي</a>
      </div>
      <p class="note note--center">النتيجة محفوظة على جهازك فقط، ولا تُحتسب في درجة المادة.</p>
    `;
  }

  return {
    tab: 'quiz',
    title: gate ? `اختبار نهاية الوحدة ${ar(u.id)}` : `اختبار الوحدة ${ar(u.id)}`,
    appbar: {
      title: gate ? `اختبار نهاية الوحدة ${ar(u.id)}` : `اختبار الوحدة ${ar(u.id)}`,
      sub: gate ? `${ar(qs.length)} أسئلة من ${ar(all.length)} · النجاح ${pct(threshold)}` : `${ar(qs.length)} أسئلة · تصحيح فوري`,
      back: gate ? `#/unit/${u.id}` : '#/quiz',
      actions: [{ action: 'timer', text: '٠:٠٠', cls: 'timer', id: 'quizTimer' }]
    },
    body: `<div id="quizBody">${questionView()}</div>`,
    mount(el) {
      const body = el.querySelector('#quizBody');
      const timerEl = document.getElementById('quizTimer');
      timerId = setInterval(() => { if (timerEl) timerEl.textContent = elapsed(); }, 1000);
      if (timerEl) timerEl.textContent = elapsed();

      // شريط الإجراء ثابت أسفل الشاشة فوق الشريط السفلي
      foot = document.createElement('div');
      foot.className = 'quiz-foot';
      foot.innerHTML = `<button class="btn btn--block" data-fx="next">${footerLabel()}</button>`;
      document.body.appendChild(foot);

      const syncFoot = () => {
        if (!foot) return;
        foot.style.display = state.finished ? 'none' : '';
        const b = foot.querySelector('[data-fx="next"]');
        b.textContent = footerLabel();
        b.disabled = state.selected === null && !state.checked;
      };

      const rerender = () => {
        body.innerHTML = state.finished ? resultView() : questionView();
        syncFoot();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };

      const advance = async () => {
        if (!state.checked) {
          state.checked = true;
          if (state.selected === qs[state.i].answer) state.correct++;
          rerender();
        } else if (state.i === qs.length - 1) {
          state.finished = true;
          await store.recordQuiz(u.id, state.correct, qs.length);
          // اجتياز الاختبار لا يُسجَّل إلا لو دروس الوحدة كلها مكتملة — الاختبار
          // مش بديل عن الدروس، وأي محاولة قبل كده تبقى تدريبًا بدون تسجيل درجة.
          const lessonsAllDone = u.lessons.every(l => store.isLessonDone(u.id, l.n));
          if (gate && lessonsAllDone) await store.recordUnitTest(u.id, state.correct, qs.length);
          rerender();
        } else {
          state.i++;
          state.selected = null;
          state.checked = false;
          rerender();
        }
      };

      syncFoot();

      body.addEventListener('click', e => {
        const opt = e.target.closest('[data-opt]');
        if (opt && !state.checked) {
          state.selected = Number(opt.dataset.opt);
          body.innerHTML = questionView();
          syncFoot();
          return;
        }
        const act = e.target.closest('[data-action]');
        if (act && act.dataset.action === 'again') {
          state.i = 0; state.selected = null; state.checked = false; state.correct = 0;
          state.finished = false; state.startedAt = Date.now();
          rerender();
        }
      });

      foot.addEventListener('click', e => {
        if (e.target.closest('[data-fx="next"]')) advance();
      });
    },
    cleanup() {
      if (timerId) clearInterval(timerId);
      if (foot) { foot.remove(); foot = null; }
    }
  };
}
