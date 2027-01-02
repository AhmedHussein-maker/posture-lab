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
const CACHE_VERSION = 'posture-lab-v148';

const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/css/app.css',
  './assets/js/app.js',
  './assets/js/config.js',
  './assets/js/data/audio.js',
  './assets/js/i18n.js',
  './assets/js/store.js',
  './assets/js/usage.js',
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
  './assets/js/screens/measure.js',
  './assets/js/screens/appendix.js',
  './assets/js/data/appendix.js',
  './assets/js/data/measure.js',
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
  './cards/card-06.jpg',
  './cards/card-01-square.jpg',
  './cards/card-01.jpg',
  './cards/card-02.jpg',
  './cards/card-03.jpg',
  './cards/card-05.jpg',
  './cards/card-09.jpg',
  './cards/card-10.jpg',
  './cards/card-11.jpg',
  './cards/card-12.jpg',
  './cards/card-13.jpg',
  './cards/card-15.jpg',
  './cards/card-16.jpg',
  './cards/card-20.jpg',
  './media/balance-standing-wm.mp4',
  './media/balance-standing.jpg',
  './media/balance-oneleg-wm.mp4',
  './media/balance-oneleg.jpg',
  './media/balance-walk-wm.mp4',
  './media/balance-walk.jpg'
];

// ملفات أساسية: لو أي واحد منها فشل، منمسحش الكاش القديم عشان التطبيق ما يقعش.
const CORE = [
  './index.html',
  './assets/js/app.js',
  './assets/js/config.js',
  './assets/css/app.css'
];

// التثبيت: كل ملف لوحده بـtry/catch — ملف واحد بايظ ما يوقفش تثبيت الـSW كله،
// وبعد كده بنفعّل النسخة الجديدة فورًا (skipWaiting) عشان التحديث يوصل للجهاز.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    const failed = [];
    await Promise.all(PRECACHE.map(async url => {
      try {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (!res || !res.ok) throw new Error('HTTP ' + (res && res.status));
        await cache.put(url, res);
      } catch (err) {
        failed.push(url);
      }
    }));
    const coreOk = await Promise.all(CORE.map(async u => Boolean(await cache.match(u))));
    self.__plCoreOk = coreOk.every(Boolean);
    if (failed.length) console.warn('[sw] precache failed:', failed.join(', '));
    await self.skipWaiting();
  })());
});

// النسخة الجديدة تستنى لحد ما التطبيق يقرر يحدّث (عشان ما نكسرش شغل الطالبة).
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const cache = await caches.open(CACHE_VERSION);
    const coreOk = await Promise.all(CORE.map(async u => Boolean(await cache.match(u))));
    // منمسحش الكاش القديم إلا لو النسخة الجديدة كاملة — وإلا نسيبه بديل مؤقت.
    if (!coreOk.every(Boolean)) {
      console.warn('[sw] core files missing, keeping old caches');
      return;
    }
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k)));
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // التنقل بين المسارات: الشبكة الأول (عشان أي نشر جديد يظهر فورًا)،
  // والكاش بديل لما النت يقطع أو الشبكة تتأخر.
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_VERSION);
      const timeout = new Promise(resolve => setTimeout(() => resolve(null), 4000));
      try {
        const net = await Promise.race([fetch(req, { cache: 'no-store' }), timeout]);
        if (net && net.ok) {
          cache.put('./index.html', net.clone());
          return net;
        }
      } catch (err) { /* الشبكة وقعت — نكمل للكاش */ }
      const hit = await cache.match('./index.html');
      if (hit) return hit;
      try { return await fetch(req); } catch (err) {
        return new Response('<h1>التطبيق غير متصل</h1>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      }
    })());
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
