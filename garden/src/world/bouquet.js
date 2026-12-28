// 花束：從架上選的花剪成一束，包一張紙、綁一條緞帶。工作桌、草地、清單裡的小圖用的都是同一個模型。正面朝 +Z
import { THREE, Batch, PAT, P, C, W, mix, lighten, darken, vary, TAU, PI, lerp, smooth, M, T, RX, RY, RZ, S, rng, shapeFrom, scallop, arc } from './craft.js';
import { buildPlant } from '../flora/index.js';
import { lite } from './lite.js';

// 包裝紙：c 外面、e 剪紙邊、l 內裡、t 露在裡面的棉紙、pat 花紋
export const PAPER = {
  kraft: { c: '#dfc6a6', e: '#f8ecd9', l: '#f0dec4', t: '#fdf7ec', pat: 0 }, rose: { c: '#f2c3cb', e: '#fdeced', l: '#fbe3e4', t: '#fffaf4', pat: PAT.dots }, mint: { c: '#b4d8c5', e: '#eef8f0', l: '#e3f1e8', t: '#fffdf6', pat: PAT.stripe }, news: { c: '#f1e8d8', e: '#fffaf0', l: '#f8f1e4', t: '#fbe6e2', pat: PAT.print },
  gingham: { c: '#f0d48c', e: '#fff8e4', l: '#fcf0d0', t: '#fffdf8', pat: PAT.gingham }, lace: { c: '#c9bae6', e: '#f3edfb', l: '#e9e0f6', t: '#fdfaff', pat: 0, lace: true }, marble: { c: '#f6efea', e: '#ffffff', l: '#fbf5f0', t: '#f6dcd8', pat: PAT.vein2 }, star: { c: '#8f94c6', e: '#dfe0f5', l: '#cfd1ec', t: '#fdf6e6', pat: PAT.stars },
};
export const BOW = { cream: '#fbead0', pink: '#e79cac', sage: '#a1bb96', blue: '#9ab7d5', lilac: '#b8a4dc', gold: '#e4bd74' };
const WY = 0.15, REACH = 0.18, GREEN = ['#9fb891', '#b3c8a3', '#8fab87', '#c0d1ae']; // 綁緞帶的高度、花從那裡往上多遠開始露出來

// n 朵花各朝哪裡：[方位（90 是正前方）, 往外倒多少, 高一點還是低一點]，由裡到外、由後到前
const FAN = {
  1: [[0, 0, 0.02]], 2: [[180, 0.17, 0.02], [0, 0.17, 0]], 3: [[-90, 0.13, 0.05], [150, 0.27, 0], [30, 0.27, -0.005]], 4: [[-90, 0.17, 0.06], [180, 0.3, 0.01], [0, 0.3, 0.01], [90, 0.27, -0.025]],
  5: [[-90, 0.15, 0.065], [-172, 0.31, 0.03], [-8, 0.31, 0.03], [125, 0.33, -0.02], [55, 0.33, -0.025]], 6: [[-90, 0.2, 0.07], [-168, 0.34, 0.035], [-12, 0.34, 0.035], [90, 0.06, 0.0], [135, 0.39, -0.03], [45, 0.39, -0.035]],
  7: [[-90, 0.24, 0.075], [-150, 0.34, 0.05], [-30, 0.34, 0.05], [0, 0.02, 0.025], [172, 0.41, -0.005], [8, 0.41, -0.01], [90, 0.36, -0.045]],
};
const SIZE = { 1: [0.36, 0.36], 2: [0.35, 0.33], 3: [0.34, 0.33], 4: [0.33, 0.305], 5: [0.315, 0.285], 6: [0.305, 0.275], 7: [0.3, 0.265] }; // 每朵最高、最寬
const CUT = { waterlily: 0.62, goldfish: 0.6, lotus: 0.3 }; // 從下面剪掉幾成（其他的剪掉 0.38）

// 做好的單朵花：最近用過的留著
const pool = new Map();
function flower(id, n) {
  const k = id + n; let g = pool.get(k); if (g) { pool.delete(k); pool.set(k, g); return g; } const full = buildPlant(id, 4, 'shelf', 0.75, { hands: true }); g = lite(full, n); full.dispose(); const p = g.attributes.position.array, H = g.boundingBox.max.y, y = (g.userData.cut = H * (CUT[id] ?? 0.38)); let r = 0; for (let i = 0; i < p.length; i += 3) if (p[i + 1] > y) r = Math.max(r, Math.hypot(p[i], p[i + 2])); g.userData.r = r;
  pool.set(k, g); if (pool.size > 48) { const [a, x] = pool.entries().next().value; x.dispose(); pool.delete(a); } return g;
}
// 併入一朵花，y 以下的葉子剪掉
const _n = new THREE.Matrix3();
function snip(b, g, m, y, sway, R) {
  const { position: { array: p }, normal: { array: n }, color: { array: c }, puv: { array: u }, aux: { array: a } } = g.attributes, ix = g.index.array, map = new Int32Array(p.length / 3).fill(-1), e = m.elements, q = _n.getNormalMatrix(m).elements;
  const at = (i) => { if (map[i] >= 0) return map[i]; const o = i * 3, w = i * 4, x = p[o], v = p[o + 1], z = p[o + 2]; b.pat = a[w]; b.sway = a[w + 1] * sway; b.trans = a[w + 2]; b.glow = a[w + 3]; const j = (map[i] = b.vert(e[0] * x + e[4] * v + e[8] * z + e[12], e[1] * x + e[5] * v + e[9] * z + e[13], e[2] * x + e[6] * v + e[10] * z + e[14], [c[o], c[o + 1], c[o + 2]], u[i * 2], u[i * 2 + 1])) * 3; const A = q[0] * n[o] + q[3] * n[o + 1] + q[6] * n[o + 2], B = q[1] * n[o] + q[4] * n[o + 1] + q[7] * n[o + 2], D = q[2] * n[o] + q[5] * n[o + 1] + q[8] * n[o + 2], l = Math.hypot(A, B, D) || 1; b.N.a[j] = A / l; b.N.a[j + 1] = B / l; b.N.a[j + 2] = D / l; return map[i]; };
  for (let t = 0; t < ix.length; t += 3) { const i = ix[t], j = ix[t + 1], k = ix[t + 2]; if (p[i * 3 + 1] + p[j * 3 + 1] + p[k * 3 + 1] < y * 3) continue; const A = at(i), B = at(j), D = at(k), Q = b.P.a, mid = (o) => (Q[A * 3 + o] + Q[B * 3 + o] + Q[D * 3 + o]) / 3; if (!pokes(mid(0), mid(1), mid(2), R)) b.tri(A, B, D); } b.set({ pat: 0, sway: 0, trans: 0, glow: 0 });
}

// 包裝紙的一層：從綁緞帶的地方往上張開，後面高、前面低，邊緣是一片一片摺出來的尖角
const front = (a) => (1 + Math.sin(a)) / 2; // 1 正前方、0 正後方
const LOW = (a) => lerp(0.265, 0.185, smooth(0.1, 1, front(a))), wide = (N) => 0.128 + 0.0068 * N; // 紙往上包多高、開口多寬
// 花和葉子不能從紙的側面穿出來：在紙的範圍裡、又比紙還外面的就剪掉
const pokes = (x, y, z, R) => { const a = Math.atan2(z, x), h = LOW(a) + 0.012, t = (y - WY) / h; const q = Math.hypot(x, z); return t < 1 ? t < 0.05 || q > lerp(0.034, R, Math.pow(t, 0.62)) * 0.93 : t < 1.45 && q > R * (0.98 + (t - 1) * 0.75); }; // 紙邊外面、又比紙高不了多少的，花莖已經剪斷了，也一起拿掉
let far = false; // 擺在草地上、抱在客人手裡的，紙的格數少一點
function sheet(b, R, o) {
  const { c, e, pat = 0, k = 1, up = 0, ph = 0, peaks = 7, peak = 0.026, hi = 1, uv = (a, y) => [a * 0.11, y] } = o, K = C(c), E = C(e), rim = (a) => { const t = ((((a / TAU) * peaks + ph) % 1) + 1) % 1; return WY + (LOW(a) + up + peak * (1 - Math.abs(t * 2 - 1)) - peak * 0.5) * hi; };
  b.set({ pat, trans: o.trans ?? 0.12, glow: 0 }, () => b.surf(far ? 9 : 15, far ? 66 : 96, (u, v) => {
    const s = 1 - Math.pow(1 - u, 1.7), a = v * TAU, r = (lerp(0.034, R, Math.pow(s * hi, 0.74)) * (1 + (0.055 * Math.cos(a * 11 + ph * 9) + 0.03 * Math.cos(a * 5 + ph * 5)) * s) + 0.016 * smooth(0.78, 1, s) * (hi === 1 ? 1 : 0)) * k, y = lerp(WY, rim(a), s) - 0.01 * smooth(0.85, 1, s), [x, z] = uv(a, s * 0.32); return [Math.cos(a) * r, y, Math.sin(a) * r, u > 0.97 ? E : mix(darken(K, 0.1), K, smooth(0, 0.35, s)), x, z];
  }, true));
}
function paper(b, w, R) {
  const p = PAPER[w], tri = (a, n) => 1 - 2 * Math.abs(((((a / TAU) * n) % 1) + 1) % 1 * 2 - 1), UV = { [PAT.dots]: (a, y) => [(a / TAU) * 26, y * 38], [PAT.stripe]: (a) => [((a / TAU) * 27) / 1.5, 0], [PAT.print]: (a, y) => [tri(a, 4), 0.12 + y * 7.6], [PAT.stars]: (a, y) => [a * 0.62, y * 3] }[p.pat];
  sheet(b, R * 0.96, { c: p.t, e: '#ffffff', up: 0.034, ph: 0.37, peaks: 9, peak: 0.032, trans: 0.4 }); sheet(b, R * 0.985, { c: p.l, e: p.e, up: -0.004 }); sheet(b, R, { c: p.c, e: p.e, pat: p.pat, uv: UV }); if (p.lace) sheet(b, R * 1.02, { c: '#fffdf9', e: '#ffffff', pat: PAT.lace, hi: 0.74, peaks: 15, peak: 0.02, trans: 0.2, uv: (a, y) => [tri(a, 6) * 0.8, y / 0.32] });
  // 緞帶下面張開的裙襬
  b.set({ pat: p.pat === PAT.print ? 0 : p.pat, trans: 0.1 }, () => b.surf(far ? 4 : 6, far ? 54 : 72, (u, v) => { const a = v * TAU, t = ((((v * 9) % 1) + 1) % 1) * 2 - 1, r = lerp(0.034, 0.078, Math.pow(u, 0.8)) * (1 + 0.1 * u * Math.cos(a * 9)), y = WY - u * (0.084 + 0.014 * Math.abs(t)), [x, z] = UV ? UV(a, u * 0.09) : [a * 0.05, u * 0.09]; return [Math.cos(a) * r, y, Math.sin(a) * r, u > 0.97 ? C(p.e) : mix(darken(C(p.c), 0.1), C(p.c), u), x, z]; }, true));
}
// 襯在花之間的葉枝，和一點一點的小白花
function greens(b, r, n, R) {
  const dir = (phi, tilt) => M(T(0, WY, 0), RY(-phi), RZ(-tilt)); for (let i = 0; i < 11; i++) {
    const phi = (i / 11) * TAU + r.s(0.15), f = front(phi), c = r.pick(GREEN), L = lerp(0.34, 0.27, f) + r.s(0.02); b.at(dir(phi, 0.43 + r.s(0.05)), () => { b.set({ sway: 0.12, trans: 0.3 }, () => { b.tube([[0, 0.1, 0], [0.004, L * 0.6, 0], [0, L, 0]], 0.0018, darken(C(c), 0.1), 3); for (let k = 0; k < 6; k++) { const t = 1 - k * 0.095; b.at(M(T(0, L * t, 0), RY(k * 2.4 + i)), () => b.petal({ L: 0.044 - Math.abs(k - 2) * 0.003, W: 0.0145, prof: P.leaf, tilt: k ? 0.95 : 0.1, bend: 0.4, fold: 0.25, c0: darken(C(c), 0.06), c1: lighten(C(c), 0.12), nu: far ? 3 : 4, nv: 2, pat: PAT.vein })); } }); });
  }
  for (let i = 0; i < 7; i++) { const phi = ((i + 0.5) / 7) * TAU + r.s(0.2), L = lerp(0.39, 0.3, front(phi)); b.at(dir(phi, 0.33 + r.s(0.06)), () => b.set({ sway: 0.14 }, () => { b.tube([[0, 0.12, 0], [0.002, L * 0.7, 0.002], [0, L, 0]], 0.0011, '#b7c9a6', 3); for (let k = 0; k < 8; k++) { const a = k * 2.4, q = 0.007 + 0.0026 * k; b.ball(Math.cos(a) * q, L + 0.012 - k * 0.0055 + r.s(0.004), Math.sin(a) * q, r.r(0.0038, 0.0062), k % 3 ? '#fffdf6' : '#fdeef0', { nu: 3, nv: 5 }); } })); }
}

// 大蝴蝶結：前後兩層圓圈、兩條剪成燕尾的飄帶
function bow(b, s, c) {
  const k = C(c), d = darken(k, 0.16), l = lighten(k, 0.26), loop = (q, S0, dy, dz, up) => b.surf(18, 6, (u, v) => { const a = u * PI, o = Math.sin(a), w = (v - 0.5) * 2, W0 = S0 * (0.1 + 0.36 * Math.pow(o, 1.2)) * (1 - 0.3 * Math.exp(-Math.pow((u - 0.5) / 0.1, 2))), x = q * S0 * 1.02 * Math.pow(o, 0.8), z = dz + S0 * (0.05 + 0.3 * Math.sin(2 * a) * o); return [x, dy + w * W0 + up * o * S0 - 0.05 * S0 * Math.pow(o, 4), z, mix(d, l, 0.25 + 0.6 * smooth(-0.2, 1, Math.sin(2 * a)) + 0.15 * Math.abs(w)), w, u]; });
  for (const q of [1, -1]) { loop(q, s * 0.86, 0.1 * s, -0.012, 0.42); loop(q, s, 0, 0.004, 0.06); b.surf(12, 4, (u, v) => { const w = (v - 0.5) * 2, x = q * s * (0.05 + 0.62 * u + 0.1 * Math.sin(u * 5)) + w * s * (0.09 + 0.11 * u), y = -s * (0.06 + 1.42 * u) + (u > 0.99 ? (1 - Math.abs(w)) * s * 0.17 : 0); return [x, y, s * (0.05 + 0.2 * u + 0.07 * Math.sin(u * 8 + q)), mix(d, l, 0.4 + 0.5 * Math.sin(u * 8 + 1)), w, u]; }); }
  b.at(M(T(0, 0, s * 0.1), S(0.95, 1.15, 0.75)), () => b.surf(8, 14, (u, v) => { const a = u * PI, e = v * TAU, r = Math.sin(a) * s * 0.17 * (1 + 0.05 * Math.cos(e * 6)); return [Math.cos(e) * r, -Math.cos(a) * s * 0.16, -Math.sin(e) * r, mix(d, l, 0.45 + 0.4 * Math.cos(e * 6) * 0.5 + 0.2 * u), 0, u]; }, true));
}

/* 一束花。q = { f: [花…], w 包裝紙, r 緞帶, name }；n 花的精細程度（格數）。還沒選花的時候只有紙和緞帶 */
export function bouquetGeo(q, n = 60) {
  far = n < 50;   const b = new Batch(24000), N = q.f.length, r = rng('bq' + q.f.join('') + q.w), R = wide(N), D = (N ? q.f : []).map((id, i) => ({ id, i, g: flower(id, n) })), slim = (d) => d.g.boundingBox.max.y / d.g.userData.r; D.sort((a, c) => slim(c) - slim(a) || (a.id < c.id ? -1 : a.id > c.id ? 1 : a.i - c.i)); // 瘦高的花放後面和中間，圓圓的放前面
  const F = FAN[N] || [], [kh, kw] = SIZE[N] || [0, 0]; D.forEach(({ g }, i) => {
    const [deg, tilt, up] = F[i], phi = (deg * PI) / 180, { cut, r: gr } = g.userData, H = g.boundingBox.max.y, s = Math.min((kh + up * 0.4) / (H - cut), kw / (gr * 2), 1.9), m = M(T(0, WY, 0), RY(-phi), RZ(-tilt), T(0, REACH + up - cut * s, 0), RY(phi), S(s)); snip(b, g, m, cut, 0.3 * s, R);
    const c = r.pick(GREEN), x = Math.cos(phi), z = Math.sin(phi), e = 0.026 + tilt * 0.06; b.set({ pat: PAT.vein }, () => b.tube([[-x * e, r.r(0.002, 0.018), -z * e], [0.004 * r.s(1), WY, 0.004 * r.s(1)], [x * Math.sin(tilt) * (REACH + up + 0.02), WY + Math.cos(tilt) * (REACH + up + 0.02), z * Math.sin(tilt) * (REACH + up + 0.02)]], 0.0044, darken(C(c), 0.08), 5));
  });
  for (let i = 0; i < 5; i++) { const a = i * 2.4 + 0.6, e = 0.04 + 0.006 * (i % 2); b.tube([[Math.cos(a) * e, r.r(0.002, 0.02), Math.sin(a) * e], [0, WY, 0]], 0.0032, darken(C(r.pick(GREEN)), 0.12), 4); }
  if (N) greens(b, r, N, R); paper(b, q.w, R);
  const k = BOW[q.r], gold = q.r === 'gold' ? { glow: -0.7 } : {}; b.set({ pat: 0, trans: 0.1, ...gold }, () => { b.lathe([[0.037, WY - 0.017], [0.0425, WY - 0.012], [0.0415, WY], [0.0425, WY + 0.012], [0.037, WY + 0.017]], 36, (t) => mix(darken(C(k), 0.06), lighten(C(k), 0.16), t), { hard: false }); b.at(T(0, WY + 0.002, 0.043), () => bow(b, 0.092, k)); });
  // 有名字的花束：緞帶上掛一張小卡，剪一顆愛心
  if (q.name) b.at(M(T(0.068, WY - 0.03, 0.062), RY(0.35), RZ(0.22)), () => { b.tube([[-0.05, 0.035, -0.012], [-0.02, 0.018, 0.002], [0, 0, 0.004]], 0.0011, W.gold, 3); b.slab(shapeFrom([[-0.021, -0.058], [0.021, -0.058], [0.021, -0.012], [0.011, 0.002], [-0.011, 0.002], [-0.021, -0.012]]), 0.0022, '#fffaf0', { edge: '#f0d7a2' }); b.at(T(0, -0.033, 0.0032), () => { const h = []; for (let i = 0; i < 22; i++) { const a = (i / 22) * TAU; h.push([Math.pow(Math.sin(a), 3) * 0.0115, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) * 0.00072]); } b.slab(shapeFrom(h), 0.0024, '#e795a5'); }); b.at(T(0, -0.007, 0.002), () => b.set({ glow: -0.9 }, () => b.ball(0, 0, 0, 0.0032, W.gold, { nu: 4, nv: 6 }))); });
  return b.geometry();
}

// 讓花束站好的金色小圈座
export function ringStand(b, r = 0.06, h = 0.1) { b.set({ pat: 0, glow: -0.9 }, () => { for (const [y, q] of [[h, r], [0.006, r * 1.25]]) { const p = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU; p.push([Math.cos(a) * q, y, Math.sin(a) * q]); } p.push(p[0]); b.tube(p, 0.0034, W.goldL, 6); } for (let i = 0; i < 4; i++) { const a = ((i + 0.5) / 4) * TAU, c = Math.cos(a), s = Math.sin(a); b.tube([[c * r, h, s * r], [c * r * 0.93, h * 0.55, s * r * 0.93], [c * r * 1.25, 0.006, s * r * 1.25]], 0.003, W.gold, 5); b.ball(c * r * 1.25, 0.008, s * r * 1.25, 0.0075, W.goldL, { nu: 5, nv: 8 }); b.ball(c * r, h, s * r, 0.0055, W.goldL, { nu: 4, nv: 7 }); } }); }
// 擺在草地上時墊著的小圓桌：白色三腳桌、蕾絲桌巾
export const PLINTH = 0.47;
export function plinth(b, sc, r) {
  const h = PLINTH, IV = '#f7f1e6', LC = '#fffdf8'; b.set({ pat: PAT.wood }, () => { b.lathe([[0.03, 0.1], [0.045, 0.12], [0.026, 0.16], [0.02, 0.22], [0.034, 0.28], [0.022, 0.34], [0.03, h - 0.06], [0.06, h - 0.03]], 20, (t) => mix('#e6dccd', IV, t), { hard: false }); b.lathe([[0.0001, h - 0.03], [0.185, h - 0.03], [0.2, h - 0.02], [0.2, h - 0.006], [0.19, h], [0.0001, h]], 40, IV); for (let i = 0; i < 3; i++) b.at(RY((i / 3) * TAU + PI / 6), () => b.ribbon([[0.02, 0.13], [0.07, 0.115], [0.12, 0.05], [0.155, 0.018], [0.185, 0.02]], 0.017, 0.028, IV, '#ffffff')); });
  b.set({ pat: PAT.lace, trans: 0.25 }, () => b.surf(6, 80, (u, v) => { const a = v * TAU, f = 1 + 0.045 * Math.cos(a * 12) * u, q = ((v * 24) % 1) * PI, R = lerp(0.196, 0.226, smooth(0, 1, u)) * f; return [Math.cos(a) * R, h + 0.004 - 0.09 * u - 0.013 * Math.sin(q) * smooth(0.6, 1, u), Math.sin(a) * R, LC, (1 - 2 * Math.abs(((v * 10) % 1) * 2 - 1)) * 0.8, 0.12 + u * 0.8]; }, true)); b.set({ pat: 0 }, () => { b.disc(0.198, h + 0.0045, LC, 40); for (let i = 0; i < 24; i++) { const a = ((i + 0.5) / 24) * TAU; b.ball(Math.cos(a) * 0.168, h + 0.006, Math.sin(a) * 0.168, 0.0042, '#f3c6cd', { sy: 0.5, nu: 3, nv: 6 }); } b.at(M(T(0, h + 0.004, 0), RX(-PI / 2)), () => b.slab(shapeFrom(scallop(0, 0, 0.1, 0.1, 16, 0.07)), 0.0025, '#fbe6e4')); });
  for (let i = 0; i < 12; i++) { const a = r() * TAU, q = r.r(0.12, 0.24); sc.put('grass', M(T(Math.cos(a) * q, 0, Math.sin(a) * q), RY(r() * 6), S(r.r(0.06, 0.11))), vary('#adc197', r, 0.08)); } for (let i = 0; i < 5; i++) { const a = r() * TAU; sc.put('blossom', M(T(Math.cos(a) * 0.22, 0.02, Math.sin(a) * 0.22), S(0.022)), r.pick(['#fbe3e2', '#fdf3dc', '#e4daf4'])); }
}
// 草地上的那一件：小圓桌＋金圈座＋花束。給造景用的定義
export const bouquetDef = (q) => ({ build(b, sc, r) { plinth(b, sc, r); b.at(T(0, PLINTH + 0.006, 0), () => ringStand(b)); }, extra: () => { const g = bouquetGeo(q, 40); g.translate(0, PLINTH + 0.012, 0); g.computeBoundingBox(); g.computeBoundingSphere(); return g; } });
