/* تركيب كليب نشاط وطلوع بناء بأمر واحد.
   الاستخدام:
     node tools/install-clip-build.mjs <رقم النشاط> <مسار الفيديو> [--cover-at 1.2] [--deploy]
     node tools/install-clip-build.mjs <رقم النشاط> <مسار الفيديو> --frames     ← يطلّع فريمات للمعاينة بس

   خيارات القص:
     --start 4.5        يبدأ الكليب من الثانية ٤٫٥ (افتراضي ٠)
     --dur 8            طول الكليب بعد التركيب بالثواني (افتراضي: الكليب كامل)
     --crop-top 96      يقصّ ٩٦ بكسل من أعلى الفريم (لشيل لافتة مطبوعة)
     --crop-bottom 40   يقصّ من أسفل الفريم

   الافتراضي: يركّب الفيديو والغلاف، يرفع رقم البناء والكاش، يكتب سطر في CHANGELOG.
   مع --deploy: ينسخ للمستودع، يعمل commit وpush، يستنى نشر الصفحات، ويتأكد إن البناء الجديد لايف.
*/
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');          // مجلد التطبيق
const repo = path.resolve(root, '..', 'repo');                  // المستودع المنشور
const args = process.argv.slice(2);
const id = Number(args[0]);
const src = args[1];
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const has = name => args.includes(name);
const framesOnly = has('--frames');
const deploy = has('--deploy');
const noBuild = has('--no-build');
const coverAt = Number(opt('--cover-at', 0));
const startAt = Number(opt('--start', 0));
const durTo = opt('--dur', null) === null ? null : Number(opt('--dur'));
const cropTop = Number(opt('--crop-top', 0));
const cropBottom = Number(opt('--crop-bottom', 0));

/* سلسلة الفلاتر: قصّ اللافتة ثم تصغير للعرض ٧٢٠ */
const filters = [];
if (cropTop || cropBottom) filters.push(`crop=iw:ih-${cropTop + cropBottom}:0:${cropTop}`);
filters.push('scale=720:-2');
const VF = filters.join(',');

if (!Number.isInteger(id) || id < 1 || id > 21) { console.error('رقم النشاط لازم يكون من ١ إلى ٢١'); process.exit(1); }
if (!src || !fs.existsSync(src)) { console.error('مسار الفيديو غير موجود:', src); process.exit(1); }

const sleep = ms => new Promise(r => setTimeout(r, ms));
const framesDir = '/tmp/clip-frames';
fs.mkdirSync(framesDir, { recursive: true });

/* ١) معاينة الفريمات قبل التركيب — لازم نتأكد إن الجسم عمودي ومفيش ميل */
const probe = a => execFileSync('ffprobe', ['-v', 'error', ...a, src], { encoding: 'utf8' }).trim();
const dur = Number(probe(['-show_entries', 'format=duration', '-of', 'csv=p=0']));
const wh = probe(['-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x']);
const win = durTo === null ? dur : Math.min(durTo, Math.max(0, dur - startAt));
const times = [0, 0.25, 0.5, 0.75].map(f => (startAt + win * f).toFixed(2));
const shots = [];
for (const t of times) {
  const f = path.join(framesDir, `act-${id}-${t}s.jpg`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', t, '-i', src, '-frames:v', '1', '-vf', VF.replace('720', '480'), '-q:v', '4', f]);
  shots.push(f);
}
console.log(`النشاط ${id} · ${wh} · ${dur.toFixed(1)} ثانية`);
console.log('فريمات المعاينة:', shots.join(' · '));
if (framesOnly) process.exit(0);

/* ٢) تركيب الفيديو والغلاف */
const mp4 = path.join(root, 'media', `act-${id}.mp4`);
const jpg = path.join(root, 'media', `act-${id}.jpg`);
const trimArgs = ['-ss', String(startAt), ...(durTo === null ? [] : ['-t', String(durTo)])];
execFileSync('ffmpeg', ['-v', 'error', '-y', ...trimArgs, '-i', src,
  '-c:v', 'libx264', '-crf', '24', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
  '-movflags', '+faststart', '-an', '-vf', VF, mp4]);
const finalDur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4], { encoding: 'utf8' }).trim());
execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(coverAt), '-i', mp4, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '4', jpg]);

/* ٣) خريطة الفيديوهات في activities.js */
const dataFile = path.join(root, 'assets/js/data/activities.js');
let s = fs.readFileSync(dataFile, 'utf8');
const start = s.indexOf('export const ACTIVITY_VIDEOS = {');
const end = s.indexOf('};', start);
if (start < 0 || end < 0) { console.error('مش لاقي خريطة ACTIVITY_VIDEOS'); process.exit(1); }
const lines = s.slice(start, end).split('\n').filter(l => !new RegExp(`^\\s*${id}:`).test(l));
let [vw, vh] = wh.split('x').map(Number);
if (cropTop || cropBottom) vh = vh - cropTop - cropBottom;
const scaled = Math.round(vw * 720 / 720); // العرض النهائي ٧٢٠
const vw2 = Math.min(vw, 720), vh2 = Math.round(vh * (vw2 / vw) / 2) * 2;
const entry = `  ${id}: { file: 'media/act-${id}.mp4', cover: 'media/act-${id}.jpg', seconds: ${Math.round(finalDur)}, w: ${vw2}, h: ${vh2} },`;
const idx = lines.findIndex(l => { const m = l.match(/^\s*(\d+):/); return m && Number(m[1]) > id; });
if (idx === -1) lines.push(entry); else lines.splice(idx, 0, entry);
s = s.slice(0, start) + lines.join('\n').replace(/\n*$/, '\n') + s.slice(end);

/* لو البطاقة كانت لسه بلا صورة، الفيديو بياخد مكانها */
s = s.replace(new RegExp(`(\\{"id": ${id},.*?"image": )\\{[^}]*\\}(\\})`, 's'),
  (m, a, b) => a + `{"file": "media/act-${id}.jpg", "figure": "", "status": "ready", "note": "غلاف من الكليب (${coverAt}s)"}` + b);
fs.writeFileSync(dataFile, s);

const mb = n => (n / 1024 / 1024).toFixed(2) + ' ميجا';

/* ٤) رفع رقم البناء والكاش + سطر CHANGELOG */
if (noBuild) {
  console.log(`تم: النشاط ${id} · ${vw2}×${vh2} · ${finalDur.toFixed(1)}ث · فيديو ${mb(fs.statSync(mp4).size)} · غلاف ${(fs.statSync(jpg).size / 1024).toFixed(0)} ك.ب (من غير رفع بناء)`);
  console.log('الغلاف:', jpg);
  process.exit(0);
}
const cfgFile = path.join(root, 'assets/js/config.js');
let cfg = fs.readFileSync(cfgFile, 'utf8');
const cur = cfg.match(/buildId: 'v(\d+)'/)[1];
const next = 'v' + (Number(cur) + 1);
cfg = cfg.replace(/buildId: 'v\d+'/, `buildId: '${next}'`);
fs.writeFileSync(cfgFile, cfg);

const swFile = path.join(root, 'sw.js');
let sw = fs.readFileSync(swFile, 'utf8');
const curCache = sw.match(/const CACHE_VERSION = '([^']+)'/)[1];
const nextCache = curCache.replace(/v\d+$/, next);
sw = sw.replace(/const CACHE_VERSION = '[^']+'/, `const CACHE_VERSION = '${nextCache}'`);
fs.writeFileSync(swFile, sw);

const changelog = path.join(root, 'CHANGELOG.md');
let cl = fs.readFileSync(changelog, 'utf8');
const title = (s.match(new RegExp(`\\{"id": ${id},[^}]*?`)) || [''])[0];
const today = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Africa/Cairo' }).format(new Date());
const head = `## ${next} — ${today} (الإصدار ٢.٣)\n\n- **فيديو النشاط ${id}**: ${vw2}×${vh2} · ${finalDur.toFixed(1)} ثانية · غلاف من الثانية ${coverAt}${(cropTop||cropBottom) ? ` · مقصوص ${cropTop}px من أعلى` : ''}.\n- \`CACHE_VERSION\`: \`${curCache}\` ← \`${nextCache}\`.\n\n`;
const at = cl.indexOf('## ');
cl = cl.slice(0, at) + head + cl.slice(at);
fs.writeFileSync(changelog, cl);

console.log(`تم: النشاط ${id} · ${vw2}×${vh2} · ${finalDur.toFixed(1)}ث · فيديو ${mb(fs.statSync(mp4).size)} · غلاف ${(fs.statSync(jpg).size / 1024).toFixed(0)} ك.ب · البناء ${next} (${nextCache})`);
console.log('الغلاف:', jpg);

if (!deploy) { console.log('مش منشور. أضف --deploy للنشر.'); process.exit(0); }

/* ٥) نشر */
const files = ['assets/js/config.js', 'assets/js/data/activities.js', 'sw.js', 'CHANGELOG.md',
  `media/act-${id}.mp4`, `media/act-${id}.jpg`];
for (const f of files) fs.copyFileSync(path.join(root, f), path.join(repo, f));
const git = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8' });
git('add', '-A');
git('-c', 'user.name=Ahmed Hussein', '-c', 'user.email=AhmedHussein-maker@users.noreply.github.com',
  'commit', '-q', '-m', `${next}: فيديو النشاط ${id}`);
const key = '/tmp/posture_key';
if (!fs.existsSync(key)) { console.error('مفتاح النشر مش موجود في /tmp/posture_key'); process.exit(1); }
fs.chmodSync(key, 0o600);
execFileSync('git', ['push', 'origin', 'main'], {
  cwd: repo, encoding: 'utf8', stdio: 'inherit',
  env: { ...process.env, GIT_SSH_COMMAND: `ssh -i ${key} -o IdentitiesOnly=yes -o StrictHostKeyChecking=no` }
});
console.log('اتنشر. بستنى جيت هاب ينشر الصفحات…');
await sleep(80000);
const live = 'https://ahmedhussein-maker.github.io/posture-lab/assets/js/config.js?cb=' + Date.now();
const served = await (await fetch(live)).text();
const got = (served.match(/buildId: '(v\d+)'/) || [])[1];
console.log(got === next ? `لايف: ${got} ✅` : `لسه بيظهر ${got} — استنى شوية وجرب: node ../live-build-check.mjs`);
