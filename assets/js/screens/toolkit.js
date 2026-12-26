/** حقيبة الأدوات: ملاحق الكتاب كأدوات عمل، وقائمة ما هو خارج التطبيق. */
import { ar, esc, icon, pr } from '../ui.js';
import { TOOLKIT, OUTSIDE_UNITS, META } from '../data/curriculum.js';

export function toolkitScreen() {
  const rows = TOOLKIT.map(t => `<a class="row" href="#/read/${t.read}">
      <span class="row__num" style="background:var(--green-tint);color:var(--green)" data-ar-content dir="rtl">${esc(t.code)}</span>
      <span class="row__body">
        <span class="row__title" data-ar-content dir="rtl">${esc(t.title)}</span>
        <span class="row__meta" data-ar-content dir="rtl">${esc(t.note)}</span>
      </span>
      <span class="row__chev">${icon('chevronLeft', 18)}</span>
    </a>`).join('');

  const toolRow = `<a class="row" href="#/balance">
      <span class="row__num" style="background:var(--green-tint);color:var(--green)">${icon('tool', 15)}</span>
      <span class="row__body">
        <span class="row__title" style="display:block">خط الاتزان — النقاط الخمس</span>
        <span class="row__meta" style="display:block">فيديو الشرح والنقاط الخمس</span>
      </span>
      <span class="row__chev">${icon('chevronLeft', 18)}</span>
    </a>`;

  const outsideLinks = { 'المقدمة وأهداف التعلم المجمّعة': '#/read/intro', 'حقيبة الأدوات': '#/toolkit', 'مكتبة مرجعية': '#/read/library', 'المراجع': '#/read/refs' };
  const outside = OUTSIDE_UNITS.map(o => `<a class="row" href="${outsideLinks[o.title] || '#/toolkit'}">
      <span class="row__num">${icon('doc', 15)}</span>
      <span class="row__body">
        <span class="row__title" data-ar-content dir="rtl">${esc(o.title)}</span>
        <span class="row__meta" data-ar-content dir="rtl">${esc(pr(o.pages))} · ${esc(o.note)}</span>
      </span>
      <span class="row__chev">${icon('chevronLeft', 18)}</span>
    </a>`).join('');

  return {
    tab: 'home',
    title: 'حقيبة الأدوات',
    appbar: { title: 'حقيبة الأدوات', sub: 'ملاحق الكتاب كأدوات عمل · ص ١٠٢–١١٠', back: '#/' },
    body: `
      <p class="note" style="margin-top:6px">الملاحق ليست وحدات تُدرَّس، بل أدوات عمل داخل التطبيق. نماذج الكتاب نفسها متاحة كاملة كما وردت (قائمة الملاحظة، سجل المتابعة، نموذج التحويل، نشرة الأهل، خطة النشاط، المصطلحات). الملء داخل التطبيق وحفظ بيانات الأطفال يأتي في مرحلة تالية.</p>
      <div class="rows" style="margin-top:14px">${toolRow}${rows}</div>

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
