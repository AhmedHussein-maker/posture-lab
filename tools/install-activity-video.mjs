/* تركيب فيديو نشاط في التطبيق بأمر واحد.
   الاستخدام: node tools/install-activity-video.mjs <رقم النشاط> <مسار الفيديو>
   يعمل: غلاف من أول فريم → media/act-<id>.jpg ، نسخ الفيديو → media/act-<id>.mp4 ،
   وتحديث خريطة ACTIVITY_VIDEOS في assets/js/data/activities.js. */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const id = Number(process.argv[2]);
const src = process.argv[3];

if (!Number.isInteger(id) || id < 1 || id > 21) {
  console.error('رقم النشاط لازم يكون من ١ إلى ٢١');
  process.exit(1);
}
if (!src || !fs.existsSync(src)) {
  console.error('مسار الفيديو غير موجود:', src);
  process.exit(1);
}

const probe = args => execFileSync('ffprobe', ['-v', 'error', ...args, src], { encoding: 'utf8' }).trim();
const duration = Number(probe(['-show_entries', 'format=duration', '-of', 'csv=p=0']));
const wh = probe(['-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x']);

const mp4 = path.join(root, 'media', `act-${id}.mp4`);
const jpg = path.join(root, 'media', `act-${id}.jpg`);
fs.copyFileSync(src, mp4);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '4', jpg]);

const dataFile = path.join(root, 'assets/js/data/activities.js');
let s = fs.readFileSync(dataFile, 'utf8');
const start = s.indexOf('export const ACTIVITY_VIDEOS = {');
const end = s.indexOf('};', start);
if (start < 0 || end < 0) { console.error('مش لاقي خريطة ACTIVITY_VIDEOS'); process.exit(1); }
const body = s.slice(start, end);
const lines = body.split('\n').filter(l => !new RegExp(`^\\s*${id}:`).test(l));
const [vw, vh] = wh.split('x').map(Number);
const entry = `  ${id}: { file: 'media/act-${id}.mp4', cover: 'media/act-${id}.jpg', seconds: ${Math.round(duration)}, w: ${vw}, h: ${vh} },`;
// نحط السطر في مكانه بالترتيب الرقمي
const idx = lines.findIndex(l => { const m = l.match(/^\s*(\d+):/); return m && Number(m[1]) > id; });
if (idx === -1) lines.push(entry); else lines.splice(idx, 0, entry);
const rebuilt = lines.join('\n').replace(/\n*$/, '\n');
s = s.slice(0, start) + rebuilt + s.slice(end);
fs.writeFileSync(dataFile, s);

const mb = n => (n / 1024 / 1024).toFixed(2) + ' ميجا';
console.log(`تم: النشاط ${id} · ${wh} · ${duration.toFixed(1)}ث · فيديو ${mb(fs.statSync(mp4).size)} · غلاف ${(fs.statSync(jpg).size / 1024).toFixed(0)} ك.ب`);
