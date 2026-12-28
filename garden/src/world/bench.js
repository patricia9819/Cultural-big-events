// 花束工作桌：展示架左邊的草地上，鋪著桌巾的白色長桌。左邊是緞帶、右邊是包裝紙，押花書放在手邊，花束就在桌子中間包起來
import { THREE, Batch, Scatter, PAT, P, W, C, mesh, both, mat, shapeFrom, scallop, arc, spiral, roundRect, mix, lighten, darken, lerp, smooth, clamp, rng, vary, T, M, RX, RY, RZ, S, TAU, PI, GOLDEN, LAYER } from './craft.js';
import { hedge, roundTree, blossomTree, cypress } from './greens.js';
import { bead } from '../flora/kit.js';
import { easeOutBack } from '../core/util.js';
import { PAPER, BOW, bouquetGeo, ringStand } from './bouquet.js';

const D2R = PI / 180, AZ = -129 * D2R, R = 8, YAW = -121 * D2R;
export const BENCH = { az: YAW, x: Math.sin(AZ) * R, z: -Math.cos(AZ) * R, rot: -YAW, h: 0.745, w: 0.7, d: 0.33 };
const H = BENCH.h, HW = 0.68, HD = 0.31, Q = 0.09; // 桌面高、半寬、半深、圓角
const TOP = [0, H + 0.012, 0.03]; // 花束站的地方
const _v = new THREE.Vector3();

// 圓角長方形的外圍：t 0–1 繞一圈，回傳 [x, z, 法線 x, 法線 z]
function rim(t, g = 0) {
  const a = HW - Q, b = HD - Q, L = [2 * a, (PI / 2) * Q, 2 * b, (PI / 2) * Q, 2 * a, (PI / 2) * Q, 2 * b, (PI / 2) * Q], S0 = L.reduce((x, y) => x + y, 0); let s = (((t % 1) + 1) % 1) * S0, i = 0; while (s > L[i] && i < 7) s -= L[i++]; const k = s / L[i], q = Q + g;
  if (i === 0) return [lerp(-a, a, k), HD + g, 0, 1]; if (i === 2) return [HW + g, lerp(b, -b, k), 1, 0]; if (i === 4) return [lerp(a, -a, k), -HD - g, 0, -1]; if (i === 6) return [-HW - g, lerp(-b, b, k), -1, 0];
  const [cx, cz, a0] = { 1: [a, b, PI / 2], 3: [a, -b, 0], 5: [-a, -b, -PI / 2], 7: [-a, b, -PI] }[i], e = a0 - k * (PI / 2); return [cx + Math.cos(e) * q, cz + Math.sin(e) * q, Math.cos(e), Math.sin(e)];
}
const rimShape = (g) => { const p = []; for (let i = 0; i < 72; i++) { const [x, z] = rim(i / 72, g); p.push([x, -z]); } return shapeFrom(p); };

function table(b) {
  const IV = '#f6efe3', cl = '#fdf4e6', ln = '#fffdf8';
  b.set({ pat: PAT.wood }, () => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) b.at(T(x * 0.57, 0, z * 0.215), () => b.lathe([[0.02, 0], [0.032, 0.02], [0.02, 0.05], [0.017, 0.12], [0.032, 0.2], [0.04, 0.3], [0.026, 0.4], [0.034, 0.43], [0.024, 0.46], [0.03, H - 0.12], [0.034, H - 0.03]], 16, (t) => mix('#e4d9c8', IV, 0.35 + t), { hard: false }));
    b.at(T(0, H - 0.075, 0), () => b.box(1.2, 0.09, 0.47, IV, { bevel: 0.006 })); b.at(T(0, 0.17, 0), () => b.box(1.14, 0.026, 0.4, '#efe6d8', { bevel: 0.006 }));
  });
  // 桌巾：垂下來的地方有一道一道的摺，最下面是一圈蕾絲
  b.set({ pat: 0 }, () => b.at(M(T(0, H - 0.014, 0), RX(-PI / 2)), () => b.slab(rimShape(0.004), 0.018, cl, { edge: '#ffffff' })));
  const fold = (t, u) => (0.013 * Math.cos(t * TAU * 23) + 0.007 * Math.cos(t * TAU * 11 + 1)) * smooth(0.12, 1, u), hang = (y0, y1, c, o = {}) => b.surf(o.n || 7, 288, (u, v) => { const q = lerp(y0, y1, u), k = (H - q) / 0.24, [x, z, nx, nz] = rim(v, 0.006 + 0.03 * smooth(0, 1, k) + (o.g || 0)), f = fold(v, k); return [x + nx * f, q + 0.004 - (o.wave ? o.wave * Math.abs(Math.sin(v * PI * 46)) * u : 0), z + nz * f, o.c ? o.c(u, v, k) : c, ...(o.uv ? o.uv(u, v) : [0, 0])]; }, true);
  b.set({ pat: 0, trans: 0.12 }, () => hang(H + 0.002, H - 0.19, cl, { c: (u, v, k) => mix(cl, '#f3e2cf', 0.5 - 0.5 * Math.cos(v * TAU * 23) * k) })); b.set({ pat: PAT.lace, trans: 0.2 }, () => hang(H - 0.15, H - 0.245, ln, { g: 0.007, n: 5, wave: 0.014, uv: (u, v) => [(1 - 2 * Math.abs(((v * 23) % 1) * 2 - 1)) * 0.8, 0.14 + u * 0.8] }));
  // 桌巾上一圈淡粉色的細邊、四角的小花
  b.set({ pat: 0 }, () => { const p = []; for (let i = 0; i <= 96; i++) { const [x, z] = rim(i / 96, -0.05); p.push([x, H + 0.0055, z]); } b.tube(p, 0.0024, '#eec3c9', 4); for (const x of [-1, 1]) for (const z of [-1, 1]) b.at(T(x * (HW - 0.1), H + 0.005, z * (HD - 0.1)), () => { b.ring(6, { L: 0.024, W: 0.011, prof: P.round, tilt: 1.45, c0: '#f0b9c3', c1: '#fbe0e2', nu: 3, nv: 2, pat: 0 }); bead(b, 0, 0.004, 0, 0.005, W.goldL); }); });
}
// 緞帶架：兩層橫桿，六捲緞帶
function ribbons(b) {
  const wd = '#f3e8d8'; b.set({ pat: PAT.wood }, () => { for (const s of [-1, 1]) { b.at(T(s * 0.165, 0, 0), () => { b.lathe([[0.012, 0], [0.012, 0.23], [0.017, 0.24], [0.012, 0.25], [0.018, 0.266], [0.0001, 0.284]], 14, wd, { hard: false }); b.at(T(0, 0.011, 0), () => b.box(0.03, 0.022, 0.13, wd, { bevel: 0.005 })); }); } });
  Object.keys(BOW).forEach((k, i) => { const x = ((i % 3) - 1) * 0.1, y = i < 3 ? 0.075 : 0.178, c = lighten(C(BOW[k]), k === 'cream' ? 0 : 0.34), gold = k === 'gold' ? -0.7 : 0; b.at(M(T(x, y, 0), RZ(PI / 2)), () => {
    b.set({ pat: 0 }, () => { for (const s of [-1, 1]) { b.lathe([[0.008, s * 0.033 - 0.003], [0.047, s * 0.033 - 0.003], [0.047, s * 0.033 + 0.003], [0.008, s * 0.033 + 0.003]], 26, '#fdf8ee'); b.lathe([[0.014, s * 0.0365], [0.0001, s * 0.0365 + 0.0005]], 14, '#e9d6bd'); } });
    b.set({ pat: 0, glow: gold }, () => b.lathe([[0.036, -0.029], [0.039, -0.02], [0.037, -0.008], [0.0395, 0.004], [0.037, 0.016], [0.0385, 0.029]], 26, (t) => mix(darken(c, 0.07), lighten(c, 0.14), (Math.sin(t * 40) + 1) / 2), { hard: false })); });
    // 垂下來的一小段
    b.set({ pat: 0, trans: 0.15, glow: gold }, () => b.surf(7, 2, (u, v) => { const e = (v - 0.5) * 0.05, L = 0.055 + 0.012 * ((i * 7) % 4); return [x + e, y - 0.004 - L * u - (u > 0.99 ? 0.009 * (1 - Math.abs(v * 2 - 1)) : 0), 0.039 + 0.01 * Math.sin(u * 4), mix(c, lighten(c, 0.2), u), v, u]; })); });
  b.set({ pat: PAT.wood }, () => { for (const y of [0.075, 0.178]) b.at(M(T(0, y, 0), RZ(PI / 2)), () => b.lathe([[0.0001, -0.18], [0.007, -0.18], [0.007, 0.18], [0.0001, 0.18]], 10, '#d9bb98')); });
}
// 包裝紙：一捲一捲插在木箱裡
function papers(b, r) {
  const wd = '#e3c7a5', wl = '#f1ddc2'; b.set({ pat: PAT.wood }, () => { for (const z of [-0.065, 0.065]) for (let i = 0; i < 2; i++) b.at(T(0, 0.036 + i * 0.066, z), () => b.box(0.3, 0.058, 0.01, i ? wl : wd, { bevel: 0.003 })); for (const x of [-0.147, 0.147]) for (let i = 0; i < 2; i++) b.at(T(x, 0.036 + i * 0.066, 0), () => b.box(0.01, 0.058, 0.13, i ? wl : wd, { bevel: 0.003 })); b.at(T(0, 0.006, 0), () => b.box(0.29, 0.01, 0.125, wd)); });
  b.set({ pat: 0 }, () => b.at(T(0, 0.068, 0.072), () => { b.slab(shapeFrom(scallop(0, 0, 0.034, 0.024, 12, 0.08)), 0.004, '#fffaf0'); b.at(M(T(0, 0, 0.005), RX(PI / 2)), () => b.ring(5, { L: 0.014, W: 0.007, prof: P.round, tilt: 1.4, c0: '#eeb3bd', c1: '#fbe0e0', nu: 2, nv: 2, pat: 0 })); }));
  Object.values(PAPER).forEach((p, i) => { const x = lerp(-0.112, 0.112, (i % 4) / 3) + (i > 3 ? 0.008 : 0), z = i < 4 ? -0.034 : 0.03, L = 0.3 + 0.045 * ((i * 5) % 4) / 3 + (i < 4 ? 0.05 : 0), rr = 0.021 + 0.003 * ((i * 3) % 3), k = [[PAT.dots, 9, 38 * L], [PAT.stripe, 6 / 1.5, 0], [PAT.print, 1.8, L * 7.6], [PAT.stars, 1, 3 * L]].find((q) => q[0] === p.pat); b.at(M(T(x, 0.012, z), RZ(-x * 0.75 + r.s(0.05)), RX(z < 0 ? -0.12 : 0.05)), () => {
    b.set({ pat: p.pat, trans: 0 }, () => b.surf(6, 20, (u, v) => { const a = v * TAU; return [Math.cos(a) * rr, u * L, -Math.sin(a) * rr, u > 0.99 ? C(p.e) : C(p.c), k ? v * k[1] : 0, k ? u * k[2] : 0]; }, true));
    b.set({ pat: 0 }, () => { b.disc(rr * 0.97, L - 0.004, p.l, 18); b.at(M(T(0, L - 0.003, 0), RX(-PI / 2)), () => b.ribbon(spiral(0, 0, rr * 0.18, rr * 0.92, 0, 2.6, 34), 0.0016, 0.006, darken(C(p.c), 0.12), p.e)); }); if (p.lace) b.set({ pat: PAT.lace, trans: 0.2 }, () => b.surf(3, 24, (u, v) => { const a = v * TAU, q = rr + 0.0025; return [Math.cos(a) * q, L * lerp(0.62, 0.95, u), -Math.sin(a) * q, '#fffdf9', (1 - 2 * Math.abs(((v * 2) % 1) * 2 - 1)) * 0.8, 0.15 + u * 0.75]; }, true)); b.set({ pat: 0 }, () => b.lathe([[rr + 0.001, L * 0.56], [rr + 0.0035, L * 0.575], [rr + 0.001, L * 0.59]], 18, ['#fbead0', '#e79cac', '#a1bb96', '#9ab7d5'][i % 4], { hard: false })); }); });
}
// 押花書：玫瑰色的布面、金色書角，封面框著一朵壓平的花
export function pressBook(b, r) {
  const w = 0.2, h = 0.262, t = 0.044, cv = '#e4b6bd', cd = '#d59fa9'; b.set({ pat: PAT.crepe }, () => { b.at(T(0, 0.004, 0), () => b.box(w, 0.007, h, cd, { bevel: 0.002 })); b.at(T(0, t, 0), () => b.box(w, 0.008, h, cv, { bevel: 0.003, edge: '#f7dcdf' })); b.at(M(T(-w / 2 + 0.001, t / 2 + 0.002, 0), RX(PI / 2)), () => b.lathe([[0.024, -h / 2], [0.024, h / 2]], 14, cv, { arc: PI, a0: PI / 2, hard: false })); });
  b.set({ pat: 0 }, () => { for (let i = 0; i < 5; i++) b.at(T(0.004, 0.0115 + i * 0.0068, 0), () => b.box(w - 0.016 - (i % 2) * 0.003, 0.0058, h - 0.014 - (i % 3) * 0.003, i % 2 ? '#fdf6e8' : '#f3e6d0')); });
  b.at(T(0.006, t + 0.0042, 0), () => {
    b.set({ pat: 0, glow: -0.85 }, () => { for (const x of [-1, 1]) for (const z of [-1, 1]) b.at(M(T(x * (w / 2 - 0.007) - 0.006, 0, z * (h / 2 - 0.001)), RY(0)), () => b.at(RX(-PI / 2), () => b.slab(shapeFrom([[0, 0], [-x * 0.034, 0], [0, z * 0.034]]), 0.0016, W.goldL))); const p = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU; p.push([Math.cos(a) * 0.063, 0.002, Math.sin(a) * 0.084]); } b.tube(p, 0.0024, W.gold, 5); });
    b.set({ pat: 0 }, () => { b.at(M(T(0, -0.0002, 0), RX(-PI / 2)), () => b.slab(shapeFrom(arc(0, 0, 0.062, 0, TAU, 36, 0.083).slice(0, -1)), 0.002, '#fff9ec')); b.at(T(0, 0.0034, -0.022), () => { b.ring(11, { L: 0.031, W: 0.0076, prof: P.round, tilt: 1.52, r0: 0.004, c0: '#cdb9e4', c1: '#efe6f8', nu: 3, nv: 2, pat: 0 }); b.at(S(1, 0.3, 1), () => b.ball(0, 0.004, 0, 0.0085, '#f0ca7c', { nu: 4, nv: 9 })); }); b.tube([[0, 0.003, 0.004], [0.003, 0.003, 0.03], [-0.004, 0.003, 0.062]], 0.0016, '#9db58d', 4); for (const [x, z, a] of [[0.002, 0.026, 0.8], [-0.001, 0.036, -2.4], [-0.003, 0.05, 0.6]]) b.at(M(T(x, 0.0032, z), RY(a)), () => b.petal({ L: 0.026, W: 0.0085, prof: P.leaf, tilt: 1.54, c0: '#93ad84', c1: '#c3d5b2', nu: 4, nv: 2, pat: PAT.vein })); });
  });
  // 夾在書裡的緞帶書籤和一片露出來的花瓣
  b.set({ pat: 0, trans: 0.15 }, () => { b.surf(6, 2, (u, v) => { const e = (v - 0.5) * 0.013; return [0.03 + e + 0.012 * Math.sin(u * 4), lerp(0.026, 0.004, smooth(0, 0.6, u)), h / 2 - 0.02 + u * 0.085 - (u > 0.99 ? 0.006 * (1 - Math.abs(v * 2 - 1)) : 0), mix('#f3d99c', '#e8bf6f', u), v, u]; }); });
}
// 花剪：金色的把手
function scissors(b) {
  b.set({ pat: 0, glow: -0.8 }, () => { for (const s of [-1, 1]) b.at(M(T(0, 0.006 + (s > 0 ? 0.003 : 0), 0), RY(s * 0.2)), () => { b.at(RX(-PI / 2), () => b.slab(shapeFrom([[0.004 * s, 0], [0.012 * s, 0.03], [0.009 * s, 0.075], [0.001 * s, 0.1], [-0.004 * s, 0.06], [-0.006 * s, 0]]), 0.003, '#f3ead6')); const p = []; for (let i = 0; i <= 26; i++) { const a = (i / 26) * TAU; p.push([-s * 0.021 + Math.cos(a) * 0.019, 0.0015, 0.066 + Math.sin(a) * 0.026]); } b.tube(p, 0.0042, W.goldL, 6); b.tube([[0, 0.0015, 0], [-s * 0.004, 0.0015, 0.02], [-s * 0.012, 0.0015, 0.042]], 0.0046, W.goldL, 6); }); b.ball(0, 0.012, 0.004, 0.0062, W.gold, { sy: 0.6 }); });
}
// 桌子後面兩根細柱，掛著小燈和三角旗
function garland(b) {
  const y0 = 1.8, A = [-0.86, -0.36], B = [0.86, -0.36], q = (t, d = 0.17) => [lerp(A[0], B[0], t), y0 - 0.03 - d * 4 * t * (1 - t), lerp(A[1], B[1], t)];
  b.set({ pat: PAT.wood }, () => { for (const [x, z] of [A, B]) b.at(T(x, 0, z), () => b.lathe([[0.032, 0], [0.034, 0.05], [0.016, 0.09], [0.014, y0 - 0.02], [0.022, y0], [0.014, y0 + 0.015], [0.024, y0 + 0.04], [0.0001, y0 + 0.075]], 14, '#f6efe3', { hard: false })); });
  b.set({ pat: 0 }, () => { b.tube([...Array(37)].map((_, i) => q(i / 36)), 0.0028, '#e9d9bd', 4); const cs = ['#f8d6db', '#fdf7ea', '#ddd3f0', '#d3e8dc', '#f9eac6', '#d3e2f1']; for (let i = 0; i < 11; i++) { const [x, y, z] = q((i + 0.5) / 11); b.at(M(T(x, y - 0.002, z), RZ((i - 5) * 0.012)), () => b.slab(shapeFrom([[-0.052, 0], [0.052, 0], [0, -0.1]]), 0.003, cs[i % 6], { edge: '#ffffff' })); } });
  b.set({ pat: 0, glow: 1.5, trans: 0.4 }, () => { for (let i = 0; i < 10; i++) { const [x, y, z] = q((i + 1) / 11); b.at(M(T(x, y - 0.024, z + 0.006), S(1, 1.25, 1)), () => b.ball(0, 0, 0, 0.0155, i % 2 ? '#fdeecb' : '#fbdcd2', { nu: 6, nv: 9 })); } });
}
// 桌子底下的花桶與花籃
function buckets(b, sc, r) {
  both(b, sc, T(-0.4, 0.183, 0.03), () => { b.set({ pat: 0 }, () => { b.lathe([[0.062, 0], [0.066, 0.004], [0.082, 0.15], [0.087, 0.155], [0.087, 0.164], [0.078, 0.162], [0.07, 0.1]], 28, (t) => mix('#a9cdbb', '#d2e8db', t)); b.lathe([[0.074, 0.05], [0.0775, 0.056], [0.0755, 0.062]], 28, '#fdf8ee', { hard: false }); }); for (let i = 0; i < 26; i++) { const a = i * GOLDEN, q = 0.075 * Math.sqrt((i + 0.5) / 26), h = 0.25 + 0.05 * (1 - q / 0.075) + r.s(0.02); sc.on(i % 3 ? 'blossom' : 'leaf', [Math.cos(a) * q * 1.35, h, Math.sin(a) * q * 1.35], [Math.cos(a) * 0.5, 1, Math.sin(a) * 0.5 + 0.3], i % 3 ? 0.036 : 0.07, i % 3 ? r.pick(['#f6c6ce', '#fdf0e4', '#d6c8ee']) : vary('#a9c19b', r, 0.08), r, 0.25); if (i % 3 === 0) b.tube([[Math.cos(a) * q * 0.7, 0.12, Math.sin(a) * q * 0.7], [Math.cos(a) * q * 1.3, h, Math.sin(a) * q * 1.3]], 0.0022, '#9db58d', 3); } });
  both(b, sc, T(0.36, 0.183, 0.02), () => { b.set({ pat: PAT.weave }, () => b.lathe([[0.085, 0], [0.095, 0.01], [0.115, 0.085], [0.12, 0.09], [0.112, 0.094], [0.1, 0.06]], 28, (t) => mix('#d9b88e', '#f0dab8', t), { hard: false })); for (let i = 0; i < 30; i++) { const a = i * GOLDEN, q = 0.1 * Math.sqrt((i + 0.5) / 30); sc.on(i % 4 ? 'rosette' : 'leaf', [Math.cos(a) * q, 0.105 + 0.045 * (1 - (q / 0.1) ** 2), Math.sin(a) * q], [Math.cos(a) * q * 8, 1, Math.sin(a) * q * 8], i % 4 ? 0.034 : 0.055, i % 4 ? r.pick(['#efb1bd', '#fbdcd6', '#fdeee6', '#f6c6a8']) : vary('#a9c19b', r, 0.08), r, 0.15); } });
}
// 樹籬往左邊接下去，後面多幾棵樹，站在桌子前面才不會看到盡頭
function beyond(b, sc, r) {
  const ring = (R, d0, d1, n) => [...Array(n + 1)].map((_, i) => { const a = lerp(d0, d1, i / n) * D2R; return [Math.sin(a) * R, -Math.cos(a) * R]; }), at = (d, q, fn) => { const a = d * D2R; both(b, sc, M(T(Math.sin(a) * q, 0, -Math.cos(a) * q), RY(-a)), fn); };
  hedge(b, sc, ring(10.7, -181, -141.4, 13), 1.05, 0.62, r, { face: 1, s: 0.095, den: 62, fs: 0.07, flowers: [[['#f8d9dc', '#fdf0ec', '#f3bdc6'], 7]] }); at(-153, 12.2, () => cypress(b, sc, { H: 3.8, n: 360 }, r)); at(-166, 12.4, () => roundTree(b, sc, { H: 3.7, cols: ['#c3d3a9', '#d5dfb8', '#b2c79c'], core: '#94aa82' }, r)); at(-179, 12.4, () => blossomTree(b, sc, { H: 3.9 }, r));
}

// 緞帶架上的六捲、紙箱裡的八捲、押花書，在桌上的哪裡（和上面畫的位置一致）
const spin = (x, y, z, ox, oz, a) => [ox + x * Math.cos(a) + z * Math.sin(a), H + y, oz - x * Math.sin(a) + z * Math.cos(a)];
const FIXED = [
  ...Object.keys(BOW).map((k, i) => { const p = spin(((i % 3) - 1) * 0.1, i < 3 ? 0.07 : 0.178, 0.02, -0.44, -0.1, 0.26); return ['ribbon', k, p, [p[0], p[1] - (i < 3 ? 0.03 : 0), p[2]], 0.052]; }),
  ...Object.keys(PAPER).map((k, i) => { const x = lerp(-0.112, 0.112, (i % 4) / 3) + (i > 3 ? 0.008 : 0), z = i < 4 ? -0.034 : 0.03, L = 0.3 + (0.045 * ((i * 5) % 4)) / 3 + (i < 4 ? 0.05 : 0), up = x * 0.75; return ['paper', k, spin(x + up * 0.17, 0.17, z, 0.45, -0.12, -0.2), spin(x + up * L, L, z + (i < 4 ? -0.12 : 0.05) * L, 0.45, -0.12, -0.2), i < 4 ? 0.026 : 0.03]; }),
  ['press', 0, spin(-0.05, 0.03, 0, 0.41, 0.13, -0.24), spin(0.05, 0.03, 0, 0.41, 0.13, -0.24), 0.1],
];

export class BenchSet {
  constructor(world) {
    this.w = world; this.root = new THREE.Group(); this.root.position.set(BENCH.x, 0, BENCH.z); this.root.rotation.y = BENCH.rot; world.scene.add(this.root);
    const b = new Batch(40000), sc = new Scatter(), r = rng('bench'); table(b); b.at(M(T(-0.44, H + 0.004, -0.1), RY(0.26)), () => ribbons(b)); b.at(M(T(0.45, H + 0.004, -0.12), RY(-0.2)), () => papers(b, r)); b.at(M(T(-0.35, H + 0.004, 0.115), RY(0.95), S(1.6)), () => scissors(b)); garland(b); buckets(b, sc, r);
    b.at(M(T(TOP[0], H + 0.004, TOP[2]), RX(-PI / 2)), () => { b.set({ pat: 0 }, () => { b.slab(shapeFrom(scallop(0, 0, 0.155, 0.155, 20, 0.05)), 0.003, '#f7d7da'); b.at(T(0, 0, 0.003), () => b.slab(shapeFrom(scallop(0, 0, 0.135, 0.135, 20, 0.05)), 0.0025, '#fffdf8')); }); }); b.at(T(TOP[0], TOP[1] - 0.004, TOP[2]), () => ringStand(b, 0.058, 0.092));
    for (let i = 0; i < 13; i++) { const a = r() * TAU, q = r.r(0.17, 0.3); sc.on(i % 3 ? 'blossom' : 'leaf', [clamp(Math.cos(a) * q * 1.35, -0.6, 0.6), H + 0.01, clamp(Math.sin(a) * q + 0.06, -0.2, 0.26)], [0, 1, 0], i % 3 ? 0.017 : 0.032, i % 3 ? r.pick(['#f6c6ce', '#fdf3dc', '#d9cdef']) : '#b3c8a3', r, 0.12); }
    this.root.add(mesh(b, 'fine'), ...sc.build(0.04, {}));
    // 押花書自己一個物件：指著它會輕輕跳起來
    const q = new Batch(3000); pressBook(q, r); this.book = mesh(q, 'fine'); this.book.position.set(0.41, H + 0.005, 0.13); this.book.rotation.y = -0.24; this.root.add(this.book); this.bk = 0;
    // 正在包的那一束
    this.holder = new THREE.Group(); this.holder.position.set(...TOP); this.root.add(this.holder); this.bq = null; this.k = 1; this.spin = this.tspin = 0; this.key = '';
    const fb = new Batch(9000), far = new Scatter(); beyond(fb, far, rng('beyond')); const g = (this.back = new THREE.Group()); g.add(mesh(fb, 'std'), ...far.build(0.22)); world.scene.add(g);
  }
  // 換上另一束。q 是空的就只剩桌子
  show(q, anim = true) {
    const key = q ? q.f.join() + q.w + q.r + (q.name || '') : ''; if (key === this.key) return; this.key = key; if (!q) { if (this.bq) { this.holder.remove(this.bq); this.bq.geometry.dispose(); this.bq = null; this.w.dirty(0.05); } return; }
    const g = bouquetGeo(q, 84); if (this.bq) { this.bq.geometry.dispose(); this.bq.geometry = g; } else { this.bq = new THREE.Mesh(g, mat().fine); this.bq.layers.enable(LAYER.shadow); this.bq.layers.enable(LAYER.height); this.holder.add(this.bq); } this.top = g.boundingBox.max.y; this.k = anim ? 0 : 1; this.w.dirty(anim ? 0.6 : 0.05);
  }
  // 綁好的時候轉一圈；拖曳時跟著手轉（quick：跟得緊一點）
  twirl() { this.tspin += TAU; } turn(a) { this.tspin += a; this.quick = 0.25; } hop() { if (this.bk <= 0) this.bk = 1; }
  // 桌上可以點的東西：[種類, 哪一個, 下端, 上端, 半徑]（桌面座標）
  spots() { const h = this.top || 0.5; return [['bouquet', 0, [TOP[0], TOP[1] + 0.1, TOP[2]], [TOP[0], TOP[1] + h - 0.12, TOP[2]], 0.17], ...FIXED]; }
  update(dt) {
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / 0.5); } const e = lerp(0.9, 1, easeOutBack(this.k)); this.holder.scale.set(e, lerp(0.94, 1, easeOutBack(this.k)), e); this.quick = Math.max(0, (this.quick || 0) - dt); if (Math.abs(this.tspin - this.spin) > 0.001) { this.spin += (this.tspin - this.spin) * (1 - Math.exp(-dt * (this.quick ? 16 : 3.4))); this.w.dirty(0.05); } else if (Math.abs(this.spin) > TAU) { const n = Math.trunc(this.spin / TAU) * TAU; this.spin -= n; this.tspin -= n; } this.holder.rotation.y = this.spin;
    if (this.bk > 0) { this.bk = Math.max(0, this.bk - dt / 0.5); this.book.position.y = H + 0.005 + 0.025 * Math.sin(this.bk * PI); }
  }
  // 桌上的一點在世界的哪裡
  at(x, y, z) { this.root.updateWorldMatrix(true, false); return this.root.localToWorld(_v.set(x, y, z)).clone(); }
}
