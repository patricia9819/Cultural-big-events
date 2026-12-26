// 四座石磚花圃：兩階高低、石材壓頂、角柱圓球；土壤乾濕即時變色
import { THREE, Batch, PAT, C, W, mix, lighten, darken, vary, TAU, PI, lerp, smooth, clamp, M, T, RX, RY, RZ, S, rng, mesh, mat, sector, polar, brickRow } from './craft.js';
import { bead as dot } from '../flora/kit.js';
import { BED_DEG } from '../game/lawn.js';

const D2R = PI / 180;
export const BED_ANG = BED_DEG.map((a) => a * D2R), HALF = 15.4 * D2R, R0 = 5.12, R1 = 5.93, R2 = 6.74, Y0 = 0.2, Y1 = 0.42;
export const CELL_R = [5.55, 6.34], CELL_DA = 7.15 * D2R, CELL_Y = [0.215, 0.435];
// 戶外 32 格：bed*8 + row*4 + col
export const OUT_CELLS = []; for (let k = 0; k < 4; k++) for (let row = 0; row < 2; row++) for (let j = 0; j < 4; j++) { const a = BED_ANG[k] + (j - 1.5) * CELL_DA, [x, z] = polar(CELL_R[row], a); OUT_CELLS.push({ i: OUT_CELLS.length, bed: k, row, col: j, a, x, y: CELL_Y[row], z, rot: -a }); }
export const DECOR_R = 7.42, SOIL_N = 18;

export function buildBeds(seed = 'beds') {
  const r = rng(seed), g = new THREE.Group(), b = new Batch(40000), BR = [W.brick, W.brickL, '#e6c8bc', '#d8b3a8', '#efd9cf'];
  const arcPts = (R, a0, a1, n = 14) => { const p = []; for (let i = 0; i <= n; i++) p.push(polar(R, lerp(a0, a1, i / n))); return p; };
  for (const c of BED_ANG) {
    const a0 = c - HALF, a1 = c + HALF, D = 0.13; const wall = (R, y0, n, h) => { for (let k = 0; k < n; k++) brickRow(b, arcPts(R, a0, a1), y0 + k * h, h, D, 0.23, BR, r, { half: k % 2 }); };
    wall(R0 + D / 2, 0.02, 2, 0.078); wall(R1, 0.2, 2, 0.095); wall(R2 - D / 2, 0.02, 4, 0.092);
    for (const [a, s] of [[a0, 1], [a1, -1]]) { const q = a + s * 0.0115; for (let k = 0; k < 2; k++) brickRow(b, [polar(R0 + 0.02, q), polar(R1, q)], 0.02 + k * 0.078, 0.078, D, 0.23, BR, r, { half: k % 2 }); for (let k = 0; k < 4; k++) brickRow(b, [polar(R1, q), polar(R2 - 0.02, q)], 0.02 + k * 0.092, 0.092, D, 0.23, BR, r, { half: k % 2 }); }
    // 壓頂
    const cap = (r0, r1, y, n, aa0 = a0 - 0.004, aa1 = a1 + 0.004) => { for (let i = 0; i < n; i++) sector(b, r0, r1, lerp(aa0, aa1, i / n), lerp(aa0, aa1, (i + 1) / n), y, 0.036, vary(r.pick(['#f1ebe1', '#ebe3d8', '#f4eee6']), r, 0.025), { bevel: 0.011, gap: 0.004, edge: '#fbf8f2' }); };
    cap(R0 - 0.02, R0 + 0.155, 0.176, 8); cap(R1 - 0.09, R1 + 0.085, 0.39, 8); cap(R2 - 0.155, R2 + 0.02, 0.388, 9);
    for (const [q0, q1] of [[a0 - 0.004, a0 + 0.027], [a1 - 0.027, a1 + 0.004]]) { for (let i = 0; i < 2; i++) sector(b, lerp(R0 + 0.155, R1 - 0.09, i / 2), lerp(R0 + 0.155, R1 - 0.09, (i + 1) / 2), q0, q1, 0.176, 0.036, vary('#efe8de', r, 0.02), { bevel: 0.011, gap: 0.004 }); for (let i = 0; i < 2; i++) sector(b, lerp(R1 + 0.085, R2 - 0.155, i / 2), lerp(R1 + 0.085, R2 - 0.155, (i + 1) / 2), q0, q1, 0.388, 0.036, vary('#efe8de', r, 0.02), { bevel: 0.011, gap: 0.004 }); }
    // 角柱與圓球
    for (const a of [a0 + 0.0125, a1 - 0.0125]) { const [x, z] = polar(R0 + 0.075, a); b.at(M(T(x, 0, z), RY(-a)), () => { b.set({ pat: PAT.stone }, () => { b.at(T(0, 0.12, 0), () => b.box(0.19, 0.24, 0.19, '#e9e1d5', { bevel: 0.012, noBottom: true })); b.at(T(0, 0.256, 0), () => b.box(0.23, 0.032, 0.23, '#f3ede3', { bevel: 0.01 })); b.lathe([[0.07, 0.272], [0.05, 0.284], [0.038, 0.294], [0.052, 0.306], [0.07, 0.322], [0.079, 0.35], [0.07, 0.38], [0.045, 0.4], [0.014, 0.411], [0.009, 0.42], [0.0001, 0.432]], 18, (t) => mix('#ddd3c6', '#f6f1e8', t), { hard: false }); }); b.set({ pat: 0, glow: -1 }, () => b.at(T(0, 0.297, 0), () => { const p = []; for (let i = 0; i < 20; i++) { const an = (i / 20) * TAU; p.push([Math.cos(an) * 0.043, Math.sin(an) * 0.043]); } b.at(RX(-PI / 2), () => b.ribbon(p, 0.006, 0.006, W.gold, W.goldL, true)); })); }); }
    // 土的底層
    b.set({ pat: 0 }, () => { for (const [r0, r1, y] of [[R0 + 0.1, R1, 0.178], [R1, R2 - 0.1, 0.392]]) b.surf(1, 12, (u, v) => { const [x, z] = polar(lerp(r0, r1, u), lerp(a0 + 0.02, a1 - 0.02, v)); return [x, y, z, C('#8d7362')]; }); });
  }
  g.add(mesh(b, 'std'));
  // 每格土壤（顏色會隨濕度改變）。同一排的格子高度連續，格與格之間只有一道淺淺的凹痕
  const s = new Batch(24000), N = SOIL_N, rows = [[R0 + 0.16, R1 - 0.095], [R1 + 0.09, R2 - 0.16]], range = [], dryC = C(W.soilDry), PEB = ['#efe6da', '#ecd3cb', '#d9d4d0', '#e4d6bd'].map((c) => C(c).map((x, k) => (x / dryC[k]) * 0.92));
  for (const c of OUT_CELLS) { const v0 = s.count, [ra, rb] = rows[c.row], E0 = BED_ANG[c.bed] - HALF + 0.018, E1 = BED_ANG[c.bed] + HALF - 0.018, A = (v) => lerp(c.col === 0 ? E0 : c.a - CELL_DA / 2, c.col === 3 ? E1 : c.a + CELL_DA / 2, v); // 兩端在石板下方收邊，才不會和石板同高而破碎
    const top = (u, v) => { const [x, z] = polar(lerp(ra, rb, u), A(v)), dv = (v - 0.5) * 2, pr = 1 - Math.pow(Math.abs(u - 0.5) * 2, 2.6), end = c.col === 0 && dv < 0 ? smooth(0.02, 0.15, (A(v) - E0) * CELL_R[c.row]) : c.col === 3 && dv > 0 ? smooth(0.02, 0.15, (E1 - A(v)) * CELL_R[c.row]) : 1 - 0.2 * Math.pow(Math.abs(dv), 7); return [x, CELL_Y[c.row] - 0.034 + 0.036 * pr * end + 0.0045 * Math.sin(x * 61 + z * 37) * pr * end + 0.0025 * Math.sin(x * 113 - z * 91), z]; };
    s.set({ pat: PAT.soil }, () => s.surf(N, N, (u, v) => { const [x, y, z] = top(u, v); return [x, y, z, [1, 1, 1], (v - 0.5) * 2, u]; }));
    s.set({ pat: 0 }, () => { for (let i = 0; i < 20; i++) { const u = r.r(0.05, 0.95), v = r.r(0.05, 0.95), [x, y, z] = top(u, v), k = r.r(0.0045, 0.012) * (i % 7 === 0 ? 1.35 : 1); s.at(M(T(x, y + k * 0.25, z), RY(r() * 3), RZ(r.s(0.5))), () => dot(s, 0, 0, 0, k, [1, 1, 1], 0.7, [1.12, 1.1, 1.08])); }
      for (let i = 0; i < 4; i++) { const u = r() < 0.5 ? r.r(0.03, 0.2) : r.r(0.8, 0.97), v = r.r(0.03, 0.97), [x, y, z] = top(u, v), k = r.r(0.007, 0.0135), q = r.pick(PEB); s.at(M(T(x, y + k * 0.2, z), RY(r() * 3), S(1.25, 0.62, 1)), () => s.ball(0, 0, 0, k, q, { nu: 5, nv: 8, c2: q.map((h) => h * 1.08) })); } });
    range.push([v0, s.count]); }
  const soil = mesh(s, 'std'); g.add(soil); g.userData.soil = soilPaint(soil, range);
  return g;
}

// 依濕度塗土色：0 = 乾燥淺褐、1 = 濕潤深褐；同一排相鄰格的邊界柔和融合
export function soilPaint(m, range) {
  const col = m.geometry.attributes.color, base = col.array.slice(), dry = C(W.soilDry), wet = C(W.soilWet), last = new Float32Array(range.length).fill(0.25), jit = new Float32Array(col.count), side = new Float32Array(col.count); const pos = m.geometry.attributes.position.array; for (let i = 0; i < jit.length; i++) { const q = Math.sin(Math.round(pos[i * 3] * 500) * 12.9898 + Math.round(pos[i * 3 + 2] * 500) * 78.233) * 43758.5453; jit[i] = 0.95 + 0.1 * (q - Math.floor(q)); }
  range.forEach(([a, z], i) => { const w = SOIL_N + 1, grid = a + w * w; for (let v = a; v < z; v++) { const x = v < grid ? (((v - a) % w) / SOIL_N - 0.5) * 2 : 0; side[v] = Math.sign(x) * 0.5 * Math.pow(smooth(0.35, 1, Math.abs(x)), 1.3); } });
  const nb = (i, s) => { const j = i + s; return j >= 0 && j < range.length && Math.floor(j / 4) === Math.floor(i / 4) ? j : i; };
  const paint = (i) => { const [a, z] = range[i], L = last[nb(i, -1)], R = last[nb(i, 1)], o = last[i]; for (let v = a; v < z; v++) { const s = side[v], w = s < 0 ? lerp(o, L, -s) : lerp(o, R, s), t = smooth(0.05, 0.85, w); for (let k = 0; k < 3; k++) col.array[v * 3 + k] = base[v * 3 + k] * (dry[k] + (wet[k] - dry[k]) * t) * jit[v]; } };
  range.forEach((_, i) => paint(i)); col.needsUpdate = true;
  return (i, w) => { w = clamp(w); if (Math.abs(last[i] - w) < 0.012) return; last[i] = w; paint(i); for (const s of [-1, 1]) if (nb(i, s) !== i) paint(nb(i, s)); col.needsUpdate = true; };
}
