// 造景零件庫：石塊、磚、鐵藝渦卷、花盆、葉叢散佈
import * as THREE from 'three';
import { Batch, PAT, P, spiral, bez, arc, cScroll, shapeFrom, scallop, roundRect } from '../core/batch.js';
import { C, mix, lighten, darken, vary, TAU, PI, GOLDEN, clamp, lerp, smooth, frame, M, T, RX, RY, RZ, S, rng } from '../core/util.js';
import { paperMaterial } from '../core/paper.js';
import { LAYER } from '../core/engine.js';

export { THREE, Batch, PAT, P, spiral, bez, arc, cScroll, shapeFrom, scallop, roundRect, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, clamp, lerp, smooth, frame, M, T, RX, RY, RZ, S, rng, paperMaterial, LAYER };

// 世界配色（低飽和莫蘭迪＋粉嫩馬卡龍）
export const W = {
  stone: '#ddd5ca', stoneD: '#c6bcb2', stoneL: '#efe9df', rose: '#e3c9c2', blush: '#f3ddd6', sage: '#b3c2a8', sageD: '#8ba088', moss: '#a3b48f', mint: '#c9dfcd', lilac: '#d3c8e0', butter: '#f4e6c3', sky: '#cbdce9', peach: '#f4d3bd',
  iron: '#f7f4ee', ironD: '#dcd7cf', wood: '#c2a386', woodL: '#dcc4a8', woodD: '#9b7f68', terra: '#dba992', terraL: '#efc9b5', gold: '#dcb672', goldL: '#f3dba6', brick: '#dcbab0', brickL: '#ecd2c8', cream: '#faf5ea', soilDry: '#b9a08b', soilWet: '#7f6656', lawn: '#b9c89f', lawnD: '#9db088',
};

// 共用材質
let mats = null;
export const mat = () => mats || (mats = { std: paperMaterial({ grain: [1.6, 6.5] }), fine: paperMaterial({ grain: [3, 11] }), big: paperMaterial({ grain: [0.55, 2.4], grainK: 0.9 }), leaf: paperMaterial({ grain: [2.4, 9], taps: 8 }) });

export function mesh(b, m = 'std', o = {}) {
  const g = b.isBufferGeometry ? b : b.geometry(), x = new THREE.Mesh(g, typeof m === 'string' ? mat()[m] : m);
  if (o.shadow !== false) x.layers.enable(LAYER.shadow); if (o.height !== false) x.layers.enable(LAYER.height); if (o.name) x.name = o.name; if (o.noCull) x.frustumCulled = false; return x;
}

// ---- 石塊：任意凸多邊形（XZ 平面，逆時針），上緣有倒角 ----
export function stone(b, poly, y, h, c, o = {}) {
  const n = poly.length, bv = o.bevel ?? 0.014, inset = [], ce = C(o.edge || lighten(C(c), 0.3)), ct = C(c), cs = darken(ct, 0.12);
  let cx = 0, cz = 0; for (const p of poly) { cx += p[0] / n; cz += p[1] / n; }
  for (let i = 0; i < n; i++) { const a = poly[(i - 1 + n) % n], p = poly[i], q = poly[(i + 1) % n]; let ux = p[0] - a[0], uz = p[1] - a[1], vx = q[0] - p[0], vz = q[1] - p[1]; const lu = Math.hypot(ux, uz) || 1, lv = Math.hypot(vx, vz) || 1; ux /= lu; uz /= lu; vx /= lv; vz /= lv; let nx = -(uz + vz), nz = ux + vx; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const s = Math.sign((cx - p[0]) * nx + (cz - p[1]) * nz) || 1, k = bv / Math.max(0.35, Math.abs(nx * -uz + nz * ux)); inset.push([p[0] + nx * s * k, p[1] + nz * s * k]); }
  const area = poly.reduce((s, p, i) => { const q = poly[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), flip = area > 0;
  const T3 = (a, d, e) => (flip ? b.tri(a, e, d) : b.tri(a, d, e)), tilt = o.tilt || 0, ty = (p) => y + h + (tilt ? ((p[0] - cx) * tilt + (p[1] - cz) * tilt * 0.6) : 0);
  b.set({ pat: o.pat ?? PAT.stone }, () => { const v0 = b.count, i0 = b.idx.length; b.vert(cx, ty([cx, cz]) + (o.dome || 0), cz, ct, 0, 0); for (const p of inset) b.vert(p[0], ty(p), p[1], ct, p[0], p[1]); for (let i = 0; i < n; i++) T3(v0, v0 + 1 + i, v0 + 1 + ((i + 1) % n)); b.smoothFrom(v0, i0); });
  b.set({ pat: 0 }, () => { for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = poly[i], B = poly[j], a = inset[i], d = inset[j]; let v0 = b.count, i0 = b.idx.length; b.vert(a[0], ty(a), a[1], ce); b.vert(d[0], ty(d), d[1], ce); b.vert(B[0], ty(B) - bv, B[1], ce); b.vert(A[0], ty(A) - bv, A[1], ce); T3(v0, v0 + 2, v0 + 1); T3(v0, v0 + 3, v0 + 2); b.smoothFrom(v0, i0); if (!o.noSide) { v0 = b.count; i0 = b.idx.length; b.vert(A[0], ty(A) - bv, A[1], cs); b.vert(B[0], ty(B) - bv, B[1], cs); b.vert(B[0], y, B[1], cs); b.vert(A[0], y, A[1], cs); T3(v0, v0 + 2, v0 + 1); T3(v0, v0 + 3, v0 + 2); b.smoothFrom(v0, i0); } } });
}
// 扇形石（圓形廣場、花圃壓頂）；角度 a 以 −Z 為 0、往 +X 為正
export const polar = (r, a) => [Math.sin(a) * r, -Math.cos(a) * r];
export function sector(b, r0, r1, a0, a1, y, h, c, o = {}) {
  const g = o.gap ?? 0.006, n = o.n || Math.max(1, Math.round(((a1 - a0) * r1) / (o.seg || 0.34))), p = []; r0 += g; r1 -= g;
  for (let i = 0; i <= n; i++) p.push(polar(r1, lerp(a0 + g / r1, a1 - g / r1, i / n))); if (r0 < 0.02) p.push([0, 0]); else for (let i = n; i >= 0; i--) p.push(polar(r0, lerp(a0 + g / r0, a1 - g / r0, i / n)));
  stone(b, p, y, h, c, o);
}
// 把多邊形的角磨圓
export function soften(poly, k = 0.18) { const o = [], n = poly.length; for (let i = 0; i < n; i++) { const a = poly[(i - 1 + n) % n], p = poly[i], q = poly[(i + 1) % n]; o.push([lerp(p[0], a[0], k), lerp(p[1], a[1], k)], [p[0] * 0.72 + (a[0] + q[0]) * 0.14 * 1, p[1] * 0.72 + (a[1] + q[1]) * 0.14].map((v, d) => lerp(p[d], (a[d] + q[d]) / 2, k * 0.42)), [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]); } return o; }

// 磚：沿一條路徑排（XZ），高 h
export function brickRow(b, pts, y, h, d, L, cs, r, o = {}) {
  let len = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([len, l]); len += l; }
  const at = (s) => { let i = 0; while (i < seg.length - 1 && s > seg[i][0] + seg[i][1]) i++; const k = clamp((s - seg[i][0]) / seg[i][1]), a = pts[i], q = pts[i + 1]; return [lerp(a[0], q[0], k), lerp(a[1], q[1], k), Math.atan2(q[1] - a[1], q[0] - a[0])]; };
  const n = Math.max(1, Math.round(len / L)), w = len / n; for (let i = 0; i < n + (o.half ? 1 : 0); i++) { const s0 = o.half ? Math.max(0, (i - 0.5) * w) : i * w, s1 = o.half ? Math.min(len, (i + 0.5) * w) : (i + 1) * w, q = at((s0 + s1) / 2), c = vary(cs[Math.floor(r() * cs.length)], r, 0.05); b.set({ pat: PAT.stone }, () => b.at(M(T(q[0], y + h / 2, q[1]), RY(-q[2])), () => b.box(s1 - s0 - 0.008, h - 0.008, d + r.s(0.004), c, { bevel: o.bevel || 0.008, edge: lighten(c, 0.28), noBottom: true }))); }
}

// ---- 鐵藝 ----
// 一片渦卷花紋：兩側對稱，w×h（XY 平面，置中於 x、由 y=0 往上）
export function scrollPanel(b, w, h, c, o = {}) {
  const t = o.t || 0.012, d = o.d || 0.014, e = lighten(C(c), 0.3), x = w / 2; const R = (p, k = 1) => b.ribbon(p, t * k, d, c, e); const mir = (p) => p.map((q) => [-q[0], q[1]]);
  const both = (p, k) => { R(p, k); R(mir(p), k); };
  if (o.type === 'heart') { both(cScroll(0.004, h * 0.06, x * 0.55, h * 0.56, x * 0.42, 0.26, 1.0)); both(spiral(x * 0.42, h * 0.7, x * 0.34, x * 0.05, PI * 0.9, -1.35, 26)); both(cScroll(x * 0.9, h * 0.08, x * 0.62, h * 0.4, -x * 0.16, 0.24, 1)); }
  else { both(cScroll(x * 0.12, h * 0.02, x * 0.12, h * 0.5, x * 0.62, 0.24, 1.15)); both(cScroll(x * 0.12, h * 0.52, x * 0.12, h * 0.98, x * 0.5, 0.24, 1.15)); both(spiral(x * 0.72, h * 0.5, x * 0.2, x * 0.03, PI, 1.4, 24)); }
}
// 小葉飾與金球
export const boss = (b, x, y, z, r, c = W.gold) => b.set({ pat: 0, glow: -1 }, () => { b.ball(x, y, z, r, c, { nu: 5, nv: 8 }); });
export function acanthus(b, L, W0, c, o = {}) { b.set({ pat: PAT.vein, trans: 0.2 }, () => { b.petal({ L, W: W0, prof: P.leaf, tilt: 0.3, bend: 1.0, tip: 1.2, tipP: 4, saw: 0.22, fold: 0.18, c0: darken(C(c), 0.08), c1: lighten(C(c), 0.15), nu: 11, nv: 4, ...o }); }); }

// ---- 容器 ----
export const urnProf = (R, H) => [[R * 0.5, 0], [R * 0.5, H * 0.07], [R * 0.42, H * 0.1], [R * 0.2, H * 0.2], [R * 0.17, H * 0.28], [R * 0.24, H * 0.33], [R * 0.24, H * 0.36], [R * 0.55, H * 0.42], [R * 0.82, H * 0.56], [R * 0.88, H * 0.72], [R * 0.8, H * 0.84], [R * 0.86, H * 0.9], [R * 1.05, H * 0.96], [R * 1.05, H], [R * 0.95, H], [R * 0.84, H * 0.9]];
export const potProf = (R, H) => [[R * 0.66, 0], [R * 0.7, H * 0.02], [R * 0.9, H * 0.72], [R * 0.92, H * 0.74], [R * 1.02, H * 0.755], [R * 1.05, H * 0.97], [R * 1.0, H], [R * 0.93, H], [R * 0.9, H * 0.9]];
export function pot(b, R, H, c, o = {}) {
  b.set({ pat: o.pat ?? PAT.stone, trans: 0 }, () => b.lathe(potProf(R, H), o.seg || 22, (t) => mix(darken(C(c), 0.08), lighten(C(c), 0.12), t), { flute: o.flute || 0, fluteA: 0.03 }));
  if (o.band) b.set({ pat: 0 }, () => { const n = 14; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, rr = R * 0.84; b.at(M(T(Math.cos(a) * rr, H * 0.42, Math.sin(a) * rr), RY(-a), RZ(-PI / 2 + 0.16)), () => b.ring(5, { L: R * 0.1, W: R * 0.038, prof: P.round, tilt: 1.5, c0: o.band, c1: lighten(C(o.band), 0.3), nu: 2, nv: 2, pat: 0 })); } });
  if (o.soil !== false) b.set({ pat: 0 }, () => b.disc(R * 0.92, H * 0.9, o.soil || W.soilWet, 16, { dome: R * 0.08 }));
}

// ---- 葉叢散佈：同一片小葉大量複製 ----
const PROTO = {
  leaf: (b) => b.petal({ L: 1, W: 0.42, prof: P.leaf, tilt: 1.15, bend: 0.5, fold: 0.3, c0: '#e4e4e4', c1: '#ffffff', ce: '#ffffff', nu: 2, nv: 2, dense: 1, pat: 0 }),
  round: (b) => b.petal({ L: 1, W: 0.52, prof: P.round, tilt: 1.15, bend: 0.4, fold: 0.22, c0: '#dedede', c1: '#ffffff', ce: '#ffffff', nu: 3, nv: 2, dense: 1.2, pat: 0 }),
  ivy: (b) => { for (const [a, L, w] of [[0, 1, 0.34], [0.95, 0.72, 0.28], [-0.95, 0.72, 0.28]]) b.petal({ phi: a, L, W: w, prof: P.leaf, tilt: 1.2, bend: 0.4, fold: 0.2, c0: '#dcdcdc', c1: '#ffffff', ce: '#ffffff', nu: 2, nv: 2, dense: 1, pat: 0 }); },
  bloom: (b) => { b.ring(5, { L: 1, W: 0.5, prof: P.round, tilt: 1.12, bend: 0.25, c0: '#f1dcdc', c1: '#ffffff', ce: '#ffffff', nu: 2, nv: 1, pat: 0 }); b.disc(0.2, 0.12, '#fbe2a6', 5); },
  blossom: (b) => { b.ring(5, { L: 1, W: 0.52, prof: P.round, tilt: 1.25, bend: 0.1, cup: 0.2, c0: '#e8dede', c1: '#ffffff', ce: '#ffffff', nu: 2, nv: 2, pat: 0, notch: 0.1 }); b.ring(4, { L: 0.3, W: 0.1, prof: P.strap, tilt: 0.7, c0: '#fff1c4', c1: '#fff1c4', nu: 1, nv: 1, pat: 0 }); },
  rosette: (b) => { b.ring(6, { L: 1, W: 0.6, prof: P.round, tilt: 1.2, bend: -0.3, c0: '#e2dada', c1: '#ffffff', nu: 2, nv: 1, pat: 0 }); b.ring(5, { phi: 0.5, L: 0.7, W: 0.48, prof: P.round, tilt: 0.75, bend: -0.3, c0: '#d5cccc', c1: '#ffffff', nu: 2, nv: 1, pat: 0 }); b.ring(4, { phi: 0.2, L: 0.5, W: 0.36, prof: P.round, tilt: 0.25, bend: -0.2, c0: '#cfc4c4', c1: '#f4eeee', nu: 2, nv: 1, pat: 0 }); },
  grass: (b) => { for (let i = 0; i < 6; i++) b.petal({ phi: i * GOLDEN, L: 1 - i * 0.09, W: 0.045, prof: P.blade, tilt: 0.16 + i * 0.09, bend: 0.75, bendP: 1.8, r0: 0.03, c0: '#cfd3c4', c1: '#ffffff', nu: 3, nv: 1, pat: 0, ew: 0 }); },
  fern: (b) => { for (let i = 0; i < 6; i++) { b.petal({ phi: (i / 6) * TAU, L: 1, W: 0.2, prof: P.lance, tilt: 0.75, bend: 1.0, saw: 0.42, c0: '#cdd3c6', c1: '#ffffff', nu: 9, nv: 2, pat: 0, ew: 0 }); } },
};
const geoCache = {};
export class Scatter {
  constructor() { this.sets = {}; this.m = null; }
  at(m, fn) { const o = this.m; this.m = o ? o.clone().multiply(m) : m; fn(this); this.m = o; return this; }
  put(type, m, c) { (this.sets[type] || (this.sets[type] = [])).push([this.m ? this.m.clone().multiply(m) : m, C(c)]); }
  // 在表面點 p、法線 n 附近貼一片葉子
  on(type, p, n, s, c, r, lift = 0.5) { const d = [n[0] + r.s(lift), n[1] + r.s(lift), n[2] + r.s(lift)]; this.put(type, frame(p, d, r() * TAU, s), c); }
  build(sway = 0.15, opt = {}) {
    const out = []; for (const k in this.sets) { const L = this.sets[k]; if (!geoCache[k + sway]) { const b = new Batch(256); b.set({ trans: k === 'blossom' || k === 'rosette' ? 0.5 : 0.35, sway }, () => PROTO[k](b)); geoCache[k + sway] = b.geometry(); }
      const im = new THREE.InstancedMesh(geoCache[k + sway], mat().leaf, L.length); const col = new THREE.Color(); L.forEach(([m, c], i) => { im.setMatrixAt(i, m); im.setColorAt(i, col.setRGB(c[0], c[1], c[2])); }); im.layers.enable(LAYER.shadow); if (!opt.noHeight) im.layers.enable(LAYER.height); im.computeBoundingSphere(); out.push(im); }
    return out;
  }
}
// 球狀／橢球葉叢
export function leafBall(sc, c, rad, n, s, cols, r, o = {}) { for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n; if (y < (o.y0 ?? -0.95)) continue; const q = Math.sqrt(1 - y * y), a = i * GOLDEN + r.s(0.2), d = [Math.cos(a) * q, y, Math.sin(a) * q], k = 1 + r.s(o.rough ?? 0.07); sc.on(o.type || 'leaf', [c[0] + d[0] * rad[0] * k, c[1] + d[1] * rad[1] * k, c[2] + d[2] * rad[2] * k], [d[0], d[1] + (o.up ?? 0.35), d[2]], s * (1 + r.s(0.25)), vary(cols[Math.floor(r() * cols.length)], r, 0.07), r, o.lift ?? 0.45); } }
// 沿管狀路徑長滿葉子
export function leafVine(sc, pts, rad, dens, s, cols, r, o = {}) { let len = 0; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], q = pts[i], l = Math.hypot(q[0] - a[0], q[1] - a[1], q[2] - a[2]), n = Math.round(l * dens); for (let j = 0; j < n; j++) { const k = r(), an = r() * TAU, d = [Math.cos(an), Math.sin(an) * 0.8 + 0.25, Math.sin(an * 1.7)]; sc.on(o.type || 'ivy', [lerp(a[0], q[0], k) + d[0] * rad * r(), lerp(a[1], q[1], k) + d[1] * rad * r(), lerp(a[2], q[2], k) + d[2] * rad * r()], o.face ? [d[0] * 0.5 + o.face[0], d[1] * 0.5 + o.face[1], d[2] * 0.5 + o.face[2]] : d, s * (1 + r.s(0.3)), vary(cols[Math.floor(r() * cols.length)], r, 0.08), r, o.lift ?? 0.4); } len += l; } }

// 同時移動實體與葉叢
export const both = (b, sc, m, fn) => b.at(m, () => sc.at(m, () => fn()));
export const GREENS = ['#a5b894', '#b9c9a2', '#93aa8b', '#c6d3ac', '#9db69d'];
export const DEEPS = ['#7f9a80', '#8fa88a', '#74907a', '#9db293'];
