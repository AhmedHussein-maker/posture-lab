/** الإعدادات: نسبة النجاح في اختبار نهاية الوحدة، والمظهر. */
import { ar, pct, esc, icon } from '../ui.js';
import { store, completedCount } from '../store.js';
import { CONFIG } from '../config.js';

/**
 * الإصدار ورقم البناء: أرقام لاتينية في اللغتين.
 * السبب: الأرقام العربية الهندية بتتقرأ بالعكس (٥٤ تبان ٤٥)، وده لخبط الدكتور في مراجعة الإصدار.
 * باقي أرقام التطبيق بتفضل عربية هندية في الواجهة العربية زي ما هي.
 */
function versionText() {
  return String(CONFIG.appVersion);
}
function buildText(num) {
  // رقم البناء لوحده (أرقام لاتينية في اللغتين) — الكلمة العربية في خانة مستقلة
  // عشان السطر ما يبقاش خليط عربي/لاتيني يتقرأ بالعكس.
  return String(num || CONFIG.buildId).replace(/^v/i, '');
}
/** رقم البناء الحقيقي من ملف الـ service worker المنشور — مصدر واحد للحقيقة. */
function deployedBuild() {
  return fetch('sw.js', { cache: 'no-store' })
    .then(r => r.text())
    .then(t => { const m = t.match(/CACHE_VERSION\s*=\s*'([^']+)'/); return m ? m[1].replace(/^posture-lab-v/, '') : null; })
    .catch(() => null);
}

export function settingsScreen() {
  const threshold = store.passThreshold();
  const theme = store.theme();
  const en = store.lang() === 'en';

  return {
    tab: null,
    title: 'الإعدادات',
    appbar: { title: 'الإعدادات', sub: 'تخصيص التطبيق', back: '#/progress' },
    body: `
      <div class="card" style="margin-top:6px">
        <div class="set-row">
          <span class="set-row__k">اللغة</span>
          <div class="seg seg--sm">
            <button class="seg__b ${!en ? 'is-on' : ''}" data-lang-opt="ar">العربية</button>
            <button class="seg__b ${en ? 'is-on' : ''}" data-lang-opt="en">English</button>
          </div>
        </div>
        <div class="set-row">
          <span class="set-row__k">لون التطبيق</span>
          <div class="seg seg--sm">
            <button class="seg__b accent-b ${store.accent() === 'blue' ? 'is-on' : ''}" data-accent-opt="blue"><span class="sw sw--blue"></span>أزرق</button>
            <button class="seg__b accent-b ${store.accent() === 'green' ? 'is-on' : ''}" data-accent-opt="green"><span class="sw sw--green"></span>أخضر</button>
            <button class="seg__b accent-b ${store.accent() === 'red' ? 'is-on' : ''}" data-accent-opt="red"><span class="sw sw--red"></span>أحمر</button>
          </div>
        </div>
        <p class="note" style="margin-top:10px">الاختيار بيغيّر ألوان التطبيق كلها ويفضل محفوظًا بعد إغلاق التطبيق. النصوص بنفس الوضوح في التلاتة.</p>
      </div>

      <div class="card version">
        <div class="version__row">
          <span class="version__k">الإصدار</span>
          <span class="version__v" dir="ltr" id="appVersion">${esc(versionText())}</span>
        </div>
        <div class="version__row">
          <span class="version__k">البناء</span>
          <span class="version__v" dir="ltr"><span id="buildVal">${esc(buildText())}</span></span>
        </div>
        <div class="version__row">
          <span class="version__k">تاريخ البناء</span>
          <span class="version__v" dir="rtl">${esc(en ? CONFIG.buildDateEn : CONFIG.buildDate)}</span>
        </div>
        <p class="note" style="margin-top:10px">هذا هو الإصدار العامل على الجهاز الآن. التطبيق يتحدّث تلقائيًا: النسخة الجديدة تتنزّل في الخلفية وتُفعّل عند وصولك للشاشة الرئيسية، ولا يُقاطع درسًا أو اختبارًا مفتوحًا.</p>
        <button class="btn btn--ghost btn--block" data-action="force-update" style="margin-top:10px">تحديث إجباري لأحدث نسخة</button>
      </div>

      <div class="card" style="margin-top:6px">
        <div class="card__title">نسبة النجاح في اختبار الوحدة</div>
        <p style="font-size:0.875rem;line-height:1.85;color:var(--muted)">
          أقل نسبة تُعدّ نجاحًا في اختبار نهاية الوحدة. النجاح شرط لفتح الوحدة التالية.
        </p>
        <div class="stepper">
          <button class="stepper__btn" data-step="-5" aria-label="تقليل النسبة">−</button>
          <div class="stepper__val"><span id="thVal">${pct(threshold)}</span><span class="stepper__k">الحد الحالي</span></div>
          <button class="stepper__btn" data-step="5" aria-label="زيادة النسبة">+</button>
        </div>
        <p class="note" style="margin-top:10px">
          من ${pct(50)} إلى ${pct(100)} بخطوات ${pct(5)}. التغيير لا يقفل وحدة نجحتِ فيها بالفعل، ولا يفتح وحدة لم تُجتز.
        </p>
      </div>

      <div class="card">
        <div class="card__title">المظهر</div>
        <div class="seg">
          <button class="seg__b ${theme === null ? 'is-on' : ''}" data-theme-opt="auto">إعداد الجهاز</button>
          <button class="seg__b ${theme === 'light' ? 'is-on' : ''}" data-theme-opt="light">نهاري</button>
          <button class="seg__b ${theme === 'dark' ? 'is-on' : ''}" data-theme-opt="dark">ليلي</button>
        </div>
      </div>

      <div class="card">
        <div class="card__title">حجم النص</div>
        <div class="seg">
          <button class="seg__b ${store.fontSize() === 14 ? 'is-on' : ''}" data-fs="14">صغير</button>
          <button class="seg__b ${store.fontSize() === 16 ? 'is-on' : ''}" data-fs="16">عادي</button>
          <button class="seg__b ${store.fontSize() === 18 ? 'is-on' : ''}" data-fs="18">كبير</button>
        </div>
        <p class="note" style="margin-top:10px">الحجم الافتراضي ١٦، والتطبيق يكبّر كل النصوص مع الاختيار.</p>
      </div>

      <div class="card">
        <div class="card__title">ترتيب الوحدات</div>
        <p style="font-size:0.875rem;line-height:1.85;color:var(--muted)">
          لو وحدة اتفتحت قبل ما دروسها تكمّل (من محاولة اختبار قديمة)، هنا ترجع الأمور لترتيبها:
          يتشال اجتياز اختبار الوحدات الناقصة، والدروس المكتملة تفضل زي ما هي.
        </p>
        <div class="btn-row" style="margin-top:12px">
          <button class="btn btn--ghost btn--block" data-action="fix-order">إصلاح ترتيب الوحدات</button>
        </div>
        <div id="orderFixPanel" hidden></div>
      </div>

      <div class="card">
        <div class="card__title">بياناتك</div>
        <p style="font-size:0.875rem;line-height:1.85;color:var(--muted)">
          كل شيء محفوظ على جهازك وحده. للحذف النهائي: شاشة «تقدمي» ← «حذف بياناتي».
        </p>
        <div class="btn-row" style="margin-top:12px">
          <a class="btn btn--ghost btn--block" href="#/progress">${icon('progress', 16)} تقدمي والبيانات</a>
        </div>
      </div>

      <div class="callout">
        <div class="callout__label">ليه الاختبار إلزامي؟</div>
        <p>كل وحدة في الكتاب مبنية على اللي قبلها. اختبار نهاية الوحدة بيتأكد إن الأساس ثابت قبل الانتقال، والرجوع للوحدة بعد الرسوب مقصود: مراجعة اللي أخطأتِ فيه أهم من إنك تكملي.</p>
      </div>

      <p class="note note--center">الإعدادات محفوظة على جهازك مع باقي بياناتك.</p>
    `,
    mount(root) {
      // رقم البناء المعروض = رقم النسخة المنشورة فعليًا (sw.js)، مش ثابت في الكود
      const buildEl = root.querySelector('#buildVal');
      if (buildEl) deployedBuild().then(n => { if (n) buildEl.textContent = buildText(n); });

      const valEl = root.querySelector('#thVal');
      root.querySelectorAll('[data-step]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const next = store.passThreshold() + Number(btn.dataset.step);
          if (next < 50 || next > 100) return;
          await store.setPassThreshold(next);
          if (valEl) valEl.textContent = pct(store.passThreshold());
        });
      });

      const updBtn = root.querySelector('[data-action="force-update"]');
      if (updBtn) updBtn.addEventListener('click', () => {
        const base = location.href.split('?')[0].split('#')[0];
        location.replace(base + '?fresh=1');
      });

      const fixBtn = root.querySelector('[data-action="fix-order"]');
      const panel = root.querySelector('#orderFixPanel');
      if (fixBtn && panel) {
        fixBtn.addEventListener('click', () => {
          const issues = store.unitOrderIssues();
          panel.hidden = false;
          if (!issues.length) {
            panel.innerHTML = '<p class="note" style="margin-top:12px">كل الوحدات في ترتيبها الصح — مفيش حاجة تتصلح.</p>';
            return;
          }
          const list = issues.map(i => `<li>الوحدة ${ar(i.unitId)} — دروس مكتملة ${ar(i.done)} من ${ar(i.total)} — هيتشال اجتياز اختبارها وهتتقفل لحد ما الدروس تكمّل.</li>`).join('');
          panel.innerHTML = `
            <div class="callout" style="margin-top:12px">
              <div class="callout__label">اللي هيتغير</div>
              <ul style="margin:8px 0 0;padding-inline-start:18px;line-height:1.9">${list}</ul>
              <p style="margin-top:8px">الدروس المكتملة (${ar(completedCount())}) هتفضل زي ما هي، وسجل المحاولات هيفضل، ومفيش أي درس هيتشال.</p>
            </div>
            <div class="btn-row">
              <button class="btn btn--block" data-action="fix-order-confirm">تأكيد الإصلاح</button>
              <button class="btn btn--ghost" data-action="fix-order-cancel">إلغاء</button>
            </div>`;
        });
        panel.addEventListener('click', async e => {
          if (e.target.closest('[data-action="fix-order-confirm"]')) {
            const r = await store.repairUnitOrder();
            panel.innerHTML = `<p class="note" style="margin-top:12px">تم الإصلاح: اتشال اجتياز ${ar(r.cleared.length)} وحدة (${r.cleared.map(n => ar(n)).join('، ')})، والدروس المكتملة (${ar(r.lessonsKept)}) فضلت زي ما هي.</p>
              <div class="btn-row"><a class="btn btn--block" href="#/units">الوحدات</a></div>`;
          } else if (e.target.closest('[data-action="fix-order-cancel"]')) {
            panel.hidden = true; panel.innerHTML = '';
          }
        });
      }

      root.querySelectorAll('[data-fs]').forEach(btn => {
        btn.addEventListener('click', async () => {
          await store.setFontSize(Number(btn.dataset.fs));
          document.documentElement.style.fontSize = `${store.fontSize()}px`;
          root.querySelectorAll('[data-fs]').forEach(b => b.classList.toggle('is-on', b === btn));
        });
      });

      root.querySelectorAll('[data-lang-opt]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const next = btn.dataset.langOpt;
          if (next === store.lang()) return;
          await store.setLang(next);
          if (window.applyLangNow) { window.applyLangNow(); return; }
          location.reload();
        });
      });

      root.querySelectorAll('[data-accent-opt]').forEach(btn => {
        btn.addEventListener('click', async () => {
          await store.setAccent(btn.dataset.accentOpt);
          root.querySelectorAll('[data-accent-opt]').forEach(b => b.classList.toggle('is-on', b === btn));
          if (window.applyThemeNow) window.applyThemeNow();
        });
      });

      root.querySelectorAll('[data-theme-opt]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const opt = btn.dataset.themeOpt;
          await store.setTheme(opt === 'auto' ? null : opt);
          root.querySelectorAll('[data-theme-opt]').forEach(b => b.classList.toggle('is-on', b === btn));
          if (window.applyThemeNow) window.applyThemeNow();
        });
      });
    }
  };
}
