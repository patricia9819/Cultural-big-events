// 客人的共用零件：頭、五官、耳朵、衣服、手腳與小道具。面向 +Z、腳底 y = 0，頭頂約 0.46
import { THREE, PAT, P, C, W, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, clamp, M, T, RX, RY, RZ, S, arc, bez, shapeFrom, scallop, roundRect, spiral, rng } from './craft.js';
import { goldK, heartPts, starShape, ring3 } from './decorkit.js';
import { bead } from '../flora/kit.js';

export const INK = '#5f4c49', NECK = [0, 0.262, 0.004], SHO = [0.064, 0.234, 0.006], HEAD = [0, 0.09, 0.008];
const V3 = THREE.Vector3; export const FR = -PI / 2, OUT = PI / 2; // 車削件裡正前方（+Z）的角度；花瓣要往 +Z 倒則用 OUT
P.ear = (t) => Math.pow(Math.max(0, Math.sin(PI * Math.pow(t, 0.72) * 0.93 + 0.18)), 0.62);
P.tri = (t) => (0.94 + 0.12 * Math.sin(PI * t)) * Math.pow(Math.max(0, 1 - Math.pow(t, 1.35)), 0.82);

// 橢球。c 可以是函式 (X, Y, Z) → 顏色。回傳「貼在表面上」的座標：a 左右角、e 上下角，+Z 朝外、+Y 朝上
export function orb(b, [x, y, z], [rx, ry, rz], c, o = {}) {
  const f = typeof c === 'function' ? c : (() => { const k = C(c), d = darken(k, o.sh ?? 0.07); return (X, Y) => mix(d, k, smooth(-0.95, 0.25, Y)); })();
  b.at(o.m ? M(T(x, y, z), o.m) : T(x, y, z), () => b.surf(o.nu || 14, o.nv || 22, (u, v) => { const a = u * PI, e = v * TAU, s = Math.sin(a), X = Math.sin(e) * s, Y = -Math.cos(a), Z = Math.cos(e) * s; return [X * rx, Y * ry, Z * rz, f(X, Y, Z), v * 2 - 1, u]; }, true));
  return (a, e, k = 1) => { const X = Math.sin(a) * Math.cos(e), Y = Math.sin(e), Z = Math.cos(a) * Math.cos(e), n = new V3(X / rx, Y / ry, Z / rz).normalize(); return M(T(x + X * rx * k, y + Y * ry * k, z + Z * rz * k), RY(Math.atan2(n.x, n.z)), RX(-Math.asin(n.y))); };
}
// 頭：比較細的橢球，毛色由函式決定
export const skull = (b, r, c, o = {}) => { let q; b.set({ pat: o.pat ?? PAT.crepe, trans: 0.05 }, () => { q = orb(b, o.at || HEAD, r, c, { nu: 26, nv: 44, sh: 0.05 }); }); return q; };

// ---- 五官 ----
export function eyeOpen(b, m, s, o = {}) {
  b.at(m, () => {
    if (o.ring) b.set({ pat: 0 }, () => b.at(S(1, 1.12, 0.3), () => b.ball(0, 0, -s * 0.5, s * 1.7, o.ring, { nu: 6, nv: 14 })));
    b.set({ pat: 0, trans: 0, glow: -0.5 }, () => b.at(S(1, 1.2, 0.6), () => b.ball(0, 0, 0, s, o.c || INK, { nu: 7, nv: 13 }))); b.set({ pat: 0, glow: 0.18 }, () => { b.ball(s * 0.3, s * 0.45, s * 0.48, s * 0.31, '#ffffff', { nu: 4, nv: 7 }); b.ball(-s * 0.3, -s * 0.4, s * 0.5, s * 0.15, '#ffffff', { nu: 3, nv: 5 }); });
    if (o.lash) b.set({ pat: 0, trans: 0 }, () => { for (const [a, l] of [[0.62, 0.72], [1.02, 0.62]]) { const q = o.lash; b.tube([[q * Math.cos(a) * s * 0.92, Math.sin(a) * s * 1.12, s * 0.3], [q * Math.cos(a) * s * (1.2 + l * 0.4), Math.sin(a) * s * (1.2 + l * 0.35), s * 0.22], [q * Math.cos(a - 0.12) * s * (1.1 + l), Math.sin(a + 0.1) * s * (1.2 + l), s * 0.1]], s * 0.105, INK, 4); } });
  });
}
export const eyeShut = (b, m, s, o = {}) => b.at(m, () => { if (o.ring) b.set({ pat: 0 }, () => b.at(S(1, 1.12, 0.3), () => b.ball(0, 0, -s * 0.5, s * 1.7, o.ring, { nu: 6, nv: 14 }))); b.set({ pat: 0, trans: 0 }, () => b.tube(arc(0, -s * 0.62, s * 1.36, 0.36, PI - 0.36, 11, s * 1.32).map(([x, y]) => [x, y, s * 0.34 - x * x * 5]), (t) => s * 0.27 * (0.55 + 0.45 * Math.sin(PI * t)), o.c || INK, 5)); });
export const blush = (b, m, s, c = '#f0a9a4') => b.at(M(m, S(1, 0.7, 0.24)), () => b.set({ pat: 0, trans: 0 }, () => b.ball(0, 0, 0, s, c, { nu: 5, nv: 11 })));
// 鼻子：圓潤的倒三角
export const nose = (b, m, s, c = '#dc8f90') => b.at(m, () => b.set({ pat: 0, glow: -0.4 }, () => b.surf(7, 14, (u, v) => { const a = u * PI, e = v * TAU, q = Math.sin(a), X = Math.sin(e) * q, Y = -Math.cos(a), k = 0.62 + 0.38 * smooth(-1, 0.4, Y); return [X * s * k, Y * s * 0.72, Math.cos(e) * q * s * 0.6 * k, mix(darken(C(c), 0.08), lighten(C(c), 0.12), smooth(-0.6, 0.9, Y))]; }, true)));
// 嘴：人中＋兩道小弧（ω）
export const mouth = (b, m, s, c = '#8a665f') => b.at(m, () => b.set({ pat: 0, trans: 0 }, () => { b.tube([[0, s * 0.75, 0], [0, 0, s * 0.02]], s * 0.13, c, 4); for (const q of [1, -1]) b.tube(arc(q * s * 0.62, 0, s * 0.62, PI, TAU, 8, s * 0.55).map(([x, y]) => [x, y, -Math.abs(x) * 0.18]), s * 0.13, c, 4); }));
// 口鼻：一顆小圓丘，鼻子和嘴巴都貼在它的表面上
export function muzzle(b, c, R, col, o = {}) { let m; b.set({ pat: 1 }, () => { m = orb(b, c, R, col, { nu: 16, nv: 26 }); }); nose(b, m(0, o.ne ?? 0.42, 1.03), o.ns || 0.0098, o.nc || '#6d5550'); mouth(b, m(0, o.me ?? -0.3, 1.02), o.ms || 0.0078, o.mc); return m; }
export const whiskers = (b, m, L, c = '#fffaf2') => b.at(m, () => b.set({ pat: 0 }, () => { for (const q of [1, -1]) for (const [y, a] of [[0.35, 0.16], [0, 0], [-0.3, -0.18]]) b.tube([[q * L * 0.22, y * L * 0.2, 0], [q * L * 0.7, y * L * 0.3 + a * L * 0.4, -L * 0.1], [q * L, y * L * 0.3 + a * L * 0.8, -L * 0.28]], L * 0.0085, c, 3); }));
// 扇形排開的毛片（領口、臉頰、尾巴尖）
export const fringe = (b, n, L, Wd, c0, c1, fan = 1.4, o = {}) => b.set({ pat: 0, trans: 0.2 }, () => { for (let i = 0; i < n; i++) { const t = n < 2 ? 0 : i / (n - 1) - 0.5; b.at(M(T(t * (o.w || 0), 0, 0), RZ(-t * fan)), () => b.petal({ phi: FR, L: L * (1 - Math.abs(t) * (o.taper ?? 0.6)), W: Wd, prof: P.flame, tilt: o.tilt ?? -0.2, bend: o.bend ?? 0.3, c0, c1, ce: lighten(C(c1), 0.35), nu: 5, nv: 2, pat: 0 })); } });

// ---- 耳朵 ----  根部在原點，+Y 往上，正面朝 +Z
// 往前垂下來的摺耳：直直往上、彎過去，再垂下一小片（看得到的是耳朵背面）
export function earLop(b, L, Wd, c, pk, o = {}) {
  const N = 30, s0 = o.at ?? 0.52, s1 = s0 + 0.2, TH = o.th ?? 2.72, P0 = [], th = (s) => TH * smooth(s0, s1, s) - 0.1 * Math.sin(PI * Math.min(1, s / s0)); let y = 0, z = 0; for (let i = 0; i <= N; i++) { const a = th(i / N); P0.push([y, z, a]); y += (Math.cos(a) * L) / N; z += (Math.sin(a) * L) / N; }
  const layer = (sc, a, e, off, cup, col, nv) => b.surf(N, nv, (u, v) => { const s = lerp(a, e, u), q = s * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, [y0, z0, A] = [0, 1, 2].map((k) => lerp(P0[i][k], P0[i + 1][k], f)), w = Wd * sc * P.ear(clamp((s - a) / (e - a), 0.001, 0.999)), X = (v * 2 - 1) * w, d = off + cup * (X * X) / Wd * (1 - 0.6 * smooth(s0, s1, s)); return [X + (o.side ?? 0.16) * L * smooth(s0, 1, s), y0 - Math.sin(A) * d, z0 + Math.cos(A) * d, col(u, v), v, u]; });
  b.set({ trans: 0.3, pat: 1 }, () => { layer(1, 0, 1, 0, 0.5, (u) => mix(darken(C(c), 0.05), lighten(C(c), 0.18), u), 10); layer(0.64, 0.045, 0.8, 0.0022, 0.42, (u) => mix(darken(C(pk), 0.05), lighten(C(pk), 0.2), u), 8); });
}
export function earLong(b, L, Wd, c, pk, o = {}) {
  const q = { phi: FR, prof: P.ear, tilt: -0.02, bend: -0.1, tip: 0, tipP: 2.6, nu: 12, dense: 1.1 }; b.set({ trans: 0.3 }, () => { b.at(T(0, 0, -L * 0.02), () => b.petal({ ...q, L, W: Wd, cup: 0.42, c0: darken(C(c), 0.05), c1: lighten(C(c), 0.18), nv: 8, pat: 1 })); b.petal({ ...q, L: L * 0.9, W: Wd * 0.64, y0: L * 0.045, cup: 0.34, c0: darken(C(pk), 0.05), c1: lighten(C(pk), 0.2), ce: lighten(C(pk), 0.4), nv: 6, pat: 1 }); });
}
export function earRound(b, R, c, pk, o = {}) { b.set({ pat: 1, trans: 0.12 }, () => { orb(b, [0, R * 0.7, 0], [R, R, R * 0.4], c, { nu: 12, nv: 22 }); }); b.set({ pat: 1, trans: 0.1 }, () => orb(b, [0, R * 0.68, R * (o.d ?? 0.2)], [R * 0.68, R * 0.68, R * 0.24], (X, Y, Z) => mix(darken(C(pk), 0.1), lighten(C(pk), 0.22), smooth(-0.9, 0.7, Y)), { nu: 10, nv: 18 })); }
export function earTri(b, L, Wd, c, pk, o = {}) {
  const q = { phi: FR, prof: P.tri, tilt: 0.02, bend: o.bend ?? -0.18, nu: 8, dense: 1.2 }; b.set({ trans: 0.15 }, () => { b.at(T(0, -L * 0.06, -L * 0.1), () => b.petal({ ...q, L, W: Wd, cup: 0.55, c0: c, cm: c, c1: o.tip || darken(C(c), 0.1), ce: o.edge || lighten(C(o.tip || c), 0.35), nv: 8, pat: 1 })); b.at(T(0, 0, 0), () => b.petal({ ...q, L: L * 0.74, W: Wd * 0.62, cup: 0.5, c0: darken(C(pk), 0.04), c1: lighten(C(pk), 0.18), nv: 6, pat: 1 })); }); if (o.fluff) b.at(T(0, 0, L * 0.02), () => fringe(b, 5, L * 0.5, Wd * 0.16, o.fluff, '#fffaf2', 1.0, { w: Wd * 0.7 }));
}
export function earLeaf(b, L, Wd, c, pk) { const q = { phi: FR, prof: P.leaf, tilt: 0.05, bend: 0.2, nu: 10 }; b.set({ trans: 0.2 }, () => { b.at(T(0, 0, -L * 0.05), () => b.petal({ ...q, L, W: Wd, cup: 0.7, c0: darken(C(c), 0.06), c1: c, ce: lighten(C(c), 0.3), nv: 8, pat: 1 })); b.petal({ ...q, L: L * 0.84, W: Wd * 0.66, y0: L * 0.03, cup: 0.6, c0: pk, c1: lighten(C(pk), 0.25), nv: 6, pat: 1 }); }); }

// ---- 身體 ----
export const TORSO = [[0.0001, 0.046], [0.056, 0.049], [0.088, 0.07], [0.103, 0.108], [0.099, 0.152], [0.084, 0.2], [0.067, 0.24], [0.048, 0.264], [0.0001, 0.27]];
export const FLAT = 0.9; // 身體前後略扁
export const radAt = (pr, y) => { const Q = pr.slice().sort((a, b) => a[1] - b[1]); for (let i = 1; i < Q.length; i++) if (y <= Q[i][1]) { const A = Q[i - 1], B = Q[i], t = clamp((y - A[1]) / (B[1] - A[1] || 1)); return [lerp(A[0], B[0], t), Math.atan2(A[0] - B[0], B[1] - A[1])]; } return [Q[Q.length - 1][0], 0]; };
// 衣服或身體表面上的一點：a 是離正前方的角度，y 是高度
export const onBody = (pr, a, y, d = 0) => { const [r, e] = radAt(pr, y), R = r + d, x = Math.sin(a) * R, z = Math.cos(a) * R * FLAT; return M(T(x, y, z), RY(Math.atan2(Math.sin(a), Math.cos(a) / FLAT * 0.92)), RX(-e)); };
export const torso = (b, c, bel, o = {}) => b.at(S(1, 1, FLAT), () => b.set({ pat: 1, trans: 0.04 }, () => { const k = C(c), l = C(bel || c); b.lathe(o.pr || TORSO, 34, (t, v) => mix(darken(k, 0.06), mix(k, l, smooth(0.42, 0.62, -Math.sin(v * TAU)) * smooth(1, 0.86, t)), smooth(0, 0.25, t)), { hard: false }); }));
export const paws = (b, c, o = {}) => { const x = o.x || 0.044; b.set({ pat: 1 }, () => { for (const q of [1, -1]) { b.tube([[q * x * 0.92, 0.09, 0], [q * x, 0.03, 0.004]], o.r || 0.024, c, 12); orb(b, [q * x, 0.021, 0.022], [0.031, 0.021, 0.046], c, { nu: 9, nv: 16 }); } }); if (o.toe) b.set({ pat: 0 }, () => { for (const q of [1, -1]) for (const k of [-1, 0, 1]) b.tube([[q * x + k * 0.0125, 0.026, 0.0645 - Math.abs(k) * 0.0035], [q * x + k * 0.0125, 0.012, 0.0675 - Math.abs(k) * 0.0035]], 0.0013, o.toe, 4); }); };
export const shoes = (b, c, o = {}) => { const x = o.x || 0.044, k = C(c); if (o.leg) b.set({ pat: o.sock ? PAT.stripe : 1 }, () => { for (const q of [1, -1]) b.tube([[q * x * 0.92, 0.1, 0], [q * x, 0.03, 0.002]], 0.0215, o.leg, 12); }); b.set({ pat: 0, glow: -0.25 }, () => { for (const q of [1, -1]) { orb(b, [q * x, 0.024, 0.022], [0.0315, 0.0235, 0.0475], (X, Y) => mix(darken(k, 0.12), lighten(k, 0.12), smooth(-0.6, 0.7, Y)), { nu: 10, nv: 18 }); b.at(T(q * x, 0.007, 0.021), () => b.lathe([[0.031, -0.006], [0.0325, 0], [0.0305, 0.005]], 20, darken(k, 0.3), { hard: false })); } }); b.set({ pat: 0 }, () => { for (const q of [1, -1]) { if (o.strap !== false) b.at(M(T(q * x, 0.038, 0.014), RX(0.2)), () => b.tube(arc(0, -0.004, 0.0285, -0.1, PI + 0.1, 12, 0.02).map(([X, Y]) => [X, Y, 0]), 0.0036, darken(k, 0.1), 5)); goldK(b, () => b.ball(q * (x + 0.024), 0.036, 0.016, 0.0042, W.goldL, { nu: 4, nv: 6 })); } }); };

// 手臂：pts 是四個控制點（從肩膀 0,0,0 開始）；袖子包住前段，最後是手掌
export function arm(b, pts, o = {}) {
  const p = bez(...pts, 14), r0 = o.r0 || 0.0235, r1 = o.r1 || 0.0185, fur = o.fur, e = p[p.length - 1], n = Math.round((o.sl ?? 0.62) * 14);
  b.set({ pat: 1, trans: 0.04 }, () => { b.tube(p, (t) => lerp(r0, r1, t), fur, 12, { cap: true }); b.ball(e[0], e[1], e[2], o.paw || 0.0225, o.pawC || fur, { nu: 8, nv: 14, sy: 0.94, c2: lighten(C(o.pawC || fur), 0.2) }); });
  if (o.c) { const s = p.slice(0, n + 1), pf = o.puff ?? 0.3; b.set({ pat: o.pat ?? 1, trans: 0.18 }, () => { b.tube(s, (t) => lerp(r0, r1, t) * 1.2 * (1 + pf * Math.sin(PI * Math.min(1, t * 1.02))) + (o.flare || 0) * t * t, (t) => mix(o.c, o.c2 || lighten(C(o.c), 0.12), t), 16); b.ball(s[0][0], s[0][1], s[0][2], r0 * 1.22, o.c, { nu: 7, nv: 14 }); });
    const q = s[n], d = [q[0] - s[n - 1][0], q[1] - s[n - 1][1], q[2] - s[n - 1][2]], fr = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(...d).normalize())); if (o.cuff) b.at(M(T(...q), fr), () => { const R = lerp(r0, r1, 0.62) * 1.2 + (o.flare || 0); b.set({ trans: 0.35 }, () => b.ring(o.cn || 10, { L: R * 0.62, W: R * 0.44, prof: P.round, tilt: 0.75, bend: 0.4, r0: R * 0.9, y0: -R * 0.12, c0: o.cuff, c1: lighten(C(o.cuff), 0.4), nu: 3, nv: 2, pat: 0 })); b.set({ pat: 0 }, () => b.tube(ring3(R * 1.0, 0, 18), R * 0.1, lighten(C(o.cuff), 0.2), 5)); }); }
  return e;
}

// ---- 衣服 ----
// 裙子側影：[半徑, 高, 縐褶程度]，由領口往下
export const skirt = (o = {}) => { const h = o.hem || 0.055, R = o.R || 0.142, w = o.w || 0.088, y = o.waist || 0.168; return [[0.05, 0.266, 0], [0.07, 0.247, 0], [0.086, 0.212, 0], [w + 0.002, y, 0.1], [w + 0.012, y - 0.012, 0.3], [lerp(w, R, 0.55), lerp(y, h, 0.45), 0.75], [lerp(w, R, 0.86), lerp(y, h, 0.78), 1], [R, h, 1.15]]; };
export function dress(b, pr, c, o = {}) {
  const k = C(c), l = C(o.c2 || lighten(k, 0.25)), n = o.n || 13, h = pr[pr.length - 1]; b.at(S(1, 1, FLAT), () => {
    b.set({ pat: o.pat ?? PAT.gingham, trans: 0.22 }, () => { b.lathe(pr, n * 6, (t) => mix(k, l, t), { hard: false, flute: n, fluteA: o.fa || 0.06 }); }); b.set({ pat: 0 }, () => b.lathe([[h[0], h[1], h[2]], [h[0] * 0.9, h[1] + 0.012, h[2]], [0.03, h[1] + 0.03, 0]], n * 4, darken(l, 0.16), { hard: false, flute: n, fluteA: o.fa || 0.06 }));
    if (o.lace !== null) lace(b, h[0] * 0.985, h[1] + 0.004, o.ln || n * 2, 0.022, o.lace || '#fff8f0'); if (o.band) b.set({ pat: 0, trans: 0.1 }, () => { const i = pr.length - 2, A = pr[i], B = h; b.lathe([0.25, 0.6].map((t) => [lerp(A[0], B[0], t) + 0.0022, lerp(A[1], B[1], t), lerp(A[2], B[2], t)]), n * 6, o.band, { flute: n, fluteA: o.fa || 0.06 }); });
  });
}
// 一圈小花瓣蕾絲（往下垂）
export const lace = (b, R, y, n, L, c, o = {}) => b.set({ trans: 0.4 }, () => b.ring(n, { L, W: ((TAU * R) / n) * 0.62, prof: P.round, tilt: o.tilt ?? 2.72, bend: o.bend ?? -0.2, r0: R, y0: y, c0: c, c1: lighten(C(c), 0.4), nu: 4, nv: 4, pat: o.pat ?? 0 }));
// 領子：一圈平放的花瓣
export const collar = (b, c, o = {}) => b.at(M(T(0, o.y ?? 0.262, 0.002), S(1, 1, 0.92)), () => { b.set({ trans: 0.35 }, () => b.ring(o.n || 11, { L: o.L || 0.044, W: o.W || 0.0165, prof: P.round, tilt: o.tilt ?? 1.95, bend: 0.25, r0: o.r0 || 0.042, c0: c, c1: lighten(C(c), 0.4), nu: 5, nv: 4, pat: o.pat ?? 0, cup: 0.1 })); if (o.rib) b.set({ pat: 0 }, () => b.tube(ring3(0.047, 0.004, 26), 0.0052, o.rib, 6)); });
// 圍裙：貼著裙子的前片，下緣一排荷葉邊
export function apron(b, pr, a, c, o = {}) {
  const q = pr.filter((p) => p[1] <= (o.y1 ?? 0.17) + 1e-6 && p[1] >= (o.y0 ?? 0) - 1e-6).map((p) => [p[0] + 0.0055, p[1], p[2] * 0.6]), n = 24, last = q[q.length - 1], k = C(c); b.at(S(1, 1, FLAT), () => {
    b.set({ pat: o.pat ?? 1, trans: 0.3 }, () => b.lathe(q, n, (t, v) => mix(k, lighten(k, 0.4), smooth(0.36, 0.5, Math.abs(v - 0.5))), { hard: false, arc: a * 2, a0: FR - a, flute: 13, fluteA: 0.05 })); b.set({ trans: 0.35 }, () => { const m = o.m || 9; for (let i = 0; i < m; i++) { const t = lerp(-a, a, (i + 0.5) / m), R = last[0] * (1 + 0.05 * last[2] * Math.cos((FR + t) * 13)); b.at(M(RY(-t * -1), T(0, last[1], R)), () => b.petal({ phi: PI / 2, L: o.fl || 0.026, W: ((2 * a * last[0]) / m) * 0.62, prof: P.round, tilt: 2.6, bend: -0.2, c0: darken(k, 0.02), c1: lighten(k, 0.4), nu: 4, nv: 4, pat: 0 })); } });
  });
}
// 裙子上一朵朵貼上去的小花（y0–y1 之間三排錯開）
export function sewn(b, pr, cs, y0, y1, o = {}) { const rows = o.rows || 3, n = o.n || 11, a1 = o.a || PI; for (let k = 0; k < rows; k++) for (let i = 0; i < n; i++) { const a = -a1 + ((i + (k % 2) * 0.5 + 0.25) / n) * 2 * a1, c = C(cs[(i + k * 2) % cs.length]), R = (o.R || 0.0098) * (i % 2 ? 0.82 : 1.05); b.at(M(onBody(pr, a, lerp(y0, y1, rows < 2 ? 0.5 : k / (rows - 1)), 0.0045), RX(PI / 2)), () => { b.set({ trans: 0.2 }, () => b.ring(5, { phi: i, L: R, W: R * 0.52, prof: P.round, tilt: 1.4, bend: -0.2, r0: 0, c0: darken(c, 0.06), c1: lighten(c, 0.2), nu: 2, nv: 2, pat: 0 })); b.set({ pat: 0 }, () => b.ball(0, R * 0.12, 0, R * 0.22, '#f1cd84', { nu: 3, nv: 5 })); }); } }
// 腰帶與背後的蝴蝶結
export const sash = (b, y, r, c, o = {}) => { b.at(S(1, 1, FLAT), () => b.set({ pat: 0, trans: 0.1 }, () => b.lathe([[r + 0.004, y - 0.0085], [r + 0.0075, y], [r + 0.004, y + 0.0085]], 40, c, { hard: false }))); if (o.bow !== false) b.at(M(T(0, y, -(r + 0.008) * FLAT), RY(PI)), () => ribbonBow(b, o.s || 0.075, c, { tail: 1.1 })); };
// 蝴蝶結：兩個胖胖的圈＋中間的結＋飄帶。正面朝 +Z，s 是總寬的一半左右
export function ribbonBow(b, s, c, o = {}) {
  const k = C(c), d = darken(k, 0.14), l = lighten(k, 0.22); b.set({ pat: o.pat ?? 0, trans: 0.2 }, () => { for (const q of [1, -1]) { b.surf(12, 6, (u, v) => { const a = lerp(-PI, PI, u), w = (v - 0.5) * 2, R = s * 0.5, x = q * (R * 0.98 + Math.cos(a) * R * 0.92), op = smooth(-1, 0.1, Math.cos(a)), y = w * s * (0.1 + 0.3 * op) + Math.sin(a) * s * 0.02, z = Math.sin(a) * s * 0.17 * op + s * 0.05; return [x, y, z, mix(d, l, op * 0.75 + 0.25 * Math.abs(w)), w, u]; }); if (o.tail) b.surf(6, 3, (u, v) => { const w = (v - 0.5) * 2, x = q * s * (0.06 + 0.5 * u * o.tail) + w * s * 0.13 * (0.7 + 0.5 * u), y = -s * (0.08 + 0.92 * u * o.tail) + (u > 0.99 ? (1 - Math.abs(w)) * s * 0.12 : 0) - w * q * s * 0.05; return [x, y, s * (0.03 + 0.05 * Math.sin(u * 5)), mix(d, l, u), w, u]; }); } b.at(S(0.9, 1.1, 0.8), () => b.ball(0, 0, s * 0.09, s * 0.155, l, { nu: 6, nv: 10 })); });
}
// 打開前襟的背心或外套（y0 下擺、gap 前面的開口）
export function vest(b, c, o = {}) {
  const pr = (o.pr || TORSO).filter((p) => p[1] >= (o.y0 ?? 0.1) - 1e-6 && p[1] < 0.268).map((p) => [p[0] + 0.0065, p[1], 0]).reverse(), g = o.gap ?? 0.35, k = C(c); if (o.hem) pr.push([pr[pr.length - 1][0] + (o.fl ?? 0.012), o.hem, 1]); b.at(S(1, 1, FLAT), () => { b.set({ pat: o.pat ?? 1, trans: 0.1 }, () => b.lathe(pr, 44, (t, v) => mix(k, lighten(k, 0.35), smooth(0.478, 0.5, Math.abs(v - 0.5))), { hard: false, arc: TAU - g * 2, a0: FR + g, flute: o.flute || 0, fluteA: 0.05 })); b.set({ pat: 0 }, () => { const e = o.edge || lighten(k, 0.45); for (const s of [1, -1]) b.tube(pr.map(([r, y]) => [Math.sin(s * g) * r, y, Math.cos(g) * r]), 0.0042, e, 5); const h = pr[pr.length - 1], N = 40, H = []; for (let i = 0; i <= N; i++) { const a = g + (i / N) * (TAU - 2 * g), R = h[0] * (1 + (o.flute ? 0.05 * h[2] * Math.cos((FR + a) * o.flute) : 0)); H.push([Math.sin(a) * R, h[1], Math.cos(a) * R]); } b.tube(H, 0.0042, e, 5); }); }); return pr;
}
export const buttons = (b, pr, ys, a = 0, c, R = 0.0062) => goldK(b, () => { for (const y of ys) b.at(onBody(pr, a, y, 0.004), () => b.at(S(1, 1, 0.6), () => b.ball(0, 0, 0, R, c || W.goldL, { nu: 5, nv: 9 }))); });
// 小領結
export const bowtie = (b, c, o = {}) => b.at(M(T(0, o.y ?? 0.246, o.z ?? 0.066), RX(-0.35)), () => ribbonBow(b, o.s || 0.052, c, o));
// 圍巾：脖子一圈，前面垂下兩段流蘇
export function scarf(b, c, c2, o = {}) {
  const k = C(c), l = C(c2), y = o.y ?? 0.262, R = o.R || 0.062; b.set({ pat: 0, trans: 0.05 }, () => { b.surf(30, 12, (u, v) => { const a = u * TAU, e = v * TAU, q = R + Math.cos(e) * 0.0165, st = Math.floor(u * 15) % 2; return [Math.sin(a) * q, y + Math.sin(e) * 0.0185 + 0.004 * Math.sin(a * 2), Math.cos(a) * q * 0.95, st ? l : k]; }); });
  for (const [x, L, rz, z] of o.tails || [[0.022, 0.105, 0.16, 0.078], [0.004, 0.075, -0.1, 0.083]]) b.at(M(T(x, y - 0.008, z), RZ(rz), RX(-0.16)), () => { b.set({ pat: 0, trans: 0.08 }, () => b.surf(12, 4, (u, v, i) => { const w = v * 2 - 1; return [w * 0.0165, -u * L, 0.004 * Math.sin(u * 5) + 0.0022 * (1 - w * w), Math.floor((i + 0.01) / 2) % 2 ? l : k]; })); b.set({ pat: 0 }, () => { for (let i = 0; i < 6; i++) b.tube([[lerp(-0.0145, 0.0145, i / 5), -L, 0.002], [lerp(-0.017, 0.017, i / 5), -L - 0.0155, 0.003]], 0.0014, i % 2 ? l : k, 3); }); });
}
// 披肩：從肩膀垂下的荷葉披肩
export function shawl(b, c, o = {}) {
  const k = C(c), g = o.gap ?? 0.16, pr = [[0.046, 0.27, 0], [0.074, 0.252, 0.2], [0.098, 0.222, 0.7], [0.112, 0.19, 1], [0.118, o.y0 ?? 0.165, 1.2]], n = 14; b.at(S(1, 1, 0.94), () => { b.set({ pat: o.pat ?? PAT.crepe, trans: 0.3 }, () => b.lathe(pr, 84, (t) => mix(k, lighten(k, 0.25), t), { hard: false, arc: TAU - g * 2, a0: FR + g, flute: n, fluteA: 0.055 })); const h = pr[4], m = 34; b.set({ trans: 0.4 }, () => { for (let i = 0; i < m; i++) { const a = g + ((i + 0.5) / m) * (TAU - 2 * g), R = h[0] * (1 + 0.066 * Math.cos((FR + a) * n)); b.at(M(RY(a), T(0, h[1] + 0.002, R)), () => b.petal({ phi: PI / 2, L: o.fr || 0.021, W: 0.0125, prof: P.round, tilt: 2.62, bend: -0.2, c0: o.lace || '#fff8f0', c1: '#ffffff', nu: 3, nv: 2, pat: 0 })); } }); });
}

// ---- 帽子與眼鏡 ----
export function glasses(b, at, a, e, R, c = W.gold) { goldK(b, () => { const P0 = []; for (const q of [1, -1]) { b.at(at(q * a, e, 1.07), () => b.tube([...Array(23)].map((_, i) => { const t = (i / 22) * TAU; return [Math.cos(t) * R, Math.sin(t) * R, 0]; }), R * 0.085, c, 6)); const m = at(q * a, e, 1.07), v = new V3(-q * R, R * 0.12, 0).applyMatrix4(m); P0.push([v.x, v.y, v.z]); } const m = [(P0[0][0] + P0[1][0]) / 2, (P0[0][1] + P0[1][1]) / 2 + R * 0.22, Math.max(P0[0][2], P0[1][2]) + R * 0.14]; b.tube(bez(P0[0], [P0[0][0], m[1], m[2]], [P0[1][0], m[1], m[2]], P0[1], 8), R * 0.075, c, 5); }); }
// 戴在頭上的一圈小花
export function wreath(b, at, o = {}) {
  const n = o.n || 13, cs = o.c || ['#f3bcc4', '#fdf0dc', '#cfc0ea', '#f7dc9c', '#fbe0da']; for (let i = 0; i < n; i++) { const t = lerp(-1, 1, i / (n - 1)), a = t * (o.a || 1.75), e = (o.e ?? 0.95) - 0.1 * t * t; b.at(M(at(a, e, 1.02), RZ(i)), () => b.at(RX(PI / 2), () => { const R = (o.R || 0.021) * (i % 2 ? 0.8 : 1.05), k = C(cs[i % cs.length]); b.set({ trans: 0.4 }, () => { b.ring(6, { L: R, W: R * 0.55, prof: P.round, tilt: 1.25, bend: 0.1, cup: 0.2, c0: darken(k, 0.05), c1: lighten(k, 0.25), nu: 4, nv: 4, pat: 0 }); if (i % 2 === 0) b.ring(5, { phi: 0.5, L: R * 0.66, W: R * 0.42, prof: P.round, tilt: 0.8, bend: -0.2, y0: R * 0.05, c0: darken(k, 0.08), c1: lighten(k, 0.1), nu: 3, nv: 2, pat: 0 }); }); bead(b, 0, R * 0.22, 0, R * 0.17, '#f1cd84'); })); if (i % 2 === 0) for (const s of [1, -1]) b.at(M(at(a, e, 1.0), RZ(s * 1.2 + t)), () => b.petal({ phi: FR, L: 0.036, W: 0.0095, prof: P.leaf, tilt: -0.35, bend: -0.3, c0: '#a5bd96', c1: '#c6d8b1', nu: 4, nv: 2, pat: 0 })); }
}

// ---- 小花、葉子、腮紅、毛皮 ----
export const daisy = (b, R, c = '#fffaf2', n = 9) => { b.set({ trans: 0.4 }, () => b.ring(n, { L: R, W: R * 0.27, prof: P.strap, tilt: 1.32, r0: R * 0.12, c0: darken(C(c), 0.04), c1: lighten(C(c), 0.2), nu: 3, nv: 2, pat: 0 })); b.set({ pat: 0 }, () => b.ball(0, R * 0.12, 0, R * 0.27, '#f1cd84', { nu: 4, nv: 8, sy: 0.7 })); };
export const rosy = (b, R, c) => { const k = C(c); b.set({ trans: 0.35 }, () => { b.ring(6, { L: R, W: R * 0.56, prof: P.round, tilt: 1.22, bend: -0.1, cup: 0.2, c0: darken(k, 0.05), c1: lighten(k, 0.25), nu: 4, nv: 4, pat: 0 }); b.ring(5, { phi: 0.5, L: R * 0.72, W: R * 0.46, prof: P.round, tilt: 0.78, bend: -0.25, y0: R * 0.05, c0: darken(k, 0.1), c1: lighten(k, 0.12), nu: 4, nv: 2, pat: 0 }); b.ring(4, { phi: 0.2, L: R * 0.5, W: R * 0.32, prof: P.round, tilt: 0.3, bend: -0.2, y0: R * 0.06, c0: darken(k, 0.14), c1: k, nu: 3, nv: 2, pat: 0 }); }); };
export const sprig = (b, L, c0 = '#a5bd96', c1 = '#c6d8b1') => b.petal({ phi: FR, L, W: L * 0.26, prof: P.leaf, tilt: -0.1, bend: -0.3, fold: 0.2, c0, c1, nu: 5, nv: 2, pat: 0 });
export const cheeks = (b, at, o = {}) => { for (const q of [1, -1]) blush(b, at(q * (o.a ?? 0.72), o.e ?? -0.26, o.k ?? 1), o.s || 0.0165, o.c); };
// 沿著路徑長滿往尾端倒的毛片（尾巴）
export function furry(b, p, wf, col, n, L, o = {}) {
  const r = rng('fur' + n), m = p.length - 1, up = new V3(0, 1, 0); b.set({ pat: 0, trans: 0.2 }, () => { for (let i = 0; i < n; i++) { const t = lerp(0.03, 0.97, (i + 0.5) / n), f = t * m, k = Math.min(m - 1, Math.floor(f)), q = f - k, A = p[k], B = p[k + 1], c = [0, 1, 2].map((j) => lerp(A[j], B[j], q)), d = new V3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize(), fr = new THREE.Matrix4().compose(new V3(...c), new THREE.Quaternion().setFromUnitVectors(up, d), new V3(1, 1, 1)), h = vary(col(clamp(t + r.s(0.02))), r, 0.04); b.at(fr, () => b.petal({ phi: i * GOLDEN, L: L * (0.85 + r() * 0.3), W: L * (o.w || 0.2), prof: P.flame, tilt: lerp(0.5, 0.12, t), bend: -0.35, r0: wf(t) * 0.74, c0: darken(h, 0.07), c1: lighten(h, 0.12), ce: lighten(h, 0.25), nu: 4, nv: 2, pat: 0 })); } });
}
// 貼著衣服繞一圈的背帶：y0 平均高度、amp 傾斜、ph 最高點的方向
export function strap(b, pr, y0, amp, ph, w, c) { const k = C(c), l = lighten(k, 0.25), n = 52, d = 0.0045, p = [...Array(n + 1)].map((_, i) => { const a = (i / n) * TAU, y = y0 + amp * Math.cos(a - ph); return [a, y]; }); b.at(S(1, 1, FLAT), () => b.set({ pat: 0 }, () => b.surf(n, 3, (u, v, i) => { const [a, y] = p[i], h = y + (v - 0.5) * w, R = radAt(pr, h)[0] + d; return [Math.sin(a) * R, h, Math.cos(a) * R, mix(k, l, v), v * 2 - 1, u]; }))); }

// ---- 刺蝟的刺、綿羊的毛 ----
// 在橢球上均勻取點，test(X, Y, Z) 通過的才長
export function sprout(at, n, test, fn, r) { for (let i = 0; i < n; i++) { const Y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - Y * Y), g = i * GOLDEN, X = Math.sin(g) * q, Z = Math.cos(g) * q; if (!test(X, Y, Z)) continue; fn(at(Math.atan2(X, Z), Math.asin(Y), 0.98), X, Y, Z, i); } }
export const spines = (b, at, n, L, test, cs, r) => b.set({ pat: 0, trans: 0.12 }, () => sprout(at, n, test, (m, X, Y, Z) => { const k = r(), c = mix(cs[0], cs[1], k); b.at(M(m, RZ(r.s(0.35))), () => b.petal({ phi: OUT, L: L * r.r(0.85, 1.15), W: L * 0.17, prof: P.lance, tilt: lerp(1.75, 0.62, smooth(-0.9, 0.9, Z)) + r.s(0.12), bend: 0.12, c0: c, cm: mix(c, cs[2], 0.35), c1: cs[2], ce: cs[2], nu: 3, nv: 2, pat: 0, fold: 0.35 })); }, r));
// 捲紙毛：一顆小球＋一條捲起來的紙
export const curls = (b, at, n, R, test, c, c2, r) => sprout(at, n, test, (m, X, Y, Z, i) => { const s = R * r.r(0.85, 1.15), k = mix(c, c2, r()); b.at(M(m, RZ(r() * TAU)), () => { b.set({ pat: 1, trans: 0.2 }, () => b.at(S(1, 1, 0.8), () => b.ball(0, 0, 0, s, k, { nu: 4, nv: 8 }))); if (Z > -0.25) b.at(T(0, 0, s * 0.8), () => b.set({ pat: 0, trans: 0.2 }, () => b.ribbon(spiral(0, 0, s * 0.62, s * 0.1, 0, (i % 2 ? 1 : -1) * 1.6, 15), s * 0.13, s * 0.34, darken(k, 0.05), '#ffffff'))); }); }, r);

// ---- 鳥類 ----
export const beak = (b, m, s, c, o = {}) => b.at(M(m, RX(PI / 2 + (o.dn ?? 0.3))), () => b.set({ pat: 0, glow: -0.35 }, () => b.at(S(o.w || 1, 1, o.h || 0.8), () => b.lathe([[s * 0.56, -s * 0.3], [s * 0.52, s * 0.1], [s * 0.34, s * 0.55], [0.0001, s * 1.02]], 14, (t) => mix(darken(C(c), 0.06), lighten(C(c), 0.18), t), { hard: false }))));
export const birdFeet = (b, c, o = {}) => { const x = o.x || 0.044, k = C(c); b.set({ pat: 0 }, () => { for (const q of [1, -1]) { b.tube([[q * x * 0.9, 0.09, 0], [q * x, 0.016, 0]], 0.0092, k, 8); b.at(M(T(q * x, 0.0105, 0.004), RY(q * 0.22)), () => { for (const a of [-0.5, 0, 0.5]) b.at(RY(a), () => orb(b, [0, 0, 0.026], [0.0105, 0.0095, 0.03], k, { nu: 7, nv: 10 })); orb(b, [0, -0.002, 0.022], [0.026, 0.0068, 0.024], lighten(k, 0.15), { nu: 6, nv: 12 }); orb(b, [0, 0, -0.008], [0.009, 0.0085, 0.014], k, { nu: 6, nv: 8 }); }); } }); };
// 翅膀：肩膀在原點、往下垂。q = ±1 左右
export function wing(b, q, c, c2, o = {}) {
  const L = o.L || 0.135, Wd = o.W || 0.046, k = C(c), l = C(c2); b.at(M(RY(q * (o.yaw || 0)), RZ(q * (o.out ?? 0.42)), RX(o.fwd ?? -0.2)), () => { b.set({ pat: 1, trans: 0.08 }, () => orb(b, [q * 0.003, -L * 0.4, 0], [0.0205, L * 0.5, Wd * 0.86], (X, Y) => mix(l, k, smooth(-0.95, 0.1, Y)), { nu: 12, nv: 18 })); if (o.plain) return;
    b.set({ trans: 0.25 }, () => { for (let j = 0; j < 3; j++) { const n = 5 - j; for (let i = 0; i < n; i++) { const t = i / (n - 1) - 0.5; b.at(M(T(q * (0.0135 + 0.0052 * j - Math.abs(t) * 0.012), -L * (0.68 - 0.21 * j), t * Wd * 1.25), RY((q * PI) / 2), RZ(PI + t * -q * 0.5)), () => b.petal({ phi: FR, L: L * (0.46 - Math.abs(t) * 0.16), W: Wd * 0.33, prof: P.egg, tilt: -0.04, bend: 0.22, cup: 0.25, c0: j === 1 ? mix(k, l, 0.25) : k, c1: mix(k, l, 0.55 + 0.2 * (j % 2)), ce: lighten(l, 0.3), nu: 5, nv: 4, pat: PAT.feather })); } } }); });
}
export const tailFan = (b, m, n, L, Wd, c, c2) => b.at(m, () => b.set({ trans: 0.25 }, () => { for (let i = 0; i < n; i++) { const t = n < 2 ? 0 : i / (n - 1) - 0.5; b.at(M(T(0, 0, -Math.abs(t) * 0.004), RZ(-t * 1.1)), () => b.petal({ phi: FR, L: L * (1 - Math.abs(t) * 0.25), W: Wd, prof: P.strap, tilt: 0, bend: 0.12, cup: 0.2, c0: c, c1: c2, nu: 6, nv: 4, pat: PAT.feather })); } }));
export { goldK, heartPts, starShape, ring3, bead, spiral, scallop, roundRect, shapeFrom, vary, GOLDEN, arc, bez };
