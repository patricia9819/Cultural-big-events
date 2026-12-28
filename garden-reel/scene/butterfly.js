// 影片的主角：一隻多層剪紙蝴蝶。翅膀的圖案用畫布一層一層疊出來，再貼到會彎曲、會拍動的紙片上
import * as THREE from 'three';
import { paperMaterial } from '../../garden/src/core/paper.js';
import { Batch, P, PAT } from '../../garden/src/core/batch.js';
import { LAYER } from '../../garden/src/core/engine.js';
import { C, mix, darken, lighten, lerp, clamp, smooth, PI, TAU, RX } from '../../garden/src/core/util.js';

const bz = (p, n = 22) => { const o = []; let [x, y] = p[0]; for (let i = 1; i < p.length; i += 3) { const [a, b, c] = [p[i], p[i + 1], p[i + 2]]; for (let k = i === 1 ? 0 : 1; k <= n; k++) { const t = k / n, u = 1 - t; o.push([u * u * u * x + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * c[0], u * u * u * y + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * c[1]]); } [x, y] = c; } return o; };
// 外緣（從前緣翅尖往下走到翅尾），根部在 root；v 是沿著外緣的位置，q 是離根部多遠
const FORE = { root: [0.035, 0.05], lead: [[0.035, 0.06], [0.16, 0.5], [0.5, 0.95], [0.93, 0.985]], edge: [[0.93, 0.985], [1.06, 0.93], [1.0, 0.72], [0.955, 0.56], [0.92, 0.4], [0.9, 0.22], [0.8, 0.075], [0.74, 0.0], [0.6, -0.045], [0.46, -0.03]], back: [[0.46, -0.03], [0.3, -0.02], [0.14, 0.0], [0.035, 0.03]], n: 10, f0: 0.4, f1: 0.42 };
const HIND = { root: [0.035, -0.03], lead: [[0.035, 0.0], [0.2, 0.09], [0.5, 0.12], [0.7, 0.02]], edge: [[0.7, 0.02], [0.86, -0.08], [0.88, -0.28], [0.78, -0.45], [0.72, -0.55], [0.66, -0.6], [0.6, -0.68], [0.58, -0.78], [0.62, -0.92], [0.52, -0.99], [0.42, -1.0], [0.42, -0.84], [0.4, -0.7], [0.36, -0.6], [0.26, -0.6], [0.2, -0.5]], back: [[0.2, -0.5], [0.12, -0.38], [0.06, -0.2], [0.035, -0.06]], n: 8, f0: 0.42, f1: 0.5 };

function art(px, pal) {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'); x.setTransform(px / 1.1, 0, 0, -px / 2.12, 0.03 * px, px * 0.5); x.lineJoin = x.lineCap = 'round'; return [c, x]; };
  const [cv, x] = mk(), [mv, m] = mk(), k = px / 2048;
  const path = (L) => { const p = new Path2D(); L.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); return p; };
  const shade = (c, b, dy = 1) => { x.shadowColor = c; x.shadowBlur = b * k; x.shadowOffsetX = 2 * k * dy; x.shadowOffsetY = 5 * k * dy; }, flat = () => { x.shadowColor = 'transparent'; };
  for (const W of [HIND, FORE]) {
    const lead = bz(W.lead), edge = bz(W.edge, 26), back = bz(W.back), all = [...lead, ...edge.slice(1), ...back.slice(1)], hind = W === HIND, R = W.root;
    // 沿外緣量長度，之後才能平均分格
    const fan = [...lead.slice(Math.round(lead.length * W.f0)), ...edge.slice(1), ...back.slice(1, Math.round(back.length * W.f1))], len = [0]; for (let i = 1; i < fan.length; i++) len.push(len[i - 1] + Math.hypot(fan[i][0] - fan[i - 1][0], fan[i][1] - fan[i - 1][1])); const at = (v) => { const s = clamp(v) * len[len.length - 1]; let i = 1; while (i < len.length - 1 && len[i] < s) i++; const t = (s - len[i - 1]) / Math.max(1e-6, len[i] - len[i - 1]); return [lerp(fan[i - 1][0], fan[i][0], t), lerp(fan[i - 1][1], fan[i][1], t)]; };
    const cen = all.reduce((a, p) => [a[0] + p[0] / all.length, a[1] + p[1] / all.length], [0, 0]);
    // 第一層：波浪花邊的底紙
    const wav = []; { let s = 0; for (let i = 0; i < all.length; i++) { const p = all[i], q = all[(i + 1) % all.length], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(d / 0.004)); for (let j = 0; j < n; j++) { const t = j / n, X = lerp(p[0], q[0], t), Y = lerp(p[1], q[1], t), nx = X - cen[0], ny = Y - cen[1], l = Math.hypot(nx, ny), g = smooth(0.12, 0.3, Math.hypot(X - R[0], Y - R[1])), a = 0.011 * g * Math.abs(Math.sin(s * PI / 0.052)); wav.push([X + nx / l * a, Y + ny / l * a]); s += d / n; } } }
    shade('rgba(70,48,92,.55)', 26); const g0 = x.createLinearGradient(R[0], R[1], hind ? 0.75 : 0.95, hind ? -0.75 : 0.85); g0.addColorStop(0, pal.rim0); g0.addColorStop(1, pal.rim1); x.fillStyle = g0; x.fill(path(wav)); flat();
    // 金邊
    for (const [z, w] of [[x, 0.0085], [m, 0.0085]]) { z.lineWidth = w; z.strokeStyle = z === x ? pal.gold : '#fff'; z.stroke(path(wav)); }
    // 第二層：翅脈之間的花瓣色塊
    const n = W.n, cell = (i, q0, q1, gap, bulge = 0) => { const L = [], N = 20, v0 = i / n, v1 = (i + 1) / n; const pt = (v, q) => { const e = at(v), bow = Math.sin(PI * q) * (hind ? 0.02 : 0.035); return [lerp(R[0], e[0], q) + bow * (e[1] - R[1]) * 0.6, lerp(R[1], e[1], q) - bow * (e[0] - R[0]) * 0.6]; }; const w = (q) => gap / Math.max(0.22, q); for (let j = 0; j <= N; j++) { const q = lerp(q0, q1 - 0.07, j / N); L.push(pt(v0 + w(q) * 0.5, q)); } for (let j = 1; j < 12; j++) { const a = PI * j / 12, c = Math.cos(a), s = Math.sin(a), q = q1 - 0.07 + 0.07 * Math.pow(s, 0.8) * (1 + bulge), va = v0 + w(q) * 0.5, vb = v1 - w(q) * 0.5; L.push(pt(lerp(va, vb, 0.5 - 0.5 * Math.sign(c) * Math.pow(Math.abs(c), 0.7)), q)); } for (let j = N; j >= 0; j--) { const q = lerp(q0, q1 - 0.07, j / N); L.push(pt(v1 - w(q) * 0.5, q)); } return L; };
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), q1 = hind ? 0.79 + 0.02 * Math.sin(u * PI) : 0.8, q0 = hind ? 0.32 : 0.4 - 0.05 * Math.sin(u * PI), L = cell(i, q0, q1, 0.026), e = at((i + 0.5) / n), g = x.createLinearGradient(R[0], R[1], e[0], e[1]); const S = hind ? pal.hind : pal.fore; S.forEach((c, j) => g.addColorStop(0.18 + 0.72 * j / (S.length - 1), c)); shade('rgba(62,38,84,.62)', 15); x.fillStyle = g; x.fill(path(L)); flat();
      x.save(); x.clip(path(L)); x.lineWidth = 0.0032; for (let j = 0; j < 9; j++) { const e2 = at((i + 0.08 + 0.84 * j / 8) / n); x.strokeStyle = 'rgba(255,255,255,.34)'; x.beginPath(); x.moveTo(R[0], R[1]); x.quadraticCurveTo(lerp(R[0], e2[0], 0.5) + 0.02 * (e2[1] - R[1]), lerp(R[1], e2[1], 0.5) - 0.02 * (e2[0] - R[0]), e2[0], e2[1]); x.stroke(); } x.restore();
      x.lineWidth = 0.004; x.strokeStyle = 'rgba(255,252,246,.8)'; x.stroke(path(L));
      // 第三層：色塊上再疊一片小花瓣
      const I = cell(i, q0 + 0.09, q1 - 0.12, 0.054); shade('rgba(62,38,84,.4)', 9); const gi = x.createLinearGradient(R[0], R[1], e[0], e[1]); const c2 = hind ? pal.hind2 : pal.fore2; gi.addColorStop(0.3, c2[0]); gi.addColorStop(0.85, c2[1]); x.fillStyle = gi; x.fill(path(I)); flat();
      // 花邊上的珍珠與鏤空小孔
      const P1 = (v, q) => { const a = at(v / n); return [lerp(R[0], a[0], q), lerp(R[1], a[1], q)]; }; const dot = (p, r, c, sh = 8) => { shade('rgba(62,38,84,.5)', sh); x.fillStyle = c; x.beginPath(); x.ellipse(p[0], p[1], r, r, 0, 0, TAU); x.fill(); flat(); };
      dot(P1(i + 0.5, 0.875), 0.0165, pal.pearl); for (const s of [0.18, 0.82]) dot(P1(i + s, 0.905), 0.0105, pal.pearl); for (const s of [0.32, 0.68]) { const p = P1(i + s, 0.945); x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.ellipse(p[0], p[1], 0.0085, 0.0085, 0, 0, TAU); x.fill(); x.restore(); }
      const gd = P1(i, 0.86); if (i) for (const [z, c] of [[x, pal.gold], [m, '#fff']]) { z.fillStyle = c; z.beginPath(); z.ellipse(gd[0], gd[1], 0.009, 0.009, 0, 0, TAU); z.fill(); }
    }
    // 靠身體的水滴形色塊
    { const e = at(0.42), a = Math.atan2(e[1] - R[1], e[0] - R[0]), L = []; const Lm = hind ? 0.2 : 0.36, wd = hind ? 0.055 : 0.075; for (let j = 0; j <= 40; j++) { const t = j / 40 * TAU, u = 0.5 - 0.5 * Math.cos(t), w = Math.sin(t) * wd * Math.pow(u, 0.65) * 1.15; L.push([R[0] + 0.045 * Math.cos(a) + Math.cos(a) * u * Lm - Math.sin(a) * w, R[1] + 0.045 * Math.sin(a) + Math.sin(a) * u * Lm + Math.cos(a) * w]); } shade('rgba(62,38,84,.55)', 14); x.fillStyle = hind ? pal.hind[0] : pal.fore[0]; x.fill(path(L)); flat(); x.lineWidth = 0.004; x.strokeStyle = 'rgba(255,252,246,.85)'; x.stroke(path(L)); const g = L.map(([X, Y]) => [lerp(R[0] + Math.cos(a) * (0.045 + Lm * 0.6), X, 0.6), lerp(R[1] + Math.sin(a) * (0.045 + Lm * 0.6), Y, 0.6)]); shade('rgba(62,38,84,.35)', 8); x.fillStyle = pal.heart; x.fill(path(g)); flat(); }
  }
  return [cv, mv];
}
export const PALS = {
  rose: { body: '#b09bc2', rim0: '#dcc4dc', rim1: '#c2b6e6', gold: '#e7c07a', pearl: '#fffaf0', heart: '#fff1e4', fore: ['#fff0dc', '#fbc4c0', '#f2a9c8', '#c3b0ee'], fore2: ['#fff8ee', '#fbdcea'], hind: ['#fff1d6', '#fcc9bb', '#dcb3e6', '#a9cbf2'], hind2: ['#fffaee', '#efe2fa'] },
  peach: { body: '#c79f94', rim0: '#f3cfbf', rim1: '#eeb6b4', gold: '#e7c07a', pearl: '#fffaf0', heart: '#fff6e4', fore: ['#fff4dc', '#fde0b4', '#f9c4ae', '#f3a9b2'], fore2: ['#fffaf0', '#fdeadb'], hind: ['#fff4dc', '#fde3bd', '#fac9b6', '#f0b3c4'], hind2: ['#fffaee', '#fdeee6'] },
  mint: { body: '#8fa9ad', rim0: '#c9e0da', rim1: '#a9c9e2', gold: '#e7c07a', pearl: '#fffaf0', heart: '#fffbe8', fore: ['#fffbe2', '#d9efd0', '#b0dfd8', '#a3c4ec'], fore2: ['#fffef2', '#e2f4f2'], hind: ['#fff8dc', '#e3f1cf', '#b9e2dc', '#b7bdec'], hind2: ['#fffdf0', '#e6f0fb'] },
};

const VS = 'vec3 alb = vCol * uTint, an = abs(vM);';
function wingMat(cv, mv) {
  const m = paperMaterial({ grain: [9, 26], grainK: 0.8 }), tx = (c) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; return t; };
  m.uniforms.uMap = { value: tx(cv) }; m.uniforms.uFoil = { value: tx(mv) }; m.alphaToCoverage = true; m.side = THREE.DoubleSide;
  m.fragmentShader = m.fragmentShader.replace('void main(){\n  vec3 N0', 'uniform sampler2D uMap, uFoil;\nvoid main(){\n  vec4 tx = texture2D(uMap, vQ); float cov = clamp((tx.a - .5) / max(fwidth(tx.a), 1e-4) + .5, 0., 1.); if (cov < .02) discard; vec3 lin = pow(tx.rgb / max(tx.a, .5), vec3(2.2));\n  vec3 N0').replace(VS, 'vec3 alb = lin * uTint, an = abs(vM);').replace('foil = max(-vAux.w, 0.), h = 0.;', 'foil = max(-vAux.w, 0.) + texture2D(uFoil, vQ).r * .5, h = 0.;').replace('gl_FragColor = vec4(applyFog(c, vW), uOpacity);', 'gl_FragColor = vec4(applyFog(c, vW), cov);');
  if (!m.fragmentShader.includes('uFoil, vQ') || !m.fragmentShader.includes('cov);')) throw new Error('蝴蝶的材質沒有改成功'); return m;
}
const skins = new Map(); // 同一種配色只畫一次
export class Butterfly {
  // span：一片翅膀的長度（公尺）
  constructor(scene, span = 0.1, pal = PALS.rose, px = 2048) {
    if (!skins.has(pal)) { const [a, b] = art(px, pal); skins.set(pal, wingMat(a, b)); } const skin = skins.get(pal); this.pal = pal; this.span = span; this.g = new THREE.Group(); scene.add(this.g); this.wings = [];
    const NX = 18, NY = 26; for (const s of [1, -1]) {
      const n = (NX + 1) * (NY + 1), g = new THREE.BufferGeometry(), P0 = new Float32Array(n * 3), uv = new Float32Array(n * 2), col = new Float32Array(n * 3).fill(1), aux = new Float32Array(n * 4), idx = []; let k = 0;
      for (let i = 0; i <= NY; i++) for (let j = 0; j <= NX; j++, k++) { const u = j / NX, v = i / NY; uv[k * 2] = u; uv[k * 2 + 1] = v; P0[k * 3] = u * 1.1 - 0.033; P0[k * 3 + 1] = (v - 0.5) * 2.12; aux[k * 4 + 2] = 0.55; aux[k * 4 + 3] = 0.12; } for (let i = 0; i < NY; i++) for (let j = 0; j < NX; j++) { const a = i * (NX + 1) + j, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('puv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aux', new THREE.BufferAttribute(aux, 4)); g.setIndex(idx); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), span * 2.4);
      const m = new THREE.Mesh(g, skin); m.frustumCulled = false; m.layers.enable(LAYER.shadow); this.g.add(m); this.wings.push({ m, g, P0, s });
    }
    this.g.add((this.body = this._body())); this.fl = 0.5; this.pose(0.5, 0);
  }
  _body() {
    const b = new Batch(3000), d = C(this.pal.body), k = this.span; b.set({ pat: 0 }, () => {
      b.at(RX(PI / 2), () => b.lathe([[0.0001, -0.46], [0.02, -0.42], [0.034, -0.3], [0.042, -0.14], [0.036, -0.03], [0.054, 0.05], [0.064, 0.13], [0.05, 0.2], [0.03, 0.235], [0.0001, 0.24]].map(([r, y]) => [r * k, y * k]), 16, (t) => mix(d, '#e6d3ea', 0.15 + 0.3 * Math.abs(Math.sin(t * 24)) * (t < 0.55 ? 1 : 0.2)), { hard: false })); b.ball(0, 0.012 * k, 0.27 * k, 0.047 * k, d, { nu: 8, nv: 12 });
      for (const s of [-1, 1]) { const L = []; for (let i = 0; i <= 14; i++) { const t = i / 14; L.push([s * (0.014 + 0.1 * t + 0.2 * t * t) * k, (0.03 + 0.16 * t) * k, (0.3 + 0.46 * t - 0.12 * t * t * t) * k]); } b.tube(L, 0.0065 * k, darken(d, 0.1), 6); const e = L[14]; b.set({ glow: -1 }, () => b.ball(e[0], e[1], e[2], 0.021 * k, '#e7c07a', { nu: 6, nv: 9 })); b.ball(s * 0.034 * k, 0.028 * k, 0.295 * k, 0.015 * k, '#4b3e63', { nu: 5, nv: 8 }); }
    }); const m = new THREE.Mesh(b.geometry(), paperMaterial({ grain: [9, 26] })); m.layers.enable(LAYER.shadow); return m;
  }
  // fl：翅膀抬起的角度（0 平放、PI/2 合起來）；fx：翅尖因為空氣阻力落後多少
  pose(fl, fx = 0) {
    this.fl = fl; const k = this.span; for (const w of this.wings) {
      const P0 = w.P0, p = w.g.attributes.position.array, n = P0.length / 3, NX = 19; for (let i = 0; i < n; i++) { const x0 = Math.max(0, P0[i * 3]), y0 = P0[i * 3 + 1], a = fl + fx * x0 * 0.5 - 0.16 * x0 * x0; const am = fl + fx * x0 * 0.25 - 0.055 * x0 * x0, back = 0.05 * Math.sin(y0 * 1.4); p[i * 3] = w.s * (Math.cos(am) * P0[i * 3] + 0.012) * k; p[i * 3 + 1] = (Math.sin(am) * x0 + 0.045 + back * 0.3 + 0.012 * Math.sin(a)) * k; p[i * 3 + 2] = (y0 * 0.98 - 0.02) * k; }
      w.g.attributes.position.needsUpdate = true; w.g.computeVertexNormals(); if (w.s < 0) { const N = w.g.attributes.normal.array; for (let i = 0; i < N.length; i++) N[i] = -N[i]; } w.g.attributes.normal.needsUpdate = true;
    }
  }
}
