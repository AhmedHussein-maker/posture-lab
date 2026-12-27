/**
 * شاشة «خط الاتزان»: ثلاثة فيديوهات (اختيار + مشغّل حقيقي) وتحتها النقاط الخمس كنص مختصر.
 * كل الفيديوهات والأغلفة في media/، فتعمل أوفلاين من الكاش.
 */
import { ar, esc, icon, toast } from '../ui.js';
import { t } from '../i18n.js';
import { BALANCE, STEPS } from '../data/balance.js';

const V = BALANCE.videos;

/** نص واجهة يُترجم في الواجهة الإنجليزية (التبديل بعد الرسم لا يمر على translateTree). */
function ui(s) {
  return document.documentElement.getAttribute('lang') === 'en' ? t(String(s)) : String(s);
}

/** مدة الفيديو «٠:٣٩». */
function dur(seconds) {
  const m = Math.floor(seconds / 60);
  const r = Math.round(seconds % 60);
  return ar(`${m}:${String(r).padStart(2, '0')}`);
}

/** اختيار الفيديو: ثلاثة أزرار، المختار بلون الهوية. */
function tabsHTML() {
  return V.map((v, i) => `<button class="bl-tab${i === 0 ? ' is-on' : ''}" type="button"
      data-bl-tab="${i}" aria-pressed="${i === 0 ? 'true' : 'false'}">
      <span class="bl-tab__n">${ar(i + 1)}</span>
      <span class="bl-tab__t">${esc(v.title)}</span>
    </button>`).join('');
}

/** إطار الفيديو: غلاف من أول فريم + ضوابط المتصفح، والغلاف يفضل ظاهر لحد التشغيل. */
function playerHTML() {
  const v = V[0];
  return `<figure class="media media--portrait bl-figure">
      <div class="media__frame">
        <video class="media__video" id="blVideo" controls playsinline preload="metadata"
          poster="${esc(v.poster)}" src="${esc(v.src)}"></video>
        <span class="media__badge">فيديو</span>
      </div>
      <figcaption class="media__cap">
        <span data-bl-note>${esc(v.note)}</span>
        <span class="media__page" data-bl-dur>${dur(v.seconds)}</span>
      </figcaption>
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
      <div class="bl-pick">
        <span class="bl-pick__k">${esc(BALANCE.pick)}</span>
        <div class="bl-tabs">${tabsHTML()}</div>
      </div>
      ${playerHTML()}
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
      const noteEl = root.querySelector('[data-bl-note]');
      const durEl = root.querySelector('[data-bl-dur]');
      const tabs = Array.from(root.querySelectorAll('[data-bl-tab]'));

      // اختيار فيديو: يغيّر الغلاف والمصدر والنص، ويفضل واقفًا لحد ما المستخدم يشغّل
      const select = i => {
        const v = V[i];
        if (!v) return;
        tabs.forEach((b, k) => {
          b.classList.toggle('is-on', k === i);
          b.setAttribute('aria-pressed', k === i ? 'true' : 'false');
        });
        if (noteEl) noteEl.textContent = ui(v.note);
        if (durEl) durEl.textContent = dur(v.seconds);
        if (!video) return;
        video.pause();
        video.setAttribute('poster', v.poster);
        video.setAttribute('src', v.src);
        video.load();
      };

      tabs.forEach((b, i) => b.addEventListener('click', () => select(i)));

      if (video) {
        video.addEventListener('error', () => {
          toast('مش قادر يفتح الفيديو — اتأكد إن التطبيق محمَّل كامل، وجرّب تاني.');
        });
      }

      root.addEventListener('click', e => {
        const b = e.target.closest('[data-bl]');
        if (!b) return;
        if (!video) return;
        const a = b.dataset.bl;
        if (a === 'play') video.play().catch(() => toast('المتصفح رفض التشغيل — تُعاد المحاولة.'));
        else if (a === 'pause') video.pause();
        else if (a === 'restart') { video.currentTime = 0; video.play().catch(() => {}); }
      });
    }
  };
}
