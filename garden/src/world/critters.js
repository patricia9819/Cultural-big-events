// 小動物：紙蝴蝶、蜜蜂、打瞌睡的貓
import * as THREE from 'three';
import { Batch, P, PAT } from '../core/batch.js';
import { C, mix, lighten, darken, clamp, lerp, smooth, rng, TAU, PI, GOLDEN, T, RX, RY, RZ, S, M } from '../core/util.js';
import { mat, mesh, shapeFrom } from './craft.js';
import { LAYER } from '../core/engine.js';
import { catBody } from './garden.js';
import { CELLS } from './plants.js';
import { bead } from '../flora/kit.js';
import { KIND } from './fx.js';

const PALS = [['#f0a9b8', '#fbe0dc', '#b98592', '#fff6e6'], ['#b7a6df', '#e9e0f6', '#8b7db3', '#fdf3d8'], ['#f3cd8a', '#fdf1cf', '#b99868', '#ffffff'], ['#9cc7d6', '#dff0ef', '#7196a8', '#fdf1dc'], ['#f5bfa0', '#fdeadb', '#b88a78', '#fff8ec'], ['#b5d0ae', '#eaf3dd', '#88a383', '#fdf0d2']];
// 翅膀平放在 XZ 平面，往 +X 展開；+Z 為頭部方向
function wing(p) {
  const b = new Batch(900), [c, l, d, w] = p; b.set({ trans: 0.55 }, () => {
    b.petal({ phi: -0.62, L: 0.062, W: 0.026, r0: 0.002, prof: P.round, tilt: PI / 2, bend: 0.04, arcTip: -0.12, c0: l, cm: c, c1: d, ce: d, ew: 0.85, nu: 9, nv: 6, pat: PAT.rays }); b.petal({ phi: -1.12, L: 0.055, W: 0.02, r0: 0.002, y0: -0.0006, prof: P.round, tilt: PI / 2, c0: l, cm: c, c1: d, ce: d, ew: 0.8, nu: 7, nv: 4, pat: PAT.rays });
    b.petal({ phi: 0.42, L: 0.046, W: 0.024, r0: 0.002, y0: -0.0012, prof: P.round, tilt: PI / 2, bend: 0.05, c0: w, cm: l, c1: c, ce: d, ew: 0.7, nu: 8, nv: 6, pat: PAT.vein }); b.petal({ phi: 0.95, L: 0.044, W: 0.013, r0: 0.002, y0: -0.0016, prof: P.drop, tilt: PI / 2, c0: l, c1: c, ce: d, nu: 6, nv: 4, pat: 0 }); });
  b.set({ pat: 0 }, () => { for (const [a, q, R] of [[-0.62, 0.052, 0.0045], [-0.42, 0.047, 0.0032], [-0.86, 0.053, 0.0032], [0.3, 0.036, 0.0036], [0.6, 0.036, 0.0028]]) b.at(T(Math.cos(a) * q, 0.0012, Math.sin(a) * q), () => b.disc(R, 0.0008, w, 9, { dome: 0.0006 })); }); return b.geometry();
}
function body(p) { const b = new Batch(300), d = darken(C(p[2]), 0.15); b.set({ pat: 0 }, () => { b.at(RX(PI / 2), () => b.lathe([[0.0001, -0.022], [0.0022, -0.018], [0.0032, -0.008], [0.0026, 0], [0.0042, 0.008], [0.0036, 0.015], [0.0001, 0.018]], 8, (t) => mix(d, p[1], t * 0.4), { hard: false })); b.ball(0, 0.0006, 0.02, 0.0036, d); for (const s of [-1, 1]) { b.tube([[s * 0.001, 0.002, 0.022], [s * 0.006, 0.008, 0.032], [s * 0.012, 0.011, 0.038]], 0.0005, d, 3); bead(b, s * 0.012, 0.011, 0.038, 0.0014, p[0]); } }); return b.geometry(); }

class Butterfly {
  constructor(i, r) { const p = PALS[i % PALS.length], w = wing(p), m = mat().fine; this.r = r; this.g = new THREE.Group(); this.b = new THREE.Mesh(body(p), m); this.R = new THREE.Mesh(w, m); this.L = new THREE.Mesh(w, m); this.L.scale.x = -1; this.g.add(this.b, this.R, this.L); this.p = new THREE.Vector3(r.s(4), 1.4, -5 + r.s(2)); this.v = new THREE.Vector3(); this.tg = null; this.rest = 0; this.ph = r() * 9; this.k = 0; this.hd = r() * TAU; this.i = i; this.sz = r.r(1.15, 1.5); this.c = C(p[0]); this.inn = i === 5; }
  pick(w, lv) {
    const PL = w.plants.slots, L = []; const zone = this.inn; const yaw = w.rig.ty; CELLS.forEach((c, i) => { const s = PL[i]; if (!s.mesh || !s.cur || s.cur.stage < 3 || (c.zone !== 'out') !== zone) return; let k = 1; if (lv === 'beds' && c.zone === 'out') k = Math.abs(c.a - yaw) < 0.36 ? 5 : 0.4; for (let q = 0; q < Math.ceil(k * 2); q++) L.push(i); }); if (L.length && this.r() < 0.82) { const i = this.r.pick(L), c = CELLS[i], h = w.plants.height(i); this.cell = i; return new THREE.Vector3(c.x + this.r.s(0.05) + Math.sin(c.rot) * 0.05, c.y + h * this.r.r(0.86, 0.97), c.z + this.r.s(0.05) + Math.cos(c.rot) * 0.05); }
    this.cell = -1; if (zone) return new THREE.Vector3(this.r.s(2.2), this.r.r(1.2, 2.3), -12.9 + this.r.s(2)); const a = yaw + this.r.s(0.7), R = this.r.r(3.6, 7); return new THREE.Vector3(Math.sin(a) * R, this.r.r(0.7, 2.0), -Math.cos(a) * R);
  }
  update(dt, t, w, ok, lv) {
    const inH = w.inside; const vis = ok && (this.inn ? lv === 'house' || inH : !inH); this.k += ((vis ? 1 : 0) - this.k) * (1 - Math.exp(-dt * 1.6)); this.g.visible = this.k > 0.02; if (!this.g.visible) return; if (this.inn && this.p.z > -9.6) this.p.set(0.9 + this.r.s(0.6), 2.1, -14.7); if (!this.tg) this.tg = this.pick(w, lv);
    if (this.rest > 0) { this.rest -= dt; const PL = w.plants.slots[this.cell]; if (this.cell >= 0 && !PL.mesh) this.rest = 0; const f = 0.5 + 0.5 * Math.sin(t * (1.1 + this.i * 0.13) + this.ph); this.fl = lerp(0.35, 1.32, Math.pow(f, 1.6)); if (this.rest <= 0) { this.tg = this.pick(w, lv); this.v.y = 0.4; } this.g.position.lerp(this.p, 1 - Math.exp(-dt * 9)); this.pit = lerp(this.pit || 0, -0.25, 1 - Math.exp(-dt * 4)); }
    else { const d = _v.copy(this.tg).sub(this.p), D = d.length(); if (D < 0.05) { if (this.cell >= 0) { this.rest = this.r.r(3.5, 9); this.p.copy(this.tg); } else this.tg = this.pick(w, lv); } const sp = Math.min(0.75, 0.16 + D * 0.55), wob = Math.min(1, D * 1.4); d.normalize().multiplyScalar(sp); { const cx = this.p.x - w.cam.position.x, cy = this.p.y - w.cam.position.y, cz = this.p.z - w.cam.position.z, q = Math.hypot(cx, cy, cz), nr = lv === 'garden' ? 2.2 : 1.35; if (q < nr) { const f = ((nr - q) / nr) * 2.6 / Math.max(q, 0.1); d.x += cx * f; d.y += cy * f * 0.5; d.z += cz * f; } } d.x += Math.sin(t * 2.3 + this.ph) * 0.42 * wob; d.y += (Math.sin(t * 3.7 + this.ph * 2) * 0.3 + (D > 0.6 ? 0.1 : 0)) * wob; d.z += Math.cos(t * 1.9 + this.ph) * 0.42 * wob; this.v.lerp(d, 1 - Math.exp(-dt * 2.6)); this.p.addScaledVector(this.v, dt); if (!this.inn && this.p.z < -8.9 && Math.abs(this.p.x) < 3.8) this.p.z = -8.9; const h = Math.atan2(this.v.x, this.v.z); let dh = h - this.hd; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); this.hd += dh * (1 - Math.exp(-dt * 4)); this.fl = 0.42 + Math.sin(t * 15 + this.ph) * 0.92; this.pit = lerp(this.pit || 0, -0.15 - this.v.y * 0.5, 1 - Math.exp(-dt * 5)); this.g.position.copy(this.p); }
    this.g.rotation.set(this.pit, this.hd, Math.sin(t * 1.7 + this.ph) * 0.08, 'YXZ'); this.R.rotation.z = this.fl; this.L.rotation.z = -this.fl; this.g.scale.setScalar(Math.max(0.001, this.k * this.sz * smooth(0.45, 1.05, this.g.position.distanceTo(w.cam.position)))); // 鏡頭從牠身邊走過時縮小，才不會突然佔滿畫面
  }
}
const _v = new THREE.Vector3();

function bee() { const b = new Batch(500); b.set({ pat: 0 }, () => { b.surf(9, 10, (u, v) => { const a = u * PI, e = v * TAU, s = Math.sin(a) * 0.0105; return [Math.cos(e) * s, Math.sin(e) * s, -Math.cos(a) * 0.0155, C(Math.floor(u * 6) % 2 ? '#7a6558' : '#f6cf7d')]; }, true); b.ball(0, 0.001, 0.015, 0.0072, '#7a6558'); for (const s of [-1, 1]) b.set({ trans: 0.6 }, () => b.at(M(T(s * 0.004, 0.009, 0), RZ(s * 0.5)), () => b.petal({ phi: s > 0 ? 0.2 : PI - 0.2, L: 0.024, W: 0.0085, prof: P.drop, tilt: 1.3, c0: '#e8f1f4', c1: '#ffffff', nu: 4, nv: 2, pat: 0 }))); }); return b.geometry(); }

export class Critters {
  constructor(world) {
    this.world = world; this.g = new THREE.Group(); world.scene.add(this.g); const r = (this.r = rng('critters')); this.fl = [...Array(7)].map((_, i) => new Butterfly(i, r)); for (const f of this.fl) this.g.add(f.g);
    const cb = new Batch(9000); catBody(cb); this.cat = mesh(cb, 'fine'); this.catK = 0; this.catAt = ''; this.g.add(this.cat); this.t = 0; this.purr = 0; const bg = bee(); this.bees = [...Array(4)].map(() => { const m = new THREE.Mesh(bg, mat().fine); m.visible = false; this.g.add(m); return m; });
  }
  // 晴天睡在紫藤長椅，雨雪天躲進花房
  _catSpot(e) { const h = e.rain > 0.5 || e.snowfall > 0.5; return h ? ['in', 1.36, 0.985, -14.52, 2.7, 0.92] : ['out', -8.18, 0.575, -0.44, PI / 2 - 0.1, 1.12]; }
  catPos() { return this.cat.position; }
  pet() { this.purr = 2.4; const p = this.cat.position; this.world.fx.burst(p.x, p.y + 0.24, p.z, 'heart'); }
  update(dt, w) {
    this.t += dt; const e = w.env.cur, ok = e.rain < 0.3 && e.snowfall < 0.3 && e.nite < 0.6, lv = w.rig.level; for (const f of this.fl) f.update(dt, this.t, w, ok, lv);
    const s = this._catSpot(e); if (s[0] !== this.catAt) { this.catK -= dt * 1.4; if (this.catK <= 0 || !this.catAt) { this.catK = Math.max(0, this.catK); this.catAt = s[0]; this.cat.position.set(s[1], s[2], s[3]); this.cat.rotation.y = s[4]; this.sz = s[5]; w.dirty(0.05); } } else if (this.catK < 1) { this.catK = Math.min(1, this.catK + dt * 1.4); if (this.catK >= 1) w.dirty(0.05); } this.purr = Math.max(0, this.purr - dt); const br = Math.sin(this.t * (this.purr ? 2.6 : 1.35)) * (this.purr ? 0.024 : 0.018), z = this.sz * Math.max(0.001, this.catK); this.cat.scale.set(z * (1 + br * 0.4), z * (1 + br), z * (1 + br * 0.4)); if (this.purr) this.cat.position.x += Math.sin(this.t * 60) * 0.0002;
    const sk = w.decor.slots.find((q) => q.id === 'skep'); this.bees.forEach((m, i) => { m.visible = !!sk && ok && !w.inside; if (!m.visible) return; const t = this.t * (0.7 + i * 0.13) + i * 2.1, c = sk.s, R = 0.36 + 0.14 * Math.sin(t * 0.7 + i), x = c.x + Math.cos(t) * R, z2 = c.z + Math.sin(t) * R * 0.9, y = 0.82 + 0.2 * Math.sin(t * 1.7 + i); m.rotation.y = Math.atan2(x - m.position.x, z2 - m.position.z); m.position.set(x, y + 0.008 * Math.sin(this.t * 31 + i), z2); m.scale.setScalar(1.5); });
  }
}
