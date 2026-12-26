/** شاشة تقدمي: نسبة المقرر، تقدم الوحدات، آخر نتيجة، المحفوظات، الخصوصية. */
import { ar, pct, esc, icon, ring, bar, confirmDialog, toast, timeAgo, unitsWord, questionsWord, cardsWord } from '../ui.js';
import { store, overallPercent, completedCount, totalLessons, unitPercent, unitDone, unitsInProgress } from '../store.js';
import { UNITS, getUnit } from '../data/curriculum.js';
import { ACTIVITIES } from '../data/activities.js';

/** سطر الموافقة: يُبنى بلغة الواجهة نفسها (النص فقط، بلا تغيير تصميم). */
function consentLine() {
  const when = timeAgo(store.consentDate());
  return store.lang() === 'en'
    ? `Consent recorded ${when} · Notice version 1.0`
    : `الموافقة مسجّلة بتاريخ ${when} · نسخة الإشعار ${ar('1.0')}`;
}

export function progressScreen() {
  const s = store.get();
  const best = store.bestQuiz();
  const last = store.lastQuiz();
  const saved = s.bookmarks.length;
  const { unitId, lesson } = store.lastLesson();
  const unit = getUnit(unitId);

  const unitRows = UNITS.map(u => {
    const p = unitPercent(u.id);
    return `<div class="unit-progress">
      <span class="unit-progress__name" data-ar-content dir="rtl">${ar(u.id)} · ${esc(u.title)}</span>
      <span class="unit-progress__bar"><i style="width:${p}%"></i></span>
      <span class="unit-progress__pct">${pct(p)}</span>
    </div>`;
  }).join('');

  return {
    tab: 'progress',
    title: 'تقدمي',
    appbar: {
      title: 'تقدمي',
      sub: 'شعبة رياض الأطفال · الترم الثاني',
      back: '#/',
      actions: [{ action: 'toggle-theme', icon: store.theme() === 'dark' ? 'moon' : 'sun', label: 'الوضع الليلي' }]
    },
    body: `
      <div class="card" style="margin-top:6px">
        <div class="ring-card">
          <div style="flex:1">
            <div style="font-family:var(--font-display);font-weight:700;font-size:1rem">${ar(completedCount())} من ${ar(totalLessons())} درسًا</div>
            <p class="sub" style="margin-top:6px;line-height:1.7">
              أكملت ${cardsWord(saved)} نشاط${best ? `، وأفضل نتيجة في الاختبارات ${pct(best.pct)}` : ''}.
            </p>
            <span class="chip chip--green chip--sm" style="margin-top:10px">${unitsWord(unitsInProgress())} قيد العمل</span>
          </div>
          ${ring(overallPercent())}
        </div>
      </div>

      <div class="card">
        <div class="card__title">تقدّم الوحدات</div>
        ${unitRows}
      </div>

      <div class="mini-stats">
        <div class="mini">
          <div class="mini__k">آخر اختبار</div>
          <div class="mini__v">${last ? pct(Math.round((last.score / last.total) * 100)) : '—'}</div>
          <div class="mini__s">${last ? `الوحدة ${ar(last.unit)} · ${questionsWord(last.total)} · ${esc(timeAgo(last.at))}` : 'لم تحلي أسئلة بعد'}</div>
        </div>
        <div class="mini">
          <div class="mini__k">أنشطة محفوظة</div>
          <div class="mini__v">${ar(saved)} من ${ar(ACTIVITIES.length)}</div>
          <div class="mini__s">جاهزة للخطة الميدانية</div>
        </div>
      </div>

      <div class="card" style="display:flex;align-items:center;gap:12px">
        <div style="flex:1">
          <div class="mini__k">الخطوة التالية</div>
          <div style="font-size:0.875rem;font-weight:600;margin-top:4px">أكملي الدرس ${ar(lesson.n)} في الوحدة ${ar(unit.id)}</div>
        </div>
        <a class="btn btn--ghost btn--sm" href="#/lesson/${unit.id}/${lesson.n}">متابعة</a>
      </div>

      <div class="callout">
        <div class="callout__label">بياناتك</div>
        <p>تُحفظ بيانات تقدمك لمتابعة المقرر وتحسين التطبيق فقط، ولا تُستخدم في تقييم درجتك. ولك حق طلب حذفها في أي وقت، والبيانات الآن على جهازك وحده.</p>
      </div>

      <div class="btn-row">
        <button class="btn btn--ghost" data-action="export">${icon('download', 17)} صدّري بياناتك</button>
        <button class="btn btn--ghost" data-action="delete">${icon('trash', 17)} حذف بياناتي</button>
      </div>
      <p class="note note--center">${esc(consentLine())}</p>
    
      <div class="btn-row" style="margin-top:14px">
        <a class="btn btn--ghost btn--block" href="#/settings">${icon('gear', 16)} الإعدادات</a>
      </div>
`,
    mount(root) {
      root.querySelector('[data-action="export"]').addEventListener('click', async () => {
        const data = JSON.stringify(store.get(), null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'posture-lab-my-data.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        toast('تم تصدير نسخة من بياناتك');
      });

      root.querySelector('[data-action="delete"]').addEventListener('click', () => {
        confirmDialog({
          title: 'حذف كل بياناتي',
          text: 'هيتمسح كل حاجة: الدروس المكتملة، نتائج الأسئلة، البطاقات المحفوظة، والموافقة نفسها. الخطوة دي مش قابلة للتراجع.',
          confirmLabel: 'احذف نهائيًا',
          danger: true,
          onConfirm: async () => {
            await store.resetAll();
            location.hash = '#/consent';
            location.reload();
          }
        });
      });
    }
  };
}
