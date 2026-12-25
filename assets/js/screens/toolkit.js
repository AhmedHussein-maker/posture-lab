/** حقيبة الأدوات: ملاحق الكتاب كأدوات عمل، وقائمة ما هو خارج التطبيق. */
import { ar, esc, icon, pr } from '../ui.js';
import { TOOLKIT, OUTSIDE_UNITS, META } from '../data/curriculum.js';

export function toolkitScreen() {
  const rows = TOOLKIT.map(t => `<div class="row">
      <span class="row__num" style="background:var(--green-tint);color:var(--green)">${esc(t.code)}</span>
      <span class="row__body">
        <span class="row__title">${esc(t.title)}</span>
        <span class="row__meta">${esc(t.note)}</span>
      </span>
      <span class="badge badge--pending">قيد الإعداد</span>
    </div>`).join('');

  const outside = OUTSIDE_UNITS.map(o => `<div class="row">
      <span class="row__num">${icon('doc', 15)}</span>
      <span class="row__body">
        <span class="row__title">${esc(o.title)}</span>
        <span class="row__meta">${esc(pr(o.pages))} · ${esc(o.note)}</span>
      </span>
    </div>`).join('');

  return {
    tab: 'home',
    title: 'حقيبة الأدوات',
    appbar: { title: 'حقيبة الأدوات', sub: 'ملاحق الكتاب كأدوات عمل · ص ١٠٢–١١٠', back: '#/' },
    body: `
      <p class="note" style="margin-top:6px">الملاحق ليست وحدات تُدرَّس، بل أدوات عمل داخل التطبيق. النماذج التفاعلية (قائمة الملاحظة، سجل المتابعة، نموذج التحويل، نشرة الأهل) تأتي في المرحلة التالية.</p>
      <div class="rows" style="margin-top:14px">${rows}</div>

      <div class="section-head"><h2>خارج الوحدات</h2></div>
      <div class="rows">${outside}</div>

      <div class="callout">
        <div class="callout__label">حد التطبيق</div>
        <p>التطبيق يعرض ويعلم ويسجل، ولا يشخص حالة طفل. المعلمة تلاحظ، وتنظم البيئة، وتنفذ أنشطة، وتتواصل مع الأسرة، وتحوّل الحالة عند الحاجة — ولا تشخص ولا تعالج.</p>
      </div>
      <p class="note note--center">${esc(META.source)}</p>
    `
  };
}
