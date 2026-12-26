/**
 * طبقة اللغة: العربية (الافتراضي) والإنجليزية للواجهة فقط.
 * محتوى الكتاب (نصوص الدروس، عناوينها، الأسئلة والخيارات والشرح، الجداول)
 * لا يُترجم أبدًا: أي عنصر عليه data-ar-content يُترك كما هو ويبقى RTL.
 */
export const LANGS = ['ar', 'en'];

const T = {
  /* التنقل والهيكل */
  'الرئيسية': 'Home', 'الوحدات': 'Units', 'الأنشطة': 'Activities', 'الاختبار': 'Quiz',
  'تقدمي': 'Progress', 'الإعدادات': 'Settings', 'حقيبة الأدوات': 'Toolkit',
  'قوامي صح': 'Qawami Sah', 'بنك الأنشطة': 'Activity bank', 'بنك الأسئلة': 'Question bank',
  'الموافقة والخصوصية': 'Consent & privacy',
  /* أزرار عامة */
  'رجوع': 'Back', 'حفظ': 'Save', 'احفظ البطاقة': 'Save card', 'حفظ البطاقة': 'Save card',
  'محفوظة في بطاقاتك — إزالة': 'Saved — remove', 'تم حفظ البطاقة': 'Card saved',
  'أُزيلت من المحفوظات': 'Removed from saved', 'إلغاء': 'Cancel', 'تأكيد': 'Confirm',
  'احذف': 'Delete', 'احذف نهائيًا': 'Delete permanently', 'حذف البيانات المحفوظة': 'Delete saved data',
  'حذف كل بياناتي': 'Delete all my data', 'تم حذف كل البيانات المحفوظة': 'All saved data deleted',
  'تم تصدير نسخة من بياناتك': 'Your data copy was exported',
  'هيتمسح أي شيء محفوظ على هذا الجهاز من التطبيق: تقدمك، محفوظاتك، ونتائج أسئلتك.':
    'This deletes everything saved on this device: your progress, saved cards, and quiz results.',
  /* الوحدات والدروس */
  'مقفلة': 'Locked', 'جارٍ': 'Current', 'اللي بعدها': 'Next unit', 'وينهي المقرر': 'Finishes the course',
  'ابدأ اختبار الوحدة': 'Start unit test', 'معاينة الاختبار': 'Preview test',
  'خيارات الوحدة': 'Unit options', 'تعليم الوحدة كاملة': 'Mark whole unit done',
  'علّم كل الدروس': 'Mark all lessons', 'تم تعليم الوحدة كمكتملة': 'Unit marked complete',
  'حالة الدرس': 'Lesson status', 'تم إكمال الدرس — إلغاء': 'Completed — undo',
  'علّم الدرس كمكتمل': 'Mark lesson complete', 'السابق': 'Previous', 'التالي': 'Next',
  'تم تسجيل الدرس كمكتمل': 'Lesson marked complete', 'أُلغي إكمال الدرس': 'Lesson completion undone',
  'من الكتاب': 'From the book', 'حركة الدرس': 'Lesson motion', 'حركة النشاط': 'Activity motion',
  'الأهداف': 'Objectives', 'أهداف الوحدة': 'Unit objectives', 'الدروس': 'Lessons',
  'بطاقات مرتبطة': 'Linked cards', 'البنك كله': 'Whole bank', 'أدوات جاهزة من الكتاب': 'Ready tools from the book',
  'ما يضيفه التطبيق': 'What the app adds', 'خارج الوحدات': 'Beyond the units',
  'الوضع الليلي': 'Dark mode', 'تخصيص التطبيق': 'App preferences', 'تقليل النسبة': 'Decrease',
  /* الدرس/الصوت */
  'اسمع الدرس': 'Listen to the lesson', 'تشغيل': 'Play', 'إيقاف': 'Stop',
  'يُقرأ بصوت عربي من جهازك، بلا إنترنت وبلا إرسال النص لأي مكان':
    'Read aloud with a clear Arabic voice — works offline, nothing is sent anywhere',
  'القراءة الصوتية غير مدعومة في هذا المتصفح. جرّبي متصفح أحدث (Chrome أو Safari).':
    'Audio playback is not supported in this browser. Try a newer browser (Chrome or Safari).',
  'مفيش صوت عربي مثبَّت على جهازك. من إعدادات الجهاز: اللغة والإدخال ← تحويل النص لكلام ← ثبّتي صوت عربي.':
    'The lesson audio file could not be loaded. Check your connection and try again.',
  'خلص الدرس. تقدر تسمعه تاني في أي وقت.': 'Lesson finished. You can listen again any time.',
  'حصل خطأ في التشغيل — جرّبي تاني.': 'Playback error — please try again.',
  'متصفحك رفض تشغيل الصوت — جرّبي تاني أو افتحي التطبيق في كروم.':
    'Your browser blocked playback — try again, or open the app in Chrome.',
  'مفيش صوت عربي على الجهاز': 'Audio unavailable', 'القراءة الصوتية غير مدعومة': 'Audio not supported',
  'بيقرأ دلوقتي…': 'Playing…', 'اتوقف. تقدر تكمل في أي وقت.': 'Stopped. You can resume any time.',
  'الصوت': 'Voice',
  /* الوسائط */
  'فيديو': 'Video', 'صورة': 'Image', 'قيد الاستكمال': 'Pending', 'الوسائط': 'Media',
  'مكان محجوز للوسائط': 'Media placeholder', 'صورة مؤقتة': 'Temporary image', 'صورة الكتاب': 'Book image',
  'بلا صورة بعد': 'No image yet', 'تُستبدل': 'To be replaced', 'مكان محجوز لصورة الحركة': 'Image placeholder',
  'تُضاف صورة/فيديو الحركة هنا في مرحلة المحتوى': 'Motion photo/video goes here',
  'الصورة والفيديو هيُضافوا في مرحلة المحتوى — المكان جاهز': 'Photo/video will be added here',
  'تشغيل الفيديو': 'Play video', 'الفيديو قيد الاستكمال': 'Video pending',
  /* الأنشطة */
  'الكل': 'All', 'كل الأعمار': 'All ages', 'بحث': 'Search', 'ابحث باسم النشاط أو الأداة': 'Search by activity or tool',
  'الهدف': 'Goal', 'العمر': 'Age', 'الزمن': 'Time', 'الأدوات': 'Tools', 'الخطوات': 'Steps',
  'الأمان': 'Safety', 'التقويم': 'Assessment', 'التدرج': 'Progression', 'سنوات': 'years',
  'الخطوات': 'Steps',
  /* الاختبار */
  'تحقق من الإجابة': 'Check answer', 'عرض النتيجة': 'Show result', 'السؤال التالي': 'Next question',
  'إجابة صحيحة': 'Correct answer', 'الإجابة الصحيحة: ': 'Correct answer: ',
  'نهاية الوحدة': 'End of unit', 'أسئلة الوحدة': 'Unit questions', 'الأولى': 'First',
  'اختبار إلزامي لفتح الوحدة التالية': 'Required to unlock the next unit',
  'أسئلة تدريب داخل المقرر · لا تُحتسب في درجة المادة': 'Practice questions · not counted toward your grade',
  'تدريب وتصحيح فوري · لا تُحتسب في درجة المادة': 'Practice with instant feedback · not counted toward your grade',
  'مستوى مطمئن — راجعي الأسئلة التي أخطأت فيها فقط.': 'Good level — review only the questions you missed.',
  'راجعي صفحات الكتاب المشار إليها في التلميحات، ثم أعيدي المحاولة.':
    'Review the book pages in the hints, then try again.',
  'لم تحلي أسئلة بعد': 'No questions answered yet', ' · لم تُحل بعد': ' · not answered yet',
  ' · أفضل نتيجة ': ' · best score ',
  /* تقدمي */
  'شعبة رياض الأطفال · الترم الثاني': 'Kindergarten section · Spring term',
  /* حقيبة الأدوات */
  'المقدمة وأهداف التعلم المجمّعة': 'Introduction & learning objectives',
  'مكتبة مرجعية': 'Reference library', 'المراجع': 'References',
  'ملاحق الكتاب كأدوات عمل · ص ١٠٢–١١٠': 'Book annexes as working tools',
  'المصدر': 'Source', 'رجوع لحقيبة الأدوات': 'Back to toolkit',
  /* أدوات */
  'قائمة ملاحظة القوام': 'Posture observation checklist', 'سجل المتابعة': 'Follow-up record',
  'نموذج التحويل': 'Referral form', 'نشرة الأهل': 'Parents bulletin', 'نموذج خطة النشاط': 'Activity plan form',
  'بنك الأسئلة والحالات': 'Question & case bank', 'قائمة المصطلحات عربي/إنجليزي': 'Glossary (AR/EN)',
  'قائمة الأنشطة مصنفة بالعمر': 'Activities by age', 'نماذج التشوهات وطرق علاجها': 'Deformity models & treatment',
  'قراءة قبل المقرر': 'Pre-course reading', 'أداة عمل': 'Working tool', 'مرجع': 'Reference',

  /* إضافات: عناوين وشاشات */
  'المحاولة': 'Attempt', 'تلميح': 'Hint', 'شرح الإجابة يظهر بعد التحقق': 'The explanation appears after you check',
  'الهدف': 'Goal', 'الزمن': 'Time', 'الخطوات': 'Steps', 'الأدوات': 'Tools',
  'تحقق': 'Check', 'النتيجة': 'Result', 'التالي': 'Next', 'رجوع': 'Back',
  'من الكتاب': 'From the book', 'نص الدرس': 'Lesson text',
  'صفحة': 'Page', 'درسًا مكتملًا في المقرر': 'lessons completed in the course',
  'أكملت': 'Completed', 'بطاقات نشاط': 'activity cards',
  'الوضع الليلي': 'Dark mode', 'الوضع النهاري': 'Light mode',
  'أفضل نتيجة': 'Best score', 'اختبار الوحدة': 'Unit test',
  'الأسئلة': 'Questions', 'إجابة': 'Answer', 'إجابات': 'Answers'
,
  'قراءة فقط': 'Reading only', 'للاطلاع': 'For reference', 'قراءة سريعة': 'Quick read', 'أدوات عمل': 'Working tools'
};

/* أنماط للنصوص المتغيّرة (أرقام/عدّادات) */
const P = [
  [/^الوحدة\s+(\d+)$/, 'Unit $1'],
  [/^الدرس\s+(\d+)$/, 'Lesson $1'],
  [/^اختبار الوحدة\s+(\d+)$/, 'Unit $1 test'],
  [/^اختبار نهاية الوحدة\s+(\d+)$/, 'Unit $1 final test'],
  [/^الوحدة\s+(\d+)\s*·\s*ص\s*([\d–-]+)\s*·\s*(\d+)\s*دقائق$/, 'Unit $1 · p. $2 · $3 min'],
  [/^الوحدة\s+(\d+)\s*·\s*ص\s*([\d–-]+)$/, 'Unit $1 · p. $2'],
  [/^ص\s+([\d–-]+)$/, 'p. $1'],
  [/^(\d+)\s*أسئلة\s*·\s*تصحيح فوري$/, '$1 questions · instant feedback'],
  [/^(\d+)\s*أسئلة من\s*(\d+)\s*·\s*النجاح\s*(\d+)٪$/, '$1 of $2 questions · pass mark $3%'],
  [/^(\d+)\s*وحدات\s*·\s*(\d+)\s*درسًا\s*·\s*ص\s*([\d–-]+)$/, '$1 units · $2 lessons · p. $3'],
  [/^(\d+)\s*دروس$/, '$1 lessons'],
  [/^(\d+)\s*دقائق$/, '$1 min'],
  [/^السؤال\s+(\d+)$/, 'Question $1'],
  [/^(\d+)\s*بطاقة نشاط$/, '$1 activity cards'],
  [/^(\d+)\s*بطاقة$/, '$1 cards'],
  [/^(\d+)\s*من\s*(\d+)$/, '$1 of $2'],
  [/^(\d+)٪$/, '$1%'],
  [/^الدرس (\d+) · (.+)$/, 'Lesson $1 · $2'],
  [/^الوحدة (\d+) · ص ([\d–-]+) · (\d+) دقائق$/, 'Unit $1 · p. $2 · $3 min'],
  [/^ص ([\d–-]+) · الوحدة (\d+) — (.+)$/, 'p. $1 · Unit $2 — $3'],
  [/^صفحة (\d+) من (\d+) درسًا مكتملًا في المقرر\.$/, 'Page $1 of $2 lessons completed in the course.'],
  [/^(\d+) أسئلة · (\d+) دقائق$/, '$1 questions · $2 min'],
  [/^(\d+):(\d+)$/, '$1:$2'],
  [/^مفيش صوت عربي.*$/, 'Lesson audio is not available right now. Check your connection and try again.'],
  [/^موضع المعلومة في الكتاب: ص ([\d–-]+)$/, 'Book reference: p. $1'],
  [/^الوحدة (\d+) · ص ([\d–-]+)$/, 'Unit $1 · p. $2'],
  [/^اختبار الوحدة (\d+) · (.+)$/, 'Unit $1 test · $2'],
  [/^الوحدة (\d+)$/, 'Unit $1']
];

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export function toLatinDigits(s) {
  return String(s).replace(/[٠-٩]/g, d => String(AR_DIGITS.indexOf(d)));
}
export function toArabicDigits(s) {
  return String(s).replace(/[0-9]/g, d => AR_DIGITS[Number(d)]);
}

function norm(raw) {
  return String(raw).replace(/[\u200e\u200f\u061c]/g, '').replace(/\s+/g, ' ').trim();
}

function translateString(raw) {
  const key = norm(raw);
  if (!key) return raw;
  if (T[key]) return T[key];
  const latin = toLatinDigits(key);
  for (const [re, rep] of P) {
    if (re.test(latin)) return latin.replace(re, rep);
  }
  return raw;
}

export function t(s) { return translateString(String(s)); }

const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'svg', 'path', 'circle']);
const ATTRS = ['placeholder', 'aria-label', 'title'];

export function translateTree(root) {
  if (!root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode(node) {
      if (node.nodeType === 1) {
        if (node.hasAttribute && node.hasAttribute('data-ar-content')) return NodeFilter.FILTER_REJECT;
        if (node.tagName && (SKIP_TAGS.has(node.tagName) || SKIP_TAGS.has(node.tagName.toUpperCase()))) return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const texts = [];
  while (walker.nextNode()) {
    const n = walker.currentNode;
    if (n.nodeType === 3) texts.push(n);
    else if (n.nodeType === 1) ATTRS.forEach(a => { if (n.hasAttribute(a)) n.setAttribute(a, translateString(n.getAttribute(a))); });
  }
  texts.forEach(n => {
    const t = translateString(n.nodeValue);
    if (t !== n.nodeValue) n.nodeValue = t;
  });
}

export function applyLang(lang) {
  const en = lang === 'en';
  document.documentElement.setAttribute('lang', en ? 'en' : 'ar');
  document.documentElement.setAttribute('dir', en ? 'ltr' : 'rtl');
  document.documentElement.classList.toggle('lang-en', en);
}
