// 整座花園的場景總管：組合各區模型、對焦陰影、逐格更新
import * as THREE from 'three';
import { U } from '../core/paper.js';
import { Env } from './env.js';
import { Rig } from './rig.js';
import { Plants, CELLS } from './plants.js';
import { DecorSet } from './decor.js';
import { GuestSet } from './guests.js';
import { Fx } from './fx.js';
import { Critters } from './critters.js';
import { buildBackdrop } from './backdrop.js';
import { buildGround } from './ground.js';
import { buildBeds } from './beds.js';
import { buildGarden, signpost } from './garden.js';
import { buildHouse, glassMaterial, LAMPS } from './house.js';
import { Batch } from '../core/batch.js';
import { Scatter, mesh, both, T, M, RY, rng } from './craft.js';
import { lerp, clamp, smooth } from '../core/util.js';
import { SPECIES } from '../flora/index.js';
import { Sky } from './sky.js';
import { ShelfSet, SHELF } from './shelf.js';
import { BenchSet, BENCH } from './bench.js';
import { photo, photoOf } from './photo.js';
const SEE = [-0.17, 0, 0.17].flatMap((u) => [[u, 0.06, 0.25], [u, 0.3, 0.45], [u, 0.6, 0.9], [u, 0.88, 1.2]]); // 客人身上要看得到的地方：左右、高低、多重要

const FOCUS = { garden: [0, 0.6, -2.5, 17, 0.05], beds: [0, 0.6, -2.4, 9.5, 0.045], house: [0, 1.4, -13, 6.0, 0.02], sky: [0, 0.6, -2.5, 17, 0.05], shelf: [SHELF.x + 0.7, 0.8, SHELF.z - 0.3, 6.4, 0.035], table: [BENCH.x, 0.8, BENCH.z, 4.4, 0.028] };
const LIGHT = { sun: [0, 0, 0], star: [0.5, 0.42, 1.15], amber: [0.96, 0.62, 0.29] }, BULB = { sun: [1.0, 0.95, 0.86], star: [0.74, 0.64, 1.25], amber: [1.3, 0.9, 0.5] };
export const SIGN = [-3.74, 0, -3.74];

export class World {
  constructor(engine, o = {}) {
    this.eng = engine; this.scene = new THREE.Scene(); this.env = new Env(engine); this.t = 0; this.sh = 0; this.shT = 0; this.focusLv = 'garden'; this.clim = { light: 'sun', temp: 22, mist: 'moist' }; this.lampC = [0, 0, 0]; this.bulbC = [1, 0.95, 0.86]; this.mistK = 0;
    this.inside = false; this.cam = new THREE.PerspectiveCamera(42, 1.6, 0.05, 90); this.rig = new Rig(this.cam);
    const steps = [() => { this.far = buildBackdrop(); this.scene.add(this.far); }, () => { this.ground = buildGround(); this.beds = buildBeds(); this.scene.add(this.ground, this.beds); }, () => { this.garden = buildGarden(); this.scene.add(this.garden); }, () => { const b = new Batch(6000), sc = new Scatter(), r = rng('sign'); both(b, sc, M(T(...SIGN), RY(0.6)), () => signpost(b, sc, r)); this.sign = new THREE.Group(); this.sign.add(mesh(b, 'fine'), ...sc.build(0.1)); this.scene.add(this.sign); }, () => { this.houseG = buildHouse(); this.scene.add(this.houseG); }, () => { this.plants = new Plants(this); this.decor = new DecorSet(this); this.shelf = new ShelfSet(this); this.bench = new BenchSet(this); }, () => { this.fx = new Fx(this); this.critters = new Critters(this); this.guests = new GuestSet(this); this.sky = new Sky(this); }];
    this.steps = steps; if (!o.lazy) { while (steps.length) steps.shift()(); }
    this.rig.onMid = (b) => this.setFocus(b);
  }
  // 逐步建造，讓載入畫面能更新
  buildStep() { if (this.steps.length) this.steps.shift()(); return this.steps.length; }
  // 待在花房裡時，藏起看不到的戶外近景（草坪留著）
  show(lv) { const h = lv === 'house' && !this.rig.tr; if (h === this._in) return; this._in = h; for (const g of this.ground.userData.near) g.visible = !h; this.sign.visible = this.beds.visible = !h; }
  // 走到客人面前要站在哪個方向：從正面往左右找，挑一個不會被花、造景擋住的角度
  clear(s, y, want) {
    const O = [], c = this.cam.position, base = Math.atan2(c.x - s.x, c.z - s.z); for (let i = 0; i < 32; i++) { const m = this.plants.slots[i].mesh, q = CELLS[i]; if (!m || Math.hypot(q.x - s.x, q.z - s.z) > 2.6) continue; const b = m.geometry.boundingBox, k = m.scale.x; O.push([q.x, q.z, Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z) * k * 0.85, q.y + b.max.y * k]); }
    for (const d of this.decor.items.values()) O.push([d.x, d.z, Math.max(d.foot.hx, d.foot.hz), d.h]); for (const g of this.guests.items.values()) if (g !== s) O.push([g.x, g.z, g.r, g.h]);
    let best = base, low = 1e9; for (let j = 0; j < 25; j++) {
      const d = (j % 2 ? -1 : 1) * ((j + 1) >> 1) * 0.085, a = base + d, cx = s.x + Math.sin(a) * want, cz = s.z + Math.cos(a) * want; let cost = Math.abs(d) * 1.1; for (const [x, z, r, top] of O) if (y < top + 0.12 && Math.hypot(x - cx, z - cz) < r + 0.14) cost += 5; // 鏡頭不要貼在花裡
      for (const [u, v, w] of SEE) { const tx = s.x + Math.cos(a) * u, tz = s.z - Math.sin(a) * u, ty = lerp(0.32, s.h, v), dx = tx - cx, dz = tz - cz, L = dx * dx + dz * dz; if (O.some(([x, z, r, top]) => { const t = clamp(((x - cx) * dx + (z - cz) * dz) / L); return t < 0.97 && lerp(y, ty, t) < top && Math.hypot(x - cx - dx * t, z - cz - dz * t) < r; })) cost += w; } if (cost < low) { low = cost; best = a; }
    } return best;
  }
  // 花束的小照片（去背的圖）：now 是 false 時，只拿已經拍好的
  photo(q, now = true) { return now ? photo(this, q) : photoOf(q); }
  setFocus(lv) { this.focusLv = lv; this.env.setHouse(lv === 'house'); this.dirty(0); }
  focusFor(lv) { this.focusLv = lv; this.env.setHouse(lv === 'house'); this._shadows(); }
  dirty(hold = 0) { this.sh = Math.max(this.sh, hold + 0.001); }
  _shadows() { const F = FOCUS[this.focusLv]; this.eng.renderShadow(this.scene, new THREE.Vector3(F[0], F[1], F[2]), F[3], undefined, F[4]); this.eng.renderHeight(this.scene, F[0], F[2], F[3] * 2, 0.92); this.shT = 0; }
  setClimate(c, instant) { Object.assign(this.clim, c); if (instant) { this.lampC = LIGHT[this.clim.light].slice(); this.bulbC = BULB[this.clim.light].slice(); this.mistK = this._mist(); } }
  _mist() { return { dry: 0, moist: 0.0045, fog: 0.027 }[this.clim.mist]; }
  _lights(inside) {
    const e = this.env.cur, P = U.uLP.value, L = U.uLC.value; let n = 0; const add = (x, y, z, r, c, k) => { if (n < 6 && k > 0.004) { P[n].set(x, y, z, r); L[n].set(c[0] * k, c[1] * k, c[2] * k); n++; } }; const fl = 1 + 0.03 * Math.sin(this.t * 7.3) * Math.sin(this.t * 3.1), warm = [1.0, 0.72, 0.42], lamp = e.lamp * fl;
    const hc = this.lampC, hm = Math.max(...hc); if (inside || hm > 0.02 || lamp > 0.02) { const k = 0.85 * (1 - 0.42 * smooth(0.4, 1, e.nite)); for (const [x, y, z] of LAMPS) add(x, y - 0.25, z, 5.2, [hc[0] + warm[0] * lamp * 0.35, hc[1] + warm[1] * lamp * 0.35, hc[2] + warm[2] * lamp * 0.35], k); }
    // 展示架屋簷的小燈：走近的時候最重要，先算它
    const sl = () => add(SHELF.x - Math.sin(SHELF.az) * 1.2, 1.4, SHELF.z + Math.cos(SHELF.az) * 1.2, 3.4, warm, lamp * 1.05), near = this.rig.level === 'shelf' || (this.rig.tr && this.rig.tr.b === 'shelf'); const at = this.rig.level === 'table' || (this.rig.tr && this.rig.tr.b === 'table'); if (at) add(BENCH.x - Math.sin(BENCH.az) * 0.3, 1.62, BENCH.z + Math.cos(BENCH.az) * 0.3, 2.8, warm, lamp * 1.15); if (near) sl();
    if (!inside) for (const p of this.garden.userData.lamps) add(p[0], p[1] - 0.05, p[2] + 0.02, 4.6, warm, lamp * 0.95); if (!inside && this.extraLights) for (const q of this.extraLights) add(...q.p, q.r, q.c, lamp * q.k); if (!inside && !near) sl(); U.uLN.value = n;
  }
  update(dt) {
    this.t += dt; const e = this.env; e.update(dt, this.t); this.far.userData.update(this.t, e.cur, this.sky.up); this.plants.update(dt); this.shelf.update(dt); this.bench.update(dt); this.decor.update(dt, e.cur.wind); this.rig.update(dt); this.show(this.rig.level); { const tr = this.rig.tr, k = tr && tr.door ? 1 - 0.8 * smooth(0.11, 0.015, Math.abs(tr.k - (tr.b === 'house' ? 0.5 : 0.46))) : 1; if (k < 1 || this.sunK < 1) U.uSunCol.value.set(...e.cur.sun).multiplyScalar(k); this.sunK = k; } // 走過門廊時光線暗一下，換成室內的光
    const kk = 1 - Math.exp(-dt * 2.2), tg = LIGHT[this.clim.light], tb = BULB[this.clim.light]; for (let i = 0; i < 3; i++) { this.lampC[i] += (tg[i] - this.lampC[i]) * kk; this.bulbC[i] += (tb[i] - this.bulbC[i]) * kk; } this.mistK += (this._mist() - this.mistK) * kk;
    const inside = (this.inside = this.cam.position.z < -9.45 && Math.abs(this.cam.position.x) < 3.4); const gl = glassMaterial().uniforms; gl.uTopC.value.set(...e.cur.top); gl.uInside.value = inside ? 1 : 0; gl.uFrost.value = this.mistK * 18; U.uMist.value = this.mistK; const w = this.lampC, sk = e.cur.sky; U.uMistCol.value.set(sk[0] * 1.24 + e.cur.sun[0] * 0.32 + w[0] * 0.1, sk[1] * 1.24 + e.cur.sun[1] * 0.32 + w[1] * 0.1, sk[2] * 1.24 + e.cur.sun[2] * 0.32 + w[2] * 0.1);
    const bm = this.houseG.userData.lampMat.uniforms, on = Math.max(...LIGHT[this.clim.light]) > 0 ? 1 : 0.35; bm.uTint.value.set(...this.bulbC).multiplyScalar((0.72 + on * 0.42) * (1 - 0.3 * smooth(0.4, 1, e.cur.nite))); this.houseG.userData.setDoor(lerp(0.62, 1.78, this.rig.door)); this._lights(inside); this.fx.update(dt, this); this.critters.update(dt, this); this.guests.update(dt); this.sky.update(dt);
    if (e.sunMoved) { e.sunMoved = e.busy; this.dirty(0); }
    if (this.sh > 0) { this.shT += dt; this.sh -= dt; if (this.sh <= 0 || this.shT > 0.09) { if (this.sh <= 0) this.sh = 0; this._shadows(); } }
    const d = this.eng.dof; d.focus = this.rig.dof.focus; d.aperture = this.rig.dof.aperture;
  }
  soil(i, m) { if (i < 32) this.beds.userData.soil(i, m); else this.plants.soil(i, m); }
  render(cam) { this.eng.render(this.scene, cam || this.cam); }
  demoPlants(mode) { const r = rng('demo' + mode); CELLS.forEach((c, i) => { const sp = mode === 'vol4' ? SPECIES[46 + (i % 14)] : mode === 'vol3' ? SPECIES[33 + (i % 13)] : mode === 'vol2' ? SPECIES[15 + (i % 18)] : SPECIES[Math.floor(r() * 60)]; const st = c.zone === 'nursery' ? 1 : mode === 'mix' ? r.int(0, 4) : 4; this.plants.set(i, { id: sp.id, stage: st, seed: 's' + i, prog: 1 }, false); this.soil(i, r()); }); this.plants.flush(); this.plants.update(0.01); }
}
