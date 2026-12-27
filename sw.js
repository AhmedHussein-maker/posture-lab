/**
 * service worker — تشغيل أوفلاين بعد أول فتح.
 * استراتيجية: precache لكل أصول التطبيق عند التثبيت، ثم cache-first
 * لكل طلب من نفس الأصل، مع رجوع إلى الشبكة عند غياب الملف.
 * أي تعديل في الأصول يستلزم رفع رقم CACHE_VERSION.
 *
 * فيديوهات الأنشطة (media/act-*.mp4) **مش** في precache بقصد: عددها ٢١ وحجمها
 * كبير، فبتتحفظ في الكاش أول ما الطالب يفتحها (قاعدة fetch تحت بتحفظ أي طلب
 * من نفس الأصل بعد أول تحميل). كده التثبيت الأول يفضل خفيف والفيديو يشتغل
 * أوفلاين بعد أول مشاهدة.
 */
const CACHE_VERSION = 'posture-lab-v59';

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/app.css',
  './assets/js/app.js',
  './assets/js/config.js',
  './assets/js/i18n.js',
  './assets/js/store.js',
  './assets/js/ui.js',
  './assets/js/speak.js',
  './assets/js/voice.js',
  './assets/js/media.js',
  './assets/js/screens/home.js',
  './assets/js/screens/consent.js',
  './assets/js/screens/learn.js',
  './assets/js/screens/activities.js',
  './assets/js/screens/quiz.js',
  './assets/js/screens/progress.js',
  './assets/js/screens/toolkit.js',
  './assets/js/screens/read.js',
  './assets/js/screens/settings.js',
  './assets/js/screens/plan.js',
  './assets/js/data/plan.js',
  './assets/js/screens/balance.js',
  './assets/js/data/balance.js',
  './assets/img/wm-light.png',
  './assets/img/wm-dark.png',
  './assets/js/data/curriculum.js',
  './assets/js/data/lesson-text.js',
  './assets/js/data/backmatter.js',
  './assets/js/data/activities.js',
  './assets/js/data/activities-text.js',
  './assets/js/data/questions.js',
  './assets/js/data/questions-unit1.js',
  './assets/js/data/questions-unit2.js',
  './assets/js/data/questions-unit3.js',
  './assets/js/data/questions-unit4.js',
  './assets/js/data/questions-unit5.js',
  './assets/js/data/questions-unit6.js',
  './assets/js/data/local-repo.js',
  './assets/js/data/supabase-repo.js',
  './assets/fonts/naskh-arabic.woff2',
  './assets/fonts/naskh-latin.woff2',
  './assets/fonts/digits-am-400.woff2',
  './assets/fonts/digits-am-700.woff2',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './assets/icons/apple-touch-icon-180.png',
  './cards/card-04.jpg',
  './cards/card-06.jpg',
  './cards/card-07.jpg',
  './cards/card-14.jpg',
  './cards/card-17.jpg',
  './cards/card-21.jpg',
  './cards/card-01-square.jpg',
  './cards/card-01.jpg',
  './cards/card-02.jpg',
  './cards/card-03.jpg',
  './cards/card-05.jpg',
  './cards/card-08.jpg',
  './cards/card-09.jpg',
  './cards/card-10.jpg',
  './cards/card-11.jpg',
  './cards/card-12.jpg',
  './cards/card-13.jpg',
  './cards/card-15.jpg',
  './cards/card-16.jpg',
  './cards/card-18.jpg',
  './cards/card-19.jpg',
  './cards/card-20.jpg',
  './media/standing.mp4',
  './media/standing.jpg',
  './media/sitting.mp4',
  './media/sitting.jpg',
  './media/walking.mp4',
  './media/bending.mp4',
  './media/bending.jpg',
  './media/carrying.mp4',
  './media/carrying.jpg',
  './media/walking.jpg',
  './media/balance-standing.mp4',
  './media/balance-standing.jpg',
  './media/balance-oneleg.mp4',
  './media/balance-oneleg.jpg',
  './media/balance-walk.mp4',
  './media/balance-walk.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_VERSION)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // التنقل بين المسارات: قدّم الصفحة من الكاش حتى بلا شبكة
  if (req.mode === 'navigate') {
    // مخرج طوارئ: ?fresh=1 يجيب أحدث نسخة من الشبكة ويحدّث الكاش فورًا.
    // يفيد لما جهاز فيه نسخة قديمة معلّقة ومش بيتحدّث لوحده.
    if (url.searchParams.has('fresh')) {
      event.respondWith(
        fetch(req, { cache: 'reload' })
          .then(res => {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then(c => c.put('./index.html', copy));
            return res;
          })
          .catch(() => caches.match('./index.html'))
      );
      return;
    }
    event.respondWith(
      caches.match('./index.html').then(hit => hit || fetch(req).catch(() => caches.match('./')))
    );
    return;
  }

  // نصوص الأنشطة: الشبكة الأول، والكاش بديل بلا شبكة.
  // كده تعديل صياغة أي نشاط في activities-text.js يظهر من غير بناء جديد ولا رفع رقم نسخة.
  if (url.pathname.endsWith('/assets/js/data/activities-text.js')) {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_VERSION).then(c => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then(hit => hit || new Response(
          'export const ACTIVITY_TEXT = {};',
          { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } }
        )))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
    })
  );
});
