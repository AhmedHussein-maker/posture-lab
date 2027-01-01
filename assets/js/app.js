/** نقطة التشغيل: موجّه المسارات، هيكل الشاشة، الوضع الليلي، تسجيل service worker. */
import { store } from './store.js';
import { esc, icon } from './ui.js';
import { homeScreen } from './screens/home.js';
import { consentScreen } from './screens/consent.js';
import { unitsScreen, unitScreen, lessonScreen } from './screens/learn.js';
import { activitiesScreen, activityScreen } from './screens/activities.js';
import { quizListScreen, quizScreen } from './screens/quiz.js';
import { settingsScreen } from './screens/settings.js';
import { planScreen } from './screens/plan.js';
import { balanceScreen } from './screens/balance.js';
import { progressScreen } from './screens/progress.js';
import { toolkitScreen } from './screens/toolkit.js';
import { readScreen } from './screens/read.js';
import { measureScreen, measureTestScreen, measureMotivationScreen } from './screens/measure.js';
import { appendixScreen } from './screens/appendix.js';
import { applyLang, translateTree, t } from './i18n.js';
import { usage } from './usage.js';

/* منع المتصفح من استعادة موضع التمرير: الشاشة تبدأ من أولها كل مرة. */
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}

const TABS = [
  { key: 'home', label: 'الرئيسية', icon: 'home', href: '#/' },
  { key: 'units', label: 'الوحدات', icon: 'book', href: '#/units' },
  { key: 'activities', label: 'الأنشطة', icon: 'activities', href: '#/activities' },
  { key: 'quiz', label: 'الاختبار', icon: 'quiz', href: '#/quiz' },
  { key: 'progress', label: 'تقدمي', icon: 'progress', href: '#/progress' }
];

let cleanup = null;

/* شاشات الأقسام اللي يظهر فيها العلامة المائية؛ الدرس والاختبار والقراءة تفضل نضيفة. */
const WM_ROUTES = new Set(['/', '/units', '/activities', '/plan', '/toolkit']);

function resolve(path) {
  if (path === '' || path === '/') return homeScreen();
  if (path === '/consent') return consentScreen();
  if (path === '/units') return unitsScreen();
  if (path === '/activities') return activitiesScreen();
  if (path === '/quiz') return quizListScreen();
  if (path === '/progress') return progressScreen();
  if (path === '/toolkit') return toolkitScreen();
  if (path === '/settings') return settingsScreen();
  if (path === '/plan') return planScreen();
  if (path === '/balance') return balanceScreen();
  if (path === '/appendix') return appendixScreen();
  if (path === '/measure') return measureScreen();
  if (path === '/measure/motivation') return measureMotivationScreen();
  if (path === '/measure/pre') return measureTestScreen('pre');
  if (path === '/measure/post') return measureTestScreen('post');

  let m;
  if ((m = path.match(/^\/unit\/(\d+)$/))) return unitScreen(m[1]);
  if ((m = path.match(/^\/lesson\/(\d+)\/(\d+)$/))) return lessonScreen(m[1], m[2]);
  if ((m = path.match(/^\/activity\/(\d+)$/))) return activityScreen(m[1]);
  if ((m = path.match(/^\/quiz\/(\d+)$/))) return quizScreen(m[1]);
  if ((m = path.match(/^\/test\/(\d+)$/))) return quizScreen(m[1], { gate: true });
  if ((m = path.match(/^\/read\/([a-z]+)$/))) return readScreen(m[1]);
  return homeScreen();
}

/** حجم النص: يُضبط من الإعدادات (١٤/١٦/١٨) على جذر الصفحة فتكبر كل الأحجام معه. */
function applyFontSize() {
  document.documentElement.style.fontSize = `${store.fontSize()}px`;
}

/* لون التطبيق: أزرق (الافتراضي) / أخضر / أحمر-بينك. كل ثيم عنده قيم فاتحة وغامقة. */
const ACCENT_THEME_COLOR = {
  blue:  { light: '#F3F7FC', dark: '#0A1420' },
  green: { light: '#F4FAF6', dark: '#08150F' },
  red:   { light: '#FEF5F7', dark: '#150A0F' }
};

function applyAccent() {
  document.documentElement.setAttribute('data-accent', store.accent());
}

function applyTheme() {
  const saved = store.theme();
  const dark = saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  applyAccent();
  const meta = document.querySelector('meta[name="theme-color"]');
  const pair = ACCENT_THEME_COLOR[store.accent()] || ACCENT_THEME_COLOR.blue;
  if (meta) meta.setAttribute('content', dark ? pair.dark : pair.light);
}
window.applyThemeNow = applyTheme;
window.applyLangNow = () => { applyLang(store.lang()); render(); };

function renderAppbar(screen) {
  const bar = document.getElementById('appbar');
  const nav = document.getElementById('tabbar');
  if (screen.hideChrome) {
    bar.style.display = 'none';
    nav.style.display = 'none';
    return;
  }
  bar.style.display = '';
  nav.style.display = '';

  const a = screen.appbar || { title: screen.title || '' };
  const back = a.back ? `<a class="icon-btn" href="${a.back}" aria-label="رجوع">${icon('chevronRight', 20)}</a>` : '';
  const logo = a.logo ? `<div class="appbar__logo">${esc(a.logo)}</div>` : '';
  const langBtn = `<button class="icon-btn lang-btn" data-action="toggle-lang" aria-label="Language">${store.lang() === 'en' ? 'ع' : 'EN'}</button>`;
  // مدخل الإعدادات ظاهر في شريط كل الشاشات: مكان تغيير اللون واللغة لازم يتلاقى بسهولة.
  const here = location.hash.replace(/^#/, '') || '/';
  const gear = (here !== '/settings' && here !== '/consent' && !screen.hideChrome)
    ? `<a class="icon-btn" href="#/settings" aria-label="الإعدادات" title="الإعدادات">${icon('gear', 20)}</a>`
    : '';
  const actions = (a.actions || []).map(x => {
    if (x.text) return `<span class="${x.cls || 'chip chip--sm'}" ${x.id ? `id="${x.id}"` : ''}>${esc(x.text)}</span>`;
    return `<button class="icon-btn ${x.on ? 'is-on' : ''}" data-action="${x.action}" aria-label="${esc(x.label || '')}">${icon(x.icon, 20)}</button>`;
  }).join('');

  bar.innerHTML = `${back}${logo}<div class="appbar__titles">
      <div class="appbar__title"${a.titleAr ? ' data-ar-content dir="rtl"' : ''}>${esc(a.title || '')}</div>
      ${a.sub ? `<div class="appbar__sub"${a.subAr ? ' data-ar-content dir="rtl"' : ''}>${esc(a.sub)}</div>` : ''}
    </div><div class="appbar__actions">${gear}${actions}${langBtn}</div>`;

  const langEl = bar.querySelector('[data-action="toggle-lang"]');
  if (langEl) langEl.addEventListener('click', async () => {
    await store.setLang(store.lang() === 'en' ? 'ar' : 'en');
    applyLang(store.lang());
    render();
  });

  bar.querySelectorAll('[data-action="toggle-theme"]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const now = document.documentElement.getAttribute('data-theme') === 'dark';
      await store.setTheme(now ? 'light' : 'dark');
      applyTheme();
      render();
    });
  });
}

function renderTabs(screen) {
  const nav = document.getElementById('tabbar');
  if (screen.hideChrome) return;
  nav.innerHTML = TABS.map(t => `<a class="tab ${screen.tab === t.key ? 'is-active' : ''}" href="${t.href}">
      <span class="tab__ico">${icon(t.icon, 21)}</span>
      <span>${t.label}</span>
    </a>`).join('');
}

/* التثبيت على الشاشة الرئيسية: بنحتفظ بحدث المتصفح عشان زرار التثبيت في الرئيسية يستخدمه. */
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  window.__deferredInstall = e;
  document.dispatchEvent(new CustomEvent('installable'));
});

function render() {
  if (cleanup) { try { cleanup(); } catch (e) {} cleanup = null; }

  const path = location.hash.replace(/^#/, '') || '/';

  // بوابة الموافقة: لا دخول قبل الإشعار
  if (!store.hasConsent() && path !== '/consent') {
    location.hash = '#/consent';
    return;
  }

  // اللغة تُطبَّق قبل بناء الشاشة: الأرقام في الواجهة الإنجليزية تُبنى لاتينية من أول مرة.
  applyLang(store.lang());
  applyFontSize();

  usage.screen(path);

  const screen = resolve(path);
  const view = document.getElementById('view');
  document.title = store.lang() === 'en'
    ? (screen.title ? `${t(screen.title)} · Qawami Sah` : 'Qawami Sah')
    : (screen.title ? `${screen.title} · قوامي صح` : 'قوامي صح');

  document.body.classList.toggle('wm-on', WM_ROUTES.has(path));
  renderAppbar(screen);
  renderTabs(screen);
  view.innerHTML = screen.body || '';
  view.scrollTop = 0;
  window.scrollTo(0, 0);

  applyLang(store.lang());
  if (store.lang() === 'en') translateTree(document.body);

  if (typeof screen.mount === 'function') {
    try { screen.mount(view); } catch (e) { console.error('[mount]', e); }
  }
  if (store.lang() === 'en') translateTree(document.body);
  cleanup = screen.cleanup || null;
}

/** إشعار «تم إصلاح ترتيب الوحدات» — مرة واحدة، ويقفل بزرار. */
function showRepairNotice(count) {
  if (document.getElementById('plRepairNotice')) return;
  const box = document.createElement('div');
  box.id = 'plRepairNotice';
  box.setAttribute('dir', 'rtl');
  box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:78px;z-index:9998;background:#1d6fd4;color:#fff;border-radius:14px;padding:14px 16px;line-height:1.8;box-shadow:0 10px 26px rgba(0,0,0,.2)';
  box.innerHTML = '<div style="font-weight:700;margin-bottom:4px">تم إصلاح ترتيب الوحدات</div>'
    + '<div style="font-size:0.9375rem">الوحدات اللي كانت اتفتحت قبل اكتمال دروسها رجعت لترتيبها (' + count + ' وحدة). دروسك المكتملة زي ما هي.</div>'
    + '<button id="plRepairClose" style="margin-top:10px;background:#fff;color:#1d6fd4;border:0;border-radius:10px;padding:8px 20px;font:inherit;font-weight:700">تمام</button>';
  document.body.appendChild(box);
  const btn = box.querySelector('#plRepairClose');
  if (btn) btn.addEventListener('click', () => box.remove());
}

async function boot() {
  await store.init();

  // إصلاح تلقائي لمرة واحدة: لو وحدات اتفتحت قبل اكتمال دروسها (أثر محاولات قديمة)،
  // يتصلح الترتيب مرة واحدة عند أول فتح بعد التحديث، ويظهر إشعار واضح.
  try {
    const ORDER_KEY = 'pl-order-fixed-v1';
    if (store.hasConsent() && !localStorage.getItem(ORDER_KEY)) {
      const issues = store.unitOrderIssues();
      localStorage.setItem(ORDER_KEY, new Date().toISOString());
      if (issues.length) {
        const r = await store.repairUnitOrder();
        showRepairNotice(r.cleared.length);
      }
    }
  } catch (e) { /* التخزين مقفول — نكمل عادي */ }
  usage.start();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') usage.end(); else usage.start();
  });
  window.addEventListener('pagehide', () => usage.end());
  applyTheme();
  applyFontSize();
  window.addEventListener('hashchange', render);
  render();

  if ('serviceWorker' in navigator) {
    // الـSW بقى بيفعّل نفسه فورًا (skipWaiting) وبيمسك الصفحات (clients.claim)،
    // وindex.html هو اللي بيعمل reload واحد عند controllerchange.
    // هنا بس نسجّل ونطلب فحص تحديث عند الرجوع للتطبيق.
    let reg = null;
    const checkUpdate = () => { if (reg) reg.update().catch(() => {}); };

    // تخزين دائم: من غير كده المتصفح ممكن يمسح كاش التطبيق لو المساحة ضاقت.
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persisted()
        .then(p => (p ? null : navigator.storage.persist()))
        .catch(() => {});
    }

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkUpdate();
    });

    window.addEventListener('load', async () => {
      try {
        reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
        await reg.update();
      } catch (err) {
        console.warn('[sw]', err);
      }
    });
  }
  // حماية من نسخة قديمة متخزنة: رقم البناء اللي في sw.js المنشور لازم يطابق رقم
  // البناء اللي الكود الشغال نفسه شايله. لو اختلفوا يبقى الكاش بيخدم ملفات JS قديمة
  // حتى لو رقم البناء في الإعدادات جديد — نمسح الكاش والـSW ونعيد الفتح مرة واحدة.
  const BUILD = String(CONFIG.buildId || '');
  const GUARD = 'pl-build-guard';
  async function checkBuildMatch() {
    try {
      const last = Number(localStorage.getItem(GUARD) || 0);
      if (Date.now() - last < 60000) return;
      // المقارنة مع نسخة config.js اللي على السيرفر (مش sw.js): لو السيرفر لسه
      // بيخدم نفس النسخة اللي شغالة، مفيش حاجة نعملها — كده مفيش إعادة تحميل متكررة
      // وقت ما السيرفر بيتأخر في نشر نسخة جديدة.
      const res = await fetch('./assets/js/config.js', { cache: 'no-store' });
      if (!res.ok) return;
      const m = (await res.text()).match(/buildId:\s*'([^']+)'/);
      if (!m || !BUILD) return;
      if (m[1].toLowerCase() === BUILD.toLowerCase()) return;
      localStorage.setItem(GUARD, String(Date.now()));
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r => r.unregister()));
      }
      if (window.caches) {
        const keys = await caches.keys();
        await Promise.all(keys.map(k => caches.delete(k)));
      }
      location.replace(location.pathname + '?fresh=1&t=' + Date.now());
    } catch (e) { /* مفيش شبكة — نكمل عادي */ }
  }
  setTimeout(checkBuildMatch, 1500);
}

boot();
