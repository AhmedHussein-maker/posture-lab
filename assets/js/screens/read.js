/** قراءة ما بعد الوحدات: المقدمة، الملاحق، المكتبة المرجعية، المراجع. */
import { esc } from '../ui.js';
import { READ, READ_META } from '../data/backmatter.js';
import { renderBlocks } from './learn.js';

/** يحوّل صفوف البيانات المضغوطة إلى بلوكات معروضة (نفس صيغة الدروس). */
function toBlocks(list) {
  return (list || []).map(b => {
    if (b[0] === 'h') return { type: 'h', text: b[1] };
    if (b[0] === 't') return { type: 'table', caption: b[1], page: b[2], head: b[3], rows: b[4] };
    return { type: 'p', text: b[1] };
  });
}

export function readScreen(key) {
  const blocks = READ[key];
  const meta = READ_META[key];
  if (!blocks || !meta) return null;
  return {
    tab: 'home',
    title: meta.title,
    appbar: { title: meta.title, sub: `${meta.kind} · ص ${meta.page}`, titleAr: true, subAr: true, back: '#/toolkit' },
    body: `
      <div class="ar-content" data-ar-content dir="rtl">${renderBlocks(toBlocks(blocks))}</div>
      <div class="block" style="margin-top:18px">
        <div class="block__k">المصدر</div>
        <p class="block__v">كتاب «تربية القوام لطفل الروضة» — ص ${esc(meta.page)}. النص والجداول منقولة كما هي.</p>
      </div>
      <div class="btn-row"><a class="btn btn--ghost btn--block" href="#/toolkit">رجوع لحقيبة الأدوات</a></div>
    `
  };
}
