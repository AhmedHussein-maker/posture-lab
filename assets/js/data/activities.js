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
export const CARD_IMAGE_FILES = new Set(["card-01-square.jpg", "card-01.jpg", "card-04.jpg", "card-06.jpg", "card-07.jpg", "card-14.jpg", "card-17.jpg", "card-21.jpg", "card-02.jpg", "card-03.jpg", "card-05.jpg", "card-08.jpg", "card-09.jpg", "card-10.jpg", "card-11.jpg", "card-12.jpg", "card-13.jpg", "card-15.jpg", "card-16.jpg", "card-18.jpg", "card-19.jpg", "card-20.jpg"]);

/* فيديو النشاط: يُملأ أول ما يوصل فيديو خاص بالنشاط من وكيل الفيديوهات.
   المفتاح = رقم النشاط، والقيمة = ملف الفيديو وغلافه (صورة من أول فريم) ومدته بالثواني.
   الفيديوهات تُحفظ في كاش المتصفح أول ما تتفرج عليها، مش مع تثبيت التطبيق (حجم أخف).
   التركيب: node tools/install-activity-video.mjs <رقم النشاط> <مسار الفيديو> */
export const ACTIVITY_VIDEOS = {
  // 7: { file: 'media/act-07.mp4', cover: 'media/act-07.jpg', seconds: 38 }
  6: { file: 'media/act-6.mp4', cover: 'media/act-6.jpg', seconds: 6, w: 1280, h: 720 },
  12: { file: 'media/act-12.mp4', cover: 'media/act-12.jpg', seconds: 42 },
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
  {"id": 1, "family": "balance", "ageMin": 3, "ageMax": 5, "estimated": false, "pages": "٨٤ (الخطة الأولى)، ٨١ (الجدول)", "source": "كتاب: نص كامل", "status": "complete", "image": {"file": "cards/card-01.jpg", "figure": "ص٨٤-٣", "status": "ready", "note": "مكبّرة ٢٫٥× من ٤٧٨px"}},
  {"id": 2, "family": "balance", "ageMin": 4, "ageMax": 6, "estimated": true, "pages": "٨١", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-02.jpg", "figure": "ص٨٥-١", "status": "ready", "note": "مقصوصة من صورة مزدوجة"}},
  {"id": 3, "family": "core", "ageMin": 3, "ageMax": 6, "estimated": true, "pages": "٨١", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-03.jpg", "figure": "ص٨٤-٤", "status": "weak", "note": "دقة أصلية ٤١٩px مكبّرة ٢٫٩×"}},
  {"id":  4, "family":  "balance", "ageMin":  4, "ageMax":  6, "estimated":  true, "pages":  "٨١", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "طفلة تمشي على عارضة توازن — أقرب شكل للتوازن في الكتاب | الصورة السابقة: cards/card-04.jpg — اتشالت لأنها مش النشاط"}},
  {"id": 5, "family": "feet", "ageMin": 3, "ageMax": 6, "estimated": true, "pages": "٨١", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-05.jpg", "figure": "ص٨٤-١", "status": "ready", "note": "مقصوصة من صورة مزدوجة"}},
  {"id":  6, "family":  "core", "ageMin":  4, "ageMax":  6, "estimated":  true, "pages":  "٨١", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "أطواق ومسارات على الحشيش — صورة مؤقتة، تُستبدل بصورة الرمي في السلة | الصورة السابقة: cards/card-06.jpg — اتشالت لأنها مش النشاط"}},
  {"id":  7, "family":  "core", "ageMin":  5, "ageMax":  6, "estimated":  true, "pages":  "٨١", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "نشاط جماعي بأذرع مرفوعة — صورة مؤقتة، تُستبدل بصورة السحب بالحبل | الصورة السابقة: cards/card-07.jpg — اتشالت لأنها مش النشاط"}},
  {"id":  8, "family":  "balance", "ageMin":  3, "ageMax":  6, "estimated":  true, "pages":  "٨١", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "الصورة توازن على قرص دوّار لا وقوف على قدم واحدة | الصورة السابقة: cards/card-08.jpg — اتشالت لأنها مش النشاط"}},
  {"id": 9, "family": "feet", "ageMin": 4, "ageMax": 6, "estimated": false, "pages": "٨٢، ٨٥ (الخطة الثالثة)", "source": "كتاب: نص كامل", "status": "complete", "image": {"file": "cards/card-09.jpg", "figure": "ص٨٢-١", "status": "weak", "note": "دقة أصلية ٤١٨px مكبّرة ٢٫٩×"}},
  {"id": 10, "family": "coord", "ageMin": 4, "ageMax": 6, "estimated": true, "pages": "٨١–٨٢", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-10.jpg", "figure": "ص٨٢-٢", "status": "ready", "note": ""}},
  {"id": 11, "family": "coord", "ageMin": 4, "ageMax": 6, "estimated": true, "pages": "٨١، ٨٣", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-11.jpg", "figure": "ص٨٣-١", "status": "ready", "note": "داخل الرسم كلمات إنجليزية مطبوعة"}},
  {"id": 12, "family": "balance", "video": "./media/standing.mp4", "videoCover": "./media/standing.jpg", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٧", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-12.jpg", "figure": "ص٨٤-٢", "status": "ready", "note": ""}},
  {"id": 13, "family": "balance", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٧", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-13.jpg", "figure": "ص٨٤-٣", "status": "dup", "note": "نفس شكل البطاقة ١"}},
  {"id":  14, "family":  "balance", "ageMin":  3, "ageMax":  6, "estimated":  false, "pages":  "٨٧", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "أطفال على وسائد توازن بقدم واحدة — أقرب شكل للوقوف على قدم واحدة | الصورة السابقة: cards/card-14.jpg — اتشالت لأنها مش النشاط"}},
  {"id": 15, "family": "core", "ageMin": 3, "ageMax": 5, "estimated": false, "pages": "٨٤–٨٥ (الخطة الثانية)، ٨٧ (الجدول)", "source": "كتاب: نص كامل", "status": "complete", "image": {"file": "cards/card-15.jpg", "figure": "ص٨٤-٤", "status": "dup", "note": "نفس شكل ٣ + دقة ضعيفة"}},
  {"id": 16, "family": "feet", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٧", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-16.jpg", "figure": "ص٨٢-١", "status": "dup", "note": "نفس شكل ٩ + دقة ضعيفة"}},
  {"id":  17, "family":  "core", "ageMin":  3, "ageMax":  6, "estimated":  false, "pages":  "٨٧", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "رسم ساحة الحركة والتوازن — صورة مؤقتة، تُستبدل بصورة حمل الوسادة | الصورة السابقة: cards/card-17.jpg — اتشالت لأنها مش النشاط"}},
  {"id":  18, "family":  "balance", "ageMin":  3, "ageMax":  6, "estimated":  false, "pages":  "٨٧", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "صورة مولّدة صناعيًا لا من الكتاب | الصورة السابقة: cards/card-18.jpg — اتشالت لأنها مش النشاط"}},
  {"id":  19, "family":  "core", "ageMin":  3, "ageMax":  6, "estimated":  false, "pages":  "٨٧", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "مقصوصة من لوحة العادات: الانحناء الصحيح والخطأ | الصورة السابقة: cards/card-19.jpg — اتشالت (لوحة العادات، مش النشاط)"}},
  {"id": 20, "family": "coord", "ageMin": 3, "ageMax": 6, "estimated": false, "pages": "٨٧", "source": "كتاب + استكمال ◆", "status": "complete", "image": {"file": "cards/card-20.jpg", "figure": "ص٨٢-٢", "status": "dup", "note": "نفس شكل البطاقة ١٠"}},
  {"id":  21, "family":  "coord", "ageMin":  3, "ageMax":  6, "estimated":  false, "pages":  "٨٧", "source":  "كتاب + استكمال ◆", "status":  "complete", "image":  {"file":  null, "figure":  "", "status":  "none", "suggestion":  "طفل يمشي على خط بذراعين مفتوحتين — صورة مؤقتة، تُستبدل بصورة الظل الواقف | الصورة السابقة: cards/card-21.jpg — اتشالت لأنها مش النشاط"}},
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
