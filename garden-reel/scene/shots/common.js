// 各幕共用：種滿花圃、設定鏡頭、蝴蝶貼著鏡頭飛
import { THREE, V, D2R, lerp, plant, grass, rng, rel, TAU } from '../kit.js';

// 四個花圃都種得滿滿的：後排高、前排圓，顏色由粉到藍排開。skip(角度, 前排0／後排1) 回傳 true 的位置空出來
const BACK = ['delphinium', 'foxglove', 'hollyhock', 'lupin', 'snapdragon', 'delphinium', 'lily'], FRONT = ['peony', 'hydrangea', 'rose', 'ranunculus', 'anemone', 'dahlia', 'camellia', 'cosmos', 'lisianthus', 'bluepoppy'];
export function lush(f, q = 0.62, skip) {
  const g = new THREE.Group(), r = rng('lush'); let n = 0;
  for (const c of [-60, -30, 30, 60]) for (const [k, [R, y, L, m, s]] of [[5.55, 0.21, FRONT, 9, 1.05], [6.34, 0.43, BACK, 8, 1.1]].entries()) for (let i = 0; i < m; i++) {
    const a = (c + lerp(-11.8, 11.8, (i + 0.5) / m)) * D2R + r.s(0.012), Q = R + r.s(0.05), size = s * r.r(0.92, 1.12), rot = r() * TAU, id = L[(n * 3 + i) % L.length]; n++; if (skip && skip(a / D2R, k)) continue;
    g.add(plant(id, Math.sin(a) * Q, y, -Math.cos(a) * Q, size, { rot, seed: 'l' + ((n - 1) % 3), q }));
  }
  f.w.scene.add(g); return g;
}
// 鏡頭陣列 [x, y, z, 看向 x, y, z, 視角]
export const cam = (f, c, o) => Object.assign(f.cam, { p: c.slice(0, 3), at: c.slice(3, 6), fov: c[6], ...o });
// 把「鏡頭右、上、前幾公尺」的路線換成世界座標的路線
export const near = (track, off) => (t) => { const c = track(t); return rel({ p: c.slice(0, 3), at: c.slice(3, 6) }, ...off(t)); };

// 花道：廣場兩側各一排花，一路通到玻璃花房門口。w：離中線多遠；z0→z1：從哪裡到哪裡
const ROW = ['peony', 'lavender', 'ranunculus', 'rose', 'daisy', 'hydrangea', 'anemone', 'lisianthus', 'cosmos', 'lavender', 'peony', 'bluepoppy', 'camellia', 'gypsophila', 'dahlia'];
export function aisle(f, o = {}) {
  const w = o.w || 0.95, z0 = o.z0 ?? 2.6, z1 = o.z1 ?? -4.1, n = o.n || 22, r = rng('aisle'), g = new THREE.Group(), tuft = []; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const z = lerp(z0, z1, i / (n - 1)) + r.s(0.05), x = s * (w + (o.flare || 0.3) * (i / (n - 1)) + 0.13 * ((i % 3) - 1) + r.s(0.03)); g.add(plant(ROW[(i * 7 + (s > 0 ? 4 : 0)) % ROW.length], x, 0.02, z, r.r(0.82, 1.06) * (o.s || 1), { rot: r() * TAU, seed: 'a' + (i % 3), q: o.q || 0.62 })); for (let k = 0; k < 3; k++) tuft.push([x + r.s(0.11), z + r.s(0.13), r.r(0.55, 0.95)]); }
  f.w.scene.add(g); g.add(grass(f.w.scene, tuft, 0.02, { seed: 'aisle', n: 18 })); return g;
}

// 翅膀遮住整個畫面：蝴蝶頭朝右、背對著鏡頭，貼著鏡頭由左往右掠過，兩幕之間就藏在翅膀後面。
// k：0 照原本的路線飛、1 完全貼在鏡頭前；x：身體往右偏多少公尺；d：離鏡頭多遠
export function wingWipe(bf, c, k, x, d = 0.075) {
  if (k <= 0) return; const F = V(c.at[0] - c.p[0], c.at[1] - c.p[1], c.at[2] - c.p[2]).normalize(), R = F.clone().cross(V(0, 1, 0)).normalize(), U = R.clone().cross(F), a = 0.16, X = U.clone().multiplyScalar(Math.cos(a)).addScaledVector(R, -Math.sin(a)), Z = R.clone().multiplyScalar(Math.cos(a)).addScaledVector(U, Math.sin(a));
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, F.clone().negate(), Z)), p = V(...c.p).addScaledVector(F, d + 0.02).addScaledVector(R, x).addScaledVector(U, -0.062 + x * 0.16); bf.g.position.lerp(p, k); bf.g.quaternion.slerp(q, k); bf.pose(lerp(bf.fl, 0.16, k), 0);
}
export const CUT = 5.74, WING = (t) => (t - 5.74) * 0.82 - 0.034; // 翅膀遮住畫面的時間，和那前後身體往右移到哪裡（公尺）
