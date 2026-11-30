// @ts-nocheck — plain browser script for the backreaction companion; its data shapes are checked by the build output, not by tsc.
(() => {
'use strict';
const root = document.documentElement;
const NS = 'http://www.w3.org/2000/svg';
const MINUS = '−';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- language: fixed by the page URL (the site header switches between /projects/… and /tr/projeler/…) ---------- */
const QB = document.querySelector('.qb');
if (!QB) return;
const LANG = (QB.dataset.lang || root.lang || 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en';
const L = (tr, en) => (LANG === 'tr' ? tr : (en === undefined ? tr : en));

/* ---------- small DOM helpers ---------- */
function S(tag, attrs, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const k in (attrs || {})) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
function H(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const k in (attrs || {})) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  for (const c of kids.flat()) if (c != null) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}
/* bilingual HTML fragment (strings may contain markup written in this file) */
function bi(tr, en) {
  const s = H('span', {}); s.innerHTML = L(tr, en);
  return s;
}
/* bilingual SVG text */
function T(attrs, tr, en) {
  return [S('text', attrs, L(tr, en))];
}
const fx = (x, d = 2) => (x < 0 ? MINUS : '') + Math.abs(x).toFixed(d);
function num(x, d = 2, plus = false) {
  const s = (plus && x > 0 ? '+' : '') + fx(x, d);
  return { tr: s.replace('.', ','), en: s };
}
const TN = (attrs, x, d, plus) => { const n = num(x, d, plus); return T(attrs, n.tr, n.en); };
function scale(d0, d1, r0, r1) {
  const f = x => r0 + (x - d0) * (r1 - r0) / (d1 - d0);
  f.inv = y => d0 + (y - r0) * (d1 - d0) / (r1 - r0);
  return f;
}
function responsive(el, draw) {
  let w = 0;
  const run = () => { const nw = Math.round(el.clientWidth); if (nw && nw !== w) { w = nw; draw(w); } };
  if (window.ResizeObserver) new ResizeObserver(run).observe(el); else window.addEventListener('resize', run);
  run();
  return () => { if (w) draw(w); };
}
function tween(from, to, ms, onStep, onDone) {
  if (reduceMotion || ms <= 0) { onStep(to); if (onDone) onDone(); return; }
  const t0 = performance.now();
  const step = t => {
    const u = Math.min(1, (t - t0) / ms);
    const e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    onStep(from + (to - from) * e);
    if (u < 1) requestAnimationFrame(step); else if (onDone) onDone();
  };
  requestAnimationFrame(step);
}

/* localise static numbers written as <span class="dn">12.5</span> */
$$('.dn').forEach(el => {
  const raw = el.textContent.trim();
  let en, tr;
  if (el.hasAttribute('data-int')) {
    const v = Number(raw);
    en = v.toLocaleString('en-US'); tr = v.toLocaleString('tr-TR');
  } else {
    en = raw.replace(/-/g, MINUS); tr = en.replace(/\./g, ',');
  }
  if (el.hasAttribute('data-pct')) { en += '%'; tr = '%' + tr; }
  el.textContent = L(tr, en);
});

/* ---------- tooltip ---------- */
const tip = H('div', { class: 'tip', role: 'status' });
tip.hidden = true;
QB.append(tip);
function placeTip(x, y) {
  const w = tip.offsetWidth, h = tip.offsetHeight;
  let L = x + 12, Tp = y - h - 10;
  if (L + w > window.innerWidth - 8) L = x - w - 12;
  if (L < 8) L = 8;
  if (Tp < 8) Tp = y + 16;
  tip.style.left = L + 'px'; tip.style.top = Tp + 'px';
}
function showTip(content, x, y) { tip.textContent = ''; tip.append(content); tip.hidden = false; placeTip(x, y); }
function hideTip() { tip.hidden = true; }
function bindTip(el, make) {
  el.addEventListener('pointerenter', e => showTip(make(), e.clientX, e.clientY));
  el.addEventListener('pointermove', e => placeTip(e.clientX, e.clientY));
  el.addEventListener('pointerleave', hideTip);
  el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); showTip(make(), r.left + r.width / 2, r.top); });
  el.addEventListener('blur', hideTip);
}

/* ---------- exact fractions ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; };
const Q = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const qadd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const qmul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qval = q => q.n / q.d;
const qstr = q => (q.n < 0 ? MINUS : '') + Math.abs(q.n) + (q.d === 1 ? '' : '/' + q.d);
const hOf = (al, ga) => qmul(qadd(al, qmul(Q(10), ga)), Q(1, 18));       /* Eq. (5) */
const pairStr = p => '(' + qstr(p[0]) + ', ' + qstr(p[1]) + ')';

/* ---------- data: manuscript Tables II and III ---------- */
const GR = [
  { id: '2a', tr: 'Graviton ilmeği', en: 'Graviton loop',
    tw: [Q(-492), Q(1157, 6)], dir: [Q(-576), Q(673, 3)],
    dtr: '<i class="m">x</i> köşesi, <i class="m">y</i> ve <i class="m">z</i> köşelerine birer graviton çizgisi verir. <i class="m">y</i> ile <i class="m">z</i> arasındaki iki çizgi (turuncu) iç ilmektir: tek ilmekli graviton öz-enerjisi. İki hesabın saf <i class="m">L</i>² katsayısında ayrıldığı tek grafik budur.',
    den: 'The vertex <i class="m">x</i> sends one graviton line to each of <i class="m">y</i> and <i class="m">z</i>. The two lines joining <i class="m">y</i> and <i class="m">z</i> (orange) are the inner loop: the one-loop graviton self-energy. This is the only graph on which the two calculations differ in the pure <i class="m">L</i>² coefficient.' },
  { id: '2b', tr: 'Hayalet ilmeği', en: 'Ghost loop',
    tw: [Q(234), Q(-400, 3)], dir: [Q(234), Q(-400, 3)],
    dtr: 'Aynı dış çizgiler; iç çift bu kez yönlü hayalet çizgileridir (kapalı hayalet ilmeğinin eksi işaretiyle). İki hesap aynı sonucu verir; bu yüzden (2b) bir kalibrasyon görevi görür.',
    den: 'The same outer lines; the inner pair now consists of directed ghost lines (with the closed-ghost sign). Both calculations give the same result, so (2b) serves as a calibration.' },
  { id: '2c', tr: 'Dış hayaletler', en: 'Outer ghosts',
    tw: [Q(216), Q(-56)], dir: [Q(216), Q(-56)],
    dtr: 'Hayalet devresi bu kez <i class="m">x</i> köşesinden de geçer; <i class="m">y</i>–<i class="m">z</i> arasında tek graviton çizgisi kalır. Yalnızca doğrudan hesap bu grafiği yeniden hesaplar.',
    den: 'The ghost circuit now also passes through <i class="m">x</i>; a single graviton line joins <i class="m">y</i> and <i class="m">z</i>. Only the direct calculation recomputes this graph.' },
  { id: '2d', tr: 'Dörtlü–üçlü', en: 'Quartic–cubic',
    tw: [Q(-30), Q(4)], dir: [Q(-30), Q(4)],
    dtr: 'Dörtlü <i class="m">x</i> köşesi ile üçlü <i class="m">y</i> köşesini üç çizgi bağlar; integrali alınan tek köşe vardır. TW (4.22)’deki katsayılar ortak baza çevrilmiştir; her iki türev kuralında da aynı kalır.',
    den: 'Three lines join the quartic vertex <i class="m">x</i> to the cubic vertex <i class="m">y</i>; there is one integrated vertex. TW’s coefficients in (4.22) are converted to the common basis; it is unchanged under either numerator rule.' },
  { id: '2e', tr: 'İribaş', en: 'Tadpole',
    tw: [Q(0), Q(0)], dir: [Q(0), Q(0)],
    dtr: '<i class="m">y</i> köşesinde kendi üzerine kapanan bir ilmek (iribaş, <i>tadpole</i>) içerir. TW’ye göre karşı-terimi bu grafiği götürür; doğrudan hesap da saf <i class="m">L</i>² katsayısını sıfır bulur.',
    den: 'Contains a loop that closes on itself at <i class="m">y</i> (a tadpole). According to TW its counterterm cancels the graph; the direct calculation also finds zero pure <i class="m">L</i>² coefficient.' },
  { id: '2f', tr: 'İki iribaş', en: 'Two tadpoles',
    tw: [Q(0), Q(0)], dir: [Q(0), Q(0)],
    dtr: 'İki ilmek de tek bir köşede, <i class="m">x</i>’te kapanır. Saf <i class="m">L</i>² katkısı sıfırdır; kesmeye bağlı terimlere katkı verebilir.',
    den: 'Both loops close at the single vertex <i class="m">x</i>. Its pure <i class="m">L</i>² contribution is zero; it can contribute to cutoff-dependent terms.' },
];
GR.forEach(g => { g.htw = hOf(g.tw[0], g.tw[1]); g.hdir = hOf(g.dir[0], g.dir[1]); g.changed = qstr(g.htw) !== qstr(g.hdir); });
const TWV = 4309 / 54, DIRV = 2501 / 27, REST = -2150 / 27;
const H2B = -1649 / 27, H2C = -172 / 9, H2D = 5 / 9;

/* ---------- Feynman graphs, coordinates from figures/topologies.tex (mm, y up) ---------- */
const P = (x, y) => [x, -y];
function cubic(p0, c1, c2, p3, n = 150) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([
      u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1]]);
  }
  return pts;
}
function seg(a, b, n = 110) {
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  return pts;
}
function wavy(pts, amp = 0.42, wl = 2.6) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1], nw = Math.max(1, Math.round(tot / wl));
  let d = '';
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1];
    const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m;
    const off = amp * Math.sin(2 * Math.PI * nw * L[i] / tot);
    d += (i ? 'L' : 'M') + (pts[i][0] - ty * off).toFixed(2) + ' ' + (pts[i][1] + tx * off).toFixed(2);
  }
  return d;
}
const poly = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('');
function feynman(id, opts = {}) {
  const svg = S('svg', { viewBox: '-13 -13.9 26 24.6', class: 'fey', 'aria-hidden': 'true', focusable: 'false' });
  const add = (kind, pts, cls) => {
    const d = kind === 'g' ? wavy(pts) : poly(pts);
    svg.append(S('path', { class: (kind === 'g' ? 'g' : 'gh') + (cls ? ' ' + cls : ''), d }));
    if (opts.flow) svg.append(S('path', { class: 'flow' + (cls && cls.includes('inner') ? ' flow-inner' : ''), d: kind === 'g' ? wavy(pts) : poly(pts), style: `animation-delay:${(-((pts.length * 7) % 30) / 10).toFixed(1)}s` }));
  };
  const arrow = (pts, t, cls) => {
    const i = Math.round(t * (pts.length - 1)), a = pts[Math.max(0, i - 2)], b = pts[Math.min(pts.length - 1, i + 2)];
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
    svg.append(S('path', { class: 'ar' + (cls ? ' ' + cls : ''), d: 'M0.95 0L-0.75 0.72L-0.75 -0.72Z', transform: `translate(${pts[i][0].toFixed(2)} ${pts[i][1].toFixed(2)}) rotate(${ang.toFixed(1)})` }));
  };
  const vtx = p => svg.append(S('circle', { class: 'v', cx: p[0], cy: p[1], r: .62 }));
  const lab = (x, y, t, anchor) => svg.append(S('text', { x, y, 'text-anchor': anchor || 'start' }, t));
  const ext = (to) => add('g', seg(P(0, 13.2), to, 80));
  if (id === '2a' || id === '2b' || id === '2c') {
    const X = P(0, 5.8), Y = P(-7.6, -1.2), Z = P(7.6, -1.2);
    const inner = opts.inner && id !== '2c' ? 'inner' : '';
    const outer = id === '2c' ? 'gh' : 'g';
    const xy = cubic(X, P(-4.2, 5.8), P(-7.6, 2.6), Y), xz = cubic(X, P(4.2, 5.8), P(7.6, 2.6), Z);
    const chord = seg(Y, Z), arc = cubic(Z, P(7.6, -10.8), P(-7.6, -10.8), Y);
    ext(X);
    add(outer, xy); add(outer, xz);
    add(id === '2b' ? 'gh' : 'g', chord, inner);
    add(id === '2a' ? 'g' : 'gh', arc, inner);
    if (id === '2b') arrow(chord, .5, inner ? 'inner-ar' : '');
    if (id !== '2a') arrow(arc, .5, inner ? 'inner-ar' : '');
    if (id === '2c') arrow(xz, .6);
    [X, Y, Z].forEach(vtx);
    lab(1.1, -6.6, 'x'); lab(-8.8, -0.3, 'y', 'end'); lab(8.8, -0.3, 'z');
  } else if (id === '2d') {
    const X = P(0, 5.8), Y = P(0, -8.4);
    ext(X);
    add('g', cubic(X, P(-10, 5.8), P(-10, -8.4), Y));
    add('g', seg(X, Y));
    add('g', cubic(X, P(10, 5.8), P(10, -8.4), Y));
    [X, Y].forEach(vtx);
    lab(1.1, -6.6, 'x'); lab(1.3, 10.4, 'y');
  } else if (id === '2e') {
    const X = P(0, 6), Y = P(0, -1.25), B = P(0, -9.5);
    ext(X);
    add('g', cubic(X, P(-8.4, 6), P(-8.1, 1.7), Y));
    add('g', cubic(X, P(8.4, 6), P(8.1, 1.7), Y));
    const l1 = cubic(Y, P(-8.1, -4.3), P(-8.4, -9.5), B), l2 = cubic(B, P(8.4, -9.5), P(8.1, -4.3), Y);
    add('g', l1.concat(l2.slice(1)));
    [X, Y].forEach(vtx);
    lab(1.1, -6.8, 'x'); lab(1.5, 0.4, 'y');
  } else {
    const X = P(0, -1.25);
    ext(X);
    for (const s of [-1, 1]) {
      const R = P(9.5 * s, -1.25);
      const l1 = cubic(X, P(3.1 * s, 6.45), P(9.5 * s, 6.45), R), l2 = cubic(R, P(9.5 * s, -8.95), P(3.1 * s, -8.95), X);
      add('g', l1.concat(l2.slice(1)));
    }
    vtx(X);
    lab(0, 5.6, 'x', 'middle');
  }
  return svg;
}

/* ---------- 1. hero: the balance ---------- */
const bal = { v: DIRV, mode: 'new', busy: false };
let redrawBalance = () => {};
function drawBalance(w) {
  const host = $('#balance'); if (!host) return;
  host.textContent = '';
  const compact = w < 560;
  const k = compact ? 0.84 : 1.08;
  const arm = Math.min(w * 0.335, 250);
  const panW = compact ? 96 : 132, bw = panW - 18;
  const drop = 100 * k + 46;
  const px = w / 2, py = 100;
  const kth = 0.9 * Math.PI / 180;
  const htot = bal.v + REST;
  const th = kth * Math.max(-4, Math.min(16, htot));
  const plateMax = py + arm * Math.sin(kth * 15) + drop;
  const baseY = plateMax + 22, Hh = Math.round(baseY + 74);
  const svg = S('svg', { viewBox: `0 0 ${w} ${Hh}`, role: 'img', 'aria-labelledby': 'balance-cap' });
  const isNew = bal.mode === 'new';
  const atRest = !bal.busy;

  /* readout */
  const hTxt = atRest ? (isNew ? { tr: '13', en: '13' } : { tr: '1/6', en: '1/6' }) : num(htot, 2);
  for (const l of ['tr', 'en']) {
    const t = S('text', { x: px, y: 46, 'text-anchor': 'middle', lang: l, style: `font-family:var(--f-serif);font-size:${compact ? 36 : 44}px;font-weight:600` });
    t.append(S('tspan', { 'font-style': 'italic' }, 'h'), ' = ' + hTxt[l]);
    svg.append(t);
  }
  svg.append(...T({ x: px, y: 68, 'text-anchor': 'middle', class: 't-2', style: 'font-size:12.5px' },
    isNew ? 'bu çalışma · TW’de 1/6' : 'Tsamis–Woodard 1997 · bu çalışmada 13',
    isNew ? 'this work · 1/6 in TW' : 'Tsamis–Woodard 1997 · 13 in this work'));

  /* stand */
  svg.append(S('line', { x1: px, y1: py, x2: px, y2: baseY, stroke: 'var(--axis)', 'stroke-width': 3 }));
  svg.append(S('line', { x1: px - 70, y1: baseY, x2: px + 70, y2: baseY, stroke: 'var(--axis)', 'stroke-width': 3, 'stroke-linecap': 'round' }));

  const c = Math.cos(th), s = Math.sin(th);
  const Lp = [px - arm * c, py + arm * s], Rp = [px + arm * c, py - arm * s];
  /* level reference: where the beam sits for TW's 1/6 */
  if (isNew && atRest) {
    const t0 = kth / 6;
    svg.append(S('line', { x1: px - arm * Math.cos(t0), y1: py + arm * Math.sin(t0), x2: px + arm * Math.cos(t0), y2: py - arm * Math.sin(t0), stroke: 'var(--pub)', 'stroke-width': 1.5, opacity: .75 }));
    svg.append(...T({ x: px + arm * 0.5, y: py + (compact ? 16 : 17), 'text-anchor': 'middle', class: 't-2', style: 'font-size:11.5px' }, 'TW’de kiriş', 'beam in TW'));
  }
  /* pans */
  const pan = (E, items) => {
    const C = [E[0], E[1] + drop];
    svg.append(S('line', { x1: E[0], y1: E[1], x2: C[0] - panW / 2, y2: C[1], stroke: 'var(--axis)' }));
    svg.append(S('line', { x1: E[0], y1: E[1], x2: C[0] + panW / 2, y2: C[1], stroke: 'var(--axis)' }));
    svg.append(S('line', { x1: C[0] - panW / 2, y1: C[1], x2: C[0] + panW / 2, y2: C[1], stroke: 'var(--ink)', 'stroke-width': 2.5, 'stroke-linecap': 'round' }));
    let y = C[1] - 2;
    for (const it of items) {
      const hgt = Math.max(2, Math.abs(it.v) * k);
      const top = y - hgt;
      const r = S('rect', { x: C[0] - bw / 2, y: top, width: bw, height: hgt, rx: Math.min(3, hgt / 2), fill: it.fill });
      svg.append(r);
      const n = num(it.v, 2, true);
      const onFill = it.fill !== 'var(--neutral)';
      const cls = (onFill ? 't-on ' : '') + 't-mono';
      if (hgt >= 34) {
        svg.append(S('text', { x: C[0], y: top + hgt / 2 - 3, 'text-anchor': 'middle', class: cls, style: 'font-size:12px;font-family:var(--f-sans);font-weight:600' }, '(' + it.id + ')'));
        svg.append(...T({ x: C[0], y: top + hgt / 2 + 13, 'text-anchor': 'middle', class: cls, style: 'font-size:12px' }, n.tr, n.en));
      } else if (hgt >= 15) {
        svg.append(...T({ x: C[0], y: top + hgt / 2 + 4, 'text-anchor': 'middle', class: cls, style: 'font-size:11px' }, '(' + it.id + ') ' + n.tr, '(' + it.id + ') ' + n.en));
      } else {
        svg.append(...T({ x: C[0], y: top - 5, 'text-anchor': 'middle', class: 't-2 t-mono', style: 'font-size:11px' }, '(' + it.id + ') ' + n.tr, '(' + it.id + ') ' + n.en));
      }
      y = top - 2;
    }
    return C;
  };
  const CL = pan(Lp, [{ id: '2a', v: bal.v, fill: isNew ? 'var(--new)' : 'var(--pub)' }, { id: '2d', v: H2D, fill: 'var(--neutral)' }]);
  const CR = pan(Rp, [{ id: '2b', v: H2B, fill: 'var(--neutral)' }, { id: '2c', v: H2C, fill: 'var(--neutral)' }]);
  const sumL = num(bal.v + H2D, 2, true), sumR = num(H2B + H2C, 2);
  svg.append(...T({ x: CL[0], y: CL[1] + 18, 'text-anchor': 'middle', class: 't-2', style: 'font-size:12px' }, 'yavaşlatan: ' + sumL.tr, 'slowing: ' + sumL.en));
  svg.append(...T({ x: CR[0], y: CR[1] + 18, 'text-anchor': 'middle', class: 't-2', style: 'font-size:12px' }, 'karşı yönde: ' + sumR.tr, 'opposing: ' + sumR.en));
  /* beam, fulcrum, pointer */
  svg.append(S('line', { x1: Lp[0], y1: Lp[1], x2: Rp[0], y2: Rp[1], stroke: 'var(--ink)', 'stroke-width': 3, 'stroke-linecap': 'round' }));
  svg.append(S('line', { x1: px, y1: py, x2: px + 30 * s, y2: py + 30 * c, stroke: 'var(--ink)', 'stroke-width': 1.5 }));
  svg.append(S('circle', { cx: px, cy: py, r: 5, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 2 }));

  /* reading scale */
  const rw = Math.min(w - 48, 560), x0 = px - rw / 2, RY = Hh - 26;
  const RX = scale(0, 15, x0, x0 + rw);
  svg.append(S('line', { x1: x0, y1: RY, x2: x0 + rw, y2: RY, stroke: 'var(--axis)' }));
  for (let v = 0; v <= 15; v++) {
    const major = v % 5 === 0;
    svg.append(S('line', { x1: RX(v), y1: RY, x2: RX(v), y2: RY - (major ? 9 : 5), stroke: 'var(--axis)' }));
    if (major) svg.append(S('text', { x: RX(v), y: RY + 15, 'text-anchor': 'middle', class: 't-mut t-mono', style: 'font-size:11px' }, String(v)));
  }
  svg.append(S('text', { x: x0 + rw + 8, y: RY + 4, class: 't-math', style: 'font-size:13px' }, 'h'));
  const mark = (v, fill, lab, dx, anchor) => {
    const X = RX(v);
    svg.append(S('path', { d: `M${X} ${RY - 10}l-5 -9h10z`, fill }));
    svg.append(S('text', { x: X + dx, y: RY - 24, 'text-anchor': anchor, class: 't-2', style: 'font-size:11.5px' }, lab));
  };
  mark(1 / 6, 'var(--pub)', 'TW 1/6', -4, 'start');
  mark(13, 'var(--new)', '13', 0, 'middle');
  if (!atRest) svg.append(S('line', { x1: RX(Math.max(0, Math.min(15, htot))), y1: RY - 12, x2: RX(Math.max(0, Math.min(15, htot))), y2: RY + 3, stroke: 'var(--ink)', 'stroke-width': 2 }));
  host.append(svg);
}
function setBalance(mode) {
  if (bal.mode === mode && !bal.busy) return;
  bal.mode = mode;
  $$('[data-bal]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bal === mode)));
  const target = mode === 'new' ? DIRV : TWV;
  bal.busy = true;
  tween(bal.v, target, 800, v => { bal.v = v; redrawBalance(); }, () => { bal.v = target; bal.busy = false; redrawBalance(); });
}
if ($('#balance')) {
  redrawBalance = responsive($('#balance'), drawBalance);
  let touched = false;
  $$('[data-bal]').forEach(b => b.addEventListener('click', () => { touched = true; setBalance(b.dataset.bal); }));
  if (!reduceMotion && window.IntersectionObserver) {
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      if (touched) return;
      bal.v = TWV; bal.mode = 'tw'; $$('[data-bal]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bal === 'tw'))); redrawBalance();
      setTimeout(() => { if (!touched) setBalance('new'); }, 900);
    }, { threshold: 0.6 });
    io.observe($('#balance'));
  }
}

/* ---------- 2. two curves ---------- */
function drawCurves(w) {
  const host = $('#curves'); host.textContent = '';
  const compact = w < 520;
  const m = { l: 56, r: compact ? 14 : 104, t: 18, b: 46 };
  const Hh = Math.round(Math.max(250, Math.min(330, w * 0.5)));
  const X = scale(0, 0.1, m.l, w - m.r), Y = scale(0.006, -0.14, m.t, Hh - m.b);
  const svg = S('svg', { viewBox: `0 0 ${w} ${Hh}`, role: 'group', 'aria-labelledby': 'curves-cap' });
  for (const yv of [0, -0.05, -0.10]) {
    svg.append(S('line', { x1: m.l, x2: w - m.r, y1: Y(yv), y2: Y(yv), stroke: yv === 0 ? 'var(--axis)' : 'var(--grid)' }));
    svg.append(...TN({ x: m.l - 8, y: Y(yv) + 4, 'text-anchor': 'end', class: 't-mut t-mono', style: 'font-size:11.5px' }, yv, 2));
  }
  for (const xv of [0, .02, .04, .06, .08, .1]) {
    svg.append(S('line', { x1: X(xv), x2: X(xv), y1: Hh - m.b, y2: Hh - m.b + 5, stroke: 'var(--axis)' }));
    svg.append(...TN({ x: X(xv), y: Hh - m.b + 19, 'text-anchor': 'middle', class: 't-mut t-mono', style: 'font-size:11.5px' }, xv, 2));
  }
  svg.append(S('line', { x1: m.l, x2: w - m.r, y1: Hh - m.b, y2: Hh - m.b, stroke: 'var(--axis)' }));
  const xt = S('text', { x: (m.l + w - m.r) / 2, y: Hh - 6, 'text-anchor': 'middle', class: 't-2', style: 'font-size:12.5px' });
  xt.append(S('tspan', { class: 't-math' }, '√K · Ht'));
  svg.append(xt);
  const yt = S('text', { x: m.l - 44, y: m.t - 4, class: 't-2', style: 'font-size:12.5px' });
  yt.append(S('tspan', { class: 't-math' }, 'H'), S('tspan', { dy: 4, style: 'font-size:10px' }, 'eff'), S('tspan', { dy: -4, class: 't-math' }, '/H'), ' − 1');
  svg.append(yt);
  /* where 13 K (Ht)^2 reaches 0.1 */
  const ts = Math.sqrt(0.1 / 13);
  svg.append(S('line', { x1: X(ts), x2: X(ts), y1: m.t + 6, y2: Hh - m.b, stroke: 'var(--axis)' }));
  svg.append(...T({ x: X(ts) - 6, y: Hh - m.b - 8, 'text-anchor': 'end', class: 't-mut', style: 'font-size:11.5px' }, '13K(Ht)² = 0,1', '13K(Ht)² = 0.1'));
  const path = hh => { let d = ''; for (let i = 0; i <= 100; i++) { const t = i / 1000; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(-hh * t * t).toFixed(1); } return d; };
  svg.append(S('path', { d: path(1 / 6), fill: 'none', stroke: 'var(--pub)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
  svg.append(S('path', { d: path(13), fill: 'none', stroke: 'var(--new)', 'stroke-width': 2, 'stroke-linecap': 'round' }));
  const dot = (x, y, fill) => S('circle', { cx: x, cy: y, r: 4.5, fill, stroke: 'var(--surface)', 'stroke-width': 2 });
  svg.append(dot(X(.1), Y(-1 / 600), 'var(--pub)'), dot(X(.1), Y(-.13), 'var(--new)'));
  if (compact) {
    svg.append(S('text', { x: X(.1) - 8, y: Y(-1 / 600) + 17, 'text-anchor': 'end', style: 'font-size:12px' }, 'h = 1/6 (TW)'));
    svg.append(S('text', { x: X(.1) - 14, y: Y(-.13) + 4, 'text-anchor': 'end', style: 'font-size:12px' }, 'h = 13'));
  } else {
    svg.append(S('text', { x: X(.1) + 10, y: Y(-1 / 600) + 4, style: 'font-size:12.5px' }, 'h = 1/6 (TW)'));
    svg.append(...T({ x: X(.1) + 10, y: Y(-.13) + 4, style: 'font-size:12.5px' }, 'h = 13 (bu çalışma)', 'h = 13 (this work)'));
  }
  /* hover / keyboard crosshair */
  const cross = S('g', { visibility: 'hidden' });
  const vl = S('line', { y1: m.t, y2: Hh - m.b, stroke: 'var(--ink-2)' });
  const d1 = dot(0, 0, 'var(--pub)'), d2 = dot(0, 0, 'var(--new)');
  cross.append(vl, d1, d2); svg.append(cross);
  const over = S('rect', { x: m.l, y: m.t, width: w - m.l - m.r, height: Hh - m.t - m.b, fill: 'transparent', tabindex: 0, class: 'hit', role: 'slider', 'aria-label': L('İmleç: √K·Ht', 'Cursor: √K·Ht'), 'aria-valuemin': 0, 'aria-valuemax': 0.1, 'aria-valuenow': 0.06 });
  let tcur = 0.06;
  const move = (t, cx, cy) => {
    tcur = Math.max(0, Math.min(.1, t));
    over.setAttribute('aria-valuenow', tcur.toFixed(3));
    const x = X(tcur);
    vl.setAttribute('x1', x); vl.setAttribute('x2', x);
    d1.setAttribute('cx', x); d1.setAttribute('cy', Y(-tcur * tcur / 6));
    d2.setAttribute('cx', x); d2.setAttribute('cy', Y(-13 * tcur * tcur));
    cross.setAttribute('visibility', 'visible');
    const a = num(tcur, 3), b = num(-tcur * tcur / 6 * 100, 3), c2 = num(-13 * tcur * tcur * 100, 2);
    showTip(bi(
      `<b>√K·Ht = ${a.tr}</b><br>TW (h = 1/6): %${b.tr}<br>bu çalışma (h = 13): %${c2.tr}<br>oran: 78`,
      `<b>√K·Ht = ${a.en}</b><br>TW (h = 1/6): ${b.en}%<br>this work (h = 13): ${c2.en}%<br>ratio: 78`), cx, cy);
  };
  const fromEvent = e => { const r = svg.getBoundingClientRect(); move(X.inv((e.clientX - r.left) * w / r.width), e.clientX, e.clientY); };
  over.addEventListener('pointermove', fromEvent);
  over.addEventListener('pointerdown', fromEvent);
  over.addEventListener('pointerleave', () => { cross.setAttribute('visibility', 'hidden'); hideTip(); });
  over.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const r = svg.getBoundingClientRect(), t = tcur + (e.key === 'ArrowRight' ? .005 : -.005);
    move(t, r.left + X(Math.max(0, Math.min(.1, t))) * r.width / w, r.top + 40);
  });
  over.addEventListener('blur', () => { cross.setAttribute('visibility', 'hidden'); hideTip(); });
  svg.append(over);
  host.append(svg);
}
if ($('#curves')) responsive($('#curves'), drawCurves);

/* ---------- 3. gallery, detail, ledger ---------- */
let selected = '2a';
function renderDetail() {
  const g = GR.find(x => x.id === selected), host = $('#detail');
  if (!host) return;
  host.textContent = '';
  const big = H('div', { class: 'big' }, feynman(g.id, { inner: true, flow: true }));
  const right = H('div', {});
  const head = H('h3', {});
  head.append(bi(`(${g.id}) ${g.tr}`, `(${g.id}) ${g.en}`));
  const desc = H('p', { class: 'qb-note', style: 'margin-top:6px;font-size:14px' }); desc.append(bi(g.dtr, g.den));
  const kv = H('dl', { class: 'kv', style: 'margin:12px 0 0' });
  const row = (sw, ltr, len, val) => {
    const dt = H('dt', {}); if (sw) dt.append(H('span', { class: 'sw ' + sw })); dt.append(bi(ltr, len));
    kv.append(dt, H('dd', {}, val));
  };
  row('qb-pub', '(α, γ) · TW', '(α, γ) · TW', pairStr(g.tw));
  row('new', '(α, γ) · doğrudan', '(α, γ) · direct', pairStr(g.dir));
  const hv = H('span', {});
  const a = num(qval(g.htw), 2), b = num(qval(g.hdir), 2);
  hv.append(bi(
    g.changed ? `${qstr(g.htw)} ≈ ${a.tr} &nbsp;→&nbsp; ${qstr(g.hdir)} ≈ ${b.tr}` : (g.hdir.n === 0 ? '0' : `${qstr(g.hdir)} ≈ ${b.tr}`),
    g.changed ? `${qstr(g.htw)} ≈ ${a.en} &nbsp;→&nbsp; ${qstr(g.hdir)} ≈ ${b.en}` : (g.hdir.n === 0 ? '0' : `${qstr(g.hdir)} ≈ ${b.en}`)));
  const dt = H('dt', {}); dt.append(H('span', {}, H('i', { class: 'm' }, 'h'), H('sub', {}, 'i')));
  kv.append(dt, H('dd', {}, hv));
  const tag = H('span', { class: 'tag ' + (g.changed ? 'diff' : 'same'), style: 'margin-top:12px' });
  tag.append(bi(g.changed ? 'iki hesap burada ayrılıyor: Δh = 77/6' : 'iki hesapta aynı', g.changed ? 'the two calculations differ here: Δh = 77/6' : 'same in both calculations'));
  const eq = H('div', { class: 'eqline', tabindex: 0 });
  const d = g.dir, hq = g.hdir, hn = num(qval(hq), 2);
  const tail = hq.n === 0 ? '0' : (hq.d === 1 ? qstr(hq) : `${qstr(hq)} ≈ <span lang="tr">${hn.tr}</span><span lang="en">${hn.en}</span>`);
  eq.innerHTML = `<i>h</i><sub>${g.id}</sub> = (<i>α</i> + 10<i>γ</i>)/18 = <span class="n">(${qstr(d[0])} + 10·(${qstr(d[1])}))/18</span> = <span class="n">${tail}</span>`;
  right.append(head, desc, kv, tag, eq);
  host.append(big, right);
  $$('#gallery button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === selected)));
  $$('#ledger tbody tr').forEach(r => r.classList.toggle('hot', r.dataset.g === selected));
}
function renderGallery() {
  const host = $('#gallery'); if (!host) return;
  GR.forEach(g => {
    const b = H('button', { type: 'button', 'data-g': g.id, class: g.changed ? 'changed' : '', 'aria-pressed': 'false' }, feynman(g.id));
    const lab = H('span', {}); lab.append(bi(`(${g.id})`, `(${g.id})`));
    b.append(lab);
    b.setAttribute('aria-label', `(${g.id}) ${L(g.tr, g.en)}`);
    b.addEventListener('click', () => { selected = g.id; renderDetail(); });
    host.append(b);
  });
  const tb = $('#ledger tbody');
  if (tb) {
    GR.slice(0, 4).forEach(g => {
      const tr = H('tr', { 'data-g': g.id });
      const hn = num(qval(g.hdir), 2), ht = num(qval(g.htw), 2);
      const c1 = H('td', {}, `(${g.id})`);
      const c2 = H('td', { class: g.changed ? 'was' : '' }, pairStr(g.tw));
      const c3 = H('td', { class: g.changed ? 'chg' : '' }, pairStr(g.dir));
      const c4 = H('td', { class: g.changed ? 'was' : '' }); c4.append(bi(`${qstr(g.htw)} ≈ ${ht.tr}`, `${qstr(g.htw)} ≈ ${ht.en}`));
      const c5 = H('td', { class: g.changed ? 'chg' : '' }); c5.append(bi(`${qstr(g.hdir)} ≈ ${hn.tr}`, `${qstr(g.hdir)} ≈ ${hn.en}`));
      tr.append(c1, c2, c3, c4, c5);
      tr.addEventListener('click', () => { selected = g.id; renderDetail(); });
      tb.append(tr);
    });
    const z = H('tr', { 'data-g': '2e' });
    z.append(H('td', {}, '(2e,f)'), H('td', {}, '(0, 0)'), H('td', {}, '(0, 0)'), H('td', {}, '0'), H('td', {}, '0'));
    tb.append(z);
    const sum = H('tr', { class: 'sum' });
    const s1 = H('td', {}); s1.append(bi('Toplam', 'Sum'));
    const s4 = H('td', {}); s4.append(bi('1/6 ≈ 0,17', '1/6 ≈ 0.17'));
    sum.append(s1, H('td', {}, '(' + MINUS + '72, 15/2)'), H('td', {}, '(' + MINUS + '156, 39)'), s4, H('td', {}, '13'));
    tb.append(sum);
  }
  renderDetail();
}
renderGallery();

/* ---------- 4. waterfall ---------- */
const fall = { v: DIRV };
let redrawFall = () => {};
function drawFall(w) {
  const host = $('#fall'); host.textContent = '';
  const m = { l: 44, r: 12, t: 20, b: 34 };
  const Hh = Math.round(Math.max(280, Math.min(360, w * 0.56)));
  const Y = scale(-10, 104, Hh - m.b, m.t);
  const cats = ['(2a)', '(2b)', '(2c)', '(2d)', '(2e,f)'];
  const vals = [fall.v, H2B, H2C, H2D, 0];
  const n = 6, band = (w - m.l - m.r) / n, bwid = Math.min(24, band * 0.5);
  const cx = i => m.l + band * (i + .5);
  const svg = S('svg', { viewBox: `0 0 ${w} ${Hh}`, role: 'group', 'aria-labelledby': 'fall-cap' });
  for (const yv of [0, 20, 40, 60, 80, 100]) {
    svg.append(S('line', { x1: m.l, x2: w - m.r, y1: Y(yv), y2: Y(yv), stroke: yv === 0 ? 'var(--axis)' : 'var(--grid)' }));
    svg.append(S('text', { x: m.l - 8, y: Y(yv) + 4, 'text-anchor': 'end', class: 't-mut t-mono', style: 'font-size:11.5px' }, String(yv)));
  }
  let cum = 0;
  const isTW = Math.abs(fall.v - TWV) < 0.006, isNew = Math.abs(fall.v - DIRV) < 0.006;
  vals.forEach((v, i) => {
    const a = cum, b = cum + v; cum = b;
    const y0 = Y(Math.max(a, b)), y1 = Y(Math.min(a, b));
    const fill = i === 0 ? (isTW ? 'var(--pub)' : 'var(--new)') : 'var(--neutral)';
    const r = S('rect', { x: cx(i) - bwid / 2, y: y0, width: bwid, height: Math.max(2, y1 - y0), rx: 2, fill, tabindex: 0, class: 'hit' });
    const nv = v === 0 ? { tr: '0', en: '0' } : num(v, 2, true), nc = num(b, 2);
    bindTip(r, () => bi(`<b>${cats[i]}</b> katkısı: ${nv.tr}<br>ara toplam: ${nc.tr}`, `<b>${cats[i]}</b> contributes ${nv.en}<br>running total: ${nc.en}`));
    svg.append(r);
    svg.append(...T({ x: cx(i), y: v >= 0 ? y0 - 7 : y1 + 16, 'text-anchor': 'middle', class: 't-mono', style: 'font-size:12px' }, nv.tr, nv.en));
    svg.append(S('line', { x1: cx(i) + bwid / 2 + 2, x2: cx(i + 1) - bwid / 2 - 2, y1: Y(b), y2: Y(b), stroke: 'var(--axis)' }));
    svg.append(S('text', { x: cx(i), y: Hh - m.b + 20, 'text-anchor': 'middle', class: 't-2', style: 'font-size:12.5px' }, cats[i]));
  });
  /* TW reference on (2a) */
  if (!isTW) {
    const roomy = band > 86;
    svg.append(S('line', { x1: cx(0) - bwid / 2 - 9, x2: cx(0) + bwid / 2 + 9, y1: Y(TWV), y2: Y(TWV), stroke: 'var(--pub)', 'stroke-width': 2 }));
    const tn = num(TWV, 2);
    if (roomy) svg.append(...T({ x: cx(0) + bwid / 2 + 13, y: Y(TWV) + (fall.v > TWV ? 15 : -6), class: 't-2', style: 'font-size:11.5px' }, 'TW ' + tn.tr, 'TW ' + tn.en));
  }
  /* total */
  const tot = cum, ty0 = Y(Math.max(0, tot)), ty1 = Y(Math.min(0, tot));
  const tr = S('rect', { x: cx(5) - bwid / 2, y: ty0, width: bwid, height: Math.max(2, ty1 - ty0), rx: 2, fill: 'var(--ink)', tabindex: 0, class: 'hit' });
  const tn = isTW ? { tr: '1/6', en: '1/6' } : (isNew ? { tr: '13', en: '13' } : num(tot, 2));
  bindTip(tr, () => bi(`<b>Toplam h</b> = ${tn.tr}`, `<b>Total h</b> = ${tn.en}`));
  svg.append(tr);
  svg.append(...T({ x: cx(5), y: (tot >= 0 ? ty0 - 8 : ty1 + 18), 'text-anchor': 'middle', style: 'font-size:15px;font-weight:600' }, 'h = ' + tn.tr, 'h = ' + tn.en));
  svg.append(...T({ x: cx(5), y: Hh - m.b + 20, 'text-anchor': 'middle', class: 't-2', style: 'font-size:12.5px' }, 'Toplam', 'Total'));
  if (!isTW) {
    svg.append(S('line', { x1: cx(5) - bwid / 2 - 9, x2: cx(5) + bwid / 2 + 9, y1: Y(1 / 6), y2: Y(1 / 6), stroke: 'var(--pub)', 'stroke-width': 2 }));
    svg.append(S('text', { x: cx(5) - bwid / 2 - 13, y: Y(1 / 6) + 15, 'text-anchor': 'end', class: 't-2', style: 'font-size:11.5px' }, 'TW 1/6'));
  }
  host.append(svg);
  /* readout */
  const out = $('#fall-out');
  if (out) {
    out.textContent = '';
    const a = num(fall.v, 2), t = num(tot, 2), ratio = num(tot * 6, 1);
    let trS, enS;
    if (isTW) { trS = `<i class="m">h</i><sub>2a</sub> = 4309/54 ≈ ${a.tr} → <i class="m">h</i> = 1/6 <small>· TW’nin yayımlanan değeri</small>`; enS = `<i class="m">h</i><sub>2a</sub> = 4309/54 ≈ ${a.en} → <i class="m">h</i> = 1/6 <small>· TW’s published value</small>`; }
    else if (isNew) { trS = `<i class="m">h</i><sub>2a</sub> = 2501/27 ≈ ${a.tr} → <i class="m">h</i> = 13 <small>· 1/6’nın 78 katı</small>`; enS = `<i class="m">h</i><sub>2a</sub> = 2501/27 ≈ ${a.en} → <i class="m">h</i> = 13 <small>· 78 times 1/6</small>`; }
    else {
      const sgnTr = tot < 0 ? ' · işaret değişti' : '', sgnEn = tot < 0 ? ' · the sign has flipped' : '';
      trS = `<i class="m">h</i><sub>2a</sub> = ${a.tr} → <i class="m">h</i> = ${t.tr} <small>· varsayımsal değer; 1/6’nın ${ratio.tr} katı${sgnTr}</small>`;
      enS = `<i class="m">h</i><sub>2a</sub> = ${a.en} → <i class="m">h</i> = ${t.en} <small>· hypothetical value; ${ratio.en} times 1/6${sgnEn}</small>`;
    }
    out.append(bi(trS, enS));
  }
}
if ($('#fall')) {
  redrawFall = responsive($('#fall'), drawFall);
  const sl = $('#fall-slider');
  const sync = () => $$('[data-fall]').forEach(b => b.setAttribute('aria-pressed', String(Math.abs(Number(b.dataset.fall === 'tw' ? TWV : DIRV) - fall.v) < 0.006)));
  if (sl) sl.addEventListener('input', () => { fall.v = Number(sl.value); sync(); redrawFall(); });
  $$('[data-fall]').forEach(b => b.addEventListener('click', () => {
    const target = b.dataset.fall === 'tw' ? TWV : DIRV;
    tween(fall.v, target, 600, v => { fall.v = v; if (sl) sl.value = v.toFixed(2); redrawFall(); }, () => { fall.v = target; sync(); redrawFall(); });
  }));
  sync();
}

/* ---------- 5. the (h, lambda) plane: totals over all graphs ---------- */
const plane = { h: 7, lam: 0, lock: true };
function drawPlane(w) {
  const host = $('#plane'); host.textContent = '';
  const compact = w < 520;
  const m = { l: 46, r: 16, t: 28, b: 44 };
  const Hh = Math.round(Math.max(300, Math.min(400, w * 0.5)));
  const H0 = -1.6, H1 = 15.6, L0 = compact ? -8 : -3.5, L1 = 17;
  const X = scale(H0, H1, m.l, w - m.r), Y = scale(L0, L1, Hh - m.b, m.t);
  const svg = S('svg', { viewBox: `0 0 ${w} ${Hh}`, role: 'group', 'aria-labelledby': 'plane-cap' });
  svg.append(S('defs', {},
    S('marker', { id: 'arr-ink', viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' }, S('path', { d: 'M0 1L10 5L0 9z', fill: 'var(--ink)' })),
    S('marker', { id: 'arr-new', viewBox: '0 0 10 10', refX: 8.5, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, S('path', { d: 'M0 1L10 5L0 9z', fill: 'var(--new)' }))));
  for (const v of [0, 5, 10, 15]) {
    svg.append(S('line', { x1: X(v), x2: X(v), y1: m.t, y2: Hh - m.b, stroke: 'var(--grid)' }));
    svg.append(S('text', { x: X(v), y: Hh - m.b + 18, 'text-anchor': 'middle', class: 't-mut t-mono', style: 'font-size:11.5px' }, String(v)));
    if (v) svg.append(S('line', { x1: m.l, x2: w - m.r, y1: Y(v), y2: Y(v), stroke: 'var(--grid)' }));
    svg.append(S('text', { x: m.l - 8, y: Y(v) + 4, 'text-anchor': 'end', class: 't-mut t-mono', style: 'font-size:11.5px' }, String(v)));
  }
  const ax = S('text', { x: w - m.r, y: Hh - 8, 'text-anchor': 'end', class: 't-2', style: 'font-size:12.5px' });
  ax.append(S('tspan', { class: 't-math' }, 'h')); svg.append(ax);
  const ay = S('text', { x: 8, y: 16, class: 't-2', style: 'font-size:12.5px' });
  ay.append(S('tspan', { class: 't-math' }, 'λ')); svg.append(ay);
  /* the conservation line */
  svg.append(S('line', { x1: m.l, x2: w - m.r, y1: Y(0), y2: Y(0), stroke: 'var(--ink)', 'stroke-width': 1.5 }));
  for (const [l, t] of [['tr', ' = 0: korunum tanısı sıfır'], ['en', ' = 0: the conservation diagnostic vanishes']]) {
    const c0 = S('text', { x: w - m.r - 4, y: Y(0) + (compact ? 62 : 18), 'text-anchor': 'end', class: 't-2', style: 'font-size:12px', lang: l });
    c0.append(S('tspan', { class: 't-math', style: 'font-size:13px' }, 'λ'), t); svg.append(c0);
  }
  const TWp = [1 / 6, 14], Cp = [1 / 6, 0], DIRp = [13, 0];
  /* the two legs of the (2a) difference */
  svg.append(S('line', { x1: X(TWp[0]), y1: Y(TWp[1]) + 9, x2: X(Cp[0]), y2: Y(Cp[1]) - 9, stroke: 'var(--ink)', 'stroke-width': 2, 'marker-end': 'url(#arr-ink)' }));
  svg.append(S('line', { x1: X(Cp[0]) + 9, y1: Y(0), x2: X(DIRp[0]) - 10, y2: Y(0), stroke: 'var(--new)', 'stroke-width': 4, 'marker-end': 'url(#arr-new)' }));
  const badge = (x, y, t) => { svg.append(S('circle', { cx: x, cy: y, r: 9, fill: 'var(--surface)', stroke: 'var(--ink-2)' })); svg.append(S('text', { x, y: y + 4, 'text-anchor': 'middle', style: 'font-size:11.5px;font-weight:600' }, t)); };
  const mid1 = Y(7), bx = X(1 / 6) + 20;
  badge(bx, mid1, '1');
  svg.append(S('text', { x: bx + 15, y: mid1 - 2, class: 't-mono', style: 'font-size:11.5px' }, '(70, ' + MINUS + '7)'));
  svg.append(...T({ x: bx + 15, y: mid1 + 14, class: 't-2', style: 'font-size:11.5px' }, 'Δλ = ' + MINUS + '14 · tanı bunu görür', 'Δλ = ' + MINUS + '14 · the diagnostic sees this'));
  const b2x = compact ? X(1.4) : X(6.6) - 96, b2y = compact ? Y(0) + 27 : Y(0) - 24;
  badge(b2x, b2y, '2');
  svg.append(S('text', { x: b2x + 15, y: b2y - 2, class: 't-mono', style: 'font-size:11.5px' }, '(' + MINUS + '154, 77/2)'));
  svg.append(...T({ x: b2x + 15, y: b2y + 14, class: 't-2', style: 'font-size:11.5px' }, 'Δh = +77/6 · tanı bunu görmez', 'Δh = +77/6 · the diagnostic is blind to this'));
  const pt = (p, fill, hollow) => svg.append(S('circle', { cx: X(p[0]), cy: Y(p[1]), r: 6, fill: hollow ? 'var(--surface)' : fill, stroke: hollow ? 'var(--ink)' : 'var(--surface)', 'stroke-width': 2 }));
  pt(Cp, null, true); pt(TWp, 'var(--pub)'); pt(DIRp, 'var(--new)');
  svg.append(S('text', { x: X(TWp[0]) + 12, y: Y(TWp[1]) - 4, style: 'font-size:12px;font-weight:600' }, 'TW'));
  svg.append(S('text', { x: X(TWp[0]) + 12, y: Y(TWp[1]) + 11, class: 't-2 t-mono', style: 'font-size:11px' }, '(1/6, 14)'));
  svg.append(...T({ x: X(DIRp[0]), y: Y(0) - 26, 'text-anchor': 'middle', style: 'font-size:12px;font-weight:600' }, 'doğrudan', 'direct'));
  svg.append(S('text', { x: X(DIRp[0]), y: Y(0) - 12, 'text-anchor': 'middle', class: 't-2 t-mono', style: 'font-size:11px' }, '(13, 0)'));
  /* probe */
  const probe = S('circle', { r: 9, fill: 'var(--surface)', stroke: 'var(--ink)', 'stroke-width': 2.5, class: 'drag', tabindex: 0, role: 'slider', 'aria-label': L('Halka: toplam h', 'Ring: total h'), 'aria-valuemin': -1, 'aria-valuemax': 15, 'aria-valuenow': 7 });
  const halo = S('circle', { r: 22, fill: 'transparent', class: 'drag' });
  svg.append(halo, probe);
  const upd = () => {
    plane.h = Math.max(H0 + .4, Math.min(H1 - .4, plane.h));
    plane.lam = plane.lock ? 0 : Math.max(L0 + .6, Math.min(L1 - .6, plane.lam));
    for (const c of [probe, halo]) { c.setAttribute('cx', X(plane.h)); c.setAttribute('cy', Y(plane.lam)); }
    probe.setAttribute('aria-valuenow', plane.h.toFixed(2)); probe.setAttribute('aria-valuetext', `h = ${plane.h.toFixed(2)}, λ = ${plane.lam.toFixed(2)}`);
    const out = $('#plane-out');
    if (out) {
      const al = num(-12 * plane.h - 5 * plane.lam, 1), ga = num(3 * plane.h + plane.lam / 2, 1), hh = num(plane.h, 2), ll = num(plane.lam + 0, 2);
      out.textContent = '';
      out.append(bi(
        `<i class="m">h</i> = ${hh.tr} · <i class="m">λ</i> = ${ll.tr} <small>· grafiklerin toplamı (<i class="m">α</i>, <i class="m">γ</i>) = (${al.tr}, ${ga.tr})</small>`,
        `<i class="m">h</i> = ${hh.en} · <i class="m">λ</i> = ${ll.en} <small>· sum over graphs (<i class="m">α</i>, <i class="m">γ</i>) = (${al.en}, ${ga.en})</small>`));
    }
  };
  const drag = e => { const r = svg.getBoundingClientRect(); plane.h = X.inv((e.clientX - r.left) * w / r.width); plane.lam = Y.inv((e.clientY - r.top) * Hh / r.height); upd(); };
  for (const c of [probe, halo]) {
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); c.dataset.on = '1'; e.preventDefault(); });
    c.addEventListener('pointermove', e => { if (c.dataset.on) drag(e); });
    const end = () => { delete c.dataset.on; };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  }
  probe.addEventListener('keydown', e => {
    const st = e.shiftKey ? 1 : 0.25;
    if (e.key === 'ArrowLeft') plane.h -= st; else if (e.key === 'ArrowRight') plane.h += st;
    else if (e.key === 'ArrowUp' && !plane.lock) plane.lam += st; else if (e.key === 'ArrowDown' && !plane.lock) plane.lam -= st;
    else return;
    e.preventDefault(); upd();
  });
  host.append(svg);
  upd();
}
if ($('#plane')) {
  const re = responsive($('#plane'), drawPlane);
  const lk = $('#plane-lock');
  if (lk) lk.addEventListener('change', () => { plane.lock = lk.checked; re(); });
}

/* ---------- 6. the epsilon toy ---------- */
const toy = { eps: 0.3 };
function drawToy(w) {
  const host = $('#toy'); host.textContent = '';
  const m = { l: 40, r: 12, t: 14, b: 34 };
  const Hh = Math.round(Math.max(220, Math.min(290, w * 0.6)));
  const X = scale(-3, 3, m.l, w - m.r), Y = scale(0, 6, Hh - m.b, m.t);
  const svg = S('svg', { viewBox: `0 0 ${w} ${Hh}`, role: 'img', 'aria-labelledby': 'toy-cap' });
  svg.append(S('defs', {}, S('clipPath', { id: 'toy-clip' }, S('rect', { x: m.l, y: m.t - 6, width: w - m.l - m.r, height: Hh - m.t - m.b + 6 }))));
  for (const yv of [0, 2, 4, 6]) {
    svg.append(S('line', { x1: m.l, x2: w - m.r, y1: Y(yv), y2: Y(yv), stroke: yv === 0 ? 'var(--axis)' : 'var(--grid)' }));
    svg.append(S('text', { x: m.l - 8, y: Y(yv) + 4, 'text-anchor': 'end', class: 't-mut t-mono', style: 'font-size:11.5px' }, String(yv)));
  }
  for (const xv of [-3, -2, -1, 0, 1, 2, 3]) svg.append(S('text', { x: X(xv), y: Hh - m.b + 18, 'text-anchor': 'middle', class: 't-mut t-mono', style: 'font-size:11.5px' }, (xv < 0 ? MINUS : '') + Math.abs(xv)));
  const xl = S('text', { x: w - m.r, y: Hh - 4, 'text-anchor': 'end', class: 't-math', style: 'font-size:13px' }, 'x'); svg.append(xl);
  const e = toy.eps, f = x => e / (x * x + e * e);
  let d = '', N = 420;
  for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N, x = 3 * Math.sign(u) * Math.pow(Math.abs(u), 2.4); d += (i ? 'L' : 'M') + X(x).toFixed(2) + ' ' + Y(Math.min(f(x), 9)).toFixed(2); }
  const g = S('g', { 'clip-path': 'url(#toy-clip)' });
  g.append(S('path', { d: d + `L${X(3)} ${Y(0)}L${X(-3)} ${Y(0)}Z`, fill: 'var(--new)', opacity: .12 }));
  g.append(S('path', { d, fill: 'none', stroke: 'var(--new)', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  svg.append(g);
  svg.append(S('line', { x1: X(1), x2: X(1), y1: Y(0), y2: Y(f(1)), stroke: 'var(--ink-2)' }));
  svg.append(S('circle', { cx: X(1), cy: Y(f(1)), r: 4.5, fill: 'var(--ink)', stroke: 'var(--surface)', 'stroke-width': 2 }));
  if (1 / e > 6) svg.append(...T({ x: X(0) + 10, y: m.t + 8, class: 't-2', style: 'font-size:11.5px' }, 'tepe ' + num(1 / e, 1).tr + ' (çerçeve dışı)', 'peak ' + num(1 / e, 1).en + ' (off scale)'));
  host.append(svg);
  const out = $('#toy-out');
  if (out) {
    const ev = num(e, 2), fv = num(f(1), 4), ar = num(2 * Math.atan(3 / e), 3);
    out.textContent = '';
    out.append(bi(
      `<i class="m">ε</i> = ${ev.tr} &nbsp;·&nbsp; <i class="m">x</i> = 1 noktasındaki değer: ${fv.tr} &nbsp;·&nbsp; tüm eksendeki alan: π ≈ 3,142 <small>(çizilen aralıkta ${ar.tr})</small>`,
      `<i class="m">ε</i> = ${ev.en} &nbsp;·&nbsp; value at <i class="m">x</i> = 1: ${fv.en} &nbsp;·&nbsp; area over the whole axis: π ≈ 3.142 <small>(${ar.en} in the plotted window)</small>`));
  }
}
if ($('#toy')) {
  const re = responsive($('#toy'), drawToy);
  const sl = $('#toy-slider');
  if (sl) sl.addEventListener('input', () => { toy.eps = Math.pow(10, Number(sl.value)); re(); });
}

/* ---------- 7. light cone and the null meter ---------- */
function drawCone(w) {
  const host = $('#cone'); host.textContent = '';
  const m = { l: 46, r: 16, t: 16, b: 40 };
  const R1 = 4.2, E1 = 1.15;
  const unit = (w - m.l - m.r) / R1;
  const Hh = Math.round(2 * E1 * unit + m.t + m.b);
  const X = scale(0, R1, m.l, w - m.r), Y = scale(-E1, E1, Hh - m.b, m.t);
  const svg = S('svg', { viewBox: `0 0 ${w} ${Hh}`, role: 'img', 'aria-labelledby': 'cone-cap' });
  /* timelike wedges */
  svg.append(S('path', { d: `M${X(0)} ${Y(0)}L${X(E1)} ${Y(E1)}L${X(0)} ${Y(E1)}Z`, fill: 'var(--ink-wash)' }));
  svg.append(S('path', { d: `M${X(0)} ${Y(0)}L${X(E1)} ${Y(-E1)}L${X(0)} ${Y(-E1)}Z`, fill: 'var(--ink-wash)' }));
  svg.append(S('line', { x1: X(0), x2: X(R1), y1: Y(0), y2: Y(0), stroke: 'var(--grid)' }));
  svg.append(S('line', { x1: X(0), x2: X(0), y1: Y(-E1), y2: Y(E1), stroke: 'var(--axis)' }));
  svg.append(S('line', { x1: X(0), x2: X(R1), y1: Y(-E1), y2: Y(-E1), stroke: 'var(--axis)' }));
  svg.append(S('line', { x1: X(0), y1: Y(0), x2: X(E1), y2: Y(E1), stroke: 'var(--ink)', 'stroke-width': 1.5 }));
  svg.append(S('line', { x1: X(0), y1: Y(0), x2: X(E1), y2: Y(-E1), stroke: 'var(--ink)', 'stroke-width': 1.5 }));
  for (const r of [1, 2, 3, 4]) {
    svg.append(S('line', { x1: X(r), x2: X(r), y1: Y(-E1), y2: Y(-E1) + 5, stroke: 'var(--axis)' }));
    svg.append(S('text', { x: X(r), y: Y(-E1) + 19, 'text-anchor': 'middle', class: 't-mut t-mono', style: 'font-size:11.5px' }, String(r)));
  }
  for (const e of [-1, 0, 1]) svg.append(S('text', { x: X(0) - 8, y: Y(e) + 4, 'text-anchor': 'end', class: 't-mut t-mono', style: 'font-size:11.5px' }, (e < 0 ? MINUS : '') + Math.abs(e)));
  const xa = S('text', { x: (m.l + w - m.r) / 2, y: Hh - 6, 'text-anchor': 'middle', class: 't-2', style: 'font-size:12.5px' });
  xa.append(S('tspan', { class: 't-math' }, 'r = |Δx|'), '  (1/H)'); svg.append(xa);
  const ya = S('text', { x: 4, y: m.t + 2, class: 't-2', style: 'font-size:12.5px' });
  ya.append(S('tspan', { class: 't-math' }, 'Δη')); svg.append(ya);
  const small = w < 520;
  svg.append(...T({ x: X(0) + 8, y: Y(E1) + 16, class: 't-mut', style: 'font-size:11.5px' }, small ? 'gelecek' : 'zaman-benzeri gelecek', small ? 'future' : 'timelike future'));
  svg.append(...T({ x: X(0) + 8, y: Y(-E1) - 9, class: 't-mut', style: 'font-size:11.5px' }, small ? 'geçmiş' : 'zaman-benzeri geçmiş', small ? 'past' : 'timelike past'));
  svg.append(...T({ x: X(2.35), y: Y(0.72), 'text-anchor': 'middle', class: 't-2', style: 'font-size:12.5px' }, 'uzay-benzeri bölge: Δx² > 0', 'spacelike region: Δx² > 0'));
  svg.append(...T({ x: X(E1) - 4, y: Y(E1) + 30, class: 't-mut', style: 'font-size:11.5px', transform: `rotate(45 ${X(E1) - 4} ${Y(E1) + 30})` }, small ? '' : 'ışık konisi', small ? '' : 'light cone'));
  /* x' at the origin: the only support of local terms */
  svg.append(S('circle', { cx: X(0), cy: Y(0), r: 11, fill: 'none', stroke: 'var(--fail)', 'stroke-width': 1.5 }));
  svg.append(S('circle', { cx: X(0), cy: Y(0), r: 5, fill: 'var(--ink)', stroke: 'var(--surface)', 'stroke-width': 2 }));
  for (const [l, txt] of [['tr', small ? ': yerel terimler' : ': yerel terimler yalnızca burada'], ['en', small ? ': local terms' : ': local terms live only here']]) {
    const o = S('text', { x: X(0) + (small ? 46 : 62), y: Y(0) + (small ? 22 : 27), class: 't-2', style: 'font-size:11.5px', lang: l });
    o.append(S('tspan', { class: 't-math', style: 'font-size:13.5px;fill:var(--ink)' }, 'x′'), txt);
    svg.append(o);
  }
  const pair = (r, e, lab, sub, subEn, anchor) => {
    svg.append(S('line', { x1: X(0), y1: Y(0), x2: X(r), y2: Y(e), stroke: 'var(--new)', 'stroke-width': 1.5 }));
    svg.append(S('circle', { cx: X(r), cy: Y(e), r: 5.5, fill: 'var(--new)', stroke: 'var(--surface)', 'stroke-width': 2 }));
    const dx = anchor === 'end' ? -10 : 10;
    svg.append(S('text', { x: X(r) + dx, y: Y(e) - 9, 'text-anchor': anchor, style: 'font-size:12px;font-weight:600' }, lab));
    svg.append(...T({ x: X(r) + dx, y: Y(e) + (anchor === 'end' ? 20 : 6), 'text-anchor': anchor, class: 't-2 t-mono', style: 'font-size:11px' }, sub, subEn));
  };
  pair(1, 0.5, '1', small ? 'Δx² = 3/4' : '(a, a′) = (2, 1) · Δx² = 3/4', small ? 'Δx² = 3/4' : '(a, a′) = (2, 1) · Δx² = 3/4', 'start');
  pair(Math.sqrt(14), -2 / 15, '2', '(a, a′) = (3, 5)', '(a, a′) = (3, 5)', 'end');
  host.append(svg);
}
if ($('#cone')) responsive($('#cone'), drawCone);

const WARD = {
  first: { v: 5727.422414, c0: '10965700/2187', c0v: 5014.04, c1: '−310672/729', c1v: -426.16, p2: 33.50268 },
  both: { v: -3585.334788, c0: '−9401300/2187', c0v: -4298.72, c1: '−310672/729', c1v: -426.16, p2: 27.95170 },
  cand: { v: 0, c0: '0', c0v: 0, c1: '0', c1v: 0, p2: 0 },
};
const ward = { k: 'first', needle: 5727.422414 };
let redrawGauge = () => {};
function drawGauge(w) {
  const host = $('#gauge'); host.textContent = '';
  const R = Math.min(w / 2 - 34, 170), cx = w / 2, cy = R + 30, Hh = Math.round(cy + 26);
  const svg = S('svg', { viewBox: `0 0 ${w} ${Hh}`, role: 'img', 'aria-labelledby': 'gauge-cap' });
  const ang = v => (v / 6000) * (Math.PI * 0.42);              /* 0 at top */
  const pol = (r, v) => [cx + r * Math.sin(ang(v)), cy - r * Math.cos(ang(v))];
  const a0 = pol(R, -6000), a1 = pol(R, 6000);
  svg.append(S('path', { d: `M${a0[0]} ${a0[1]}A${R} ${R} 0 0 1 ${a1[0]} ${a1[1]}`, fill: 'none', stroke: 'var(--axis)', 'stroke-width': 1.5 }));
  for (let v = -6000; v <= 6000; v += 1000) {
    const major = v % 2000 === 0, p = pol(R, v), q = pol(R - (major ? 10 : 6), v);
    svg.append(S('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: v === 0 ? 'var(--ink)' : 'var(--axis)', 'stroke-width': v === 0 ? 2 : 1 }));
    if (major) { const t = pol(R + 14, v); svg.append(S('text', { x: t[0], y: t[1] + 4, 'text-anchor': 'middle', class: 't-mut t-mono', style: 'font-size:11px' }, (v < 0 ? MINUS : '') + Math.abs(v))); }
  }
  const z = pol(R - 26, 0);
  svg.append(...T({ x: z[0], y: z[1] + 4, 'text-anchor': 'middle', class: 't-2', style: 'font-size:11.5px' }, 'özdeşlik: 0', 'identity: 0'));
  const tipP = pol(R - 14, ward.needle);
  const col = 'var(--ink)';
  svg.append(S('line', { x1: cx, y1: cy, x2: tipP[0], y2: tipP[1], stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round' }));
  svg.append(S('circle', { cx, cy, r: 6, fill: 'var(--ink)' }));
  host.append(svg);
}
function setWard(k) {
  ward.k = k;
  $$('[data-ward]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ward === k)));
  $$('.printed .slot').forEach(s => s.classList.toggle('on', s.dataset.slot === k));
  $$('[data-ward-show]').forEach(el => { el.hidden = el.dataset.wardShow !== k; });
  const out = $('#ward-out');
  if (out) {
    const d = WARD[k], v = num(d.v, 6, true), p2 = num(d.p2, 5, true), c0 = num(d.c0v, 2, true), c1 = num(d.c1v, 2);
    out.textContent = '';
    const dl = H('dl', { class: 'kv' });
    const row = (ltr, len, vtr, ven) => { const dt = H('dt', {}); dt.append(bi(ltr, len)); const dd = H('dd', {}); dd.append(bi(vtr, ven)); dl.append(dt, dd); };
    if (k === 'cand') {
      row('sabit kısım <i class="m">c</i><sub>0</sub>', 'constant part <i class="m">c</i><sub>0</sub>', '0', '0');
      row('logaritma katsayısı <i class="m">c</i><sub>1</sub>', 'log coefficient <i class="m">c</i><sub>1</sub>', '0', '0');
      row('<i class="m">R</i><sup>00</sup>, birinci çift', '<i class="m">R</i><sup>00</sup>, first pair', '0', '0');
      row('<i class="m">R</i><sup>00</sup>, ikinci çift', '<i class="m">R</i><sup>00</sup>, second pair', '0', '0');
    } else {
      row('sabit kısım <i class="m">c</i><sub>0</sub>', 'constant part <i class="m">c</i><sub>0</sub>', `${d.c0} ≈ ${c0.tr}`, `${d.c0} ≈ ${c0.en}`);
      row('logaritma katsayısı <i class="m">c</i><sub>1</sub>', 'log coefficient <i class="m">c</i><sub>1</sub>', `${d.c1} ≈ ${c1.tr}`, `${d.c1} ≈ ${c1.en}`);
      row('<i class="m">R</i><sup>00</sup>, birinci çift', '<i class="m">R</i><sup>00</sup>, first pair', `≈ ${v.tr}`, `≈ ${v.en}`);
      row('<i class="m">R</i><sup>00</sup>, ikinci çift', '<i class="m">R</i><sup>00</sup>, second pair', `≈ ${p2.tr}`, `≈ ${p2.en}`);
    }
    out.append(dl);
  }
  tween(ward.needle, WARD[k].v, 650, v => { ward.needle = v; redrawGauge(); });
}
if ($('#gauge')) {
  redrawGauge = responsive($('#gauge'), drawGauge);
  $$('[data-ward]').forEach(b => b.addEventListener('click', () => setWard(b.dataset.ward)));
  setWard('first');
}

/* ---------- 8. cutoff switch ---------- */
function setCut(k) {
  $$('[data-cut]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cut === k)));
  $$('[data-cut-show]').forEach(el => { el.hidden = el.dataset.cutShow !== k; });
}
if ($('[data-cut]')) {
  $$('[data-cut]').forEach(b => b.addEventListener('click', () => setCut(b.dataset.cut)));
  setCut('com');
}


/* ---------- interactive chain: (alpha, gamma) -> (a^, c^) -> (A3, C2) -> h ---------- */
(function chain() {
  const pick = $('#chain-pick'); if (!pick) return;
  const OPTS = [
    { k: '2a-tw', tr: '(2a) TW', en: '(2a) TW', v: [Q(-492), Q(1157, 6)], tone: 'tw' },
    { k: '2a', tr: '(2a) doğrudan', en: '(2a) direct', v: [Q(-576), Q(673, 3)], tone: 'new' },
    { k: '2b', tr: '(2b)', en: '(2b)', v: [Q(234), Q(-400, 3)] },
    { k: '2c', tr: '(2c)', en: '(2c)', v: [Q(216), Q(-56)] },
    { k: '2d', tr: '(2d)', en: '(2d)', v: [Q(-30), Q(4)] },
    { k: 'tw', tr: 'Toplam, TW', en: 'Sum, TW', v: [Q(-72), Q(15, 2)], tone: 'tw' },
    { k: 'all', tr: 'Toplam, doğrudan', en: 'Sum, direct', v: [Q(-156), Q(39)], tone: 'new' },
  ];
  const cells = [1, 2, 3, 4].map(n => $(`[data-cv="${n}"]`));
  const fq = q => `<span class="n">${qstr(q)}</span>`;
  function show(o) {
    $$('button', pick).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === o.k)));
    const [al, ga] = o.v;
    const ah = qmul(Q(2, 3), qadd(al, ga)), ch = qmul(Q(2), ga);
    const A3 = qmul(Q(-4, 9), ah), C2 = qmul(Q(-1, 2), qadd(qmul(Q(3), ah), ch));
    const h = qmul(qadd(qmul(Q(3), A3), qmul(Q(-1), C2)), Q(1, 2));
    const vals = [
      `<i class="m">α</i> = ${fq(al)}, <i class="m">γ</i> = ${fq(ga)}`,
      `<i class="m">â</i> = ${fq(ah)}, <i class="m">ĉ</i> = ${fq(ch)}`,
      `<i class="m">A</i><sub>3</sub> = ${fq(A3)}, <i class="m">C</i><sub>2</sub> = ${fq(C2)}`,
      `<i class="m">h</i> = (3·${fq(A3)} − ${fq(C2)})/2 = <b class="n">${qstr(h)}</b>`,
    ];
    cells.forEach((c, i) => {
      if (!c) return;
      c.innerHTML = vals[i];
      c.dataset.tone = o.tone || '';
      if (!reduceMotion) { c.classList.remove('pulse'); void c.offsetWidth; c.style.animationDelay = (i * 0.18) + 's'; c.classList.add('pulse'); }
    });
  }
  OPTS.forEach(o => {
    const b = H('button', { type: 'button', 'data-k': o.k, 'aria-pressed': 'false' }, L(o.tr, o.en));
    if (o.tone) b.dataset.tone = o.tone;
    b.addEventListener('click', () => show(o));
    pick.append(b);
  });
  show(OPTS[6]);
})();

/* ---------- roadmap: what the calculation said about h, step by step ---------- */
(function roadmap() {
  const list = $('#timeline'), host = $('#tl-scale'), read = $('#tl-read'); if (!list || !host) return;
  const steps = $$('.tl-step', list);
  const val = s => { if (!s) return null; const [n, d] = s.split('/').map(Number); return d ? n / d : n; };
  const STATE = steps.map(st => ({ h: val(st.dataset.h), tone: st.dataset.tone }));
  // carry the last known value forward through one-loop steps
  for (let i = 1; i < STATE.length; i++) if (STATE[i].h == null) { STATE[i].h = STATE[i - 1].h; STATE[i].tone = STATE[i - 1].tone; STATE[i].carried = true; }
  let cur = 0, shown = STATE[0].h, playing = null;
  const toneVar = t => t === 'new' ? 'var(--new)' : t === 'alt' ? 'var(--alt)' : 'var(--pub)';
  function draw(w) {
    host.textContent = '';
    const Hh = 86, m = { l: 18, r: 18 };
    const X = scale(-60, 20, m.l, w - m.r);
    const svg = S('svg', { viewBox: `0 0 ${w} ${Hh}`, role: 'img', 'aria-label': L('h ölçeği', 'h scale') });
    const y = 50;
    svg.append(S('line', { x1: X(-60), x2: X(20), y1: y, y2: y, stroke: 'var(--axis)' }));
    for (let v = -60; v <= 20; v += 10) {
      svg.append(S('line', { x1: X(v), x2: X(v), y1: y, y2: y + (v % 20 ? 4 : 8), stroke: 'var(--axis)' }));
      if (v % 20 === 0) svg.append(S('text', { x: X(v), y: y + 22, 'text-anchor': 'middle', class: 't-mut t-mono', style: 'font-size:11px' }, (v < 0 ? MINUS : '') + Math.abs(v)));
    }
    svg.append(S('line', { x1: X(0), x2: X(0), y1: y - 12, y2: y + 8, stroke: 'var(--ink-2)' }));
    svg.append(...T({ x: X(0) + 6, y: y + 22, class: 't-mut', style: 'font-size:11px' }, '→ h > 0: yavaşlama', '→ h > 0: slowing'));
    // ghost marks for every value reached so far
    const seen = new Map();
    for (let i = 0; i <= cur; i++) if (!STATE[i].carried) seen.set(STATE[i].h, STATE[i].tone);
    seen.forEach((tone, h) => svg.append(S('circle', { cx: X(h), cy: y, r: 4, fill: 'var(--surface)', stroke: toneVar(tone), 'stroke-width': 1.5 })));
    const tone = STATE[cur].tone;
    svg.append(S('path', { d: `M${X(shown)} ${y - 6}l-7 -13h14z`, fill: toneVar(tone) }));
    const lab = Math.abs(shown - 1 / 6) < 0.01 ? '1/6' : Math.abs(shown - 13) < 0.01 ? '13' : Math.abs(shown + 3769 / 72) < 0.01 ? MINUS + '3769/72' : num(shown, 1).en;
    svg.append(S('text', { x: Math.min(w - 40, Math.max(40, X(shown))), y: 14, 'text-anchor': 'middle', class: 't-mono', style: 'font-size:12.5px;font-weight:600' }, 'h = ' + lab));
    host.append(svg);
  }
  const redraw = responsive(host, draw);
  function activate(i, fromScroll) {
    if (i === cur && !fromScroll) { /* toggle body */ }
    cur = i;
    steps.forEach((st, k) => {
      st.classList.toggle('is-on', k === i);
      st.classList.toggle('is-past', k < i);
      if (!fromScroll) $('.tl-btn', st).setAttribute('aria-expanded', String(k === i));
    });
    const target = STATE[i].h;
    tween(shown, target, 700, v => { shown = v; redraw(); }, () => { shown = target; redraw(); });
    const t = $('.tl-title', steps[i]);
    if (read) read.textContent = L(`Adım ${i + 1}: `, `Step ${i + 1}: `) + (t ? t.textContent.trim() : '');
  }
  steps.forEach((st, i) => $('.tl-btn', st).addEventListener('click', () => {
    stop();
    const open = $('.tl-btn', st).getAttribute('aria-expanded') === 'true';
    if (open && i === cur) { $('.tl-btn', st).setAttribute('aria-expanded', 'false'); return; }
    activate(i, false);
  }));
  const playBtn = $('#tl-play');
  function stop() { if (playing) { clearInterval(playing); playing = null; if (playBtn) playBtn.textContent = L('Adımları oynat', 'Play the steps'); } }
  if (playBtn) playBtn.addEventListener('click', () => {
    if (playing) { stop(); return; }
    let i = 0; activate(0, false);
    playBtn.textContent = L('Durdur', 'Stop');
    playing = setInterval(() => { i++; if (i >= steps.length) { stop(); return; } activate(i, false); }, reduceMotion ? 2600 : 2000);
  });
  activate(0, false);
})();

/* ---------- comoving versus physical cutoff on an expanding grid ---------- */
(function ruler() {
  const cv = $('#ruler-canvas'); if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  let mode = 'com', t0 = performance.now(), raf = 0, visible = true, w = 0, hgt = 0;
  const css = n => getComputedStyle(QB).getPropertyValue(n).trim() || '#888';
  function size() {
    const r = cv.getBoundingClientRect(); const dpr = Math.min(2, devicePixelRatio || 1);
    w = Math.max(1, r.width); hgt = Math.max(1, r.height);
    cv.width = Math.round(w * dpr); cv.height = Math.round(hgt * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function frame(now) {
    const T = 6;                                   // seconds per cycle; Ht runs 0 -> 1.2
    const u = reduceMotion ? 0.55 : ((now - t0) / 1000 % T) / T;
    const Ht = 1.2 * u, a = Math.exp(Ht);
    ctx.clearRect(0, 0, w, hgt);
    const cx = w / 2, cy = hgt / 2, d0 = Math.min(w, hgt) / 9;
    const dim = css('--axis'), ink = css('--ink-2');
    ctx.fillStyle = dim;
    for (let i = -8; i <= 8; i++) for (let k = -5; k <= 5; k++) {
      const x = cx + i * d0 * a, y = cy + k * d0 * a;
      if (x < -4 || x > w + 4 || y < -4 || y > hgt + 4) continue;
      ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.283); ctx.fill();
    }
    const bar = (len, color, yy, label) => {
      ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - len / 2, yy); ctx.lineTo(cx + len / 2, yy); ctx.stroke();
      ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - len / 2, yy - 7); ctx.lineTo(cx - len / 2, yy + 7); ctx.moveTo(cx + len / 2, yy - 7); ctx.lineTo(cx + len / 2, yy + 7); ctx.stroke();
      ctx.fillStyle = color; ctx.font = '500 12px ' + css('--f-sans'); ctx.textAlign = 'center'; ctx.fillText(label, cx, yy - 12);
    };
    const com = 2 * d0 * a, phys = 2 * d0;
    bar(com, mode === 'com' ? css('--new') : dim, cy - d0 * 0.5 * a, L('eş-hareketli ε', 'comoving ε'));
    bar(phys, mode === 'phys' ? css('--pub') : dim, cy + d0 * 1.5 * a, L('fiziksel ε_ph', 'physical ε_ph'));
    ctx.fillStyle = ink; ctx.textAlign = 'left'; ctx.font = '12px ' + css('--f-mono');
    ctx.fillText('Ht = ' + (LANG === 'tr' ? Ht.toFixed(2).replace('.', ',') : Ht.toFixed(2)) + '   a = e^Ht = ' + (LANG === 'tr' ? a.toFixed(2).replace('.', ',') : a.toFixed(2)), 10, hgt - 10);
    if (!reduceMotion && visible) raf = requestAnimationFrame(frame);
  }
  const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); };
  size(); start();
  if (window.ResizeObserver) new ResizeObserver(() => { size(); start(); }).observe(cv);
  if (window.IntersectionObserver) new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); if (visible) start(); }).observe(cv);
  $$('[data-cut]').forEach(b => b.addEventListener('click', () => { mode = b.dataset.cut; start(); }));
  new MutationObserver(start).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();

/* ---------- small loop glyphs for the ladder rows ---------- */
$$('.rung-ic').forEach(el => {
  const r = el.dataset.rung;
  const svg = S('svg', { viewBox: '0 0 40 24', width: 40, height: 24, 'aria-hidden': 'true' });
  const st = { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-linecap': 'round' };
  if (r === '0') svg.append(S('line', Object.assign({ x1: 4, y1: 12, x2: 36, y2: 12 }, st)));
  if (r === '1') { svg.append(S('line', Object.assign({ x1: 2, y1: 12, x2: 12, y2: 12 }, st)), S('circle', Object.assign({ cx: 20, cy: 12, r: 8 }, st)), S('line', Object.assign({ x1: 28, y1: 12, x2: 38, y2: 12 }, st))); }
  if (r === '2') { svg.append(S('line', Object.assign({ x1: 20, y1: 1, x2: 20, y2: 5 }, st)), S('circle', Object.assign({ cx: 20, cy: 13, r: 8 }, st)), S('line', Object.assign({ x1: 12, y1: 13, x2: 28, y2: 13 }, st))); }
  if (r === 'uv') { for (let i = 0; i < 6; i++) svg.append(S('line', Object.assign({ x1: 6 + i * 5.6, y1: 6, x2: 6 + i * 5.6, y2: i % 2 ? 14 : 18 }, st))); svg.append(S('line', Object.assign({ x1: 4, y1: 18, x2: 36, y2: 18 }, st))); }
  el.append(svg);
});

/* ---------- opening animation: gravitons leave the horizon, accumulate, and brake the expansion ----------
   Schematic only. Markers ride the expansion (r ∝ e^N); new graviton wavelets appear near the horizon
   every e-fold, are stretched with the expansion and freeze. With backreaction on, the rate
   H_eff/H = 1 − c N² (c chosen so the slowing is visible; the true prefactor K is tiny), so markers
   recede more slowly and the horizon 1/H_eff grows a little. */
(function gravitons() {
  const cv = $('#grav-canvas'); if (!cv || !cv.getContext) return;
  const ctx = cv.getContext('2d');
  const read = $('#grav-read'), pauseBtn = $('#grav-pause');
  const NMAX = 3.2, C = 0.026, REST = 2.6;  // e-folds per cycle; exaggerated braking coefficient; still frame
  let on = true, paused = reduceMotion, N = 0, last = 0, raf = 0, visible = true;
  let w = 1, hgt = 1, ox = 0, oy = 0, R = 1;
  let seed = 7;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rate = n => on ? Math.max(0.55, 1 - C * n * n) : 1;
  let waves = [], lastSpawn = 0;
  const hist = [];
  function reset() { N = 0; waves = []; lastSpawn = 0; hist.length = 0; }
  function size() {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    w = Math.max(1, r.width); hgt = Math.max(1, r.height);
    cv.width = Math.round(w * dpr); cv.height = Math.round(hgt * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = w > 560;
    ox = wide ? w * 0.36 : w * 0.5; oy = wide ? hgt * 0.5 : hgt * 0.4;
    R = Math.min(wide ? w * 0.34 : w * 0.48, hgt * (wide ? 0.48 : 0.38));
  }
  const css = n => getComputedStyle(QB).getPropertyValue(n).trim() || '#888';
  function step(dt) {
    const hN = rate(N), dN = dt * 0.6 * hN;          // e-folds per second are proportional to H_eff
    N += dN;
    if (N - lastSpawn > 0.07) {                      // new modes leave the horizon at a steady rate per e-fold
      lastSpawn = N;
      waves.push({ th: rnd() * 6.283, r: (0.32 / hN) * (0.85 + 0.3 * rnd()), born: N, rot: rnd() * 3.14, amp: 0.9 + 0.3 * rnd() });
    }
    for (const wv of waves) wv.r *= Math.exp(dN);
    waves = waves.filter(wv => wv.r < 1.15);
    hist.push([N, hN]);
    if (N >= NMAX) reset();
  }
  function settle() { reset(); if (reduceMotion || paused) for (let k = 0; k < 2000 && N < REST; k++) step(1 / 60); }
  function draw() {
    ctx.clearRect(0, 0, w, hgt);
    const ink2 = css('--ink-2'), axis = css('--axis'), newc = css('--new'), pub = css('--pub'), mono = css('--f-mono'), sans = css('--f-sans');
    const hN = rate(N), wide = w > 560;
    // comoving grid, self-similar under doubling: spacing d·s with s = e^(N mod ln 2); the half-spacing
    // points fade in as s → 2, so the picture repeats seamlessly while every distance keeps growing
    const s = Math.exp(N % Math.LN2), d = R * 0.15 * s, fade = s - 1, lim = wide ? w * 0.7 : w;
    ctx.fillStyle = axis;
    const nx = Math.ceil(lim / d) + 1, ny = Math.ceil(hgt / d) + 1;
    for (let i = -nx; i <= nx; i++) for (let k = -ny; k <= ny; k++) {
      for (let q = 0; q < 4; q++) {
        const x = ox + (i + (q & 1) * 0.5) * d, y = oy + (k + (q >> 1) * 0.5) * d;
        if (x < 4 || x > lim - 4 || y < 4 || y > hgt - 4) continue;
        ctx.globalAlpha = q ? fade * 0.9 : 0.9;
        ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.283); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = newc; ctx.lineCap = 'round';
    for (const wv of waves) {
      const stretch = Math.exp(N - wv.born), len = Math.min(78, 16 * stretch), lam = Math.min(64, 9 * stretch);
      const x0 = ox + Math.cos(wv.th) * wv.r * R, y0 = oy + Math.sin(wv.th) * wv.r * R;
      const cr = Math.cos(wv.rot), sr = Math.sin(wv.rot);
      ctx.globalAlpha = Math.max(0.15, Math.min(0.9, 1.15 - wv.r)); ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let k = 0; k <= 40; k++) {
        const s = (k / 40 - 0.5) * len, a = 2.4 * wv.amp * Math.sin(6.283 * s / lam);
        const x = x0 + s * cr - a * sr, y = y0 + s * sr + a * cr;
        if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.setLineDash([5, 5]); ctx.strokeStyle = ink2; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(ox, oy, 0.32 / hN * R, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = ink2; ctx.font = '12px ' + sans; ctx.textAlign = 'center';
    ctx.fillText(L('ufuk ~ 1/H_eff', 'horizon ~ 1/H_eff'), ox, oy - 0.32 / hN * R - 7);
    const px = wide ? w * 0.74 : 16, pw = wide ? w * 0.23 : w - 32, py = wide ? hgt * 0.2 : hgt * 0.8, ph = wide ? hgt * 0.56 : hgt * 0.14;
    const Xn = n => px + pw * n / NMAX, Yh = v => py + ph * (1 - (v - 0.55) / 0.55);
    ctx.strokeStyle = axis; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py + ph); ctx.lineTo(px + pw, py + ph); ctx.stroke();
    ctx.setLineDash([3, 4]); ctx.strokeStyle = pub; ctx.beginPath(); ctx.moveTo(px, Yh(1)); ctx.lineTo(px + pw, Yh(1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = on ? newc : pub; ctx.lineWidth = 2; ctx.beginPath();
    hist.forEach(([n, v], k) => { if (k) ctx.lineTo(Xn(n), Yh(v)); else ctx.moveTo(Xn(n), Yh(v)); });
    ctx.stroke();
    ctx.fillStyle = on ? newc : pub; ctx.beginPath(); ctx.arc(Xn(N), Yh(hN), 4, 0, 6.283); ctx.fill();
    ctx.fillStyle = ink2; ctx.textAlign = 'left'; ctx.font = '12px ' + sans;
    ctx.fillText('H_eff / H', px, py - 8);
    if (wide) {
      ctx.fillText(L('e-katlanma (Ht) →', 'e-folds (Ht) →'), px, py + ph + 18);
      ctx.fillStyle = pub; ctx.textAlign = 'right'; ctx.fillText(L('de Sitter: sabit', 'de Sitter: constant'), px + pw, Yh(1) - 6); ctx.textAlign = 'left';
    }
    if (read) {
      const f = (x, d) => (LANG === 'tr' ? x.toFixed(d).replace('.', ',') : x.toFixed(d));
      read.textContent = 'Ht ≈ ' + f(N, 1) + '   H_eff/H ≈ ' + f(hN, 2) + (on ? L('  (abartılı)', '  (exaggerated)') : '');
    }
    ctx.font = '12px ' + mono;
  }
  function loop(t) {
    const dt = Math.min(0.05, last ? (t - last) / 1000 : 0); last = t;
    const frozen = paused || root.classList.contains('motion-paused');
    if (!frozen) step(dt);
    draw();
    if (visible && !frozen) raf = requestAnimationFrame(loop); else last = 0;
  }
  const kick = () => { cancelAnimationFrame(raf); last = 0; raf = requestAnimationFrame(loop); };
  size(); settle(); kick();
  if (window.ResizeObserver) new ResizeObserver(() => { size(); kick(); }).observe(cv);
  if (window.IntersectionObserver) new IntersectionObserver(es => { visible = es.some(e => e.isIntersecting); if (visible) kick(); }).observe(cv);
  $$('[data-grav]').forEach(b => b.addEventListener('click', () => {
    on = b.dataset.grav === 'on';
    $$('[data-grav]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    settle(); kick();
  }));
  const restart = $('#grav-restart'); if (restart) restart.addEventListener('click', () => { reset(); kick(); });
  const label = () => { if (pauseBtn) { pauseBtn.setAttribute('aria-pressed', String(paused)); pauseBtn.textContent = paused ? L('Sürdür', 'Resume') : L('Duraklat', 'Pause'); } };
  if (pauseBtn) pauseBtn.addEventListener('click', () => { paused = !paused; label(); kick(); });
  label();
  new MutationObserver(kick).observe(root, { attributes: true, attributeFilter: ['data-theme', 'class'] });
})();

/* ---------- chapter navigation: mark the section in view ---------- */
(function toc() {
  const links = $$('.qb-toc a'); if (!links.length || !window.IntersectionObserver) return;
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.removeAttribute('aria-current'));
      const a = map.get(e.target.id);
      if (a) a.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
})();

/* ---------- scope chips ---------- */
$$('[data-chip]').forEach(b => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true';
  $$('[data-chip]').forEach(x => x.setAttribute('aria-pressed', String(on && x === b)));
  $$('[data-chip-show]').forEach(el => { el.hidden = el.dataset.chipShow !== (on ? b.dataset.chip : 'none'); });
}));

/* ---------- copy buttons ---------- */
$$('[data-copy]').forEach(b => b.addEventListener('click', () => {
  const src = $(b.dataset.copy); if (!src) return;
  const done = () => { const o = b.innerHTML; b.textContent = '✓'; setTimeout(() => { b.innerHTML = o; }, 1200); };
  const fallback = () => { const r = document.createRange(); r.selectNodeContents(src); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(src.textContent).then(done, fallback); else fallback();
}));
})();
