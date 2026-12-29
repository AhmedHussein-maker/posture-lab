/**
 * بنك أسئلة التدريب — داخل التطبيق، تصحيح فوري.
 *
 * قرار بحثي (التصور، ص ١٤): بنك التدريب منفصل تمامًا عن أداة القياس
 * (الاختبار التحصيلي القبلي/البعدي)، وأسئلة القياس لا تظهر في التطبيق
 * حتى لا تتدرب الطالبات على أداة القياس نفسها.
 *
 * النسخة النهائية المعتمدة من الدكتور (٢٩/١٢/٢٠٢٦): ٣٤٤ سؤالًا (٦٥+٦٠+٥٠+٥١+٦٠+٥٨)،
 * كل سؤال من نص الكتاب، ومفاتيح الإجابات وأرقام الصفحات مصححة، والاختيارات مضبوطة
 * بلا إيحاء بالطول. لا تُحتسب في درجة المادة.
 */

import { UNIT1_QUESTIONS } from './questions-unit1.js';
import { UNIT2_QUESTIONS } from './questions-unit2.js';
import { UNIT3_QUESTIONS } from './questions-unit3.js';
import { UNIT4_QUESTIONS } from './questions-unit4.js';
import { UNIT5_QUESTIONS } from './questions-unit5.js';
import { UNIT6_QUESTIONS } from './questions-unit6.js';

export const QUESTIONS = [
  /* الوحدة ١: بنك المحتوى الكامل (٦٥ سؤالًا) في questions-unit1.js */
  ...UNIT1_QUESTIONS,

  /* ---------- الوحدة ٢: بنك كامل ٦٠ سؤالًا في questions-unit2.js ---------- */
  ...UNIT2_QUESTIONS,

  /* ---------- الوحدة ٣: بنك كامل ٥٠ سؤالًا في questions-unit3.js ---------- */
  ...UNIT3_QUESTIONS,

  /* ---------- الوحدة ٤: بنك كامل في questions-unit4.js ---------- */
  ...UNIT4_QUESTIONS,

  /* ---------- الوحدة ٥: بنك كامل في questions-unit5.js ---------- */
  ...UNIT5_QUESTIONS,

  /* ---------- الوحدة ٦: بنك كامل في questions-unit6.js ---------- */
  ...UNIT6_QUESTIONS,
];

export function questionsForUnit(unitId) {
  return QUESTIONS.filter(q => q.unit === Number(unitId));
}
export function unitQuestionCounts() {
  const map = {};
  for (const q of QUESTIONS) map[q.unit] = (map[q.unit] || 0) + 1;
  return map;
}
