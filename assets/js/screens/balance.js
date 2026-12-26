/** شاشة «خط الاتزان»: فيديو الشرح (تشغيل/إيقاف/إعادة)، وتحته النقاط الخمس كنص مختصر. */
import { ar, esc, icon, toast } from '../ui.js';
import { BALANCE, STEPS } from '../data/balance.js';

/** إطار الفيديو: ملف الفيديو لو موجود، وإلا مكان محجوز واضح. */
function videoHTML() {
  const has = Boolean(BALANCE.video);
  const inner = has
    ? `<video class="media__video" id="blVideo" controls playsinline preload="metadata"
         ${BALANCE.poster ? `poster="${esc(BALANCE.poster)}"` : ''} src="${esc(BALANCE.video)}"></video>`
    : `<div class="media__empty">
         <span class="media__empty-ico">${icon('video', 26)}</span>
         <span class="media__empty-t">الفيديو قيد الاستكمال — يُضاف عند وصوله</span>
       </div>`;
  return `<figure class="media ${has ? 'media--portrait' : ''}">
      <div class="media__frame">
        ${inner}
        <span class="media__badge">فيديو</span>
      </div>
      <figcaption class="media__cap">${esc(BALANCE.caption)}</figcaption>
    </figure>`;
}

/** النقاط الخمس كنص مختصر تحت الفيديو. */
function pointsHTML() {
  return STEPS.map((s, i) => `<div class="row">
      <span class="row__num">${ar(i + 1)}</span>
      <span class="row__body">
        <span class="row__title" style="display:block">${esc(s.name)}</span>
        <span class="row__meta" style="display:block">${esc(s.text)}</span>
      </span>
    </div>`).join('');
}

export function balanceScreen() {
  return {
    tab: null,
    title: BALANCE.title,
    appbar: { title: BALANCE.title, sub: BALANCE.sub, back: BALANCE.back },
    body: `
      <p class="note" style="margin-top:6px">${esc(BALANCE.lead)}</p>
      ${videoHTML()}
      <div class="btn-row">
        <button class="btn btn--sm" data-bl="play">${icon('play', 15)} تشغيل</button>
        <button class="btn btn--sm btn--ghost" data-bl="pause">${icon('stop', 15)} إيقاف</button>
        <button class="btn btn--sm btn--ghost" data-bl="restart">إعادة</button>
      </div>
      <div class="section-head"><h2>النقاط الخمس</h2></div>
      <div class="rows">${pointsHTML()}</div>
    `,
    mount(root) {
      const video = root.querySelector('#blVideo');
      root.addEventListener('click', e => {
        const b = e.target.closest('[data-bl]');
        if (!b) return;
        if (!video) { toast('الفيديو قيد الاستكمال — يُضاف عند وصوله'); return; }
        const a = b.dataset.bl;
        if (a === 'play') video.play().catch(() => toast('متصفحك رفض التشغيل — جرّبي تاني.'));
        else if (a === 'pause') video.pause();
        else if (a === 'restart') { video.currentTime = 0; video.play().catch(() => {}); }
      });
    }
  };
}
