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
  'نماذج لتشوهات القوام': 'Postural deviation models',
  'أشكال الكتاب بصورها وكابشناتها': 'The book’s figures with their captions',
  'ملحق (ط) — نماذج التشوهات القوامية': 'Annex (T) — postural deviation models',
  'من المقدمة': 'From the introduction',
  /* أزرار عامة */
  'رجوع': 'Back', 'حفظ': 'Save', 'احفظي البطاقة': 'Save card', 'حفظ البطاقة': 'Save card',
  'محفوظة في بطاقاتك — إزالة': 'Saved — remove', 'تم حفظ البطاقة': 'Card saved',
  'أُزيلت من المحفوظات': 'Removed from saved', 'إلغاء': 'Cancel', 'تأكيد': 'Confirm',
  'احذفي': 'Delete', 'احذف نهائيًا': 'Delete permanently', 'حذف البيانات المحفوظة': 'Delete saved data',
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
  'علّمي الدرس كمكتمل': 'Mark lesson complete', 'السابق': 'Previous', 'التالي': 'Next',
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
  'تحققي من الإجابة': 'Check answer', 'عرض النتيجة': 'Show result', 'السؤال التالي': 'Next question',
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
  "أهلًا بك": "Welcome",
  "أكمل من حيث توقفت": "Continue where you left off",
  "متابعة القراءة": "Continue reading",
  "من المقرر": "From the course",
  "درسًا مكتملًا": "lessons completed",
  "بطاقة محفوظة": "saved cards",
  "تدريب وتصحيح فوري": "Practice with instant feedback",
  "نماذج الملاحظة والتحويل": "Observation & referral forms",
  "لا وحدات قيد العمل": "No units in progress",
  "تقدّم الوحدات": "Unit progress",
  "أنشطة محفوظة": "Saved activities",
  "جاهزة للخطة الميدانية": "Ready for field planning",
  "الخطوة التالية": "Next step",
  "متابعة": "Continue",
  "بياناتك": "Your data",
  "صدّري بياناتك": "Export your data",
  "حذف بياناتي": "Delete my data",
  "آخر اختبار": "Last test",
  "أفضل نتيجة": "Best score",
  "إعادة الاختبار": "Retake test",
  "اختاري الوحدة": "Choose a unit",
  "أسئلة تدريب": "Practice questions",
  "تم اجتياز اختبار الوحدة": "Unit test passed",
  "الحد الحالي": "Current threshold",
  "نسبة النجاح في اختبار الوحدة": "Unit test pass mark",
  "المظهر": "Appearance",
  "إعداد الجهاز": "Device setting",
  "نهاري": "Light",
  "ليلي": "Dark",
  "الإعدادات": "Settings",
  "لون التطبيق · اللغة · نسبة النجاح": "App colour · Language · Pass mark",
  "الإصدار": "Version",
  "تاريخ البناء": "Build date",
  "البناء": "Build",
  "تحديث إجباري لأحدث نسخة": "Force update to latest version",
  "تقدمي والبيانات": "Progress & data",
  "ليه الاختبار إلزامي؟": "Why is the test required?",
  "ملاحظة بحثية": "Research note",
  "حد التطبيق": "App limits",
  "بنود الملاحظة المنظمة في القاعة والساحة.": "Structured observation items for the room and yard.",
  "متابعة الطفل عبر أسابيع، بما لوحظ وما تم.": "Tracking the child across weeks: what was seen and done.",
  "ما يُكتب عند الحاجة إلى تحويل، وحدود دور المعلمة فيه.": "What to write when referral is needed, and the teacher’s limits.",
  "نشرة شهرية قابلة للتعديل للأسرة.": "A monthly, editable bulletin for families.",
  "هدف، أدوات، خطوات، أمان، تقويم — يُملأ لكل نشاط.": "Goal, tools, steps, safety, assessment — filled per activity.",
  "حالات وأسئلة إضافية من الملحق، تغذي بنك التدريب.": "Extra cases and questions from the annex.",
  "معجم المصطلحات المستخدمة في المقرر.": "Glossary of terms used in the course.",
  "أنشطة مقترحة بحسب العمر، جاهزة للاختيار.": "Suggested activities by age, ready to pick.",
  "قراءة مرجعية للاطلاع، وليست دليل تنفيذ في الروضة.": "Reference reading only, not an implementation guide.",
  "كاملة": "Complete",
  "توازن": "Balance",
  "قوة الجذع": "Core strength",
  "استقامة الجذع": "Upright posture",
  "تحكم في القدم": "Foot control",
  "قوة الذراعين": "Arm strength",
  "تآزر وسياق": "Coordination & context",
  "دقيقة واحدة": "1 min",
  "دقيقتان": "2 min",
  "عدّل النشاط بأربعة مداخل": "Adapt the activity through four entries",
  "فيديو قصير يوضح الحركة. يعمل أوفلاين بعد أول فتح.": "Short clip showing the movement. Works offline after first play.",
  "من الكتاب · ص ١٢": "From the book · p. 12",
  "العمر الأنسب": "Best age",
  "أكملت ٠ بطاقات نشاط.": "You completed 0 activity cards.",
  "أكملي الدرس ١ في الوحدة ١": "Complete lesson 1 in unit 1",
  "كل شيء محفوظ على جهازك وحده. للحذف النهائي: شاشة «تقدمي» ← «حذف بياناتي».": "Everything is stored on your device only. To delete: Progress → Delete my data.",
  "الإعدادات محفوظة على جهازك مع باقي بياناتك.": "Settings are saved on your device with your other data.",
  "الموافقة مسجّلة بتاريخ الآن · نسخة الإشعار ١.٠": "Consent recorded now · notice version 1.0",
  "أقل نسبة تُعدّ نجاحًا في اختبار نهاية الوحدة. النجاح شرط لفتح الوحدة التالية.": "Minimum pass mark for a unit test. Passing unlocks the next unit.",
  "من ٥٠٪ إلى ١٠٠٪ بخطوات ٥٪. التغيير لا يقفل وحدة نجحتِ فيها بالفعل، ولا يفتح وحدة لم تُجتز.": "From 50% to 100% in 5% steps. Changing it never locks a unit you already passed, nor unlocks one you have not.",
  "التطبيق يعرض ويعلم ويسجل، ولا يشخص حالة طفل. المعلمة تلاحظ، وتنظم البيئة، وتنفذ أنشطة، وتتواصل مع الأسرة، وتحوّل الحالة عند الحاجة — ولا تشخص ولا تعالج.": "The app presents, teaches and records; it never diagnoses a child. The teacher observes, organises the environment, runs activities, works with families and refers when needed — without diagnosing or treating.",
  "أسئلة التدريب هنا منفصلة تمامًا عن أداة القياس (الاختبار القبلي/البعدي). لو كانت أسئلة القياس هي نفسها أسئلة التدريب، تدربت الطالبات على الأداة قبل القياس ويهدد ذلك صدق النتيجة.": "Practice questions here are kept separate from the measurement instrument (pre/post test); reusing the same items would train students on the instrument and threaten the validity of the result.",
  "الملاحق ليست وحدات تُدرَّس، بل أدوات عمل داخل التطبيق. نماذج الكتاب نفسها متاحة كاملة كما وردت (قائمة الملاحظة، سجل المتابعة، نموذج التحويل، نشرة الأهل، خطة النشاط، المصطلحات). الملء داخل التطبيق وحفظ بيانات الأطفال يأتي في مرحلة تالية.": "Annexes are not taught units but working tools. The book’s own forms are available in full (observation checklist, follow-up record, referral form, parents bulletin, activity plan, glossary). In-app filling and storing children’s data come in a later phase.",
  "كل وحدة تنتهي باختبار إلزامي، والنجاح فيه (٧٠٪ أو أكثر) شرط لفتح الوحدة التالية. التقسيم مأخوذ من الكتاب نفسه: كل فصل يبدأ بأهداف وينتهي بأسئلة تقويم وخلاصة.": "Every unit ends with a required test; passing (70% or more) unlocks the next unit. The division follows the book itself: each chapter opens with objectives and closes with review questions and a summary.",
  "كل وحدة في الكتاب مبنية على اللي قبلها. اختبار نهاية الوحدة بيتأكد إن الأساس ثابت قبل الانتقال، والرجوع للوحدة بعد الرسوب مقصود: مراجعة اللي أخطأتِ فيه أهم من إنك تكملي.": "Each unit builds on the one before. The unit test confirms the foundation before moving on, and returning to the unit after a fail is intentional: reviewing what you missed matters more than moving ahead.",
  "تُحفظ بيانات تقدمك لمتابعة المقرر وتحسين التطبيق فقط، ولا تُستخدم في تقييم درجتك. ولك حق طلب حذفها في أي وقت، والبيانات الآن على جهازك وحده.": "Your progress data is stored only to follow the course and improve the app; it is not used to grade you. You may request deletion at any time, and the data currently sits on your device alone.",
  "ده الإصدار اللي شغال على جهازك دلوقتي. لو مش محدَّث، اقفلي التطبيق وافتحيه تاني — بيتحدّث لوحده من أول فتحة.": "This is the version running on your device now. If it is not up to date, close and reopen the app — it updates itself on first open.",
  "المصدر: كتاب «تربية القوام لطفل الروضة» — د. أحمد محمد حسين سالم · ٢٠٢٦ · ١٣٤ صفحة": "Source: “Posture Education for the Kindergarten Child” — Dr. Ahmed Mohamed Hussein Salem · 2026 · 134 pp.",
  "كتاب «تربية القوام لطفل الروضة» — د. أحمد محمد حسين سالم · ٢٠٢٦ · ١٣٤ صفحة": "“Posture Education for the Kindergarten Child” — Dr. Ahmed Mohamed Hussein Salem · 2026 · 134 pp.",
  "كتاب «تربية القوام لطفل الروضة» — ص ١٠٢. النص والجداول منقولة كما هي.": "“Posture Education for the Kindergarten Child” — p. 102. Text and tables reproduced as-is.",
  "مقرر تربية القوام لطفل الروضة": "Posture education for the kindergarten child",
  "الترم الثاني ٢٠٢٦ / ٢٠٢٧ · شعبة رياض الأطفال": "Spring 2026 / 2027 · Kindergarten section",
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
  'قراءة فقط': 'Reading only', 'للاطلاع': 'For reference', 'قراءة سريعة': 'Quick read', 'أدوات عمل': 'Working tools',
  /* ما يضيفه التطبيق لكل وحدة */
  'خريطة مفاهيم لخط الاتزان، وتدريب تصنيف: طبيعي نمائي أم يستدعي تحويلًا؟': 'A concept map of the line of balance, and a sorting exercise: a developmental variation or a case for referral?',
  'قائمة فحص الأوضاع أثناء الحلقة، وحاسبة ارتفاع المقعد والطاولة من قياسات الفصل.': 'A posture checklist for circle time, and a seat-and-table height calculator from class measurements.',
  'مسار «لاحظ ← سجّل ← حوّل» كخطوات تفاعلية، مع نماذج الملاحق (أ) و(ب) و(ج).': 'A "notice, record, refer" path as interactive steps, with the annex (a), (b) and (c) forms.',
  'قائمة الفحص البيئية تفاعلية بعلامات صح، ونموذج النشرة الشهرية للأهل (ملحق د) قابل للتعديل.': 'An interactive environment checklist with tick marks, and an editable monthly parents bulletin (annex d).',
  'هذه الوحدة قلب التطبيق: بنك الأنشطة بفلترة الهدف والعمر، وخطط جاهزة، ومؤقت للنشاط، وسجل «ما جرّبته في الميدان».': 'This unit is the heart of the app: the activity bank filtered by goal and age, ready-made plans, an activity timer, and a "what I tried in the field" log.',
  'بطاقة «عدّل النشاط» بأربعة مداخل (الأداة، المسافة، الزمن، القاعدة) تُطبّق على أي بطاقة نشاط في البنك.': 'An "adapt the activity" card with four entry points (tool, distance, time, rule) that applies to any activity card in the bank.',
  'اختبار نهاية الوحدة': 'End-of-unit test', 'تم اجتياز اختبار الوحدة': 'Unit test passed',
  /* الخطة الأسبوعية */
  'الخطة الأسبوعية': 'Weekly plan',
  'الأسبوع الحالي': 'Current week',
  'القياس القبلي': 'Pre-test',
  'القياس البعدي': 'Post-test',
  'اختبار منتصف الفصل': 'Midterm exam',
  'قبل بداية المقرر — ليس فيه دروس': 'Before the course starts, no lessons',
  'بعد الوحدات ١–٣ — ليس فيه دروس': 'After units 1–3, no lessons',
  'بعد إكمال الوحدات — ليس فيه دروس': 'After the units are complete, no lessons',
  'أداة القياس منفصلة عن التطبيق: أسئلة القياس لا تُعرض هنا.': 'The measurement instrument is separate from the app: its questions are not shown here.',
  'اختبار منتصف الفصل يُعقد في الكلية، ولا تُعرض أسئلته هنا.': 'The midterm is held at the college; its questions are not shown here.',
  'اختبار منتصف الفصل يُعقد هذا الأسبوع، والدروس مستمرة عادي.': 'The midterm exam is held this week; lessons carry on as usual.',
  'توزيع الترم على ١٤ أسبوعًا: الأسبوع الأول القياس القبلي، ثم ١٢ أسبوع تدريس (٣ دروس في الأسبوع) في الأسابيع ٢–١٣، والأسبوع السابع فيه اختبار منتصف الفصل والدروس مستمرة، والأسبوع الأخير القياس البعدي.': 'The term over 14 weeks: week 1 is the pre-test, then 12 teaching weeks of 3 lessons each in weeks 2–13, week 7 also holds the midterm exam while lessons continue, and the last week is the post-test.',
  /* شاشة الموافقة */
  'قبل ما نبدأ': 'Before we start',
  'قوامي صح — تطبيق مقرر تربية القوام لطفل الروضة. عشان يتابع تقدمك، لازم يحفظ بيانات استخدام. الإشعار ده بيقول بالضبط إيه اللي بيتحفظ وفين.': 'Qawami Sah — the app for the kindergarten posture education course. To follow your progress it has to store usage data. This notice says exactly what is stored and where.',
  'إيه اللي بيتحفظ؟': 'What is stored?',
  'الدروس اللي خلصتيها، نتائج أسئلة التدريب، البطاقات اللي حفظتيها، وآخر درس فتحتيه.': 'The lessons you finished, your practice question results, the cards you saved, and the last lesson you opened.',
  'فين بيتحفظ؟': 'Where is it stored?',
  'على جهازك لوحده دلوقتي. مفيش أي إرسال لخدمة خارجية، ومفيش حساب ولا تسجيل دخول في المرحلة دي.': 'On your device alone for now. Nothing is sent to an outside service, and there is no account or sign-in at this stage.',
  'إيه اللي مش بيتجمع؟': 'What is not collected?',
  'مفيش اسم، ولا بريد، ولا رقم، ولا موقع، ولا صور. ومفيش درجات للمادة هنا.': 'No name, no email, no phone number, no location, no photos. And no course grades here.',
  'حق الحذف': 'Right to delete',
  'من شاشة «تقدمي» ← «حذف بياناتي» تمسحي كل حاجة نهائيًا في أي وقت، من غير سؤال.': 'From the Progress screen, then "Delete my data", you can erase everything for good at any time, no questions asked.',
  'أسئلة التدريب مش أداة القياس': 'Practice questions are not the measurement tool',
  'الأسئلة جوه التطبيق للتدريب بس، مش بتُحتسب في درجة المادة، وبنك القياس القبلي/البعدي منفصل تمامًا عنها.': 'The questions in the app are for practice only, they do not count toward the course grade, and the pre/post measurement bank is completely separate.',
  'قرأت الإشعار، وأوافق على حفظ بيانات الاستخدام على جهازي.': 'I have read the notice and agree to usage data being stored on my device.',
  'أوافق وأبدأ': 'I agree, start',
  'حذف أي بيانات محفوظة على هذا الجهاز': 'Delete any data saved on this device',
  'نسخة الإشعار ١.٠ · قوامي صح ٠.١': 'Notice version 1.0 · Qawami Sah 0.1',
  /* خط الاتزان */
  'خط الاتزان': 'Plumb line',
  'فيديو الشرح · النقاط الخمس': 'Video walkthrough · the five points',
  'النقاط الخمس': 'The five points',
  'إعادة': 'Replay',
  'الفيديو قيد الاستكمال — يُضاف عند وصوله': 'Video pending — it is added when it arrives',
  'متصفحك رفض التشغيل — جرّبي تاني.': 'Your browser blocked playback — try again.',
  'خط الاتزان · من الجانب': 'Plumb line · side view',
  'خط رأسي من الأذن للكاحل، لازم يعدّي على الكتف والورك والركبة.':
    'A vertical line from the ear to the ankle. It should pass through the shoulder, hip and knee.',
  'الأذن': 'Ear', 'الكتف': 'Shoulder', 'الورك': 'Hip', 'الركبة': 'Knee', 'الكاحل': 'Ankle',
  'الرأس مرفوع': 'Head held up',
  'مشدود للخلف': 'Drawn back',
  'مش مدفوع لقدام': 'Not pushed forward',
  'مشدودة قليلًا': 'Slightly firm, not locked back',
  'الوزن على القدم كلها': 'Weight over the whole foot',
  'تم': 'Done',
  'خط الاتزان — النقاط الخمس': 'Plumb line — the five points',
  'خط الاتزان — فيديو الشرح': 'Plumb line — video walkthrough',
  'فيديو الشرح والنقاط الخمس': 'Video walkthrough and the five points',
  /* خط الاتزان: الفيديوهات الثلاثة */
  'ثلاثة فيديوهات · النقاط الخمس': 'Three videos · the five points',
  'اختر الفيديو': 'Choose a video',
  'الوقوف الصحيح': 'Standing correctly',
  'الوقوف على قدم واحدة': 'Standing on one leg',
  'المشي على خط مستقيم': 'Walking in a straight line',
  'من الجانب: الأذن والكتف والورك والركبة والكاحل على خط واحد.':
    'Side view: ear, shoulder, hip, knee and ankle in one line.',
  'رفع القدم ببطء مع بقاء الجسم على الخط وبلا ميل.':
    'Lift the foot slowly while the body stays on the line, with no tilt.',
  'قدم أمام قدم على خط مرسوم، والنظر للأمام.':
    'Foot in front of foot along a drawn line, looking straight ahead.',
  'مش قادر يفتح الفيديو — اتأكد إن التطبيق محمَّل كامل، وجرّب تاني.':
    'The video could not open — make sure the app finished loading, then try again.',
  /* الرئيسية والحالة الفارغة */
  'ابدأ من الدرس الأول': 'Start with lesson 1',
  'ابدأ القراءة': 'Start reading',
  'دروس في الوحدة': 'lessons in this unit',
  'أكمل من حيث توقفت': 'Continue where you left off',
  'متابعة القراءة': 'Continue reading',
  /* الاختبار: النتيجة بالكلمة مش باللون وحده */
  'صحيحة': 'Correct', 'خطأ': 'Wrong',
  /* الإعدادات */
  'حجم النص': 'Text size',
  'اللغة': 'Language', 'العربية': 'Arabic',
  'لون التطبيق': 'App colour', 'أزرق': 'Blue', 'أخضر': 'Green', 'أحمر': 'Red',
  'الاختيار بيغيّر ألوان التطبيق كلها ويفضل محفوظ بعد ما تقفلي التطبيق. النصوص بنفس الوضوح في التلاتة.': 'The choice recolours the whole app and stays saved after you close it. Text stays equally legible in all three.', 'صغير': 'Small', 'عادي': 'Default', 'كبير': 'Large',
  'الحجم الافتراضي ١٦، والتطبيق يكبّر كل النصوص مع الاختيار.':
    'The default is 16, and the whole interface scales with your choice.'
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
  [/^(\d+)\s*دروس في الوحدة$/, '$1 lessons in this unit'],
  [/^(\d+)\s*دروس$/, '$1 lessons'],
  [/^(\d+)\s*دقائق$/, '$1 min'],
  [/^السؤال\s+(\d+)$/, 'Question $1'],
  [/^(\d+)\s*بطاقة نشاط$/, '$1 activity cards'],
  [/^(\d+)\s*بطاقة$/, '$1 cards'],
  [/^(\d+)\s*من\s*(\d+)$/, '$1 of $2'],
  [/^(\d+)٪$/, '$1%'],
  [/^(\d+) من (\d+) دروس$/, '$1 of $2 lessons'],
  [/^(\d+) من (\d+) درسًا$/, '$1 of $2 lessons'],
  [/^(\d+) وحدات · (\d+) درسًا$/, '$1 units · $2 lessons'],
  [/^(\d+) بطاقة قابلة للفلترة$/, '$1 filterable cards'],
  [/^(\d+) بطاقة كاملة$/, '$1 complete cards'],
  [/^(\d+) أسئلة متاحة · لم تُحل بعد$/, '$1 questions available · not attempted yet'],
  [/^(\d+) دروس · (\d+) مكتمل · (\d+)٪$/, '$1 lessons · $2 done · $3%'],
  [/^(\d+) دروس · (\d+) مكتمل · (\d+)٪ · اختبار الوحدة ✓$/, '$1 lessons · $2 done · $3% · unit test ✓'],
  [/^(\d+) عائلات حركية$/, '$1 movement families'],
  [/^(\d+) دقيقة واحدة$/, '$1 min'],
  [/^(\d+) دقيقتان$/, '$1 min'],
  [/^(\d+) دقائق(\*)?$/, '$1 min$2'],
  [/^(\d+)[–-](\d+) دقيقة(\*)?$/, '$1–$2 min$3'],
  [/^(\d+)[–-](\d+) سنوات$/, '$1–$2 years'],
  [/^ص ([\d–-]+) · (\d+) دقائق قراءة$/, 'p. $1 · $2 min read'],
  [/^ص ([\d–-]+) · (\d+) دروس · (\d+) بطاقة نشاط$/, 'p. $1 · $2 lessons · $3 activity cards'],
  [/^أفضل نتيجة (\d+)٪ · (\d+) من (\d+) · الوحدة التالية مفتوحة$/, 'Best score $1% · $2 of $3 · next unit unlocked'],
  [/^(\d+) · (.+)$/, '$1 · $2'],
  [/^(\d+) سؤالًا موزعة على الوحدات، بسؤال واحد في الشاشة، وتلميح يشير إلى موضع المعلومة في الكتاب، وشرح للإجابة بعد التحقق\.$/, '$1 practice questions across the units, one per screen, with a hint pointing to where the book covers it, and an explanation after you check.'],
  [/^(\d+) دقائق · (\d+) بطاقة$/, '$1 min · $2 cards'],
  [/^الزمن\*$/, 'Time*'],
  [/^اختبار الوحدة (\d+) \(إلزامي\)$/, 'Unit $1 test (required)'],
  [/^مقفلة · تُفتح بعد اجتياز اختبار الوحدة (\d+)$/, 'Locked · unlocks after passing the unit $1 test'],
  [/^(\d+) أسبوعًا · (\d+) وحدات · (\d+) درسًا$/, '$1 weeks · $2 units · $3 lessons'],
  [/^(\d+) أسبوعًا · توزيع المقرر$/, '$1 weeks · course schedule'],
  [/^الأسبوع (\d+) · الوحدة (\d+)$/, 'Week $1 · Unit $2'],
  [/^الأسبوع (\d+) · القياس القبلي$/, 'Week $1 · Pre-test'],
  [/^الأسبوع (\d+) · القياس البعدي$/, 'Week $1 · Post-test'],
  [/^الأسبوع (\d+) · اختبار منتصف الفصل$/, 'Week $1 · Midterm exam'],
  [/^الأسبوع (\d+) · الوحدات (\d+)[–-](\d+)$/, 'Week $1 · Units $2–$3'],
  [/^الأسبوع (\d+) · (.+)$/, 'Week $1 · $2'],
  [/^اختبارات الوحدات: (\d+) من (\d+)$/, 'Unit tests: $1 of $2'],
  [/^(\d+) من (\d+) دروس · (\d+)٪$/, '$1 of $2 lessons · $3%'],
  [/^الوحدة (\d+) · الدرس (\d+)$/, 'Unit $1 · Lesson $2'],
  [/^(\d+) دروس · (\d+) مكتمل · (\d+)٪ · اختبار الوحدة ✓$/, '$1 lessons · $2 done · $3% · unit test ✓'],
  [/^يتفتح الاختبار بعد إكمال دروس الوحدة كلها \((\d+) من (\d+)\)\. النجاح (\d+)٪ أو أكثر\.$/, 'The test unlocks after all the unit lessons are complete ($1 of $2). Pass mark $3% or more.'],
  [/^أكملي الدرس (\d+) في الوحدة (\d+)$/, 'Complete lesson $1 in unit $2'],
  [/^كتاب «تربية القوام لطفل الروضة» — ص ([\d–-]+)\. النص والجداول منقولة كما هي\.$/, 'Book “Posture Education for the Kindergarten Child” — p. $1. Text and tables reproduced as-is.'],
  [/^(\d+) بطاقة من الفصل الخامس وملحق الأنشطة$/, '$1 cards from chapter five and the activities annex'],
  [/^ص ([\d–-]+) · كتاب \+ استكمال ◆$/, 'p. $1 · book + completion ◆'],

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
  [/^الوحدة (\d+)$/, 'Unit $1'],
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

/* فهرس ثانٍ: نفس المفاتيح لكن بأرقام لاتينية، لأن الواجهة الإنجليزية
   تعرض الأرقام لاتينية بينما نصوص القاموس مكتوبة بأرقام عربية هندية. */
let T_LATIN = null;
function latinIndex() {
  if (T_LATIN) return T_LATIN;
  T_LATIN = {};
  for (const k in T) {
    const lk = toLatinDigits(k);
    if (!(lk in T_LATIN)) T_LATIN[lk] = T[k];
  }
  return T_LATIN;
}

function translateString(raw) {
  const key = norm(raw);
  if (!key) return raw;
  if (T[key]) return T[key];
  const idx = latinIndex();
  const hit = idx[key] || idx[toLatinDigits(key)];
  if (hit) return hit;
  const latin = toLatinDigits(key);
  for (let i = 0; i < P.length; i++) {
    const pair = P[i];
    if (!Array.isArray(pair)) continue;
    const re = pair[0], rep = pair[1];
    if (re.test(latin)) return latin.replace(re, rep);
  }
  return raw;
}

export function t(s) { return translateString(String(s)); }

const SKIP_TAGS = ['SCRIPT', 'STYLE', 'NOSCRIPT'];
const ATTRS = ['placeholder', 'aria-label', 'title'];

function isContent(el) {
  let p = el;
  while (p && p.nodeType === 1) {
    if (p.hasAttribute && p.hasAttribute('data-ar-content')) return true;
    if (SKIP_TAGS.indexOf(p.tagName) !== -1) return true;
    p = p.parentElement;
  }
  return false;
}

/** يترجم نصوص الواجهة داخل root، ويتخطى أي محتوى كتاب معلَّم بـ data-ar-content. */
export function translateTree(root) {
  if (!root || root.nodeType !== 1) return;
  const nodes = root.querySelectorAll('*');
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    if (el.hasAttribute('data-ar-content')) continue;
    if (isContent(el)) continue;
    for (let a = 0; a < ATTRS.length; a++) {
      const name = ATTRS[a];
      if (el.hasAttribute(name)) el.setAttribute(name, translateString(el.getAttribute(name)));
    }
    const kids = el.childNodes;
    for (let k = 0; k < kids.length; k++) {
      const node = kids[k];
      if (node.nodeType !== 3) continue;
      const out = translateString(node.nodeValue);
      if (out !== node.nodeValue) node.nodeValue = out;
    }
  }
}

export function applyLang(lang) {
  const en = lang === 'en';
  document.documentElement.setAttribute('lang', en ? 'en' : 'ar');
  document.documentElement.setAttribute('dir', en ? 'ltr' : 'rtl');
  document.documentElement.classList.toggle('lang-en', en);
}
