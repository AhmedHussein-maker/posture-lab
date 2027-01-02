/** بنك الأنشطة: القائمة بالفلاتر + بطاقة النشاط كاملة. */
import { ar, esc, icon, pr } from '../ui.js';
import { mediaSlot, mountMedia } from '../media.js';
/** يحوّل بيانات صورة البطاقة إلى وصف الوسائط المعروض. */
function mediaFor(a) {
  const vid = activityVideo(a);
  if (vid) {
    // غلاف البطاقة: صورتها المعتمدة لو موجودة، وإلا فريم الكليب.
    const own = a.image || {};
    const ownBase = own.file ? String(own.file).split('/').pop() : '';
    const ownCover = ownBase && CARD_IMAGE_FILES.has(ownBase) ? './' + own.file : null;
    // اتجاه الإطار يتبع الغلاف المعروض: صورة أفقية = إطار عريض، صورة رأسية = إطار رأسي.
    const ownLandscape = ownCover && own.w && own.h ? Number(own.w) > Number(own.h) : null;
    return {
      cover: ownCover || (vid.cover ? './' + vid.cover : null),
      video: './' + vid.file,
      portrait: ownLandscape === null ? !(vid.w && vid.h && vid.w > vid.h) : !ownLandscape,
      landscape: ownLandscape === null ? Boolean(vid.w && vid.h && vid.w > vid.h) : ownLandscape,
      title: `${a.title} — فيديو الحركة`,
      page: '',
      badge: 'فيديو',
      note: 'فيديو قصير يوضح الحركة. يعمل أوفلاين بعد أول مشاهدة.'
    };
  }
  // الصور: بلا شارة وبلا ملاحظة داخلية. تصنيف الصورة (مؤقتة/ضعيفة/مكررة) شغل داخلي
  // مش حاجة الطالبة تشوفها.
  const img = a.image || {};
  const base = img.file ? img.file.split('/').pop() : '';
  const hasFile = Boolean(base) && CARD_IMAGE_FILES.has(base);
  if (!hasFile) return null;
  return { cover: './' + img.file, video: null, title: a.title, page: '', badge: null, note: '' };
}

import { store } from '../store.js';
import { ACTIVITIES, FAMILIES, AGE_BANDS, STATUS_LABEL, getActivity, familyLabel, countByStatus, CARD_IMAGE_FILES, activityVideo } from '../data/activities.js';

const bankState = { q: '', family: 'all', age: 'all' };

function matches(a) {
  if (bankState.family !== 'all' && a.family !== bankState.family) return false;
  if (bankState.age !== 'all') {
    const band = AGE_BANDS.find(b => b.key === bankState.age);
    if (!(a.ageMin <= band.max && a.ageMax >= band.min)) return false;
  }
  if (bankState.q) {
    const hay = `${a.title} ${a.tools} ${a.goal} ${a.steps ? a.steps.join(' ') : ''}`.toLowerCase();
    if (!hay.includes(bankState.q.toLowerCase())) return false;
  }
  return true;
}

function cardHTML(a) {
  const saved = store.isBookmarked(a.id);
  return `<div class="act" data-id="${a.id}" style="margin-bottom:10px">
    <div class="act__top">
      <a href="#/activity/${a.id}" style="flex:1;min-width:0">
        <span class="act__title" data-ar-content dir="rtl">${esc(a.title)}</span>
        <span class="act__meta" style="display:flex">
          <span class="chip chip--sm chip--green" data-ar-content dir="rtl">${esc(a.goal)}</span>
          <span class="chip chip--sm">${pr(ar(a.ageMin) + "–" + ar(a.ageMax))} سنوات</span>
          ${a.time && a.time !== '—' ? `<span class="chip chip--sm" data-ar-content dir="rtl">${esc(pr(a.time))}${a.estimated ? '*' : ''}</span>` : ''}
        </span>
        <span class="act__desc" style="display:block" data-ar-content dir="rtl">${esc(a.tools)}${a.status !== 'complete' ? ` · <span class="badge ${STATUS_LABEL[a.status].cls}">${esc(STATUS_LABEL[a.status].text)}</span>` : ''}</span>
      </a>
      <button class="act__save ${saved ? 'is-on' : ''}" data-save="${a.id}" aria-label="حفظ البطاقة">
        ${icon(saved ? 'bookmarkFill' : 'bookmark', 19)}
      </button>
    </div>
  </div>`;
}

export function activitiesScreen() {
  const counts = countByStatus();
  const familyChips = [{ key: 'all', label: 'الكل' }, ...FAMILIES]
    .map(f => `<button class="chip chip--btn ${bankState.family === f.key ? 'is-active' : ''}" data-family="${f.key}">${esc(f.label)}</button>`).join('');
  const ageChips = [{ key: 'all', label: 'كل الأعمار' }, ...AGE_BANDS]
    .map(b => `<button class="chip chip--btn ${bankState.age === b.key ? 'is-active' : ''}" data-age="${b.key}">${esc(pr(b.label))}</button>`).join('');

  return {
    tab: 'activities',
    title: 'بنك الأنشطة',
    appbar: {
      title: 'بنك الأنشطة',
      sub: `${ar(ACTIVITIES.length)} بطاقة من الفصل الخامس وملحق الأنشطة`,
      back: '#/',
      actions: [{ text: `${ar(FAMILIES.length)} عائلات حركية`, cls: 'chip chip--green chip--sm' }]
    },
    body: `
      <div class="search">
        ${icon('search', 18, 'search__icon')}
        <input type="search" id="actSearch" placeholder="ابحث باسم النشاط أو الأداة" value="${esc(bankState.q)}" aria-label="بحث">
      </div>

      <div class="filter-row">
        <span class="filter-row__label">الهدف</span>
        <div class="chips" id="famChips">${familyChips}</div>
      </div>
      <div class="filter-row">
        <span class="filter-row__label">العمر</span>
        <div class="chips" id="ageChips">${ageChips}</div>
      </div>

      <div id="actList" style="margin-top:16px"></div>

      <p class="note" data-ar-content dir="rtl">* الزمن مقدَّر من قاعدة الفصل (ص ٨٠: النشاط من ١٠ إلى ٢٠ دقيقة مقسمة بفترات راحة) أو من ملحق (ح)، لا من جدول البطاقة.${counts.pending ? ' والبطاقات المعلّمة «قيد الاستكمال» لا تُعرض خطواتها قبل اعتماد الدكتور.' : ''}</p>
      <p class="note">${[counts.complete ? `${ar(counts.complete)} بطاقة كاملة` : '', counts.book ? `${ar(counts.book)} خطواتها من الكتاب` : '', counts.pending ? `${ar(counts.pending)} قيد الاستكمال` : ''].filter(Boolean).join(' · ')}</p>
    `,
    mount(root) {
      const list = root.querySelector('#actList');
      const render = () => {
        const items = ACTIVITIES.filter(matches);
        list.innerHTML = items.length
          ? items.map(cardHTML).join('')
          : `<div class="empty">مفيش بطاقة بالفلتر ده. جرّب هدفًا آخر أو امسح البحث.</div>`;
      };
      render();

      root.querySelector('#actSearch').addEventListener('input', e => {
        bankState.q = e.target.value.trim();
        render();
      });
      root.querySelector('#famChips').addEventListener('click', e => {
        const b = e.target.closest('[data-family]');
        if (!b) return;
        bankState.family = b.dataset.family;
        root.querySelectorAll('#famChips .chip').forEach(c => c.classList.toggle('is-active', c.dataset.family === bankState.family));
        render();
      });
      root.querySelector('#ageChips').addEventListener('click', e => {
        const b = e.target.closest('[data-age]');
        if (!b) return;
        bankState.age = b.dataset.age;
        root.querySelectorAll('#ageChips .chip').forEach(c => c.classList.toggle('is-active', c.dataset.age === bankState.age));
        render();
      });
      list.addEventListener('click', async e => {
        const save = e.target.closest('[data-save]');
        if (save) {
          e.preventDefault();
          await store.toggleBookmark(Number(save.dataset.save));
          const on = store.isBookmarked(Number(save.dataset.save));
          save.classList.toggle('is-on', on);
          save.innerHTML = icon(on ? 'bookmarkFill' : 'bookmark', 19);
          const { toast } = await import('../ui.js');
          toast(on ? 'تم حفظ البطاقة' : 'أُزيلت من المحفوظات');
        }
      });
    }
  };
}

export function activityScreen(id) {
  const a = getActivity(id);
  if (!a) return null;
  const saved = store.isBookmarked(a.id);
  const st = STATUS_LABEL[a.status];

  const steps = a.steps && a.steps.length
    ? `<div class="block">
        <div class="block__k">الخطوات</div>
        <ol style="display:flex;flex-direction:column;gap:8px;padding-inline-start:18px;list-style:arabic-indic">
          ${a.steps.map(s => `<li style="font-size:0.875rem;line-height:1.85" data-ar-content dir="rtl">${esc(s)}</li>`).join('')}
        </ol>
      </div>`
    : `<div class="block block--locked">
        <div class="block__k">الخطوات</div>
        <p class="block__v">قيد الاستكمال. الكتاب يعطي لهذه البطاقة الهدف والعمر والأدوات وملاحظة الأمان (ص ${esc(pr(a.pages))})، والخطوات تُستكمل وتُعرض على الدكتور قبل إدخالها التطبيق.</p>
      </div>`;

  const evaluate = a.evaluate
    ? `<div class="block"><div class="block__k">التقويم</div><p class="block__v" data-ar-content dir="rtl">${esc(a.evaluate)}</p></div>`
    : `<div class="block block--locked"><div class="block__k">التقويم</div><p class="block__v">قيد الاستكمال.</p></div>`;

  const safety = a.safety
    ? `<div class="block"><div class="block__k">الأمان</div><p class="block__v" data-ar-content dir="rtl">${esc(a.safety)}</p></div>`
    : `<div class="block block--locked"><div class="block__k">الأمان</div><p class="block__v">لا ملاحظة أمان خاصة في الكتاب لهذه البطاقة.</p></div>`;

  return {
    tab: 'activities',
    title: a.title,
    appbar: {
      title: a.title,
      sub: `ص ${pr(a.pages)} · ${a.source}`,
      titleAr: true, subAr: true,
      back: '#/activities',
      actions: [{ action: 'toggle-save', icon: saved ? 'bookmarkFill' : 'bookmark', label: 'حفظ', on: saved }]
    },
    body: `
      <div class="card" style="margin-top:6px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">
          <span class="chip chip--green">${esc(familyLabel(a.family))}</span>
          <span class="badge ${st.cls}">${esc(st.text)}</span>
        </div>
        <div class="card__title" style="margin:0;font-size:1.25rem" data-ar-content dir="rtl">${esc(a.goal)}</div>
        <div class="act-detail__grid">
          <div class="field"><div class="field__k">العمر الأنسب</div><div class="field__v">${pr(ar(a.ageMin) + "–" + ar(a.ageMax))} سنوات</div></div>
          <div class="field"><div class="field__k">الزمن${a.estimated ? '*' : ''}</div><div class="field__v"${a.time && a.time !== '—' ? ' data-ar-content dir="rtl"' : ''}>${a.time && a.time !== '—' ? esc(pr(a.time)) : 'غير محدد'}</div></div>
          <div class="field" style="grid-column:1 / -1"><div class="field__k">الأدوات</div><div class="field__v" data-ar-content dir="rtl">${esc(a.tools)}</div></div>
        </div>
      </div>

      ${mediaFor(a) ? mediaSlot({ media: mediaFor(a), label: 'حركة النشاط' }) : ''}
      ${steps}
      ${safety}
      ${evaluate}
      <div class="block"><div class="block__k">التدرج</div>${a.progression
        ? `<p class="block__v" data-ar-content dir="rtl">${esc(a.progression)}</p>`
        : `<p class="block__v">لا تدرج خاص بالكتاب لهذه البطاقة — المداخل الأربعة: الأداة · المسافة · الزمن · القاعدة.</p>`}</div>

      <div class="callout">
        <div class="callout__label">عدّل النشاط بأربعة مداخل</div>
        <p data-ar-content dir="rtl">الأداة · المسافة · الزمن · القاعدة — المداخل الأربعة من الوحدة السادسة (ص ٩٦). عدّل واحدًا منها ليشمل النشاط طفلًا مختلف القدرة دون استبعاده.</p>
      </div>

      <button class="btn btn--block ${saved ? 'btn--ghost' : ''}" data-action="save" style="margin-top:16px">
        ${saved ? 'محفوظة في بطاقاتك — إزالة' : 'احفظي البطاقة'}
      </button>

      <p class="note" data-ar-content dir="rtl">المصدر: ${esc(a.source)} · ص ${esc(pr(a.pages))}.${a.estimated ? ' * الزمن مقدَّر من قاعدة الفصل ص ٨٠.' : ''}</p>
    `,
    mount(root) {
      mountMedia(root);
      const btn = root.querySelector('[data-action="save"]');
      btn.addEventListener('click', async () => {
        await store.toggleBookmark(a.id);
        const on = store.isBookmarked(a.id);
        btn.textContent = on ? 'محفوظة في بطاقاتك — إزالة' : 'احفظي البطاقة';
        btn.classList.toggle('btn--ghost', on);
        const { toast } = await import('../ui.js');
        toast(on ? 'تم حفظ البطاقة' : 'أُزيلت من المحفوظات');
      });
    }
  };
}
