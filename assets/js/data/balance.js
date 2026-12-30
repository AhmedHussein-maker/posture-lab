/**
 * بيانات شاشة «خط الاتزان»: فيديوهات الشرح الثلاثة والنقاط الخمس كما حددها الدكتور.
 * الفيديوهات ٧٢٠×١٢٨٠ (H.264/AAC) محفوظة مع التطبيق في media/، والغلاف صورة من أول فريم لكل فيديو.
 * أي إضافة أو تعديل فيديو تتم من هنا فقط.
 */
export const BALANCE = {
  title: 'خط الاتزان',
  sub: 'ثلاثة فيديوهات · النقاط الخمس',
  lead: 'خط رأسي من الأذن للكاحل، لازم يعدّي على الكتف والورك والركبة.',
  pick: 'اختر الفيديو',
  back: '#/toolkit',
  videos: [
    {
      key: 'standing',
      title: 'الوقوف الصحيح',
      note: 'من الجانب: الأذن والكتف والورك والركبة والكاحل على خط واحد.',
      src: './media/balance-standing-wm.mp4',
      poster: './media/balance-standing.jpg',
      seconds: 39
    },
    {
      key: 'oneleg',
      title: 'الوقوف على قدم واحدة',
      note: 'رفع القدم ببطء مع بقاء الجسم على الخط وبلا ميل.',
      src: './media/balance-oneleg-wm.mp4',
      poster: './media/balance-oneleg.jpg',
      seconds: 42
    },
    {
      key: 'walk',
      title: 'المشي على خط مستقيم',
      note: 'قدم أمام قدم على خط مرسوم، والنظر للأمام.',
      src: './media/balance-walk-wm.mp4',
      poster: './media/balance-walk.jpg',
      seconds: 40
    }
  ]
};

export const STEPS = [
  { key: 'ear', name: 'الأذن', text: 'الرأس مرفوع' },
  { key: 'shoulder', name: 'الكتف', text: 'مشدود للخلف' },
  { key: 'hip', name: 'الورك', text: 'مش مدفوع لقدام' },
  { key: 'knee', name: 'الركبة', text: 'مشدودة قليلًا' },
  { key: 'ankle', name: 'الكاحل', text: 'الوزن على القدم كلها' }
];
