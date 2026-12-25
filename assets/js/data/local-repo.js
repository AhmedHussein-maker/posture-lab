/**
 * التخزين المحلي — المرحلة الأولى.
 * كل بيانات الطالبة على جهازها فقط (localStorage)، لا يخرج منها شيء.
 */
const KEY = 'postureLab.state.v1';

export class LocalRepo {
  constructor(storage) {
    this.storage = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    this.memory = null; // بديل في حال منع التخزين
  }

  async load() {
    if (!this.storage) return this.memory;
    try {
      const raw = this.storage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn('[store] تعذّر قراءة البيانات المحلية', e);
      return this.memory;
    }
  }

  async save(state) {
    this.memory = state;
    if (!this.storage) return true;
    try {
      this.storage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.warn('[store] تعذّر حفظ البيانات المحلية', e);
      return false;
    }
  }

  async clear() {
    this.memory = null;
    if (!this.storage) return true;
    try {
      this.storage.removeItem(KEY);
      return true;
    } catch (e) {
      return false;
    }
  }

  /** تصدير نسخة للطالبة (ملف JSON) — يُستخدم في شاشة تقدمي */
  async exportAll() {
    return this.load();
  }
}
