// 點擊判定：用簡單的圓柱、圓球與平面判斷滑鼠指到什麼，不必逐面計算
import * as THREE from 'three';
import { BED_ANG, HALF, R0, R1, R2, Y0, Y1, CELL_DA } from './beds.js';
import { FOUNTAIN } from './ground.js';
import { HX, ZF, EAVE } from './house.js';
import { CELLS } from './plants.js';
import { SIGN } from './world.js';
import { POD } from './pods.js';
import { SHELF } from './shelf.js';
import { BENCH } from './bench.js';
import { clamp } from '../core/util.js';

const POT = { table: 0.27, shelf: 0.2, basket: 0.15, nursery: 0.05 };
const CASE = { x: SHELF.x, y: 0, z: SHELF.z, rot: SHELF.rot, h: SHELF.h, box: { min: { x: -1.04, z: SHELF.d0 }, max: { x: 1.04, z: SHELF.d1 } } }; // 展示架的外框
const DESK = { x: BENCH.x, y: 0, z: BENCH.z, rot: BENCH.rot, h: 1.3, box: { min: { x: -0.74, z: -0.36 }, max: { x: 0.74, z: 0.38 } } }; // 花束工作桌的外框
const _v = new THREE.Vector3(), _m = new THREE.Matrix4();

export class Picker {
  constructor(world) { this.w = world; this.o = new THREE.Vector3(); this.d = new THREE.Vector3(); }
  // 直立圓柱：回傳距離與「離軸心多遠」（0 正中～1 邊緣）
  _cyl(x, z, y0, y1, r) {
    const { o, d } = this, ox = o.x - x, oz = o.z - z, a = d.x * d.x + d.z * d.z || 1e-9, b = ox * d.x + oz * d.z, c = ox * ox + oz * oz - r * r, h = b * b - a * c; if (h < 0) return null;
    const s = Math.sqrt(h), t0 = (-b - s) / a, t1 = (-b + s) / a; if (t1 < 0) return null; const ya = o.y + d.y * t0, yb = o.y + d.y * t1; if (Math.max(ya, yb) < y0 || Math.min(ya, yb) > y1) return null;
    return { t: Math.max(0, t0), e: Math.sqrt(Math.max(0, 1 - h / (a * r * r))) };
  }
  // 造景的外框（會跟著轉向）；pad 放寬多少，f 外框縮成幾倍
  _box(s, pad = 0, f = 0.94) {
    const { o, d } = this, c = Math.cos(s.rot), n = Math.sin(s.rot), X = o.x - s.x, Z = o.z - s.z, O = [c * X - n * Z, o.y - s.y, n * X + c * Z], D = [c * d.x - n * d.z, d.y, n * d.x + c * d.z], b = s.box, A = [b.min.x * f - pad, 0, b.min.z * f - pad], B = [b.max.x * f + pad, s.h, b.max.z * f + pad]; let t0 = 0, t1 = 1e9;
    for (let k = 0; k < 3; k++) { if (Math.abs(D[k]) < 1e-9) { if (O[k] < A[k] || O[k] > B[k]) return null; continue; } const a = (A[k] - O[k]) / D[k], e = (B[k] - O[k]) / D[k]; t0 = Math.max(t0, Math.min(a, e)); t1 = Math.min(t1, Math.max(a, e)); } return t0 <= t1 ? { t: t0, t1, O, D } : null;
  }
  // 視線真的碰到這件造景的地方：v 是 2 碰到、1 從旁邊擦過；從洞裡、欄杆間穿過去就不算
  _solid(s) { const h = this._box(s, 0.05, 1); if (!h) return null; const { a, lo, n, q } = this.w.decor.shape(s), { O, D } = h; let g = null; for (let t = h.t; t <= h.t1; t += q * 0.5) { const i = Math.floor((O[0] + D[0] * t - lo[0]) / q), j = Math.floor((O[1] + D[1] * t - lo[1]) / q), k = Math.floor((O[2] + D[2] * t - lo[2]) / q); if (i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2]) continue; const v = a[(i * n[1] + j) * n[2] + k]; if (v === 2) return { t, v }; if (v && !g) g = { t, v }; } return g; }
  _ball(x, y, z, r) { _v.set(x, y, z).sub(this.o); const t = _v.dot(this.d); if (t < 0) return null; const q = _v.lengthSq() - t * t; return q < r * r ? { t, e: Math.sqrt(Math.max(0, q)) / r } : null; }
  _plane(y) { const t = (y - this.o.y) / this.d.y; return t > 0 ? [this.o.x + this.d.x * t, this.o.z + this.d.z * t, t] : null; }
  _polar(p) { return [Math.hypot(p[0], p[1]), Math.atan2(p[0], -p[1])]; }
  _bed(a, pad = 0) { let b = -1, m = HALF + pad; BED_ANG.forEach((q, i) => { const e = Math.abs(a - q); if (e < m) { m = e; b = i; } }); return b; }
  // 視線有沒有落在玻璃花房的正面（拱頂照輪廓算）
  _house() { const t = (ZF - this.o.z) / this.d.z; if (t <= 0) return null; const x = Math.abs(this.o.x + this.d.x * t), y = this.o.y + this.d.y * t; return y > 0 && x < HX + 0.12 && y < (x < 0.75 ? EAVE + 2.74 : EAVE + 0.1 + 1.94 * Math.sqrt(Math.max(0, 1 - ((x - 0.62) / (HX - 0.5)) ** 2))) ? { t } : null; }
  // 游標指著哪一個種子莢（果莢或上面的小傘都算），重疊時選最靠近中心的
  _pod(pad) { let best = null; for (const [key, q] of this.w.fx.pods) { const p = q.m.position; for (const y of [POD.y0, (POD.y0 + POD.y1) / 2, POD.y1]) { const h = this._ball(p.x, p.y + y, p.z, POD.r + pad); if (h && (!best || h.e < best.e)) best = { key, e: h.e }; } } return best; }
  // 花的外圍大小：[半徑, 高]
  _size(i) { const s = this.w.plants.slots[i]; if (!s.mesh || s.leaving) return null; const b = s.mesh.geometry.boundingBox, z = s.mesh.scale.x; return [clamp(Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * z * 0.78, 0.09, 0.27), Math.max(0.12, b.max.y * z)]; }
  // 視線有沒有穿過這座花圃裡的花
  _flower(b) { for (let i = b * 8; i < b * 8 + 8; i++) { const q = CELLS[i], s = this._size(i); if (s && this._cyl(q.x, q.z, q.y, q.y + s[1] + 0.03, s[0] * 1.15)) return true; } return false; }
  // 花瓣、花莖離游標多近：把頂點投影到畫面上比對（隔著花莖間的空隙也能點到後面的土）
  _near(i, px, py, W, H, R) {
    const s = this.w.plants.slots[i], cam = this.w.cam, P = s.mesh.geometry.attributes.position.array, m = _m.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(s.mesh.matrixWorld).elements, st = P.length > 60000 ? 6 : 3; let best = R * R, z = 0;
    for (let k = 0; k < P.length; k += st) { const X = P[k], Y = P[k + 1], Z = P[k + 2], w = m[3] * X + m[7] * Y + m[11] * Z + m[15]; if (w <= 0) continue; const dx = (((m[0] * X + m[4] * Y + m[8] * Z + m[12]) / w) * 0.5 + 0.5) * W - px; if (dx > R || dx < -R) continue; const dy = (0.5 - ((m[1] * X + m[5] * Y + m[9] * Z + m[13]) / w) * 0.5) * H - py, d = dx * dx + dy * dy; if (d < best) { best = d; z = w; } }
    return z ? { d: Math.sqrt(best) / R, z } : null;
  }
  _ray(px, py, W, H) { const cam = this.w.cam; this.o.copy(cam.position); this.d.set((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(cam).sub(cam.position).normalize(); }
  // 展示架前：游標指著哪一瓶，或是站在旁邊的客人
  _vase(o) {
    const S = this.w.shelf, L = []; if (!S.flipping) S.front.at.forEach((p, i) => { const a = S.at(i), s = S.front.slots[i], h = this._cyl(a.x, a.z, a.y - 0.05, a.y + (s.mesh ? s.top : 0.13) + 0.02, p.w * 0.46 + (o.touch ? 0.02 : 0)); if (h) L.push({ t: h.t + h.e * 0.3, type: 'vase', i }); });
    for (const s of this.w.guests.items.values()) if (s.k > 0.6) { const h = this._cyl(s.x, s.z, 0.02, s.h + 0.04, s.r * 0.85); if (h) L.push({ t: h.t, type: 'guest', id: s.id }); } return L.sort((a, b) => a.t - b.t)[0] || null;
  }
  // 工作桌前：把桌上每樣東西投影到畫面上，看游標離哪一樣最近
  _desk(px, py, W, H, o) {
    const B = this.w.bench, cam = this.w.cam, tan = Math.tan((cam.fov * Math.PI) / 360); let best = null; for (const [type, v, a, b, r] of B.spots()) {
      const p = B.at(...a), q = B.at(...b), D = p.distanceTo(cam.position), R = (r / D / tan) * (H / 2) + (o.touch ? 10 : 2); p.project(cam); q.project(cam); if (p.z > 1) continue; const ax = (p.x * 0.5 + 0.5) * W, ay = (0.5 - p.y * 0.5) * H, bx = (q.x * 0.5 + 0.5) * W - ax, by = (0.5 - q.y * 0.5) * H - ay, t = clamp(((px - ax) * bx + (py - ay) * by) / (bx * bx + by * by || 1)), e = Math.hypot(px - ax - bx * t, py - ay - by * t) / R; if (e < 1 && (!best || e < best.e)) best = { type, v, e };
    } return best;
  }
  // 游標落在展示架正面的哪裡：[離中線多遠, 多高]，單位公尺
  pan(px, py, W, H) { this._ray(px, py, W, H); const h = this._box({ ...CASE, box: { min: { x: -9, z: 0.1 }, max: { x: 9, z: 0.12 } }, h: 9 }, 0, 1); return h ? [h.O[0] + h.D[0] * h.t, h.O[1] + h.D[1] * h.t] : null; }
  // px, py 是畫面座標。touch：放寬範圍；soil：只看泥土（播種、移植時）；shut：先不理會遠處的花房
  at(px, py, W, H, o = {}) {
    const w = this.w, lv = w.rig.level, inn = lv === 'house', L = [];
    if (lv === 'sky') return w.sky.pick(px, py, W, H, o.touch); // 抬頭的時候只看得到星星
    this._ray(px, py, W, H); if (lv === 'shelf') return this._vase(o); if (lv === 'table') return this._desk(px, py, W, H, o); const add = (h, v, near = 0) => { if (h) L.push({ t: h.t + (h.e || 0) * 0.22 - near, ...v }); };
    // 種子莢飄在花的上方：指到它就一定算它，不會被前後的花搶走。只有剛好擦過邊緣時，才讓給旁邊的金色露珠
    const pod = lv === 'beds' && !o.plain ? this._pod(o.touch ? 0.045 : 0.012) : null; if (pod && pod.e < 0.75) return { type: 'pod', key: pod.key };
    if (lv !== 'garden' && !o.plain) { const i = this.dew(px, py, W, H, o.touch ? 40 : 26); if (i >= 0) return { type: 'dew', i }; }
    if (pod) return { type: 'pod', key: pod.key };
    const c = w.critters, ct = c.catPos(); if (c.catK > 0.5 && (c.catAt === 'in') === inn) add(this._ball(ct.x, ct.y + 0.12, ct.z, 0.27), { type: 'cat' });
    if (lv === 'garden') {
      add(this._cyl(SIGN[0], SIGN[2], 0, 1.75, 0.42), { type: 'sign' }); add(this._cyl(FOUNTAIN[0], FOUNTAIN[2], 0, 2.1, 1.5), { type: 'fountain' });
      add(this._house(), { type: 'door' });
      for (const y of [1.0, 0.72, Y1, Y0]) { const p = this._plane(y); if (!p) continue; const [r, a] = this._polar(p), b = this._bed(a, 0.02); if (b >= 0 && r > R0 - 0.05 && r < R2 + (y > 0.6 ? 0.1 : 0.25)) { L.push({ t: p[2], type: 'bed', b, air: y > 0.6 && !this._flower(b) }); break; } }
    } else {
      const G = inn ? 1 : 2.2; let by = false; // by：游標就在花的旁邊。多半是想點花，這時不要走進花房
      for (let i = inn ? 32 : 0; i < (inn ? CELLS.length : 32); i++) {
        const q = CELLS[i], s = this._size(i), v = { type: 'cell', i }, box = q.zone === 'nursery';
        if (inn) add(this._cyl(q.x, q.z, q.y - POT[q.zone], q.y + 0.03, q.R * (box ? 0.95 : 1.12)), v); if (!s || (inn && o.soil)) continue; const c = this._cyl(q.x, q.z, q.y, q.y + s[1] + 0.1, s[0] * 1.5 + 0.07); if (!c) continue;
        const n = this._near(i, px, py, W, H, (o.touch ? 20 : 11) * (H > 900 ? 1.25 : 1) * G); if (!n) continue; by = true; if (!o.soil && n.d * G < 1) add({ t: n.z, e: n.d * G * 0.8 }, v, 0.12);
      }
      if (!inn) {
        for (const [y, row, lo, hi] of [[Y1 + 0.015, 1, R1 - 0.02, R2 - 0.1], [Y0 + 0.015, 0, R0 + 0.1, R1 - 0.02]]) { const p = this._plane(y); if (!p) continue; const [r, a] = this._polar(p), b = this._bed(a); if (b < 0 || r < lo || r > hi) continue; const col = Math.floor((a - BED_ANG[b]) / CELL_DA + 2); if (col >= 0 && col < 4) L.push({ t: p[2] + 0.05, type: 'cell', i: b * 8 + row * 4 + col }); }
        if (!by && !o.shut && !o.plain && this._house()) L.push({ t: 1e5, type: 'door' }); // 漫步時也能直接點花房，花和造景都排在它前面
      }
    }
    if (!inn && !o.soil && !o.plain) { add(this._box(CASE), { type: 'shelf' }); add(this._box(DESK), { type: 'table' }); }
    // 擺好的造景：先看真的指到哪一件，再看擦過的，都沒有才看外框（從拱門的洞裡點也算點到拱門）。花圃上方只是空氣的時候，讓給後面的造景
    if (!inn && !o.soil && !o.plain) { const n = L.length, D = [...w.decor.items.values()].filter((s) => !s.gone); const T = D.map((s) => this._solid(s)), m = T.reduce((q, h) => (h && h.v > q ? h.v : q), 0); if (m) D.forEach((s, i) => T[i] && T[i].v === m && add({ t: T[i].t }, { type: 'decor', id: s.id })); else for (const s of D) add(this._box(s, o.touch ? 0.06 : 0), { type: 'decor', id: s.id }); if (L.length > n) for (const h of L) if (h.air) h.t = 1e6; }
    // 來作客的小動物
    if (!inn && !o.soil && !o.plain) for (const s of w.guests.items.values()) if (s.k > 0.6) add(this._cyl(s.x, s.z, 0.02, s.h + 0.04, s.r * 0.8 + (o.touch ? 0.05 : 0.01)), { type: 'guest', id: s.id });
    let best = null; for (const h of L) if (!best || h.t < best.t) best = h; return best;
  }
  // 游標有沒有指著某一件造景
  on(px, py, W, H, s, pad = 0) { this._ray(px, py, W, H); return !!this._box(s, pad); }
  // 畫面上離游標最近的金色露珠
  dew(px, py, W, H, R) {
    const D = this.w.fx.dew, inn = this.w.rig.level === 'house'; let best = -1, m = R;
    for (let i = inn ? 32 : 0; i < (inn ? CELLS.length : 32); i++) { if (!D.want[i] || D.ck[i] < 0.5) continue; _v.copy(D.cpos[i]).project(this.w.cam); if (_v.z > 1) continue; const e = Math.hypot((_v.x * 0.5 + 0.5) * W - px, (0.5 - _v.y * 0.5) * H - py); if (e < m) { m = e; best = i; } }
    return best;
  }
}
