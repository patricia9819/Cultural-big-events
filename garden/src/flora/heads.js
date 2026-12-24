// 各種花頭：全部朝 +Y 開放；左右對稱花（蘭、三色堇……）以 +X 為上方
import * as THREE from 'three';
import { P, PAT, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, clamp, M, T, RX, RY, RZ, S, G, path, stem, bead, thread, leaf, disc, stamens, sepals, pod, bell, floret, onSphere, frame } from './kit.js';

// 讓花面朝 d、上方朝 up
export function face(p, d, up = [0, 1, 0], s = 1) {
  const y = new THREE.Vector3(...d).normalize(), x = new THREE.Vector3(...up); x.addScaledVector(y, -x.dot(y)); if (x.lengthSq() < 1e-6) x.set(1, 0, 0).addScaledVector(y, -y.x); x.normalize();
  const z = new THREE.Vector3().crossVectors(x, y); return new THREE.Matrix4().makeBasis(x.multiplyScalar(s), y.multiplyScalar(s), z.multiplyScalar(s)).setPosition(p[0], p[1], p[2]);
}

// 玫瑰：中心捲芯 → 外層翻捲
export function rose(b, o, r) {
  const R = o.R, op = o.open ?? 1, [ci, cm, co] = o.c, pat = o.pat ?? PAT.crepe, ex = o.ex || {};
  const lay = [
    { n: 3, L: 0.74, W: 0.3, t: 0.0, b: -0.06, r0: 0.05, tip: 0.1, w: 1, c: ci }, { n: 4, L: 0.78, W: 0.36, t: 0.08, b: -0.14, r0: 0.09, tip: 0.35, w: 1, c: ci },
    { n: 5, L: 0.82, W: 0.42, t: 0.26, b: -0.3, r0: 0.12, tip: 0.6, w: 1, c: cm }, { n: 5, L: 0.9, W: 0.5, t: 0.52, b: -0.36, r0: 0.14, tip: 0.85, w: 0.9, c: cm },
    { n: 5, L: 0.98, W: 0.58, t: 0.86, b: -0.36, r0: 0.15, tip: 1.1, w: 0.75, c: co }, { n: o.outer ?? 6, L: 1.04, W: 0.6, t: 1.24, b: -0.3, r0: 0.14, tip: 1.2, w: 0.5, c: co },
  ];
  b.set({ trans: o.trans ?? 0.42, glow: o.glow || 0 }, () => lay.forEach((l, j) => { for (let i = 0; i < l.n; i++) { const col = vary(l.c, r, 0.035); b.petal({ phi: (i / l.n) * TAU + j * 0.9 + r.s(0.08), L: R * l.L * (1 + r.s(0.04)), W: R * l.W, prof: P.broad, tilt: 0.04 + l.t * op + r.s(0.04), bend: l.b, bendP: 0.9, wrap: l.w, r0: R * l.r0, y0: -R * 0.03 * j, tip: l.tip * op + r.s(0.12), tipP: 4, edge: -0.12, c0: darken(col, 0.2), c1: lighten(col, 0.08), ce: lighten(col, 0.6), nu: 7, nv: 6, pat, ...ex }); } }));
  sepals(b, { L: R * 0.55, W: R * 0.12, tilt: 2.1, y0: -R * 0.12, bend: 0.5, c0: o.g?.[0] || G.sage[0], c1: o.g?.[1] || G.sage[1] });
  b.ball(0, -R * 0.14, 0, R * 0.17, o.g?.[0] || G.sage[0], { nu: 4, nv: 7 });
}

// 鬱金香：六瓣杯形
export function tulip(b, o, r) {
  const L = o.L, op = o.open ?? 0.35, W = o.W || L * 0.5;
  b.set({ trans: o.trans ?? 0.5, glow: o.glow || 0 }, () => {
    const q = { L, W, prof: o.prof || P.tulip, wrap: 0.92, bendP: 0.75, c0: o.c0, cm: o.cm, c1: o.c1, ce: o.ce, margin: o.margin, stripe: o.stripe, stripeA: 0.4, nu: 8, nv: 6, pat: o.pat ?? PAT.crepe, tip: o.tip ?? 0.15, ruf: o.ruf || 0, rufN: 2, ew: 0.8, saw: o.saw || 0 };
    b.ring(3, { ...q, W: W * 0.94, tilt: 0.98 + op * 0.35, bend: -1.28 - op * 0.05, r0: L * 0.05, phi: 0.5 }, r, { phi: 0.02, tilt: 0.03 }); b.ring(3, { ...q, L: L * 0.98, tilt: 1.1 + op * 0.42, bend: -1.32 - op * 0.05, r0: L * 0.055, y0: -L * 0.012, phi: 0.5 + PI / 3 }, r, { phi: 0.02, tilt: 0.03 });
  });
  stamens(b, { n: 6, L: L * 0.42, tilt: 0.22, ca: o.anther || '#6f5a66', cf: '#efe6c4', as: L * 0.028, asy: 2.6 }, r); b.set({ pat: 0 }, () => b.tube([[0, 0, 0], [0, L * 0.4, 0]], L * 0.045, '#d9ddb0', 6)); bead(b, 0, L * 0.42, 0, L * 0.06, '#e8e4b8', 0.6);
}

// 菊科：數圈舌狀花＋花心
export function rays(b, rings, r) { b.set({ trans: 0.45 }, () => rings.forEach((q) => b.ring(q.n, { prof: P.strap, tilt: 1.4, bend: 0.12, nu: 5, nv: 4, pat: 1, cup: 0.1, ...q }, r, q.jit || { phi: 0.05, tilt: 0.06, L: 0.06, bend: 0.1 }))); }

// 大理花：費氏螺旋排列的捲瓣
export function dahlia(b, o, r) {
  const R = o.R, n = o.n || 84, op = o.open ?? 1; const cs = o.c;
  b.set({ trans: 0.4 }, () => {
    for (let i = 0; i < n; i++) {
      const k = i / n, a = i * GOLDEN, kk = Math.pow(k, 0.85), c = k < 0.5 ? mix(cs[0], cs[1], k * 2) : mix(cs[1], cs[2], k * 2 - 1);
      b.set({ glow: o.glow ? o.glow(k) : 0 }, () => b.petal({ phi: a, L: R * lerp(1, 0.24, kk) * (1 + r.s(0.03)), W: R * lerp(0.185, 0.085, k), prof: o.prof || P.drop, tilt: lerp(1.78, 0.06, Math.pow(k, 0.8)) * op, bend: lerp(-0.42, -0.35, k), bendP: 1, cup: lerp(0.75, 0.9, k), wrap: 0.3, r0: R * lerp(0.13, 0.015, k), y0: R * lerp(-0.05, 0.2, Math.pow(k, 0.7)), c0: darken(c, 0.24), c1: vary(o.tipc ? mix(c, o.tipc, 0.45) : lighten(c, 0.16), r, 0.03), nu: 5, nv: 4, pat: o.pat ?? 1, tip: o.tip || 0 }));
    }
  });
  sepals(b, { n: 8, L: R * 0.4, W: R * 0.1, tilt: 1.95, y0: -R * 0.1, bend: 0.3 }); b.ball(0, -R * 0.12, 0, R * 0.18, G.sage[0], { nu: 3, nv: 7 });
}

// 洋牡丹：一層層緊密包覆
export function ranunculus(b, o, r) {
  const R = o.R, rings = o.rings || 8, op = o.open ?? 1;
  b.set({ trans: 0.45 }, () => { for (let j = 0; j < rings; j++) { const k = j / (rings - 1), n = Math.round(lerp(8, 5, k)), c = o.ringC ? o.ringC(j, k) : mix(o.c[0], o.c[1], k); b.ring(n, { phi: j * 0.41, L: R * lerp(1.02, 0.36, k), W: R * lerp(0.5, 0.2, k), prof: P.round, tilt: lerp(1.52, 0.2, Math.pow(k, 0.8)) * op, bend: lerp(-0.95, -0.55, k), bendP: 0.85, wrap: 0.85, r0: R * lerp(0.12, 0.05, k), y0: R * lerp(-0.06, 0.16, k), c0: darken(c, o.dk ?? 0.2), c1: lighten(c, 0.1), ce: lighten(C(c), 0.65), nu: 6, nv: 4, tip: 0.12 }, r, { tilt: 0.05, phi: 0.05, L: 0.03 }); } });
  if (o.center !== null) b.set({ pat: 0 }, () => { b.ball(0, R * 0.24, 0, R * 0.12, o.center || '#c6cf9b', { nu: 4, nv: 8 }); for (let i = 0; i < 9; i++) bead(b, Math.cos(i * GOLDEN) * R * 0.07, R * 0.34, Math.sin(i * GOLDEN) * R * 0.07, R * 0.026, '#dfe2b4', 1.4); });
  sepals(b, { L: R * 0.42, W: R * 0.12, tilt: 2.0, y0: -R * 0.1 });
}

// 芍藥：外層大碗瓣＋內層蓬鬆皺瓣
export function peony(b, o, r) {
  const R = o.R, [co, cm, ci] = o.c, op = o.open ?? 1;
  b.set({ trans: 0.48, glow: o.glow || 0 }, () => { const pat = o.pat ?? 1;
    b.ring(8, { L: R * 1.05, W: R * 0.52, prof: P.round, tilt: 1.5 * op, bend: -0.55, wrap: 0.35, cup: 0.32, ruf: 0.02, rufN: 1.6, r0: R * 0.1, y0: -R * 0.06, c0: darken(co, 0.12), c1: co, nu: 7, nv: 6, notch: 0.07, nW: 0.3, pat }, r, { tilt: 0.1, L: 0.05 });
    b.ring(8, { L: R * 0.95, W: R * 0.46, prof: P.round, tilt: 1.16 * op, bend: -0.62, wrap: 0.4, cup: 0.36, ruf: 0.025, r0: R * 0.09, phi: 0.4, c0: darken(co, 0.12), c1: mix(co, cm, 0.4), nu: 6, nv: 6, notch: 0.1, nW: 0.3, pat }, r, { tilt: 0.12, L: 0.06 });
    const n = o.inner ?? 34; for (let i = 0; i < n; i++) { const k = i / n, c = vary(mix(cm, ci, Math.pow(k, 0.7)), r, 0.05); b.petal({ phi: i * GOLDEN, L: R * lerp(0.82, 0.5, k) * (1 + r.s(0.1)), W: R * lerp(0.28, 0.17, k), prof: P.round, tilt: lerp(0.98, 0.06, k) * op + r.s(0.12), bend: -0.5 + r.s(0.15), r0: R * lerp(0.1, 0.03, k), y0: R * lerp(0.0, 0.1, k), cup: 0.35, ruf: 0.045, rufN: 2.2, notch: 0.16, nW: 0.35, tip: r.r(-0.1, 0.5), c0: darken(c, 0.18), c1: lighten(c, 0.12), nu: 5, nv: 4, pat }); }
  });
  if (o.gold) stamens(b, { n: 14, L: R * 0.5, tilt: 0.32, ca: '#e9c983', as: R * 0.028, w: R * 0.008 }, r);
  sepals(b, { L: R * 0.42, W: R * 0.16, prof: P.round, tilt: 2.0, y0: -R * 0.1, bend: -0.3 });
}

// 山茶：層層覆瓦的重瓣
export function camellia(b, o, r) {
  const R = o.R, n = o.n || 56, op = o.open ?? 1; b.set({ trans: 0.4 }, () => { for (let i = 0; i < n; i++) { const k = i / n, a = i * (TAU / 6) + Math.floor(i / 6) * 0.32, c = mix(o.c[0], o.c[1], k); b.petal({ phi: a, L: R * lerp(1, 0.26, Math.pow(k, 0.8)), W: R * lerp(0.4, 0.13, k), prof: P.round, tilt: lerp(1.52, 0.1, Math.pow(k, 1.05)) * op, bend: lerp(-0.28, -0.55, k), cup: 0.22, wrap: 0.35, r0: R * lerp(0.1, 0.01, k), y0: R * lerp(-0.05, 0.13, k), notch: 0.07, nW: 0.22, c0: darken(c, 0.16), c1: c, ce: o.ce || lighten(C(c), 0.7), ew: 0.85, nu: 5, nv: 4, tip: 0.1 }); } }); sepals(b, { n: 6, L: R * 0.3, W: R * 0.14, prof: P.round, tilt: 1.9, y0: -R * 0.08, bend: -0.4 });
}

// 罌粟：四片皺紙瓣、深色花斑、蒴果花心
export function poppy(b, o, r) {
  const R = o.R, op = o.open ?? 1, c = o.c, n = o.n || 2; const q = { L: R * 1.02, W: R * (o.w ?? 0.8), prof: P.shell, flatTip: true, bend: -0.34, cup: 0.3, wrap: 0.3, ruf: 0.034, rufN: 1.5, c0: o.blotch || c, cm: mix(o.blotch || c, c, 0.92), c1: lighten(C(c), 0.16), gp: o.gp || 0.62, nu: 8, nv: 8, r0: R * 0.05, pat: o.pat ?? 1, ew: 0.7, arcTip: 0.3 };
  b.set({ trans: o.trans ?? 0.6 }, () => { b.ring(n, { ...q, tilt: 1.32 * op, y0: -R * 0.03, phi: 0.2 }, r, { phi: 0.06, tilt: 0.06 }); b.ring(n, { ...q, L: R * 0.94, tilt: 1.08 * op, phi: 0.2 + PI / n }, r, { phi: 0.06, tilt: 0.06 }); if (o.extra) b.ring(n, { ...q, L: R * 0.82, W: q.W * 0.85, tilt: 0.86 * op, phi: 0.7 }, r); });
  if (o.pod !== null) pod(b, { r: R * 0.15, h: R * 0.27, c: o.pod || '#b7c39a', cap: '#d8dcb6', rays: o.podRay || '#6d5a66' });
  stamens(b, { n: o.sn || 26, L: R * 0.36, tilt: 0.92, jt: 0.32, ca: o.anther || '#5a4a58', cf: o.fil || '#7a6472', as: R * 0.03, w: R * 0.007, r0: R * 0.1 }, r); if (o.sn2) stamens(b, { n: o.sn2, L: R * 0.28, tilt: 0.6, jt: 0.25, ca: o.anther, cf: o.fil, as: R * 0.03, w: R * 0.007, r0: R * 0.08 }, r);
}

// 百合：六片反捲尖瓣、長花絲
export function lily(b, o, r) {
  const R = o.R, op = o.open ?? 1; const q = { L: R * 1.32, W: R * 0.27, prof: P.point, tilt: 0.42 * op + 0.08, bend: 1.62 * op, bendP: 1.5, fold: 0.18, cup: 0.1, ruf: 0.016, rufN: 2.4, r0: R * 0.05, c0: o.c0, cm: o.cm, c1: o.c1, stripe: o.stripe, stripeK: 40, stripeA: 0.6, nu: 9, nv: 6, pat: o.pat ?? PAT.speck, ce: o.ce };
  b.set({ trans: o.trans ?? 0.6, glow: o.glow || 0 }, () => { b.ring(3, { ...q, W: R * 0.23, phi: 0 }, r, { phi: 0.03, tilt: 0.04 }); b.ring(3, { ...q, W: R * 0.32, L: R * 1.27, phi: PI / 3, y0: R * 0.01 }, r, { phi: 0.03, tilt: 0.04 }); });
  stamens(b, { n: 6, L: R * 0.92, tilt: 0.22, bend: 0.5, ca: o.anther || '#b9785e', cf: '#dfe3bc', as: R * 0.045, asy: 2.2, w: R * 0.011, seg: 4 }, r); thread(b, [[0, 0, 0], [R * 0.02, R * 0.5, 0], [R * 0.06, R * 1.02, 0]], R * 0.017, '#d3dbae'); bead(b, R * 0.06, R * 1.03, 0, R * 0.05, '#c7a9b4', 0.6);
}

// 水仙
export function daffodil(b, o, r) {
  const R = o.R; b.set({ trans: 0.5 }, () => { const q = { L: R, W: R * 0.36, prof: P.tulip, tilt: 1.48, bend: 0.12, cup: 0.14, c0: o.c0, c1: o.c1, nu: 7, nv: 6, r0: R * 0.08, tip: 0.2 }; b.ring(3, { ...q, y0: -R * 0.02 }, r); b.ring(3, { ...q, W: R * 0.32, phi: PI / 3 }, r); });
  bell(b, { R: R * 0.32, L: R * 0.56, lobes: 12, ld: 0.1, flare: 0.34, neck: 0.62, belly: 0.8, c0: darken(o.cc, 0.14), c1: o.cc, lip: lighten(C(o.cc), 0.4), sv: 3, nu: 6 }); stamens(b, { n: 6, L: R * 0.36, tilt: 0.16, ca: '#ecd28a', as: R * 0.03, r0: R * 0.03 }, r); b.ball(0, -R * 0.14, 0, R * 0.12, G.sage[1], { nu: 4, nv: 7, sy: 1.4 });
}

// 鳶尾：三旗瓣直立、三垂瓣下彎
export function iris(b, o, r) {
  const R = o.R; b.set({ trans: 0.55, glow: o.glow || 0 }, () => {
    b.ring(3, { L: R * 1.12, W: R * 0.42, prof: P.spoon, tilt: 1.12, bend: 1.75, bendP: 1.15, r0: R * 0.04, ruf: 0.05, rufN: 2, c0: o.fall[0], cm: o.fall[1], c1: o.fall[2], nu: 10, nv: 6, pat: o.pat ?? PAT.rays, notch: o.notch || 0, nW: 0.35, dense: 1.2, phi: o.phi || 0, gp: 0.8 }, r, { tilt: 0.05 });
    b.ring(3, { L: R * 1.05, W: R * 0.4, prof: P.spoon, tilt: 0.62, bend: -1.05, bendP: 0.9, r0: R * 0.04, ruf: 0.045, rufN: 2, c0: o.std[0], c1: o.std[1], nu: 9, nv: 6, pat: o.pat2 ?? PAT.crepe, phi: (o.phi || 0) + PI / 3, cup: 0.3 }, r, { tilt: 0.05 });
    b.ring(3, { L: R * 0.5, W: R * 0.13, prof: P.strap, tilt: 1.02, bend: 0.35, r0: R * 0.03, y0: R * 0.05, c0: o.std[0], c1: lighten(C(o.std[1]), 0.2), nu: 4, nv: 2, phi: o.phi || 0, notch: 0.25, nW: 0.3 });
  });
  for (let i = 0; i < 3; i++) { const a = (o.phi || 0) + (i / 3) * TAU; for (let j = 0; j < 6; j++) { const t = 0.16 + j * 0.07, d = R * (0.08 + t * 1.0), y = R * (0.33 * t * 1.6 - 1.05 * t * t); bead(b, Math.cos(a) * d + r.s(R * 0.012), y + R * 0.035, Math.sin(a) * d + r.s(R * 0.012), R * 0.032, o.beard || '#ecc985', 1.3); } }
  b.set({ pat: 0 }, () => b.tube([[0, -R * 0.35, 0], [0, 0, 0]], (t) => R * lerp(0.05, 0.075, t), G.lime[0], 6)); b.set({ trans: 0.3 }, () => b.ring(2, { L: R * 0.62, W: R * 0.14, prof: P.egg, tilt: 0.24, bend: -0.2, y0: -R * 0.5, c0: G.sage[0], c1: G.lime[1], nu: 4, nv: 2, wrap: 0.7 }));
}

// 三色堇：小臉
export function pansy(b, o, r) {
  const R = o.R; const q = { prof: P.round, bend: 0.12, cup: -0.06, ruf: 0.016, rufN: 1.4, r0: R * 0.04, nu: 6, nv: 6, pat: PAT.crepe };
  b.set({ trans: 0.45 }, () => {
    for (const s of [1, -1]) b.petal({ ...q, phi: s * 0.46, L: R * 1.0, W: R * 0.56, tilt: 1.62, y0: -R * 0.07 + s * R * 0.012, c0: darken(o.up, 0.15), c1: o.up }); for (const s of [1, -1]) b.petal({ ...q, phi: s * 1.72, L: R * 0.88, W: R * 0.5, tilt: 1.5, y0: -R * 0.02, c0: o.face, c1: o.low, pat: PAT.rays, margin: o.margin }); b.petal({ ...q, phi: PI, L: R * 0.94, W: R * 0.66, tilt: 1.42, notch: 0.12, nW: 0.32, c0: o.face, c1: o.low, pat: PAT.rays, margin: o.margin });
    const bl = { prof: P.fan, flatTip: true, bend: 0.05, teeth: 0.2, teethN: 5, nu: 4, nv: 8, pat: 0, c0: o.dark, c1: o.dark, ew: 0, r0: R * 0.03 }; for (const s of [1, -1]) b.petal({ ...bl, phi: s * 1.72, L: R * 0.46, W: R * 0.2, tilt: 1.5, y0: R * 0.022 }); b.petal({ ...bl, phi: PI, L: R * 0.52, W: R * 0.3, tilt: 1.42, y0: R * 0.03 });
  });
  bead(b, 0, R * 0.08, 0, R * 0.1, '#f0d58c', 0.8); for (const s of [1, -1]) b.petal({ phi: s * 1.2, L: R * 0.17, W: R * 0.05, prof: P.strap, tilt: 1.2, y0: R * 0.06, c0: '#fff9ec', c1: '#fff9ec', nu: 2, nv: 2, pat: 0 });
}

// 香豌豆：旗瓣高高立起（內側朝向觀賞者），兩片翼瓣往前合攏
export function sweetpea(b, o) {
  const R = o.R; b.set({ trans: 0.6 }, () => {
    b.petal({ phi: 0, L: R * 1.12, W: R * 0.88, prof: P.shell, flatTip: true, arcTip: 0.24, tilt: 1.72, bend: -0.5, bendP: 1.2, notch: 0.14, nW: 0.2, ruf: 0.05, rufN: 1.6, cup: 0.1, c0: lighten(C(o.c), 0.5), c1: o.c, nu: 7, nv: 8, y0: -R * 0.06 });
    for (const s of [1, -1]) b.petal({ phi: PI - s * 0.5, L: R * 0.78, W: R * 0.38, prof: P.shell, flatTip: true, arcTip: 0.3, tilt: 0.62, bend: 0.62, cup: 0.5, ruf: 0.03, c0: '#fdf6ee', c1: o.c2, nu: 6, nv: 6, y0: R * 0.02 });
    b.petal({ phi: PI, L: R * 0.52, W: R * 0.2, prof: P.egg, tilt: 0.42, bend: -0.35, cup: 0.9, c0: '#fdf6ee', c1: '#fbeedd', nu: 4, nv: 4, y0: R * 0.04 });
  }); b.ball(0, -R * 0.1, 0, R * 0.14, G.lime[0], { nu: 3, nv: 6 }); sepals(b, { L: R * 0.3, W: R * 0.07, tilt: 1.0, y0: -R * 0.14, bend: 0.6 });
}

// 矢車菊：外圈喇叭小花、鱗片總苞
export function cornflower(b, o, r) {
  const R = o.R, g = G.sage; b.set({ trans: 0.4 }, () => {
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + r.s(0.06), th = 1.12 + r.s(0.1); b.at(M(RY(-a), T(R * 0.12, R * 0.05, 0), RZ(-th)), () => { b.set({ pat: 0 }, () => b.tube([[0, 0, 0], [0, R * 0.42, 0]], (t) => R * lerp(0.035, 0.06, t), (t) => mix(lighten(C(o.c), 0.3), o.c, t), 5)); b.at(T(0, R * 0.4, 0), () => b.ring(6, { L: R * 0.46, W: R * 0.095, prof: P.point, tilt: 0.5, bend: 0.35, c0: o.c, c1: lighten(C(o.c), 0.28), nu: 3, nv: 2, r0: R * 0.045 }, r, { tilt: 0.1, phi: 0.1, L: 0.1 })); }); }
    for (let i = 0; i < 20; i++) { const a = i * GOLDEN, k = Math.sqrt(i / 20); b.petal({ phi: a, L: R * 0.4 * (1 + r.s(0.12)), W: R * 0.032, prof: P.point, tilt: 0.75 * k, bend: 0.4, y0: R * 0.05, c0: o.ci, c1: lighten(C(o.ci), 0.2), nu: 3, nv: 1, ew: 0 }); const L = R * 0.36, x = Math.sin(0.75 * k) * L; bead(b, Math.cos(a) * x, R * 0.05 + Math.cos(0.75 * k) * L, Math.sin(a) * x, R * 0.026, '#f2e2ee', 1.6); }
  });
  b.set({ pat: 0 }, () => b.lathe([[R * 0.05, -R * 0.42], [R * 0.17, -R * 0.33], [R * 0.21, -R * 0.18], [R * 0.16, 0], [R * 0.13, R * 0.06]], 10, (t) => mix(g[0], g[1], t), { hard: false })); for (let j = 0; j < 4; j++) b.ring(8, { phi: j * 0.39, L: R * 0.15, W: R * 0.06, prof: P.point, tilt: 0.35, bend: -0.3, r0: R * [0.14, 0.195, 0.2, 0.17][j], y0: R * (-0.36 + j * 0.1), c0: g[1], c1: mix(g[0], '#8b7a74', 0.4), nu: 2, nv: 2, pat: 0 });
}

// 荷包牡丹：+Y 為下垂方向
export function heartFlower(b, o) {
  const R = o.R; b.set({ trans: 0.55, pat: PAT.crepe }, () => { for (const s of [1, -1]) b.at(M(T(0, R * 0.62, s * R * 0.26), RX(s * 0.52), S(0.5, 1, 0.62)), () => b.ball(0, 0, 0, R * 0.68, o.c, { nu: 8, nv: 10, c2: lighten(C(o.c), 0.1), sy: 1.02 })); for (const s of [1, -1]) b.petal({ phi: s * PI / 2, L: R * 0.5, W: R * 0.15, prof: P.point, tilt: 0.42, bend: 2.0, y0: R * 1.08, r0: R * 0.05, c0: o.c, c1: lighten(C(o.c), 0.3), nu: 5, nv: 2 }); b.petal({ phi: 0, L: R * 0.66, W: R * 0.17, prof: P.drop, tilt: 0.1, bend: -0.1, y0: R * 1.02, cup: 0.6, c0: '#fffaf2', c1: '#fff7f0', nu: 4, nv: 4 }); b.petal({ phi: PI, L: R * 0.66, W: R * 0.17, prof: P.drop, tilt: 0.1, bend: -0.1, y0: R * 1.02, cup: 0.6, c0: '#fffaf2', c1: '#f6dfe4', nu: 4, nv: 4 }); });
}

// 耬斗菜：花瓣後方拖著長距
export function columbine(b, o, r) {
  const R = o.R; b.set({ trans: 0.55 }, () => { b.ring(5, { L: R * 1.02, W: R * 0.32, prof: P.point, tilt: 1.42, bend: 0.12, c0: o.c, c1: lighten(C(o.c), 0.18), nu: 6, nv: 4, r0: R * 0.06, fold: 0.1 }, r); b.ring(5, { phi: PI / 5, L: R * 0.56, W: R * 0.22, prof: P.round, tilt: 0.62, bend: 0.1, cup: 0.7, wrap: 0.4, c0: o.c2, c1: lighten(C(o.c2), 0.3), nu: 5, nv: 4, r0: R * 0.1 }, r);
    for (let i = 0; i < 5; i++) { const a = PI / 5 + (i / 5) * TAU, p = []; for (let j = 0; j <= 8; j++) { const t = j / 8, q = R * (0.18 + 0.3 * Math.sin(t * 2.1)), y = -R * 1.05 * t; p.push([Math.cos(a) * (q - t * t * R * 0.16), y + (t > 0.8 ? (t - 0.8) * R * 0.4 : 0), Math.sin(a) * (q - t * t * R * 0.16)]); } b.tube(p, (t) => R * lerp(0.13, 0.022, Math.pow(t, 0.7)), (t) => mix(o.c, darken(o.c, 0.12), t), 6); bead(b, ...p[8], R * 0.045, o.c); } });
  stamens(b, { n: 14, L: R * 0.72, tilt: 0.14, jt: 0.12, ca: '#eccd84', as: R * 0.035, w: R * 0.01 }, r);
}

// 鐵線蓮
export function clematis(b, o, r) {
  const R = o.R, n = o.n || 8; b.set({ trans: 0.5 }, () => { b.ring(n / 2, { L: R, W: R * 0.32, prof: P.tulip, tilt: 1.5, bend: 0.16, cup: -0.1, c0: o.c0, c1: o.c1, stripe: o.stripe, stripeK: 18, stripeA: 0.75, nu: 8, nv: 6, r0: R * 0.05, ruf: 0.016, y0: -R * 0.02, tip: 0.35 }, r); b.ring(n / 2, { phi: TAU / n, L: R * 0.98, W: R * 0.31, prof: P.tulip, tilt: 1.42, bend: 0.16, cup: -0.1, c0: o.c0, c1: o.c1, stripe: o.stripe, stripeK: 18, stripeA: 0.75, nu: 8, nv: 6, r0: R * 0.05, ruf: 0.016, tip: 0.35 }, r); });
  stamens(b, { n: 22, L: R * 0.34, tilt: 0.95, bend: -0.5, jt: 0.2, cf: '#fbf3e2', ca: '#b58aa6', as: R * 0.022, asy: 2.4, w: R * 0.013 }, r); stamens(b, { n: 9, L: R * 0.22, tilt: 0.3, cf: '#e9e6b9', ca: '#f3efcf', as: R * 0.018, w: R * 0.012 }, r);
}

// 洋桔梗：旋捲的荷葉邊杯
export function lisianthus(b, o, r) {
  const R = o.R, op = o.open ?? 1; b.set({ trans: 0.55 }, () => { for (let j = 0; j < 3; j++) b.ring(5, { phi: j * 0.5, L: R * (1.12 - j * 0.13), W: R * (0.6 - j * 0.08), prof: P.round, tilt: (0.86 - j * 0.26) * op + 0.05, bend: -0.42, bendP: 0.8, wrap: 0.85, tip: 0.95 * op, ruf: 0.03, rufN: 1.8, r0: R * 0.08, y0: j * R * 0.02, c0: o.c0, c1: o.c1, margin: o.margin, ce: o.margin ? lighten(C(o.margin), 0.2) : undefined, nu: 8, nv: 6 }, r, { tilt: 0.06 }); }); stamens(b, { n: 5, L: R * 0.42, tilt: 0.2, ca: '#ead08a', as: R * 0.04 }, r); bead(b, 0, R * 0.48, 0, R * 0.09, '#c4cf97', 0.7); sepals(b, { L: R * 0.7, W: R * 0.05, tilt: 1.1, bend: -0.2, y0: -R * 0.04 });
}

// 松蟲草：針墊花心＋荷葉小花
export function scabiosa(b, o, r) {
  const R = o.R; b.set({ trans: 0.5 }, () => { for (let j = 0; j < 2; j++) b.ring(9 - j, { phi: j * 0.36, L: R * (1 - j * 0.24), W: R * (0.3 - j * 0.05), prof: P.fan, flatTip: true, teeth: 0.24, teethN: 3, tilt: 1.42 - j * 0.24, bend: 0.1, ruf: 0.05, rufN: 1.5, c0: darken(o.c, 0.1), c1: lighten(C(o.c), 0.14), nu: 6, nv: 8, r0: R * 0.28, y0: j * R * 0.03 }, r, { tilt: 0.1, L: 0.06 }); });
  b.set({ pat: 0 }, () => b.ball(0, R * 0.02, 0, R * 0.36, darken(o.c, 0.06), { nu: 5, nv: 10, sy: 0.62, c2: lighten(C(o.c), 0.3) })); for (let i = 0; i < 44; i++) { const k = Math.sqrt((i + 0.5) / 44), a = i * GOLDEN, x = Math.cos(a) * k * R * 0.36, z = Math.sin(a) * k * R * 0.36, y = R * (0.02 + 0.24 * Math.sqrt(1 - k * k * 0.92)); thread(b, [[x, y, z], [x * 1.22, y + R * 0.13, z * 1.22]], R * 0.008, '#f3ecf3'); bead(b, x * 1.22, y + R * 0.14, z * 1.22, R * 0.024, i % 3 ? '#fdf7fb' : o.c); }
  sepals(b, { n: 9, L: R * 0.42, W: R * 0.05, tilt: 1.7, y0: -R * 0.06 });
}

// 朝顏：漏斗花，五道星形白紋
export function trumpet(b, o) {
  const R = o.R, L = o.L || R * 1.1, nu = 9, nv = 40, c = C(o.c), w = C(o.star || '#fffaf0'), v0 = b.count, i0 = b.idx.length;
  b.set({ trans: 0.62, pat: 0 }, () => { for (let i = 0; i <= nu; i++) { const u = i / nu, rr = R * (0.07 + 0.93 * Math.pow(u, 2.1)), y = L * (u < 0.75 ? u / 0.75 * 0.86 : 0.86 + 0.14 * Math.sin((u - 0.75) / 0.25 * PI / 2)) - (u > 0.9 ? (u - 0.9) * L * 0.3 : 0); for (let j = 0; j <= nv; j++) { const a = (j / nv) * TAU, st = Math.pow(Math.abs(Math.cos(a * 2.5)), 9), q = rr * (1 + 0.035 * Math.cos(a * 5) * u + 0.02 * u * Math.sin(a * 15)); let k = mix(w, c, smooth(0.26, 0.62, u)); k = mix(k, w, st * 0.75 * smooth(0.2, 0.5, u)); if (i === nu) k = lighten(k, 0.6); b.vert(Math.cos(a) * q, y, Math.sin(a) * q, k, Math.sin(a * 2.5), u); } } const m = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = v0 + i * m + j; b.quad(a, a + m, a + m + 1, a + 1); } b.smoothFrom(v0, i0); });
  thread(b, [[0, L * 0.2, 0], [0, L * 0.72, 0]], R * 0.02, '#fff7e2'); bead(b, 0, L * 0.74, 0, R * 0.06, '#f5e6b4'); sepals(b, { L: R * 0.4, W: R * 0.09, tilt: 0.35, bend: 0.3, y0: -R * 0.02 });
}

// 蝴蝶（蝶夢蘭與真正飛舞的蝴蝶共用）：+Y 為背面朝上，+X 為頭
export function butterfly(b, o) {
  const R = o.R, up = o.up ?? 0.5, c = C(o.c), c2 = C(o.c2), m = C(o.margin || darken(c2, 0.25)); const wing = (s, q) => b.petal({ phi: s * q.a, L: R * q.L, W: R * q.W, prof: q.p, tilt: PI / 2 - up * q.u, bend: -0.12, cup: 0.04, c0: q.c0, c1: q.c1, margin: m, marginA: 0.75, ce: lighten(m, 0.5), notch: q.n || 0, nW: 0.4, nu: 7, nv: 6, r0: R * 0.02, pat: o.pat ?? PAT.rays });
  b.set({ trans: 0.6, glow: o.glow || 0 }, () => { for (const s of [1, -1]) { wing(s, { a: 0.98, L: 1.12, W: 0.46, p: P.spoon, u: 1, c0: lighten(c, 0.4), c1: c, n: 0.04 }); wing(s, { a: 2.08, L: 0.86, W: 0.44, p: P.round, u: 0.85, c0: lighten(c2, 0.4), c1: c2, n: 0.1 }); b.set({ pat: 0 }, () => { const a = s * 0.95, d = R * 0.76, h = R * 0.76 * Math.sin(up); for (const [k, q] of [[1, 0.075], [0.72, 0.05]]) b.at(T(Math.cos(a) * d * k * Math.cos(up), h * k + R * 0.018, Math.sin(a) * d * k * Math.cos(up)), () => b.at(RX(-s * up * 0.8), () => b.disc(R * q, 0.002, '#fffaf0', 8))); }); } });
  b.set({ pat: 0 }, () => { b.at(RZ(-PI / 2), () => b.ball(0, 0, 0, R * 0.075, o.body || '#7d6b74', { nu: 6, nv: 6, sy: 4.4 })); b.ball(R * 0.36, R * 0.01, 0, R * 0.08, o.body || '#7d6b74', { nu: 4, nv: 6 }); for (const s of [1, -1]) { thread(b, [[R * 0.4, R * 0.04, s * R * 0.02], [R * 0.62, R * 0.17, s * R * 0.12], [R * 0.74, R * 0.2, s * R * 0.24]], R * 0.011, o.body || '#7d6b74'); bead(b, R * 0.75, R * 0.2, s * R * 0.25, R * 0.026, o.body || '#7d6b74'); } });
}

// 時光西番蓮：副花冠是錶盤，金色時針與分針
export function passion(b, o, r) {
  const R = o.R; b.set({ trans: 0.5 }, () => { b.ring(5, { L: R, W: R * 0.27, prof: P.tulip, tilt: 1.5, bend: 0.06, cup: 0.12, c0: '#f7efe2', c1: '#fbf5ea', nu: 6, nv: 4, y0: -R * 0.04, r0: R * 0.08 }, r); b.ring(5, { phi: PI / 5, L: R * 0.98, W: R * 0.26, prof: P.tulip, tilt: 1.42, bend: 0.06, cup: 0.12, c0: '#e9d6e2', c1: '#dcc3dc', nu: 6, nv: 4, y0: -R * 0.02, r0: R * 0.08 }, r); });
  b.set({ pat: 0, trans: 0.4 }, () => { const n = 60; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, k = 0.7 + r.s(0.025); b.petal({ phi: a, L: R * k, W: R * 0.014, prof: P.strap, tilt: 1.36 + r.s(0.04), bend: 0.12, r0: R * 0.1, y0: R * 0.02, c0: '#7e6a9a', cm: '#f8f1ee', c1: '#8f9fd0', nu: 4, nv: 1, ew: 0 }); } for (let i = 0; i < 36; i++) b.petal({ phi: (i / 36) * TAU, L: R * 0.3, W: R * 0.013, prof: P.strap, tilt: 0.95, bend: 0.2, r0: R * 0.1, y0: R * 0.04, c0: '#7e6a9a', c1: '#e7d3ea', nu: 2, nv: 1, ew: 0 }); });
  b.set({ pat: 0, glow: -1 }, () => { const gold = '#e2b96e'; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, L = i % 3 === 0 ? 0.11 : 0.06; b.at(M(RY(-a), T(R * (0.8 - L / 2), R * 0.2, 0)), () => b.box(R * L, R * 0.02, R * (i % 3 === 0 ? 0.034 : 0.022), gold, { bevel: R * 0.004 })); } const ringP = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; ringP.push([Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86]); } b.at(M(T(0, R * 0.2, 0), RX(-PI / 2)), () => b.ribbon(ringP, R * 0.022, R * 0.026, gold, '#f3d9a2', true)); });
  b.set({ pat: 0 }, () => { b.tube([[0, 0, 0], [0, R * 0.3, 0]], R * 0.045, '#d9dfb4', 7); b.ball(0, R * 0.33, 0, R * 0.075, '#c9d39e', { nu: 5, nv: 8 }); }); stamens(b, { n: 5, L: R * 0.24, tilt: 1.35, bend: 0.5, y0: R * 0.27, ca: '#ecce86', cf: '#dfe5bd', as: R * 0.05, asy: 0.6, w: R * 0.02 }, r);
}
// 錶針（獨立網格，會跟著真實時間轉）
export function clockHands(b, R, which) { b.set({ pat: 0, glow: -1 }, () => { const L = which === 'h' ? 0.4 : 0.62, W = which === 'h' ? 0.05 : 0.036, y = R * (which === 'h' ? 0.39 : 0.43); b.petal({ phi: 0, L: R * L, W: R * W, prof: P.leaf, tilt: PI / 2, y0: y, c0: '#cf9f58', c1: '#e6bf78', nu: 5, nv: 2, pat: 0 }); b.petal({ phi: PI, L: R * 0.12, W: R * W * 0.8, prof: P.round, tilt: PI / 2, y0: y, c0: '#cf9f58', c1: '#e6bf78', nu: 3, nv: 2, pat: 0 }); b.ball(0, y, 0, R * 0.045, '#e6bf78', { nu: 4, nv: 8 }); }); }

// 銀蓮花：深色絨心、一圈奶白暈
export function anemone(b, o, r) {
  const R = o.R, q = { prof: P.broad, bend: 0.05, cup: 0.24, ruf: 0.02, rufN: 1.5, r0: R * 0.06, c0: o.w || '#fbf3ee', cm: mix(o.w || '#fbf3ee', o.c, 0.7), c1: o.c, gp: 0.72, nu: 6, nv: 6 };
  b.set({ trans: 0.5 }, () => { b.ring(5, { ...q, L: R, W: R * 0.48, tilt: 1.38, y0: -R * 0.03 }, r); b.ring(5, { ...q, phi: PI / 5, L: R * 0.93, W: R * 0.45, tilt: 1.2 }, r); });
  b.set({ pat: 0 }, () => { b.ball(0, R * 0.07, 0, R * 0.17, o.dark, { nu: 5, nv: 10, sy: 0.72, c2: lighten(C(o.dark), 0.22) }); for (let i = 0; i < 26; i++) { const k = Math.sqrt((i + 0.5) / 26), a = i * GOLDEN; bead(b, Math.cos(a) * k * R * 0.15, R * (0.08 + 0.11 * Math.sqrt(1 - k * k)), Math.sin(a) * k * R * 0.15, R * 0.018, lighten(C(o.dark), 0.3)); } });
  stamens(b, { n: 26, L: R * 0.34, tilt: 1.02, jt: 0.22, ca: o.dark, cf: mix(o.dark, '#ffffff', 0.25), as: R * 0.028, w: R * 0.008, r0: R * 0.11 }, r);
}
// 飛燕草小花：五瓣、白色「蜜蜂」花心、往後翹的距
export function larkspur(b, o, r) {
  const R = o.R; b.set({ trans: 0.5 }, () => { b.ring(5, { phi: 0.63, L: R, W: R * 0.52, prof: P.round, tilt: 1.3, bend: 0.1, cup: 0.18, c0: lighten(C(o.c), 0.12), c1: o.c, nu: 3, nv: 2, pat: 1, r0: R * 0.08 }, r); b.ring(4, { L: R * 0.42, W: R * 0.2, prof: P.round, tilt: 0.7, cup: 0.3, c0: o.bee || '#fbf5ee', c1: '#fffaf4', nu: 2, nv: 2, pat: 0 }); });
  b.set({ pat: 0 }, () => b.tube([[0, 0, 0], [R * 0.2, -R * 0.5, 0], [R * 0.55, -R * 0.85, 0]], (t) => R * lerp(0.17, 0.03, t), (t) => mix(o.c, darken(C(o.c), 0.15), t), 5));
}
