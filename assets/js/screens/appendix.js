/** نماذج لتشوهات القوام: أشكال الكتاب التي تعرض تشوهًا قواميًّا، بصورها وكابشناتها. */
import { ar, esc } from '../ui.js';
import { APPENDIX } from '../data/appendix.js';

function fig(it) {
  const src = './media/book/' + it.file;
  return `<figure class="apx">
    <img class="apx__img" src="${src}" alt="${esc(it.caption)}" loading="lazy" decoding="async">
    <figcaption class="apx__cap">
      <span class="apx__t" data-ar-content dir="rtl">${esc(it.caption)}</span>
      ${it.page ? `<span class="apx__p">ص ${ar(it.page)}</span>` : ''}
    </figcaption>
    ${it.text ? `<div class="apx__body">
      <p class="apx__text" data-ar-content dir="rtl">${esc(it.text)}</p>
      ${it.textPage ? `<span class="apx__src">نص الكتاب — ص ${ar(it.textPage)}</span>` : ''}
    </div>` : ''}
  </figure>`;
}

export function appendixScreen() {
  const front = APPENDIX.filter(i => i.group === 'front').map(fig).join('');
  const apx = APPENDIX.filter(i => i.group === 'appendix').map(fig).join('');
  return {
    tab: 'home',
    title: 'نماذج لتشوهات القوام',
    appbar: { title: 'نماذج لتشوهات القوام', sub: 'أشكال الكتاب بصورها وكابشناتها', back: '#/' },
    body: `
      <div class="section-head"><h2>من المقدمة</h2></div>
      <div class="apx-list">${front}</div>
      <div class="section-head"><h2>ملحق (ط) — نماذج التشوهات القوامية</h2></div>
      <p class="note">الأشكال بترتيبها في الكتاب، ورقم الصفحة من نسخة الدكتور النهائية (١٤٠ صفحة).</p>
      <div class="apx-list">${apx}</div>
      <p class="note note--center">الصور من الكتاب وتُحفظ على جهازك بعد أول فتح، وتشتغل بلا إنترنت.</p>
    `
  };
}
