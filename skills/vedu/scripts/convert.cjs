#!/usr/bin/env node
/* Sinh tự động từ js/core.js của vedu-stuffs. Đừng sửa tay. Cần Node 18 trở lên, không cần cài gì thêm. */
'use strict';
const VER = "v1.0.1 · VB 2026-12-31";
const V = (function () {
'use strict';

/* ============================================================ 1. TIỆN ÍCH */
const enc = s => new TextEncoder().encode(s);
const dec = b => new TextDecoder('utf-8').decode(b);
const xesc = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
  .replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* Bỏ dấu, viết thường, gộp khoảng trắng: để so đề mục mà không vướng cách gõ. */
const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase()
  .replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();

let CRC = null;
function crc32(b) {
  if (!CRC) {
    CRC = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; CRC[n] = c >>> 0; }
  }
  let c = 0xFFFFFFFF;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
function concat(list) {
  const out = new Uint8Array(list.reduce((n, x) => n + x.length, 0));
  let p = 0; for (const x of list) { out.set(x, p); p += x.length; }
  return out;
}
/* Ghi zip không nén. files: [{name, data: string | Uint8Array}] */
function zip(files) {
  const parts = [], central = []; let off = 0;
  const date = ((2026 - 1980) << 9) | (12 << 5) | 31;
  for (const f of files) {
    const name = enc(f.name), data = typeof f.data === 'string' ? enc(f.data) : f.data, crc = crc32(data);
    const lh = new Uint8Array(30 + name.length), a = new DataView(lh.buffer);
    a.setUint32(0, 0x04034b50, true); a.setUint16(4, 20, true); a.setUint16(6, 0x0800, true); a.setUint16(12, date, true);
    a.setUint32(14, crc, true); a.setUint32(18, data.length, true); a.setUint32(22, data.length, true); a.setUint16(26, name.length, true);
    lh.set(name, 30); parts.push(lh, data);
    const ch = new Uint8Array(46 + name.length), b = new DataView(ch.buffer);
    b.setUint32(0, 0x02014b50, true); b.setUint16(4, 20, true); b.setUint16(6, 20, true); b.setUint16(8, 0x0800, true); b.setUint16(14, date, true);
    b.setUint32(16, crc, true); b.setUint32(20, data.length, true); b.setUint32(24, data.length, true); b.setUint16(28, name.length, true); b.setUint32(42, off, true);
    ch.set(name, 46); central.push(ch); off += lh.length + data.length;
  }
  const cd = concat(central), end = new Uint8Array(22), e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cd.length, true); e.setUint32(16, off, true);
  return concat(parts.concat([cd, end]));
}
const MAX_UNZIP = 80 * 1024 * 1024;
async function inflate(b, limit) {
  if (typeof DecompressionStream === 'function') {
    try {
      const rd = new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), out = []; let n = 0;
      for (;;) { const r = await rd.read(); if (r.done) break; n += r.value.length; if (n > limit) throw new Error('File giải nén quá lớn.'); out.push(r.value); }
      return concat(out);
    } catch (e) { if (typeof require !== 'function' || /quá lớn/.test(e.message)) throw e; }
  }
  return new Uint8Array(require('zlib').inflateRawSync(b, { maxOutputLength: limit }));
}
async function unzip(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let e = bytes.length - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Không phải file .docx (không đọc được cấu trúc zip).');
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true), left = MAX_UNZIP;
  const files = [];
  for (let i = 0; i < n; i++) {
    if (v.getUint32(p, true) !== 0x02014b50) throw new Error('File .docx bị hỏng.');
    const m = v.getUint16(p + 10, true), cs = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), lo = v.getUint32(p + 42, true);
    const name = dec(bytes.subarray(p + 46, p + 46 + nl));
    const s = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), raw = bytes.subarray(s, s + cs);
    if (!name.endsWith('/')) {
      if (m !== 0 && m !== 8) throw new Error('File .docx dùng kiểu nén lạ.');
      const data = m ? await inflate(raw, left) : raw.slice();
      left -= data.length; if (left < 0) throw new Error('File giải nén quá lớn.');
      files.push({ name, data });
    }
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return files;
}

/* ============================================================ 2. LATEX -> OMML (Equation của Word) */
const SYM = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ',
  lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', varpi: 'ϖ', rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ',
  chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  infty: '∞', partial: '∂', nabla: '∇', forall: '∀', exists: '∃', nexists: '∄', emptyset: '∅', varnothing: '∅', angle: '∠', measuredangle: '∡', triangle: '△',
  square: '□', Box: '□', blacksquare: '■', bigcirc: '○', ell: 'ℓ', hbar: 'ℏ', Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ', prime: '′', degree: '°', dagger: '†', star: '⋆', bigstar: '★',
  ldots: '…', dots: '…', dotsc: '…', dotso: '…', cdots: '⋯', dotsb: '⋯', dotsm: '⋯', vdots: '⋮', ddots: '⋱', checkmark: '✓', diamond: '⋄', complement: '∁', therefore: '∴', because: '∵',
  lnot: '¬', neg: '¬', top: '⊤', bot: '⊥', backslash: '\\', lbrace: '{', rbrace: '}', lbrack: '[', rbrack: ']', colon: ':'
};
const SREL = {
  le: '≤', leq: '≤', leqslant: '⩽', ge: '≥', geq: '≥', geqslant: '⩾', ne: '≠', neq: '≠', approx: '≈', equiv: '≡', sim: '∼', simeq: '≃', cong: '≅', backsim: '∽', propto: '∝',
  ll: '≪', gg: '≫', in: '∈', notin: '∉', ni: '∋', subset: '⊂', supset: '⊃', subseteq: '⊆', supseteq: '⊇', nsubseteq: '⊈', subsetneq: '⊊', nsubset: '⊄', mid: '∣', nmid: '∤',
  parallel: '∥', nparallel: '∦', perp: '⊥', to: '→', rightarrow: '→', leftarrow: '←', gets: '←', leftrightarrow: '↔', Rightarrow: '⇒', Leftarrow: '⇐', Leftrightarrow: '⇔',
  implies: '⇒', impliedby: '⇐', iff: '⇔', Longrightarrow: '⟹', Longleftrightarrow: '⟺', longrightarrow: '⟶', longleftarrow: '⟵', mapsto: '↦', longmapsto: '⟼', uparrow: '↑', downarrow: '↓',
  nearrow: '↗', searrow: '↘', rightleftharpoons: '⇌', prec: '≺', succ: '≻', models: '⊨', vdash: '⊢', asymp: '≍', doteq: '≐', lt: '<', gt: '>', Vert: '‖'
};
const SBIN = {
  cdot: '⋅', times: '×', div: '÷', pm: '±', mp: '∓', ast: '∗', circ: '∘', bullet: '∙', cup: '∪', cap: '∩', setminus: '∖', smallsetminus: '∖', wedge: '∧', land: '∧', vee: '∨', lor: '∨',
  oplus: '⊕', otimes: '⊗', odot: '⊙'
};
const NARY = { sum: '∑', prod: '∏', coprod: '∐', int: '∫', iint: '∬', iiint: '∭', oint: '∮', bigcup: '⋃', bigcap: '⋂', bigvee: '⋁', bigwedge: '⋀' };
const FUNCS = 'sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh coth log ln lg exp arg deg ker dim hom cotan tg cotg'.split(' ');
const LIMF = { lim: 'lim', limsup: 'lim sup', liminf: 'lim inf', max: 'max', min: 'min', sup: 'sup', inf: 'inf', det: 'det', gcd: 'gcd', Pr: 'Pr' };
const ACC = { hat: '\u0302', widehat: '\u0302', check: '\u030C', tilde: '\u0303', widetilde: '\u0303', dot: '\u0307', ddot: '\u0308', vec: '\u20D7', overrightarrow: '\u20D7', overleftarrow: '\u20D6', overleftrightarrow: '\u20E1' };
const SPACE = { quad: '\u2003', qquad: '\u2003\u2003', enspace: '\u2002', thinspace: '\u2009', medspace: '\u205F', thickspace: '\u2005', space: ' ', nobreakspace: '\u00A0' };
const SPESC = { ',': '\u2009', ':': '\u205F', '>': '\u205F', ';': '\u2005', ' ': ' ', '\n': ' ', '!': '' };
const MSTY = { mathrm: { sty: 'p' }, mathit: { sty: 'i' }, mathbf: { sty: 'b' }, boldsymbol: { sty: 'bi' }, bm: { sty: 'bi' }, pmb: { sty: 'bi' }, mathbb: { sty: 'p', scr: 'double-struck' }, Bbb: { sty: 'p', scr: 'double-struck' },
  mathcal: { sty: 'p', scr: 'script' }, mathscr: { sty: 'p', scr: 'script' }, mathfrak: { sty: 'p', scr: 'fraktur' }, mathsf: { sty: 'p', scr: 'sans-serif' }, mathtt: { sty: 'p', scr: 'monospace' }, mathnormal: {} };
const TXT = { text: {}, textrm: {}, textnormal: {}, mbox: {}, hbox: {}, textbf: { b: 1 }, textit: { i: 1 }, emph: { i: 1 } };
const SKIP = new Set(('displaystyle textstyle scriptstyle scriptscriptstyle limits nolimits big Big bigg Bigg bigl bigr Bigl Bigr biggl biggr Biggl Biggr bigm Bigm nonumber notag hline centering allowbreak ' +
  'strut mathstrut relax normalsize small large mathop mathrel mathbin mathord mathopen mathclose mathpunct mathinner smallskip noindent ensuremath protect').split(' '));
const DELIM = { langle: '⟨', rangle: '⟩', lvert: '|', rvert: '|', vert: '|', lVert: '‖', rVert: '‖', Vert: '‖', '|': '‖', '{': '{', '}': '}', lbrace: '{', rbrace: '}', lbrack: '[', rbrack: ']', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', lgroup: '(', rgroup: ')', backslash: '\\', uparrow: '↑', downarrow: '↓' };

function texTokens(s) {
  const out = [], re = /\\([a-zA-Z]+)|\\([\s\S])|(\s+)|(\d+)|([\s\S])/gu; let m;
  while ((m = re.exec(s))) out.push(m[1] ? { c: 'cmd', v: m[1], s: m[0] } : m[2] ? { c: 'esc', v: m[2], s: m[0] } : m[3] ? { c: 'ws', v: ' ', s: m[0] } : m[4] ? { c: 'num', v: m[4], s: m[0] } : { c: 'ch', v: m[5] || m[0], s: m[0] });
  return out;
}
const R = (s, cls, o) => Object.assign({ t: 'r', s, cls: cls || 'ord' }, o || {});
const isCh = (k, v) => k && k.c === 'ch' && k.v === v;
const isCmd = (k, v) => k && k.c === 'cmd' && k.v === v;

class TexParser {
  constructor(s, warn) { this.k = texTokens(s); this.i = 0; this.warn = warn; }
  raw() { return this.k[this.i]; }
  peek() { while (this.k[this.i] && this.k[this.i].c === 'ws') this.i++; return this.k[this.i]; }
  next() { const t = this.peek(); this.i++; return t; }
  list(stop) {
    const out = [];
    for (;;) {
      const k = this.peek();
      if (!k || stop(k)) break;
      if (k.c === 'ch' && (k.v === '^' || k.v === '_' || k.v === "'" || k.v === '’')) { this.script(out); continue; }
      const n = this.atom();
      if (Array.isArray(n)) out.push(...n); else if (n) out.push(n);
    }
    return bind(out);
  }
  script(out) {
    let base = out[out.length - 1];
    if (base && base.t !== 'sp') out.pop(); else base = { t: 'g', k: [] };
    let sub = null, sup = null, pr = '';
    for (;;) {
      const k = this.peek();
      if (isCh(k, "'") || isCh(k, '’')) { this.i++; pr += '′'; }
      else if (isCh(k, '^')) { this.i++; sup = (sup || []).concat(this.arg()); }
      else if (isCh(k, '_')) { this.i++; sub = (sub || []).concat(this.arg()); }
      else if (isCmd(k, 'limits') || isCmd(k, 'nolimits')) this.i++;
      else break;
    }
    if (sup && !sub && !pr && sup.length === 1 && sup[0].t === 'r' && (sup[0].s === '∘' || sup[0].s === '°' || sup[0].s === '○')) { out.push(base, R('°', 'ord', { sty: 'p' })); return; }
    if (pr) sup = [R(pr, 'ord', { sty: 'p' })].concat(sup || []);
    if (base.t === 'nary' || base.t === 'fn') { if (sub) base.sub = sub; if (sup) base.sup = sup; out.push(base); return; }
    if (base.t === 'brace') { base.lim = base.pos === 'top' ? sup || sub : sub || sup; out.push(base); return; }
    out.push({ t: 'ss', k: [base], sub, sup });
  }
  arg() {
    const k = this.peek();
    if (!k) return [];
    if (isCh(k, '{')) return this.group();
    if (k.c === 'num' && k.v.length > 1) { this.k[this.i] = { c: 'num', v: k.v.slice(1), s: k.v.slice(1) }; return [R(k.v[0])]; }
    const n = this.atom();
    return n ? [].concat(n) : [];
  }
  group() { this.next(); const l = this.list(k => isCh(k, '}')); this.next(); return l; }
  opt() { if (!isCh(this.peek(), '[')) return null; this.next(); const l = this.list(k => isCh(k, ']')); this.next(); return l; }
  rawGroup() {
    if (!isCh(this.peek(), '{')) { const t = this.next(); return t ? t.s : ''; }
    this.i++; let d = 1, s = '';
    while (this.k[this.i]) { const t = this.k[this.i++]; if (isCh(t, '{')) d++; else if (isCh(t, '}') && !--d) break; s += t.s; }
    return s;
  }
  delim() {
    const t = this.next(); if (!t) return '';
    if (t.c === 'ch') return t.v === '.' ? '' : t.v === '<' ? '⟨' : t.v === '>' ? '⟩' : t.v;
    if (DELIM[t.v] != null) return DELIM[t.v];
    this.warn('\\' + t.v); return '';
  }
  atom() {
    const k = this.next(), v = k.v;
    if (k.c === 'num') return R(v);
    if (k.c === 'esc') {
      if (v in SPESC) return SPESC[v] ? { t: 'sp', s: SPESC[v] } : null;
      if (v === '\\') return { t: 'sp', s: ' ' };
      if (v === '|') return R('‖');
      return R(v, v === '{' ? 'open' : v === '}' ? 'close' : 'ord');
    }
    if (k.c === 'ch') {
      if (v === '{') { this.i--; return { t: 'g', k: this.group() }; }
      if (v === '}') return null;
      if (v === '~') return { t: 'sp', s: '\u00A0' };
      if (v === '-') return R('−', 'bin');
      if (v === '+') return R('+', 'bin');
      if (v === '*') return R('∗', 'bin');
      if ('=<>≤≥≠≈≡∼≅∈∉⊂⊆⇒⇔→∥⊥'.includes(v)) return R(v, 'rel');
      if ('([⟨'.includes(v)) return R(v, 'open');
      if (')]⟩'.includes(v)) return R(v, 'close');
      if (',;'.includes(v)) return R(v, 'punct');
      if (v === '&') return { t: 'amp' };
      if (/[^\u0000-\u024F\u0370-\u03FF\u2000-\u2BFF]/u.test(v) || /[À-ỹĐđ]/.test(v)) return R(v, 'ord', { nor: 1 });
      return R(v);
    }
    return this.cmd(v);
  }
  cmd(v) {
    if (SYM[v]) return R(SYM[v], 'ord', /^[A-Z]/.test(v) && /[Α-Ω]/.test(SYM[v]) ? { sty: 'p' } : null);
    if (SREL[v]) return R(SREL[v], 'rel');
    if (SBIN[v]) return R(SBIN[v], 'bin');
    if (SPACE[v]) return { t: 'sp', s: SPACE[v] };
    if (NARY[v]) return { t: 'nary', chr: NARY[v], int: /int/.test(v) };
    if (FUNCS.includes(v)) return { t: 'fn', name: v };
    if (LIMF[v]) return { t: 'fn', name: LIMF[v], lim: 1 };
    if (ACC[v]) return { t: 'acc', chr: ACC[v], k: this.arg() };
    if (MSTY[v]) {
      const k = this.arg();
      /* \\mathrm{ƯCLN}: có chữ Việt thì cả cụm là chữ thường, không tách từng ký tự */
      if (MSTY[v].sty === 'p' && !MSTY[v].scr && k.some(n => n.nor) && k.every(n => n.t === 'r' || n.t === 'sp')) return R(flat(k), 'ord', { nor: 1 });
      return { t: 'g', k: restyle(k, MSTY[v]) };
    }
    if (TXT[v]) return R(this.rawGroup().replace(/\\([%$&#_{} ])/g, '$1').replace(/~/g, '\u00A0').replace(/\$/g, ''), 'ord', Object.assign({ nor: 1 }, TXT[v]));
    if (SKIP.has(v)) return null;
    switch (v) {
      case 'frac': case 'dfrac': case 'tfrac': case 'cfrac': return { t: 'frac', n: this.arg(), d: this.arg() };
      case 'binom': case 'dbinom': case 'tbinom': return { t: 'd', b: '(', e: ')', k: [[{ t: 'frac', nobar: 1, n: this.arg(), d: this.arg() }]] };
      case 'sqrt': { const deg = this.opt(); return { t: 'rad', deg, k: this.arg() }; }
      case 'overline': case 'bar': return { t: 'bar', pos: 'top', k: this.arg() };
      case 'underline': case 'underbar': return { t: 'bar', pos: 'bot', k: this.arg() };
      case 'overbrace': return { t: 'brace', chr: '⏞', pos: 'top', k: this.arg() };
      case 'underbrace': return { t: 'brace', chr: '⏟', pos: 'bot', k: this.arg() };
      case 'wideparen': case 'overparen': case 'overarc': case 'arc': return { t: 'brace', chr: '⏜', pos: 'top', k: this.arg() };
      case 'overset': case 'stackrel': {
        const o = this.arg(), e = this.arg(), s = flat(o);
        if (/^[⌢⏜]$/.test(s)) return { t: 'brace', chr: '⏜', pos: 'top', k: e };
        return { t: 'lim', pos: 'upp', k: e, lim: o };
      }
      case 'frown': return R('⌢');
      case 'underset': { const o = this.arg(), e = this.arg(); return { t: 'lim', pos: 'low', k: e, lim: o }; }
      case 'xrightarrow': case 'xleftarrow': case 'xRightarrow': { const lo = this.opt(), up = this.arg(), a = R({ xrightarrow: '→', xleftarrow: '←', xRightarrow: '⇒' }[v], 'rel'); const u = { t: 'lim', pos: 'upp', k: [a], lim: up }; return lo ? { t: 'lim', pos: 'low', k: [u], lim: lo } : u; }
      case 'boxed': case 'fbox': return { t: 'box', k: this.arg() };
      case 'operatorname': { const star = isCh(this.raw(), '*'); if (star) this.i++; return { t: 'fn', name: this.rawGroup().replace(/\\[,;: ]/g, ' '), lim: star ? 1 : 0 }; }
      case 'left': {
        const b = this.delim(), parts = []; const stop = k => isCmd(k, 'right') || isCmd(k, 'middle');
        let sep = '|';
        for (;;) { parts.push(this.list(stop)); const t = this.next(); if (!t || t.v === 'right') break; sep = this.delim(); }
        return { t: 'd', b, e: this.delim(), k: parts, sep };
      }
      case 'right': case 'middle': this.delim(); return null;
      case 'lvert': case 'lVert': case 'langle': case 'lfloor': case 'lceil': {
        const close = 'r' + v.slice(1), save = this.i, inner = this.list(k => isCmd(k, close));
        if (isCmd(this.peek(), close)) { this.next(); return { t: 'd', b: DELIM[v], e: DELIM[close], k: [inner] }; }
        this.i = save; return R(DELIM[v], 'open');
      }
      case 'rvert': case 'rVert': case 'rangle': case 'rfloor': case 'rceil': return R(DELIM[v], 'close');
      case 'vert': return R('|');
      case 'not': {
        const n = [].concat(this.atom() || [])[0], map = { '=': '≠', '∈': '∉', '⊂': '⊄', '⊆': '⊈', '∥': '∦', '∣': '∤', '∃': '∄', '≡': '≢', '⇒': '⇏', '⇔': '⇎' };
        return n && n.t === 'r' ? R(map[n.s] || n.s + '\u0338', 'rel') : n;
      }
      case 'pmod': return [{ t: 'sp', s: '\u2003' }, R('(', 'open'), R('mod', 'ord', { sty: 'p' }), { t: 'sp', s: '\u2005' }].concat(this.arg(), R(')', 'close'));
      case 'bmod': case 'mod': return [{ t: 'sp', s: '\u2005' }, R('mod', 'ord', { sty: 'p' }), { t: 'sp', s: '\u2005' }];
      case 'tag': { if (isCh(this.raw(), '*')) this.i++; return [{ t: 'sp', s: '\u2003' }, R('(' + this.rawGroup() + ')', 'ord', { nor: 1 })]; }
      case 'label': case 'phantom': case 'hphantom': case 'vphantom': case 'color': this.rawGroup(); return null;
      case 'textcolor': case 'colorbox': this.rawGroup(); return { t: 'g', k: this.arg() };
      case 'hspace': case 'mspace': case 'kern': case 'mkern': if (isCh(this.raw(), '*')) this.i++; if (isCh(this.peek(), '{')) this.rawGroup(); return { t: 'sp', s: '\u2003' };
      case 'substack': { const inner = new TexParser(this.rawGroup(), this.warn); return { t: 'm', rows: inner.rows(() => false), jc: ['center'] }; }
      case 'cancel': case 'bcancel': case 'xcancel': this.warn('\\' + v); return { t: 'g', k: this.arg() };
      case 'begin': return this.env();
      case 'end': this.rawGroup(); return null;
    }
    this.warn('\\' + v);
    return R('\\' + v, 'ord', { nor: 1 });
  }
  rows(stopEnv) {
    const rows = [[]];
    for (;;) {
      rows[rows.length - 1].push(this.list(k => isCh(k, '&') || (k.c === 'esc' && k.v === '\\') || stopEnv(k)));
      const k = this.peek();
      if (!k || stopEnv(k)) break;
      this.i++;
      if (k.c === 'esc') {
        const rest = this.k.slice(this.i, this.i + 8).map(t => t.s).join(''), m = /^\s*\[\s*-?[\d.]+\s*(pt|em|ex|mm|cm)\s*\]/.exec(rest);
        if (m) { let n = 0; while (n < m[0].length) n += this.k[this.i++].s.length; }
        rows.push([]);
      }
    }
    const last = rows[rows.length - 1];
    if (rows.length > 1 && last.every(c => !c.length)) rows.pop();
    return rows;
  }
  env() {
    const name = this.rawGroup().replace('*', '').trim();
    let spec = '';
    if (name === 'array' || name === 'alignedat') { this.opt(); spec = this.rawGroup(); } else if (/^(aligned|gathered|split)$/.test(name) && isCh(this.peek(), '[')) this.opt();
    const rows = this.rows(k => isCmd(k, 'end'));
    this.next(); this.rawGroup();
    const jcs = { l: 'left', c: 'center', r: 'right' };
    const mat = jc => ({ t: 'm', rows, jc });
    const wrap = { pmatrix: '()', bmatrix: '[]', Bmatrix: '{}', vmatrix: '||', Vmatrix: '‖‖' }[name];
    if (wrap) return { t: 'd', b: wrap[0], e: wrap[1], k: [[mat(['center'])]] };
    switch (name) {
      case 'cases': case 'dcases': return { t: 'd', b: '{', e: '', k: [[mat(['left'])]] };
      case 'rcases': return { t: 'd', b: '', e: '}', k: [[mat(['left'])]] };
      case 'matrix': case 'smallmatrix': return mat(['center']);
      case 'array': return mat((spec.replace(/[@!><pmb]\{[^}]*\}/g, '').match(/[lcr]/g) || ['c']).map(c => jcs[c]));
      case 'gathered': case 'gather': return mat(['center']);
      case 'aligned': case 'align': case 'split': case 'alignedat': case 'eqnarray': case 'flalign': return { t: 'eq', rows };
      case 'equation': return { t: 'g', k: [].concat(...rows.map(r => [].concat(...r))) };
    }
    this.warn('\\begin{' + name + '}'); return mat(['left']);
  }
}
function flat(l) { return l.map(n => n.t === 'r' || n.t === 'sp' ? n.s : n.k ? flat([].concat(...[].concat(n.k))) : '').join(''); }
function restyle(l, o) {
  return l.map(n => {
    if (n.t === 'r') return n.nor ? n : Object.assign({}, n, o);
    const c = Object.assign({}, n);
    if (c.t === 'd') c.k = c.k.map(x => restyle(x, o)); else if (Array.isArray(c.k)) c.k = restyle(c.k, o);
    for (const f of ['n', 'd', 'sub', 'sup']) if (Array.isArray(c[f])) c[f] = restyle(c[f], o);
    return c;
  });
}
/* Word cần toán hạng nằm trong sin, lim, tổng, tích phân; LaTeX thì không, nên phải tự gom. */
function bind(a) {
  const out = [];
  for (let i = a.length - 1; i >= 0; i--) {
    const n = a[i];
    if ((n.t === 'nary' || n.t === 'fn') && !n.k) {
      let j = 0; while (out[j] && out[j].t === 'sp') j++;
      const start = j, big = n.t === 'nary' || n.lim;
      const isD = x => x && x.t === 'r' && x.s === 'd' || x && x.t === 'g' && x.k.length === 1 && x.k[0].s === 'd';
      const hasD = n.int && out.some((x, q) => isD(x) && out[q + 1]);
      for (; j < out.length; j++) {
        const x = out[j];
        if (x.t === 'amp') break;
        if (hasD && isD(x)) { j += 2; break; }
        if (x.t === 'r' && x.cls === 'open') {
          let d = 0, q = j;
          for (; q < out.length; q++) { if (out[q].t === 'r' && out[q].cls === 'open') d++; if (out[q].cls === 'close' && !--d) break; if (out[q].t === 'ss' && out[q].k[0].cls === 'close' && !--d) break; }
          if (q >= out.length) break;
          j = q; if (big) continue; j++; break;
        }
        if (x.t === 'r' && (x.cls === 'rel' || x.cls === 'punct' || x.cls === 'close')) break;
        if (x.t === 'r' && x.cls === 'bin' && !hasD && !'⋅×'.includes(x.s)) { if (j === start && !big) continue; break; }
        if (!big && j > start && (x.t === 'sp' || x.t === 'fn' || x.t === 'nary' || (x.t === 'r' && x.cls === 'bin'))) break;
      }
      const k = out.slice(start, j);
      if (k.length) { n.k = k; out.splice(0, j); }
    }
    out.unshift(n);
  }
  return out;
}
const MF = '<w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>';
function omml(nodes, sz) {
  const szx = sz ? `<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/>` : '';
  const ctrl = `<m:ctrlPr><w:rPr>${MF}<w:i/>${szx}</w:rPr></m:ctrlPr>`;
  const run = n => {
    const p = n.nor ? '<m:nor/>' : (n.scr ? `<m:scr m:val="${n.scr}"/>` : '') + (n.sty ? `<m:sty m:val="${n.sty}"/>` : '');
    const bold = n.b || n.sty === 'b' || n.sty === 'bi', it = n.i || n.sty === 'bi';
    return `<m:r>${p ? `<m:rPr>${p}</m:rPr>` : ''}<w:rPr>${MF}${bold ? '<w:b/>' : ''}${it ? '<w:i/>' : ''}${szx}</w:rPr><m:t xml:space="preserve">${xesc(n.s)}</m:t></m:r>`;
  };
  const same = (a, b) => a.nor === b.nor && a.sty === b.sty && a.scr === b.scr && a.b === b.b && a.i === b.i;
  const L = l => {
    let s = '', cur = null;
    const flush = () => { if (cur) s += run(cur); cur = null; };
    const walk = x => {
      for (const n of x) {
        if (n.t === 'g') { walk(n.k); continue; }
        if (n.t === 'r' || n.t === 'sp' || n.t === 'amp') {
          const q = n.t === 'r' ? n : { s: n.t === 'amp' ? '&' : n.s };
          const plain = { s: q.s, nor: q.nor, sty: q.sty, scr: q.scr, b: q.b, i: q.i };
          if (cur && same(cur, plain)) cur.s += plain.s; else { flush(); cur = plain; }
          continue;
        }
        flush(); s += N(n);
      }
    };
    walk(l); flush();
    return s;
  };
  const E = (l, tag) => `<m:${tag || 'e'}>${(l && l.length && L(l)) || run({ s: '\u200B' })}</m:${tag || 'e'}>`;
  const scr = (e, sub, sup) => sub && sup ? `<m:sSubSup><m:sSubSupPr>${ctrl}</m:sSubSupPr>${e}${E(sub, 'sub')}${E(sup, 'sup')}</m:sSubSup>`
    : sub ? `<m:sSub><m:sSubPr>${ctrl}</m:sSubPr>${e}${E(sub, 'sub')}</m:sSub>` : `<m:sSup><m:sSupPr>${ctrl}</m:sSupPr>${e}${E(sup, 'sup')}</m:sSup>`;
  const N = n => {
    switch (n.t) {
      case 'ss': return scr(E(n.k), n.sub, n.sup);
      case 'frac': return `<m:f><m:fPr>${n.nobar ? '<m:type m:val="noBar"/>' : ''}${ctrl}</m:fPr>${E(n.n, 'num')}${E(n.d, 'den')}</m:f>`;
      case 'rad': return `<m:rad><m:radPr>${n.deg ? '' : '<m:degHide m:val="1"/>'}${ctrl}</m:radPr>${n.deg ? E(n.deg, 'deg') : '<m:deg/>'}${E(n.k)}</m:rad>`;
      case 'acc': return `<m:acc><m:accPr><m:chr m:val="${n.chr}"/>${ctrl}</m:accPr>${E(n.k)}</m:acc>`;
      case 'bar': return `<m:bar><m:barPr><m:pos m:val="${n.pos}"/>${ctrl}</m:barPr>${E(n.k)}</m:bar>`;
      case 'box': return `<m:borderBox><m:borderBoxPr>${ctrl}</m:borderBoxPr>${E(n.k)}</m:borderBox>`;
      case 'brace': {
        const g = `<m:groupChr><m:groupChrPr><m:chr m:val="${n.chr}"/><m:pos m:val="${n.pos}"/><m:vertJc m:val="${n.pos === 'top' ? 'bot' : 'top'}"/>${ctrl}</m:groupChrPr>${E(n.k)}</m:groupChr>`;
        const tag = n.pos === 'top' ? 'limUpp' : 'limLow';
        return n.lim ? `<m:${tag}><m:${tag}Pr>${ctrl}</m:${tag}Pr><m:e>${g}</m:e>${E(n.lim, 'lim')}</m:${tag}>` : g;
      }
      case 'lim': { const tag = n.pos === 'upp' ? 'limUpp' : 'limLow'; return `<m:${tag}><m:${tag}Pr>${ctrl}</m:${tag}Pr>${E(n.k)}${E(n.lim, 'lim')}</m:${tag}>`; }
      case 'd': return `<m:d><m:dPr><m:begChr m:val="${xesc(n.b)}"/>${n.k.length > 1 ? `<m:sepChr m:val="${xesc(n.sep)}"/>` : ''}<m:endChr m:val="${xesc(n.e)}"/>${ctrl}</m:dPr>${n.k.map(x => E(x)).join('')}</m:d>`;
      case 'nary': return `<m:nary><m:naryPr><m:chr m:val="${n.chr}"/><m:limLoc m:val="${n.int ? 'subSup' : 'undOvr'}"/>${n.sub ? '' : '<m:subHide m:val="1"/>'}${n.sup ? '' : '<m:supHide m:val="1"/>'}${ctrl}</m:naryPr>${n.sub ? E(n.sub, 'sub') : '<m:sub/>'}${n.sup ? E(n.sup, 'sup') : '<m:sup/>'}${E(n.k)}</m:nary>`;
      case 'fn': {
        const nm = run({ s: n.name, sty: 'p' });
        let f = nm;
        if (n.lim && n.sub) f = `<m:limLow><m:limLowPr>${ctrl}</m:limLowPr><m:e>${nm}</m:e>${E(n.sub, 'lim')}</m:limLow>`;
        else if (n.sub || n.sup) f = scr(`<m:e>${nm}</m:e>`, n.sub, n.sup);
        return n.k ? `<m:func><m:funcPr>${ctrl}</m:funcPr><m:fName>${f}</m:fName>${E(n.k)}</m:func>` : f;
      }
      case 'm': {
        const cols = Math.max(...n.rows.map(r => r.length)), jc = Array.from({ length: cols }, (_, i) => n.jc[i] || n.jc[n.jc.length - 1]);
        return `<m:m><m:mPr><m:mcs>${jc.map(j => `<m:mc><m:mcPr><m:count m:val="1"/><m:mcJc m:val="${j}"/></m:mcPr></m:mc>`).join('')}</m:mcs>${ctrl}</m:mPr>` +
          n.rows.map(r => `<m:mr>${jc.map((_, i) => E(r[i])).join('')}</m:mr>`).join('') + '</m:m>';
      }
      case 'eq': return `<m:eqArr><m:eqArrPr>${ctrl}</m:eqArrPr>${n.rows.map(r => E([].concat(...r.map((c, i) => i ? [{ t: 'amp' }].concat(c) : c)))).join('')}</m:eqArr>`;
    }
    return '';
  };
  return L(nodes);
}
function parseTex(tex) {
  const warn = new Set(), p = new TexParser(tex, w => warn.add(w));
  let nodes = [];
  while (p.peek()) { nodes = nodes.concat(p.list(() => false)); if (p.peek()) p.i++; }
  const open = (tex.replace(/\\[{}]/g, '').match(/\{/g) || []).length, close = (tex.replace(/\\[{}]/g, '').match(/\}/g) || []).length;
  if (open !== close) warn.add('{ } không khớp');
  return { nodes, warn: [...warn] };
}
const mathCache = new Map();
function mathXml(tex, sz) {
  const key = (sz || '') + '|' + tex;
  if (!mathCache.has(key)) { if (mathCache.size > 4000) mathCache.clear(); mathCache.set(key, omml(parseTex(tex).nodes, sz)); }
  return mathCache.get(key);
}

/* ============================================================ 3. MARKDOWN -> MÔ HÌNH */
const KEYS = [
  ['x_gvhs', /^(hoat dong|hd) ?(cua )?(gv|giao vien|thay)( ?(va|-|–|\/|,|&) ?)(hs|hoc sinh|tro)|^(hoat dong|hd) day ?(-|–|va) ?hoc$/], ['x_gv', /^(hoat dong|hd) ?(cua )?(gv|giao vien|thay)\b/], ['x_hs', /^(hoat dong|hd) ?(cua )?(hs|hoc sinh|tro)\b/],
  ['tientrinh', /^(tien trinh|cac hoat dong day hoc|cac buoc len lop|to chuc (cac )?hoat dong( day)? hoc)/],
  ['hd', /^(hoat dong|hd)( day hoc)?( so)? ?\d/], ['hd', /^hoat dong ?:? ?(khoi dong|mo dau|xac dinh van de|hinh thanh|kham pha|luyen tap|thuc hanh|van dung|tim toi|cung co)/],
  ['nlchung', /^(ve )?nang luc chung/], ['nltoan', /^(ve )?(cac )?nang luc (toan hoc|dac thu|rieng|chuyen mon|mon hoc)/], ['nangluc', /^(ve )?nang luc/], ['phamchat', /^(ve )?pham chat/],
  ['c', /^(san pham|kien thuc can (dat|nho|ghi)|noi dung (ghi bang|can dat|bai hoc|kien thuc)|noi dung\/ ?san pham|ghi bang|du kien san pham)/],
  ['kienthuc', /^(ve )?kien thuc/], ['muctieu', /^(muc tieu|yeu cau can dat)/], ['thietbi', /^(thiet bi|chuan bi|do dung|phuong tien)/],
  ['b', /^noi dung/], ['d', /^(to chuc thuc hien|cach thuc (to chuc|thuc hien|tien hanh)|to chuc hoat dong)/],
  ['s1', /^((buoc 1|b1) ?[:.\-–]? ?)?(chuyen giao|giao nhiem vu)/], ['s2', /^((buoc 2|b2) ?[:.\-–]? ?)?thuc hien nhiem vu/], ['s3', /^((buoc 3|b3) ?[:.\-–]? ?)?bao cao/], ['s4', /^((buoc 4|b4) ?[:.\-–]? ?)?(ket luan|danh gia ket qua|nhan dinh|chot)/],
  ['nha', /^(huong dan (hoc|tu hoc|ve nha|hoc sinh)|dan do|giao viec ve nha|bai tap ve nha)/], ['dieuchinh', /^(dieu chinh|rut kinh nghiem|bo sung)/], ['dapan', /^(dap an|loi giai|huong dan giai)/], ['phuluc', /^(phu luc|ho so day hoc)/], ['phieu', /^phieu (hoc tap|bai tap)/]
];
const stripNum = f => f.replace(/^([ivxl]+|[a-h]|\d+(\.\d+)*) ?[.):\/-] ?/, '').replace(/^[-–+•*] ?/, '');
function keyOf(title) {
  const f = stripNum(fold(title));
  for (const [k, re] of KEYS) if (re.test(f)) return k;
  return '';
}
const RUNIN = new Set(['a', 'b', 'c', 'd', 's1', 's2', 's3', 's4', 'x_gv', 'x_hs', 'x_gvhs']);

function parseInline(s, math) {
  const out = [];
  const push = (t, b, i) => {
    for (const part of t.split(/(\uE000[DI]\d+\uE001|<br\s*\/?>)/i)) {
      if (!part) continue;
      const m = /^\uE000([DI])(\d+)\uE001$/.exec(part);
      if (m) out.push({ t: 'math', tex: math[+m[2]], d: m[1] === 'D' });
      else if (/^<br/i.test(part)) out.push({ t: 'br' });
      else out.push({ t: 'text', s: part, b: !!b, i: !!i });
    }
  };
  const ent = { '&nbsp;': '\u00A0', '&lt;': '<', '&gt;': '>', '&amp;': '&', '&quot;': '"' };
  s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|$~>])/g, (_, c) => String.fromCharCode(0xE100 + c.charCodeAt(0)))
    .replace(/&(nbsp|lt|gt|amp|quot);/g, m => ent[m]).replace(/!?\[([^\]]+)\]\(([^)\s]+)[^)]*\)/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/<\/?(u|sub|sup|span|b|i|strong|em|center)\b[^>]*>/gi, '');
  const un = t => t.replace(/[\uE100-\uE1FF]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xE100));
  const re = /\*\*\*(?=\S)([\s\S]+?)(?<=\S)\*\*\*|\*\*(?=\S)([\s\S]+?)(?<=\S)\*\*(?!\*)|__(?=\S)([\s\S]+?)(?<=\S)__|\*(?=[^\s*])([\s\S]+?)(?<=[^\s*])\*(?!\*)|(?<![\p{L}\d])_(?=[^\s_])([^_]+?)(?<=\S)_(?![\p{L}\d])/gu;
  const walk = (t, b, i) => {
    let p = 0, m; const r = new RegExp(re.source, re.flags);
    while ((m = r.exec(t))) {
      push(un(t.slice(p, m.index)), b, i);
      if (m[1] != null) walk(m[1], true, true); else if (m[2] != null || m[3] != null) walk(m[2] != null ? m[2] : m[3], true, i); else walk(m[4] != null ? m[4] : m[5], b, true);
      p = m.index + m[0].length;
    }
    push(un(t.slice(p)), b, i);
  };
  walk(s, false, false);
  return out;
}
const plain = inl => inl.map(x => x.t === 'text' ? x.s : x.t === 'math' ? '$' + x.tex + '$' : ' ').join('').trim();

/* Bảng biến thiên / xét dấu: mỗi dòng "nhãn: a | b | c" */
function parseTab(kind, src) {
  const rows = src.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const m = /^(.+?)\s*:\s+(.*)$/.exec(l) || /^([^:|]+):(.*)$/.exec(l);
    if (!m) return null;
    const un = s => s.trim().replace(/^\$|\$$/g, '');
    return { label: un(m[1]), cells: m[2].split(/(?:^|\s+)\|(?=\s|$)/).map(un) };
  });
  if (!rows.length || rows.some(r => !r)) return null;
  const n = rows[0].cells.length;
  if (n < 2) return null;
  rows[0].kind = 'x';
  let sign = null;
  for (const r of rows.slice(1)) {
    const c = r.cells.length;
    if (c === 2 * n - 3 || (c === 2 * n - 1 && n !== 2)) {
      if (kind === 'bbt' && n === c && sign) { /* n = 3: số ô trùng nhau, ưu tiên hàng giá trị khi đã có hàng dấu */ }
      else { r.kind = 'sign'; if (c === 2 * n - 3) r.cells = [''].concat(r.cells, ''); sign = r; continue; }
    }
    if (kind === 'bbt' && c === n && sign) {
      const S = i => i < 0 || i >= n - 1 ? '' : sign.cells[2 * i + 1];
      r.kind = 'var';
      r.arrows = Array.from({ length: n - 1 }, (_, i) => S(i) === '+' ? 1 : S(i) === '-' ? -1 : 0);
      r.vals = r.cells.map((v, i) => {
        const L = r.arrows[i - 1], Rr = r.arrows[i], pl = L > 0 ? 0 : 2, pr = Rr > 0 ? 2 : 0;
        if (v.includes('||')) { const [a, b] = v.split('||').map(s => s.trim()); return { gap: 1, l: a, r: b, pl, pr }; }
        const pos = L && Rr && L === Rr ? 1 : L ? pl : Rr ? pr : 1;
        return { v, pos };
      });
      continue;
    }
    return null;
  }
  return { k: 'tab', kind, n, rows };
}

function parseMeta(src) {
  const meta = {}, m = /^\s*---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(src);
  if (!m) return { meta, body: src };
  const alias = { 'ho ten giao vien': 'giaovien', 'giao vien': 'giaovien', 'ten bai': 'bai', 'ten bai day': 'bai', 'bai day': 'bai', 'so tiet': 'sotiet', 'thoi gian': 'sotiet', 'thoi luong': 'sotiet', 'ngay soan': 'ngaysoan', 'to chuyen mon': 'to', 'mon hoc': 'mon', 'bo sach': 'bosach', 'trinh bay': 'trinhbay' };
  for (const l of m[1].split('\n')) {
    const q = /^\s*([^:#]+?)\s*:\s*(.*?)\s*$/.exec(l); if (!q) continue;
    const k = fold(q[1]); meta[alias[k] || k.replace(/ /g, '')] = q[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return { meta, body: src.slice(m[0].length) };
}

/* AI hay bọc cả bài trong ```markdown ... ``` và bên trong lại có ```bbt: phải đếm khối lồng nhau */
function unfence(src) {
  const L = src.split('\n'), i = L.findIndex(l => /^\s*(`{3,}|~{3,})\s*(markdown|md)?\s*$/i.test(l));
  if (i < 0 || L.slice(0, i).some(l => /^\s{0,3}#|^\s*---\s*$/.test(l))) return src;
  const next = L.slice(i + 1).find(l => l.trim());
  if (!next || !/^\s*(---|#)/.test(next)) return src;
  let inner = false, j = i + 1;
  for (; j < L.length; j++) {
    if (/^\s*(`{3,}|~{3,})\s*[\w-]+\s*$/.test(L[j])) inner = true;
    else if (/^\s*(`{3,}|~{3,})\s*$/.test(L[j])) { if (!inner) break; inner = false; }
  }
  return L.slice(i + 1, j).join('\n');
}
function parse(src) {
  const warnings = [];
  src = String(src).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').replace(/[\uE000-\uF8FF]/g, '');
  src = unfence(src);
  let { meta, body } = parseMeta(src);
  const math = [], fences = [];
  body = body.replace(/^[ \t]*(`{3,}|~{3,})[ \t]*([\w-]*)[^\n]*\n([\s\S]*?)\n[ \t]*\1[ \t]*$/gm, (_, f, lang, code) => { fences.push({ lang: fold(lang), code }); return `\n\uE002${fences.length - 1}\uE003\n`; });
  const keep = (t, d) => { math.push(t.replace(/\s*\n\s*/g, ' ').trim()); return `\uE000${d}${math.length - 1}\uE001`; };
  body = body.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|(\\begin\{(align\*?|equation\*?|gather\*?)\}[\s\S]+?\\end\{\4\})|\\\(([\s\S]+?)\\\)|(?<![\\$])\$(?!\$)((?:\\[\s\S]|[^$\\\n]|\n(?!\s*\n))+?)\$/g,
    (_, a, b, c, _n, d, e) => a != null || b != null || c != null ? keep(a || b || c, 'D') : keep(d != null ? d : e, 'I'));
  let lines = body.split('\n');

  /* AI quên dấu #: nhận đề mục từ dòng in đậm hoặc dòng đánh số quen thuộc */
  if (!lines.some(l => /^\s{0,3}#{1,6}\s/.test(l))) {
    let hit = 0;
    lines = lines.map(l => {
      const t = l.trim().replace(/^\*\*(.+?)\*\*:?$/, '$1').replace(/^\*\*(.+?)\*\*/, '$1'), f = fold(t), key = keyOf(t);
      const lv = /^[ivx]+\. /.test(f) && key ? 1 : key === 'hd' ? 2 : /^\d\. /.test(f) && /^(kienthuc|nangluc|phamchat)$/.test(key) ? 2 : /^[a-d]\) /.test(f) && key ? 3 : 0;
      if (!lv) return l;
      hit++; const m = /^([^:]{3,60}):\s+(.+)$/.exec(t);
      return m && lv !== 2 ? '#'.repeat(lv) + ' ' + m[1] + '\n' + m[2] : '#'.repeat(lv) + ' ' + t;
    }).join('\n').split('\n');
    if (hit) warnings.push('Văn bản không có dấu # ở đề mục; đã tự nhận ' + hit + ' đề mục.');
  }

  const root = { title: '', level: 0, key: '', inl: [], blocks: [], kids: [] }, stack = [root];
  const cur = () => stack[stack.length - 1];
  const pushText = (kind, text, extra) => {
    /* công thức $$ nằm lẫn trong đoạn thì tách thành khối riêng */
    const parts = parseInline(text, math), out = []; let buf = [], first = true;
    const flush = () => { while (buf.length && buf[0].t === 'text' && !buf[0].s.trim()) buf.shift(); if (buf.length) { out.push(first && kind === 'li' ? Object.assign({ k: 'li', inl: buf }, extra) : { k: 'p', inl: buf, ind: extra && extra.lvl != null ? extra.lvl + 1 : extra && extra.ind || 0 }); first = false; } buf = []; };
    for (const x of parts) { if (x.t === 'math' && x.d) { flush(); out.push({ k: 'math', tex: x.tex, ind: extra && extra.lvl != null ? extra.lvl + 1 : 0 }); first = false; } else buf.push(x); }
    flush(); cur().blocks.push(...out);
  };
  let para = null, li = null;
  const end = () => { if (para) { pushText('p', para.t, para.x); para = null; } if (li) { pushText('li', li.t, li.x); li = null; } };
  let base = null, listCtx = [];
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').replace(/\\\|/g, '\uE17C').split('|').map(c => parseInline(c.trim(), math));

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].replace(/\t/g, '    '); let m;
    if (!l.trim()) { end(); continue; }
    if ((m = /^\s*\uE002(\d+)\uE003\s*$/.exec(l))) {
      end(); const f = fences[+m[1]], t = /^(bbt|bangbienthien)$/.test(f.lang) ? 'bbt' : /^(xetdau|bangxetdau|xd)$/.test(f.lang) ? 'xetdau' : '';
      const b = t && parseTab(t, f.code);
      if (b) cur().blocks.push(b);
      else { if (t) warnings.push('Khối ```' + f.lang + ' sai số ô, giữ nguyên chữ: ' + f.code.split('\n')[0]); f.code.split('\n').filter(x => x.trim()).forEach(x => cur().blocks.push({ k: 'p', inl: [{ t: 'text', s: x }], ind: 0 })); }
      continue;
    }
    if ((m = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/.exec(l))) {
      end(); listCtx = [];
      let title = m[2].replace(/^\*\*(.+)\*\*$/, '$1').replace(/\*\*/g, ''), tail = '';
      const key = keyOf(title), q = /^((?:[a-dA-D]|\d)[.)]\s*[^:]{3,60}|(?:Bước|B) ?\d ?[:.]\s*[^:]{3,60}|(?!Bước ?\d|B\d)[^:]{3,40}):\s+(\S.*)$/i.exec(title);
      if (q && key && key !== 'hd' && key !== 'phieu') { title = q[1]; tail = q[2]; }
      title = title.replace(/\s*:\s*$/, '');
      let lv = m[1].length; if (base == null) base = lv; lv = Math.max(1, lv - base + 1);
      const sec = { title, level: lv, key, inl: parseInline(title, math), blocks: [], kids: [] };
      while (stack.length > 1 && cur().level >= lv) {
        if (cur().key === 'hd' && cur().level === lv && /^(muctieu|a|b|c|d|x_)/.test(key) && !/^(hd|tientrinh)$/.test(key) && !/^\s*[IVX]+\./.test(title)) { sec.level = lv = cur().level + 1; break; }
        stack.pop();
      }
      if (stack.some(s => s.key === 'hd') && key === 'muctieu') sec.key = 'a';
      if (stack.some(s => s.key === 'hd') && key === 'kienthuc') sec.key = 'c';
      if (!stack.some(s => s.key === 'hd') && (key === 'b' || key === 'c' || key === 'd')) sec.key = '';
      cur().kids.push(sec); stack.push(sec);
      if (tail) pushText('p', tail, null);
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { end(); continue; }
    if (l.includes('|') && lines[i + 1] && /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(lines[i + 1]) && lines[i + 1].includes('-') && (lines[i + 1].includes('|') || /^\s*\|/.test(l))) {
      end(); const rows = [cells(l)], al = lines[i + 1].trim().replace(/^\||\|$/g, '').split('|').map(c => /^\s*:-+:\s*$/.test(c) ? 'center' : /-:\s*$/.test(c) ? 'right' : 'left');
      i += 2; while (i < lines.length && lines[i].includes('|') && lines[i].trim()) rows.push(cells(lines[i++])); i--;
      const n = rows[0].length; rows.forEach(r => { while (r.length < n) r.push([]); r.length = n; });
      cur().blocks.push({ k: 'table', rows, al }); continue;
    }
    if ((m = /^\s*!\[([^\]]*)\]\([^)]*\)\s*$/.exec(l)) || (m = /^\s*\[\s*(?:chèn\s+)?hình(?:\s+vẽ)?\s*:?\s*([^\]]*)\]\s*$/i.exec(l))) { end(); cur().blocks.push({ k: 'fig', inl: parseInline(m[1].trim() || 'hình minh hoạ', math) }); continue; }
    if ((m = /^\s*\[\s*kẻ\s*:?\s*(\d+)\s*(?:dòng)?\s*\]\s*$/i.exec(l))) { end(); cur().blocks.push({ k: 'lines', n: Math.min(30, +m[1]) }); continue; }
    if (/^\s*\[\s*ngắt trang\s*\]\s*$/i.test(l)) { end(); cur().blocks.push({ k: 'break' }); continue; }
    if ((m = /^(\s*)([-*+•–●]|\d{1,3}[.)])\s+(.*)$/.exec(l))) {
      end(); const ind = m[1].length, ord = /\d/.test(m[2]), plus = m[2] === '+';
      while (listCtx.length && listCtx[listCtx.length - 1].ind > ind) listCtx.pop();
      const top = listCtx[listCtx.length - 1];
      if (!top || ind > top.ind + 1) listCtx.push({ ind, plus, ord });
      else if (plus && !top.plus && !top.ord) listCtx.push({ ind, plus, ord });
      else if (!plus && top.plus && listCtx.length > 1 && listCtx[listCtx.length - 2].ind === ind) listCtx.pop();
      else { top.ord = ord; top.plus = plus; }
      li = { t: m[3], x: { ord, n: ord ? parseInt(m[2], 10) : 0, par: /\)/.test(m[2]), lvl: Math.min(3, listCtx.length - 1) } }; continue;
    }
    if (li) { li.t += ' ' + l.trim(); continue; }
    if (/^\s*>\s?/.test(l)) { const t = l.replace(/^\s*>\s?/, ''); if (para) para.t += ' ' + t; else para = { t, x: { ind: 1 } }; continue; }
    if (para) para.t += (/ {2}$|\\$/.test(lines[i - 1]) ? '<br>' : ' ') + l.trim();
    else { const ind = /^\s{2,}/.test(l) && listCtx.length ? listCtx.length : 0; if (!ind) listCtx = []; para = { t: l.trim(), x: { ind } }; }
  }
  end();
  meta.loai = /phieu/.test(fold(meta.loai || '')) || (!meta.loai && root.kids[0] && root.kids[0].key === 'phieu') ? 'phieu' : 'khbd';
  meta.kieu = /du/.test(fold(meta.kieu || '')) ? 'du' : 'gon';
  meta.trinhbay = /van/.test(fold(meta.trinhbay || '')) ? 'vanxuoi' : 'bang';
  meta.mon = meta.mon || 'Toán';
  const bad = new Set(); math.forEach(t => parseTex(t).warn.forEach(w => bad.add(w)));
  if (bad.size) warnings.push('Lệnh LaTeX chưa hỗ trợ khi xuất Word (giữ nguyên chữ): ' + [...bad].join(', '));
  return { meta, root, warnings, stats: { math: math.length } };
}
function walkSec(sec, fn, path) { path = path || []; for (const k of sec.kids) { fn(k, path); walkSec(k, fn, path.concat(k)); } }
function secText(sec) { let s = ''; const blk = b => (b.inl ? plain(b.inl) : b.k === 'table' ? b.rows.map(r => r.map(plain).join(' | ')).join('\n') : b.k === 'math' ? b.tex : b.k) + '\n'; sec.blocks.forEach(b => { s += blk(b); }); walkSec(sec, k => { s += plain(k.inl) + '\n'; k.blocks.forEach(b => { s += blk(b); }); }); return s; }

/* ============================================================ 4. DÒNG CHẢY: mô hình -> danh sách khối theo kiểu trình bày */
const COLS_DEFAULT = ['Hoạt động của giáo viên và học sinh', 'Sản phẩm dự kiến'];
function activityCols(node) {
  const x = node.kids.filter(k => /^x_/.test(k.key));
  if (x.length) { const c = node.kids.filter(k => k.key === 'c' || (k.key === 'b' && !node.kids.some(q => q.key === 'c'))); return x.concat(c).sort((p, q) => node.kids.indexOf(p) - node.kids.indexOf(q)).map(k => ({ head: k.inl, sec: k })); }
  const d = node.kids.find(k => k.key === 'd'), c = node.kids.find(k => k.key === 'c');
  return d && c ? [{ head: [{ t: 'text', s: COLS_DEFAULT[0] }], sec: d }, { head: [{ t: 'text', s: COLS_DEFAULT[1] }], sec: c }] : null;
}
function flow(model, opts) {
  const mode = (opts && opts.trinhbay) || model.meta.trinhbay;
  const body = sec => sec.blocks.concat(...sec.kids.map(one));
  const one = sec => {
    if (sec.key === 'dapan' && sec.level === 1) return [{ k: 'break' }, { k: 'h', level: 1, inl: sec.inl }].concat(body(sec));
    const own = [];
    if (RUNIN.has(sec.key) && sec.level >= 2) {
      const f = sec.blocks[0];
      if (f && f.k === 'p' && !f.ind) own.push({ k: 'p', runin: sec.inl, inl: f.inl, ind: 0 }, ...sec.blocks.slice(1));
      else own.push({ k: 'p', runin: sec.inl, inl: [], ind: 0, keep: 1 }, ...sec.blocks);
    } else own.push({ k: 'h', level: sec.level, inl: sec.inl }, ...sec.blocks);
    const cols = sec.key === 'hd' && mode === 'bang' ? activityCols(sec) : null;
    if (!cols) return own.concat(...sec.kids.map(one));
    const inCol = new Set(cols.map(c => c.sec)); let put = false; const rest = [];
    for (const k of sec.kids) {
      if (!inCol.has(k)) { rest.push(...one(k)); continue; }
      if (!put) { put = true; rest.push(null); }
    }
    rest.splice(rest.indexOf(null), 1, { k: 'cols', heads: cols.map(c => c.head), cells: cols.map(c => body(c.sec)) });
    /* a) Mục tiêu, b) Nội dung luôn nằm trên bảng */
    const at = rest.findIndex(b => b.k === 'cols'), c = rest.splice(at, 1)[0], sub = rest.findIndex(b => b.k === 'h');
    rest.splice(sub < 0 ? rest.length : sub, 0, c);
    return own.concat(rest);
  };
  return body(model.root);
}
const SCREEN = { khbd: 'KẾ HOẠCH BÀI DẠY', phieu: 'PHIẾU HỌC TẬP' };
const DOTS = '……………………';
function header(model) {
  const m = model.meta, v = (x, d) => x || d || DOTS;
  if (m.loai === 'phieu') return { left: ['Trường: ' + v(m.truong), 'Lớp: ' + v(m.lop, '…………')], right: ['Họ và tên: …………………………………'], title: model.root.kids.some(k => k.key === 'phieu') ? '' : SCREEN.phieu, sub: m.bai ? [m.bai] : [] };
  const tiet = v(m.sotiet, '……'), right = ['Họ và tên giáo viên: ' + v(m.giaovien)];
  if (m.ngaysoan) right.push('Ngày soạn: ' + m.ngaysoan);
  return { left: ['Trường: ' + v(m.truong), 'Tổ: ' + v(m.to)], right, title: 'TÊN BÀI DẠY: ' + v(m.bai), sub: ['Môn học: ' + m.mon + '; lớp: ' + v(m.lop, '……'), 'Thời gian thực hiện: ' + tiet + (/^\d+$/.test(tiet) ? ' tiết' : '')] };
}
/* meta có thể chứa $...$ (ví dụ tên bài) */
function metaInline(s) { const math = []; return parseInline(String(s).replace(/\$([^$]+)\$/g, (_, t) => { math.push(t); return `\uE000I${math.length - 1}\uE001`; }), math); }

/* ============================================================ 5. GHI .DOCX */
const PAGE_W = 11906 - 1701 - 851;
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

/* ctx: {w: bề rộng, nums: [] | null (null = ghi dấu đầu dòng bằng chữ), fonts, sz: ghi thẳng vào run khi điền mẫu trường, cell} */
function wRun(x, ctx, force) {
  const b = x.b || (force && force.b), i = x.i || (force && force.i);
  const p = (ctx.fonts || '') + (b ? '<w:b/><w:bCs/>' : '') + (i ? '<w:i/><w:iCs/>' : '') + (ctx.sz ? `<w:sz w:val="${ctx.sz}"/><w:szCs w:val="${ctx.sz}"/>` : '');
  const pr = p ? `<w:rPr>${p}</w:rPr>` : '';
  if (x.t === 'math') return `<m:oMath>${mathXml(x.tex, ctx.sz)}</m:oMath>`;
  if (x.t === 'br') return `<w:r>${pr}<w:br/></w:r>`;
  return `<w:r>${pr}<w:t xml:space="preserve">${xesc(x.s)}</w:t></w:r>`;
}
const wInl = (inl, ctx, force) => inl.map(x => wRun(x, ctx, force)).join('');
function wP(inner, o) {
  o = o || {};
  const p = (o.style ? `<w:pStyle w:val="${o.style}"/>` : '') + (o.keep ? '<w:keepNext/>' : '') + (o.brk ? '<w:pageBreakBefore/>' : '') + (o.num ? `<w:numPr><w:ilvl w:val="${o.num[1]}"/><w:numId w:val="${o.num[0]}"/></w:numPr>` : '') +
    (o.bdr || '') + (o.tabs || '') + (o.sp || '') + (o.ind || '') + (o.jc ? `<w:jc w:val="${o.jc}"/>` : '');
  return `<w:p>${p ? `<w:pPr>${p}</w:pPr>` : ''}${inner}</w:p>`;
}
const BRD = (s, z) => `w:val="${s}" w:sz="${z || 4}" w:space="0" w:color="auto"`;
const GRID = '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} ${BRD('single')}/>`).join('') + '</w:tblBorders>';
function wTable(widths, rows, o) {
  o = o || {};
  const total = widths.reduce((a, b) => a + b, 0);
  return `<w:tbl><w:tblPr><w:tblW w:w="${total}" w:type="dxa"/>${o.jc ? `<w:jc w:val="${o.jc}"/>` : ''}${o.borders == null ? GRID : o.borders}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="${o.pad == null ? 85 : o.pad}" w:type="dxa"/><w:right w:w="${o.pad == null ? 85 : o.pad}" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${rows.join('')}</w:tbl>`;
}
const wCell = (w, inner, extra) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${extra || ''}</w:tcPr>${inner || '<w:p/>'}</w:tc>`;
const wRow = (cells, pr) => `<w:tr>${pr ? `<w:trPr>${pr}</w:trPr>` : ''}${cells.join('')}</w:tr>`;
const T0 = '<w:spacing w:before="20" w:after="20" w:line="240" w:lineRule="auto"/>';
const math1 = tex => tex ? [{ t: 'math', tex }] : [];

function wTab(b, ctx) {
  const cols = 2 * b.n - 1, lab = Math.min(1500, Math.round(ctx.w * 0.2)), cw = Math.min(1150, Math.floor((ctx.w - lab) / cols)), widths = [lab].concat(Array(cols).fill(cw));
  const bd = o => '<w:tcBorders>' + ['top', 'left', 'bottom', 'right'].map(s => `<w:${s} ${o[s] ? BRD('single') : 'w:val="nil"'}/>`).join('') + '</w:tcBorders><w:vAlign w:val="center"/>';
  const rows = [];
  const row = (label, cells, top, bottom) => rows.push(wRow([wCell(lab, wP(wInl(label, ctx), { jc: 'center', sp: T0 }), bd({ top, bottom, left: 1, right: 1 }))].concat(cells.map((c, i) => wCell(cw, wP(c, { jc: 'center', sp: T0 }), bd({ top, bottom, right: i === cols - 1 })))), '<w:cantSplit/>'));
  const tx = (s, big) => { const c = big ? Object.assign({}, ctx, { sz: 32 }) : ctx; return wRun({ t: 'text', s }, c); };
  for (const r of b.rows) {
    if (r.kind === 'x') row(math1(r.label), Array.from({ length: cols }, (_, i) => i % 2 ? '' : wInl(math1(r.cells[i / 2]), ctx)), 1, 1);
    else if (r.kind === 'sign') row(math1(r.label), r.cells.map(c => c === '||' ? tx('‖') : c === '.' ? tx('¦') : c ? wInl(math1(c), ctx) : ''), 1, 1);
    else for (let q = 0; q < 3; q++) row(q === 1 ? math1(r.label) : [], Array.from({ length: cols }, (_, i) => {
      if (i % 2) return q === 1 && r.arrows[(i - 1) / 2] ? tx(r.arrows[(i - 1) / 2] > 0 ? '↗' : '↘', 1) : '';
      const v = r.vals[i / 2];
      if (v.gap) return (v.l && v.pl === q ? wInl(math1(v.l), ctx) : '') + tx('‖') + (v.r && v.pr === q ? wInl(math1(v.r), ctx) : '');
      return v.pos === q ? wInl(math1(v.v), ctx) : '';
    }), q === 0, q === 2);
  }
  return wTable(widths, rows, { jc: 'center', borders: '', pad: 20 }) + wP('', { sp: T0 });
}
function wBlocks(list, ctx) {
  let s = '', lastOrd = {}; const just = ctx.cell ? '' : ctx.jc || 'both';
  const ind = n => n ? `<w:ind w:left="${n * 357}"/>` : '';
  list.forEach((b, i) => {
    if (b.k !== 'li') lastOrd = b.k === 'math' || b.ind ? lastOrd : {};
    switch (b.k) {
      case 'h': s += ctx.nums ? wP(wInl(b.inl, ctx), { style: 'Heading' + Math.min(5, b.level) }) : wP(wInl(b.inl, ctx, { b: 1 }), { style: ctx.pst, keep: 1, sp: ctx.sp }); break;
      case 'p': {
        const run = b.runin ? wInl(b.runin, ctx, { b: 1 }) + wRun({ t: 'text', s: ': ', b: 1 }, ctx) : '';
        s += wP(run + wInl(b.inl, ctx), { style: ctx.pst, keep: b.keep, sp: ctx.sp, ind: ind(b.ind), jc: just }); break;
      }
      case 'li': {
        if (ctx.nums) {
          let id = 1;
          if (b.ord) { const L = lastOrd[b.lvl]; if (L && b.n !== 1) id = L; else { ctx.nums.push({ par: b.par, lvl: b.lvl, start: b.n }); id = ctx.nums.length + 1; lastOrd[b.lvl] = id; } for (const q in lastOrd) if (+q > b.lvl) delete lastOrd[q]; }
          s += wP(wInl(b.inl, ctx), { style: 'ListParagraph', num: [id, b.lvl], jc: just });
        } else {
          const mk = b.ord ? b.n + (b.par ? ')' : '.') : ['–', '+', '•', '•'][b.lvl], left = (b.lvl + 1) * 357;
          s += wP(wRun({ t: 'text', s: mk }, ctx) + '<w:r><w:tab/></w:r>' + wInl(b.inl, ctx), { style: ctx.pst, sp: ctx.sp, tabs: `<w:tabs><w:tab w:val="left" w:pos="${left}"/></w:tabs>`, ind: `<w:ind w:left="${left}" w:hanging="357"/>`, jc: just });
        }
        break;
      }
      case 'math': s += wP(`<m:oMathPara><m:oMathParaPr><m:jc m:val="center"/></m:oMathParaPr><m:oMath>${mathXml(b.tex, ctx.sz)}</m:oMath></m:oMathPara>`, { sp: ctx.sp }); break;
      case 'fig': s += wP(wRun({ t: 'text', s: 'Chèn hình: ', b: 1, i: 1 }, ctx) + wInl(b.inl, ctx, { i: 1 }), { bdr: '<w:pBdr>' + ['top', 'left', 'bottom', 'right'].map(q => `<w:${q} w:val="dashed" w:sz="6" w:space="6" w:color="808080"/>`).join('') + '</w:pBdr>', sp: '<w:spacing w:before="120" w:after="120"/>', ind: '<w:ind w:left="284" w:right="284"/>', jc: 'center' }); break;
      case 'lines': for (let q = 0; q < b.n; q++) s += wP('<w:r><w:tab/></w:r>', { tabs: `<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${ctx.w}"/></w:tabs>`, sp: '<w:spacing w:before="60" w:after="60"/>' }); break;
      case 'break': if (i < list.length - 1 && s) s += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; break;
      case 'tab': s += wTab(b, ctx); break;
      case 'table': {
        const n = b.rows[0].length, len = Array.from({ length: n }, (_, c) => Math.min(60, Math.max(6, ...b.rows.map(r => plain(r[c]).length)))), sum = len.reduce((x, y) => x + y, 0), w = len.map(x => Math.floor(ctx.w * (0.4 / n + 0.6 * x / sum)));
        const head = b.rows[0].some(c => c.length), inC = Object.assign({}, ctx, { cell: 1 });
        s += wTable(w, b.rows.slice(head ? 0 : 1).map((r, q) => wRow(r.map((c, j) => wCell(w[j], wP(wInl(c, inC, head && !q ? { b: 1 } : null), { jc: head && !q ? 'center' : b.al[j] === 'left' ? '' : b.al[j], sp: T0 }), '<w:vAlign w:val="center"/>')), head && !q ? '<w:cantSplit/><w:tblHeader/>' : '<w:cantSplit/>'))) + wP('', { sp: T0 }); break;
      }
      case 'cols': {
        const n = b.heads.length, w = Array(n).fill(Math.floor(ctx.w / n)), sub = Object.assign({}, ctx, { cell: 1, w: w[0] - 190 });
        s += wTable(w, [wRow(b.heads.map((h, j) => wCell(w[j], wP(wInl(h, sub, { b: 1 }), { jc: 'center', keep: 1, sp: T0 }))), '<w:cantSplit/><w:tblHeader/>'), wRow(b.cells.map((c, j) => wCell(w[j], endP(wBlocks(c, sub)))))]) + wP('', { sp: T0 }); break;
      }
    }
  });
  return s;
}
/* Word bắt buộc ô bảng kết thúc bằng một đoạn */
const endP = x => /<\/w:p>$/.test(x) ? x : x + '<w:p/>';

function stylesXml() {
  const f = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/>';
  const h = (n, r, before) => `<w:style w:type="paragraph" w:styleId="Heading${n}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${before}" w:after="60"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr>${r}</w:rPr></w:style>`;
  return HEAD + `<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr>${f}<w:sz w:val="26"/><w:szCs w:val="26"/><w:lang w:val="vi-VN" w:eastAsia="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults>` +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="40" w:after="60" w:line="264" w:lineRule="auto"/></w:pPr></w:style>' +
    '<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont"><w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/></w:style>' +
    '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:uiPriority w:val="99"/><w:semiHidden/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:before="240" w:after="60"/><w:jc w:val="center"/></w:pPr><w:rPr><w:b/><w:bCs/><w:sz w:val="28"/><w:szCs w:val="28"/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:uiPriority w:val="34"/><w:qFormat/></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Footer"><w:name w:val="footer"/><w:basedOn w:val="Normal"/><w:pPr><w:jc w:val="center"/></w:pPr></w:style>' +
    h(1, '<w:b/><w:bCs/>', 200) + h(2, '<w:b/><w:bCs/>', 140) + h(3, '<w:b/><w:bCs/><w:i/><w:iCs/>', 100) + h(4, '<w:b/><w:bCs/>', 60) + h(5, '<w:i/><w:iCs/>', 60) + '</w:styles>';
}
function numberingXml(nums) {
  const lv = (i, fmt, txt) => `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${fmt}"/><w:lvlText w:val="${txt}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${(i + 1) * 357}" w:hanging="357"/></w:pPr></w:lvl>`;
  const abs = (id, f) => `<w:abstractNum w:abstractNumId="${id}"><w:multiLevelType w:val="hybridMultilevel"/>${[0, 1, 2, 3].map(f).join('')}</w:abstractNum>`;
  return HEAD + `<w:numbering ${NS}>` + abs(0, i => lv(i, 'bullet', ['–', '+', '•', '•'][i])) + abs(1, i => lv(i, 'decimal', `%${i + 1}.`)) + abs(2, i => lv(i, 'decimal', `%${i + 1})`)) +
    '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>' + nums.map((n, i) => `<w:num w:numId="${i + 2}"><w:abstractNumId w:val="${n.par ? 2 : 1}"/><w:lvlOverride w:ilvl="${n.lvl}"><w:startOverride w:val="${n.start}"/></w:lvlOverride></w:num>`).join('') + '</w:numbering>';
}
const customProps = ver => HEAD + `<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/custom-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><property fmtid="{D5CDD505-2E9C-101B-9397-08002B2CF9AE}" pid="2" name="vedu-stuffs"><vt:lpwstr>${xesc(ver || '')}</vt:lpwstr></property></Properties>`;

function toDocx(model, opts) {
  opts = opts || {};
  const nums = [], ctx = { w: PAGE_W, nums }, h = header(model), half = Math.floor(PAGE_W / 2);
  const col = l => l.map(t => wP(wInl(metaInline(t), ctx), { sp: T0 })).join('');
  const isP = model.meta.loai === 'phieu';
  let body = wTable([half, half], [wRow([wCell(half, col(h.left)), wCell(half, col(h.right))])], { borders: '', pad: 0 });
  if (h.title) body += wP(wInl(metaInline(h.title), ctx), { style: 'Title' }); else body += wP('', { sp: T0 });
  body += h.sub.map((t, i) => wP(wInl(metaInline(t), ctx, isP ? { b: 1 } : i ? { i: 1 } : null), { jc: 'center' })).join('');
  body += wBlocks(flow(model, opts), ctx);
  const sect = '<w:sectPr><w:footerReference w:type="default" r:id="rId3"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="851" w:bottom="1134" w:left="1701" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>';
  const ver = opts.ver || model.meta.vedu || '', title = plain(metaInline(model.meta.bai || h.title || SCREEN[model.meta.loai]));
  const ct = 'application/vnd.openxmlformats-officedocument.wordprocessingml.', rt = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
  return zip([
    { name: '[Content_Types].xml', data: HEAD + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${ct}numbering+xml"/><Override PartName="/word/settings.xml" ContentType="${ct}settings+xml"/><Override PartName="/word/footer1.xml" ContentType="${ct}footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/custom.xml" ContentType="application/vnd.openxmlformats-officedocument.custom-properties+xml"/></Types>` },
    { name: '_rels/.rels', data: HEAD + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rt}officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="${rt}custom-properties" Target="docProps/custom.xml"/></Relationships>` },
    { name: 'word/document.xml', data: HEAD + `<w:document ${NS}><w:body>${body}${sect}</w:body></w:document>` },
    { name: 'word/_rels/document.xml.rels', data: HEAD + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rt}styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rt}numbering" Target="numbering.xml"/><Relationship Id="rId3" Type="${rt}footer" Target="footer1.xml"/><Relationship Id="rId4" Type="${rt}settings" Target="settings.xml"/></Relationships>` },
    { name: 'word/styles.xml', data: stylesXml() },
    { name: 'word/numbering.xml', data: numberingXml(nums) },
    { name: 'word/settings.xml', data: HEAD + `<w:settings ${NS}><w:zoom w:percent="100"/><w:defaultTabStop w:val="720"/><m:mathPr><m:mathFont m:val="Cambria Math"/><m:brkBin m:val="before"/><m:brkBinSub m:val="--"/><m:smallFrac m:val="0"/><m:dispDef/><m:lMargin m:val="0"/><m:rMargin m:val="0"/><m:defJc m:val="centerGroup"/><m:wrapIndent m:val="1440"/><m:intLim m:val="subSup"/><m:naryLim m:val="undOvr"/></m:mathPr><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>` },
    { name: 'word/footer1.xml', data: HEAD + `<w:ftr ${NS}><w:p><w:pPr><w:pStyle w:val="Footer"/></w:pPr><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>` },
    { name: 'docProps/core.xml', data: HEAD + `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xesc(title)}</dc:title><dc:creator>${xesc(model.meta.giaovien || '')}</dc:creator></cp:coreProperties>` },
    { name: 'docProps/custom.xml', data: customProps(ver) }
  ]);
}

/* ============================================================ 6. GHI .TEX (XeLaTeX) */
const tesc = s => s.replace(/(^|[\s([{“])"/g, '$1“').replace(/"/g, '”').replace(/[\\{}$&#^_%~]/g, c => ({ '\\': '\\textbackslash{}', '^': '\\textasciicircum{}', '~': '\\textasciitilde{}' }[c] || '\\' + c)).replace(/\u00A0/g, '~').replace(/\u200B/g, '');
const texFix = t => t.replace(/\\(?:wideparen|overparen|overarc|arc)\b/g, '\\overset{\\frown}').replace(/\\degree\b/g, '^{\\circ}').replace(/\\cotan\b|\\cotg\b/g, '\\cot').replace(/\\tg\b/g, '\\tan').replace(/\\bm\b/g, '\\boldsymbol').replace(/\\Bbb\b/g, '\\mathbb').replace(/\\backsim\b/g, '\\backsim');
function tInl(inl, force) {
  return inl.map(x => {
    if (x.t === 'math') return '$' + texFix(x.tex) + '$';
    if (x.t === 'br') return '\\\\ ';
    let s = tesc(x.s); if (!s.trim()) return s;
    const lead = /^\s*/.exec(s)[0], tail = /\s*$/.exec(s)[0]; s = s.trim();
    if (x.i || (force && force.i)) s = `\\emph{${s}}`;
    if (x.b || (force && force.b)) s = `\\textbf{${s}}`;
    return lead + s + tail;
  }).join('');
}
function tTab(b) {
  const m = s => s ? '$' + texFix(s) + '$' : '', hs = b.rows.map(r => (r.label ? m(r.label) : ' ') + ' / ' + (r.kind === 'var' ? 2 : 0.8)).join(', ');
  let s = '\\begin{center}\n\\begin{tikzpicture}\n' + `  \\tkzTabInit[lgt=2,espcl=${Math.min(3, +(12 / (b.n - 1)).toFixed(1))}]{${hs}}{${b.rows[0].cells.map(m).join(', ')}}\n`;
  for (const r of b.rows.slice(1)) {
    if (r.kind === 'sign') s += `  \\tkzTabLine{${r.cells.map((c, i) => i % 2 ? c === '+' || c === '-' ? c : m(c) : c === '0' ? 'z' : c === '||' ? 'd' : c === '.' ? 't' : m(c)).join(', ')}}\n`;
    else s += `  \\tkzTabVar{${r.vals.map(v => {
      const g = p => p === 0 ? '+' : '-';
      if (v.gap) return v.l && v.r ? `${g(v.pl)}D${g(v.pr)}/${m(v.l)}/${m(v.r)}` : v.l ? `${g(v.pl)}D/${m(v.l)}` : `D${g(v.pr)}/${m(v.r)}`;
      return v.pos === 1 ? 'R/' : `${g(v.pos)}/${m(v.v)}`;
    }).join(', ')}}\n`;
  }
  return s + '\\end{tikzpicture}\n\\end{center}\n';
}
/* Công thức riêng dòng. Trong cột hẹp, dòng dài đi qua \vuacot: chỉ thu nhỏ khi thật sự rộng hơn cột */
const tDisp = (tex, inCol) => { const x = texFix(tex); return '$$\n  ' + (inCol && x.replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\s]/g, '').length > 24 ? `\\vuacot{${x}}` : x) + '\n$$\n'; };
function tBlocks(list, inCol) {
  let s = ''; const st = [];
  const close = n => { while (st.length > n) s += '  '.repeat(st.length - 1) + `\\end{${st.pop()}}\n`; };
  list.forEach((b, i) => {
    const deep = b.ind || 0;
    if (b.k === 'li') {
      close(b.lvl + 1); const env = b.ord ? 'enumerate' : 'itemize';
      if (st[b.lvl] && st[b.lvl] !== env) close(b.lvl);
      while (st.length <= b.lvl) { const e = st.length === b.lvl ? env : 'itemize'; s += '  '.repeat(st.length) + `\\begin{${e}}` + (e === 'enumerate' ? `[label=\\arabic*${b.par ? ')' : '.'}${b.n !== 1 ? ',start=' + b.n : ''}]` : '') + '\n'; st.push(e); }
      s += '  '.repeat(b.lvl + 1) + '\\item ' + (/^\s*\[/.test(plain(b.inl)) ? '{}' : '') + tInl(b.inl) + '\n'; return;
    }
    if (st.length && deep && (b.k === 'p' || b.k === 'math')) { close(Math.min(deep, st.length)); s += b.k === 'p' ? '\n' + tInl(b.inl) + '\n' : tDisp(b.tex, inCol); return; }
    if (st.length) { close(0); s += '\n'; }
    switch (b.k) {
      case 'h': s += ['\\section*', '\\subsection*', '\\subsubsection*', '\\paragraph*'][Math.min(3, b.level - 1)] + `{${tInl(b.inl)}}\n` + (b.level > 3 ? '\n' : ''); break;
      case 'p': s += (b.runin ? `\\textbf{${tInl(b.runin)}:} ` : '') + tInl(b.inl) + '\n\n'; break;
      case 'math': s = s.replace(/\n\n$/, '\n') + (/^\\begin\{(align|gather|equation)/.test(b.tex) ? texFix(b.tex).replace(/^\\begin\{(align|gather|equation)\}/, '\\begin{$1*}').replace(/\\end\{(align|gather|equation)\}$/, '\\end{$1*}') + '\n' : tDisp(b.tex, inCol)); break;
      case 'fig': s += `\\begin{center}\\fbox{\\parbox{0.85\\linewidth}{\\centering\\emph{\\textbf{Chèn hình:} ${tInl(b.inl)}}}}\\end{center}\n%\\includegraphics[width=0.6\\linewidth]{ten-hinh}\n\n`; break;
      case 'lines': s += `\\foreach \\i in {1,...,${b.n}}{\\noindent\\dotfill\\par}\n\n`; break;
      case 'break': if (i && s.trim()) s += '\\clearpage\n'; break;
      case 'tab': s += inCol ? `\\resizebox{\\linewidth}{!}{%\n${tTab(b).replace(/\\(begin|end)\{center\}\n/g, '').trim()}}\n\n` : tTab(b); break;
      case 'table': {
        const n = b.rows[0].length, al = b.al.map(a => ({ left: '\\raggedright', center: '\\centering', right: '\\raggedleft' }[a])), head = b.rows[0].some(c => c.length);
        s += `\\begin{center}\n\\begin{tabularx}{\\linewidth}{|${al.map(a => `>{${a}\\arraybackslash}X|`).join('')}}\n\\hline\n` + b.rows.slice(head ? 0 : 1).map((r, q) => r.map(c => tInl(c, head && !q ? { b: 1 } : null)).join(' & ') + ' \\\\\n\\hline\n').join('') + '\\end{tabularx}\n\\end{center}\n'; void n; break;
      }
      case 'cols': {
        const n = b.heads.length;
        s += `\n\\noindent\\rule{\\linewidth}{0.4pt}\n\\begin{paracol}{${n}}\n` + b.cells.map((c, j) => `{\\centering\\textbf{${tInl(b.heads[j])}}\\par}\\smallskip\n${tBlocks(c, 1)}`).join('\\switchcolumn\n') + '\\end{paracol}\n\\noindent\\rule{\\linewidth}{0.4pt}\\medskip\n\n'; break;
      }
    }
  });
  close(0);
  return s;
}
function toTex(model, opts) {
  const fl = flow(model, opts), h = header(model), has = f => JSON.stringify(fl).includes(`"k":"${f}"`), t = l => l.map(x => tInl(metaInline(x))).join('\\\\ ');
  const ver = (opts && opts.ver) || model.meta.vedu, body = tBlocks(fl), vua = body.includes('\\vuacot{');
  return `% !TEX program = xelatex\n${ver ? '% vedu-stuffs ' + ver + '\n' : ''}\\documentclass[12pt,a4paper]{article}
\\usepackage{fontspec}
% Gọi theo tên file trước: có máy cài thêm bản Times New Roman cũ, thiếu chữ tiếng Việt
\\IfFontExistsTF{timesi.ttf}{\\setmainfont{times.ttf}[BoldFont=timesbd.ttf,ItalicFont=timesi.ttf,BoldItalicFont=timesbi.ttf]}{%
  \\IfFontExistsTF{Times New Roman}{\\setmainfont{Times New Roman}}{\\setmainfont{texgyretermes}[Extension=.otf,UprightFont=*-regular,BoldFont=*-bold,ItalicFont=*-italic,BoldItalicFont=*-bolditalic]}}
\\usepackage[vietnamese]{babel}
\\usepackage[top=2cm,bottom=2cm,left=3cm,right=1.5cm]{geometry}
\\usepackage{amsmath,amssymb,enumitem,titlesec,array,tabularx}
${has('cols') ? '\\usepackage{paracol}\n\\setlength{\\columnseprule}{0.4pt}\n\\setlength{\\columnsep}{16pt}\n' : ''}${has('tab') ? '\\usepackage{tkz-tab}\n' : has('lines') ? '\\usepackage{pgffor}\n' : ''}${has('fig') || has('tab') || vua ? '\\usepackage{graphicx}\n' : ''}
\\titleformat{\\section}{\\normalfont\\bfseries}{}{0pt}{}
\\titleformat{\\subsection}{\\normalfont\\bfseries}{}{0pt}{}
\\titleformat{\\subsubsection}{\\normalfont\\bfseries\\itshape}{}{0pt}{}
\\titlespacing*{\\section}{0pt}{10pt}{4pt}
\\titlespacing*{\\subsection}{0pt}{8pt}{3pt}
\\titlespacing*{\\subsubsection}{0pt}{6pt}{2pt}
\\setlist{nosep,leftmargin=1.6em}
\\setlist[itemize,1]{label=--}
\\setlist[itemize,2]{label=+}
\\setlist[itemize,3]{label=\\textbullet}
\\setlength{\\parindent}{0pt}
\\setlength{\\parskip}{4pt}
\\emergencystretch=2em

% --- Custom names (add \\newcommand lines here only) ---
${vua ? `% Công thức riêng dòng trong cột: rộng quá thì thu nhỏ cho vừa
\\newsavebox{\\hopcot}
\\newcommand{\\vuacot}[1]{\\sbox{\\hopcot}{$\\displaystyle #1$}%
  \\ifdim\\wd\\hopcot>\\linewidth\\resizebox{\\linewidth}{!}{\\usebox{\\hopcot}}\\else\\usebox{\\hopcot}\\fi}
` : ''}
\\begin{document}
\\noindent
\\begin{minipage}[t]{0.5\\linewidth}
  ${t(h.left)}
\\end{minipage}%
\\begin{minipage}[t]{0.5\\linewidth}
  ${t(h.right)}
\\end{minipage}

\\begin{center}
  ${[h.title ? `{\\large\\textbf{${tInl(metaInline(h.title))}}}` : ''].concat(h.sub.map((x, i) => i ? `\\emph{${tInl(metaInline(x))}}` : tInl(metaInline(x)))).filter(Boolean).join('\\\\[2pt]\n  ')}
\\end{center}

${body.replace(/\n{3,}/g, '\n\n').trim()}
\\end{document}
`;
}

/* ============================================================ 7. HTML XEM TRƯỚC (công thức để ở data-tex cho KaTeX) */
function hInl(inl) {
  return inl.map(x => x.t === 'math' ? `<span data-tex="${xesc(texFix(x.tex))}">${xesc(x.tex)}</span>` : x.t === 'br' ? '<br>' : (x.b ? '<b>' : '') + (x.i ? '<i>' : '') + xesc(x.s) + (x.i ? '</i>' : '') + (x.b ? '</b>' : '')).join('');
}
function hTab(b) {
  const cols = 2 * b.n - 1, m = s => s ? hInl(math1(s)) : '';
  let s = '<table class="d-tab">';
  for (const r of b.rows) {
    if (r.kind === 'x') s += `<tr class="ln"><th>${m(r.label)}</th>${Array.from({ length: cols }, (_, i) => `<td>${i % 2 ? '' : m(r.cells[i / 2])}</td>`).join('')}</tr>`;
    else if (r.kind === 'sign') s += `<tr class="ln"><th>${m(r.label)}</th>${r.cells.map(c => `<td>${c === '||' ? '‖' : c === '.' ? '¦' : m(c)}</td>`).join('')}</tr>`;
    else for (let q = 0; q < 3; q++) s += `<tr${q === 2 ? ' class="ln"' : ''}>${q ? '' : `<th rowspan="3">${m(r.label)}</th>`}${Array.from({ length: cols }, (_, i) => {
      if (i % 2) return `<td>${q === 1 && r.arrows[(i - 1) / 2] ? (r.arrows[(i - 1) / 2] > 0 ? '<b class="ar">↗</b>' : '<b class="ar">↘</b>') : ''}</td>`;
      const v = r.vals[i / 2];
      return `<td>${v.gap ? (v.pl === q ? m(v.l) : '') + '‖' + (v.pr === q ? m(v.r) : '') : v.pos === q ? m(v.v) : ''}</td>`;
    }).join('')}</tr>`;
  }
  return s + '</table>';
}
function hBlocks(list) {
  let s = ''; const st = [];
  const close = n => { while (st.length > n) s += `</li></${st.pop()}>`; };
  for (const b of list) {
    if (b.k === 'li') {
      const tag = b.ord ? 'ol' : 'ul';
      if (st.length > b.lvl + 1) close(b.lvl + 1);
      if (st[b.lvl] && st[b.lvl] !== tag) close(b.lvl);
      if (st.length === b.lvl + 1) s += '</li>';
      while (st.length <= b.lvl) { s += `<${tag}${b.ord && b.n !== 1 ? ` start="${b.n}"` : ''}>` + (st.length < b.lvl ? '<li>' : ''); st.push(tag); }
      s += '<li>' + hInl(b.inl); continue;
    }
    if (st.length && b.ind && (b.k === 'p' || b.k === 'math')) { s += b.k === 'p' ? `<p>${hInl(b.inl)}</p>` : `<div class="d-m" data-tex="${xesc(texFix(b.tex))}" data-d="1"></div>`; continue; }
    close(0);
    switch (b.k) {
      case 'h': s += `<h${Math.min(6, b.level + 2)}>${hInl(b.inl)}</h${Math.min(6, b.level + 2)}>`; break;
      case 'p': s += `<p>${b.runin ? `<b>${hInl(b.runin)}:</b> ` : ''}${hInl(b.inl)}</p>`; break;
      case 'math': s += `<div class="d-m" data-tex="${xesc(texFix(b.tex))}" data-d="1"></div>`; break;
      case 'fig': s += `<div class="d-fig"><b>Chèn hình:</b> ${hInl(b.inl)}</div>`; break;
      case 'lines': s += '<div class="d-line"></div>'.repeat(b.n); break;
      case 'break': s += '<hr class="d-br">'; break;
      case 'tab': s += hTab(b); break;
      case 'table': { const head = b.rows[0].some(c => c.length); s += `<table class="d-tb">${b.rows.slice(head ? 0 : 1).map((r, q) => `<tr>${r.map((c, j) => head && !q ? `<th>${hInl(c)}</th>` : `<td style="text-align:${b.al[j]}">${hInl(c)}</td>`).join('')}</tr>`).join('')}</table>`; break; }
      case 'cols': s += `<table class="d-tb d-cols"><tr>${b.heads.map(h => `<th>${hInl(h)}</th>`).join('')}</tr><tr>${b.cells.map(c => `<td>${hBlocks(c)}</td>`).join('')}</tr></table>`; break;
    }
  }
  close(0);
  return s;
}
/* Đoạn Markdown ngắn, không có phần đầu trang: dùng cho ví dụ trong quy tắc */
const snip = md => hBlocks(flow(parse(md), { trinhbay: 'vanxuoi' }));
function toHtml(model, opts) {
  const h = header(model), c = l => l.map(t => hInl(metaInline(t))).join('<br>');
  return `<div class="d-head"><div>${c(h.left)}</div><div>${c(h.right)}</div></div><div class="d-title">${h.title ? `<b>${hInl(metaInline(h.title))}</b><br>` : ''}${c(h.sub)}</div>` + hBlocks(flow(model, opts));
}

/* ============================================================ 8. RÀ SOÁT */
/* Câu mẫu không mang nội dung: bản Gọn phải lược, bản Đủ khung chỉ nhắc nhẹ */
const FILLER = [
  [/hs (chu y )?lang nghe|hoc sinh (chu y )?lang nghe/, 'học sinh lắng nghe'], [/(gv|giao vien) quan sat,? (va )?(ho tro|giup do|theo doi)/, 'giáo viên quan sát, hỗ trợ'], [/tuyen duong/, 'tuyên dương'],
  [/^[-–+ ]*(hs|hoc sinh)( tiep nhan| nhan) nhiem vu\.?$/m, 'học sinh tiếp nhận nhiệm vụ'], [/tao (tam the|hung thu|khong khi)/, 'tạo tâm thế / hứng thú'], [/cau tra loi cua (hs|hoc sinh)\.?\s*$/m, 'Sản phẩm: "Câu trả lời của học sinh"'],
  [/poster|infographic|dong vai|so do tu duy|san khau hoa|tieu pham/, 'sản phẩm hình thức (poster, đóng vai, sơ đồ tư duy...)'], [/cham chi|trung thuc|trach nhiem/, 'phẩm chất chung chung'], [/tu chu va tu hoc|giao tiep va hop tac/, 'năng lực chung']
];
/* Từ mơ hồ trong mục tiêu. Bỏ qua "nhận biết", "tìm hiểu", và "biết" nêu điều kiện ("tính được diện tích khi biết hai cạnh"). */
const VAGUE = /(?<!\p{L})(nắm|(?<!(?:tìm|thông) )hiểu|(?<!(?:nhận|đã|khi|cho) )biết(?= (?:cách|sử dụng|dùng|vận dụng|áp dụng|được|rõ)(?!\p{L}))|(?<=^(?:[-–+•*] *)?(?:(?:hs|học sinh) )?)biết)(?!\p{L})/giu;
const GOALS = new Set(['muctieu', 'kienthuc', 'nangluc', 'nltoan', 'nlchung', 'a']);
function vague(root) {
  const words = new Set(), lines = [];
  walkSec(root, k => { if (GOALS.has(k.key)) secText({ blocks: k.blocks, kids: [] }).normalize('NFC').split('\n').forEach(s => { s = s.trim(); const w = s.match(VAGUE); if (w) { w.forEach(x => words.add(x.toLowerCase())); lines.push(s.length > 70 ? s.slice(0, 67) + '...' : s.replace(/[.;]$/, '')); } }); });
  return lines.length ? `Mục tiêu còn từ mơ hồ (${[...words].join(', ')}): ${lines.slice(0, 3).map(s => '"' + s + '"').join('; ')}${lines.length > 3 ? ` và ${lines.length - 3} câu khác` : ''}. Nêu rõ học sinh làm được gì, ví dụ "Tính được tích phân".` : '';
}
/* Chữ viết tắt trong bài, không soi bên trong công thức. Có mẫu của trường thì bỏ qua đề mục vì đề mục lấy từ mẫu. */
const ABBR = /(?<![\p{L}\p{N}.])(GV|HS|SGK|SGV|SBT|HĐ|PHT|BPT|HPT|GTLN|GTNN|TXĐ|ĐKXĐ|BBT|VTPT|VTCP|đpcm|CMR|TH(?=\d)|PT(?= (?:bậc|đường|mặt|lượng|mũ|lôgarit|tiếp|hoành|trên|sau|đã))|(?<=[Gg]iải )PT|VD(?= ?\d*:))(?!\p{L})/gu;
function abbrs(root, tpl) {
  const found = new Set(), look = s => (s.normalize('NFC').replace(/\$[^$]*\$/g, ' ').match(ABBR) || []).forEach(x => found.add(x));
  look(secText({ blocks: root.blocks, kids: [] })); walkSec(root, k => { if (!tpl) look(plain(k.inl)); look(secText({ blocks: k.blocks, kids: [] })); });
  return found.size ? `Còn chữ viết tắt: ${[...found].join(', ')}. Nên viết đủ, ví dụ "học sinh" thay cho "HS".` : '';
}
function check(model, tpl) {
  const out = [], add = (lv, msg) => out.push({ lv, msg }), m = model.meta, have = {}, hds = [];
  model.warnings.forEach(w => add('warn', w));
  walkSec(model.root, k => { if (k.key) have[k.key] = 1; if (k.key === 'hd') hds.push(k); });
  if (!model.root.kids.length) { add('err', 'Chưa thấy đề mục nào. Hãy dán nguyên văn Markdown mà AI trả về.'); return out; }
  if (!m.bai) add('warn', 'Thiếu tên bài (dòng "bai:" ở phần đầu file).');
  if (m.loai === 'khbd' && !tpl) {
    const need = [['muctieu', 'I. Mục tiêu'], ['tientrinh', 'III. Tiến trình dạy học']].concat(m.kieu === 'du' ? [['kienthuc', '1. Kiến thức'], ['nangluc', '2. Năng lực'], ['phamchat', '3. Phẩm chất'], ['thietbi', 'II. Thiết bị dạy học và học liệu']] : []);
    need.forEach(([k, t]) => { if (!have[k] && !(k === 'nangluc' && have.nltoan)) add('warn', 'Thiếu mục ' + t + '.'); });
    if (!hds.length) add('err', 'Không có hoạt động nào (đề mục dạng "Hoạt động 1: ...").');
    hds.forEach(h => {
      if (h.kids.some(k => k.key === 'hd')) return;
      const need2 = m.kieu === 'du' ? [['a', 'Mục tiêu'], ['b', 'Nội dung'], ['c', 'Sản phẩm'], ['d', 'Tổ chức thực hiện']] : [['c', 'Sản phẩm'], ['d', 'Tổ chức thực hiện']], miss = need2.filter(([k]) => !h.kids.some(x => x.key === k || (k === 'd' && /^x_/.test(x.key)))).map(x => x[1]);
      if (miss.length) add('warn', plain(h.inl) + ': thiếu ' + miss.join(', ') + '.');
    });
  }
  walkSec(model.root, k => { if (!k.kids.length && !k.blocks.length) add('warn', 'Mục trống: ' + plain(k.inl) + '.'); });
  if (m.loai === 'khbd') { const s = vague(model.root); if (s) add('warn', s); }
  { const s = abbrs(model.root, tpl); if (s) add('warn', s); }
  if (m.loai === 'khbd' && m.kieu === 'gon') {
    const f = fold(secText(model.root).replace(/\n/g, ' ¶ ')).replace(/ ?¶ ?/g, '\n'), hit = FILLER.filter(([re]) => re.test(f)).map(x => x[1]);
    if (hit.length) add('info', 'Bản Gọn vẫn còn phần thừa: ' + hit.join('; ') + '.');
  }
  if (m.loai === 'khbd' && hds.length) {
    const leaf = hds.filter(h => !h.kids.some(k => k.key === 'hd')), mins = leaf.map(h => /(\d+)\s*(?:phút|['’])/.exec(plain(h.inl))), n = parseInt(m.sotiet, 10);
    if (n && leaf.length && mins.every(Boolean)) { const sum = mins.reduce((x, y) => x + +y[1], 0); if (sum !== 45 * n) add('warn', `Tổng thời gian các hoạt động là ${sum} phút, trong khi ${n} tiết là ${45 * n} phút.`); }
  }
  const doubt = (secText(model.root).match(/\[cần kiểm tra/gi) || []).length;
  if (doubt) add('warn', doubt + ' chỗ AI không chắc, đánh dấu "[cần kiểm tra ...]".');
  let figs = 0; const cnt = s => { s.blocks.forEach(b => { if (b.k === 'fig') figs++; }); s.kids.forEach(cnt); }; cnt(model.root);
  if (figs) add('info', figs + ' chỗ cần tự chèn hình (tìm chữ "Chèn hình" trong file).');
  return out;
}

/* ============================================================ 9. MẪU .DOCX CỦA TRƯỜNG: đọc bố cục, điền vào chính file đó */
const unx = s => s.replace(/&(lt|gt|quot|apos|amp|#x[0-9a-f]+|#\d+);/gi, (m, e) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' }[e] || String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1))));
/* Cây XML tối giản, giữ nguyên thuộc tính gốc để ghi lại không mất gì. Nút: {n, a, c} | {x: chữ thô} | {raw: XML dựng sẵn} */
function xmlParse(s) {
  const root = { n: '#', a: '', c: [] }, st = [root]; let m;
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<\/([^\s>]+)\s*>|<([^\s\/>!?]+)((?:\s+[^\s=>\/]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  while ((m = re.exec(s))) {
    const top = st[st.length - 1];
    if (m[1]) { if (st.length > 1) st.pop(); }
    else if (m[2]) { const e = { n: m[2], a: m[3], c: [] }; top.c.push(e); if (!m[4]) st.push(e); }
    else if (m[5] != null) top.c.push({ x: m[5] });
    else if (/^<\?/.test(m[0])) top.c.push({ raw: m[0] });
  }
  return root;
}
const xmlStr = n => n.raw != null ? n.raw : n.x != null ? n.x : n.n === '#' ? n.c.map(xmlStr).join('') : n.c.length ? `<${n.n}${n.a}>${n.c.map(xmlStr).join('')}</${n.n}>` : `<${n.n}${n.a}/>`;
const kid = (n, name) => n && n.c && n.c.find(x => x.n === name);
const kidsOf = (n, name) => (n && n.c || []).filter(x => x.n === name);
const att = (n, name) => { const m = n && new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')').exec(n.a || ''); return m ? unx(m[1] != null ? m[1] : m[2]) : ''; };
const copy = n => n.x != null || n.raw != null ? Object.assign({}, n) : Object.assign({}, n, { a: n.a.replace(/\s+w14:(paraId|textId)="[^"]*"/g, ''), c: n.c.filter(x => !/^w:bookmark(Start|End)$/.test(x.n || '')).map(copy) });
function deep(n, name, out, skip) { for (const x of n.c || []) { if (x.n === name) out.push(x); else if (x.c && !(skip && skip.test(x.n))) deep(x, name, out, skip); } return out; }
const NOTEXT = /^(w:drawing|w:pict|mc:AlternateContent|w:object|w:del)$/;
function pText(p) {
  let s = ''; const go = n => { for (const x of n.c || []) { if (x.n === 'w:t' || x.n === 'm:t') s += x.c.map(q => unx(q.x || '')).join(''); else if (x.n === 'w:tab') s += '\t'; else if (x.n === 'w:br') s += ' '; else if (x.c && !NOTEXT.test(x.n) && x.n !== 'w:pPr') go(x); } }; go(p);
  return s;
}
const nodeText = n => n.n === 'w:p' ? pText(n) : deep(n, 'w:p', []).map(pText).join('\n');
const isBlank = s => /^[\s.…_\-–—*•:;,()\[\]<>\/]*$/.test(s);
const isSign = s => /(^|[\s(])(duyệt|ký duyệt|ký tên|tổ trưởng|ttcm|ban giám hiệu|hiệu trưởng)|ngày\s*[.…\d]*\s*tháng\s*[.…\d]/i.test(s) && s.length < 400;
const runs = p => deep(p, 'w:r', [], NOTEXT).filter(r => kid(r, 'w:t'));
const rprOf = p => { const r = runs(p).find(x => !isBlank(pText({ c: [x] }))) || runs(p)[0]; return kid(r, 'w:rPr') || kid(kid(p, 'w:pPr'), 'w:rPr'); };
const isOn = (rpr, name) => { const b = kid(rpr, name); return !!b && !/^(0|false|off)$/.test(att(b, 'w:val')); };

const COLKEYS = new Set(['x_gv', 'x_hs', 'x_gvhs', 'a', 'b', 'c', 'd', 'kienthuc']);
const TOPKEYS = new Set(['muctieu', 'thietbi', 'tientrinh', 'nha', 'dieuchinh', 'phuluc', 'dapan', 'phieu']);
const KEYNAME = {
  muctieu: 'Mục tiêu', kienthuc: 'Kiến thức', nangluc: 'Năng lực', nlchung: 'Năng lực chung', nltoan: 'Năng lực toán học', phamchat: 'Phẩm chất', thietbi: 'Thiết bị, học liệu', tientrinh: 'Tiến trình dạy học', hd: 'Tên hoạt động',
  a: 'Hoạt động: Mục tiêu', b: 'Hoạt động: Nội dung', c: 'Hoạt động: Sản phẩm / nội dung ghi bảng', d: 'Hoạt động: Tổ chức thực hiện', x_gvhs: 'Hoạt động của giáo viên và học sinh', x_gv: 'Hoạt động của giáo viên', x_hs: 'Hoạt động của học sinh',
  s1: 'Bước 1: Chuyển giao', s2: 'Bước 2: Thực hiện', s3: 'Bước 3: Báo cáo', s4: 'Bước 4: Kết luận', nha: 'Hướng dẫn về nhà', dieuchinh: 'Điều chỉnh, rút kinh nghiệm', phuluc: 'Phụ lục', dapan: 'Đáp án', phieu: 'Phiếu học tập'
};
const customKey = t => 't:' + stripNum(fold(t)).replace(/[:.…\s]+$/, '');
/* Tên đề mục = phần trước dấu ":" (đoạn "a) Mục tiêu: HS nắm được..." chỉ lấy "a) Mục tiêu") */
function splitTitle(t) {
  t = t.replace(/\s+/g, ' ').trim(); const st = /^((?:bước|b) ?\d ?[:.]\s*|(?:[^\s]{1,4}[.)\/]\s*)?(?:hoạt động|hđ)\s*(?:số\s*)?\d+(?:\.\d+)*\s*[:.\-–]\s*)(.*)$/i.exec(t), body = st ? st[2] : t, i = body.indexOf(':');
  return i > 0 && i < 70 ? { title: (st ? st[1] : '') + body.slice(0, i), tail: body.slice(i + 1).trim(), colon: true } : { title: t.replace(/[\s.…_]{3,}.*$/, ''), tail: '', colon: false };
}
const ACTONLY = /^(khoi dong|mo dau|xac dinh van de|hinh thanh kien thuc( moi)?|kham pha|luyen tap|thuc hanh|van dung|tim toi,? mo rong|cung co)( ?\(.*)?$/;
function anchorOf(p, st) {
  const t = pText(p).trim(); if (!t || isBlank(t) || t.length > 2500) return null;
  const { title, colon } = splitTitle(t), rpr = rprOf(p), sid = att(kid(kid(p, 'w:pPr'), 'w:pStyle'), 'w:val'), head = st.heads.has(sid);
  const bold = isOn(rpr, 'w:b'), num = /^\s*(?:[IVX]+|[A-Ha-h]|\d+(?:\.\d+)*)\s*[.)\/]\s*\S/.test(t), short = title.length <= 45 && t.length <= 60;
  if (title.length > 130) return null;
  let key = keyOf(title);
  if (!key && (num || head || bold) && ACTONLY.test(stripNum(fold(title)))) key = 'hd';
  if (key === 'hd' && !(bold || head || num || short || t.length < 130)) key = '';
  if (key && /^\s*[-–+•]/.test(t) && !(bold || (colon && /^(nlchung|nltoan|s\d)$/.test(key)))) key = '';
  if (key && !(num || bold || head || colon || short)) key = '';
  const roman = /^\s*(?:[IVX]+|[A-H])\s*[.)\/]\s*\S/.test(t);
  if (key) return { key, title, roman };
  if ((head || (num && bold)) && title.length < 100 && !isBlank(title) && !/^(ke hoach bai day|giao an|ten bai|bai \d)/.test(fold(title))) return { key: customKey(title), title, roman };
  return null;
}
/* Quét file: gắn khoá cho từng đề mục/cột. over: {id: khoá do giáo viên chọn | 'skip'} */
function scan(body, st, over) {
  const list = []; let inHd = false, id = 0, started = false;
  const add = (node, a, kind) => {
    let key = a.key;
    if (kind === 'col') { if (key === 'kienthuc') key = 'c'; }
    else if (key === 'hd') inHd = true;
    else if (TOPKEYS.has(key) && !(inHd && key === 'muctieu') || (a.roman && key.startsWith('t:'))) inHd = false;
    if (inHd && key === 'muctieu') key = 'a';
    if (inHd && key === 'kienthuc') key = 'c';
    if (!inHd && kind !== 'col' && /^[bcd]$/.test(key)) key = customKey(a.title);
    const auto = key, me = id++;
    if (over && over[me]) key = over[me];
    if (key === 'hd') inHd = true;
    if (key !== 'skip') { node.k = key; node.title = a.title; node.act = inHd; started = true; }
    list.push({ id: me, key, auto, title: a.title.trim(), kind, inHd, roman: a.roman });
  };
  const walk = blocks => blocks.forEach(b => {
    if (b.n === 'w:p') { b.front = !started; const a = anchorOf(b, st); if (a) add(b, a, 'p'); return; }
    if (b.n !== 'w:tbl') return;
    const rows = kidsOf(b, 'w:tr');
    let hr = -1;
    for (let r = 0; r < Math.min(3, rows.length); r++) {
      const cs = kidsOf(rows[r], 'w:tc').map(c => { const t = nodeText(c).replace(/\s+/g, ' ').trim(); return t.length < 90 ? { key: keyOf(t), title: t } : { key: '' }; });
      if (cs.length > 1 && cs.filter(c => COLKEYS.has(c.key)).length >= 2) { hr = r; b.hr = r; let g = 0; const hasC = cs.some(c => c.key === 'c' || c.key === 'kienthuc'); kidsOf(rows[r], 'w:tc').forEach((c, i) => { c.g = g; g += +att(kid(kid(c, 'w:tcPr'), 'w:gridSpan'), 'w:val') || 1; if (COLKEYS.has(cs[i].key)) { if (cs[i].key === 'b' && !hasC) cs[i].key = 'c'; add(c, cs[i], 'col'); } }); break; }
    }
    rows.forEach((r, i) => { if (i !== hr) kidsOf(r, 'w:tc').forEach(c => walk(c.c)); });
  });
  walk(body.c);
  /* đề mục lạ bên trong hoạt động chỉ là khung khi nó lặp lại; nếu không thì là chữ của bài mẫu */
  const nHd = list.filter(a => a.key === 'hd').length, cnt = {}; list.forEach(a => { if (a.inHd && a.auto.startsWith('t:')) cnt[a.auto] = (cnt[a.auto] || 0) + 1; });
  if (nHd > 1) { const go = n => (n.c || []).forEach(x => { if (x.k && x.act && x.k.startsWith('t:') && cnt[x.k] < 2) { x.k = null; } go(x); }); go(body); return list.filter(a => !(a.inHd && a.key === a.auto && a.auto.startsWith('t:') && cnt[a.auto] < 2)); }
  return list;
}
const unwrap = n => { const go = l => [].concat(...l.map(x => x.n === 'w:sdt' ? go((kid(x, 'w:sdtContent') || { c: [] }).c) : [x])); const w = x => { if (/^w:(body|tc)$/.test(x.n)) x.c = go(x.c); (x.c || []).forEach(w); }; w(n); };
function openDoc(files, over) {
  const get = n => { const f = files.find(x => x.name === n); return f ? dec(f.data) : ''; };
  const root = xmlParse(get('word/document.xml')), doc = root.c.find(x => x.n === 'w:document'), body = kid(doc, 'w:body');
  if (!body) throw new Error('Không đọc được nội dung file mẫu. Hãy mở bằng Word rồi lưu lại thành .docx.');
  if (/purl\.oclc\.org/.test(doc.a)) throw new Error('File lưu kiểu "Strict Open XML". Hãy lưu lại thành "Word Document (.docx)".');
  unwrap(root);
  const heads = new Set(); for (const s of get('word/styles.xml').match(/<w:style [\s\S]*?<\/w:style>/g) || []) if (/<w:outlineLvl|<w:name w:val="(heading|title|toc)/i.test(s)) heads.add((/w:styleId="([^"]+)"/.exec(s) || [])[1]);
  const st = { heads }, anchors = scan(body, st, over);
  const sect = kid(body, 'w:sectPr') || deep(body, 'w:sectPr', [])[0], pg = kid(sect, 'w:pgSz'), mg = kid(sect, 'w:pgMar');
  return { root, doc, body, anchors, heads, w: (+att(pg, 'w:w') || 11906) - (+att(mg, 'w:left') || 1701) - (+att(mg, 'w:right') || 851) };
}
const MAX_TPL = 15 * 1024 * 1024;
async function readTemplate(bytes, name) {
  if (bytes.length > MAX_TPL) throw new Error('File mẫu quá lớn (tối đa 15 MB).');
  if (bytes[0] === 0xD0 && bytes[1] === 0xCF) throw new Error('Đây là file .doc cũ hoặc file có mật khẩu. Hãy mở bằng Word rồi lưu lại thành .docx.');
  const files = await unzip(bytes), ct = files.find(f => f.name === '[Content_Types].xml');
  if (!files.some(f => f.name === 'word/document.xml')) throw new Error('Không phải file Word .docx.');
  if (files.some(f => /vbaProject/i.test(f.name)) || /macroEnabled/i.test(dec(ct.data))) throw new Error('File có macro nên không nhận. Hãy lưu lại thành .docx thường.');
  const tpl = { name: name || 'mau-truong.docx', files, over: {} };
  return refresh(tpl);
}
function refresh(tpl) {
  const d = openDoc(tpl.files, tpl.over);
  tpl.anchors = d.anchors; tpl.cols = d.anchors.some(a => a.kind === 'col' && a.key !== 'skip');
  tpl.fields = frontFields(d); tpl.acts = d.anchors.filter(a => a.key === 'hd').length;
  return tpl;
}
/* Dàn ý của mẫu dưới dạng đề mục Markdown, để đưa vào prompt */
function tplOutline(tpl) {
  const list = tpl.anchors.filter(a => a.key !== 'skip'), out = [], loose = list.filter(a => a.kind === 'col' && !a.inHd), hasNl = list.some(a => a.key === 'nangluc');
  const line = (lv, a) => out.push('#'.repeat(lv) + ' ' + a.title.replace(/^[-–+•*\s]+/, '').replace(/[\s:.…]+$/, ''));
  let act = null;
  const flush = () => {
    if (!act) return;
    const seen = new Set(), items = act.concat(loose).filter(a => !seen.has(a.key) && seen.add(a.key)), steps = items.filter(a => /^s\d$/.test(a.key)), main = items.filter(a => !/^s\d$/.test(a.key));
    let host = main.findIndex(a => /^(d|x_gvhs|x_gv)$/.test(a.key)); if (host < 0) host = main.length - 1;
    main.forEach((a, i) => { line(3, a); if (i === host) steps.forEach(q => line(4, q)); });
    act = null;
  };
  for (const a of list) {
    const k = a.key;
    if (k === 'hd') { flush(); line(2, a); act = []; continue; }
    if (a.inHd && act) { act.push(a); continue; }
    flush();
    if (a.kind === 'col') continue;
    line(TOPKEYS.has(k) || (a.roman && k.startsWith('t:')) ? 1 : /^s\d$/.test(k) ? 4 : hasNl && /^(nlchung|nltoan)$/.test(k) ? 3 : 2, a);
  }
  flush();
  return out.join('\n');
}

/* ---- Phần đầu: Trường, Tổ, Giáo viên, Tên bài... */
const FIELDS = [
  ['bai', /(?:tên\s+)?bài(?:\s+(?:dạy|học))?(?:\s*\d+|\s*[.…]{1,8}(?=\s*:))?\s*(?=[:.…])|tên\s+(?:bài|chủ đề)(?:\s+(?:dạy|học))?|chủ đề\s*(?=[:.…])/i, 1], ['truong', /trường(?:\s+(?:thcs|thpt|th&(?:amp;)?thcs|pt\S*))?\s*(?=[:.…])/i, 0], ['to', /tổ(?:\s+(?:chuyên môn|bộ môn|cm))?\s*(?=[:.…])/i, 0],
  ['giaovien', /(?:họ\s+(?:và\s+)?tên\s+)?(?:giáo viên|gv)(?:\s+(?:soạn|dạy|giảng dạy|thực hiện))?\s*(?=[:.…]|$)|(?:họ\s+(?:và\s+)?tên|người soạn)\s*(?=[:.…])/i, 1], ['ngaysoan', /ngày\s+soạn\s*(?=[:.…]|$)/i, 1], ['ngayday', /ngày\s+(?:dạy|giảng)\s*(?=[:.…]|$)/i, 1],
  ['mon', /môn(?:\s+học)?(?:\s*\/\s*hoạt động giáo dục)?\s*(?=[:.…])/i, 0], ['lop', /lớp(?:\s+dạy)?\s*(?=[:.…])/i, 1], ['sotiet', /(?:thời gian(?:\s+thực hiện)?|thời lượng|số tiết)\s*(?=[:.…(])/i, 1], ['tuan', /tuần\s*(?=[:.…])/i, 1], ['tiet', /tiết(?:\s+(?:ppct|thứ|theo ppct))?\s*(?=[:.…])/i, 1]
];
const FNAME = { bai: 'Tên bài', truong: 'Trường', to: 'Tổ', giaovien: 'Giáo viên', ngaysoan: 'Ngày soạn', ngayday: 'Ngày dạy', mon: 'Môn', lop: 'Lớp', sotiet: 'Số tiết', tuan: 'Tuần', tiet: 'Tiết PPCT' };
function fieldZones(text) {
  const hits = [];
  for (const [f, re, over] of FIELDS) { const m = new RegExp('(^|[\\s;,(\\-–])(?:' + re.source + ')', 'i').exec(text); if (m && !hits.some(h => m.index + m[1].length < h.end && m.index + m[0].length > h.at)) hits.push({ f, over, at: m.index + m[1].length, end: m.index + m[0].length }); }
  hits.sort((a, b) => a.at - b.at);
  return hits.map((h, i) => {
    let s = h.end; const c = /^\s*:/.exec(text.slice(s)); if (c) s += c[0].length;
    let e = i + 1 < hits.length ? hits[i + 1].at : text.length; const cut = /[;\t]| {4,}/.exec(text.slice(s, e).replace(/^\s+/, x => '\u0001'.repeat(x.length))); if (cut) e = s + cut.index;
    const z = text.slice(s, e); return { f: h.f, over: h.over, s, e: s + z.replace(/\s+$/, '').length, blank: isBlank(z) || /[.…_]{3,}/.test(z) || /^\s*\(?\s*(số tiết|\.+ ?tiết)\s*\)?\s*$/i.test(z) };
  });
}
const frontPs = d => deep(d.body, 'w:p', []).filter(p => p.front && !p.k);
function frontFields(d) { const s = new Set(); frontPs(d).forEach(p => fieldZones(pText(p)).forEach(z => s.add(z.f))); return [...s]; }
const rawInl = (inl, rpr, sz) => inl.map(x => x.t === 'math' ? `<m:oMath>${mathXml(x.tex, sz)}</m:oMath>` : x.t === 'br' ? '<w:r><w:br/></w:r>' : `<w:r>${rpr ? xmlStr(rpr) : ''}<w:t xml:space="preserve">${xesc(x.s)}</w:t></w:r>`).join('');
function putRange(p, s, e, inl) {
  let pos = 0, done = false; const go = n => {
    for (let i = 0; i < (n.c || []).length; i++) {
      const r = n.c[i];
      if (r.n === 'w:r') {
        const parts = []; let hit = false;
        for (const x of r.c) {
          if (x.n === 'w:tab' || x.n === 'w:br') { pos++; parts.push(x); continue; }
          if (x.n !== 'w:t') { parts.push(x); continue; }
          const t = x.c.map(q => unx(q.x || '')).join(''), a = pos, b = pos + t.length; pos = b;
          if (b < s || a > e || (done && a >= e)) { parts.push(x); continue; }
          const mk = v => ({ n: 'w:t', a: ' xml:space="preserve"', c: [{ x: xesc(v) }] }), L = t.slice(0, Math.max(0, s - a)), Rr = t.slice(Math.max(0, Math.min(t.length, e - a)));
          if (L) parts.push(mk(L)); if (!done) { parts.push('HERE'); done = hit = true; } if (Rr) parts.push(mk(Rr));
        }
        if (!hit) { r.c = parts; continue; }
        const q = parts.indexOf('HERE'), rpr = kid(r, 'w:rPr'), sz = att(kid(rpr, 'w:sz'), 'w:val');
        const A = Object.assign({}, r, { c: parts.slice(0, q) }), B = Object.assign({}, r, { c: (rpr ? [rpr] : []).concat(parts.slice(q + 1)) });
        n.c.splice(i, 1, A, { raw: rawInl(inl, rpr, sz) }, B); i += 2;
      } else if (r.c && !NOTEXT.test(r.n) && r.n !== 'w:pPr') go(r);
    }
  };
  go(p); return done;
}

/* ---- Điền */
function fillTemplate(tpl, model, opts) {
  const d = openDoc(tpl.files, tpl.over), meta = model.meta, warn = [], used = new Set(), empty = [], replaced = new Set(), noslot = new Map();
  const w = m => warn.push(m);
  /* 1. thông tin đầu trang */
  const got = new Set(), want = new Set();
  const val = { bai: meta.bai, truong: meta.truong, to: meta.to, giaovien: meta.giaovien, ngaysoan: meta.ngaysoan, ngayday: meta.ngayday, mon: meta.mon, lop: meta.lop, sotiet: meta.sotiet && (/^\d+$/.test(meta.sotiet) ? meta.sotiet + ' tiết' : meta.sotiet), tuan: meta.tuan, tiet: meta.tiet };
  for (const p of frontPs(d)) for (const z of fieldZones(pText(p)).reverse()) {
    if (val[z.f] && (z.blank || z.over)) { const pre = pText(p).slice(0, z.s), last = (/(\S+)\s*:?\s*$/.exec(pre) || [])[1] || '', v = fold(val[z.f]).startsWith(fold(last) + ' ') ? val[z.f].slice(val[z.f].indexOf(' ') + 1) : val[z.f];
      if (!got.has(z.f) && putRange(p, z.s, z.e, (/\s$/.test(pre) ? [] : [{ t: 'text', s: ' ' }]).concat(metaInline(v)))) got.add(z.f); }
    else if (z.blank) want.add(z.f);
  }
  for (const f of got) want.delete(f);
  if (meta.bai && !got.has('bai')) w('Không thấy chỗ ghi tên bài trong mẫu; hãy tự điền: ' + plain(metaInline(meta.bai)) + '.');
  if (want.size) w('Mẫu còn ô chưa có thông tin: ' + [...want].map(f => FNAME[f]).join(', ') + '.');

  /* 2. nội dung */
  const blockNode = xml => ({ n: 'w:p', raw: xml });
  const style = (p, base) => {
    const ppr = kid(p, 'w:pPr'), rpr = rprOf(p), sid = att(kid(ppr, 'w:pStyle'), 'w:val'), x = n => { const q = kid(ppr, n); return q ? xmlStr(q) : ''; };
    if (!runs(p).length && !p.k) return Object.assign({}, base, { pst: sid || base.pst });
    const heads = p.k, ff = kid(rpr, 'w:rFonts');
    return Object.assign({}, base, { nums: null, fonts: ff ? xmlStr(ff) : base.fonts || '', sz: att(kid(rpr, 'w:sz'), 'w:val') || (heads || sid === base.pst ? base.sz : '') || '', sp: x('w:spacing') || base.sp || '', jc: { left: 'left', both: 'both', start: 'left' }[att(kid(ppr, 'w:jc'), 'w:val')] || (heads ? base.jc : 'left') || 'left', pst: heads ? base.pst : sid });
  };
  const render = (blocks, ctx) => blocks.length ? [blockNode(wBlocks(blocks, ctx))] : [];
  const note = (name, s) => { s = s.replace(/\s+/g, ' ').trim(); replaced.add(name.trim() + ' ("' + s.slice(0, 40) + (s.length > 40 ? '…' : '') + '")'); };
  const drop = (items, name) => { const s = items.map(nodeText).filter(t => !isBlank(t)).join(' ').replace(/\s+/g, ' ').trim(); if (s) note(name, s); return items.filter(x => deep(x, 'w:sectPr', []).length).map(x => ({ n: 'w:p', a: '', c: kidsOf(x, 'w:pPr') })); };
  const ALIAS = { x_gvhs: ['d', 'x_gv', 'x_hs'], x_gv: ['x_gvhs', 'd'], d: ['x_gvhs', 'x_gv', 'x_hs'], nangluc: ['nltoan', 'nlchung'], nltoan: ['nangluc'], };
  const claimed = (k, avail) => avail.has(k) || Object.keys(ALIAS).some(t => ALIAS[t].includes(k) && avail.has(t));
  const body = (sec, avail) => { used.add(sec); return sec.blocks.concat(...sec.kids.filter(k => k.key !== 'hd' && !claimed(k.key || customKey(k.title), avail)).map(k => { used.add(k); const own = RUNIN.has(k.key) ? [{ k: 'p', runin: k.inl, inl: k.blocks[0] && k.blocks[0].k === 'p' ? k.blocks[0].inl : [], ind: 0 }] : [{ k: 'h', level: 3, inl: k.inl }], all = body(k, avail); return own.concat(own[0].runin && k.blocks[0] && k.blocks[0].k === 'p' ? all.slice(1) : all); })); };
  const bagOf = sec => { const m = new Map(), go = s => s.kids.forEach(k => { if (k.key === 'hd') return; const key = k.key || customKey(k.title); if (!m.has(key)) m.set(key, k); go(k); }); go(sec); return m; };
  /* nội dung cho một chỗ trong mẫu: [danh sách khối] hoặc null nếu bài không có phần đó */
  const take = (key, bag, avail) => {
    const s = bag.get(key); if (s && !used.has(s)) return body(s, avail);
    const alt = (ALIAS[key] || []).filter(k => bag.get(k) && !avail.has(k) && !used.has(bag.get(k)));
    if (!alt.length) return null;
    if (alt.length === 1 || alt[0] === 'd' || alt[0] === 'x_gvhs') return body(bag.get(alt[0]), avail);
    return [].concat(...alt.map(k => [{ k: 'p', runin: bag.get(k).inl, inl: [], ind: 0, keep: 1 }].concat(body(bag.get(k), avail))));
  };
  const keysIn = nodes => { const s = new Set(), go = n => { if (n.k) s.add(n.k); (n.c || []).forEach(go); }; nodes.forEach(go); return s; };
  const lvOf = n => !n ? 0 : n.n === 'w:tbl' ? 3 : TOPKEYS.has(n.k) || /^\s*(?:[IVX]+|[A-H])\s*[.)\/]/.test(n.title) ? 1 : n.k === 'hd' || /^(kienthuc|nangluc|phamchat)$/.test(n.k) ? 2 : /^s\d$/.test(n.k) ? 4 : 3;
  let quiet = false;
  const missing = (node, bag) => { if (!quiet && !/^(tientrinh|hd|dieuchinh)$/.test(node.k)) empty.push([node.title.trim(), bag.hd || '']); };

  /* tiêu đề giữ chữ của mẫu; phần sau dấu ":" (chấm chấm, chữ mẫu) thay bằng nội dung */
  const fillSlot = (slot, bag, avail, ctx) => {
    const p = slot.p, c = take(p.k, bag, avail), t = pText(p), at = splitTitle(t).colon ? t.indexOf(':', t.search(/bước ?\d ?:/i) >= 0 ? t.indexOf(':') + 1 : 0) : -1;
    if (!c || !c.length) {
      const deeper = slot.next && lvOf(slot.next) > lvOf(p);
      if (!c && !deeper) missing(p, bag);
      /* bỏ chữ của bài cũ ở mục không có nội dung mới; mục lạ (t:) có thể là chữ cố định của trường nên để nguyên */
      if (p.k.startsWith('t:')) return [p].concat(slot.items);
      if (at > 0 && !isBlank(t.slice(at + 1))) { note(p.title, t.slice(at + 1)); putRange(p, at + 1, t.length, [{ t: 'text', s: ' ' + DOTS }]); }
      const txt = slot.items.filter(x => !isBlank(nodeText(x))); if (!txt.length) return [p].concat(slot.items);
      return [p].concat(drop(slot.items, p.title), deeper || c ? [] : [{ n: 'w:p', raw: wP(wRun({ t: 'text', s: DOTS }, style(p, ctx)), {}) }]);
    }
    const i = at, model1 = slot.items.find(x => x.n === 'w:p' && !isBlank(nodeText(x))) || slot.items.find(x => x.n === 'w:p');
    const cx = style(p, ctx); if (model1) { const q = style(model1, ctx); Object.assign(cx, { sp: q.sp, jc: q.jc, pst: q.pst, fonts: q.fonts || cx.fonts, sz: q.sz || cx.sz }); }
    const keep = drop(slot.items, p.title); let rest = c;
    if (i > 0 && !isBlank(t.slice(i + 1))) note(p.title, t.slice(i + 1));
    if (i > 0) {
      const first = c[0], inl = first.k === 'p' && !first.ind && !first.runin ? first.inl : null;
      if (inl) rest = c.slice(1);
      const end = t.length; putRange(p, i + 1, end, []);
      if (inl) p.c.push({ raw: wInl([{ t: 'text', s: ' ' }].concat(inl), cx) });
    } else { const j = t.search(/[\s.…_]{4,}$/); if (j > 0) putRange(p, j, t.length, []); }
    return [p].concat(render(rest, cx), keep);
  };
  const setTitle = (p, inl) => {
    const rpr = rprOf(p), ppr = kid(p, 'w:pPr'); p.c = (ppr ? [ppr] : []).concat({ raw: rawInl(inl, rpr, att(kid(rpr, 'w:sz'), 'w:val')) });
  };
  const fixCell = c => { const l = c.c[c.c.length - 1]; if (!l || (l.n !== 'w:p') || (l.raw && !/<\/w:p>$/.test(l.raw))) c.c.push({ n: 'w:p', a: '', c: [] }); };
  const cellW = (tbl, c) => { const tw = kid(kid(c, 'w:tcPr'), 'w:tcW'), v = +att(tw, 'w:w'); if (v > 200 && att(tw, 'w:type') !== 'pct') return v - 216; const g = kidsOf(kid(tbl, 'w:tblGrid'), 'w:gridCol').map(x => +att(x, 'w:w')), n = +att(kid(kid(c, 'w:tcPr'), 'w:gridSpan'), 'w:val') || 1, sum = g.slice(c.g || 0, (c.g || 0) + n).reduce((a, b) => a + b, 0); return (sum || d.w / 2) - 216; };

  /* các dòng nằm dưới hàng tên cột */
  const fillRows = (tbl, rows, cols, bag, avail, ctx) => {
    const firstDone = new Set(), out = [];
    rows.forEach((r, ri) => {
      let g = 0, kept = false; const cells = kidsOf(r, 'w:tc');
      cells.forEach(c => {
        c.g = g; g += +att(kid(kid(c, 'w:tcPr'), 'w:gridSpan'), 'w:val') || 1;
        const col = cols.find(q => q.g === c.g), cx = Object.assign({}, ctx, { cell: 1, w: cellW(tbl, c) }), tcpr = kid(c, 'w:tcPr'); let blocks = c.c.filter(x => x !== tcpr);
        const own = keysIn(blocks);
        if (col && !firstDone.has(col) && !(cells.length === 1 && cols.length > 1)) {
          firstDone.add(col);
          const i = blocks.findIndex(x => x.k || (x.n === 'w:tbl' && keysIn([x]).size)), pre = i < 0 ? blocks : blocks.slice(0, i), post = i < 0 ? [] : blocks.slice(i), con = take(col.k, bag, avail);
          if (con && con.length) { const m = pre.find(x => x.n === 'w:p' && !isBlank(nodeText(x))) || pre.find(x => x.n === 'w:p') || post[0], keep = drop(pre, col.title); blocks = render(con, m ? style(m, cx) : cx).concat(keep, fillList(post, bag, avail, cx)); }
          else { if (!con && !own.size) missing(col, bag); blocks = pre.concat(fillList(post, bag, avail, cx)); }
          kept = true;
        } else if (own.size) { blocks = fillList(blocks, bag, avail, cx); kept = true; }
        else if (col && ri > 0 && !isBlank(nodeText(c)) && used.size) { drop(blocks, col.title); blocks = [{ n: 'w:p', a: '', c: [] }]; }
        c.c = (tcpr ? [tcpr] : []).concat(blocks); fixCell(c);
      });
      if (kept || !cols.length || !isBlank(nodeText(r))) out.push(r);
    });
    return out;
  };
  const fillTable = (tbl, bag, avail, ctx) => {
    const rows = kidsOf(tbl, 'w:tr'), hr = tbl.hr == null ? -1 : tbl.hr, cols = hr < 0 ? [] : kidsOf(rows[hr], 'w:tc').filter(c => c.k);
    const hds = rows.filter((r, i) => i !== hr && isHdRow(r)); let done;
    if (hds.length) {
      const a = rows.indexOf(hds[0]); done = activities(rows.slice(a), isHdRow, r => { const p = firstP(r); return !!p && !!p.k && endsAct(p); }, (range, act, b2, av2) => {
        const p = firstP(range[0]), cell = kidsOf(range[0], 'w:tc').find(c => deep(c, 'w:p', []).includes(p)), multi = kidsOf(range[0], 'w:tc').length > 1;
        setTitle(p, act.inl); p.k = null;
        const tcpr = kid(cell, 'w:tcPr'), rest = cell.c.slice(cell.c.indexOf(p) + 1), cx = Object.assign({}, ctx, { cell: 1, w: cellW(tbl, cell) });
        cell.c = (tcpr ? [tcpr] : []).concat(cell.c.slice(tcpr ? 1 : 0, cell.c.indexOf(p) + 1), keysIn(rest).size ? fillList(rest, b2, av2, cx) : rest); fixCell(cell);
        if (multi && cols.length) return fillRows(tbl, range, cols.filter(c => c.g !== (cell.g || 0)), b2, av2, ctx);
        return [range[0]].concat(fillRows(tbl, range.slice(1), cols, b2, av2, ctx));
      }, range => ({ put: (blocks, cx, top) => {
        if (top && kidsOf(range[0], 'w:tc').length === 1) { const c0 = kidsOf(range[0], 'w:tc')[0], q = c0.c.findIndex(x => x.n === 'w:p'); c0.c.splice(keysIn(c0.c).size ? c0.c.length : q + 1, 0, ...render(blocks, style(c0.c[q], cx))); return; }
        const c = kidsOf(range[range.length - 1], 'w:tc').pop(); c.c = c.c.filter(x => x.n !== 'w:p' || x.raw || !isBlank(nodeText(x))).concat(render(blocks, cx)); fixCell(c); } }), bag, ctx);
      done = rows.slice(0, a).concat(done);
    } else done = rows.slice(0, hr + 1).concat(fillRows(tbl, rows.slice(hr + 1), cols, bag, avail, ctx));
    if (hr >= 0) deep(rows[hr], 'w:p', []).forEach(q => { let pp = kid(q, 'w:pPr'); if (!pp) q.c.unshift(pp = { n: 'w:pPr', a: '', c: [] }); if (!kid(pp, 'w:keepNext')) pp.c.splice(kid(pp, 'w:pStyle') ? 1 : 0, 0, { n: 'w:keepNext', a: '', c: [] }); });
    const rest = tbl.c.filter(x => x.n !== 'w:tr'); tbl.c = rest.concat(done);
    return tbl;
  };
  const firstP = r => deep(r, 'w:p', []).find(p => !isBlank(nodeText(p)));
  const isHdRow = r => { const p = firstP(r); return !!p && p.k === 'hd'; };
  const endsAct = p => TOPKEYS.has(p.k) || (p.k.startsWith('t:') && /^\s*(?:[IVX]+|[A-H])\s*[.)\/]/.test(p.title));
  const typeOf = s => { const f = fold(s); return /khoi dong|mo dau|xac dinh/.test(f) ? 1 : /hinh thanh|kham pha|kien thuc/.test(f) ? 2 : /luyen tap|thuc hanh|cung co/.test(f) ? 3 : /van dung|tim toi|mo rong/.test(f) ? 4 : 0; };
  let acts = null;
  /* nhân/chọn khối hoạt động của mẫu theo số hoạt động trong bài */
  const activities = (items, isHd, isEnd, fill, tail, bag, ctx) => {
    const ranges = []; let i = 0;
    for (; i < items.length; i++) { if (isHd(items[i])) ranges.push([items[i]]); else if (isEnd(items[i])) break; else ranges[ranges.length - 1].push(items[i]); }
    const after = items.slice(i);
    if (!acts) { acts = []; walkSec(model.root, k => { if (k.key === 'hd') acts.push(k); }); }
    const todo = acts.filter(a => !used.has(a)), pure = ranges.map(r => r.map(copyK)), ti = ranges.map(r => typeOf((r[0].k ? r[0] : firstP(r[0])).title || '')), out = [], hit = new Set(); let last = 0;
    const flushTo = n => { for (; last < n; last++) if (!hit.has(last) && ti[last] && !todo.some(a => typeOf(a.title) === ti[last])) { const rg = pure[last].map(copyK), p = rg[0].k ? rg[0] : firstP(rg[0]), tt = pText(p).trim(); empty.push([tt, '']); quiet = true; out.push(...fill(rg, { inl: [{ t: 'text', s: tt }], kids: [], blocks: [] }, new Map(), keysIn(rg))); quiet = false; } };
    todo.forEach((a, j) => {
      const t = typeOf(a.title); let r = t ? ti.indexOf(t) : -1; if (r < 0) r = Math.min(ti.some(x => x === 2) && !t ? ti.indexOf(2) : j, ranges.length - 1);
      const rich = q => keysIn(pure[q]).size; if (rich(r) < 2 && pure.some((_, q) => rich(q) >= 2) && !a.kids.some(k => k.key === 'hd') && a.kids.length > 1) { hit.add(r); r = pure.findIndex((_, q) => rich(q) >= 2); }
      if (r > last) flushTo(r); hit.add(r); if (r >= last) last = r;
      used.add(a); const range = pure[r].map(copyK), av = keysIn(range), b2 = bagOf(a); b2.hd = plain(a.inl);
      if (a.kids.some(k => k.key === 'hd') && !b2.size) { const p = range[0].n === 'w:p' ? range[0] : null; if (p) { setTitle(p, a.inl); p.k = null; out.push(p, ...render(a.blocks, style(p, ctx))); return; } }
      const res = fill(range, a, b2, av);
      const pre = a.blocks.slice(), post = [];
      a.kids.forEach(k => {
        if (k.key === 'hd' || used.has(k)) return;
        const nm = plain(k.inl), c = body(k, new Set()), f = c[0] && c[0].k === 'p' && !c[0].ind && !c[0].runin ? c.shift().inl : [];
        noslot.set(nm, (noslot.get(nm) || 0) + 1); (/^[ab]$/.test(k.key) ? pre : post).push({ k: 'p', runin: k.inl, inl: f, ind: 0 }, ...c);
      });
      if (pre.length) tail(res).put(pre, ctx, 1); if (post.length) tail(res).put(post, ctx);
      out.push(...res);
    });
    flushTo(ranges.length);
    return out.concat(after);
  };
  const copyK = n => { const c = copy(n), go = (a, b) => { ['k', 'title', 'g', 'hr', 'front', 'act'].forEach(f => { if (a[f] != null) b[f] = a[f]; }); const x = (a.c || []).filter(q => !/^w:bookmark(Start|End)$/.test(q.n || '')); (b.c || []).forEach((q, i) => go(x[i], q)); }; go(n, c); return c; };

  const fillList = (list, bag, avail, ctx) => {
    let out = [], slot = null;
    const flush = next => { if (slot) { slot.next = next || null; out.push(...fillSlot(slot, bag, avail, ctx)); slot = null; } };
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.n === 'w:sectPr') { flush(false); out.push(b); continue; }
      if (b.n === 'w:p' && b.k === 'hd') {
        flush(b); const rest = list.slice(i), cut = rest.findIndex(x => x.n === 'w:sectPr' || (!x.k && isSign(nodeText(x)) && !rest.slice(rest.indexOf(x)).some(y => y.k === 'hd'))), zone = cut < 0 ? rest : rest.slice(0, cut);
        const r = activities(zone, x => x.k === 'hd', x => x.n === 'w:p' && !!x.k && endsAct(x), (range, act, b2, av2) => { const p = range[0]; setTitle(p, act.inl); p.k = null; const cx = style(p, ctx); void cx; return [p].concat(fillList(range.slice(1), b2, av2, ctx)); }, res => ({ put: (blocks, cx, top) => { if (top) { let j = res.findIndex((x, n) => n && ((x.k && x.k !== 'a') || x.n === 'w:tbl')); if (j < 0) j = res.some(x => x.k === 'a') ? res.length : 1; res.splice(j, 0, ...render(blocks, style(res[0], cx))); return; } let q = res.length; while (q > 1 && res[q - 1].n === 'w:p' && !res[q - 1].raw && isBlank(nodeText(res[q - 1]))) q--; res.splice(q, 0, ...render(blocks, style(res[0], cx))); } }), bag, ctx);
        const e = r.findIndex(x => zone.includes(x) && x.k && endsAct(x)); out.push(...(e < 0 ? r : r.slice(0, e)));
        list = (e < 0 ? [] : r.slice(e)).concat(cut < 0 ? [] : rest.slice(cut)); i = -1; continue;
      }
      if (b.n === 'w:p' && b.k) { flush(b); slot = { p: b, items: [] }; continue; }
      if (b.n === 'w:tbl' && keysIn([b]).size) { flush(b); out.push(fillTable(b, bag, avail, ctx)); continue; }
      if (slot && (b.n === 'w:p' || b.n === 'w:tbl')) { if (isSign(nodeText(b))) { flush(false); out.push(b); } else slot.items.push(b); continue; }
      out.push(b);
    }
    flush(false); return out;
  };
  const bag = bagOf(model.root), all = keysIn(d.body.c), base = { w: d.w, nums: null, fonts: '', sz: '', sp: '', jc: 'both' };
  /* cỡ chữ, font thân bài lấy từ đoạn thường đầu tiên của mẫu */
  const vote = {}; deep(d.body, 'w:p', []).forEach(p => {
    const sid = att(kid(kid(p, 'w:pPr'), 'w:pStyle'), 'w:val'); if (d.heads.has(sid)) return;
    runs(p).forEach(r => { const rp = kid(r, 'w:rPr'), k = JSON.stringify([sid, att(kid(rp, 'w:sz'), 'w:val'), kid(rp, 'w:rFonts') ? xmlStr(kid(rp, 'w:rFonts')) : '']); vote[k] = (vote[k] || 0) + pText({ c: [r] }).length; });
  });
  const top = Object.keys(vote).sort((x, y) => vote[y] - vote[x])[0]; if (top) { const [ps, sz, f] = JSON.parse(top); Object.assign(base, { pst: ps, sz, fonts: f }); }
  let res = fillList(d.body.c, bag, all, base);

  /* 3. phần không có chỗ: để cuối file, không bỏ âm thầm */
  const left = [];
  const rest = (s, up) => s.kids.forEach(k => { if (!used.has(k) && !up) { if (k.key === 'tientrinh' || (k.key === 'muctieu' && !k.blocks.length)) { rest(k, false); return; } left.push(k); } else rest(k, up); });
  rest(model.root, false);
  if (left.length || model.root.blocks.length) {
    const blocks = [{ k: 'h', level: 1, inl: [{ t: 'text', s: 'NỘI DUNG CHƯA CÓ CHỖ TRONG MẪU' }] }].concat(model.root.blocks, ...left.map(k => [{ k: 'h', level: 2, inl: k.inl }].concat(body(k, new Set()), ...k.kids.filter(q => q.key === 'hd').map(q => [{ k: 'h', level: 2, inl: q.inl }].concat(body(q, new Set()))))));
    const at = res.findIndex(x => x.n === 'w:sectPr'); res.splice(at < 0 ? res.length : at, 0, ...render(blocks, base));
    w('Không tìm được chỗ trong mẫu, đã để cuối file: ' + left.map(k => plain(k.inl)).join('; ') + '.');
  }
  const byT = new Map(); for (const [t, h] of empty) byT.set(t, (byT.get(t) || []).concat(h || []));
  const emptyTx = [...byT].map(([t, h]) => t + (h.length > 1 ? ` (${h.length} hoạt động)` : h.length ? ` (${h[0]})` : ''));
  if (emptyTx.length) w('Mục của mẫu còn trống: ' + emptyTx.join('; ') + '.');
  if (replaced.size) w('Đã bỏ hoặc thay chữ có sẵn trong mẫu: ' + [...replaced].slice(0, 4).join('; ') + (replaced.size > 4 ? `; và ${replaced.size - 4} chỗ khác` : '') + '.');
  for (const [k, n] of noslot) w(`Mẫu không có mục "${k}"; đã đặt vào trong hoạt động (${n} hoạt động).`);
  d.body.c = res;
  if (!/xmlns:m=/.test(d.doc.a)) d.doc.a += ' xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"';
  const files = tpl.files.map(f => f.name === 'word/document.xml' ? { name: f.name, data: xmlStr(d.root) } : f), ver = (opts && opts.ver) || meta.vedu;
  if (ver && !files.some(f => f.name === 'docProps/custom.xml')) {
    const ed = (name, a, b) => { const i = files.findIndex(f => f.name === name); files[i] = { name, data: dec(files[i].data).replace(a, b) }; };
    files.push({ name: 'docProps/custom.xml', data: customProps(ver) });
    ed('[Content_Types].xml', '</Types>', '<Override PartName="/docProps/custom.xml" ContentType="application/vnd.openxmlformats-officedocument.custom-properties+xml"/></Types>');
    ed('_rels/.rels', '</Relationships>', '<Relationship Id="rIdVedu" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/custom-properties" Target="docProps/custom.xml"/></Relationships>');
  }
  return { bytes: zip(files), warnings: warn, empty: emptyTx, unplaced: left.map(k => plain(k.inl)) };
}

const api = { readTemplate, refresh, tplOutline, fillTemplate, KEYNAME, FNAME, parse, flow, header, toDocx, toTex, toHtml, check, parseTex, mathXml, zip, unzip, crc32, fold, keyOf, customKey, snip, plain, walkSec, xesc, metaInline };
return api;
})();
(function cli(V) {
  const fs = require('fs'), path = require('path'), a = process.argv.slice(2), pos = [], o = {};
  for (let i = 0; i < a.length; i++) { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a[i]); if (!m) pos.push(a[i]); else if (m[2] !== undefined) o[m[1]] = m[2]; else if (/^(template|out|trinhbay|map)$/.test(m[1])) o[m[1]] = a[++i]; else o[m[1]] = true; }
  const say = s => process.stdout.write(s + '\n'), die = s => { process.stderr.write('LỖI: ' + s + '\n'); process.exit(1); };
  const HELP = `Dùng:
  node convert.cjs bai.md [--out THU_MUC] [--tex] [--trinhbay bang|vanxuoi] [--template mau-truong.docx [--map 12=skip,15=c]]
  node convert.cjs --outline mau-truong.docx     xem dàn ý của mẫu trường
  node convert.cjs --check bai.md                chỉ kiểm tra, không tạo file
  node convert.cjs --text file.docx              đọc chữ trong file Word`;
  const LV = { err: 'LỖI', warn: 'CẦN XEM', info: 'GHI CHÚ' };
  const load = async f => { const t = await V.readTemplate(new Uint8Array(fs.readFileSync(f)), path.basename(f)); if (o.map) { String(o.map).split(',').forEach(x => { const [k, v] = x.split('='); t.over[+k] = v; }); V.refresh(t); } return t; };
  (async () => {
    if (o.text) { const f = typeof o.text === 'string' ? o.text : pos[0]; const files = await V.unzip(new Uint8Array(fs.readFileSync(f))); const x = new TextDecoder().decode(files.find(z => z.name === 'word/document.xml').data); return say(x.replace(/<\/w:p>/g, '\n').replace(/<w:tab\/>/g, '\t').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim()); }
    if (o.outline) { const f = typeof o.outline === 'string' ? o.outline : pos[0]; const t = await load(f); say('Dàn ý (dùng làm khung khi viết):\n'); say(V.tplOutline(t)); say('\nCách ghép (id = mục, sửa bằng --map id=mục hoặc id=skip):'); t.anchors.forEach(x => say(`  ${x.id} = ${x.key}  ${x.title}`)); return; }
    if (!pos.length || o.help) return say(HELP);
    const src = pos[0], md = fs.readFileSync(src, 'utf8'), model = V.parse(md);
    const tpl = o.template ? await load(o.template) : null;
    const msgs = V.check(model, tpl); msgs.forEach(m => say(`${LV[m.lv]}: ${m.msg}`));
    if (o.check) return say(msgs.length ? '' : 'Không thấy vấn đề về cấu trúc.');
    if (msgs.some(m => m.lv === 'err')) die('Chưa tạo file. Sửa các mục LỖI ở trên trước.');
    const dir = o.out || path.dirname(src); fs.mkdirSync(dir, { recursive: true });
    const base = path.join(dir, path.basename(src).replace(/\.(md|markdown|txt)$/i, '')), opt = { ver: VER, trinhbay: /^(bang|vanxuoi)$/.test(o.trinhbay || '') ? o.trinhbay : undefined };
    let bytes; if (tpl) { const r = V.fillTemplate(tpl, model, opt); r.warnings.forEach(w => say('CẦN XEM: ' + w)); bytes = r.bytes; } else bytes = V.toDocx(model, opt);
    fs.writeFileSync(base + '.docx', bytes); say('Đã tạo ' + base + '.docx');
    if (o.tex) { fs.writeFileSync(base + '.tex', V.toTex(model, opt)); say('Đã tạo ' + base + '.tex (biên dịch bằng XeLaTeX)'); }
  })().catch(e => die(e.message));
})(V);
