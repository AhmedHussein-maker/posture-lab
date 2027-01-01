/**
 * إعدادات التطبيق — نقطة واحدة للتحويل بين التخزين المحلي وSupabase.
 * لا يوجد أي اتصال خارجي الآن: backend = 'local'، وقيم Supabase فارغة.
 * عند الربط لاحقًا: تُملأ url و anonKey، ويُغيَّر backend إلى 'supabase'
 * مع تنفيذ SupabaseRepo (انظر js/data/supabase-repo.js).
 */
export const CONFIG = {
  appVersion: '2.3',
  buildDate: '٣١ ديسمبر ٢٠٢٦',
  buildDateEn: 'Dec 31, 2026',
  buildId: 'v134',
  backend: 'local', // 'local' | 'supabase'
  consentVersion: '1.0',
  supabase: {
    url: '',
    anonKey: '',
    progressTable: 'progress',
    lessonsTable: 'lesson_progress',
    quizzesTable: 'quiz_attempts',
    activitiesTable: 'activity_saves'
  }
};
