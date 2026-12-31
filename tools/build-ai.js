#!/usr/bin/env node
/* Ghi llms.txt, ai/*.md, van-ban.json và skills/vedu/ từ js/*.js.
   node tools/build-ai.js           ghi file
   node tools/build-ai.js --check   chỉ kiểm tra đã khớp chưa (thoát mã 1 nếu lệch) */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), K = require('../js/skill.js');
const out = K.aiPages(), skill = K.skillFiles(); for (const k in skill) out['skills/vedu/' + k] = skill[k];
const check = process.argv.includes('--check'), lf = s => s.replace(/\r\n/g, '\n'); let bad = 0, wrote = 0;
for (const f of Object.keys(out)) {
  const p = path.join(ROOT, f), cur = fs.existsSync(p) ? lf(fs.readFileSync(p, 'utf8')) : null;
  if (cur === out[f]) continue;
  if (check) { console.log((cur === null ? 'THIẾU  ' : 'LỆCH   ') + f); bad++; } else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, out[f]); wrote++; }
}
const walk = d => fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]) : [];
for (const p of walk(path.join(ROOT, 'ai')).concat(walk(path.join(ROOT, 'skills/vedu')))) { const f = path.relative(ROOT, p).replace(/\\/g, '/'); if (!(f in out)) { console.log('THỪA   ' + f + ' (không còn được sinh ra, hãy xoá tay)'); bad++; } }
if (check) { console.log(bad ? `${bad} file chưa khớp. Chạy: node tools/build-ai.js` : `Khớp cả ${Object.keys(out).length} file.`); process.exit(bad ? 1 : 0); }
console.log(`Đã ghi ${wrote} file, giữ nguyên ${Object.keys(out).length - wrote}.`);
