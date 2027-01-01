#!/usr/bin/env node
/* Kiểm thử bộ chuyển và dữ liệu. Không cần cài thêm gì, không gọi mạng.
   node tools/test.js          chạy hết
   node tools/test.js --hash   in dấu của DOCS để ghi vào LOG[0].hash (chỉ sau khi đã nâng VER.vb và ghi nhật ký) */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), V = require('../js/core.js'), D = require('../js/data.js'), Y = require('../js/yccd.js'), K = require('../js/skill.js');
/* kt (ngày kiểm tra) không tính: kiểm tra lại mà nội dung không đổi thì không phải nâng phiên bản */
const hash = () => crypto.createHash('sha256').update(JSON.stringify(D.DOCS.map(d => Object.assign({}, d, { kt: undefined })))).digest('hex').slice(0, 8);
if (process.argv.includes('--hash')) { console.log(hash()); process.exit(0); }
let ok = 0; const bad = [];
const t = (name, cond, more) => { if (cond) ok++; else bad.push(name + (more === undefined || more === '' ? '' : ': ' + more)); };
const eq = (name, a, b) => t(name, a === b, `được ${JSON.stringify(a)}, cần ${JSON.stringify(b)}`);
/* XML đóng mở đúng thẻ, không có & lẻ, không có undefined/NaN lọt vào */
function xmlErr(x) {
  const st = []; let m, last = 0; const re = /<(\/?)([A-Za-z_][\w:.-]*)((?:\s+[\w:.-]+="[^"<]*")*)\s*(\/?)>|<\?[^>]*\?>|<!--[\s\S]*?-->/g;
  while ((m = re.exec(x))) { const txt = x.slice(last, m.index); if (/</.test(txt)) return 'dấu < lẻ gần ' + txt.slice(0, 60); if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(txt + (m[3] || ''))) return 'dấu & lẻ gần ' + txt.slice(0, 60); last = re.lastIndex; if (!m[2]) continue; if (m[1]) { const o = st.pop(); if (o !== m[2]) return `đóng ${m[2]} khi đang mở ${o}`; } else if (!m[4]) st.push(m[2]); }
  if (/</.test(x.slice(last))) return 'thẻ hỏng ở cuối'; return st.length ? 'chưa đóng ' + st.join(',') : /="(undefined|NaN|null)"|>(undefined|NaN)</.test(x) ? 'có undefined/NaN' : '';
}
const dec = b => new TextDecoder().decode(b);
async function docxErr(bytes) {
  const f = await V.unzip(bytes), names = f.map(x => x.name); if (new Set(names).size !== names.length) return 'trùng tên phần';
  for (const need of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/styles.xml']) if (!names.includes(need)) return 'thiếu ' + need;
  for (const x of f) if (/\.(xml|rels)$/.test(x.name)) { const e = xmlErr(dec(x.data)); if (e) return x.name + ': ' + e; }
  const d = dec(f.find(x => x.name === 'word/document.xml').data), r = f.find(x => x.name === 'word/_rels/document.xml.rels'), have = r ? dec(r.data) : '';
  for (const m of d.matchAll(/r:(?:id|embed)="([^"]+)"/g)) if (!have.includes(`Id="${m[1]}"`)) return 'thiếu quan hệ ' + m[1]; return '';
}
const docText = async b => dec((await V.unzip(b)).find(x => x.name === 'word/document.xml').data);

/* ===== 1. Công thức: [LaTeX, mẩu phải có trong OMML] */
const F = String.raw`\frac{a}{b}~<m:f>
\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}~<m:rad>
\frac12~<m:den>
\sqrt[3]{x+1}~<m:deg>
x^2+y^2=z^2~<m:sSup>
x_1+x_2=-\frac{b}{a}~<m:sSub>
x_{1}^{2}~<m:sSubSup>
f''(x)=0~′′
\vec{a}~<m:acc>
\overrightarrow{AB}~m:val="⃗"
\overline{abc}~<m:bar>
\widehat{ABC}=90^\circ~°
\overset{\frown}{AB}~⏜
\sin^2 x+\cos^2 x=1~<m:func>
\tan\left(\frac{\pi}{4}\right)=1~<m:d>
\log_2 8=3~log
\lim_{x\to 0}\frac{\sin x}{x}=1~<m:limLow>
\underset{x\to 0}{\lim}f(x)~<m:limLow>
\max_{[a;b]} f(x)~max
\int_0^1 x^2\,dx~∫
\int f(x)\,\mathrm{d}x=F(x)+C~∫
\sum_{k=0}^{n}k=\frac{n(n+1)}{2}~∑
\begin{cases}x+y=3\\2x-y=0\end{cases}~m:val="{"
\left\{\begin{array}{l}x=1\\y=2\end{array}\right.~m:val="{"
\left[\begin{array}{l}x=1\\x=2\end{array}\right.~m:val="["
\begin{pmatrix}1&2\\3&4\end{pmatrix}~<m:m>
\begin{vmatrix}a&b\\c&d\end{vmatrix}~m:val="|"
\begin{aligned}a&=b\\&=c\end{aligned}~<m:eqArr>
x\in\mathbb{R}\setminus\{0\}~m:val="double-struck"
A\cap B=\emptyset~∩
\forall x\in\mathbb{N}~∀
a\equiv b\pmod{m}~mod
\triangle ABC~△
AB\perp CD~⊥
AB\parallel CD~∥
\left|x-1\right|~m:val="|"
\binom{n}{k}~noBar
C_n^k=\frac{n!}{k!(n-k)!}~<m:sSubSup>
P(A\mid B)~∣
\Delta=b^2-4ac~Δ
A\Leftrightarrow B~⇔
x=1\text{ hoặc }x=2~hoặc
50\%~%
2{,}5~,
\left(-\infty;1\right]~∞
\sqrt{\frac{a}{b}}~<m:rad>
e^{x^2}~<m:sSup>
a\cdot b\times c~⋅
u_{n+1}=u_n+d~<m:sSub>
S=\pi r^2~π
x\mapsto x^2~↦
\underbrace{1+1}_{2}~⏟
\boxed{x=1}~x
\operatorname{ƯCLN}(a,b)~ƯCLN
\operatorname{tg}x~tg
|x|\ge 0~≥
x\ne 0~≠
\alpha+\beta\le\gamma~≤
\sqrt2~<m:rad>
(x+1)^{2}~<m:sSup>
\mathcal{P}~m:val="script"`.split('\n');
F.forEach(l => { const i = l.lastIndexOf('~'), tex = l.slice(0, i), need = l.slice(i + 1); try { const x = V.mathXml(tex, 26), w = V.parseTex(tex).warn; t('Công thức ' + tex, !xmlErr('<x>' + x + '</x>') && x.includes(need) && !w.length, xmlErr('<x>' + x + '</x>') || (w.length ? 'cảnh báo ' + w : 'không thấy ' + need)); } catch (e) { t('Công thức ' + tex, false, e.message); } });
t('Lệnh lạ được giữ và báo', V.mathXml('\\lenhla', 26).includes('\\lenhla') && V.parseTex('\\lenhla').warn.length === 1);

/* ===== 2. Bảng, dấu $, cách viết của ChatGPT, dữ liệu hỏng */
const lv = (md, l) => V.check(V.parse(md), {}).filter(x => x.lv === l).map(x => x.msg);
const L1 = '---\nkieu: gon\nsotiet: 1\n---\n# I. MỤC TIÊU\n- a\n# II. TIẾN TRÌNH DẠY HỌC\n';
{
  const bt = L1 + '```bbt\nx: -\\infty | 1 | +\\infty\ny\': + | 0 | -\ny: -\\infty@d | 2@t | -\\infty@d\n```\n', xd = L1 + '```xetdau\nx: -\\infty | 1 | 3 | +\\infty\nf(x): + | 0 | - | 0 | +\n```\n';
  t('bbt không báo lỗi', !/bbt|biến thiên/.test(lv(bt, 'warn').join()), lv(bt, 'warn').join('; ')); t('xetdau không báo lỗi', !/xetdau|xét dấu/.test(lv(xd, 'warn').join()), lv(xd, 'warn').join('; '));
  t('bbt ra tkz-tab', /\\tkzTabVar/.test(V.toTex(V.parse(bt), {}))); t('xetdau ra tkz-tab', /\\tkzTabLine/.test(V.toTex(V.parse(xd), {})));
  t('xetdau sai số ô thì báo', /xetdau/.test(lv(xd.replace('+ | 0 | - | 0 | +', '+ | 0 | - | +'), 'warn').join()));
  const m = V.parse(L1 + 'Tính \\(x^2\\) và \\[y=1\\] giá 5\\$ và $z$.\n'); eq('Nhận \\( \\) và \\[ \\]', m.stats.math, 3);
  t('Chữ đặc biệt trong LaTeX được thoát', /50\\%.*A\\_B.*C\\&D/.test(V.toTex(V.parse(L1 + '50% A_B C&D\n'), {})));
  t('Không có đề mục thì báo lỗi', lv('xin chào', 'err').length > 0); t('Rỗng không làm hỏng', lv('', 'err').length > 0);
  t('Báo tổng thời gian lệch', lv(D.tplMd('moi', { vd: 1 }).replace('(8 phút)', '(15 phút)'), 'warn').some(x => /97 phút/.test(x)));
  const mt = s => lv(L1 + '# I. MỤC TIÊU\n## 1. Kiến thức\n- ' + s + '\n', 'warn').some(x => /^Mục tiêu còn từ mơ hồ/.test(x));
  ['Nắm được định lí Pythagore.', 'HS nắm vững công thức', 'Hiểu khái niệm tích phân', 'Hiểu được ý nghĩa của đạo hàm', 'Biết cách tính tích phân', 'HS biết công thức nghiệm', 'Nhận biết được tập hợp và biết sử dụng các kí hiệu', 'Thấu hiểu bài toán'].forEach(s => t('Mục tiêu mơ hồ phải báo: ' + s, mt(s)));
  ['Tính được tích phân của hàm số đa thức.', 'Nhận biết được đường tiệm cận của đồ thị.', 'Tính được một cạnh khi biết hai cạnh còn lại.', 'Tìm được hai số biết tổng và tích của chúng.', 'Thiết lập được phương trình mặt phẳng qua một điểm và biết vectơ pháp tuyến', 'Tìm hiểu đặc điểm của đồ thị', 'Xét được dấu hiệu chia hết', 'Lập được hiệu của hai tập hợp'].forEach(s => t('Mục tiêu rõ thì không báo: ' + s, !mt(s)));
  const vt = s => (lv(L1 + '# I. MỤC TIÊU\n- ' + s + '\n', 'warn').find(x => /^Còn chữ viết tắt/.test(x)) || '').replace(/^Còn chữ viết tắt: (.*?)\. Nên.*$/, '$1');
  [['GV chốt, HS ghi vở.', 'GV, HS'], ['HĐ1: làm bài 3 SGK', 'HĐ, SGK'], ['Tìm TXĐ, lập BBT, suy ra GTLN và GTNN.', 'TXĐ, BBT, GTLN, GTNN'], ['Giải PT $x=1$', 'PT'], ['Giải được BPT bậc hai', 'BPT'], ['TH1: $m>0$', 'TH'], ['VD: $x=1$', 'VD'], ['Suy ra đpcm.', 'đpcm']].forEach(([s, w]) => eq('Viết tắt phải báo: ' + s, vt(s), w));
  ['Trường THPT Lê Lợi, trường THCS Kim Đồng', 'Đoạn $HS$ vuông góc với $SBT$, $PT$ là tiếp tuyến', 'Tính $\\max f(x)$, $\\lim u_n$, 5 cm, giáo dục STEM', 'Hình chóp S.ABC, tam giác ABC', 'Dùng GeoGebra, file PDF'].forEach(s => eq('Được dùng, không báo: ' + s, vt(s), ''));
  t('Có mẫu của trường thì không soi đề mục', !V.check(V.parse(L1 + '# I. MỤC TIÊU\n- Tính được $x$.\n## Hoạt động của GV\nGiao bài.\n'), { anchors: [] }).some(x => /viết tắt/.test(x.msg)));
  t('Chỉ soi mục tiêu, không soi đề bài', !lv(L1 + '# I. MỤC TIÊU\n- Tính được $x$.\n# II. TIẾN TRÌNH DẠY HỌC\n## Hoạt động 1: Mở đầu (45 phút)\n### b) Nội dung\nEm hiểu gì về đồ thị này?\n', 'warn').some(x => /mơ hồ/.test(x)));
  t('Có bản tiếng Anh của cảnh báo mục tiêu', /^Vague words/.test(D.msgEn(lv(L1 + '# I. MỤC TIÊU\n- Nắm được định lí.\n', 'warn').find(x => /mơ hồ/.test(x)))));
  t('HTML được thoát', !/<img/.test(V.toHtml(V.parse(L1 + '<img src=x onerror=alert(1)>\n'), {})));
}

/* ===== 3. Mọi mẫu, mọi kiểu, cả hai cách trình bày; điền vào mẫu của trường */
const jobs = [];
for (const T of D.TPL) for (const kieu of T.id === 'phieu' ? ['gon'] : ['gon', 'du']) for (const vd of [0, 1]) {
  const md = D.tplMd(T.id, { kieu, vd }), m = V.parse(md), n = `Mẫu ${T.id}/${kieu}${vd ? '/ví dụ' : ''}`, C = V.check(m, {});
  t(n + ' không có lỗi', !C.some(x => x.lv === 'err'), C.filter(x => x.lv === 'err').map(x => x.msg).join('; '));
  if (vd) t(n + ' không có cảnh báo', !C.some(x => x.lv === 'warn'), C.filter(x => x.lv === 'warn').map(x => x.msg).join('; '));
  for (const trinhbay of ['bang', 'vanxuoi']) {
    const bytes = V.toDocx(m, { trinhbay, ver: D.verText }), tex = V.toTex(m, { trinhbay }), k = n + '/' + trinhbay;
    jobs.push(docxErr(bytes).then(e => t(k + ' docx', !e, e)), docText(bytes).then(x => { const c = x.split('<m:oMath>').length - 1; t(k + ' đủ công thức', c >= m.stats.math, `${c} trên ${m.stats.math}`); }));
    const st = []; let e = ''; for (const q of tex.replace(/\\\\/g, '').matchAll(/\\(begin|end)\{([^}]*)\}/g)) { if (q[1] === 'begin') st.push(q[2]); else if (st.pop() !== q[2]) e = q[2]; } t(k + ' tex đóng mở đúng', !e && !st.length, e + st); t(k + ' không dùng hidelinks', !/hidelinks/.test(tex));
  }
  /* mẫu trống của trang đóng vai mẫu của trường: nội dung không được mất */
  if (vd && T.id !== 'phieu') jobs.push((async () => {
    const tpl = await V.readTemplate(V.toDocx(V.parse(D.tplMd(T.id, { kieu: 'du', vd: 0 })), { trinhbay: 'bang' }), 'mau.docx'), r = V.fillTemplate(tpl, m, { ver: D.verText }), e = await docxErr(r.bytes); t(n + ' điền mẫu', !e, e);
    const c = (await docText(r.bytes)).split('<m:oMath>').length - 1; t(n + ' điền mẫu đủ công thức', c >= m.stats.math, `${c} trên ${m.stats.math}`);
  })());
}

/* ===== 4. Dữ liệu */
const uniq = (n, a) => { const d = a.filter((x, i) => a.indexOf(x) !== i); t(n + ' không trùng mã', !d.length, d.join()); }, ID = new Set(D.RULES.map(r => r.id)), DATE = /^\d{4}-\d{2}-\d{2}$/;
uniq('Quy tắc', D.RULES.map(r => r.id)); uniq('Văn bản', D.DOCS.map(d => d.id)); uniq('YCCĐ', Y.map(y => y[0])); uniq('Hướng dẫn', D.HOWTO.map(h => h.id));
D.RULES.forEach(r => { t(r.id + ' đủ trường', r.ten && r.vi && D.GROUPS[r.g] && D.LOAI[r.loai] && r.id.startsWith(r.g + '-')); if (r.loai === 'qd') t(r.id + ' là quy định thì phải có văn bản', (r.vb || []).length > 0); (r.vb || []).forEach(b => t(`${r.id} dẫn ${b}`, D.basis(b).doc)); for (const k of ['nen', 'khong']) if (r[k]) try { V.snip(r[k]); } catch (e) { t(`${r.id}.${k} hiển thị được`, false, e.message); } });
D.TPL.forEach(x => (x.vb || []).forEach(b => t(`Mẫu ${x.id} dẫn ${b}`, D.basis(b).doc)));
D.PITFALLS.forEach(p => t('Lỗi thường gặp trỏ tới ' + p[2], ID.has(p[2])));
D.DOCS.forEach(d => { t(d.id + ' đủ trường', d.so && d.ten && d.tom && d.toan && D.TT[d.tt] && DATE.test(d.ngay) && DATE.test(d.rev) && DATE.test(d.kt) && (!d.hl || DATE.test(d.hl))); t(d.id + ' có link nguồn', d.src.length > 0 && d.src.every(s => /^https:\/\//.test(s[1]))); d.src.filter(s => s[2]).forEach(s => t(`${d.id} nguồn chính thức`, /(^|\.)(chinhphu\.vn|vbpl\.vn|moet\.gov\.vn)$/.test(new URL(s[1]).hostname), s[1])); });
const nyc = Y.reduce((a, y) => a + y[7].length, 0); eq('Số nội dung YCCĐ', Y.length, 173); eq('Số yêu cầu cần đạt', nyc, 616); t('YCCĐ đủ lớp 6-12', [6, 7, 8, 9, 10, 11, 12].every(l => Y.some(y => y[1] === l))); t('YCCĐ không có câu rỗng', Y.every(y => y[7].length && y[7].every(s => s.trim().length > 8)));

/* ===== 5. Phiên bản: sửa văn bản thì phải nâng phiên bản và ghi nhật ký */
eq('VER.web khớp nhật ký', D.VER.web, D.LOG[0].v); eq('VER.vb khớp nhật ký', D.VER.vb, D.LOG[0].vb);
t('DOCS khớp dấu trong nhật ký', hash() === D.LOG[0].hash, `được ${hash()}, nhật ký ghi ${D.LOG[0].hash}. Nếu vừa sửa DOCS: nâng VER.vb, thêm mục LOG, rồi ghi dấu mới`);
t('Không văn bản nào mới hơn VER.vb', D.DOCS.every(d => d.rev <= D.VER.vb), D.DOCS.filter(d => d.rev > D.VER.vb).map(d => d.id).join());
D.LOG.forEach((l, i) => { t(`Nhật ký ${l.v} có hai ngôn ngữ`, l.doi.length === l.doien.length); l.vbdoi.forEach(x => t(`Nhật ký ${l.v} dẫn ${x[0]}`, D.docOf(x[0]))); if (i) t('Nhật ký xếp mới trước', D.LOG[i - 1].vb >= l.vb); });
{
  /* giả lập một văn bản vừa bị sửa đổi */
  const d = D.docOf('cv5512'), rev = d.rev; t('Hiện không có quy tắc cũ', !D.RULES.concat(D.TPL).some(x => D.stale(x).length), D.RULES.filter(x => D.stale(x).length).map(x => x.id).join());
  d.rev = '2027-03-01'; D.LOG.unshift({ v: '1.1.0', vb: '2027-03-01', vbdoi: [['cv5512', 'sua', 'thử']], doi: [], doien: [] });
  t('Văn bản đổi thì quy tắc thành Cần rà soát', D.stale(D.RULES.find(r => r.id === 'KH-01')).length === 1); eq('Chênh lệch từ bản cũ', D.changesSince('2026-12-31').map(x => x.id).join(), 'cv5512'); eq('Bản mới không có chênh lệch', D.changesSince('2027-03-01').length, 0);
  d.rev = rev; D.LOG.shift();
}
eq('Đọc dấu phiên bản', JSON.stringify(D.parseVer(V.parse(D.tplMd('moi', { vd: 1 })).meta.vedu)), JSON.stringify(D.VER));

/* ===== 6. Giao diện, prompt, skill */
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'); let n = 0;
for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)) { n++; try { new Function(m[1]); ok++; } catch (e) { t('Script ' + n + ' trong index.html', false, e.message); } } t('index.html có script', n > 0);
for (const f of ['core', 'yccd', 'data', 'skill']) { t(`index.html nạp js/${f}.js`, html.includes(`js/${f}.js`)); t(`js/${f}.js không chứa thẻ đóng script`, !/<\/script/i.test(fs.readFileSync(path.join(ROOT, 'js', f + '.js'), 'utf8'))); }
for (const k in D.UI) t('Chuỗi ' + k + ' có hai ngôn ngữ', D.UI[k].length === 2 && D.UI[k].every(x => typeof x === 'string' && (x || k === 'vionly')));
for (const m of new Set([...html.matchAll(/\bt\('([a-z_0-9]+)'\)/g)].map(x => x[1]))) t('Chuỗi ' + m + ' có trong UI', D.UI[m]);
const HW = new Set(D.HOWTO.map(h => h.id)); D.HOWTO.forEach(h => ['vi', 'en'].forEach(l => { t(`Hướng dẫn ${h.id} có ${l}`, h[l] && h[l][0] && h[l][1]); for (const m of h[l][1].matchAll(/#\/huong-dan\/([a-z-]+)/g)) t(`Hướng dẫn ${h.id} trỏ tới ${m[1]}`, HW.has(m[1])); for (const m of h[l][1].matchAll(/#\/quy-tac\/([A-Z]+-\d+)/g)) t(`Hướng dẫn ${h.id} trỏ tới ${m[1]}`, ID.has(m[1])); }));
const pages = K.aiPages(), sk = K.skillFiles(); for (const o of [pages, sk]) for (const f in o) t('Sinh ' + f, typeof o[f] === 'string' && o[f].length > 40 && !/undefined|\[object Object\]/.test(o[f].replace(/=== undefined|undefined'|'undefined|!== undefined|: undefined|typeof undefined/g, '') && !/\.cjs$/.test(f) ? o[f] : ''));
t('SKILL.md có tên và mô tả', /^---\nname: vedu\ndescription: .{40,1024}\n/.test(sk['SKILL.md'])); for (const m of sk['SKILL.md'].matchAll(/`((?:references|scripts)\/[\w.-]+)`/g)) t('SKILL.md trỏ tới ' + m[1], sk[m[1]]);
t('Không file nào có gạch dài hoặc hidelinks', !Object.values(pages).concat(D.RULES.map(r => r.vi)).some(x => /—/.test(x)));
{
  /* Dùng tên "kế hoạch bài dạy"; từ cũ chỉ còn trong ngoặc kép (quy tắc KH-10) và phần mô tả để AI nhận ra skill */
  const old = s => /giáo án/i.test(s.replace(/"giáo án"/gi, '').replace(/^description:.*$/m, ''));
  for (const o of [pages, sk]) for (const f in o) t(f + ' không dùng từ cũ', !old(o[f])); for (const k in D.UI) t('Chuỗi ' + k + ' không dùng từ cũ', !D.UI[k].some(old));
  /* Viết đủ chữ: GV, HS, SGK chỉ còn trong quy tắc KY-10 và các dòng nhắc về chính nó */
  const short = s => s.split('\n').some(l => /(?<![\p{L}\p{N}-])(GV|HS|SGK)(?![\p{L}\p{N}-])/u.test(l) && !/TXĐ|GTLN/.test(l));
  for (const o of [pages, sk]) for (const f in o) if (!/\.cjs$/.test(f)) t(f + ' không viết tắt GV, HS, SGK', !short(o[f])); for (const k in D.UI) t('Chuỗi ' + k + ' không viết tắt', !short(D.UI[k][0])); D.HOWTO.forEach(h => t(`Hướng dẫn ${h.id} không viết tắt`, !short(h.vi.join('\n'))));
  D.HOWTO.forEach(h => t(`Hướng dẫn ${h.id} không dùng từ cũ`, !old(h.vi.join(' ') + h.en.join(' ')))); t('index.html không dùng từ cũ', !old(html));
}
try { execFileSync(process.execPath, [path.join(__dirname, 'build-ai.js'), '--check'], { encoding: 'utf8' }); ok++; } catch (e) { t('File sinh sẵn đã cập nhật', false, '\n' + (e.stdout || e.message).trim()); }

Promise.all(jobs).then(() => { bad.forEach(b => console.log('HỎNG  ' + b)); console.log(`${ok} đạt, ${bad.length} hỏng.`); process.exitCode = bad.length ? 1 : 0; });
