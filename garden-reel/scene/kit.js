// 影片用的小工具：運鏡曲線、佈景、紙愛心、飛行
import * as THREE from 'three';
import { Batch, PAT } from '../../garden/src/core/batch.js';
import { paperMaterial, U } from '../../garden/src/core/paper.js';
import { LAYER } from '../../garden/src/core/engine.js';
import { SPECIES, buildPlant } from '../../garden/src/flora/index.js';
import { shapeFrom, mat } from '../../garden/src/world/craft.js';
import { C, lighten, darken, mix, clamp, lerp, smooth, rng, TAU, PI } from '../../garden/src/core/util.js';

export { THREE, Batch, PAT, paperMaterial, U, LAYER, SPECIES, buildPlant, shapeFrom, mat, C, lighten, darken, mix, clamp, lerp, smooth, rng, TAU, PI };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const D2R = PI / 180;
export const inOut = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const inOutSine = (x) => 0.5 - 0.5 * Math.cos(PI * clamp(x));
export const outCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
export const outExpo = (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(x)));
export const outBack = (x, c = 1.7) => { x = clamp(x) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
export const spring = (x, d = 5, f = 9) => (x <= 0 ? 0 : 1 - Math.exp(-d * x) * Math.cos(f * x)); // 晃一下再停
export const span = (t, a, b) => clamp((t - a) / (b - a));

// 平滑曲線：keys = [[時間, 數值…], …]，經過每一個點，速度連續；兩端預設慢慢起步、慢慢停；still 列出要完全停住的時間
export function track(keys, o = {}) {
  const n = keys.length, m = keys[0].length - 1, T = keys.map((k) => k[0]), M = keys.map((k, i) => { const r = [], stop = o.still && o.still.includes(T[i]); for (let d = 1; d <= m; d++) { if (stop) r.push(0); else if (i === 0) r.push(o.start === 'free' ? (keys[1][d] - k[d]) / (T[1] - T[0]) : 0); else if (i === n - 1) r.push(o.end === 'free' ? (k[d] - keys[i - 1][d]) / (T[i] - T[i - 1]) : 0); else { const h0 = T[i] - T[i - 1], h1 = T[i + 1] - T[i], s0 = (k[d] - keys[i - 1][d]) / h0, s1 = (keys[i + 1][d] - k[d]) / h1; r.push((s0 * h1 + s1 * h0) / (h0 + h1)); } } return r; });
  return (t) => { if (t <= T[0]) return keys[0].slice(1).map((v, d) => (o.start === 'free' ? v + M[0][d] * (t - T[0]) : v)); if (t >= T[n - 1]) return keys[n - 1].slice(1).map((v, d) => (o.end === 'free' ? v + M[n - 1][d] * (t - T[n - 1]) : v)); let i = 0; while (t > T[i + 1]) i++; const h = T[i + 1] - T[i], s = (t - T[i]) / h, s2 = s * s, s3 = s2 * s, r = []; for (let d = 0; d < m; d++) r.push((2 * s3 - 3 * s2 + 1) * keys[i][d + 1] + (s3 - 2 * s2 + s) * h * M[i][d] + (-2 * s3 + 3 * s2) * keys[i + 1][d + 1] + (s3 - s2) * h * M[i + 1][d]); return r; };
}

// ---- 佈景用的花：同一種花共用模型，擺在任何地方 ----
const geos = new Map();
export function plantGeo(id, st = 4, seed = 'a', q = 0.8) { const k = id + st + seed + q; if (!geos.has(k)) geos.set(k, buildPlant(id, st, seed, q, { hands: true })); return geos.get(k); }
export function plant(id, x, y, z, s = 1.2, o = {}) {
  const m = new THREE.Mesh(plantGeo(id, o.stage ?? 4, o.seed || 'a', o.q || 0.8), o.mat || mat().fine); m.position.set(x, y, z); m.rotation.y = o.rot ?? 0; m.scale.setScalar(s); m.layers.enable(LAYER.shadow); if (o.height !== false) m.layers.enable(LAYER.height); m.userData.s = s; return m;
}
// 一整片花：spec = [[id, x, z, 大小, 轉角], …]
export function patch(scene, y, spec, o = {}) { const g = new THREE.Group(); spec.forEach(([id, x, z, s, r], i) => g.add(plant(id, x, y + (o.y ? o.y(x, z) : 0), z, s ?? 1.2, { rot: r ?? i * 2.4, seed: 'p' + (i % 3), q: o.q || 0.8, mat: o.mat }))); scene.add(g); return g; }

// 紙草：一叢一叢細長的草，蓋住草地
export function grassGeo(seed = 'g', n = 26, o = {}) { const r = rng(seed), b = new Batch(3000), cs = o.c || ['#a9c394', '#bccf9f', '#98b68c', '#cbd9ab']; b.set({ trans: 0.35 }, () => { for (let i = 0; i < n; i++) { const a = r() * TAU, R = Math.sqrt(r()) * (o.R || 0.11), L = r.r(0.09, 0.2) * (o.h || 1), c = C(r.pick(cs)); b.at(new THREE.Matrix4().makeTranslation(Math.cos(a) * R, 0, Math.sin(a) * R), () => b.petal({ phi: r() * TAU, L, W: r.r(0.0035, 0.006), prof: (t) => Math.pow(1 - t, 0.6) * 0.9 + 0.1 * (1 - t), tilt: r.r(0.05, 0.35), bend: r.r(0.2, 0.9), c0: darken(c, 0.12), c1: lighten(c, 0.12), ew: 0.2, nu: 5, nv: 2, pat: 0 })); } }); b.swayByHeight(0.35, 1, 1.5); return b.geometry(); }
export function grass(scene, pts, y, o = {}) { const G = [0, 1, 2].map((i) => grassGeo('g' + i + (o.seed || ''), o.n || 26, o)), by = [[], [], []], r = rng('gp'); pts.forEach((p, i) => by[i % 3].push(p)); const g = new THREE.Group(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V(0, 1, 0); by.forEach((L, k) => { if (!L.length) return; const m = new THREE.InstancedMesh(G[k], mat().fine, L.length); L.forEach(([x, z, s], i) => { q.setFromAxisAngle(up, r() * TAU); const z2 = (s ?? 1) * r.r(0.8, 1.25); m.setMatrixAt(i, M.compose(V(x, y, z), q, V(z2, z2, z2))); }); m.frustumCulled = false; m.layers.enable(LAYER.height); if (o.shadow !== false) m.layers.enable(LAYER.shadow); g.add(m); }); scene.add(g); return g; }

// ---- 紙愛心與虛線 ----
export function heartGeo(R = 0.02, c = '#f0a3b4') { const p = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, x = 16 * Math.pow(Math.sin(a), 3), y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); p.push([(x / 17) * R, ((y + 2) / 17) * R]); } p.reverse(); const b = new Batch(400); b.set({ pat: 0, trans: 0.3, glow: 0.25 }, () => { b.at(new THREE.Matrix4().makeTranslation(0, 0, -R * 0.09), () => b.slab(shapeFrom(p), R * 0.18, c, { edge: lighten(C(c), 0.55) })); b.at(new THREE.Matrix4().makeTranslation(0, 0, R * 0.09), () => b.slab(shapeFrom(p.map(([x, y]) => [x * 0.66, y * 0.66])), R * 0.1, lighten(C(c), 0.32), { edge: '#fffaf4' })); }); return b.geometry(); }

// ---- 蝴蝶飛行：照著路線飛，轉彎會側身，爬升時拍得比較用力 ----
export function fly(bf, path, t, o = {}) {
  const e = 0.04, p = path(t), a = path(t - e), b = path(t + e), v = [0, 1, 2].map((i) => (b[i] - a[i]) / (2 * e)), ac = [0, 1, 2].map((i) => (b[i] - 2 * p[i] + a[i]) / (e * e)); const sp = Math.hypot(v[0], v[2]), hd = o.head ? o.head(t) : Math.atan2(v[0], v[2]); const lat = sp > 0.05 ? (ac[0] * v[2] - ac[2] * v[0]) / sp : 0;
  const w = TAU * (o.hz || 4.2), ph = o.ph || 0, amp = o.amp ? o.amp(t) : clamp(0.72 + v[1] * 0.35, 0.3, 0.98), base = o.base ? o.base(t) : 0.42, fl = base + amp * Math.sin(w * t + ph), dfl = amp * Math.cos(w * t + ph), rest = o.rest ? o.rest(t) : 0; const f = lerp(fl, o.restFl ? o.restFl(t) : 0.55, rest);
  bf.g.position.set(p[0], p[1] - 0.012 * dfl * (1 - rest) * (bf.span / 0.1), p[2]); bf.g.rotation.set((o.pitch ? o.pitch(t) : 0) - clamp(v[1] * 0.35, -0.6, 0.6) * (1 - rest) - 0.1 * (1 - rest), hd, clamp(-lat * 0.12, -0.7, 0.7) + (o.roll ? o.roll(t) : 0), 'YXZ'); bf.pose(f, -dfl * 0.55 * (1 - rest)); return { p, v };
}

// 把還沒翻開的地面變成一張乾淨的米白紙：石磚底下的灰褐色底板換成米白
export function creamBase(w, c = '#f7efe2') { const k = C(c), m = w.ground.children.find((q) => q.isMesh && !q.isInstancedMesh && q.layers.test(_shadowLayer)); if (!m || m.userData.cream) return; m.userData.cream = 1; const P = m.geometry.attributes.position.array, K = m.geometry.attributes.color; for (let i = 0; i < K.count; i++) if (P[i * 3 + 1] < 0.0225 && Math.hypot(P[i * 3], P[i * 3 + 2]) < 5.2) K.setXYZ(i, k[0], k[1], k[2]); K.needsUpdate = true; }
const _shadowLayer = new THREE.Layers(); _shadowLayer.set(LAYER.shadow);

// 用線垂下來的紙花串（畫面上緣的前景）：每朵花都是五到六瓣的小紙花
export function garlandGeo(seed = 'gl', o = {}) {
  const r = rng(seed), b = new Batch(6000), cs = o.c || ['#f0b9c4', '#f7d9dc', '#cdbbe4', '#fbe7bd', '#f4c9b8'], M4 = () => new THREE.Matrix4(), L = o.L || 0.5, n = o.n || 6;
  b.set({ pat: 0, trans: 0 }, () => b.tube([[0, 0, 0], [0.004, -L * 0.5, 0], [0, -L, 0]], 0.0009, '#e9d9b4', 4)); for (let i = 0; i < n; i++) { const y = -L * ((i + 0.6) / n), R = (o.R || 0.034) * r.r(0.72, 1.15), c = C(r.pick(cs)), a = r() * TAU, tilt = r.s(0.6); b.at(M4().makeTranslation(r.s(0.012), y, r.s(0.012)).multiply(M4().makeRotationY(a)).multiply(M4().makeRotationX(PI / 2 + tilt)), () => { b.set({ trans: 0.5 }, () => { b.ring(6, { L: R, W: R * 0.5, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.94 + 0.06)), 0.62), tilt: 1.25, bend: 0.25, cup: 0.25, c0: darken(c, 0.06), c1: lighten(c, 0.3), ce: '#ffffff', nu: 5, nv: 6, pat: PAT.para }); b.ring(5, { phi: 0.4, L: R * 0.62, W: R * 0.34, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.94 + 0.06)), 0.62), tilt: 0.85, bend: 0.1, cup: 0.3, r0: R * 0.03, y0: R * 0.03, c0: darken(c, 0.1), c1: lighten(c, 0.2), nu: 4, nv: 4, pat: 1 }); }); b.set({ pat: 0, glow: -0.6 }, () => b.ball(0, R * 0.12, 0, R * 0.12, '#e9bd68', { nu: 4, nv: 8 })); });
    if (i % 2) b.at(M4().makeTranslation(0, y + L / n * 0.45, 0), () => b.set({ trans: 0.35 }, () => { for (const s of [0, PI]) b.petal({ phi: a + s, L: R * 0.9, W: R * 0.26, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.95 + 0.04)), 0.8), tilt: 1.3, bend: 0.5, fold: 0.2, c0: '#8fae8a', c1: '#c3d6ac', nu: 5, nv: 4, pat: PAT.vein }); })); }
  return b.geometry();
}
export function garlands(scene, list, o = {}) { const g = new THREE.Group(); list.forEach(([x, y, z, L, s], i) => { const m = new THREE.Mesh(garlandGeo('gl' + i, { ...o, L }), mat().fine), h = new THREE.Group(); h.position.set(x, y, z); h.scale.setScalar(s || 1); h.add(m); h.userData.ph = i * 1.7; if (o.shadow) m.layers.enable(LAYER.shadow); g.add(h); }); g.userData.swing = (t, k = 1) => { for (const h of g.children) { const p = h.userData.ph; h.rotation.set(Math.sin(t * 0.9 + p) * 0.05 * k, Math.sin(t * 0.5 + p) * 0.35 * k, Math.sin(t * 1.15 + p * 1.3) * 0.06 * k); } }; scene.add(g); return g; }

// 飄在空中的花瓣：每一片的位置只跟時間有關，從任何一秒開始算都一樣
export function drift(scene, o = {}) {
  const N = o.n || 60, B = o.box || [0, 1, 0, 1, 0.6, 1], v = o.vel || [0.08, -0.05, 0.02], r = rng(o.seed || 'drift'), cs = (o.c || ['#f7c6cf', '#fbe2e4', '#fdf0d6', '#ddd0ef', '#fffaf2']).map((c) => C(c)); const b = new Batch(200); b.set({ trans: 0.8, glow: 0.45 }, () => b.petal({ phi: 0, L: 1, W: 0.46, r0: -0.5, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.92 + 0.05)), 0.7), tilt: PI / 2, bend: -0.7, cup: 0.7, c0: '#f0e8e8', c1: '#ffffff', nu: 6, nv: 4, pat: PAT.para }));
  const m = new THREE.InstancedMesh(b.geometry(), mat().fine, N), L = [], col = new THREE.Color(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), ax = V(0, 0, 0), P = V(0, 0, 0), S = V(1, 1, 1); for (let i = 0; i < N; i++) { const c = cs[Math.floor(r() * cs.length)]; m.setColorAt(i, col.setRGB(c[0], c[1], c[2])); L.push({ x: r(), y: r(), z: r(), k: r.r(0.7, 1.35), s: r.r(...(o.size || [0.012, 0.024])), ax: V(r.s(1), r.s(1), r.s(1)).normalize(), w: r.r(0.8, 2.6), ph: r() * TAU, sw: r.r(0.02, 0.06) }); }
  m.frustumCulled = false; if (o.shadow) m.layers.enable(LAYER.shadow); scene.add(m); const wrap = (a) => a - Math.floor(a); m.userData.at = (t, C2 = B) => { L.forEach((p, i) => { const f = (d, base) => (wrap(base + (v[d] * p.k * t) / (2 * B[d + 3])) * 2 - 1) * B[d + 3] + C2[d]; P.set(f(0, p.x) + p.sw * Math.sin(t * p.w + p.ph), f(1, p.y) + p.sw * 0.4 * Math.sin(t * p.w * 1.3 + p.ph), f(2, p.z) + p.sw * Math.cos(t * p.w * 0.8 + p.ph)); q.setFromAxisAngle(p.ax, t * p.w + p.ph); S.setScalar(p.s); m.setMatrixAt(i, M.compose(P, q, S)); }); m.instanceMatrix.needsUpdate = true; }; m.userData.at(0); return m;
}
// 鏡頭座標轉成世界座標：右、上、前各多少公尺（蝴蝶貼著鏡頭飛過時用）
export function rel(cam, r, u, f) { const F = V(cam.at[0] - cam.p[0], cam.at[1] - cam.p[1], cam.at[2] - cam.p[2]).normalize(), R = V(0, 1, 0).cross(F).negate().normalize(), U2 = R.clone().cross(F); return [0, 1, 2].map((i) => cam.p[i] + R.getComponent(i) * r + U2.getComponent(i) * u + F.getComponent(i) * f); }

// 會長大的植物：到了指定的時間就跳到下一個階段，跳的時候彈一下；兩次之間慢慢往上抽高。
// 最後開花時，花瓣從花苞一片一片打開（opener 由外面給，避免互相引用）
export class Growing {
  constructor(scene, id, x, y, z, s, o = {}) { this.id = id; this.o = o; this.L = [0, 1, 2, 3, 4].map((st) => (o.stages || [1, 2, 3, 4]).includes(st) ? plantGeo(id, st, o.seed || 'a', o.q || 1.1) : null); this.m = new THREE.Mesh(this.L.find(Boolean), mat().fine); this.m.position.set(x, y, z); this.m.rotation.y = o.rot || 0; this.s = s; this.m.layers.enable(LAYER.shadow); this.m.layers.enable(LAYER.height); this.m.visible = false; this.st = -1; scene.add(this.m); }
  at(t, beats) {
    let i = -1; beats.forEach(([b], k) => { if (t >= b + (this.o.d || 0)) i = k; }); if (i < 0) { this.m.visible = false; return; } const [b, st] = beats[i], x = t - b - (this.o.d || 0), next = i + 1 < beats.length ? beats[i + 1][0] - b : 1; this.m.visible = true;
    if (st === 4 && this.o.opener && x < 0.75) { if (this.own) this.own.dispose(); this.own = this.m.geometry = this.o.opener(this.id, clamp(x / 0.62), this.o.seed || 'a', this.o.q || 1.1); this.st = -4; } else if (st !== this.st) { this.m.geometry = this.L[st]; this.st = st; }
    const first = i === 0, k = lerp(first ? 0.02 : st === 4 ? 0.86 : 0.62, 1, outBack(clamp(x / (first ? 0.4 : 0.36)), first ? 2.3 : 1.9)), w = (st === 4 ? 0.1 : 0.17) * Math.exp(-6.5 * x) * Math.cos(15 * x), up = st === 4 ? 1 : 1 + 0.12 * smooth(0, 1, x / next); this.m.scale.set(this.s * k * (1 - w * 0.6), this.s * k * (1 + w) * up, this.s * k * (1 - w * 0.6));
  }
}
// 花圃裡的泥土：微微隆起的紙土堆，上面撒著小土粒和小石子
export function soilBed(scene, cx, cz, w, d, o = {}) {
  const r = rng('soil'), b = new Batch(20000), cA = C(o.c0 || '#8a6f5c'), cB = C(o.c1 || '#a98b74'), H = o.h || 0.05, hgt = (x, z) => { const e = Math.min(1, (1 - Math.abs(x / w)) * 6) * Math.min(1, (1 - Math.abs(z / d)) * 6); return H * smooth(0, 1, Math.max(0, e)) + 0.008 * Math.sin(x * 21) * Math.cos(z * 17) + 0.005 * Math.sin(x * 47 + z * 31); };
  b.set({ pat: 0 }, () => b.surf(60, 60, (u, v) => { const x = lerp(-w, w, v), z = lerp(d, -d, u), h = hgt(x, z); return [x, h, z, mix(cA, cB, clamp(0.5 + 0.35 * Math.sin(x * 33 + z * 9) * Math.cos(z * 41) + h * 4)), v * 2 - 1, u]; })); for (let i = 0; i < 1100; i++) { const x = r.s(w * 0.97), z = r.s(d * 0.97), R = r.r(0.003, 0.0105) * (r() < 0.08 ? 1.5 : 1); b.set({ pat: 0 }, () => b.ball(x, hgt(x, z) + R * 0.35, z, R, mix(darken(cA, 0.12), lighten(cB, 0.14), r()), { nu: 4, nv: 6, sy: 0.75 })); }
  for (let i = 0; i < 46; i++) { const x = r.s(w * 0.95), z = r.s(d * 0.95), R = r.r(0.007, 0.016); b.set({ pat: 0 }, () => b.ball(x, hgt(x, z) + R * 0.3, z, R, r.pick(['#efe6da', '#e3d6ca', '#f3e3dc', '#dfe3da']), { nu: 5, nv: 9, sy: 0.6 })); } const m = new THREE.Mesh(b.geometry(), mat().std); m.position.set(cx, 0, cz); m.layers.enable(LAYER.shadow); m.layers.enable(LAYER.height); m.frustumCulled = false; scene.add(m); m.userData.y = (x, z) => hgt(x - cx, z - cz); return m;
}
// 野花草地：蓋住草坪，讓近景看不到空空的地面
export function meadow(f, cx, cz, w, d, o = {}) { const r = rng('meadow' + (o.seed || '')), pts = []; const skip = o.skip || (() => false); for (let i = 0; i < (o.n || 320); i++) { const x = cx + r.s(w), z = cz + r.s(d); if (!skip(x, z)) pts.push([x, z, r.r(0.6, 1.1) * (o.gs || 1)]); } const g = grass(f.w.scene, pts, 0, { shadow: o.gshadow !== false, n: o.gn || 22 }); const L = [], ids = o.ids || ['daisy', 'anemone', 'ranunculus', 'cosmos', 'lavender', 'gypsophila']; for (let i = 0; i < (o.m || 40); i++) { const x = cx + r.s(w), z = cz + r.s(d); if (!skip(x, z)) L.push([ids[i % ids.length], x, z, r.r(0.7, 1.0) * (o.fs || 1), r() * TAU]); } patch(f.w.scene, 0, L, { q: o.q || 0.7 }); return g; }

// 貼著地面的小花毯：一朵朵平躺的五瓣紙花和落下的花瓣，讓近景的地面也粉粉嫩嫩。skip(x, z) 是不放花的地方，bare(x, z) 是只放花瓣的地方
export function carpet(scene, cx, cz, w, d, o = {}) {
  const r = rng('carpet' + (o.seed || '')), pet = new Batch(600), eye = new Batch(300), leaf = new Batch(400), one = new Batch(200), g = new THREE.Group(), cs = (o.c || ['#f7c3cf', '#fbdfe3', '#fff6ea', '#d9ccf0', '#c9d9f4', '#fbe6b8', '#f3b4c6']).map((c) => C(c)), lc = ['#b9d3ab', '#cfe0ba', '#a9c9a6'].map((c) => C(c));
  pet.set({ trans: 0.5, glow: 0.3 }, () => { for (let i = 0; i < 5; i++) pet.petal({ phi: i * 1.2566, L: 1, W: 0.5, r0: 0.05, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.86 + 0.06)), 0.62), tilt: 1.3, bend: 0.22, cup: 0.32, c0: '#e9d8dc', c1: '#ffffff', nu: 5, nv: 4, pat: PAT.vein }); }); eye.set({ pat: 0, glow: 0.1 }, () => eye.ball(0, 0.1, 0, 0.17, '#f2c66d', { nu: 5, nv: 9 }));
  leaf.set({ trans: 0.3, glow: 0.12 }, () => { for (let i = 0; i < 4; i++) leaf.petal({ phi: i * 1.62 + 0.4, L: 1.7, W: 0.42, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.93 + 0.04)), 0.8), tilt: 1.42, bend: 0.2, c0: '#dfe8d6', c1: '#ffffff', nu: 5, nv: 4, pat: PAT.vein }); }); one.set({ trans: 0.6, glow: 0.3 }, () => one.petal({ phi: 0, L: 1, W: 0.46, r0: -0.5, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.92 + 0.05)), 0.7), tilt: PI / 2 - 0.06, bend: -0.3, cup: 0.5, c0: '#f0e8e8', c1: '#ffffff', nu: 6, nv: 4, pat: PAT.para }));
  const F = [], P = []; for (let i = 0; i < (o.n || 300) * 6 && F.length < (o.n || 300); i++) { const x = cx + r.s(w), z = cz + r.s(d), s = r.r(0.015, 0.032) * (o.s || 1); if ((o.skip && o.skip(x, z)) || (o.bare && o.bare(x, z)) || F.some((q) => Math.hypot(q[0] - x, q[1] - z) < (q[2] + s) * 0.8)) continue; F.push([x, z, s]); } for (let i = 0; i < (o.m || 160); i++) { const x = cx + r.s(w), z = cz + r.s(d); if (!(o.skip && o.skip(x, z))) P.push([x, z, r.r(0.012, 0.024) * (o.s || 1)]); }
  const mk = (b, L, f) => { const m = new THREE.InstancedMesh(b.geometry(), mat().fine, L.length); m.frustumCulled = false; m.layers.enable(LAYER.shadow); L.forEach((q, i) => f(m, q, i)); g.add(m); }, M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), put = (m, i, x, y, z, s, a, tx, tz, c) => { m.setMatrixAt(i, M.compose(V(x, y, z), q.setFromEuler(e.set(tx, a, tz, 'YXZ')), V(s, s, s))); if (c) m.setColorAt(i, col.setRGB(...c)); };
  const R = F.map(() => [r() * TAU, r.s(0.22), r.s(0.22), r.r(0.006, 0.02), r.pick(cs), r.pick(lc)]); mk(pet, F, (m, [x, z, s], i) => put(m, i, x, R[i][3], z, s, R[i][0], R[i][1], R[i][2], R[i][4])); mk(eye, F, (m, [x, z, s], i) => put(m, i, x, R[i][3], z, s, R[i][0], R[i][1], R[i][2])); mk(leaf, F, (m, [x, z, s], i) => put(m, i, x, R[i][3] * 0.4, z, s, R[i][0] + 0.6, R[i][1] * 0.5, R[i][2] * 0.5, R[i][5])); mk(one, P, (m, [x, z, s], i) => put(m, i, x, 0.003 + r() * 0.006, z, s, r() * TAU, r.s(0.2), r.s(0.2), r.pick(cs))); // 底下墊一張花邊紙，草地才不會灰灰的
  if (o.under) { const u = new Batch(800), n = 220, k = 34, pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, q = 1 + 0.028 * Math.abs(Math.sin((a * k) / 2)) - 0.03; return [Math.cos(a) * q * o.under[1], Math.sin(a) * q * o.under[1]]; }); u.set({ pat: PAT.crepe, trans: 0.1, glow: 0.16 }, () => u.at(new THREE.Matrix4().makeTranslation(cx, 0.001, o.under[2] ?? cz).multiply(new THREE.Matrix4().makeRotationX(-PI / 2)), () => u.slab(shapeFrom(pts), 0.003, o.under[0], { edge: '#fffaf0' }))); const m = new THREE.Mesh(u.geometry(), mat().fine); m.layers.enable(LAYER.shadow); g.add(m); }
  scene.add(g); return g;
}

// 紙燈籠：彎彎的金色掛鉤吊著一顆圓紙燈。on[i] 是第 i 盞亮起來的時間（不給就一直不亮）
export function lanterns(scene, L, o = {}) {
  const pole = new Batch(2000), body = new Batch(4000), H = 0.72, hook = [[0, 0, 0], [0.004, H * 0.6, 0], [0, H, 0], [0.03, H + 0.09, 0], [0.09, H + 0.115, 0], [0.135, H + 0.08, 0], [0.14, H + 0.05, 0]], top = H + 0.045;
  pole.set({ pat: 0, trans: 0, glow: -0.85 }, () => { pole.tube(hook, (t) => lerp(0.0085, 0.005, t), '#d9b678', 7); pole.ball(0.14, top, 0, 0.009, '#f0d9a6', { nu: 4, nv: 8 }); }); pole.set({ pat: 0, trans: 0.2 }, () => { for (let i = 0; i < 5; i++) pole.petal({ phi: i * 1.256, L: 0.05, W: 0.016, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.95 + 0.04)), 0.8), tilt: 1.2, bend: 0.5, c0: '#8fae8a', c1: '#c3d6ac', nu: 4, nv: 4, pat: PAT.vein }); });
  const R = 0.082, cy = -0.03 - R * 0.86, prof = Array.from({ length: 13 }, (_, i) => { const a = PI * (0.09 + (0.82 * i) / 12); return [Math.sin(a) * R, cy - Math.cos(a) * R * 0.86]; }); body.set({ pat: PAT.crepe, trans: 0.7, glow: 0.42 }, () => body.lathe(prof, 28, (t) => mix('#ffd9b4', '#fff3dc', t), { flute: 14, fluteA: 0.035 })); body.set({ pat: 0, glow: -0.8 }, () => { body.lathe([[0.001, cy + R * 0.9], [R * 0.36, cy + R * 0.86], [R * 0.36, cy + R * 0.8]], 14, '#e6c17c'); body.lathe([[0.001, cy - R * 0.9], [R * 0.36, cy - R * 0.86], [R * 0.36, cy - R * 0.8]], 14, '#e6c17c'); body.tube([[0, 0, 0], [0, cy + R * 0.88, 0]], 0.0018, '#e6c17c', 4); }); body.set({ pat: 0, trans: 0.3 }, () => { body.tube([[0, cy - R * 0.9, 0], [0, cy - R * 1.55, 0]], (t) => lerp(0.003, 0.009, t), '#f2b3bf', 6); });
  const a = new THREE.InstancedMesh(pole.geometry(), mat().fine, L.length), b = new THREE.InstancedMesh(body.geometry(), mat().fine, L.length), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), g = new THREE.Group(); for (const m of [a, b]) { m.frustumCulled = false; m.layers.enable(LAYER.shadow); g.add(m); } scene.add(g);
  g.userData.at = (t, on) => { L.forEach(([x, z, s = 1, f = 1], i) => { M.compose(V(x, 0, z), q.setFromEuler(e.set(0, f < 0 ? PI : 0, 0)), V(s, s, s)); a.setMatrixAt(i, M); const sw = 0.05 * Math.sin(t * 1.7 + i * 1.9); M2.compose(V(0.14, top, 0), q.setFromEuler(e.set(sw * 0.6, i, sw)), V(1, 1, 1)); b.setMatrixAt(i, M.multiply(M2)); const k = on ? smooth(0, 0.35, t - on[i]) * (1 + 0.5 * Math.exp(-Math.max(0, t - on[i]) * 3) + 0.04 * Math.sin(t * 5 + i * 3)) : 0; col.setRGB(lerp(0.8, 1.16, k), lerp(0.76, 0.96, k), lerp(0.74, 0.72, k)); b.setColorAt(i, col); }); for (const m of [a, b]) m.instanceMatrix.needsUpdate = true; b.instanceColor.needsUpdate = true; };
  g.userData.at(0, o.on); return g;
}
