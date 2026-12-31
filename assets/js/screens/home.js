/** الشاشة الرئيسية — «أكمل من حيث توقفت» + أدوات المقرر. */
import { ar, pct, esc, icon, bar, pr, toast } from '../ui.js';
import { store, overallPercent, completedCount, totalLessons } from '../store.js';
import { META, UNITS, getUnit, BOOK_QUOTES, readingMinutes } from '../data/curriculum.js';
import { ACTIVITIES } from '../data/activities.js';

const ACCENT_DOTS = [
  { key: 'blue', label: 'أزرق' },
  { key: 'green', label: 'أخضر' },
  { key: 'red', label: 'أحمر' }
];
/** صف الألوان: تلات دواير بلون التطبيق، تحت أزرار الشريط العلوي، بنفس مقاسها. */
function colorRow() {
  const cur = store.accent();
  return `<div class="color-row" role="group" aria-label="لون التطبيق">
    ${ACCENT_DOTS.map(d => `<button type="button" class="color-row__dot sw--${d.key} ${cur === d.key ? 'is-on' : ''}"
      data-rail-accent="${d.key}" aria-label="${d.label}" aria-pressed="${cur === d.key ? 'true' : 'false'}"
      title="${d.label}">${icon('check', 18)}</button>`).join('')}
  </div>`;
}

/** حالة التثبيت: هل التطبيق مفتوح كتطبيق مثبَّت؟ وهل المتصفح بيسمح بزرار تثبيت؟ */
function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
}
function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}
/** بطاقة «ثبّت التطبيق»: تظهر في الرئيسية بس لما التطبيق مش مثبَّت. */
function installCard() {
  if (isStandalone()) return '';
  return `<div class="card install" id="installCard">
    <div class="install__top">${icon('download', 20)}<span class="install__t">تثبيت التطبيق على الشاشة الرئيسية</span></div>
    <p class="install__p">يفتح زي أي تطبيق على الموبايل، ويشتغل بلا إنترنت بعد أول فتح.</p>
    <button class="btn btn--ghost btn--block" data-action="install">${icon('download', 17)} إضافة إلى الشاشة الرئيسية</button>
  </div>`;
}

export function homeScreen() {
  const s = store.get();
  const { unitId, lesson } = store.lastLesson();
  const unit = getUnit(unitId);
  const done = unit.lessons.filter(l => store.isLessonDone(unit.id, l.n)).length;
  const unitPct = Math.round((done / unit.lessons.length) * 100);
  const saved = s.bookmarks.length;
  const quote = BOOK_QUOTES[0];
  // «بدأت فعلًا»: فيه درس مكتمل أو أسئلة محلولة. من غير كده أول شاشة تقول «ابدأ» مش «أكمل».
  const started = Object.keys(s.lessons || {}).length > 0 || Object.keys(s.quizzes || {}).length > 0;
  const hasProgress = started || saved > 0;

  return {
    tab: 'home',
    title: 'الرئيسية',
    appbar: {
      logo: 'ق',
      title: META.name,
      sub: META.tagline,
      actions: [{ action: 'toggle-theme', icon: store.theme() === 'dark' ? 'sun' : 'moon', label: 'الوضع الليلي' }]
    },
    body: `
      ${colorRow()}
      <h1 class="h1">أهلًا بك</h1>
      <p class="sub">${esc(META.term)} · ${esc(META.section)}</p>

      <a class="hero" href="#/lesson/${unit.id}/${lesson.n}" data-nav>
        <div class="hero__eyebrow">${started ? 'أكمل من حيث توقفت' : 'ابدأ من الدرس الأول'}</div>
        <div class="hero__title" data-ar-content dir="rtl">الوحدة ${ar(unit.id)} · ${esc(lesson.title)}</div>
        <div class="hero__meta">ص ${esc(pr(lesson.pages))} · ${ar(readingMinutes(lesson.pages))} دقائق قراءة</div>
        ${unitPct > 0 ? bar(unitPct, 'bar--onhero') : ''}
        <div class="hero__foot">
          <span class="hero__count">${started ? `${ar(done)} من ${ar(unit.lessons.length)} دروس` : `${ar(unit.lessons.length)} دروس في الوحدة`}</span>
          <span class="btn btn--light btn--sm">${started ? 'متابعة القراءة' : 'ابدأ القراءة'}</span>
        </div>
      </a>

      ${hasProgress ? `<div class="stats">
        <div class="stat"><div class="stat__num">${pct(overallPercent())}</div><div class="stat__label">من المقرر</div></div>
        <div class="stat"><div class="stat__num">${ar(completedCount())}</div><div class="stat__label">درسًا مكتملًا</div></div>
        <div class="stat"><div class="stat__num">${ar(saved)}</div><div class="stat__label">بطاقة محفوظة</div></div>
      </div>` : ''}

      <div class="grid2">
        <a class="tool" href="#/units">
          <span class="tool__icon">${icon('book', 19)}</span>
          <span class="tool__title">الوحدات</span>
          <span class="tool__sub">${ar(UNITS.length)} وحدات · ${ar(totalLessons())} درسًا</span>
        </a>
        <a class="tool" href="#/activities">
          <span class="tool__icon">${icon('activities', 19)}</span>
          <span class="tool__title">بنك الأنشطة</span>
          <span class="tool__sub">${ar(ACTIVITIES.length)} بطاقة قابلة للفلترة</span>
        </a>
        <a class="tool" href="#/quiz">
          <span class="tool__icon">${icon('quiz', 19)}</span>
          <span class="tool__title">بنك الأسئلة</span>
          <span class="tool__sub">تدريب وتصحيح فوري</span>
        </a>
        <a class="tool" href="#/toolkit">
          <span class="tool__icon">${icon('tool', 19)}</span>
          <span class="tool__title">حقيبة الأدوات</span>
          <span class="tool__sub">نماذج الملاحظة والتحويل</span>
        </a>
        <a class="tool" href="#/appendix">
          <span class="tool__icon">${icon('book', 19)}</span>
          <span class="tool__title">نماذج لتشوهات القوام</span>
          <span class="tool__sub">${ar(12)} شكلًا من الكتاب بصورها وكابشناتها</span>
        </a>
        <a class="tool" href="#/measure">
          <span class="tool__icon">${icon('quiz', 19)}</span>
          <span class="tool__title">أداة القياس (قبلي/بعدي)</span>
          <span class="tool__sub">بكود الطالبة · نموذجان (أ) و(ب) · مقياس الدافعية</span>
        </a>
        <a class="tool" href="#/plan" style="grid-column:1 / -1">
          <span class="tool__icon">${icon('clock', 19)}</span>
          <span class="tool__title">الخطة الأسبوعية</span>
          <span class="tool__sub">${ar(14)} أسبوعًا · توزيع المقرر</span>
        </a>
      </div>

      ${installCard()}

      <div class="quote">
        <div class="quote__src">${esc(quote.page)}</div>
        <p class="quote__text" data-ar-content dir="rtl">${esc(quote.text)}</p>
      </div>

      <p class="note note--center">المصدر: ${esc(META.source)}</p>

    `,
    mount(root) {
      const installBtn = root.querySelector('[data-action="install"]');
      if (installBtn) {
        installBtn.addEventListener('click', async () => {
          const ev = window.__deferredInstall;
          if (ev && typeof ev.prompt === 'function') {
            ev.prompt();
            try { await ev.userChoice; } catch (e) {}
            window.__deferredInstall = null;
            const card = document.getElementById('installCard');
            if (card) card.remove();
            return;
          }
          toast(isIOS()
            ? 'على الآيفون: زرار المشاركة في سفاري ← «إضافة إلى الشاشة الرئيسية»'
            : 'من قائمة المتصفح (⋮) ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»');
        });
      }
      root.querySelectorAll('[data-rail-accent]').forEach(btn => {
        btn.addEventListener('click', async () => {
          await store.setAccent(btn.dataset.railAccent);
          if (window.applyThemeNow) window.applyThemeNow();
          root.querySelectorAll('[data-rail-accent]').forEach(b => {
            const on = b === btn;
            b.classList.toggle('is-on', on);
            b.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
        });
      });
    },
    cleanup() {}
  };
}
