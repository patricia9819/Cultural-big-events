// 特寫用的主角花：花瓣比遊戲裡更多層、更細緻，可以從花苞一路開到盛放。花朝 +Y，原點在花托
import * as H from '../../garden/src/flora/heads.js';
import * as H3 from '../../garden/src/flora/heads3.js';
import { lotus } from '../../garden/src/flora/heads2.js';
import { Batch, PAT, C, lighten, darken, mix, lerp, rng, PI, TAU, V, THREE } from './kit.js';
import { opening } from './bloom.js';
import { curve } from '../../garden/src/flora/heads3.js';
import { wrapPath, stem, compound } from '../../garden/src/flora/kit.js';

const GOLDEN = 2.399963;
const KIND = {
  // 晨霧玫瑰：外圈藕粉、中間蜜桃、花心乾燥玫瑰色
  mist: { heart: '#b4637a', o: { lag: 0.5, jit: 0.08, t0: 0.05, l0: 0.6, w0: 0.7 }, f: (b, r, R) => layers(b, r, R, [[3, 0.6, 0.26, 0.02, -0.05, 0.05, 0.2], [4, 0.68, 0.32, 0.1, -0.12, 0.08, 0.4], [5, 0.76, 0.38, 0.26, -0.26, 0.1, 0.6], [6, 0.84, 0.44, 0.46, -0.34, 0.12, 0.8], [7, 0.92, 0.5, 0.7, -0.36, 0.13, 1.0], [8, 1.0, 0.54, 0.96, -0.34, 0.14, 1.15], [9, 1.07, 0.56, 1.22, -0.3, 0.14, 1.25], [9, 1.12, 0.56, 1.46, -0.22, 0.13, 1.2]], ['#c9798c', '#dc97a2', '#ecb7b6', '#f4cfc4', '#f7dcd3', '#f2d3da', '#e6c8dc', '#d9c2e2'], PAT.crepe, 0.1) },
  // 星河玫瑰：遊戲裡那朵的放大版，花瓣上有星點
  galaxy: { heart: '#5f5ba0', o: { lag: 0.5, jit: 0.08, t0: 0.05, l0: 0.6, w0: 0.7 }, f: (b, r, R, o) => layers(b, r, R, [[3, 0.6, 0.26, 0.02, -0.05, 0.05, 0.2], [4, 0.68, 0.32, 0.1, -0.12, 0.08, 0.4], [5, 0.76, 0.38, 0.26, -0.26, 0.1, 0.6], [6, 0.84, 0.44, 0.46, -0.34, 0.12, 0.8], [7, 0.92, 0.5, 0.7, -0.36, 0.13, 1.0], [8, 1.0, 0.54, 0.96, -0.34, 0.14, 1.15], [9, 1.07, 0.56, 1.22, -0.3, 0.14, 1.25], [9, 1.12, 0.56, 1.46, -0.22, 0.13, 1.2]], ['#6f6bb0', '#8381c4', '#9d95d2', '#b7a7dc', '#cbb6e2', '#dcc4e4', '#e9d0e4', '#f3dfe6'], PAT.stars, o.glow ?? 0.3) },
  // 芍藥：外圈兩層大花瓣，中間一大團皺皺的小花瓣和金色花蕊
  peony: { o: { lag: 0.42, jit: 0.12, t0: 0.06, l0: 0.58 }, f: (b, r, R) => H.peony(b, { R, c: ['#f3c2cb', '#f6d3cf', '#fdeedd'], inner: 46, gold: 1 }, r) },
  rainbow: { o: { lag: 0.45, jit: 0.1 }, f: (b, r, R) => H3.rainbowRose(b, { R }, r) },
  lotus: { o: { lag: 0.45, jit: 0.1, t0: 0.08 }, f: (b, r, R) => lotus(b, { R: R * 1.05, c: ['#f7e3d2', '#f6cfd3', '#e8a3b8'] }, r) },
};
// lay：[幾片, 長, 寬, 攤開角度, 彎, 離中心, 瓣尖外翻]，由裡到外
function layers(b, r, R, lay, cs, pat, glow) { b.set({ trans: 0.5, glow }, () => lay.forEach(([n, L, W, t, bd, r0, tip], j) => { for (let i = 0; i < n; i++) { const c = C(cs[j]), k = r.s(0.03), col = [c[0] + k, c[1] + k, c[2] + k]; b.petal({ phi: (i / n) * TAU + j * 0.83 + r.s(0.07), L: R * L * (1 + r.s(0.05)), W: R * W, prof: PB, tilt: 0.04 + t + r.s(0.04), bend: bd, bendP: 0.9, wrap: lerp(1, 0.42, j / 7), r0: R * r0, y0: -R * 0.024 * j, tip: tip + r.s(0.12), tipP: 4, edge: -0.12, ruf: 0.012, rufN: 1.5, c0: darken(col, 0.17), c1: lighten(col, 0.1), ce: lighten(col, 0.62), nu: 8, nv: 8, pat }); } })); }
const PB = (t) => Math.pow(Math.sin(PI * Math.min(1, 0.12 + t * 0.8)), 0.62) * (t > 0.94 ? Math.sqrt(Math.max(0, 1 - ((t - 0.94) / 0.06) ** 2)) * 0.35 + 0.65 : 1);
// u：0 花苞 … 1 盛開
export function heroGeo(kind, u, o = {}) {
  const K = KIND[kind], b = new Batch(40000), R = o.R || 0.13, r = rng('hero' + kind + (o.seed || '')); b.q = o.q || 1.5; b.hands = []; opening(u, { ...K.o, ...(o.o || {}) }, () => K.f(b, r, R, o)); if (K.heart) b.set({ pat: 0, trans: 0.3 }, () => b.ball(0, -R * 0.07, 0, R * 0.15, K.heart, { nu: 6, nv: 12 })); if (o.stem !== false) under(b, R, r, o); return b.geometry(); // 花心底下墊一顆同色的小球，花瓣縫裡才不會露出綠色花托
}
// 花托下面的萼片、莖和葉子（往 -Y 長）
function under(b, R, r, o) { const g0 = o.g?.[0] || '#7f9c7d', g1 = o.g?.[1] || '#b4cba2'; b.set({ trans: 0.35 }, () => { for (let i = 0; i < 6; i++) b.petal({ phi: i * TAU / 6 + 0.3, L: R * 0.62, W: R * 0.15, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.95 + 0.04)), 0.8), tilt: 1.75, bend: 0.5, fold: 0.2, y0: -R * 0.17, c0: g0, c1: g1, nu: 6, nv: 4, pat: PAT.vein, leaf: 1 }); for (let i = 0; i < 7; i++) b.at(new THREE.Matrix4().makeTranslation(0, -R * (0.75 + i * 0.36), 0), () => b.petal({ phi: i * GOLDEN + 0.8, L: R * 1.05, W: R * 0.36, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.95 + 0.04)), 0.75), tilt: 1.12, bend: 0.55, fold: 0.22, cup: 0.1, c0: darken(C(g0), 0.05), c1: g1, nu: 8, nv: 6, pat: PAT.vein, leaf: 1 })); }); b.set({ pat: 0, trans: 0.1 }, () => { b.ball(0, -R * 0.16, 0, R * 0.17, g0, { nu: 6, nv: 10 }); b.tube([[0, -R * 0.2, 0], [0, -R * 1.6, 0], [R * 0.05, -R * 3.6, 0]], R * 0.045, g0, 8); }); }
// 從土裡長到花托的莖：pts 是世界座標的路線，最後一點接在花托上；沿路長複葉，花托下面有萼片
export function stemGeo(pts, R, o = {}) {
  const b = new Batch(9000), r = rng('stem' + (o.seed || '')), g = o.g || ['#7f9c7d', '#b4cba2'], p = wrapPath(curve(pts, 8)); b.q = o.q || 1.4; b.hands = []; stem(b, p, R * 0.062, R * 0.046, g, 9);
  for (const [t, a, k] of o.leaves || [[0.3, 0.4, 1], [0.46, 2.8, 1.05], [0.62, 5.0, 0.95], [0.76, 1.6, 0.85], [0.87, 3.9, 0.7]]) compound(b, p.fr(t), { n: 5, L: R * 0.98 * k, ll: R * 0.44 * k, lw: R * 0.19 * k, phi: a, tilt: 0.9, arch: 0.5, g, saw: 0.16 }, r);
  b.at(p.fr(1), () => b.set({ trans: 0.35 }, () => { b.ball(0, 0, 0, R * 0.17, g[0], { nu: 6, nv: 10 }); for (let i = 0; i < 6; i++) b.petal({ phi: (i * TAU) / 6 + 0.3, L: R * 0.62, W: R * 0.15, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.95 + 0.04)), 0.8), tilt: 1.75, bend: 0.5, fold: 0.2, c0: g[0], c1: g[1], nu: 6, nv: 4, pat: PAT.vein, leaf: 1 }); })); return b.geometry();
}
void [mix, lighten, V];
