// 花圃後方的草地：造景可以擺在哪裡、會照顧到哪一座花圃。只有算式，遊戲規則、畫面和測試共用
const D2R = Math.PI / 180, { hypot, sin, cos, atan2, min, max, abs, sqrt } = Math;
export const BED_DEG = [-64.5, -25.5, 25.5, 64.5];
const at = (R, a) => ({ x: R * sin(a), z: -R * cos(a) });

// 以前的 16 個固定位置（每座花圃前排兩處 0～7、後排兩處 8～15）。還沒搬動過的造景仍站在原來的地方
const BACK = [-64.5, -51.5, -38.5, -25.5, 25.5, 38.5, 51.5, 64.5];
export const SPOTS = [...BED_DEG.flatMap((a) => [a - 8, a + 8]).map((a) => at(7.42, a * D2R)), ...BACK.map((a) => at(9.25, a * D2R))];
export const DECOR_N = SPOTS.length, bedSpots = (b) => [b * 2, b * 2 + 1, 8 + b * 2, 9 + b * 2], spotBed = (i) => (i % 8) >> 1;
// 離哪一座花圃最近
export const bedAt = (x, z) => { const a = atan2(x, -z) / D2R; return a < -45 ? 0 : a < 0 ? 1 : a < 45 ? 2 : 3; };
// 預設面向花園中央，turn 是另外再轉多少
export const facing = (x, z, turn = 0) => -atan2(x, -z) + turn;

// ---- 草地的範圍 ----
export const RIN = 6.86, ROUT = 10.26, PATH = 1.02;
const WALL = -8.98, LEFT = -1.6; // 花房門前的花臺、左邊紫藤棚的碎石地
// 草地上原本就有的東西：[x, z, 半徑]
const SOLID = [[8.5, 0, 2], [9.5, -2.68, 0.36], [9.62, -3.48, 0.5], [10.05, -2.4, 0.34], [2.25, -8.7, 0.42], [-2.25, -8.7, 0.42], [1.38, -8.75, 0.24], [-1.38, -8.75, 0.24], ...[-44, 44].map((a) => { const p = at(7.9, a * D2R); return [p.x, p.z, 0.36]; })];

// 造景的占地：把外框當成一顆膠囊，用三個圓排成一列代表。foot = { cx, cz, hx, hz }（中心偏移與半寬、半深）
export const DISC = { cx: 0, cz: 0, hx: 0.4, hz: 0.4 };
export function circles(x, z, rot, foot = DISC) {
  const { cx, cz, hx, hz } = foot, r = min(hx, hz), L = max(hx, hz) - r, c = cos(rot), s = sin(rot), ux = hx >= hz ? 1 : 0, uz = 1 - ux, o = [];
  for (const k of L > 0.03 ? [0, -1, 1] : [0]) { const lx = cx + ux * L * k, lz = cz + uz * L * k; o.push([x + lx * c + lz * s, z - lx * s + lz * c, r]); } return o;
}
// 這樣擺會撞到什麼：回傳撞得最深的那一處該往哪裡讓 [dx, dz, 深度]，都沒撞到就是 null
function clash(C, others, side) {
  let D = 0.0005, dx = 0, dz = 0; const put = (d, x, z) => { if (d > D) { D = d; dx = x * d; dz = z * d; } };
  for (const [x, z, r] of C) {
    const R = hypot(x, z) || 1e-6; put(RIN + r - R, x / R, z / R); put(R + r - ROUT, -x / R, -z / R); put(PATH + r - x * side, side, 0); if (abs(x) < 4.2) put(WALL + r - z, 0, 1); if (x < 0) put(z + r - LEFT, 0, -1);
    for (const [ox, oz, or] of SOLID) { const ex = x - ox, ez = z - oz, d = hypot(ex, ez) || 1e-6; put(or + r - d, ex / d, ez / d); }
    for (const [ox, oz, or] of others) { const ex = x - ox, ez = z - oz, d = hypot(ex, ez) || 1e-6; put(or + r - d, ex / d, ez / d); }
  }
  return D > 0.0005 ? [dx, dz, D] : null;
}
// 完全沒碰到東西（找空位時用，比 clash 快很多）
function free(C, others, side) {
  for (const [x, z, r] of C) {
    const R = hypot(x, z); if (R < RIN + r || R > ROUT - r || x * side < PATH + r || (abs(x) < 4.2 && z < WALL + r) || (x < 0 && z > LEFT - r)) return false;
    for (const o of others) { const a = x - o[0], b = z - o[1], q = r + o[2]; if (a * a + b * b < q * q) return false; } for (const o of SOLID) { const a = x - o[0], b = z - o[1], q = r + o[2]; if (a * a + b * b < q * q) return false; }
  } return true;
}
/* 想擺在 (x, z)：回傳最近、不會壓到東西的地方 { x, z, rot, bed }；整片草地都放不下就是 null
   turn 是轉了多少；others 是其他造景的占地（circles 的結果攤平） */
export function fit(x, z, turn = 0, foot = DISC, others = []) {
  const side = x < 0 ? -1 : 1, hit = (px, pz) => clash(circles(px, pz, facing(px, pz, turn), foot), others, side), out = (px, pz) => ({ x: px, z: pz, rot: facing(px, pz, turn), bed: bedAt(px, pz) });
  let px = x, pz = z; for (let n = 0; n < 40; n++) { const h = hit(px, pz); if (!h) return out(px, pz); px += h[0] * 1.02; pz += h[1] * 1.02; }
  // 卡在幾樣東西中間：從想擺的地方一圈一圈往外找（先拉回草地的範圍內再找）
  const R = hypot(x, z) || 1e-6, k = min(ROUT - 0.3, max(RIN + 0.3, R)) / R, bx = x * k, bz = z * k; for (let q = 0.06; q < 16; q += q < 1.2 ? 0.06 : 0.14) { const N = max(12, Math.ceil((q * 6.283) / 0.16)); let best = null, m = 1e9; for (let i = 0; i < N; i++) { const a = (i / N) * 6.28319, tx = bx + cos(a) * q, tz = bz + sin(a) * q; if (tx * side < 0 && q < 6) continue; const d = hypot(tx - x, tz - z), T = hypot(tx, tz); if (d >= m || T < RIN || T > ROUT || !free(circles(tx, tz, facing(tx, tz, turn), foot), others, tx < 0 ? -1 : 1)) continue; m = d; best = [tx, tz]; } if (best) return out(...best); }
  return null;
}
// 有沒有壓到東西（測試用，也用來檢查存檔裡的位置）
export const clear = (x, z, turn = 0, foot = DISC, others = []) => !clash(circles(x, z, facing(x, z, turn), foot), others, x < 0 ? -1 : 1);
