// 多種花共用的植株結構：低頭的花梗、爬藤小花架、長花穗
import * as K from './kit.js';
import * as H from './heads.js';
const { C, mix, TAU, PI, GOLDEN, lerp, smooth, M, T, RX, RY, RZ, S, G, path, wrapPath, stem, thread, leaf } = K;

// 花面朝向觀賞者（+Z），略微抬頭
export const toward = (p, r, o = {}) => { const d = p.dir(1); return H.face(p.at(1), [d[0] * (o.o ?? 0.6) + r.s(o.j ?? 0.25), (o.u ?? 0.7) + r.s(0.1), (o.f ?? 0.7) + d[2] * 0.3 + r.s(0.1)], [0, 1, 0], o.s || 1); };

// 從莖頂彎下來的花梗，回傳朝下的座標框（+Y = 花口方向）
export function nod(b, q, az, L, c, o = {}) {
  const ca = Math.cos(az), sa = Math.sin(az), rise = o.rise ?? 0.45, out = o.out ?? 0.75, dn = o.drop ?? 0.25, w = o.w || 0.0022, n = o.n || 6, pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n, x = out * L * Math.sin(t * PI / 2), y = rise * L * Math.sin(t * PI * 0.72) - dn * L * t * t; pts.push([q[0] + ca * x, q[1] + y, q[2] + sa * x]); }
  thread(b, pts, w, c); return H.face(pts[n], [ca * (o.lean ?? 0.3) + (o.dx || 0), -1, sa * (o.lean ?? 0.3) + (o.dz ?? 0.12)]);
}

// 爬藤用的迷你花塔：四根細柱＋兩道箍＋小尖頂
export function obelisk(b, Ht, R, o = {}) {
  const c = o.c || '#b9c0ae', c2 = o.c2 || '#d9dccd', n = o.n || 4, a0 = o.a0 ?? 0.55;
  b.set({ pat: 0, trans: 0 }, () => {
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, p = []; for (let j = 0; j <= 7; j++) { const t = j / 7, q = R * (1 - 0.82 * Math.pow(t, 1.7)); p.push([Math.cos(a) * q, Ht * 0.92 * t, Math.sin(a) * q]); } b.tube(p, 0.0032, (t) => mix(c, c2, t), 5); }
    for (const [t, k] of [[0.26, 1], [0.58, 1], [0.9, 1]]) { const q = R * (1 - 0.82 * Math.pow(t, 1.7)) + 0.002, p = []; for (let j = 0; j < 22; j++) { const a = (j / 22) * TAU; p.push([Math.cos(a) * q, Math.sin(a) * q]); } b.at(M(T(0, Ht * 0.92 * t, 0), RX(-PI / 2)), () => b.ribbon(p, 0.0026, 0.006 * k, c, c2, true)); }
    b.at(T(0, Ht * 0.92, 0), () => { b.lathe([[0.012, 0], [0.01, 0.006], [0.0045, 0.012], [0.0085, 0.022], [0.0085, 0.026], [0.003, 0.036], [0.0001, 0.046]], 9, (t) => mix(c, c2, t), { hard: false }); });
  });
}
// 繞著花塔往上爬的藤
export function vine(b, Ht, R, o) {
  const pts = [], n = o.n || 24, top = o.top ?? 1, turns = o.turns ?? 0.55; for (let i = 0; i <= n; i++) { const t = (i / n) * top, a = (o.a0 || 0) + t * turns * TAU, q = R * (1 - 0.82 * Math.pow(t, 1.7)) + 0.006 + 0.01 * Math.sin(t * 15 + (o.ph || 0)); pts.push([Math.cos(a) * q, Ht * 0.92 * t, Math.sin(a) * q]); }
  const p = wrapPath(pts), c = o.c || G.sage; b.set({ pat: 0, trans: 0.1 }, () => b.tube(pts, (t) => (o.r || 0.0032) * (1 - t * 0.45), (t) => mix(c[0], c[1], t), 4)); return p;
}
export const azOf = (q) => Math.atan2(q[2], q[0]);

// 花穗：沿莖螺旋排列，fn(frame, k, side) 畫每朵小花；one = 1 時全部朝前
export function spike(b, p, o, fn) {
  const n = o.n, t0 = o.t0 ?? 0.4, t1 = o.t1 ?? 0.99, one = o.one || 0;
  for (let j = 0; j < n; j++) { const k = j / (n - 1), t = lerp(t0, t1, Math.pow(k, o.pw || 1)), q = p.at(t); let a = j * GOLDEN; if (one) { const f = Math.atan2(Math.sin(a), Math.cos(a)); a = PI / 2 + f * (1 - one); } fn(q, a, k, j, t); }
}
