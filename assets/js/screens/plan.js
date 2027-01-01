/** شاشة الخطة الأسبوعية: ١٤ أسبوعًا، دروس كل أسبوع وتقدمه، وعلامة على الأسبوع الحالي. */
import { ar, pct, esc, icon, bar, pr } from '../ui.js';
import { store } from '../store.js';
import { UNITS, getUnit } from '../data/curriculum.js';
import { PLAN, TERM_WEEKS } from '../data/plan.js';

/** الأسبوع الحالي: القبلي قبل البدء، ثم أسبوع أول درس غير مكتمل، والبعدي بعد إتمام الدروس. */
function currentWeek() {
  const lessonsWeeks = PLAN.filter(w => w.kind === 'lessons');
  const anyDone = lessonsWeeks.some(w => w.lessons.some(l => store.isLessonDone(l.unit, l.n)));
  if (!anyDone) return 1;
  for (const w of lessonsWeeks) {
    if (w.lessons.some(l => !store.isLessonDone(l.unit, l.n))) return w.n;
  }
  return TERM_WEEKS;
}

function weekPercent(w) {
  if (w.kind !== 'lessons') return null;
  const done = w.lessons.filter(l => store.isLessonDone(l.unit, l.n)).length;
  return Math.round((done / w.lessons.length) * 100);
}

function weekTitle(w) {
  if (w.kind !== 'lessons') return `الأسبوع ${ar(w.n)} · ${esc(w.title)}`;
  const u = w.units;
  const label = u.length === 1
    ? `الوحدة ${ar(u[0])}`
    : `الوحدات ${ar(Math.min(...u))}–${ar(Math.max(...u))}`;
  return `الأسبوع ${ar(w.n)} · ${label}`;
}

function weekSub(w) {
  if (w.kind === 'lessons') {
    const titles = w.units.map(id => esc(getUnit(id).title)).join(' · ');
    return `<p class="sub" data-ar-content dir="rtl" style="margin-top:6px">${titles}</p>`;
  }
  const text = w.kind === 'pretest' ? 'قبل بداية المقرر — ليس فيه دروس'
    : w.kind === 'midterm' ? 'بعد الوحدات ١–٣ — ليس فيه دروس'
    : 'بعد إكمال الوحدات — ليس فيه دروس';
  return `<p class="sub" style="margin-top:6px">${text}</p>`;
}

function weekNote(w) {
  return w.kind === 'midterm'
    ? 'اختبار منتصف الفصل يُعقد في الكلية، ولا تُعرض أسئلته هنا.'
    : 'أداة القياس منفصلة عن التطبيق: أسئلة القياس لا تُعرض هنا.';
}

function lessonRows(w) {
  return w.lessons.map(l => {
    const isDone = store.isLessonDone(l.unit, l.n);
    // درس في وحدة لسه مقفلة: يظهر في الخطة لكن من غير رابط، لحد ما تُفتح وحدته.
    const locked = !store.isUnitUnlocked(l.unit);
    const inner = `
      <span class="row__num ${isDone ? 'row__num--done' : ''}">${isDone ? icon('check', 15) : ar(l.n)}</span>
      <span class="row__body">
        <span class="row__title" data-ar-content dir="rtl">${esc(l.title)}</span>
        <span class="row__meta">الوحدة ${ar(l.unit)} · الدرس ${ar(l.n)}${locked ? ' · مقفل' : ''}</span>
      </span>
      <span class="row__page">ص ${esc(pr(l.pages))}</span>
      <span class="row__chev">${locked ? icon('lock', 16) : icon('chevronLeft', 18)}</span>`;
    return locked
      ? `<div class="row row--locked">${inner}</div>`
      : `<a class="row" href="#/lesson/${l.unit}/${l.n}">${inner}</a>`;
  }).join('');
}

export function planScreen() {
  const now = currentWeek();

  const cards = PLAN.map(w => {
    const isNow = w.n === now;
    const badge = isNow ? `<span class="chip chip--green chip--sm">الأسبوع الحالي</span>` : '';
    const isLessons = w.kind === 'lessons';
    const p = weekPercent(w);
    const meta = isLessons
      ? `${ar(w.lessons.filter(l => store.isLessonDone(l.unit, l.n)).length)} من ${ar(w.lessons.length)} دروس · ${pct(p)}`
      : '';

    return `<div class="card" style="margin-top:10px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
        <div class="card__title" style="margin:0">${weekTitle(w)}</div>
        ${badge || (meta ? `<span class="sub">${meta}</span>` : '')}
      </div>
      ${weekSub(w)}
      ${w.midterm ? `<span class="chip chip--green chip--sm" style="margin-top:8px;display:inline-block">اختبار منتصف الفصل</span>` : ''}
      ${isLessons ? bar(p) : `<p class="note" style="margin-top:8px">${weekNote(w)}</p>`}
      ${w.midterm ? `<p class="note" style="margin-top:8px">اختبار منتصف الفصل يُعقد هذا الأسبوع، والدروس مستمرة عادي.</p>` : ''}
      ${isLessons ? `<div class="rows" style="margin-top:10px">${lessonRows(w)}</div>` : ''}
    </div>`;
  }).join('');

  return {
    tab: null,
    title: 'الخطة الأسبوعية',
    appbar: {
      title: 'الخطة الأسبوعية',
      sub: `${ar(TERM_WEEKS)} أسبوعًا · ${ar(UNITS.length)} وحدات · ${ar(36)} درسًا`,
      back: '#/',
      actions: [{ action: 'toggle-theme', icon: store.theme() === 'dark' ? 'sun' : 'moon', label: 'الوضع الليلي' }]
    },
    body: `
      <p class="note" style="margin-top:6px">توزيع الترم على ١٤ أسبوعًا: الأسبوع الأول القياس القبلي، ثم ١٢ أسبوع تدريس (٣ دروس في الأسبوع) في الأسابيع ٢–١٣، والأسبوع السابع فيه اختبار منتصف الفصل والدروس مستمرة، والأسبوع الأخير القياس البعدي.</p>
      ${cards}
    `
  };
}
