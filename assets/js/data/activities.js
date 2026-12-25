/**
 * بنك الأنشطة — ٢١ بطاقة مستخرجة من الكتاب.
 * المصادر: جدول بنك الأنشطة (ص ٨١)، جدول الألعاب القصيرة (ص ٨٧)،
 * الخطط الثلاث النموذجية (ص ٨٤–٨٥)، وقائمة الأنشطة بالعمر (ملحق ح).
 *
 * حالة كل بطاقة:
 *  - complete: الخطوات والتقويم والأمان من الكتاب نصًّا (٣ بطاقات).
 *  - book:     الخطوات من نص الكتاب، وينقص التقويم (٢).
 *  - pending:  الهدف والعمر والأدوات والأمان فقط؛ الخطوات والتقويم
 *              تُستكمل من تاسك المحتوى وتُعرض على الدكتور بطاقة بطاقة
 *              قبل إدخالها التطبيق. لا تُملأ هنا بتأليف.
 * القيم المعلّمة estimated:true مأخوذة من قاعدة الفصل (ص ٨٠: النشاط من
 * ١٠ إلى ٢٠ دقيقة مقسمة بفترات راحة) أو من ملحق (ح)، لا من جدول البطاقة.
 */

export const FAMILIES = [
  { key: 'balance', label: 'توازن' },
  { key: 'core', label: 'قوة الجذع' },
  { key: 'upright', label: 'استقامة الجذع' },
  { key: 'feet', label: 'تحكم في القدم' },
  { key: 'arms', label: 'قوة الذراعين' },
  { key: 'coord', label: 'تآزر وسياق' }
];

export const ACTIVITIES = [
  {
    id: 1, title: 'المشي على الخط', family: 'balance', goal: 'توازن وتوزيع وزن',
    ageMin: 3, ageMax: 6, tools: 'شريط لاصق طويل على الأرض', time: '١٠–١٥ دقيقة', estimated: true,
    steps: [
      'يمشي الأطفال على الشريط بخطوة بطيئة والذراعان مفتوحتان.',
      'ثم يمشون بخطوة عادية.',
      'ثم يحمل كل طفل كيسًا خفيفًا.'
    ],
    safety: 'بلا عوائق في المسار، والمسافة بين الأطفال لا تقل عن مترين.',
    evaluate: 'هل يبقى الطفل على الشريط معظم الخطوة؟ وهل يستخدم ذراعيه بتوازن؟',
    progression: 'شريط أضيق، ثم مشي إلى الخلف في الشريط الأوسع للأكبر سنًا.',
    pages: '٨١، ٨٤', status: 'complete', source: 'خطة نموذجية'
  },
  {
    id: 2, title: 'الجسر المتحرك', family: 'balance', goal: 'توازن وثبات الجذع',
    ageMin: 4, ageMax: 6, tools: 'لوح خشبي عريض منخفض', time: '١٠–١٥ دقيقة', estimated: true,
    steps: null, safety: 'ارتفاع لا يزيد على ١٠ سم.', evaluate: null,
    pages: '٨١', status: 'pending', source: 'بنك الأنشطة'
  },
  {
    id: 3, title: 'القطط والكلاب', family: 'core', goal: 'تقوية الجذع والكتفين',
    ageMin: 3, ageMax: 6, tools: 'بلا أدوات', time: '١٠ دقائق', estimated: true,
    steps: null, safety: 'لا يُطلب ثبات طويل على اليدين.', evaluate: null,
    pages: '٨١', status: 'pending', source: 'بنك الأنشطة'
  },
  {
    id: 4, title: 'حمل الكيس المتوازن', family: 'upright', goal: 'استقامة الجذع',
    ageMin: 4, ageMax: 6, tools: 'كيس رمل خفيف على الرأس', time: '١٠ دقائق', estimated: true,
    steps: null, safety: 'وزن خفيف جدًا، ومسافة قصيرة.', evaluate: null,
    pages: '٨١', status: 'pending', source: 'بنك الأنشطة'
  },
  {
    id: 5, title: 'العبور بين الحلقات', family: 'feet', goal: 'تحكم في القدمين',
    ageMin: 3, ageMax: 6, tools: 'حلقات بلاستيكية', time: '١٠ دقائق', estimated: true,
    steps: null, safety: 'ثبات الحلقات على الأرض.', evaluate: null,
    pages: '٨١', status: 'pending', source: 'بنك الأنشطة'
  },
  {
    id: 6, title: 'رمي الكرة في السلة', family: 'arms', goal: 'قوة الذراعين والجذع',
    ageMin: 4, ageMax: 6, tools: 'كرة خفيفة وسلة منخفضة', time: '١٠ دقائق', estimated: true,
    steps: null, safety: 'مسافة قصيرة، وبلا تنافس شديد.', evaluate: null,
    pages: '٨١', status: 'pending', source: 'بنك الأنشطة'
  },
  {
    id: 7, title: 'السحب بالحبل', family: 'arms', goal: 'قوة الظهر والذراعين',
    ageMin: 5, ageMax: 6, tools: 'حبل سميك', time: '١٠ دقائق', estimated: true,
    steps: null, safety: 'فريقان، وبلا شد عنيف.', evaluate: null,
    pages: '٨١', status: 'pending', source: 'بنك الأنشطة'
  },
  {
    id: 8, title: 'الوقوف على قدم واحدة', family: 'balance', goal: 'توازن',
    ageMin: 3, ageMax: 6, tools: 'بلا أدوات', time: '١٠ دقائق', estimated: true,
    steps: null, safety: 'قرب الحائط للأصغر.', evaluate: null,
    pages: '٨١', status: 'pending', source: 'بنك الأنشطة'
  },
  {
    id: 9, title: 'قصة «البطة والجسر»', family: 'coord', goal: 'توازن وتآزر بين الحركة واللغة',
    ageMin: 4, ageMax: 6, tools: 'صور أو عرائس للبطة، ولوح توازن منخفض', time: '١٠ دقائق', estimated: true,
    steps: [
      'تحكي المعلمة: «البطة الصغيرة أرادت أن تعبر الجسر لترى البحيرة».',
      'يعبر الأطفال الجسر واحدًا واحدًا مع ترديد: «أرفع رأسي، وأنظر أمامي، وأوزع وزني على قدمي».',
      'ثم تنزل البطة وتجلس متربعة وتستريح.'
    ],
    safety: 'مسافة بين الأطفال، ولوح منخفض، ومشرفة عند اللوح.',
    evaluate: 'من يعبر دون أن ينظر إلى قدميه؟ ومن يستخدم ذراعيه؟',
    pages: '٨٥', status: 'complete', source: 'خطة نموذجية'
  },
  {
    id: 10, title: 'يوغا الأطفال المبسطة', family: 'coord', goal: 'تحكم في الجسم وتهدئة',
    ageMin: 4, ageMax: 6, tools: 'سجادة', time: '١٠ دقائق', estimated: true,
    steps: [
      'أوضاع بسيطة تشبه أشكالًا مألوفة (الشجرة، القطة، الفراشة).',
      'مع تنفس هادئ وقصير.',
      'وبلا ثبات طويل في وضع واحد.'
    ],
    safety: 'بلا أوضاع ثابتة طويلة أو مرونة زائدة.', evaluate: null,
    pages: '٨١–٨٢', status: 'book', source: 'بنك الأنشطة'
  },
  {
    id: 11, title: 'الممر الحركي', family: 'coord', goal: 'كل الأهداف مجتمعة',
    ageMin: 4, ageMax: 6, tools: 'عوائق لينة، وحلقات، ولوح توازن، وحبل، وسلة، وكرة', time: '١٥ دقيقة', estimated: true,
    steps: [
      'حلقات للعبور.',
      'ثم لوح للتوازن.',
      'ثم حبل مشدود على الأرض للمشي.',
      'ثم سلة للرمي.',
      'ثم عائق منخفض للزحف.',
      'يبدأ بالسهل وينتهي بالأصعب.'
    ],
    safety: 'ارتفاع منخفض، وشرح السلامة قبل البدء، ووقوف شخص بجانب العائق الأخير.',
    evaluate: null,
    pages: '٨١، ٨٣', status: 'book', source: 'بنك الأنشطة'
  },
  {
    id: 12, title: 'الأشجار الطويلة', family: 'upright', goal: 'استقامة الجذع وتوزيع الوزن',
    ageMin: 3, ageMax: 6, tools: 'بلا أدوات', time: 'دقيقة', estimated: true,
    steps: ['وقوف مستقيم مع رفع الذراعين.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  },
  {
    id: 13, title: 'المشي على الحبل', family: 'balance', goal: 'التوازن والتحكم',
    ageMin: 3, ageMax: 6, tools: 'خط مرسوم أو حبل', time: 'دقيقتان', estimated: true,
    steps: ['مشي على خط مرسوم.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  },
  {
    id: 14, title: 'الطائر', family: 'balance', goal: 'التوازن الثابت',
    ageMin: 3, ageMax: 6, tools: 'بلا أدوات', time: 'دقيقة', estimated: true,
    steps: ['وقوف على قدم واحدة مع فتح الذراعين.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  },
  {
    id: 15, title: 'القطة النائمة', family: 'core', goal: 'تقوية الجذع والكتفين',
    ageMin: 3, ageMax: 6, tools: 'بلا أدوات', time: 'دقيقتان', estimated: false,
    steps: [
      'وقوف على أربع (اليدان والركبتان).',
      'ثم يرفع كل طفل يدًا واحدة ببطء ويعيدها.',
      'ثم قدمًا.',
      'ثم يدًا وقدمًا معًا للأكبر سنًا.'
    ],
    safety: 'توزيع الأطفال في مساحة متساوية، ولا يُطلب من الطفل الثبات على اليدين وحدهما.',
    evaluate: 'هل يحافظ الطفل على ظهر مستقيم عند الرفع؟ وهل يميل إلى الجانب؟',
    progression: 'يد وقدم معًا للأكبر سنًا.',
    pages: '٨٤–٨٥، ٨٧', status: 'complete', source: 'خطة نموذجية'
  },
  {
    id: 16, title: 'الدبكة الخفيفة', family: 'feet', goal: 'التحكم في القدم والتآزر',
    ageMin: 3, ageMax: 6, tools: 'بلا أدوات', time: 'دقيقتان', estimated: true,
    steps: ['خطوات منتظمة على إيقاع.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  },
  {
    id: 17, title: 'حمل الوسادة', family: 'upright', goal: 'استقامة الرقبة والجذع',
    ageMin: 3, ageMax: 6, tools: 'وسادة خفيفة', time: 'دقيقة', estimated: true,
    steps: ['المشي مع وسادة على الرأس.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  },
  {
    id: 18, title: 'القفز بين الحلقات', family: 'feet', goal: 'قوة الساق والتوازن',
    ageMin: 3, ageMax: 6, tools: 'حلقات', time: 'دقيقتان', estimated: true,
    steps: ['قفز متتابع على الأرض.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  },
  {
    id: 19, title: 'الكرة الهادئة', family: 'core', goal: 'التحكم في الجذع عند الانحناء',
    ageMin: 3, ageMax: 6, tools: 'كرة', time: 'دقيقتان', estimated: true,
    steps: ['دحرجة الكرة ذهابًا وعودة.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  },
  {
    id: 20, title: 'الصنم والريح', family: 'upright', goal: 'الوعي بالوضع والاسترخاء',
    ageMin: 3, ageMax: 6, tools: 'بلا أدوات', time: 'دقيقة', estimated: true,
    steps: ['ثبات ثم استرخاء بأمر.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  },
  {
    id: 21, title: 'ظلي واقف', family: 'upright', goal: 'تصحيح الوضع وتوعيته',
    ageMin: 3, ageMax: 6, tools: 'بلا أدوات', time: 'دقيقة', estimated: true,
    steps: ['وقوف أمام الحائط مع لمس الكتفين.'], safety: null, evaluate: null,
    pages: '٨٧', status: 'pending', source: 'الألعاب العشر'
  }
];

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
