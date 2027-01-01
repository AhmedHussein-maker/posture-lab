/** شاشات التعلّم: قائمة الوحدات، الوحدة، الدرس. */
import { ar, pct, esc, icon, bar, pr, toast } from '../ui.js';
import { store, unitDone, unitPercent, completedCount } from '../store.js';
import { META, UNITS, OUTSIDE_UNITS, getUnit, getLesson, neighbours, readingMinutes } from '../data/curriculum.js';
import { ACTIVITIES, getActivity, familyLabel, STATUS_LABEL } from '../data/activities.js';
import { mediaSlot, mountMedia } from '../media.js';
import { ttsSupported, whenVoicesReady, speak, stop, voiceName } from '../speak.js';
import { t } from '../i18n.js';
import { LESSON_AUDIO } from '../data/audio.js';
import { BOOK_IMAGES } from '../data/book-images.js';

/* ------------------------------ الوحدات ------------------------------ */
export function unitsScreen() {
  const rows = UNITS.map(u => {
    const done = unitDone(u.id);
    const locked = !store.isUnitUnlocked(u.id);
    const passed = store.unitPassed(u.id);
    const meta = locked
      ? `مقفلة · تُفتح بعد اجتياز اختبار الوحدة ${ar(u.id - 1)}`
      : `${ar(u.lessons.length)} دروس · ${ar(done)} مكتمل · ${pct(unitPercent(u.id))}${passed ? ' · اختبار الوحدة ✓' : ''}`;
    return `<a class="row ${locked ? 'row--locked' : ''}" href="#/unit/${u.id}">
      <span class="row__num ${done === u.lessons.length && !locked ? 'row__num--done' : ''} ${locked ? 'row__num--locked' : ''}">
        ${locked ? icon('lock', 15) : (done === u.lessons.length ? icon('check', 15) : ar(u.id))}
      </span>
      <span class="row__body">
        <span class="row__title" data-ar-content dir="rtl">${esc(u.title)}</span>
        <span class="row__meta">${meta}</span>
        ${locked ? '' : bar(unitPercent(u.id))}
      </span>
      <span class="row__chev">${locked ? icon('lock', 16) : icon('chevronLeft', 18)}</span>
    </a>`;
  }).join('');

  const outside = OUTSIDE_UNITS.map(o => `<div class="row">
      <span class="row__num">${icon('doc', 15)}</span>
      <span class="row__body">
        <span class="row__title" data-ar-content dir="rtl">${esc(o.title)}</span>
        <span class="row__meta" data-ar-content dir="rtl">${esc(o.kind)} · ${esc(pr(o.pages))}</span>
      </span>
    </div>`).join('');

  return {
    tab: 'units',
    title: 'الوحدات',
    appbar: { title: 'الوحدات', sub: `${ar(UNITS.length)} وحدات · ${ar(36)} درسًا · ص ١١–١٠١`, back: '#/' },
    body: `
      <div class="rows" style="margin-top:6px">${rows}</div>
      <div class="section-head"><h2>خارج الوحدات</h2></div>
      <div class="rows">${outside}</div>
      <p class="note">كل وحدة تنتهي باختبار إلزامي، والنجاح فيه (${pct(store.passThreshold())} أو أكثر) شرط لفتح الوحدة التالية. التقسيم مأخوذ من الكتاب نفسه: كل فصل يبدأ بأهداف وينتهي بأسئلة تقويم وخلاصة.</p>
    `
  };
}

/* ------------------------------ شاشة قفل الوحدة ------------------------------ */
function lockedUnitBody(u) {
  const prevId = u.id - 1;
  return `
    <div class="card center" style="margin-top:10px;padding:26px 18px">
      <div class="lock-ico">${icon('lock', 30)}</div>
      <div class="card__title" style="margin-top:12px">الوحدة ${esc(u.ordinal)} مقفلة</div>
      <p class="sub" style="margin-top:8px;line-height:1.85">
        لازم تجتازي اختبار الوحدة ${ar(prevId)} بنسبة ${pct(store.passThreshold())} على الأقل، وبعدها تفتح الوحدة دي أوتوماتيك.
      </p>
      <div class="btn-row" style="margin-top:16px">
        <a class="btn btn--block" href="#/test/${prevId}">اختبار الوحدة ${ar(prevId)}</a>
      </div>
      <div class="btn-row">
        <a class="btn btn--ghost btn--block" href="#/unit/${prevId}">رجوع للوحدة ${ar(prevId)}</a>
      </div>
    </div>
    <p class="note note--center">الترتيب مقصود: كل وحدة مبنية على اللي قبلها، والاختبار يتأكد إن الأساس ثابت قبل ما نكمل.</p>`;
}

/* ------------------------------ الوحدة ------------------------------ */
export function unitScreen(unitId) {
  const u = getUnit(unitId);
  if (!u) return null;
  const gate = store.unitGate(u.id);
  const threshold = store.passThreshold();

  if (gate === 'locked') {
    return {
      tab: 'units',
      title: `الوحدة ${ar(u.id)}`,
      appbar: { title: `الوحدة ${ar(u.id)}`, sub: 'مقفلة', back: '#/units' },
      body: lockedUnitBody(u)
    };
  }

  const last = store.lastLesson();
  const currentN = last.unitId === u.id ? last.lesson.n : (u.lessons.find(l => !store.isLessonDone(u.id, l.n)) || u.lessons[0]).n;
  const done = unitDone(u.id);
  const test = store.unitTest(u.id);

  const rows = u.lessons.map(l => {
    const isDone = store.isLessonDone(u.id, l.n);
    const isCurrent = !isDone && l.n === currentN;
    return `<a class="row ${isCurrent ? 'row--current' : ''}" href="#/lesson/${u.id}/${l.n}">
      <span class="row__num ${isDone ? 'row__num--done' : ''} ${isCurrent ? 'row__num--current' : ''}">
        ${isDone ? icon('check', 15) : (isCurrent ? 'جارٍ' : ar(l.n))}
      </span>
      <span class="row__body">
        <span class="row__title" data-ar-content dir="rtl">${esc(l.title)}</span>
        <span class="row__meta">${ar(readingMinutes(l.pages))} دقائق${l.activities && l.activities.length ? ` · ${ar(l.activities.length)} بطاقة` : ''}</span>
      </span>
      <span class="row__page">ص ${esc(pr(l.pages))}</span>
      <span class="row__chev">${icon('chevronLeft', 18)}</span>
    </a>`;
  }).join('');

  const gateCard = gate === 'passed'
    ? `<div class="gate gate--passed">
        <div class="gate__top"><span class="gate__ico">${icon('check', 18)}</span><span class="gate__t">تم اجتياز اختبار الوحدة</span></div>
        <p class="gate__p">أفضل نتيجة ${pct(test.best.pct)} · ${ar(test.best.score)} من ${ar(test.best.total)}${u.id < UNITS.length ? ' · الوحدة التالية مفتوحة' : ' · دي آخر وحدة في المقرر'}</p>
        <div class="btn-row" style="margin-top:12px">
          ${u.id < UNITS.length ? `<a class="btn btn--block" href="#/unit/${u.id + 1}">الوحدة ${ar(u.id + 1)} ${icon('chevronLeft', 16)}</a>` : `<a class="btn btn--block" href="#/progress">تقدمي</a>`}
        </div>
        <div class="btn-row"><a class="btn btn--ghost btn--block" href="#/test/${u.id}">إعادة الاختبار</a></div>
      </div>`
    : `<div class="gate ${gate === 'ready' ? 'gate--ready' : ''}">
        <div class="gate__top"><span class="gate__ico">${icon(gate === 'ready' ? 'quiz' : 'lock', 18)}</span><span class="gate__t">اختبار نهاية الوحدة</span></div>
        <p class="gate__p">${gate === 'ready'
          ? `اكتملت دروس الوحدة. الاختبار إلزامي، والنجاح ${pct(threshold)} أو أكثر يفتح الوحدة ${u.id < UNITS.length ? 'اللي بعدها' : 'وينهي المقرر'}.`
          : `يتفتح الاختبار بعد إكمال دروس الوحدة كلها (${ar(done)} من ${ar(u.lessons.length)}). النجاح ${pct(threshold)} أو أكثر.`}</p>
        <div class="btn-row" style="margin-top:12px">
          <a class="btn btn--block ${gate === 'ready' ? '' : 'btn--ghost'}" href="${gate === 'ready' ? `#/test/${u.id}` : `#/quiz/${u.id}`}">${gate === 'ready' ? 'ابدأ اختبار الوحدة' : 'معاينة الاختبار (بدون درجة)'}</a>
        </div>
        ${test && test.best ? `<p class="gate__last">آخر محاولة: ${pct(test.lastPct)} — أقل من ${pct(threshold)}. تُراجَع الدروس وتُعاد المحاولة.</p>` : ''}
      </div>`;

  return {
    tab: 'units',
    title: `الوحدة ${ar(u.id)}`,
    appbar: {
      title: `الوحدة ${ar(u.id)}`,
      sub: `ص ${esc(pr(u.pages))} · ${ar(u.lessons.length)} دروس · ${ar(ACTIVITIES.length)} بطاقة نشاط`,
      back: '#/units',
      actions: [{ action: 'unit-menu', icon: 'dots', label: 'خيارات الوحدة' }]
    },
    body: `
      <div class="card" style="margin-top:6px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px">
          <span class="chip chip--green" data-ar-content dir="rtl">الوحدة ${esc(u.ordinal)}</span>
          <span class="sub">${ar(done)} من ${ar(u.lessons.length)} دروس</span>
        </div>
        <div class="card__title" style="margin-top:10px;font-size:1rem" data-ar-content dir="rtl">${esc(u.title)}</div>
        ${bar((done / u.lessons.length) * 100)}
      </div>

      ${gateCard}

      <div class="card">
        <div class="card__title">أهداف الوحدة</div>
        <ul style="display:flex;flex-direction:column;gap:8px">
          ${u.objectives.map(o => `<li style="display:flex;gap:8px;font-size:0.875rem;line-height:1.75">
            <span style="color:var(--green);flex-shrink:0;margin-top:4px">${icon('check', 13)}</span>
            <span data-ar-content dir="rtl">${esc(o)}</span>
          </li>`).join('')}
        </ul>
      </div>

      <div class="section-head"><h2>الدروس</h2><span class="sub">ص ${esc(pr(u.pages))}</span></div>
      <div class="rows">${rows}</div>

      <div class="callout">
        <div class="callout__label">أدوات جاهزة من الكتاب</div>
        <p data-ar-content dir="rtl">${u.bookTools.map(esc).join(' · ')}</p>
        <div class="callout__label" style="margin-top:12px">ما يضيفه التطبيق</div>
        <p>${esc(u.appAdds)}</p>
      </div>
    `,
    mount(root) {
      const btn = root.querySelector('[data-action="unit-menu"]');
      if (btn) btn.addEventListener('click', async () => {
        const { confirmDialog } = await import('../ui.js');
        confirmDialog({
          title: 'تعليم الوحدة كاملة',
          text: `تُعلَّم دروس الوحدة كلها كمكتملة، وتتغير نسبة التقدم. اختبار نهاية الوحدة يفضل إلزاميًا. يمكن إلغاء أي درس من شاشته.`,
          confirmLabel: 'علّم كل الدروس',
          onConfirm: async () => {
            for (const l of u.lessons) await store.setLessonDone(u.id, l.n, true);
            toast('تم تعليم الوحدة كمكتملة');
            location.reload();
          }
        });
      });
    }
  };
}

export function renderBlockList(list) {
  // عنوان الجدول بيجي في نص الكتاب مرتين: مرة سطر في النص ومرة عنوان للجدول.
  // بنشيل السطر اللي قبل الجدول لو نصه هو نفس عنوان الجدول، فيظهر العنوان مرة واحدة.
  const norm = s => String(s || '').replace(/[\s«»"'’‘.:؟!،,()\[\]]/g, '');
  const src = list || [];
  const blocks = src.filter((b, i) => {
    if (b.type !== 'p') return true;
    const nx = src[i + 1];
    if (!nx || nx.type !== 'table' || !nx.caption) return true;
    const a = norm(b.text), c = norm(nx.caption);
    if (!a || !c) return true;
    return !(a === c || (a.length > 12 && (a.includes(c) || c.includes(a))));
  });
  return blocks.map(b => {
    if (b.type === 'h') return `<h3 class="lesson-h">${esc(b.text)}</h3>`;
    if (b.type === 'p') {
      const short = b.text.length <= 48 && !/[.؟!:]$/.test(b.text.trim());
      return short
        ? `<p class="p--short">${esc(b.text)}</p>`
        : `<p class="lesson-p">${esc(b.text)}</p>`;
    }
    if (b.type === 'table') return `${b.caption ? `<div class="table-cap">${esc(b.caption)}${b.page ? ` · <span class="table-page">ص ${esc(b.page)}</span>` : ''}${b.head.length >= 4 ? ' · <span class="table-hint">اسحب الجدول أفقيًا</span>' : ''}</div>` : ''}<div class="table-wrap${b.head.length >= 4 ? ' table-wrap--wide' : ''}">
        <table><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${b.rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' style="font-weight:600"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      </div>`;
    if (b.type === 'callout') return `<div class="callout">
        <div class="callout__label">${esc(pr(b.label))}</div>
        <p>${esc(b.text)}</p>
        <div class="callout__page">${esc(b.page)}</div>
      </div>`;
    return '';
  });
}

/** نفس القائمة مجمّعة كنص HTML. */
export function renderBlocks(list) {
  return renderBlockList(list).join('');
}

/* ------------------------------ الدرس ------------------------------ */
export function lessonScreen(unitId, lessonN) {
  const u = getUnit(unitId);
  const l = getLesson(unitId, lessonN);
  if (!u || !l) return null;

  if (!store.isUnitUnlocked(u.id)) {
    return {
      tab: 'units',
      title: `الوحدة ${ar(u.id)}`,
      appbar: { title: `الوحدة ${ar(u.id)}`, sub: 'مقفلة', back: '#/units' },
      body: lockedUnitBody(u)
    };
  }

  const isDone = store.isLessonDone(u.id, l.n);
  const { prev, next } = neighbours(u.id, l.n);
  const acts = (l.activities || []).map(getActivity).filter(Boolean);
  const isLastInUnit = !next || next.unitId !== u.id;

  const blockList = renderBlockList(l.body || []);

  // صور الكتاب: تُدرج بعد الفقرة التي تليها في الكتاب، بالترتيب.
  const bookImgs = BOOK_IMAGES[`${u.id}-${l.n}`] || [];
  if (bookImgs.length) {
    const figHtml = im => `<figure class="book-fig">
        <img src="./${im.file}" alt="${esc(im.caption || 'صورة من الكتاب')}" loading="lazy" decoding="async" width="${im.w}" height="${im.h}">
        ${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ''}
      </figure>`;
    const bodySrc = l.body || [];
    // نفس منطق renderBlockList في حذف سطر عنوان الجدول المكرر، لتبقى الفهارس متطابقة.
    const nm = x => String(x || '').replace(/[\s«»"'’‘.:؟!،,()\[\]]/g, '');
    const drop = new Set();
    bodySrc.forEach((b, i) => {
      if (b.type !== 'p') return;
      const nx = bodySrc[i + 1];
      if (!nx || nx.type !== 'table' || !nx.caption) return;
      const a = nm(b.text), c = nm(nx.caption);
      if (a && c && (a === c || (a.length > 12 && (a.includes(c) || c.includes(a))))) drop.add(i);
    });
    const placed = new Set();
    const rebuilt = [];
    let j = 0;
    bodySrc.forEach((b, i) => {
      if (drop.has(i)) return;
      if (j < blockList.length) rebuilt.push(blockList[j++]);
      const text = String(b.text || '');
      bookImgs.forEach((im, k) => {
        if (placed.has(k)) return;
        if (im.after && text && text.startsWith(im.after.slice(0, 40))) { rebuilt.push(figHtml(im)); placed.add(k); }
      });
    });
    while (j < blockList.length) rebuilt.push(blockList[j++]);
    bookImgs.forEach((im, k) => { if (!placed.has(k)) rebuilt.push(figHtml(im)); });
    blockList.length = 0; blockList.push(...rebuilt);
  }

  // الوسائط ملاصقة للنص: بعد أول فقرة، لا في آخر الشاشة.
  const firstTextIdx = (l.body || []).findIndex(b => b.type === 'p');
  const insertAt = firstTextIdx >= 0 ? firstTextIdx + 1 : 0;
  const slots = [l.media, l.media2]
    .filter(m => m && (m.cover || m.video))
    .map(m => mediaSlot({ media: m, label: 'حركة الدرس' }));
  const withMedia = slots.length
    ? [...blockList.slice(0, insertAt), ...slots, ...blockList.slice(insertAt)]
    : blockList;
  const bodyHtml = blockList.length ? `<div class="ar-content" data-ar-content dir="rtl">${withMedia.join('')}</div>` : withMedia.join('');

  const importState = blockList.length ? '' : `
    <div class="block block--locked">
      <div class="block__k">نص الدرس</div>
      <p class="block__v">نص هذا الدرس في الكتاب ص ${esc(pr(l.pages))}. يُستورد إلى التطبيق في مرحلة المحتوى كما هو، دون تغيير.</p>
    </div>`;

  const speechText = [
    `${l.title}.`,
    ...(l.body || []).map(b => (b.type === 'p' || b.type === 'h') ? b.text : (b.type === 'callout' ? `${b.label}. ${b.text}` : '')),
    `الوحدة ${u.id}: ${u.title}. صفحة ${l.pages}.`
  ].filter(Boolean).join(' ');

  const lessonKey = `${u.id}-${l.n}`;
  const audioSrc = LESSON_AUDIO[lessonKey] || null;
  const speakCard = `
    <div class="speak" id="speakCard">
      <div class="speak__top">
        <span class="speak__ico">${icon('volume', 18)}</span>
        <div class="speak__txt">
          <div class="speak__t">اسمع الدرس</div>
          <div class="speak__s" id="speakStatus">${audioSrc ? 'تسجيل صوتي للدرس — يعمل بلا إنترنت بعد أول تشغيل' : 'يُقرأ بصوت عربي من جهازك، بلا إنترنت وبلا إرسال النص لأي مكان'}</div>
        </div>
      </div>
      ${audioSrc ? `<audio id="lessonAudio" controls preload="metadata" playsinline src="./${audioSrc}" style="width:100%;margin-top:8px"></audio>` : `
      <div class="speak__actions">
        <button class="btn btn--sm" data-action="speak">${icon('play', 16)} تشغيل</button>
        <button class="btn btn--sm btn--ghost" data-action="speak-stop" disabled>${icon('stop', 16)} إيقاف</button>
      </div>`}
    </div>`;

  const actsBlock = acts.length ? `
    <div class="section-head"><h2>بطاقات مرتبطة</h2><a class="link" href="#/activities">البنك كله</a></div>
    ${acts.map(a => `<a class="act" href="#/activity/${a.id}" style="display:block;margin-bottom:10px">
        <div class="act__top">
          <span class="act__title" data-ar-content dir="rtl">${esc(a.title)}</span>
          <span class="badge ${STATUS_LABEL[a.status].cls}">${esc(STATUS_LABEL[a.status].text)}</span>
        </div>
        <div class="act__meta">
          <span class="chip chip--sm chip--green" data-ar-content dir="rtl">${esc(a.goal)}</span>
          <span class="chip chip--sm">${pr(ar(a.ageMin) + "–" + ar(a.ageMax))} سنوات</span>
          <span class="chip chip--sm" data-ar-content dir="rtl">${esc(pr(a.time))}</span>
        </div>
        <div class="act__desc" data-ar-content dir="rtl">${esc(a.tools)} · ص ${esc(pr(a.pages))}</div>
      </a>`).join('')}` : '';

  const lessonObjs = (l.obj || []).map(i => u.objectives[i]).filter(Boolean);
  const objBlock = lessonObjs.length ? `
    <div class="card" style="margin-top:6px">
      <div class="card__title">أهداف الدرس</div>
      <ul style="display:flex;flex-direction:column;gap:8px">
        ${lessonObjs.map(o => `<li style="display:flex;gap:8px;font-size:0.875rem;line-height:1.75">
          <span style="color:var(--green);flex-shrink:0;margin-top:4px">${icon('check', 13)}</span>
          <span data-ar-content dir="rtl">${esc(o)}</span>
        </li>`).join('')}
      </ul>
    </div>` : '';

  const balanceLink = (u.id === 1 && l.n === 1) ? `
    <div class="btn-row" style="margin-top:18px">
      <a class="btn btn--ghost btn--block" href="#/balance">${icon('tool', 16)} خط الاتزان — فيديو الشرح</a>
    </div>` : '';

  return {
    tab: 'units',
    title: `الدرس ${ar(l.n)} · ${l.title}`,
    appbar: {
      title: `الدرس ${ar(l.n)} · ${l.title}`,
      sub: `الوحدة ${ar(u.id)} · ص ${esc(pr(l.pages))} · ${ar(readingMinutes(l.pages))} دقائق`,
      titleAr: true, subAr: true,
      back: `#/unit/${u.id}`,
      actions: [{ action: 'toggle-done', icon: 'check', label: 'حالة الدرس', on: isDone }]
    },
    body: `
      ${objBlock}
      ${bodyHtml}
      ${importState}
      ${speakCard}
      <div class="block">
        <div class="block__k">من الكتاب</div>
        <p class="block__v" data-ar-content dir="rtl">ص ${esc(pr(l.pages))} · الوحدة ${ar(u.id)} — ${esc(u.title)}</p>
      </div>
      ${actsBlock}
      ${balanceLink}
      <div class="btn-row" style="margin-top:18px">
        <button class="btn btn--block ${isDone ? 'btn--ghost' : ''}" data-action="mark-done">
          ${isDone ? 'تم إكمال الدرس — إلغاء' : 'علّمي الدرس كمكتمل'}
        </button>
      </div>
      <div class="btn-row">
        ${prev ? `<a class="btn btn--ghost" href="#/lesson/${prev.unitId}/${prev.n}">${icon('chevronRight', 16)} السابق</a>` : ''}
        ${next && next.unitId === u.id
          ? `<a class="btn btn--ghost" href="#/lesson/${next.unitId}/${next.n}">التالي ${icon('chevronLeft', 16)}</a>`
          : (isLastInUnit
              ? (store.unitGate(u.id) === 'passed' ? `<a class="btn" href="#/test/${u.id}">اختبار نهاية الوحدة ${icon('chevronLeft', 16)}</a>` : '')
              : (next ? `<a class="btn btn--ghost" href="#/unit/${next.unitId}">الوحدة ${ar(next.unitId)} ${icon('chevronLeft', 16)}</a>` : ''))}
      </div>
      ${isLastInUnit && store.unitGate(u.id) !== 'passed'
        ? `<div class="btn-row"><a class="btn btn--ghost btn--block" href="#/test/${u.id}">${icon('quiz', 16)} اختبار الوحدة ${ar(u.id)} (إلزامي)</a></div>`
        : (isLastInUnit && next ? `<div class="btn-row"><a class="btn btn--ghost btn--block" href="#/unit/${next.unitId}">الوحدة ${ar(next.unitId)} ${icon('chevronLeft', 16)}</a></div>` : '')}
      <p class="note note--center">صفحة ${ar(completedCount())} من ${ar(36)} درسًا مكتملًا في المقرر.</p>
    `,
    mount(root) {
      mountMedia(root);

      /* ---------- القراءة الصوتية ---------- */
      const statusEl = root.querySelector('#speakStatus');
      const playBtn = root.querySelector('[data-action="speak"]');
      const stopBtn = root.querySelector('[data-action="speak-stop"]');
      let speaking = false;

      const setStatus = (msg) => { if (statusEl) statusEl.textContent = store.lang() === 'en' ? t(msg) : msg; };
      const setSpeaking = (on) => {
        speaking = on;
        if (playBtn) playBtn.disabled = on;
        if (stopBtn) stopBtn.disabled = !on;
      };

      const unsupportedMsg = 'القراءة الصوتية غير مدعومة في هذا المتصفح. يلزم متصفح أحدث (Chrome أو Safari).';
      const noVoiceMsg = 'مفيش صوت عربي مثبَّت على الجهاز. من إعدادات الجهاز: اللغة والإدخال ← تحويل النص لكلام ← تثبيت صوت عربي.';

      if (audioSrc) {
        setStatus('تسجيل صوتي للدرس — يعمل بلا إنترنت بعد أول تشغيل');
      } else if (!ttsSupported()) {
        setStatus(unsupportedMsg);
        if (playBtn) playBtn.disabled = true;
      } else {
        whenVoicesReady(voices => {
          if (!voices.length) {
            setStatus(noVoiceMsg);
            if (playBtn) playBtn.disabled = true;
          } else {
            setStatus(`الصوت: ${voiceName()}`);
          }
        });
      }

      if (playBtn) playBtn.addEventListener('click', () => {
        const res = speak(speechText, {
          onEnd: () => { setSpeaking(false); setStatus('اكتمل الدرس. يمكن سماعه في أي وقت.'); },
          onError: () => { setSpeaking(false); setStatus('حصل خطأ في التشغيل — تُعاد المحاولة.'); }
        });
        if (!res.ok) {
          setStatus(res.reason === 'no-voice' ? noVoiceMsg : (res.reason === 'error' ? 'المتصفح رفض تشغيل الصوت — تُعاد المحاولة أو يُفتح التطبيق في كروم.' : unsupportedMsg));
          toast(res.reason === 'no-voice' ? 'مفيش صوت عربي على الجهاز' : 'القراءة الصوتية غير مدعومة');
          return;
        }
        setSpeaking(true);
        setStatus('بيقرأ دلوقتي…');
      });

      if (stopBtn) stopBtn.addEventListener('click', () => {
        stop();
        setSpeaking(false);
        setStatus('توقف التشغيل. يمكن المتابعة في أي وقت.');
      });

      /* ---------- إكمال الدرس ---------- */
      const doToggle = async () => {
        await store.setLessonDone(u.id, l.n, !store.isLessonDone(u.id, l.n));
        const nowDone = store.isLessonDone(u.id, l.n);
        const btn = root.querySelector('[data-action="mark-done"]');
        if (btn) {
          btn.textContent = nowDone ? 'تم إكمال الدرس — إلغاء' : 'علّمي الدرس كمكتمل';
          btn.classList.toggle('btn--ghost', nowDone);
        }
        toast(nowDone ? 'تم تسجيل الدرس كمكتمل' : 'أُلغي إكمال الدرس');
      };
      root.querySelector('[data-action="mark-done"]').addEventListener('click', doToggle);
      store.setLast(u.id, l.n);
    },
    cleanup() { stop(); }
  };
}
