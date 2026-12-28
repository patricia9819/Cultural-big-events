// 三層鏡頭：全景 → 花圃近景 → 花房內部，以同一套推拉轉場串接
import * as THREE from 'three';
import { clamp, lerp, smooth, easeInOut, PI } from '../core/util.js';
import { BED_ANG } from './beds.js';
import { CELLS } from './plants.js';
import { ORDER, AZ } from '../game/stars.js';
import { SHELF } from './shelf.js';
import { BENCH } from './bench.js';

const D2R = PI / 180, LIM = 90 * D2R;
export const STOPS = { garden: [-90, 0, 90].map((a) => a * D2R), beds: BED_ANG, house: [-90, 0, 90].map((a) => a * D2R), sky: ORDER.map((id) => AZ[id] * D2R), shelf: [SHELF.az], table: [BENCH.az] };
const lim = (lv) => (lv === 'sky' ? STOPS.sky[STOPS.sky.length - 1] : lv === 'shelf' ? -SHELF.az : lv === 'table' ? -BENCH.az : LIM); // 星空比花園寬一點，展示架在更左邊
const WEST = (lv) => lv === 'shelf' || lv === 'table'; // 展示架和工作桌都在花園左後方
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export class Rig {
  constructor(cam) { this.cam = cam; this.level = 'garden'; this.yaw = 0; this.ty = 0; this.zoom = 0; this.tz = 0; this.par = [0, 0]; this.tp = [0, 0]; this.tr = null; this.focus = null; this.fk = 0; this.t = 0; this.dof = { focus: 9, aperture: 0.3 }; this.calm = false; this.door = 0; this.mem = { garden: 0, beds: BED_ANG[1], house: 0, sky: AZ.bear * D2R, shelf: SHELF.az, table: BENCH.az }; this.side = this.tside = 0; this.pan = [0, 0.88]; this.tpan = [0, 0.88]; this.vel = 0; this.at = this.atL = null; this.ak = this.up = 0; }
  fov(base, minH) { const a = this.cam.aspect, h = 2 * Math.atan(Math.tan((minH * D2R) / 2) / a) / D2R; return clamp(Math.max(base, h), base, 74); }
  // 各層的鏡位：回傳位置、水平角、俯仰角、視角、對焦距離
  pose(lv, yaw, zoom = 0) {
    const s = Math.sin(yaw), c = Math.cos(yaw), as = this.cam.aspect, tall = clamp((1.5 - as) / 0.9);
    if (lv === 'beds') { const R = lerp(3.42, 4.32, zoom) - tall * 0.75, h = lerp(1.5, 1.12, zoom) + tall * 0.25, ty = lerp(0.52, 0.56, zoom), D = 5.92 - R; return { p: v3(s * R, h, -c * R), yaw, pitch: Math.atan2(ty - h, D) + tall * lerp(0.17, 0.08, zoom), fov: this.fov(lerp(43, 36, zoom), lerp(56, 40, zoom)), f: Math.hypot(D, h - ty), ap: lerp(0.62, 0.8, zoom) }; }
    if (lv === 'house') { const e = Math.abs(s), r = lerp(lerp(1.5, 1.2, e), 0.35, zoom) + tall * 0.7, py = lerp(1.76, 1.6, zoom); const ty = lerp(1.2, s > 0 ? 1.4 : 1.06, e), D = lerp(1.62, 2.55, e) + r; return { p: v3(-s * r, py, -12.72 + c * r), yaw, pitch: Math.atan2(ty - py, D), fov: this.fov(lerp(50, 42, zoom), lerp(66, 50, zoom)), f: D, ap: lerp(0.4, 0.62, zoom) }; }
    if (lv === 'sky') return { p: v3(0, 2.2, 1.6), yaw, pitch: lerp(26.5, 30.6, zoom) * D2R, fov: this.fov(lerp(42, 28, zoom), lerp(28, 19, zoom)), f: 36, ap: 0 };
    if (lv === 'shelf') { // 正對著花架；有客人的訂單時退開一點、轉向右邊，讓牠站在旁邊。拉近後可以左右上下移著看
      const n = this.low ? 0 : this.side * smooth(1.08, 1.16, as), D = lerp(lerp(3.66, 3.2, n) + tall * 0.35, 1.75, zoom), a = SHELF.az + (yaw - SHELF.az), ty = lerp(lerp(0.88, 1.13, n) - tall * 0.16, this.pan[1], zoom), px = this.pan[0] * zoom, cx = SHELF.x - Math.sin(SHELF.az) * 0.1 + Math.cos(SHELF.az) * px, cz = SHELF.z + Math.cos(SHELF.az) * 0.1 + Math.sin(SHELF.az) * px, dy = lerp(0.42, 0.24, n);
      return { p: v3(cx - Math.sin(a) * D, ty + dy * lerp(1, 0.42, zoom), cz + Math.cos(a) * D), yaw: a + n * 14.5 * D2R * (1 - zoom), pitch: -Math.atan2(dy * lerp(1, 0.42, zoom), D), fov: this.fov(lerp(47, 42, zoom), lerp(34, 24, zoom)), f: D - 0.05, ap: lerp(0.3, 0.42, zoom) * (1 - n * 0.7) };
    }
    if (lv === 'table') { const D = lerp(1.98, 1.3, zoom) + tall * 0.2, ty = lerp(1.04, 1.13, zoom), dy = lerp(0.36, 0.22, zoom); return { p: v3(BENCH.x - s * D, ty + dy, BENCH.z + c * D), yaw, pitch: -Math.atan2(dy, D), fov: this.fov(lerp(41, 37, zoom), lerp(30, 23, zoom)), f: D - 0.05, ap: lerp(0.42, 0.55, zoom) }; }
    const e = s * s, r = lerp(2.75, 2.35, e) - zoom * 1.5 + tall * 1.4, h = lerp(2.2, 2.08, e); return { p: v3(-s * r, h, c * r), yaw, pitch: lerp(-1.7, -3.6, e) * D2R - tall * 0.02, fov: this.fov(lerp(42, 36, zoom), 56), f: lerp(10.5, 9.5, e), ap: 0.3 };
  }
  jump(lv, yaw, cam) { if (cam) this.cam = cam; this.level = lv; this.yaw = this.ty = yaw ?? this.mem[lv]; this.tr = null; this.zoom = this.tz = 0; this.door = lv === 'house' ? 1 : 0; this._apply(this.pose(lv, this.yaw, 0)); }
  _apply(q) { const c = this.cam; c.position.copy(q.p); c.rotation.set(q.pitch, -q.yaw, 0, 'YXZ'); if (Math.abs(c.fov - q.fov) > 0.001) { c.fov = q.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); this.dof.focus = q.f; this.dof.aperture = q.ap; }
  get busy() { return !!this.tr; }
  get moving() { return !!this.tr || Math.abs(this.ty - this.yaw) > 0.002 || Math.abs(this.tz - this.zoom) > 0.004 || Math.abs(this.fkT() - this.fk) > 0.01 || Math.abs((this.at ? 1 : 0) - this.ak) > 0.01 || Math.abs(this.tside - this.side) > 0.004 || Math.abs(this.tpan[0] - this.pan[0]) + Math.abs(this.tpan[1] - this.pan[1]) > 0.004; }
  // 切換層級：推（進）或拉（出）
  go(lv, yaw, done) {
    if (this.tr) return false; const from = this._now(), a = this.level; this.mem[a] = this.ty; if (yaw === undefined) yaw = lv === 'garden' ? (a === 'beds' ? clamp(this.yaw, -LIM, LIM) * 0.9 : a === 'sky' ? this.mem.garden : a === 'shelf' || a === 'table' ? -LIM : 0) : this.mem[lv]; if (lv === 'house') yaw = 0;
    const to = this.pose(lv, yaw, 0), pts = [from.p.clone()], door = a === 'house' || lv === 'house'; if (door) { const w = [v3(0, 1.92, -6.6), v3(0, 1.72, -8.6), v3(0, 1.68, -9.9)], bed = a === 'beds' ? from : lv === 'beds' ? to : null; if (bed) w.unshift(v3(bed.p.x * 0.12, 1.72, -4.3)); else if (WEST(a) || WEST(lv)) w.unshift(v3(-1.4, 1.7, -0.9), v3(-0.1, 1.86, -4.1)); if (a === 'house') w.reverse(); pts.push(...w); } else pts.push(from.p.clone().lerp(to.p, 0.5).add(v3(0, lv === 'beds' ? 0.12 : 0.2, 0))); pts.push(to.p.clone());
    this.tr = { a, b: lv, from, to, yaw, k: 0, dur: this.calm ? 0.7 : door ? (WEST(a) || WEST(lv) ? 3.7 : 3.1) : WEST(a) && WEST(lv) ? 1.5 : a === 'sky' || lv === 'sky' ? 2.5 : 1.9 + 0.35 * clamp(Math.abs(yaw - from.yaw) - 1.6, 0, 2), curve: new THREE.CatmullRomCurve3(pts, false, 'centripetal'), door, done, mid: false }; this.focus = this.at = null; this.ak = this.up = 0; this.zoom = this.tz = 0; this.pan = [0, 0.88]; this.tpan = [0, 0.88]; return true;
  }
  _now() { const c = this.cam, e = new THREE.Euler().setFromQuaternion(c.quaternion, 'YXZ'); return { p: c.position.clone(), yaw: -e.y, pitch: e.x, fov: c.fov, f: this.dof.focus, ap: this.dof.aperture }; }
  turn(d) { const m = lim(this.level); this.ty = clamp(this.ty + d, -m, m); this.focus = null; }
  // 往左右下一個停駐點
  step(dir) { const S = STOPS[this.level]; const cur = this.ty; let best = null; for (const s of S) if (dir > 0 ? s > cur + 0.06 : s < cur - 0.06) { if (best === null || (dir > 0 ? s < best : s > best)) best = s; } if (best !== null) { this.ty = best; this.focus = null; } return best !== null; }
  canStep(dir) { return STOPS[this.level].some((s) => (dir > 0 ? s > this.ty + 0.06 : s < this.ty - 0.06)); }
  snap() { if (this.level === 'garden') return; if (WEST(this.level)) { this.ty = STOPS[this.level][0]; return; } const S = STOPS[this.level]; let b = S[0]; for (const s of S) if (Math.abs(s - this.ty) < Math.abs(b - this.ty)) b = s; if (Math.abs(b - this.ty) < 0.22) this.ty = b; }
  // at：展示架上游標指著的地方（公尺），拉近時往那裡靠
  wheel(d, at) { if (at && d > 0) { const k = this.tz < 0.06 ? 1 : 0.24; this.slide((at[0] - this.tpan[0]) * k, (at[1] - this.tpan[1]) * k); } this.tz = clamp(this.tz + d, 0, 1); }
  // 展示架拉近以後，左右上下移著看（單位是公尺）
  slide(x, y) { this.tpan = [clamp(this.tpan[0] + x, -0.72, 0.72), clamp(this.tpan[1] + y, 0.36, 1.78)]; }
  look(i, hgt = 0.3) { if (i === null || i === undefined) { this.focus = null; return; } const c = CELLS[i]; this.focus = { p: v3(c.x, c.y + hgt * 0.55, c.z), h: hgt }; this.last = this.focus; }
  // 走近看花園裡的客人：鏡頭停在牠面前、比牠略高的地方
  visit(p, h, y, want = 1.5, dir) { this.focus = { p: v3(...p), h, y, want, dir }; this.last = this.focus; }
  fkT() { return this.focus ? 1 : 0; }
  // 看著草地上的某一件造景：焦點跟著它走，up 是稍微抬頭多少
  aim(s, up = 0) { this.at = s ? { s, up } : null; if (s) this.atL = s; }
  // 距離 D 的地方有 h 這麼高的東西，要抬頭多少才看得到頂端
  tilt(h, D) { const q = this.pose(this.level, this.ty, this.tz); return clamp(Math.atan2(h - q.p.y, D) - q.pitch - (q.fov * D2R) / 2, 0, 0.17); }
  update(dt, shift = 0) {
    this.t += dt; const kf = 1 - Math.exp(-dt * 5.2); this.par[0] += (this.tp[0] - this.par[0]) * (1 - Math.exp(-dt * 2.6)); this.par[1] += (this.tp[1] - this.par[1]) * (1 - Math.exp(-dt * 2.6));
    const amp = this.calm ? 0 : 1, sx = this.par[0] * amp, sy = this.par[1] * amp;
    if (this.tr) {
      const tr = this.tr; tr.k = Math.min(1, tr.k + dt / tr.dur); const e = easeInOut(tr.k), p = tr.curve.getPointAt(e), into = tr.b === 'house', out = tr.a === 'house'; const yk = tr.door ? (into ? smooth(0, 0.42, e) : smooth(0.1, 0.5, e)) : e, y0 = tr.from.yaw; let yaw = tr.door ? (into ? lerp(y0, 0, yk) : lerp(y0, 0, smooth(0, 0.3, e)) + lerp(0, tr.yaw, smooth(WEST(tr.b) ? 0.5 : 0.72, 1, e))) : lerp(y0, tr.yaw, yk); if (into) yaw += (tr.yaw - 0) * smooth(0.8, 1, e);
      const bump = Math.sin(PI * e) * (this.calm ? 0 : 1); this._apply({ p, yaw, pitch: lerp(tr.from.pitch, tr.to.pitch, e) - bump * (tr.door ? 0.02 : 0.03), fov: lerp(tr.from.fov, tr.to.fov, e) + bump * (into || tr.b === 'beds' ? 5 : 3.5), f: lerp(tr.from.f, tr.to.f, smooth(0.3, 1, e)), ap: lerp(tr.from.ap, tr.to.ap, e) + bump * 0.25 });
      if (tr.door) this.door = into ? smooth(0.12, 0.52, tr.k) : 1 - smooth(0.62, 0.98, tr.k);
      if (!tr.mid && tr.k >= (tr.door ? (into ? 0.5 : 0.46) : 0.42)) { tr.mid = true; if (this.onMid) this.onMid(tr.b, tr.a); }
      if (tr.k >= 1) { this.level = tr.b; this.yaw = this.ty = tr.yaw; this.tr = null; this.mem[tr.b] = tr.yaw; if (tr.done) tr.done(); if (this.onArrive) this.onArrive(tr.b); } return;
    }
    this.yaw += (this.ty - this.yaw) * kf; this.zoom += (this.tz - this.zoom) * kf; this.side += (this.tside - this.side) * (1 - Math.exp(-dt * 3.4)); for (const k of [0, 1]) this.pan[k] += (this.tpan[k] - this.pan[k]) * kf; this.fk += (this.fkT() - this.fk) * (1 - Math.exp(-dt * 3.6)); if (this.fk < 0.0005) this.fk = 0;
    const br = amp * Math.sin(this.t * 0.37) * 0.0028, lv = this.level, px = { garden: 0.028, beds: 0.05, house: 0.035, sky: 0.016, shelf: 0.05, table: 0.045 }[lv], mm = lim(lv) + 0.04, q = this.pose(lv, clamp(this.yaw + sx * px, -mm, mm), this.zoom); q.pitch += -sy * px * 0.42 + br;
    this.ak += ((this.at ? 1 : 0) - this.ak) * (1 - Math.exp(-dt * 4)); if (this.ak < 0.0005) this.ak = 0; this.up += ((this.at ? this.at.up : 0) - this.up) * (1 - Math.exp(-dt * 4.4)); q.pitch += this.up;
    if (this.ak > 0) { const s = this.atL; q.f = lerp(q.f, Math.hypot(s.x - q.p.x, s.y + s.h * 0.45 - q.p.y, s.z - q.p.z), this.ak); q.ap = lerp(q.ap, Math.min(q.ap, 0.26), this.ak); }
    if (this.fk > 0 && this.last) { const L = this.last, d = L.p.clone().sub(q.p), D = d.length(), want = L.want || clamp(L.h * 1.9 + 0.62, 0.95, 1.65), k = smooth(0, 1, this.fk), np = L.dir === undefined ? q.p.clone().add(d.clone().multiplyScalar(Math.max(0, 1 - want / D))) : v3(L.p.x + Math.sin(L.dir - sx * 0.05) * want, 0, L.p.z + Math.cos(L.dir - sx * 0.05) * want); np.y = L.y ?? Math.max(np.y, L.p.y + 0.18 + L.h * 0.12); const dd = L.p.clone().sub(np), yw = Math.atan2(dd.x, -dd.z), sh = shift; let dy = yw - q.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); q.p.lerp(np, k); q.pitch = lerp(q.pitch, Math.atan2(dd.y, Math.hypot(dd.x, dd.z)) , k); q.yaw += (dy + sh) * k; q.f = lerp(q.f, dd.length(), k); q.ap = lerp(q.ap, 0.95, k); q.fov = lerp(q.fov, this.fov(36, 34), k); }
    this._apply(q);
  }
}
