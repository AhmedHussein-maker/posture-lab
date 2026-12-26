/**
 * الخطة الأسبوعية للترم: ١٤ أسبوعًا (التوزيع النهائي المعتمد من الدكتور).
 *  ١      القياس القبلي (بلا دروس)
 *  ٢–١٣   ١٢ أسبوع تدريس: ٣٦ درسًا، ٣ دروس في الأسبوع، بترتيب المقرر
 *  ٧      ومنها اختبار منتصف الفصل (الأسبوع السابع)
 *  ١٤     القياس البعدي (بلا دروس)
 * الأرقام مشتقة من المقرر نفسه (٣٦ درسًا ÷ ١٢ أسبوعًا = ٣) لا مكتوبة يدويًا.
 */
import { UNITS } from './curriculum.js';

export const TERM_WEEKS = 14;
export const TEACHING_WEEKS = 12;
export const LESSONS_PER_WEEK = 3;
export const MIDTERM_WEEK = 7;

const ALL = [];
UNITS.forEach(u => u.lessons.forEach(l => ALL.push({ unit: u.id, n: l.n, title: l.title, pages: l.pages })));

function buildPlan() {
  const weeks = [{ kind: 'pretest', title: 'القياس القبلي' }];

  for (let i = 0; i < TEACHING_WEEKS; i++) {
    const chunk = ALL.slice(i * LESSONS_PER_WEEK, (i + 1) * LESSONS_PER_WEEK);
    if (!chunk.length) break;
    weeks.push({
      kind: 'lessons',
      lessons: chunk,
      units: [...new Set(chunk.map(l => l.unit))],
      midterm: i + 2 === MIDTERM_WEEK
    });
  }

  weeks.push({ kind: 'posttest', title: 'القياس البعدي' });
  return weeks.map((w, i) => ({ ...w, n: i + 1 }));
}

export const PLAN = buildPlan();
