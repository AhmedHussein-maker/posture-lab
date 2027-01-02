/**
 * بنك الأنشطة — ٢١ بطاقة نهائية (تاسك المحتوى، ٢٦/١٢).
 * هنا البيانات البنيوية بس: العائلة، الأعمار، المصدر، الصورة، الفيديو.
 * **نصوص الأنشطة** (العنوان، الهدف، الزمن، الأدوات، الخطوات، الأمان، التقويم، التدرج)
 * في ملف مستقل: `activities-text.js` — ده الملف اللي بيتعدّل عند تغيير الصياغة.
 *
 * حالة الصورة image.status:
 *  - ready:             صورة الكتاب جاهزة في ملفات المحتوى (المسار في image.file).
 *  - weak / dup:        صورة موجودة لكن ضعيفة أو مكررة — تُستبدل.
 *  - needs_replacement: صورة غير صالحة — تُستبدل.
 *  - none:              بلا صورة، ومعها photo_suggestion (وصف الصورة المقترحة).
 *  - temp:              صورة مؤقتة من صفحة قريبة في الكتاب، بشارة «صورة مؤقتة»، تُستبدل بصورة النشاط.
 * الصور نفسها لم تُرفَق بعد مع الملفات، فالتطبيق يعرض مكانها المحجوز
 * بالوصف الصحيح، ويستخدم الصورة أوتوماتيك أول ما يوصل ملفها.
 */

import { ACTIVITY_TEXT } from './activities-text.js';

export const FAMILIES = [
  { key: 'balance', label: 'توازن' },
  { key: 'core', label: 'قوة الجذع' },
  { key: 'upright', label: 'استقامة الجذع' },
  { key: 'feet', label: 'تحكم في القدم' },
  { key: 'arms', label: 'قوة الذراعين' },
  { key: 'coord', label: 'تآزر وسياق' }
];

/* ملفات الصور الموجودة فعليًا في مجلد cards/ (مأخوذة من قائمة المجلد). */
export const CARD_IMAGE_FILES = new Set(["card-01-square.jpg", "card-01.jpg", "card-04.jpg", "card-06.jpg", "card-07.jpg", "card-14.jpg", "card-17.jpg", "card-21.jpg", "card-02.jpg", "card-03.jpg", "card-05.jpg", "card-08.jpg", "card-09.jpg", "card-10.jpg", "card-11.jpg", "card-12.jpg", "card-13c.jpg", "card-15b.jpg", "card-16.jpg", "card-18.jpg", "card-19.jpg", "card-20b.jpg", "act-4.jpg", "act-9.jpg", "act-10.jpg", "act-20.jpg"]);

/* فيديو النشاط: يُملأ أول ما يوصل فيديو خاص بالنشاط من وكيل الفيديوهات.
   المفتاح = رقم النشاط، والقيمة = ملف الفيديو وغلافه (صورة من أول فريم) ومدته بالثواني.
   الفيديوهات تُحفظ في كاش المتصفح أول ما تتفرج عليها، مش مع تثبيت التطبيق (حجم أخف).
   التركيب: node tools/install-activity-video.mjs <رقم النشاط> <مسار الفيديو>
   temp: true = الفيديو نسخة مؤقتة (البيانات بس، مش ظاهر للطالبة) — يُستبدل بكليب مطابق. */
export const ACTIVITY_VIDEOS = {
  // 7: { file: 'media/act-07.mp4', cover: 'media/act-07.jpg', seconds: 38 }
  1: { file: 'media/act-1-vo.mp4', cover: 'media/act-1-vo.jpg', seconds: 8, w: 720, h: 1280  },
  2: { file: 'media/act-2-vo.mp4', cover: 'media/act-2-vo.jpg', seconds: 8, w: 720, h: 1280  },
  3: { file: 'media/act-3-vo.mp4', cover: 'media/act-3-vo.jpg', seconds: 8, w: 720, h: 1280  },
  // ٤: مشال — الكليب المعتمد من الدكتور (١ يناير ٢٠٢٧): كيس رمل على الرأس والمشي بجذع مستقيم.
  // (القديم act-4.mp4 كان بيشيل صندوق خشب بالذراعين واترفض.)
  4: { file: 'media/act-4-vo.mp4', cover: 'media/act-4-vo.jpg', seconds: 8, w: 720, h: 1280  },
  5: { file: 'media/act-5-vo.mp4', cover: 'media/act-5-vo.jpg', seconds: 8, w: 720, h: 1280  },
  6: { file: 'media/act-6-vo.mp4', cover: 'media/act-6-vo.jpg', seconds: 8, w: 720, h: 1280  },
  7: { file: 'media/act-7-vo-v2.mp4', cover: 'media/act-7-vo-v2.jpg', seconds: 8, w: 720, h: 1280  },
  8: { file: 'media/act-8-vo.mp4', cover: 'media/act-8-vo.jpg', seconds: 8, w: 720, h: 1280  },
  9: { file: 'media/act-9-vo.mp4', cover: 'media/act-9-vo.jpg', seconds: 8, w: 720, h: 1280  },
  // ١١: نسخة مؤقتة — الكليب الحالي بيوضّح النزول والزحف والوقوف، لكن الحاجز قصير
  // والولد بيعدّي جنبه مش تحته. في انتظار إعادة الكليب بحاجز يبان الضهر تحته وهو بيعدّي.
  11: { file: 'media/act-11-vo.mp4', cover: 'media/act-11-vo.jpg', seconds: 8, w: 720, h: 1280, temp: true,
        tempNote: 'نسخة مؤقتة — الكليب مش بيوضّح المرور تحت حاجز منخفض؛ في انتظار نسخة بديلة' },
  10: { file: 'media/act-10-vo.mp4', cover: 'media/act-10-vo.jpg', seconds: 8, w: 720, h: 1280  },
  12: { file: 'media/act-12-vo.mp4', cover: 'media/act-12-vo.jpg', seconds: 42  },
  13: { file: 'media/act-13-vo.mp4', cover: 'media/act-13-vo.jpg', seconds: 8, w: 720, h: 1280  },



  14: { file: 'media/act-14-vo.mp4', cover: 'media/act-14-vo.jpg', seconds: 8, w: 720, h: 1280  },
  15: { file: 'media/act-15-vo.mp4', cover: 'media/act-15-vo.jpg', seconds: 8, w: 720, h: 1280  },
  16: { file: 'media/act-16-vo.mp4', cover: 'media/act-16-vo.jpg', seconds: 8, w: 720, h: 1280  },
  17: { file: 'media/act-17-vo.mp4', cover: 'media/act-17-vo.jpg', seconds: 8, w: 720, h: 1280  },
  18: { file: 'media/act-18-vo.mp4', cover: 'media/act-18-vo.jpg', seconds: 8, w: 720, h: 1280  },
  19: { file: 'media/act-19-vo.mp4', cover: 'media/act-19-vo.jpg', seconds: 8, w: 720, h: 1280  },
  // ٢٠: الكليب المعتمد من الدكتور (٢ يناير ٢٠٢٧) — بدون مسار صوتي، فمفيش تعليق صوتي
  20: { file: 'media/act-20.mp4', cover: 'media/act-20.jpg', seconds: 8, w: 720, h: 1280, silent: true },
  21: { file: 'media/act-21-vo.mp4', cover: 'media/act-21-vo.jpg', seconds: 8, w: 720, h: 1280  },
};

/** فيديو النشاط الفعلي: الخاص بيه لو وصل، وإلا الفيديو القديم المشترك لو موجود. */
export function activityVideo(a) {
  const own = ACTIVITY_VIDEOS[a.id];
  if (own && own.file) return own;
  if (a.video) {
    return {
      file: String(a.video).replace(/^\.\//, ''),
      cover: a.videoCover ? String(a.videoCover).replace(/^\.\//, '') : '',
      seconds: 0
    };
  }
  return null;
}



/* البيانات البنيوية لكل نشاط: العائلة، الأعمار، المصدر، الصورة، الفيديو.
   النصوص (العنوان/الهدف/الخطوات/الأمان/التقويم/التدرج/الزمن/الأدوات) في activities-text.js. */
const ACTIVITY_META = [
  {"id": 1, "family": "balance", "ageMin": 3, "ageMax": 5, "estimated": false, "pages": "٧٧ (الخطة الأولى)، ٧٤ (الجدول)", "source": "كتاب: نص كامل", "status": "complete", "image": {"file": "media/act-1.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (2.5s)"}},
  {"id": 2, "family": "balance", "ageMin": 4, "ageMax": 6, "estimated": true, "pages": "٧٤", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-2.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (5s) — الذراعان مفتوحتان"}},
  {"id": 3, "family": "core", "ageMin": 3, "ageMax": 6, "estimated": true, "pages": "٧٤", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-3.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (3s)"}},
  {"id": 4, "family": "balance", "ageMin": 4, "ageMax": 6, "estimated": true, "pages": "٧٤", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-4.jpg", "figure": "", "status": "ready", "note": "الكليب والغلاف القديمين اتشالوا — كانوا بيوضّحوا حمل صندوق مش كيس على الرأس. بانتظار كليب النشاط"}},
  {"id": 5, "family": "feet", "ageMin": 3, "ageMax": 6, "estimated": true, "pages": "٧٤", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-5.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (3.5s) — القدم جوه الحلقة والنظر لقدام"}},
  {"id": 6, "family": "core", "ageMin": 4, "ageMax": 6, "estimated": true, "pages": "٧٤", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-6.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (2.4s)"}},
  {"id": 7, "family": "core", "ageMin": 5, "ageMax": 6, "estimated": true, "pages": "٧٤", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-7.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (2.5s)"}},
  {"id": 8, "family": "balance", "ageMin": 3, "ageMax": 6, "estimated": true, "pages": "٧٤", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-8.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (3.5s)"}},
  {"id": 9, "family": "feet", "ageMin": 4, "ageMax": 6, "estimated": false, "pages": "٧٥، ٧٨ (الخطة الثالثة)", "source": "كتاب: نص كامل", "status": "complete", "image": {"file": "media/act-9.jpg", "w": 1200, "h": 800, "figure": "صورة جماعية (بدل ص٧٥-١)", "status": "ready", "note": "صورة جماعية واضحة ١٢٠٠×٨٠٠ بدل المكررة الضعيفة"}},
  {"id": 10, "family": "coord", "ageMin": 4, "ageMax": 6, "estimated": true, "pages": "٧٤–٧٥", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-10.jpg", "w": 1200, "h": 800, "figure": "ص٧٥-٢", "status": "ready", "note": ""}},
  {"id": 11, "family": "coord", "ageMin": 4, "ageMax": 6, "estimated": true, "pages": "٧٤، ٧٦", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-11.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب المؤقت (6.4s) — الحاجز قصير والولد بيعدّي جنبه؛ في انتظار كليب بديل"}},
  {"id": 12, "family": "balance", "video": "./media/standing.mp4", "videoCover": "./media/standing.jpg", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-12.jpg", "figure": "ص٧٧-٢", "status": "ready", "note": ""}},
  {"id": 13, "family": "balance", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-13c.jpg", "figure": "", "status": "ready", "note": "غلاف من كليب المشي على الحبل (0.5s) — مش مكرر"}},
  {"id": 14, "family": "balance", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-14.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (0.5s)"}},
  {"id": 15, "family": "core", "ageMin": 3, "ageMax": 5, "estimated": false, "pages": "٧٧–٧٨ (الخطة الثانية)، ٨٠ (الجدول)", "source": "كتاب: نص كامل", "status": "complete", "image": {"file": "media/act-15-v2.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب الجديد (3.2s): على أربع والضهر مستوي واليد مرفوعة"}},
  {"id": 16, "family": "feet", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-16.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (4s)"}},
  {"id": 17, "family": "core", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-17.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (4.5s)"}},
  {"id": 18, "family": "balance", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-18.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (4.2s)"}},
  {"id": 19, "family": "core", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-19-v2.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب الجديد (6.5s): واقف والكرة في إيده"}},
  {"id": 20, "family": "coord", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-20.jpg", "w": 720, "h": 1280, "figure": "", "status": "ready", "note": "غلاف من الكليب المعتمد (٢ ثانية) — الكليب بدون تعليق صوتي"}},
  {"id": 21, "family": "coord", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٠", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "media/act-21-v2.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب الجديد (6s): الحائط واضح والظهر ملامس"}},
];

export const ACTIVITIES = ACTIVITY_META.map(a => ({ ...a, ...(ACTIVITY_TEXT[a.id] || {}) }));

export const STATUS_LABEL = {
  complete: { text: 'كاملة', cls: 'badge--ok' },
  book: { text: 'الخطوات من الكتاب · التقويم ناقص', cls: 'badge--part' },
  pending: { text: 'قيد الاستكمال', cls: 'badge--pending' }
};

export const AGE_BANDS = [
  { key: '3-4', label: '٣–٤ سنوات', min: 3, max: 4 },
  { key: '4-5', label: '٤–٥ سنوات', min: 4, max: 5 },
  { key: '5-6', label: '٥–٦ سنوات', min: 5, max: 6 }
];

export function getActivity(id) {
  return ACTIVITIES.find(a => a.id === Number(id)) || null;
}
export function familyLabel(key) {
  const f = FAMILIES.find(x => x.key === key);
  return f ? f.label : '';
}
export function countByStatus() {
  return ACTIVITIES.reduce((acc, a) => { acc[a.status] = (acc[a.status] || 0) + 1; return acc; }, {});
}
