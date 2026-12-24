// 地面：草坪、圓形石磚廣場、花朵鑲嵌、三條石板步道
import { THREE, Batch, PAT, P, C, W, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, clamp, M, T, RX, RY, RZ, S, rng, mesh, stone, sector, polar, soften, brickRow, Scatter, arc } from './craft.js';

export const PLAZA_R = 4.92, FOUNTAIN = [8.5, 0, 0.0];
const STONES = ['#e6ddd1', '#dcd2c6', '#ece4d9', '#e4d2c9', '#d9d4cc', '#e9dccb', '#d5cfca'];

// 沿 −Z 鋪出去的石板步道（本地座標），長 len、寬 w
function pathSlabs(b, len, w, r) {
  b.set({ pat: 0 }, () => b.at(T(0, 0.006, -len / 2), () => b.box(w + 0.3, 0.02, len, '#c9bfae', { bevel: 0.004, noBottom: true })));
  let z = 0; while (z < len - 0.12) { const d = Math.min(len - z, r.r(0.46, 0.64)), n = r() < 0.45 ? 2 : 3, cuts = [0]; for (let i = 1; i < n; i++) cuts.push(i / n + r.s(0.08)); cuts.push(1);
    for (let i = 0; i < n; i++) { const x0 = -w / 2 + cuts[i] * w + 0.014, x1 = -w / 2 + cuts[i + 1] * w - 0.014, j = () => r.s(0.014); const p = soften([[x0 + j(), -z - 0.014 + j()], [x1 + j(), -z - 0.014 + j()], [x1 + j(), -z - d + 0.014 + j()], [x0 + j(), -z - d + 0.014 + j()]], 0.12); stone(b, p, 0.012, 0.05 + r.s(0.006), vary(r.pick(STONES), r, 0.04), { bevel: 0.016, tilt: r.s(0.008) }); } z += d; }
  for (const s of [1, -1]) brickRow(b, [[s * (w / 2 + 0.075), 0], [s * (w / 2 + 0.075), -len]], 0.008, 0.075, 0.105, 0.24, [W.brick, W.brickL, '#e3c4b8'], r);
}

export function buildGround(seed = 'ground') {
  const r = rng(seed), g = new THREE.Group(), out = [];
  // 草坪：同心圓網格，顏色有深淺雲紋
  { const b = new Batch(8000), nr = 34, na = 96; const cA = C(W.lawn), cB = C('#cbd7b1'), cD = C(W.lawnD);
    b.set({ pat: 0 }, () => b.surf(nr, na, (u, v) => { const R = Math.pow(u, 1.5) * 46, a = v * TAU, x = Math.cos(a) * R, z = -Math.sin(a) * R; const n = Math.sin(x * 0.7 + 1.3) * Math.cos(z * 0.6) * 0.5 + Math.sin(x * 0.23 - z * 0.31) * 0.5, hill = smooth(15, 40, R) * 1.4 + (R > 12 ? 0.05 * Math.sin(x * 0.5) * Math.sin(z * 0.43) : 0); let c = mix(cA, n > 0 ? cB : cD, Math.abs(n) * 0.75); return [x, hill, z, c, v * 2 - 1, u]; }, true));
    const m = mesh(b, 'big', { noCull: true }); m.layers.disable(1); out.push(m); }
  // 廣場
  const b = new Batch(30000);
  b.set({ pat: 0 }, () => { b.lathe([[PLAZA_R + 0.1, 0.0], [PLAZA_R + 0.1, 0.016], [PLAZA_R + 0.09, 0.02], [0.0001, 0.021]], 72, '#cbc1b1'); });
  const ring = (r0, r1, n, cs, o = {}) => { const off = r() * TAU; for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU, w = (TAU / n) * (1 + r.s(0.0)); sector(b, r0, r1, a, a + w, 0.012, 0.05 + r.s(0.004), vary(typeof cs === 'function' ? cs(i) : r.pick(cs), r, 0.035), { bevel: 0.014, tilt: r.s(0.006), gap: 0.009, ...o }); } };
  ring(PLAZA_R - 0.24, PLAZA_R, 116, [W.brick, W.brickL, '#e6cbbf', '#dfc2b6'], { n: 1 });
  let R = PLAZA_R - 0.25; for (const [w, n] of [[0.31, 62], [0.3, 57], [0.31, 52], [0.3, 47], [0.31, 43]]) { ring(R - w, R, n, STONES); R -= w; }
  ring(R - 0.15, R, 80, (i) => (i % 2 ? '#cfdccb' : '#efdcd5'), { n: 1 }); R -= 0.15;
  for (const [w, n] of [[0.31, 38], [0.3, 33], [0.31, 28]]) { ring(R - w, R, n, STONES); R -= w; }
  // 中央花朵鑲嵌
  const Rm = R; ring(Rm - 0.13, Rm, 40, (i) => (i % 2 ? '#d9cfe4' : '#f3e4c6'), { n: 1 });
  const ins = Rm - 0.14, y0 = 0.012, h = 0.052; b.set({ pat: 0 }, () => {});
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; sector(b, ins * 0.56, ins, a, a + TAU / 16, y0, h - 0.006, vary(i % 2 ? '#efe8dc' : '#e2e9dd', r, 0.03), { bevel: 0.008, n: 3, gap: 0.004 }); sector(b, 0, ins * 0.56, a, a + TAU / 16, y0, h - 0.006, vary(i % 2 ? '#f1ebe0' : '#e9e6da', r, 0.03), { bevel: 0.008, n: 2, gap: 0.004 }); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, p = [], L = ins * 0.93, w = ins * 0.17; for (let j = 0; j <= 14; j++) { const t = j / 14, q = Math.sin(PI * Math.pow(t, 0.8)) * w; p.push([t, q]); } const pts = [...p.map(([t, q]) => [t, q]), ...p.slice(1, -1).reverse().map(([t, q]) => [t, -q])].map(([t, q]) => { const rr = lerp(ins * 0.17, L, t), an = a; return [Math.sin(an) * rr + Math.cos(an) * q, -Math.cos(an) * rr + Math.sin(an) * q]; }); stone(b, pts, y0, h + 0.006, ['#efc6c8', '#d8cbe9', '#f5e0b4', '#c9dfce'][i % 4], { bevel: 0.01, pat: PAT.none }); }
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU, L = ins * 0.6, w = ins * 0.09, pts = []; for (const [t, q] of [[0.3, 0], [0.5, 1], [0.7, 0.85], [0.9, 0.35], [1, 0], [0.9, -0.35], [0.7, -0.85], [0.5, -1]]) pts.push([Math.sin(a) * L * t + Math.cos(a) * q * w, -Math.cos(a) * L * t + Math.sin(a) * q * w]); stone(b, pts, y0, h + 0.002, '#f7f1e6', { bevel: 0.01, pat: 0 }); }
  { const p = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; p.push([Math.cos(a) * ins * 0.165, Math.sin(a) * ins * 0.165]); } stone(b, p, y0, h + 0.012, '#f3d5a6', { bevel: 0.016, pat: 0, dome: 0.012 }); }
  b.set({ pat: 0, glow: -1 }, () => { for (const [rr, w] of [[ins * 0.185, 0.012], [Rm - 0.005, 0.012], [ins + 0.004, 0.01]]) { const p = []; for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; p.push([Math.cos(a) * rr, Math.sin(a) * rr]); } b.at(M(T(0, 0.058, 0), RX(-PI / 2)), () => b.ribbon(p, w, 0.014, W.gold, W.goldL, true)); } });
  // 步道
  b.at(T(0, 0, -PLAZA_R - 0.02), () => pathSlabs(b, 4.36, 1.86, r));
  b.at(M(T(-PLAZA_R - 0.02, 0, 0), RY(PI / 2)), () => pathSlabs(b, 1.75, 1.86, r));
  b.at(M(T(PLAZA_R + 0.02, 0, 0), RY(-PI / 2)), () => pathSlabs(b, 1.4, 1.86, r));
  // 噴泉周圍的環形鋪面
  b.at(T(...FOUNTAIN), () => { b.set({ pat: 0 }, () => b.lathe([[2.34, 0.0], [2.34, 0.014], [0.0001, 0.016]], 48, '#cbc1b1')); const rg = (r0, r1, n, cs) => { for (let i = 0; i < n; i++) sector(b, r0, r1, (i / n) * TAU, ((i + 1) / n) * TAU, 0.01, 0.045 + r.s(0.004), vary(r.pick(cs), r, 0.04), { bevel: 0.013, gap: 0.008 }); }; rg(2.12, 2.32, 56, [W.brick, W.brickL]); rg(1.74, 2.1, 30, STONES); rg(1.4, 1.72, 24, STONES); });
  out.push(mesh(b, 'std', { noCull: true }));
  // 草叢與小花：沿著步道、花圃邊緣散佈
  const sc = new Scatter(), gc = ['#a9bd8d', '#bccd9f', '#9bb189', '#c9d6ae'], tuft = (x, z, k = 1) => sc.put('grass', M(T(x, 0, z), RY(r() * TAU), S(r.r(0.09, 0.17) * k)), vary(r.pick(gc), r, 0.08));
  const inPave = (x, z) => { const R2 = Math.hypot(x, z); if (R2 < 5.05) return true; if (Math.abs(x) < 1.12 && z < 0 && z > -9.6) return true; if (Math.abs(z) < 1.12 && x < 0 && x > -7) return true; if (Math.hypot(x - FOUNTAIN[0], z) < 2.4 || (x > 0 && x < 8 && Math.abs(z) < 1.12)) return true; if (Math.abs(x) < 3.7 && z < -9.2) return true; const a = Math.atan2(x, -z) * 180 / PI, d = Math.min(...[-64.5, -25.5, 25.5, 64.5].map((q) => Math.abs(a - q))); return d < 16.2 && R2 < 6.85; };
  let n = 0; while (n < 1500) { const a = r.s(2.5), R2 = Math.sqrt(r.r(4.9 * 4.9, 11 * 11)), x = Math.sin(a) * R2, z = -Math.cos(a) * R2; n++; if (inPave(x, z)) continue; tuft(x, z, R2 > 9 ? 1.25 : 1); if (n % 13 === 0) for (let k = 0; k < 3; k++) sc.put('blossom', M(T(x + r.s(0.12), r.r(0.05, 0.1), z + r.s(0.12)), RX(r.s(0.4)), RY(r() * TAU), S(r.r(0.018, 0.028))), r.pick(['#fffaf2', '#f7dbe2', '#fbeecb', '#dcd3ee'])); }
  for (let i = 0; i < 420; i++) { const a = r.s(2.4), R2 = PLAZA_R + 0.12 + r() * 0.08, x = Math.sin(a) * R2, z = -Math.cos(a) * R2; if (!inPave(x * 1.03, z * 1.03) || Math.abs(Math.abs(a) - PI * 0.75) < 0.5) tuft(x, z, 0.75); }
  out.push(...sc.build(0.05, { noHeight: true }));
  g.add(...out); g.userData.near = out.slice(1); return g;
}
