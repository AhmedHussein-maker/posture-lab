/** شاشة الموافقة والخصوصية — تظهر قبل أول دخول. */
import { esc, icon, ar, confirmDialog, toast } from '../ui.js';
import { store } from '../store.js';
import { META } from '../data/curriculum.js';

export function consentScreen() {
  return {
    hideChrome: true,
    title: 'الموافقة والخصوصية',
    body: `
    <div class="consent">
      <div class="consent__logo">ق</div>
      <h1>قبل ما نبدأ</h1>
      <p class="consent__lead">
        ${esc(META.name)} — تطبيق ${esc(META.tagline)}. عشان يتابع تقدمك، لازم يحفظ بيانات استخدام.
        الإشعار ده بيقول بالضبط إيه اللي بيتحفظ وفين.
      </p>

      <div class="consent__list">
        <div class="consent__item">
          <div class="consent__ico">${icon('doc', 18)}</div>
          <div>
            <b>إيه اللي بيتحفظ؟</b>
            <span>الدروس اللي خلصتيها، نتائج أسئلة التدريب، البطاقات اللي حفظتيها، وآخر درس فتحتيه.</span>
          </div>
        </div>
        <div class="consent__item">
          <div class="consent__ico">${icon('shield', 18)}</div>
          <div>
            <b>فين بيتحفظ؟</b>
            <span>على جهازك لوحده دلوقتي. مفيش أي إرسال لخدمة خارجية، ومفيش حساب ولا تسجيل دخول في المرحلة دي.</span>
          </div>
        </div>
        <div class="consent__item">
          <div class="consent__ico">${icon('lock', 18)}</div>
          <div>
            <b>إيه اللي مش بيتجمع؟</b>
            <span>مفيش اسم، ولا بريد، ولا رقم، ولا موقع، ولا صور. ومفيش درجات للمادة هنا.</span>
          </div>
        </div>
        <div class="consent__item">
          <div class="consent__ico">${icon('trash', 18)}</div>
          <div>
            <b>حق الحذف</b>
            <span>من شاشة «تقدمي» ← «حذف بياناتي» تمسحي كل حاجة نهائيًا في أي وقت، من غير سؤال.</span>
          </div>
        </div>
        <div class="consent__item">
          <div class="consent__ico">${icon('info', 18)}</div>
          <div>
            <b>أسئلة التدريب مش أداة القياس</b>
            <span>الأسئلة جوه التطبيق للتدريب بس، مش بتُحتسب في درجة المادة، وبنك القياس القبلي/البعدي منفصل تمامًا عنها.</span>
          </div>
        </div>
      </div>

      <div class="consent__spacer"></div>

      <button class="consent__check" data-action="toggle-check" aria-pressed="false">
        <span class="checkbox" data-check></span>
        <span>قرأت الإشعار، وأوافق على حفظ بيانات الاستخدام على جهازي.</span>
      </button>

      <button class="btn btn--block" data-action="accept" disabled>أوافق وأبدأ</button>
      <button class="linkbtn" data-action="wipe">حذف أي بيانات محفوظة على هذا الجهاز</button>
      <p class="note note--center">نسخة الإشعار ${ar('1.0')} · ${esc(META.name)} ${ar(META.version)}</p>
    </div>`,
    mount(root) {
      let agreed = false;
      const check = root.querySelector('[data-check]');
      const btn = root.querySelector('[data-action="accept"]');
      const toggle = root.querySelector('[data-action="toggle-check"]');

      toggle.addEventListener('click', () => {
        agreed = !agreed;
        check.classList.toggle('is-on', agreed);
        toggle.setAttribute('aria-pressed', String(agreed));
        btn.disabled = !agreed;
      });

      btn.addEventListener('click', async () => {
        await store.acceptConsent();
        location.hash = '#/';
      });

      root.querySelector('[data-action="wipe"]').addEventListener('click', () => {
        confirmDialog({
          title: 'حذف البيانات المحفوظة',
          text: 'هيتمسح أي شيء محفوظ على هذا الجهاز من التطبيق: تقدمك، محفوظاتك، ونتائج أسئلتك.',
          confirmLabel: 'احذفي',
          danger: true,
          onConfirm: async () => {
            await store.resetAll();
            toast('تم حذف كل البيانات المحفوظة');
          }
        });
      });
    }
  };
}
