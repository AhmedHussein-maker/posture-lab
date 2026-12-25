/** شاشات التعلّم: قائمة الوحدات، الوحدة، الدرس. */
import { ar, pct, esc, icon, bar, pr } from '../ui.js';
import { store, unitDone, unitPercent, completedCount } from '../store.js';
import { META, UNITS, OUTSIDE_UNITS, getUnit, getLesson, neighbours, readingMinutes } from '../data/curriculum.js';
import { ACTIVITIES, getActivity, familyLabel, STATUS_LABEL } from '../data/activities.js';

/* ------------------------------ الوحدات ------------------------------ */
export function unitsScreen() {
  const rows = UNITS.map(u => {
    const done = unitDone(u.id);
    return `<a class="row" href="#/unit/${u.id}">
      <span class="row__num ${done === u.lessons.length ? 'row__num--done' : ''}">${done === u.lessons.length ? icon('check', 15) : ar(u.id)}</span>
      <span class="row__body">
        <span class="row__title">${esc(u.title)}</span>
        <span class="row__meta">${ar(u.lessons.length)} دروس · ${ar(done)} مكتمل · ${pct(unitPercent(u.id))}</span>
        ${bar(unitPercent(u.id))}
      </span>
      <span class="row__chev">${icon('chevronLeft', 18)}</span>
    </a>`;
  }).join('');

  const outside = OUTSIDE_UNITS.map(o => `<div class="row">
      <span class="row__num">${icon('doc', 15)}</span>
      <span class="row__body">
        <span class="row__title">${esc(o.title)}</span>
        <span class="row__meta">${esc(o.kind)} · ${esc(pr(o.pages))}</span>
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
      <p class="note">التقسيم مأخوذ من الكتاب نفسه: كل فصل يبدأ بأهداف وينتهي بأسئلة تقويم وخلاصة، فكل فصل وحدة دراسية مكتملة. الملاحق ليست وحدات لأنها أدوات عمل لا محتوى يُدرَّس.</p>
    `
  };
}

/* ------------------------------ الوحدة ------------------------------ */
export function unitScreen(unitId) {
  const u = getUnit(unitId);
  if (!u) return null;
  const last = store.lastLesson();
  const currentN = last.unitId === u.id ? last.lesson.n : (u.lessons.find(l => !store.isLessonDone(u.id, l.n)) || u.lessons[0]).n;
  const done = unitDone(u.id);

  const rows = u.lessons.map(l => {
    const isDone = store.isLessonDone(u.id, l.n);
    const isCurrent = !isDone && l.n === currentN;
    return `<a class="row ${isCurrent ? 'row--current' : ''}" href="#/lesson/${u.id}/${l.n}">
      <span class="row__num ${isDone ? 'row__num--done' : ''} ${isCurrent ? 'row__num--current' : ''}">
        ${isDone ? icon('check', 15) : (isCurrent ? 'جارٍ' : ar(l.n))}
      </span>
      <span class="row__body">
        <span class="row__title">${esc(l.title)}</span>
        <span class="row__meta">${ar(readingMinutes(l.pages))} دقائق${l.activities && l.activities.length ? ` · ${ar(l.activities.length)} بطاقة` : ''}</span>
      </span>
      <span class="row__page">ص ${esc(pr(l.pages))}</span>
      <span class="row__chev">${icon('chevronLeft', 18)}</span>
    </a>`;
  }).join('');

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
          <span class="chip chip--green">الوحدة ${esc(u.ordinal)}</span>
          <span class="sub">${ar(done)} من ${ar(u.lessons.length)} دروس</span>
        </div>
        <div class="card__title" style="margin-top:10px;font-size:17px">${esc(u.title)}</div>
        ${bar((done / u.lessons.length) * 100)}
      </div>

      <div class="card">
        <div class="card__title">أهداف الوحدة</div>
        <ul style="display:flex;flex-direction:column;gap:8px">
          ${u.objectives.map(o => `<li style="display:flex;gap:8px;font-size:13.5px;line-height:1.75">
            <span style="color:var(--green);flex-shrink:0;margin-top:4px">${icon('check', 13)}</span>
            <span>${esc(o)}</span>
          </li>`).join('')}
        </ul>
      </div>

      <div class="section-head"><h2>الدروس</h2><span class="sub">ص ${esc(pr(u.pages))}</span></div>
      <div class="rows">${rows}</div>

      <div class="callout">
        <div class="callout__label">أدوات جاهزة من الكتاب</div>
        <p>${u.bookTools.map(esc).join(' · ')}</p>
        <div class="callout__label" style="margin-top:12px">ما يضيفه التطبيق</div>
        <p>${esc(u.appAdds)}</p>
      </div>
    `,
    mount(root) {
      const btn = root.querySelector('[data-action="unit-menu"]');
      if (btn) btn.addEventListener('click', async () => {
        const { confirmDialog, toast } = await import('../ui.js');
        confirmDialog({
          title: 'تعليم الوحدة كاملة',
          text: `تُعلَّم دروس الوحدة الستة كلها كمكتملة، وتتغير نسبة تقدمك. يمكنك إلغاء أي درس من شاشته.`,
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

/* ------------------------------ الدرس ------------------------------ */
export function lessonScreen(unitId, lessonN) {
  const u = getUnit(unitId);
  const l = getLesson(unitId, lessonN);
  if (!u || !l) return null;
  const isDone = store.isLessonDone(u.id, l.n);
  const { prev, next } = neighbours(u.id, l.n);
  const acts = (l.activities || []).map(getActivity).filter(Boolean);

  const bodyBlocks = (l.body || []).map(b => {
    if (b.type === 'p') return `<p style="font-size:14px;line-height:1.9;margin-top:10px">${esc(b.text)}</p>`;
    if (b.type === 'table') return `<div class="table-wrap">
        <table><thead><tr>${b.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${b.rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' style="font-weight:600"' : ''}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>
      </div>`;
    if (b.type === 'callout') return `<div class="callout">
        <div class="callout__label">${esc(pr(b.label))}</div>
        <p>${esc(b.text)}</p>
        <div class="callout__page">${esc(b.page)}</div>
      </div>`;
    return '';
  }).join('');

  const importState = `
    <div class="block block--locked">
      <div class="block__k">نص الدرس</div>
      <p class="block__v">نص هذا الدرس في الكتاب ص ${esc(pr(l.pages))}. يُستورد إلى التطبيق في مرحلة المحتوى كما هو، دون تغيير.</p>
    </div>`;

  const actsBlock = acts.length ? `
    <div class="section-head"><h2>بطاقات مرتبطة</h2><a class="link" href="#/activities">البنك كله</a></div>
    ${acts.map(a => `<a class="act" href="#/activity/${a.id}" style="display:block;margin-bottom:10px">
        <div class="act__top">
          <span class="act__title">${esc(a.title)}</span>
          <span class="badge ${STATUS_LABEL[a.status].cls}">${esc(STATUS_LABEL[a.status].text)}</span>
        </div>
        <div class="act__meta">
          <span class="chip chip--sm chip--green">${esc(a.goal)}</span>
          <span class="chip chip--sm">${pr(ar(a.ageMin) + "–" + ar(a.ageMax))} سنوات</span>
          <span class="chip chip--sm">${esc(pr(a.time))}</span>
        </div>
        <div class="act__desc">${esc(a.tools)} · ص ${esc(pr(a.pages))}</div>
      </a>`).join('')}` : '';

  return {
    tab: 'units',
    title: `الدرس ${ar(l.n)} · ${l.title}`,
    appbar: {
      title: `الدرس ${ar(l.n)} · ${l.title}`,
      sub: `الوحدة ${ar(u.id)} · ص ${esc(pr(l.pages))} · ${ar(readingMinutes(l.pages))} دقائق`,
      back: `#/unit/${u.id}`,
      actions: [{ action: 'toggle-done', icon: isDone ? 'quiz' : 'quiz', label: 'حالة الدرس', on: isDone }]
    },
    body: `
      ${bodyBlocks || importState}
      <div class="block">
        <div class="block__k">من الكتاب</div>
        <p class="block__v">ص ${esc(pr(l.pages))} · الوحدة ${ar(u.id)} — ${esc(u.title)}</p>
      </div>
      ${actsBlock}
      <div class="btn-row" style="margin-top:18px">
        <button class="btn btn--block ${isDone ? 'btn--ghost' : ''}" data-action="mark-done">
          ${isDone ? 'تم إكمال الدرس — إلغاء' : 'علّم الدرس كمكتمل'}
        </button>
      </div>
      <div class="btn-row">
        ${prev ? `<a class="btn btn--ghost" href="#/lesson/${prev.unitId}/${prev.n}">${icon('chevronRight', 16)} السابق</a>` : ''}
        ${next ? `<a class="btn btn--ghost" href="#/lesson/${next.unitId}/${next.n}">التالي ${icon('chevronLeft', 16)}</a>` : ''}
      </div>
      <p class="note note--center">صفحة ${ar(completedCount())} من ${ar(36)} درسًا مكتملًا في المقرر.</p>
    `,
    mount(root) {
      const doToggle = async () => {
        await store.setLessonDone(u.id, l.n, !store.isLessonDone(u.id, l.n));
        const nowDone = store.isLessonDone(u.id, l.n);
        const btn = root.querySelector('[data-action="mark-done"]');
        if (btn) {
          btn.textContent = nowDone ? 'تم إكمال الدرس — إلغاء' : 'علّم الدرس كمكتمل';
          btn.classList.toggle('btn--ghost', nowDone);
        }
        const { toast } = await import('../ui.js');
        toast(nowDone ? 'تم تسجيل الدرس كمكتمل' : 'أُلغي إكمال الدرس');
      };
      root.querySelector('[data-action="mark-done"]').addEventListener('click', doToggle);
      store.setLast(u.id, l.n);
    }
  };
}
