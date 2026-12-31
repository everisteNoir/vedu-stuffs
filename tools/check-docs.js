#!/usr/bin/env node
/* Dò thay đổi ở nguồn văn bản. Chỉ báo, KHÔNG sửa nội dung trang: đọc và diễn giải quy định là việc của người.
   node tools/check-docs.js                 so với lần trước, in báo cáo
   node tools/check-docs.js --save          so xong thì lưu làm mốc mới (chạy sau khi đã xem báo cáo)
   node tools/check-docs.js --out bao.md    chỉ ghi file khi có thay đổi (GitHub Actions dùng) */
'use strict';
const fs = require('fs'), path = require('path'), D = require('../js/data.js');
const STATE = path.join(__dirname, 'van-ban-state.json'), args = process.argv.slice(2), outFile = args.includes('--out') ? args[args.indexOf('--out') + 1] : '';
const H = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'accept-language': 'vi,en;q=0.6' };
const ent = s => s.replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, d) => String.fromCodePoint(parseInt(d, 16))).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#?39;|&apos;/g, "'").replace(/&amp;/g, '&');
const strip = s => ent(s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, '\n')).replace(/[ \t\r]+/g, ' ').replace(/\s*\n\s*/g, '\n');
/* Chữ lấy từ trang ngoài: gọt để không gọi tên ai (@) và không thành Markdown lạ trong Issue */
const safe = s => String(s || '').replace(/[\r\n]+/g, ' ').replace(/@/g, '@\u200b').replace(/[<>`|[\]]/g, ' ').slice(0, 420).trim();
async function get(url, opt) {
  let err; for (let i = 0; i < 2; i++) { try { return await fetch(url, Object.assign({ headers: H, signal: AbortSignal.timeout(45000) }, opt)); } catch (e) { err = e; } }
  throw new Error((err.cause && err.cause.code) || err.name);
}
/* 1. Từng link nguồn: còn mở được, có bị đẩy sang trang khác, còn đúng số hiệu, ngày hiệu lực */
async function source(d, s) {
  const o = { ma: 0 };
  try {
    const r = await get(s[1]); if ([403, 429, 503].includes(r.status)) return { chan: r.status }; o.ma = r.status;
    const a = new URL(s[1]), b = new URL(r.url); if (a.pathname !== b.pathname) o.chuyen = b.host + b.pathname;
    if (/html/.test(r.headers.get('content-type') || '')) {
      const h = await r.text(), so = d.so.split('/')[0]; if (/^\d+$/.test(so)) o.cosohieu = strip(h).replace(/\s/g, '').includes(d.so);
      const m = /Ngày có hiệu lực\s*\n\s*([\d-]+)/.exec(strip(h)); if (m) o.hieuluc = m[1];
    } else o.co = (await r.arrayBuffer()).byteLength;
  } catch (e) { o.ma = 'không mở được: ' + e.message; }
  return o;
}
/* 2. Danh sách văn bản mới nhất của Bộ GDĐT */
const LISTS = ['https://moet.gov.vn/van-ban/van-ban-quy-pham-phap-luat', 'https://moet.gov.vn/van-ban/van-ban-chi-dao-dieu-hanh'];
async function latest(u) {
  const h = await (await get(u)).text();
  return [...h.matchAll(/href="(\/van-ban\/[^"]+\.html[^"]*)"[^>]*>([^<]*)<([\s\S]*?)(?=href="\/van-ban\/[^"]+\.html|$)/g)].map(m => ({ so: ent(m[2]).replace(/\s+/g, ' ').trim(), url: 'https://moet.gov.vn' + ent(m[1]), ten: strip('<' + m[3]).split('\n').map(x => x.trim()).filter(x => x.length > 25)[0] || '' })).filter(x => x.so);
}
const LIENQUAN = /giáo dục phổ thông|trung học|bài dạy|giáo án|đánh giá học sinh|kiểm tra, đánh giá|sách giáo khoa|điều lệ trường trung|năng lực số|trí tuệ nhân tạo|môn toán|giáo viên phổ thông/i;
/* 3. Văn bản nhắc tới các thông tư gốc trên cổng Chính phủ (thường là văn bản sửa đổi) */
const GOC = D.DOCS.filter(d => d.loai === 'Thông tư' && d.tt !== 'dt').map(d => d.so);
async function mentions(so) {
  const u = 'https://vanban.chinhphu.vn/he-thong-van-ban?mode=1', r = await get(u), t = await r.text(), ck = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map(x => x.split(';')[0]).join('; '), f = new URLSearchParams();
  for (const m of t.matchAll(/<input[^>]*>/g)) { const n = /name="([^"]*)"/.exec(m[0]), v = /value="([^"]*)"/.exec(m[0]), ty = /type="([^"]*)"/.exec(m[0]); if (n && (!ty || /hidden|text/.test(ty[1]))) f.set(n[1], v ? ent(v[1]) : ''); }
  for (const m of t.matchAll(/<select[^>]*name="([^"]*)"[\s\S]*?<\/select>/g)) { const o = /<option[^>]*value="([^"]*)"/.exec(m[0]); f.set(m[1], o ? o[1] : ''); }
  const key = [...f.keys()].find(x => /txtSearchKeyword$/.test(x)), btn = /name="([^"]*btnSearch)"/.exec(t); if (!key || !btn) throw new Error('trang tra cứu đã đổi cấu trúc');
  f.set(key, so); f.set(btn[1], 'Tìm kiếm');
  const h = await (await get(u, { method: 'POST', headers: Object.assign({ 'content-type': 'application/x-www-form-urlencoded', cookie: ck, referer: u }, H), body: f.toString() })).text();
  if (!h.includes(so)) throw new Error('trang tra cứu không trả kết quả');
  return [...new Set([...h.matchAll(/docid=(\d+)/g)].map(m => m[1]))].filter(id => h.split('docid=' + id).slice(1).some(x => x.slice(0, 900).includes(so))).sort();
}
(async () => {
  const old = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : null, now = { ngay: new Date().toISOString().slice(0, 10), nguon: {}, daxem: old ? old.daxem.slice() : [], nhac: {} }, rep = [], loi = [];
  const srcs = D.DOCS.flatMap(d => d.src.map(s => [d, s]));
  const [a, b, c] = await Promise.all([Promise.all(srcs.map(([d, s]) => source(d, s))), Promise.all(LISTS.map(u => latest(u).catch(e => { loi.push(`Danh sách ${u}: ${e.message}`); return []; }))), Promise.all(GOC.map(so => mentions(so).catch(e => { loi.push(`Tra cứu ${so}: ${e.message}`); return null; })))]);
  a.forEach((x, i) => { if (x.chan) loi.push(`${srcs[i][0].so}: cổng chặn công cụ dò (mã ${x.chan}), hãy mở link bằng trình duyệt: ${srcs[i][1][1]}`); });
  const fail = a.filter(x => x.chan || typeof x.ma !== 'number').length;
  if (fail > srcs.length / 2) rep.push('## Không vào được phần lớn cổng nguồn', '', `${fail}/${srcs.length} link không mở được từ máy đang chạy, có thể do cổng chặn máy chủ nước ngoài. Hãy chạy \`node tools/check-docs.js\` trên máy ở Việt Nam.`, '');
  else {
    const L = []; srcs.forEach(([d, s], i) => {
      const x = a[i], p = old && old.nguon[s[1]]; if (x.chan) { if (p) now.nguon[s[1]] = p; return; } now.nguon[s[1]] = x; if (JSON.stringify(x) === JSON.stringify(p)) return;
      const why = []; if (!p) why.push(old ? 'link mới, chưa có mốc' : ''); if (typeof x.ma !== 'number') why.push(x.ma); else if (x.ma >= 400) why.push('trả mã ' + x.ma); if (x.chuyen && (!p || p.chuyen !== x.chuyen)) why.push('bị chuyển sang ' + x.chuyen); if (x.cosohieu === false && (!p || p.cosohieu !== false)) why.push('không còn thấy số hiệu trong trang');
      if (p && p.hieuluc !== x.hieuluc) why.push(`ngày hiệu lực đổi từ ${p.hieuluc || 'trống'} sang ${x.hieuluc || 'trống'}`); if (p && p.co !== x.co) why.push('file nguồn đổi dung lượng'); if (p && !why.length && JSON.stringify(p) !== JSON.stringify(x)) why.push('đã mở lại được');
      const w = why.filter(Boolean); if (w.length) L.push(`- ${d.so}: [${s[0]}](${s[1]}): ${safe(w.join('; '))}`);
    });
    if (L.length) rep.push('## Link nguồn thay đổi', '', ...L, '');
    const N = []; let other = 0; b.flat().forEach(x => { if (now.daxem.includes(x.so)) return; now.daxem.push(x.so); if (D.DOCS.some(d => x.so.includes(d.so))) return; if (LIENQUAN.test(x.ten)) N.push(`- [${safe(x.so)}](${x.url.replace(/[()\s]/g, '')}): ${safe(x.ten)}`); else other++; });
    if (N.length) rep.push('## Văn bản mới của Bộ có thể liên quan', '', ...N, '', `(${other} văn bản mới khác không khớp từ khoá.)`, '');
    const M = []; GOC.forEach((so, i) => { const p = old && old.nhac[so]; now.nhac[so] = c[i] || p || []; if (!c[i]) return; const add = p ? c[i].filter(x => !p.includes(x)) : []; add.forEach(id => M.push(`- Có văn bản mới nhắc tới ${so}: https://vanban.chinhphu.vn/?pageid=27160&docid=${id}`)); });
    if (M.length) rep.push('## Có thể có văn bản sửa đổi', '', ...M, '');
  }
  const late = D.DOCS.filter(d => (Date.now() - Date.parse(d.kt)) / 864e5 > 183); if (late.length) rep.push('## Quá 6 tháng chưa kiểm tra', '', ...late.map(d => `- ${d.so} (kiểm tra ${d.kt})`), '');
  if (loi.length) (rep.length ? rep : []).push('## Phần không dò được lần này', '', ...loi.map(x => '- ' + safe(x)), '');
  const head = [`Bộ văn bản của trang: ${D.verText}. Mốc so sánh: ${old ? old.ngay : 'chưa có'}. Dò ngày ${now.ngay}.`, ''];
  if (rep.length) {
    const txt = head.concat(rep, ['Việc cần làm: mở nguồn, đọc bản gốc, sửa `js/data.js` (DOCS, quy tắc liên quan, VER, LOG), chạy `node tools/test.js`, `node tools/build-ai.js`, rồi `node tools/check-docs.js --save`.', '']).join('\n');
    console.log(txt); if (outFile) fs.writeFileSync(outFile, txt);
  } else console.log(head[0] + '\nKhông thấy thay đổi.' + (loi.length ? '\nPhần không dò được: ' + loi.join('; ') : ''));
  if (args.includes('--save')) { if (fail > srcs.length / 2) { console.log('Không lưu mốc vì phần lớn nguồn không mở được.'); process.exitCode = 1; return; } now.daxem = now.daxem.slice(-400); fs.writeFileSync(STATE, JSON.stringify(now, null, 1) + '\n'); console.log('Đã lưu mốc vào tools/van-ban-state.json'); }
})().catch(e => { console.error(e); process.exit(1); });
