/**
 * طبقة Supabase — هيكل جاهز، غير موصول.
 *
 * لا يوجد في هذا الملف أي اتصال شبكي، ولا يُنشأ أي حساب، ولا يُرسل شيء
 * خارج الجهاز في المرحلة الأولى. الغرض أن يتبدّل التخزين لاحقًا دون
 * إعادة كتابة الشاشات: نفس الواجهة التي تنفذها LocalRepo.
 *
 * الشكل المقترح للجداول (يُنفَّذ عند الموافقة على نقل البيانات):
 *
 *   create table students (
 *     id uuid primary key default gen_random_uuid(),
 *     code text unique not null,          -- كود الطالبة فقط، بلا اسم
 *     created_at timestamptz default now()
 *   );
 *
 *   create table lesson_progress (
 *     student_id uuid references students(id) on delete cascade,
 *     unit_id int not null,
 *     lesson_no int not null,
 *     completed_at timestamptz default now(),
 *     primary key (student_id, unit_id, lesson_no)
 *   );
 *
 *   create table quiz_attempts (
 *     id bigint generated always as identity primary key,
 *     student_id uuid references students(id) on delete cascade,
 *     unit_id int not null,
 *     score int not null,
 *     total int not null,
 *     at timestamptz default now()
 *   );
 *
 *   create table activity_saves (
 *     student_id uuid references students(id) on delete cascade,
 *     activity_id int not null,
 *     saved_at timestamptz default now(),
 *     primary key (student_id, activity_id)
 *   );
 *
 *   -- صف واحد لكل طالبة في جدول إعدادات، مع ربطها بحساب الدخول
 *   -- سياسات RLS: كل طالبة تقرأ وتكتب صفوفها فقط (student_id = auth.uid()).
 *
 * مبدأ التصميم: لا أسماء ولا درجات في قاعدة البيانات — كود الطالبة وبيانات
 * الاستخدام فقط؛ الأسماء والدرجات تبقى في Teams عند الدكتور.
 */

export class SupabaseRepo {
  constructor(config) {
    this.config = config || {};
    this.ready = Boolean(this.config.url && this.config.anonKey);
  }

  _notReady() {
    throw new Error('SUPABASE_NOT_CONFIGURED: الربط مؤجل بقرار المرحلة الأولى (بيانات محلية فقط).');
  }

  async load() { this._notReady(); }
  async save() { this._notReady(); }
  async clear() { this._notReady(); }
  async exportAll() { this._notReady(); }

  /** تُنفَّذ عند الربط: رفع الحالة المحلية إلى الحساب بعد موافقة الطالبة. */
  async migrate(localState) { this._notReady(); return localState; }
}

export function createSupabaseRepo(config) {
  return new SupabaseRepo(config);
}
