import { usage } from './usage.js';
/**
 * مكان الوسائط (صورة/فيديو) الملاصق للنص.
 * - لو فيه صورة: تظهر كغلاف.
 * - لو فيه فيديو: زر تشغيل يفتح مشغّلًا داخليًا في نفس المكان (بلا فتح نافذة جديدة).
 * - لو لسه مفيش وسائط: مكان محجوز واضح، مش صورة مؤلَّفة ولا وسائط مزيفة.
 */
import { esc, icon } from './ui.js';

export function mediaSlot({ media, label = 'الوسائط', compact = false, note = '' } = {}) {
  const m = media || {};
  const hasCover = Boolean(m.cover);
  const hasVideo = Boolean(m.video);
  const title = m.title || '';
  // badge === null يعني مفيش شارة خالص (الصور ما بتاخدش شارة: مفيش داعي الطالبة
  // تشوف تصنيف داخلي زي «صورة مؤقتة»).
  const badgeText = m.badge === null ? '' : (m.badge || (hasVideo ? 'فيديو' : (hasCover ? 'صورة' : 'قيد الاستكمال')));
  const caption = note || m.note || title || (hasCover || hasVideo ? label : 'تُضاف صورة/فيديو الحركة هنا في مرحلة المحتوى');

  const frame = hasCover
    ? `<img class="media__cover" src="${esc(m.cover)}" alt="${esc(m.alt || title || label)}" loading="lazy">`
    : `<div class="media__empty">
         <span class="media__empty-ico">${icon('image', 26)}</span>
         <span class="media__empty-t">مكان محجوز للوسائط</span>
       </div>`;

  // زر التشغيل بيظهر بس لما يكون فيه فيديو فعلي. صورة ساكنة وعليها مثلث تشغيل
  // باهت بتخلّي البطاقة تبان كأن فيها فيديو مش شغال، فبنستغنى عنه.
  const play = hasVideo
    ? `<button class="media__play" data-media-play aria-label="تشغيل الفيديو">${icon('play', 24)}</button>`
    : '';

  return `
    <figure class="media ${compact ? 'media--compact' : ''} ${m.portrait ? 'media--portrait' : ''} ${m.landscape ? 'media--landscape' : ''}" data-media data-video="${esc(m.video || '')}" data-poster="${esc(m.cover || '')}">
      <div class="media__frame">
        ${frame}
        ${play}
        ${badgeText ? `<span class="media__badge">${esc(badgeText)}</span>` : ''}
      </div>
      <figcaption class="media__cap" data-ar-content dir="rtl">
        <span>${esc(caption)}</span>
        ${m.page ? `<span class="media__page">${esc(m.page)}</span>` : ''}
      </figcaption>
    </figure>`;
}

/** يوصّل أزرار التشغيل داخل العنصر. */
export function mountMedia(root) {
  root.querySelectorAll('[data-media]').forEach(fig => {
    const video = fig.getAttribute('data-video');
    const poster = fig.getAttribute('data-poster');
    const frame = fig.querySelector('.media__frame');

    const playBtn = fig.querySelector('[data-media-play]');
    if (playBtn) {
      playBtn.addEventListener('click', () => {
        const v = document.createElement('video');
        v.className = 'media__video';
        v.controls = true;
        v.autoplay = true;
        v.playsInline = true;
        v.preload = 'metadata';
        if (poster) v.poster = poster;
        v.src = video;
        frame.innerHTML = '';
        frame.appendChild(v);
        v.play().then(() => usage.video()).catch(() => { /* المتصفح يمنع التشغيل التلقائي أحيانًا؛ الأدوات ظاهرة */ });
      });
    }

  });
}
