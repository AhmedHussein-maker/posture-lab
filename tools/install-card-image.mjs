/* تركيب صورة بطاقة نشاط بأمر واحد.
   الاستخدام:
     node tools/install-card-image.mjs <رقم النشاط> <مسار الصورة> [--page "ص ٨١"] [--note "..."]
   يعمل: يقصّ/يصغّر الصورة لمقاس البطاقة (٩٠٠px عرض كحد أقصى) → cards/card-XX.jpg
   ويحدّث صورة البطاقة في assets/js/data/activities.js (الملف + الصفحة + الحالة ready).
   لو الصورة صفحة كتاب كاملة، مرّر --crop "x,y,w,h" (بالبكسل على الصورة الأصلية) لقص الشكل. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const id = Number(args[0]);
const src = args[1];
const opt = k => { const i = args.indexOf('--' + k); return i > -1 ? args[i + 1] : null; };

if (!Number.isInteger(id) || id < 1 || id > 21) { console.error('رقم النشاط لازم ١–٢١'); process.exit(1); }
if (!src || !fs.existsSync(src)) { console.error('مسار الصورة غير موجود:', src); process.exit(1); }

const out = path.join(root, 'cards', `card-${String(id).padStart(2, '0')}.jpg`);
const crop = opt('crop');
const page = opt('page') || '';
const note = opt('note') || '';

const vf = [];
if (crop) {
  const [x, y, w, h] = crop.split(',').map(Number);
  if (![x, y, w, h].every(Number.isFinite)) { console.error('--crop لازم يكون x,y,w,h'); process.exit(1); }
  vf.push(`crop=${w}:${h}:${x}:${y}`);
}
vf.push('scale=900:-2:flags=lanczos');

execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', vf.join(','), '-q:v', '3', out]);

const dataFile = path.join(root, 'assets/js/data/activities.js');
let s = fs.readFileSync(dataFile, 'utf8');
const lines = s.split('\n');
let done = false;
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(/^(\s*\{"id":\s*(\d+),\s*)/);
  if (!m || Number(m[2]) !== id) continue;
  const obj = JSON.parse(lines[i].trim().replace(/,$/, ''));
  obj.image = {
    file: `cards/card-${String(id).padStart(2, '0')}.jpg`,
    figure: page,
    status: 'ready',
    note: note || 'مقصوصة من صفحة الكتاب'
  };
  lines[i] = '  ' + JSON.stringify(obj, null, 0).replace(/":/g, '": ').replace(/,"/g, ', "') + (lines[i].trim().endsWith(',') ? ',' : '');
  done = true;
  break;
}
if (!done) { console.error('مش لاقي بطاقة رقم', id); process.exit(1); }
fs.writeFileSync(dataFile, lines.join('\n'), 'utf8');

const st = fs.statSync(out);
console.log(`تم: النشاط ${id} · ${path.basename(out)} · ${(st.size / 1024).toFixed(0)} ك.ب${page ? ' · ' + page : ''}`);
