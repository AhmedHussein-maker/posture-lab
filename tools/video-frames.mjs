/* استخراج فريمات من فيديو نشاط قبل تركيبه — للتحقق البصري إن الجسم عمودي.
   الاستخدام: node tools/video-frames.mjs <مسار الفيديو> [مجلد الخروج]
   يطلع ٤ فريمات (البداية، الربع، النص، الآخر) بمقاس 720 عرضًا، عشان تتراجع بالعين
   قبل ما الفيديو أو الغلاف يدخل التطبيق. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const src = process.argv[2];
const out = process.argv[3] || '/tmp/video-frames';
if (!src || !fs.existsSync(src)) { console.error('مسار الفيديو غير موجود:', src); process.exit(1); }
fs.mkdirSync(out, { recursive: true });

const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src], { encoding: 'utf8' }).trim());
const wh = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', src], { encoding: 'utf8' }).trim();
const at = [0, 0.25, 0.5, 0.75].map(f => (duration * f).toFixed(2));

at.forEach((t, i) => {
  const file = path.join(out, `frame-${i + 1}.jpg`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', t, '-i', src, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '3', file]);
  console.log(`frame-${i + 1}: ${t}ث → ${file}`);
});
console.log(`المدة ${duration.toFixed(1)}ث · ${wh} · ${(fs.statSync(src).size / 1024 / 1024).toFixed(2)} ميجا`);
console.log('راجع كل فريم: الأذن والكتف والورك والركبة والكاحل على خط رأسي واحد، والجسم مش مايل لقدام.');
