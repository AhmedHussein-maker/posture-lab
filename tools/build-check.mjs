/* بوابة ما قبل النشر: رقم البناء في config.js لازم يطابق CACHE_VERSION في sw.js (مصدر الكاش). */
import fs from 'node:fs';
const sw = fs.readFileSync('sw.js', 'utf8').match(/CACHE_VERSION\s*=\s*'posture-lab-(v\d+)'/);
const cfg = fs.readFileSync('assets/js/config.js', 'utf8');
const buildId = cfg.match(/buildId:\s*'(v\d+)'/);
const appVersion = cfg.match(/appVersion:\s*'([^']+)'/);
const swV = sw && sw[1], cfgV = buildId && buildId[1];
const ok = swV && cfgV && swV === cfgV && appVersion;
console.log(JSON.stringify({ sw: swV || null, config: cfgV || null, appVersion: appVersion ? appVersion[1] : null, ok: !!ok }));
process.exit(ok ? 0 : 1);
