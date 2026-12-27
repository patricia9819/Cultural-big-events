// 第七～九輯的奇想構件（一）：小動物、羽毛、點心與小東西
import * as THREE from 'three';
import * as K from './kit.js';
import * as H from './heads.js';
import * as Z from './heads3.js';
import { shapeFrom, arc, spiral, scallop, roundRect } from '../core/batch.js';
const { P, PAT, G, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, clamp, lerp, smooth, M, T, RX, RY, RZ, S, path, wrapPath, stem, thread, bead, leaf, stamens, sepals, floret, onSphere } = K;
const { stand, curve, GOLD, GOLD2, gold, foldStar, foldHeart, bow } = Z;

// ---- 共用 ----
// 花面座標（Y 朝觀眾）→ 立牌座標（X 右、Y 上、Z 朝觀眾）
export const UPR = stand([0, 0, 0], [0, 1, 0], 1, [1, 0, 0]);
// 立牌座標裡，讓花瓣的軸朝向觀眾
export const front = (b, fn) => b.at(RX(PI / 2), fn);
export const INK = '#6b564e';
const V3 = THREE.Vector3, _a = new V3(), _d = new V3(), _n = new V3(), _u = new V3();
const sc = (L, k) => L.map((q) => q.map((v) => v * k));
P.oak = (t) => (0.3 + 0.7 * Math.sin(PI * Math.min(1, Math.pow(t, 0.85) * 0.9 + 0.04))) * (0.77 + 0.23 * Math.cos(t * TAU * 3.4 + 0.4));
P.petal5 = K.prof(0.7, 0.18, 3, 2);

// 眼睛：dot 圓滾滾、sleep 睡著、smile 瞇瞇眼
export function eyes(b, x, y, z, s, kind = 'dot', c = INK) {
  for (const q of [1, -1]) {
    if (kind === 'dot') { b.set({ pat: 0, trans: 0, glow: -0.55 }, () => b.at(M(T(q * x, y, z), S(1, 1.16, 0.72)), () => b.ball(0, 0, 0, s, c, { nu: 5, nv: 9 }))); b.set({ pat: 0, glow: 0.12 }, () => b.ball(q * x + s * 0.3, y + s * 0.44, z + s * 0.56, s * 0.3, '#ffffff', { nu: 3, nv: 5 })); }
    else { const up = kind === 'smile', A = up ? arc(q * x, y - s * 0.7, s * 1.45, 0.42, PI - 0.42, 9, s * 1.35) : arc(q * x, y + s * 0.7, s * 1.45, PI + 0.42, TAU - 0.42, 9, s * 1.25); b.set({ pat: 0, trans: 0 }, () => { b.tube(A.map(([X, Y]) => [X, Y, z - Math.abs(X - q * x) * 0.22 * q * Math.sign(X - q * x || 1)]), s * 0.27, c, 4); if (!up) for (const k of [0.75, 0.45]) { const e = A[q > 0 ? Math.round((A.length - 1) * k) : Math.round((A.length - 1) * (1 - k))]; b.tube([[e[0], e[1], z], [e[0] + q * s * 0.45, e[1] - s * 0.6, z + s * 0.1]], s * 0.15, c, 3); } }); }
  }
}
export const blush = (b, x, y, z, s, c = '#f1aca6') => b.set({ pat: 0, trans: 0 }, () => { for (const q of [1, -1]) b.at(M(T(q * x, y, z), RY(q * 0.5), S(1, 0.72, 0.3)), () => b.ball(0, 0, 0, s, c, { nu: 4, nv: 8 })); });
// 一球毛茸茸的穗（兔尾草、尾巴尖）
export function tuft(b, R, Hh, c0, c1, r, n = 56) { b.set({ pat: 0, trans: 0.25 }, () => b.at(T(0, Hh * 0.5, 0), () => b.at(S(1, Hh / R / 2, 1), () => b.ball(0, 0, 0, R * 0.72, c0, { nu: 5, nv: 8, c2: c1 })))); b.set({ trans: 0.45 }, () => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, q = R * 0.66 * Math.sin(PI * Math.min(0.97, t * 0.94 + 0.05)), k = mix(c0, c1, t); b.petal({ phi: i * GOLDEN, L: Hh * 0.36, W: R * 0.11, prof: P.flame, tilt: lerp(1.0, 0.1, t) + r.s(0.15), bend: -0.35, r0: q, y0: Hh * (0.06 + 0.82 * t), c0: k, c1: lighten(k, 0.35), nu: 2, nv: 1, pat: 0 }); } }); }

// ---- 兔耳花 ----  立牌座標
export function bunnyHead(b, R, o, r) {
  const c = C(o.c), pk = C(o.pink || '#efb6b4'), [f0, f1] = o.ruff;
  front(b, () => { b.set({ trans: 0.55 }, () => { b.ring(14, { L: R * 1.18, W: R * 0.26, prof: P.petal5, tilt: 1.56, bend: -0.12, r0: R * 0.3, y0: -R * 0.22, c0: f0, c1: f1, ce: '#fffaf4', pat: PAT.lace, nu: 7, nv: 4, cup: 0.1 }, r); b.ring(12, { phi: 0.2, L: R * 0.86, W: R * 0.24, prof: P.petal5, tilt: 1.36, bend: -0.1, r0: R * 0.3, y0: -R * 0.12, c0: darken(C(f0), 0.06), c1: lighten(C(f0), 0.3), ce: '#fffaf4', nu: 6, nv: 4, cup: 0.15, pat: 1 }, r); }); sepals(b, { n: 6, L: R * 0.5, W: R * 0.13, tilt: 2.0, y0: -R * 0.26, bend: 0.3, c0: G.grey[0], c1: G.grey[1] }); });
  // 長耳朵：一隻站得直直的、一隻折下來
  for (const s of [1, -1]) b.at(M(T(s * R * 0.25, R * 0.36, -R * 0.02), RZ(-s * (0.13 + 0.05 * (o.tilt || 0))), RY(s * 0.25)), () => { const fl = s === (o.lop || 0), q = { phi: -PI / 2, L: R * 1.62, prof: P.egg, tilt: 0.02, bend: fl ? 0.1 : -0.08, tip: fl ? -3.1 : 0, tipP: 3, r0: 0, nu: fl ? 12 : 9, dense: 1.1 }; b.set({ trans: 0.35 }, () => { b.at(T(0, 0, -R * 0.035), () => b.petal({ ...q, W: R * 0.3, cup: 0.3, c0: darken(c, 0.06), c1: lighten(c, 0.2), nv: 6, pat: 0 })); b.petal({ ...q, W: R * 0.2, L: R * 1.5, y0: R * 0.04, cup: 0.25, c0: darken(pk, 0.06), c1: lighten(pk, 0.18), ce: lighten(pk, 0.35), nv: 4, pat: 1 }); }); });
  b.set({ pat: 0, trans: 0.12 }, () => { b.at(M(T(0, 0, R * 0.12), S(1.08, 0.92, 0.88)), () => b.ball(0, 0, 0, R * 0.6, darken(c, 0.03), { nu: 10, nv: 16, c2: lighten(c, 0.3) })); for (const s of [1, -1]) b.ball(s * R * 0.15, -R * 0.17, R * 0.53, R * 0.2, lighten(c, 0.35), { nu: 6, nv: 10, sy: 0.86 }); b.at(M(T(0, -R * 0.3, R * 0.46), S(1, 0.6, 0.8)), () => b.ball(0, 0, 0, R * 0.13, lighten(c, 0.3), { nu: 5, nv: 8 })); });
  b.at(M(T(0, -R * 0.06, R * 0.7), S(1, 0.8, 0.7)), () => b.set({ pat: 0, glow: -0.35 }, () => b.ball(0, 0, 0, R * 0.075, '#df8f92', { nu: 4, nv: 8 }))); eyes(b, R * 0.27, R * 0.08, R * 0.6, R * 0.075, o.eye || 'sleep'); blush(b, R * 0.41, -R * 0.12, R * 0.5, R * 0.1);
  if (o.bow) b.at(T(-R * 0.0, -R * 0.62, R * 0.42), () => bow(b, R * 0.62, o.bow, { tail: 0.55 }));
}

// ---- 草莓 ----  +Y＝尖端方向，原點在蒂頭
const BERRY = [[0.0001, -0.02], [0.38, 0.0], [0.64, 0.14], [0.74, 0.42], [0.67, 0.8], [0.46, 1.2], [0.22, 1.46], [0.0001, 1.55]];
export function berry(b, s, c, o = {}) {
  const k = C(c), k2 = C(o.c2 || lighten(k, 0.3)), pf = (t) => { const f = clamp(t) * (BERRY.length - 1), i = Math.min(BERRY.length - 2, Math.floor(f)), q = f - i; return [lerp(BERRY[i][0], BERRY[i + 1][0], q) * s, lerp(BERRY[i][1], BERRY[i + 1][1], q) * s]; };
  b.set({ pat: 0, trans: 0.12, glow: -0.3 }, () => b.lathe(BERRY.map(([x, y]) => [Math.max(1e-5, x * s), y * s]), 14, (t) => mix(k2, k, smooth(0, 0.35, t)), { hard: false }));
  const n = o.n || 26; b.set({ pat: 0, glow: -0.5 }, () => { for (let i = 0; i < n; i++) { const t = lerp(0.24, 0.93, (i + 0.5) / n), [q, y] = pf(t), a = i * GOLDEN; bead(b, Math.cos(a) * q * 0.99, y, Math.sin(a) * q * 0.99, s * 0.05, o.seed || '#f4dc9c', 1.5); } });
  if (o.cap !== false) { const g = o.g || G.sage; b.set({ trans: 0.3 }, () => b.ring(7, { L: s * 0.62, W: s * 0.16, prof: P.lance, tilt: 1.15, bend: 1.0, r0: s * 0.05, y0: -s * 0.05, c0: g[0], c1: g[1], nu: 5, nv: 2, pat: 0 })); b.tube([[0, 0, 0], [0, -s * 0.28, 0]], s * 0.06, g[0], 5); }
}
// 鮮奶油草莓花  +Y＝花面
export function shortcake(b, o, r) {
  const R = o.R, [c0, c1] = o.c, q = { prof: P.broad, cup: 0.18, ruf: 0.035, rufN: 2, pat: PAT.crepe, nu: 7, nv: 6, r0: R * 0.06, c0, c1, ce: '#fffaf4' };
  b.set({ trans: 0.4 }, () => { b.ring(6, { ...q, L: R, W: R * 0.52, tilt: 1.36, bend: 0.12, notch: 0.05 }, r); b.ring(6, { ...q, phi: 0.5, L: R * 0.8, W: R * 0.4, tilt: 1.08, bend: 0.1, y0: R * 0.03, c0: mix(c0, '#fff6ea', 0.35), c1: mix(c1, '#fff6ea', 0.55) }, r); b.ring(5, { ...q, phi: 0.2, L: R * 0.56, W: R * 0.32, tilt: 0.86, bend: 0.12, y0: R * 0.05, c0: mix(c0, '#fff6ea', 0.6), c1: '#fdf3e6', nu: 5, nv: 4 }, r); });
  stamens(b, { n: 16, L: R * 0.44, tilt: 0.98, cf: '#f3e7bd', ca: '#e8bf62', as: R * 0.035, r0: R * 0.06 }, r);
  b.set({ pat: 0, trans: 0.2 }, () => b.surf(8, 30, (u, v) => { const a = v * TAU, k = R * 0.3 * (1 - u * 0.62) * (1 + 0.16 * Math.cos(a * 6 + u * 5)); return [Math.cos(a) * k, R * (0.04 + 0.2 * u), -Math.sin(a) * k, mix('#f7e9dd', '#fffdf8', u), v * 2 - 1, u]; }, true));
  b.at(M(T(R * 0.26, R * 0.34, 0), RZ(PI / 2 - 0.12)), () => berry(b, R * 0.33, o.berry || '#d9747c', { n: 26 }));
  sepals(b, { n: 6, L: R * 0.5, W: R * 0.12, tilt: 1.95, y0: -R * 0.03, bend: 0.2 });
}

// ---- 橡果 ----  原點＝蒂頭，+Y＝下垂方向
export function acornCap(b, R, c = '#a98568', c2 = '#cbab8c') { b.set({ pat: PAT.scale, trans: 0 }, () => b.lathe([[0.0001, -0.02], [0.42, 0.02], [0.8, 0.2], [1.02, 0.5], [1.06, 0.66]].map(([x, y]) => [Math.max(1e-5, x * R), y * R]), 18, (t) => mix(c, c2, t), { hard: false })); b.set({ pat: 0 }, () => { b.lathe([[R * 1.06, R * 0.66], [R * 1.0, R * 0.74], [R * 0.84, R * 0.7]], 18, c2, { hard: false }); b.tube([[0, R * 0.03, 0], [R * 0.05, -R * 0.24, 0], [R * 0.02, -R * 0.5, 0]], R * 0.085, c, 5); }); }
export function acorn(b, R, o = {}) { const c = C(o.c || '#c99a63'), k = o.k || 1; acornCap(b, R); b.set({ pat: 0, trans: 0.1, glow: -0.35 }, () => b.lathe([[0.92, 0.6], [0.94, 0.95], [0.82, 1.4], [0.5, 1.82], [0.16, 2.0], [0.07, 2.08], [0.0001, 2.2]].map(([x, y]) => [Math.max(1e-5, x * R), y * R * k]), 14, (t) => mix(lighten(c, 0.35), c, smooth(0, 0.6, t)), { hard: false })); }
export function acornBell(b, R, o = {}) { K.bell(b, { R: R * 1.12, L: R * 2.05, lobes: 5, ld: 0.24, neck: 0.5, belly: 0.88, flare: 0.5, curlUp: 0.14, c0: o.c0, c1: o.c1, lip: o.lip || '#fff8ea', nu: 7, sv: 3, trans: 0.6, pat: 1 }); b.at(T(0, -R * 0.2, 0), () => acornCap(b, R * 1.08)); gold(b, () => { b.tube([[0, R * 0.7, 0], [0, R * 1.9, 0]], R * 0.05, GOLD, 4); b.ball(0, R * 2.05, 0, R * 0.19, GOLD2, { nu: 4, nv: 7 }); }); }

// ---- 狐尾 ----  沿著路徑 p 長出蓬蓬的尾巴
export function foxTail(b, p, W, o, r) {
  const [c0, c1, c2] = o.c, t0 = o.t0 ?? 0.36, N = o.n || 230, wf = (s) => Math.pow(Math.sin(PI * Math.min(1, Math.pow(s, 0.82) * 0.93 + 0.05)), 0.72); const pts = []; for (let i = 0; i <= 14; i++) pts.push(p.at(lerp(t0, 0.985, i / 14)));
  const col = (s) => (s < 0.72 ? mix(c0, c1, s / 0.72) : mix(c1, c2, smooth(0.72, 0.84, s))); b.set({ pat: 0, trans: 0.2 }, () => b.tube(pts, (s) => W * 0.62 * wf(s), col, 9));
  b.set({ trans: 0.4 }, () => { for (let i = 0; i < N; i++) { const s = (i + 0.5) / N, w = W * wf(s), k = vary(col(clamp(s + r.s(0.03))), r, 0.05); b.at(p.fr(lerp(t0, 0.985, s)), () => b.petal({ phi: i * GOLDEN, L: W * lerp(1.75, 1.6, s) * (o.fl || 1), W: W * 0.15, prof: P.flame, tilt: lerp(0.66, 0.06, Math.pow(s, 1.4)) + r.s(0.15), bend: -0.3, tip: 0.5, r0: w * 0.44, c0: darken(k, 0.1), c1: lighten(k, 0.2), ce: lighten(k, 0.32), nu: 3, nv: 2, pat: 0 })); } });
}

// ---- 小雨靴 ----  鞋底在 y = 0，鞋尖朝 +X，高 s
const BT = [[0.235, 0.98, -0.235, 0.98, 0.212], [0.214, 0.74, -0.216, 0.74, 0.196], [0.2, 0.52, -0.2, 0.5, 0.18], [0.212, 0.43, -0.212, 0.25, 0.176], [0.245, 0.375, -0.224, 0.05, 0.176], [0.3, 0.345, -0.185, 0.0, 0.18], [0.37, 0.33, 0.1, 0.0, 0.188], [0.47, 0.31, 0.33, 0.0, 0.198], [0.57, 0.27, 0.52, 0.0, 0.186], [0.655, 0.19, 0.64, 0.015, 0.128], [0.69, 0.11, 0.69, 0.09, 0.02]];
export function boot(b, s, c, o = {}) {
  const k = C(c), so = C(o.sole || '#f6ecd9'), tr = C(o.trim || lighten(k, 0.55));
  b.set({ pat: 0, trans: 0.1, glow: -0.55 }, () => b.surf(BT.length - 1, 16, (u, v, i) => { const [fx, fy, bx, by, w] = BT[i], t = v * TAU, q = 0.5 + 0.5 * Math.cos(t); return [lerp(bx, fx, q) * s, lerp(by, fy, q) * s, Math.sin(t) * w * s, mix(lighten(k, 0.2), darken(k, 0.04), u), v * 2 - 1, u]; }, true));
  b.set({ pat: 0, trans: 0.05 }, () => { b.at(M(T(0, -0.05 * s, 0), RX(-PI / 2)), () => { const O = []; for (let i = 0; i < 30; i++) { const t = (i / 30) * TAU, X = Math.cos(t); O.push([(0.236 + X * 0.468) * s, Math.sin(t) * (0.17 + 0.035 * smooth(-0.2, 0.7, X) + 0.012 * smooth(-0.4, -1, X)) * s]); } b.slab(shapeFrom(O), 0.07 * s, so, { edge: lighten(so, 0.3) }); }); b.at(T(-0.1 * s, -0.072 * s, 0), () => b.box(0.25 * s, 0.05 * s, 0.31 * s, darken(so, 0.12), { bevel: 0.01 * s })); });
  const loop = (y, kx, kz, a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const t = lerp(a0, a1, i / n); p.push([Math.cos(t) * kx * s, y * s, Math.sin(t) * kz * s]); } return p; };
  b.set({ pat: 0, trans: 0.05, glow: -0.3 }, () => { b.tube(loop(0.98, 0.24, 0.216, 0, TAU, 18), 0.036 * s, tr, 6); b.tube(loop(0.83, 0.228, 0.207, -0.2, PI + 0.2, 10), 0.02 * s, tr, 4); }); b.at(T(0, 0.95 * s, 0), () => b.at(S(1, 1, 0.9), () => b.disc(0.215 * s, 0, darken(k, 0.4), 14))); gold(b, () => b.ball(0.09 * s, 0.83 * s, 0.205 * s, 0.034 * s, GOLD2, { nu: 3, nv: 6 }));
  if (o.fill) for (const [i, [x, z, y, R, th]] of [[-0.09, 0.1, 1.1, 0.19, 0.4], [0.13, 0.07, 1.16, 0.18, 0.45], [0.02, -0.08, 1.24, 0.17, 0.1]].entries()) { const c1 = C(o.fill[i % o.fill.length]); thread(b, [[x * 0.6 * s, 0.94 * s, z * 0.6 * s], [x * s, y * s, z * s]], 0.014 * s, G.sage[0]); b.at(H.face([x * s, y * s, z * s], [x * 3, 0.8, th * 2.4]), () => floret(b, { R: R * s, W: R * 0.52 * s, n: 5, c: c1, c0: lighten(c1, 0.45), eye: '#eec36e', tilt: 1.22, prof: P.petal5, nu: 4, nv: 4, eyeR: 0.2 })); }
  if (o.fill) for (let i = 0; i < 4; i++) leaf(b, { phi: i * 1.6 + 0.7, L: 0.26 * s, W: 0.075 * s, tilt: 0.8, bend: 0.6, r0: 0.1 * s, y0: 0.95 * s, g: i % 2 ? G.sage : G.mint, nu: 4, nv: 2 });
}

// ---- 羽毛 ----  沿著曲線 p；o.n 是羽面朝向
export function feather(b, p, o) {
  const W = o.W, c0 = C(o.c0), cm = C(o.cm || mix(o.c0, o.c1, 0.5)), c1 = C(o.c1), t0 = o.t0 ?? 0.14, sw = o.sweep ?? 0.95, wf = o.w || ((u) => Math.pow(Math.sin(PI * Math.min(1, Math.pow(u, 0.8) * 0.9 + 0.08)), 0.72)), ph = o.ph || 0; _u.set(...(o.n || [0, 0, 1]));
  b.set({ pat: PAT.feather, trans: o.trans ?? 0.5, glow: o.glow || 0 }, () => b.surf(o.nu || 20, 6, (u, v) => {
    const q = p.at(lerp(t0, 1, u)), d = p.dir(lerp(t0, 1, u)); _d.set(...d); _a.crossVectors(_d, _u).normalize(); _n.crossVectors(_a, _d).normalize(); const s = v * 2 - 1, a = Math.abs(s), gap = 1 - 0.3 * Math.pow(Math.max(0, Math.sin(u * 19 + ph + (s > 0 ? 2.2 : 0))), 7), k = W * wf(u) * gap * (s > 0 ? 1 : o.thin ?? 0.86), sp = a * k * sw * (1 - 0.4 * u), cv = (o.cup ?? 0.3) * k * a * a, x = s * k;
    return [q[0] + _a.x * x + _d.x * sp + _n.x * cv, q[1] + _a.y * x + _d.y * sp + _n.y * cv, q[2] + _a.z * x + _d.z * sp + _n.z * cv, mix(u < 0.5 ? mix(c0, cm, u * 2) : mix(cm, c1, u * 2 - 1), '#fffdf8', a > 0.99 ? 0.45 : 0.06), s, u];
  }));
  const R = []; for (let i = 0; i <= 12; i++) R.push(p.at(i / 12)); b.set({ pat: 0, trans: 0.1 }, () => b.tube(R, (t) => W * lerp(0.085, 0.02, t), o.rachis || '#f3e7cf', 5));
  if (o.down !== 0) b.set({ trans: 0.6 }, () => { const m = o.down || 9; for (let i = 0; i < m; i++) b.at(p.fr(t0 + 0.012 * i - 0.02), () => b.petal({ phi: i * GOLDEN, L: W * 0.95, W: W * 0.09, prof: P.hair, tilt: 0.95, bend: 0.8, c0: c0, c1: '#fffaf3', nu: 4, nv: 1, pat: 0 })); });
}
export function inkBottle(b, s, c = '#77749d') { const k = C(c); b.set({ pat: 0, trans: 0.4, glow: -0.6 }, () => { b.lathe([[0.62, 0], [0.86, 0.05], [0.96, 0.3], [0.92, 0.62], [0.62, 0.84], [0.42, 0.9], [0.4, 1.08]].map(([x, y]) => [x * s, y * s]), 6, (t) => mix(darken(k, 0.1), lighten(k, 0.3), t), { hard: true }); }); gold(b, () => b.lathe([[0.42, 1.0], [0.52, 1.04], [0.52, 1.16], [0.36, 1.18], [0.34, 1.02]].map(([x, y]) => [x * s, y * s]), 14, GOLD)); b.at(T(0, 0.42 * s, 0.86 * s), () => { b.set({ pat: 0 }, () => b.slab(shapeFrom(roundRect(0.72 * s, 0.42 * s, 0.08 * s)), 0.03 * s, '#f7edd8')); b.at(T(0, 0, 0.035 * s), () => gold(b, () => foldStar(b, 0.15 * s, { c: GOLD, d: 0.2, back: false }))); }); }

// ---- 鹿角梅 ----  一支分叉的角：沿路徑長出角枝，回傳所有尖端
export function antler(b, sd, k, o = {}) {
  const [c0, c1] = o.c || ['#a08770', '#ead9bf'], tips = [], beam = curve([[0.01, 0, 0], [0.035, 0.07, 0.0], [0.085, 0.16, 0.004], [0.115, 0.26, 0.0], [0.105, 0.36, -0.01], [0.06, 0.435, -0.02]], 5).map(([x, y, z]) => [x * sd * k, y * k, z * k]), bp = wrapPath(beam), W = 0.0125 * k;
  const tube = (pts, r0, a, e) => b.set({ pat: 0, trans: 0.05 }, () => b.tube(pts, (t) => r0 * lerp(1, 0.2, Math.pow(t, 1.5)), (t) => mix(c0, c1, lerp(a, e, t)), 8, { cap: true })); tube(beam, W, 0, 1); tips.push({ p: bp, t: 1 });
  for (const [t, L, az, th, ar] of [[0.24, 0.12, 0.55, 0.9, -0.75], [0.46, 0.13, -0.5, 1.0, -0.7], [0.66, 0.12, 0.35, 0.85, -0.8], [0.84, 0.075, -0.3, 0.9, -0.7]]) { const q = bp.at(t), a = (sd > 0 ? 0 : PI) + az * sd * -1, p = path({ x: q[0], y: q[1], z: q[2], L: L * k, az: a, th0: th, arch: ar, n: 7 }); tube(p.pts, W * lerp(0.78, 0.5, t), t * 0.7, 1); tips.push({ p, t }); }
  return { beam: bp, tips };
}
export function plum(b, R, c, r, o = {}) { const k = C(c); b.set({ trans: 0.5 }, () => b.ring(5, { L: R, W: R * 0.52, prof: P.petal5, tilt: o.half ? 0.75 : 1.22, bend: o.half ? -0.3 : 0.1, cup: 0.35, r0: R * 0.05, c0: lighten(k, 0.05), c1: lighten(k, 0.35), ce: '#fffaf6', nu: 4, nv: 4, pat: 1 }, r, { tilt: 0.1, L: 0.05 })); if (!o.lite) stamens(b, { n: 7, L: R * 0.52, tilt: 0.55, cf: '#fbeede', ca: '#e6b964', as: R * 0.055, w: R * 0.016, seg: 2 }, r); bead(b, 0, R * 0.06, 0, R * 0.1, '#e4c981'); }
export const plumBud = (b, R, c) => { b.set({ pat: 0, trans: 0.2 }, () => b.ball(0, R * 0.8, 0, R, c, { nu: 5, nv: 8, c2: lighten(C(c), 0.35) })); b.ring(4, { L: R * 1.0, W: R * 0.5, prof: P.round, tilt: 1.2, bend: -1.1, r0: 0, c0: '#a9807a', c1: '#c29a8c', nu: 3, nv: 2, pat: 0 }); };

// ---- 雲絮棉花 ----  一朵小雲
export function cottonPuff(b, R, c, c2) {
  const B = [[0, 0.1, 0, 0.62], [0.52, -0.04, 0.12, 0.46], [-0.5, -0.02, 0.16, 0.48], [0.1, -0.08, 0.5, 0.46], [-0.08, -0.04, -0.48, 0.46], [0.26, 0.46, 0.16, 0.42], [-0.28, 0.42, 0.06, 0.4], [0.02, 0.36, -0.26, 0.38]], lo = C(c), hi = C(c2 || '#fffdf8');
  b.set({ pat: 1, trans: 0.38, glow: 0.06 }, () => { for (const [x, y, z, q] of B) b.at(T(x * R, y * R, z * R), () => b.surf(6, 10, (u, v) => { const a = u * PI, t = v * TAU, s = Math.sin(a) * q * R, Y = -Math.cos(a) * q * R; return [Math.cos(t) * s, Y, -Math.sin(t) * s, mix(lo, hi, smooth(-0.6, 0.55, (y * R + Y) / R)), v * 2 - 1, u]; }, true)); });
}
export function cottonCalyx(b, R, c = ['#a58a6c', '#cbb08d']) { b.set({ trans: 0.1 }, () => b.ring(5, { L: R * 1.25, W: R * 0.36, prof: P.lance, tilt: 1.12, bend: -0.35, tip: 1.1, tipP: 3, cup: 0.3, r0: R * 0.05, y0: -R * 0.62, c0: c[0], c1: c[1], nu: 6, nv: 4, pat: PAT.para })); b.set({ pat: 0 }, () => b.ball(0, -R * 0.62, 0, R * 0.2, c[0], { nu: 4, nv: 7 })); }

// ---- 冰淇淋 ----  原點＝甜筒尖端，+Y 向上
export function cone(b, R, Hh, o = {}) { const a = C(o.c || '#d9a869'), e = C(o.c2 || '#efce9b'); b.set({ pat: PAT.waffle, trans: 0.1 }, () => b.lathe([[0.03, 0], [0.5, 0.48], [0.94, 0.94], [1.0, 1.0]].map(([x, y]) => [x * R, y * Hh]), 20, (t) => mix(a, e, t), { hard: false })); b.set({ pat: 0 }, () => { b.lathe([[1.0, 0.95], [1.07, 0.97], [1.07, 1.06], [0.96, 1.07], [0.9, 0.98]].map(([x, y]) => [x * R, y * Hh]), 20, e, { hard: false }); }); }
// 一球冰淇淋：下緣融成荷葉邊，淋醬與彩色糖針
export function scoop(b, R, c, r, o = {}) {
  const k = C(c), l = lighten(k, 0.3); b.set({ pat: 1, trans: 0.18 }, () => { b.surf(9, 30, (u, v) => { const a = v * TAU, t = lerp(0.02, 0.66, u) * PI, w = smooth(0.82, 1, u), q = Math.sin(t) * R * (1 + 0.02 * Math.sin(a * 5 + u * 9)) + w * R * (0.13 + 0.07 * Math.sin(a * 7) + 0.04 * Math.sin(a * 11 + 1)); return [Math.cos(a) * q, Math.cos(t) * R - w * R * (0.02 + 0.07 * Math.sin(a * 7 + 0.6)), -Math.sin(a) * q, mix(l, darken(k, 0.04), u), v * 2 - 1, u]; }, true); });
  if (o.sauce) b.set({ pat: 0, trans: 0.15, glow: -0.6 }, () => b.surf(6, 32, (u, v) => { const a = v * TAU, e = 0.3 + 0.1 * Math.max(0, Math.sin(a * 4 + 0.5)) + 0.05 * Math.sin(a * 7), t = u * e * PI, q = Math.sin(t) * R * 1.045; return [Math.cos(a) * q, Math.cos(t) * R * 1.045 - (u > 0.99 ? R * 0.02 : 0), -Math.sin(a) * q, mix(lighten(C(o.sauce), 0.12), o.sauce, u), v * 2 - 1, u]; }, true));
  if (o.sprinkle) b.set({ pat: 0, trans: 0.05, glow: -0.3 }, () => { const S1 = ['#e59aa3', '#f0cd84', '#a3cadc', '#b9d6a8', '#c9b0dc', '#fffaf2']; for (let i = 0; i < o.sprinkle; i++) { const t = lerp(0.12, 0.5, (i + 0.5) / o.sprinkle) * PI, a = i * GOLDEN, d = [Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)], w = i * 2.3, e = [Math.cos(w), 0.2, Math.sin(w)].map((v) => v * R * 0.075), q = d.map((v) => v * R * 1.055); b.tube([q.map((v, j) => v - e[j]), q.map((v, j) => v + e[j])], R * 0.024, S1[i % 6], 4, { cap: true }); } });
}
export function softServe(b, R, Hh, c, c2) { const A = C(c), B2 = C(c2); b.set({ pat: 0, trans: 0.2 }, () => b.surf(26, 30, (u, v) => { const a = v * TAU, tier = u * 3.4, f = tier % 1, base = lerp(1, 0.04, Math.pow(u, 0.9)), q = R * base * (0.9 + 0.2 * Math.sin(PI * f)) * (1 + 0.1 * Math.cos(a * 6 - u * 15)); return [Math.cos(a) * q, Hh * (u + 0.05 * Math.sin(PI * f)), -Math.sin(a) * q, mix(A, B2, smooth(-0.25, 0.25, Math.cos(a * 1 - u * 15))), v * 2 - 1, u]; }, true)); }
export function cherryTop(b, R) { b.set({ pat: 0, trans: 0.1, glow: -0.65 }, () => b.ball(0, R * 0.8, 0, R, '#c9606c', { nu: 6, nv: 10, sy: 0.94, c2: '#dc8a8c' })); b.set({ pat: 0 }, () => b.tube([[0, R * 1.6, 0], [R * 0.25, R * 2.6, 0], [R * 0.9, R * 3.5, 0]], R * 0.085, '#9aa474', 4)); }
export function wafer(b, L, R) { b.set({ pat: 0, trans: 0.05 }, () => b.tube([[0, 0, 0], [0, L * 0.5, 0], [0, L, 0]], R, '#dcb27a', 8, { cap: true, capC: '#f6e3c0' })); b.set({ pat: 0 }, () => { const p = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = t * TAU * 2.6; p.push([Math.cos(a) * R * 1.03, t * L * 0.98, Math.sin(a) * R * 1.03]); } b.tube(p, R * 0.13, '#b9825a', 3); }); }

// ---- 糖霜餅乾 ----  立牌座標；shape = 外框點（半徑約 1）
export const CK = {
  flower: () => scallop(0, 0, 0.72, 0.72, 5, 0.42, 7).map(([x, y]) => { const a = -PI / 2 + PI / 10 * 1; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; }),
  heart: () => { const p = []; for (let i = 0; i < 34; i++) { const t = (i / 34) * TAU, x = Math.pow(Math.sin(t), 3) * 0.98, y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16.5; p.push([x, y + 0.12]); } return p; },
  star: () => { const p = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU + PI / 2, k = 0.74 + 0.26 * Math.pow(0.5 + 0.5 * Math.cos((a - PI / 2) * 5), 0.9); p.push([Math.cos(a) * k, Math.sin(a) * k]); } return p; },
  round: () => scallop(0, 0, 0.88, 0.88, 12, 0.09, 4), leaf: () => { const p = []; for (let i = 0; i < 26; i++) { const t = (i / 26) * TAU, y = Math.cos(t), w = 0.42 * Math.sin(t) * (1 + 0.25 * y * -1); p.push([w, y]); } return p; },
  fly: () => curve([[0, 0.34], [0.2, 0.6], [0.66, 0.86], [0.98, 0.6], [0.9, 0.16], [0.56, -0.02], [0.8, -0.32], [0.62, -0.78], [0.26, -0.7], [0, -0.36], [-0.26, -0.7], [-0.62, -0.78], [-0.8, -0.32], [-0.56, -0.02], [-0.9, 0.16], [-0.98, 0.6], [-0.66, 0.86], [-0.2, 0.6]], 3, true),
};
export function cookie(b, kind, s, c, o = {}) {
  const O = CK[kind](), ck = C(o.dough || '#d3a06c'), ic = C(c), tr = C(o.trim || '#fffaf2'), z = 0.13 * s, sz = (k) => shapeFrom(sc(O, s * k)); b.at(T(0, 0, -z * 0.5), () => { b.set({ pat: PAT.stone, trans: 0 }, () => b.slab(sz(1), z, ck, { edge: '#e7c08d', back: ck })); for (const f of [1, -1]) b.at(f > 0 ? T(0, 0, z) : RY(PI), () => { b.set({ pat: 0, trans: 0.1, glow: -0.35 }, () => b.slab(sz(0.86), 0.035 * s, ic, { edge: lighten(ic, 0.3), noBack: true }));
    if (f < 0) return; b.set({ pat: 0, trans: 0.05, glow: -0.2 }, () => { const m = o.dots || 0; if (m) { const L = []; let len = 0; const Q = sc(O, s * 0.8); Q.push(Q[0]); for (let i = 1; i < Q.length; i++) { len += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); L.push(len); } for (let i = 0; i < m; i++) { const t = (i / m) * len; let j = 0; while (L[j] < t) j++; const p0 = j ? L[j - 1] : 0, k = (t - p0) / (L[j] - p0 || 1); b.ball(lerp(Q[j][0], Q[j + 1][0], k), lerp(Q[j][1], Q[j + 1][1], k), 0.045 * s, 0.05 * s, tr, { nu: 3, nv: 6 }); } } else { const Q = sc(O, s * 0.79).map(([x, y]) => [x, y, 0.045 * s]); Q.push(Q[0]); b.tube(Q, 0.032 * s, tr, 5); } }); if (o.art) b.at(T(0, 0, 0.04 * s), () => o.art(s)); }); });
}
export const sugar = (b, x, y, z, R, c = '#fffaf2') => b.set({ pat: 0, glow: -0.75 }, () => b.ball(x, y, z, R, c, { nu: 4, nv: 7 }));

// ---- 鈕扣花 ----  立牌座標
export function button(b, R, c, o = {}) {
  const k = C(c), l = lighten(k, 0.3); front(b, () => { b.set({ pat: 0, trans: 0.05, glow: -0.45 }, () => { b.lathe([[0.0001, 0.05], [0.62, 0.05], [0.72, 0.1], [0.86, 0.16], [0.97, 0.12], [1.0, 0.02], [0.92, -0.06]].map(([x, y]) => [Math.max(1e-5, x * R), y * R]), 22, (t) => mix(k, l, t), { hard: false }); }); });
  const h = 0.2 * R; b.set({ pat: 0, trans: 0 }, () => { for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.at(T(x * h, y * h, 0.058 * R), () => front(b, () => b.disc(R * 0.095, 0, darken(k, 0.5), 9))); const t = o.thread || '#fffaf0'; for (const q of [1, -1]) b.tube([[-h, -h * q, 0.06 * R], [0, 0, 0.13 * R + (q > 0 ? 0.03 * R : 0)], [h, h * q, 0.06 * R]], R * 0.05, t, 5); });
}
// 一圈打褶的布
export function ruffle(b, R0, R1, n, c, c1, o = {}) { front(b, () => b.set({ pat: o.pat ?? 1, trans: 0.4 }, () => b.surf(4, n * 6, (u, v) => { const a = v * TAU, w = Math.sin(a * n), q = lerp(R0, R1, u) * (1 + (o.sc ?? 0.05) * Math.cos(a * n * (o.f || 1)) * u); return [Math.cos(a) * q, (o.y || 0) + (R1 - R0) * (o.amp ?? 0.2) * w * u + (o.up || 0) * u * u, -Math.sin(a) * q, mix(mix(c, c1, u), w > 0 ? '#fffaf4' : c, 0.18 * Math.abs(w)), o.lace ? ((a * n * 0.5 / PI) % 1) * 2 - 1 : v * 2 - 1, u]; }, true))); }
export function spool(b, R, Hh, c) { const k = C(c); b.set({ pat: PAT.wood, trans: 0 }, () => { for (const y of [0, Hh * 0.84]) b.at(T(0, y, 0), () => b.lathe([[0.0001, 0], [R, 0], [R * 1.04, Hh * 0.05], [R, Hh * 0.16], [0.0001, Hh * 0.16]].map(([x, h]) => [Math.max(1e-5, x), h]), 18, '#c9a57c')); }); b.set({ pat: 0, trans: 0.05 }, () => b.lathe([...Array(17)].map((_, i) => [R * (0.78 + (i % 2 ? 0.035 : 0)), Hh * (0.15 + 0.7 * i / 16)]), 16, (t) => mix(k, lighten(k, 0.25), t), { hard: false })); }

// ---- 鳥巢與小鳥 ----
export function nest(b, R, r, o = {}) {
  const N = o.n || 46, cs = ['#b39470', '#c9ae88', '#9d8468', '#d8c19b', '#a8a37c']; b.set({ pat: PAT.weave, trans: 0 }, () => { b.lathe([[0.0001, -0.42], [0.42, -0.38], [0.74, -0.2], [0.92, 0.04]].map(([x, y]) => [Math.max(1e-5, x * R), y * R]), 18, (t) => mix('#8f7759', '#a98f6c', t), { hard: false }); b.lathe([[0.86, 0.06], [0.7, -0.08], [0.4, -0.2], [0.0001, -0.24]].map(([x, y]) => [Math.max(1e-5, x * R), y * R]), 18, '#a58a68', { hard: false }); });
  b.set({ pat: 0, trans: 0 }, () => { for (let i = 0; i < N; i++) { const a0 = r() * TAU, sp = r.r(1.1, 2.2), y0 = r.r(-0.24, 0.16), q = lerp(0.72, 0.97, smooth(-0.35, 0.12, y0)) + r.s(0.04), dy = r.s(0.16), p = []; for (let j = 0; j <= 7; j++) { const t = j / 7, a = a0 + sp * t; p.push([Math.cos(a) * R * (q + 0.05 * Math.sin(t * PI)), R * (y0 + dy * t + 0.05 * Math.sin(t * 6)), Math.sin(a) * R * (q + 0.05 * Math.sin(t * PI))]); } b.tube(p, R * r.r(0.022, 0.036), cs[i % 5], 3); } });
}
export function egg(b, x, y, z, s, c = '#b5d3d3', tl = 0.3, az = 0) { b.at(M(T(x, y, z), RY(az), RZ(tl)), () => b.set({ pat: PAT.speck, trans: 0.08, glow: -0.3 }, () => b.lathe([[0.0001, -0.95], [0.5, -0.82], [0.8, -0.4], [0.86, 0.05], [0.7, 0.6], [0.4, 1.02], [0.0001, 1.18]].map(([q, h]) => [Math.max(1e-5, q * s), h * s]), 12, (t) => mix(darken(C(c), 0.05), lighten(C(c), 0.3), t), { hard: false }))); }
// 小鳥：朝 +X，原點在腳底，高約 s
export function bird(b, s, o = {}) {
  const c = C(o.c || '#a9bccb'), be = C(o.belly || '#f3c9a8'), w = C(o.wing || darken(c, 0.12)); b.at(T(0, s * 0.12, 0), () => {
    b.set({ pat: 0, trans: 0.12 }, () => { b.surf(10, 14, (u, v) => { const a = v * TAU, x = lerp(-0.42, 0.4, u), h = Math.pow(Math.sin(PI * Math.min(1, u * 0.97 + 0.02)), 0.75) * 0.3, y = 0.34 + 0.16 * (u - 0.5), Y = Math.cos(a) * h, z = Math.sin(a) * h * 0.92; return [x * s, (y + Y) * s, z * s, mix(c, be, smooth(0.1, -0.12, Y - 0.02) * smooth(0.18, 0.5, u)), v * 2 - 1, u]; }, true); b.at(T(0.27 * s, 0.68 * s, 0), () => { b.ball(0, 0, 0, 0.215 * s, c, { nu: 7, nv: 12, c2: lighten(c, 0.12) }); b.at(M(T(0.05 * s, -0.045 * s, 0)), () => b.ball(0, 0, 0, 0.19 * s, be, { nu: 6, nv: 10 })); }); });
    b.set({ pat: 0, trans: 0, glow: -0.3 }, () => b.at(M(T(0.46 * s, 0.67 * s, 0), RZ(-PI / 2 - 0.08)), () => b.lathe([[0.055 * s, 0], [0.03 * s, 0.07 * s], [0.0001, 0.14 * s]], 7, '#e2ab63')));
    b.set({ pat: 0, trans: 0, glow: -0.6 }, () => { for (const q of [1, -1]) b.ball(0.36 * s, 0.73 * s, q * 0.145 * s, 0.032 * s, INK, { nu: 4, nv: 7 }); }); b.set({ pat: 0, glow: 0.1 }, () => { for (const q of [1, -1]) b.ball(0.375 * s, 0.745 * s, q * 0.168 * s, 0.01 * s, '#ffffff', { nu: 3, nv: 4 }); });
    b.set({ trans: 0.4, pat: PAT.feather }, () => { for (const q of [1, -1]) for (let j = 0; j < 3; j++) b.at(M(T((0.14 - j * 0.03) * s, (0.46 - j * 0.015) * s, q * (0.27 + 0.012 * (2 - j)) * s), H.face([0, 0, 0], [-1, -0.32 + j * 0.16, q * 0.04], [0, 0, q])), () => b.petal({ phi: PI, L: (0.42 + 0.07 * j) * s, W: 0.12 * s, prof: P.egg, tilt: 0.02, bend: 0.12, cup: 0.2, c0: j ? darken(w, 0.07 * j) : w, c1: lighten(w, 0.15), nu: 5, nv: 4 })); for (const q of [-1, 0, 1]) b.at(M(T(-0.36 * s, 0.3 * s, 0), H.face([0, 0, 0], [-1, 0.28, q * 0.22], [0, 1, 0])), () => b.petal({ phi: 0, L: 0.44 * s, W: 0.075 * s, prof: P.strap, flatTip: true, tilt: 0, bend: 0.1, c0: w, c1: lighten(w, 0.2), nu: 4, nv: 2 })); });
    b.set({ pat: 0 }, () => { for (const q of [1, -1]) b.tube([[0.02 * s, 0.1 * s, q * 0.08 * s], [0.03 * s, -0.12 * s, q * 0.08 * s]], 0.016 * s, '#c9946a', 4); });
  });
}

// 一小叢青苔
export function moss(b, R, r, n = 26) { b.set({ pat: PAT.stone, trans: 0.05 }, () => { for (let i = 0; i < n; i++) { const a = i * GOLDEN, k = Math.sqrt((i + 0.3) / n) * R, q = R * r.r(0.16, 0.26) * (1.15 - 0.45 * k / R); b.at(T(Math.cos(a) * k, 0.002, Math.sin(a) * k), () => b.ball(0, q * 0.25, 0, q, vary(mix('#87986b', '#b3c08c', r()), r, 0.06), { nu: 4, nv: 8, sy: 0.72, c2: '#c3cc9c' })); } }); }
// 兩點之間垂下來的花串：fn(點, 第幾個) 畫掛飾
export function swag(b, a, e, sag, n, fn, c = '#d9c3a0') { const P2 = [], m = 18; for (let i = 0; i <= m; i++) { const t = i / m; P2.push([lerp(a[0], e[0], t), lerp(a[1], e[1], t) - sag * 4 * t * (1 - t), lerp(a[2], e[2], t)]); } thread(b, P2, 0.0011, c); const w = wrapPath(P2); for (let i = 0; i < n; i++) fn(w.at((i + 0.5) / n), i); }
