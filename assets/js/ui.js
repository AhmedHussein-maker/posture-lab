/** أدوات واجهة مشتركة: أرقام عربية، رموز، توست، نافذة تأكيد. */
import { t } from './i18n.js';

/** نص واجهة: يُترجم لما تكون واجهة التطبيق إنجليزية (التوست والنوافذ تُبنى بعد الترجمة). */
function uiText(s) {
  const el = document.documentElement;
  return el.getAttribute('lang') === 'en' ? t(String(s)) : String(s);
}

const AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** تحويل الأرقام إلى الأرقام العربية الهندية المستخدمة في الواجهة */
// مدى الصفحات «٨٠–٨١»: الشرطة بين رقمين عربيين تنعكس في سياق RTL،
// فنحيطها بعلامتي LRM ليظهر الرقم الأول أولًا كما في الكتاب.
export function pr(s) {
  return String(s == null ? '' : s).replace(/\u2013/g, '\u200e\u2013\u200e');
}

// في الواجهة الإنجليزية نستخدم الأرقام اللاتينية: خط الواجهة اللاتيني لا يحتوي
// الأرقام العربية الهندية فكانت تظهر مربعات/معينات ناقصة بدل الرقم.
function latinUi() {
  const el = document.documentElement;
  if (!el) return false;
  return el.getAttribute('lang') === 'en' || (el.classList && el.classList.contains('lang-en'));
}

export function ar(value) {
  const s = String(value);
  if (latinUi()) return s;
  return s.replace(/[0-9]/g, d => AR[Number(d)]);
}
export function pct(n) { return `${ar(Math.round(n))}٪`; }
export function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ICONS = {
  home: '<path d="M3.2 10.6 12 3.4l8.8 7.2V20a1.4 1.4 0 0 1-1.4 1.4h-4.3v-5.7H8.9v5.7H4.6A1.4 1.4 0 0 1 3.2 20z"/>',
  book: '<path d="M4.4 5.2A2.2 2.2 0 0 1 6.6 3H19.6v18H6.6a2.2 2.2 0 0 1-2.2-2.2z"/><path d="M4.4 17.4h15.2"/>',
  activities: '<path d="M3.6 19.6c2.5-7.4 5.3-11.1 8.4-11.1s5.9 3.7 8.4 11.1"/><circle cx="12" cy="4.9" r="2"/>',
  quiz: '<path d="M6.4 3.6h7l4.2 4.2v12.6H6.4z"/><path d="M13.4 3.6V8h4.2"/><path d="M9.8 12.4a1.9 1.9 0 1 1 2.5 1.8c-.4.2-.6.6-.6 1v.3"/><circle cx="11.7" cy="17.2" r=".95" fill="currentColor" stroke="none"/>',
  progress: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
  chevronRight: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  chevronLeft: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  bookmark: '<path d="M6.5 3.6h11a1 1 0 0 1 1 1v15.8l-6.5-4.6-6.5 4.6V4.6a1 1 0 0 1 1-1z"/>',
  bookmarkFill: '<path d="M6.5 3.6h11a1 1 0 0 1 1 1v15.8l-6.5-4.6-6.5 4.6V4.6a1 1 0 0 1 1-1z" fill="currentColor" stroke="none"/>',
  dots: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"/>',
  moon: '<path d="M20 14.4A8.4 8.4 0 0 1 9.6 4a8.6 8.6 0 1 0 10.4 10.4z"/>',
  search: '<circle cx="11" cy="11" r="6.6"/><path d="m16 16 4 4"/>',
  lock: '<rect x="5" y="10.6" width="14" height="9.8" rx="2.4"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 7.2 0v2.8"/>',
  bulb: '<path d="M9.4 17.6h5.2M10.2 20.6h3.6"/><path d="M12 3.4a5.6 5.6 0 0 1 3.4 10.1c-.5.4-.7.9-.7 1.5H9.3c0-.6-.2-1.1-.7-1.5A5.6 5.6 0 0 1 12 3.4z"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
  close: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
  trash: '<path d="M4.8 6.6h14.4M9.4 6.6V4.4h5.2v2.2M6.6 6.6 7.4 20a1.2 1.2 0 0 0 1.2 1.1h6.8a1.2 1.2 0 0 0 1.2-1.1l.8-13.4"/>',
  shield: '<path d="M12 3.2 19 6v6c0 4.2-2.9 7.4-7 8.8-4.1-1.4-7-4.6-7-8.8V6z"/><path d="m9.2 12 2 2 3.6-3.8"/>',
  info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11v5.2"/><circle cx="12" cy="7.9" r="1" fill="currentColor" stroke="none"/>',
  check: '<path d="m5 12.5 4.6 4.5L19 6.8"/>',
  play: '<path d="M8 5.4v13.2L19 12z"/>',
  download: '<path d="M12 3.8v10.6M7.6 10.6 12 15l4.4-4.4M4.6 18.6v1.2a1 1 0 0 0 1 1h12.8a1 1 0 0 0 1-1v-1.2"/>',
  arrowLeft: '<path d="M19 12H5M11 5.5 4.6 12l6.4 6.5"/>',
  arrowRight: '<path d="M5 12h14M13 5.5 19.4 12 13 18.5"/>',
  grid: '<rect x="4" y="4" width="6.6" height="6.6" rx="1.6"/><rect x="13.4" y="4" width="6.6" height="6.6" rx="1.6"/><rect x="4" y="13.4" width="6.6" height="6.6" rx="1.6"/><rect x="13.4" y="13.4" width="6.6" height="6.6" rx="1.6"/>',
  doc: '<path d="M6.4 3.6h7l4.2 4.2v12.6H6.4z"/><path d="M13.4 3.6V8h4.2M9.2 12.4h5.6M9.2 15.6h5.6"/>',
  tool: '<path d="M14.4 6.4a3.6 3.6 0 0 0 4.7 4.7l-8.3 8.3-3-3z"/><path d="M6.4 3.6 9.8 7l-1.6 1.6L4.8 5.2z"/>',
  image: '<rect x="3.6" y="5" width="16.8" height="14" rx="2.2"/><circle cx="8.8" cy="10" r="1.6"/><path d="m4.4 17.4 4.8-4.6 3.4 3.2 3-2.6 4 3.8"/>',
  video: '<rect x="3" y="6" width="12.4" height="12" rx="2.2"/><path d="m15.4 12 5.2-3.4v6.8z"/>',
  volume: '<path d="M4.6 9.4h3.2L12 5.8v12.4l-4.2-3.6H4.6z"/><path d="M15.4 9.2a3.6 3.6 0 0 1 0 5.6M17.8 6.6a7 7 0 0 1 0 10.8"/>',
  stop: '<rect x="6.4" y="6.4" width="11.2" height="11.2" rx="2"/>',
  gear: '<circle cx="12" cy="12" r="3.1"/><path d="M19.2 14.2a1.5 1.5 0 0 0 .3 1.7l.1.1a1.8 1.8 0 1 1-2.6 2.6l-.1-.1a1.5 1.5 0 0 0-2.5 1v.2a1.8 1.8 0 1 1-3.6 0v-.1a1.5 1.5 0 0 0-1-1.4 1.5 1.5 0 0 0-1.7.3l-.1.1a1.8 1.8 0 1 1-2.6-2.6l.1-.1a1.5 1.5 0 0 0-1-2.5H4.4a1.8 1.8 0 1 1 0-3.6h.2a1.5 1.5 0 0 0 1.4-1 1.5 1.5 0 0 0-.3-1.7l-.1-.1a1.8 1.8 0 1 1 2.6-2.6l.1.1a1.5 1.5 0 0 0 1.7.3h.1a1.5 1.5 0 0 0 1-1.4V4.4a1.8 1.8 0 1 1 3.6 0v.2a1.5 1.5 0 0 0 2.5 1l.1-.1a1.8 1.8 0 1 1 2.6 2.6l-.1.1a1.5 1.5 0 0 0-.3 1.7v.1a1.5 1.5 0 0 0 1.4 1h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.5 1.5 0 0 0-1.4 1z"/>',
  unlock: '<rect x="5" y="10.6" width="14" height="9.8" rx="2.4"/><path d="M8.4 10.6V7.8a3.6 3.6 0 0 1 6.9-1.3"/>'
};

export function icon(name, size = 22, extra = '') {
  const body = ICONS[name] || '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${extra}">${body}</svg>`;
}

export function bar(percent, cls = '') {
  const w = Math.max(0, Math.min(100, Math.round(percent)));
  return `<div class="bar ${cls}"><div class="bar__fill" style="width:${w}%"></div></div>`;
}

export function ring(percent, size = 104) {
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, percent)) / 100);
  return `<div class="ring">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface)" stroke-width="9"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--green-3)" stroke-width="9"
        stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"/>
    </svg>
    <div class="ring__label">${pct(percent)}<small>من المقرر</small></div>
  </div>`;
}

let toastTimer = null;
export function toast(message) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = uiText(message);
  requestAnimationFrame(() => el.classList.add('is-on'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
}

export function confirmDialog({ title, text, confirmLabel = 'تأكيد', cancelLabel = 'إلغاء', danger = false, onConfirm }) {
  const wrap = document.createElement('div');
  wrap.className = 'modal';
  wrap.innerHTML = `<div class="modal__box" role="dialog" aria-modal="true">
      <div class="modal__title">${esc(uiText(title))}</div>
      <p class="modal__text">${esc(uiText(text))}</p>
      <div class="modal__actions">
        <button class="btn btn--ghost" data-x="cancel">${esc(uiText(cancelLabel))}</button>
        <button class="btn ${danger ? 'btn--danger' : ''}" data-x="ok">${esc(uiText(confirmLabel))}</button>
      </div>
    </div>`;
  const close = () => wrap.remove();
  wrap.addEventListener('click', e => {
    const x = e.target.closest('[data-x]');
    if (x) {
      if (x.dataset.x === 'ok') { close(); onConfirm && onConfirm(); }
      else close();
    } else if (e.target === wrap) close();
  });
  document.body.appendChild(wrap);
}

/** صيغ الجمع العربية للأعداد الصغيرة المستخدمة في الواجهة */
export function unitsWord(n) {
  if (n === 0) return 'لا وحدات';
  if (n === 1) return 'وحدة';
  if (n === 2) return 'وحدتان';
  if (n <= 10) return `${ar(n)} وحدات`;
  return `${ar(n)} وحدة`;
}
export function questionsWord(n) {
  if (n === 1) return 'سؤال';
  if (n === 2) return 'سؤالان';
  if (n <= 10) return `${ar(n)} أسئلة`;
  return `${ar(n)} سؤالًا`;
}
export function cardsWord(n) {
  if (n === 1) return 'بطاقة';
  if (n === 2) return 'بطاقتان';
  if (n <= 10) return `${ar(n)} بطاقات`;
  return `${ar(n)} بطاقة`;
}

export function timeAgo(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.round(diff / 60000);
  const en = latinUi();
  if (min < 1) return en ? 'just now' : 'الآن';
  if (min < 60) return en ? `${min} min ago` : `قبل ${ar(min)} دقيقة`;
  const hr = Math.round(min / 60);
  if (hr < 24) return en ? `${hr} hr ago` : `قبل ${ar(hr)} ساعة`;
  const day = Math.round(hr / 24);
  if (day < 30) return en ? `${day} ${day === 1 ? 'day' : 'days'} ago` : `قبل ${ar(day)} يوم`;
  const d = new Date(iso);
  return en
    ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`
    : `${ar(d.getDate())}/${ar(d.getMonth() + 1)}/${ar(d.getFullYear())}`;
}
