// 《紙雕小花園》短片：每一幕怎麼佈景、怎麼動、鏡頭怎麼走。時間一律以秒計，同樣的時間永遠畫出同樣的畫面
import { Engine } from '../../garden/src/core/engine.js';
import { World } from '../../garden/src/world/world.js';
import { CELLS } from '../../garden/src/world/plants.js';
import { POP, installPop } from './popup.js';
import { installShade } from './shade.js';
import { Smear } from './smear.js';
import { Butterfly } from './butterfly.js';
import { THREE, V, D2R, U, LAYER, clamp, lerp, smooth, track, span, inOut, inOutSine, outCubic, outBack, spring, plant, patch, grass, fly, rng, TAU, PI, mat } from './kit.js';
import { SHOTS } from './shots.js';

export const STEP = 1 / 60;
export class Film {
  constructor(canvas, o = {}) {
    this.eng = new Engine(canvas, { preserve: true, quality: { shadow: o.shadow || 4096, ...(o.quality || {}) } }); this.sm = new Smear(this.eng); this.vp = new THREE.Matrix4(); this.vp0 = new THREE.Matrix4(); this.b0 = V(0, 0, 0); this.w = null; this.canvas = canvas; this.o = o; this.size(o.w || 270, o.h || 480);
  }
  size(W, H) { this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px'; this.eng.setSize(W, H, 1); if (this.w) { this.w.cam.aspect = W / H; this.w.cam.updateProjectionMatrix(); } }
  // 換一幕：整個花園重新蓋一次，前一幕的東西才不會留下來
  load(id) {
    const S = SHOTS[id]; if (!S) throw new Error('沒有這一幕：' + id); if (this.w) this.dispose(); this.id = id; this.shot = S; this.t = (S.from ?? 0) - (S.pre || 0); seed(id); const w = (this.w = new World(this.eng)); w.cam.aspect = this.eng.w / this.eng.h; w.cam.updateProjectionMatrix(); w.cam.near = 0.03; this.calm(w); this.sh = null; this.aoK = 0.92; this.sun = null; this.sunM = null; this.look = null; this.expoK = 0.94; this.live = false; Object.assign(this.eng.dof, { max: 0.016, near: 1 });
    this.pops = installPop(w.scene); this.shades = installShade(w.scene); POP.uPop.value.set(99, 0, 0, 0); this.cam = { p: [0, 1.5, 4], at: [0, 1.4, -6], fov: 50, roll: 0, f: 0, ap: 0.3 }; w.rig.update = (dt) => { w.rig.t += dt; this.applyCam(); };
    this.s = S.setup(this) || {}; this.tick(0); this.shadows(); return this;
  }
  dispose() { const seen = new Set(); this.w.scene.traverse((m) => { if (m.geometry && !seen.has(m.geometry)) { seen.add(m.geometry); m.geometry.dispose(); } }); this.w = null; }
  // 遊戲裡會自己亂跑的東西先安靜下來，由分鏡決定要不要出場
  calm(w) { w.critters.fl.forEach((f) => { f.update = () => { f.g.visible = false; }; f.g.visible = false; }); w.setClimate({ light: 'sun', mist: 'dry' }, true); }
  applyCam() {
    const c = this.w.cam, q = this.cam; c.position.set(...q.p); c.up.set(0, 1, 0); c.lookAt(...q.at); if (q.roll) c.rotateZ(q.roll); if (Math.abs(c.fov - q.fov) > 1e-4) { c.fov = q.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); this.w.rig.dof.focus = q.f || c.position.distanceTo(_v.set(...q.at)); this.w.rig.dof.aperture = q.ap;
  }
  // 陰影要看哪裡：c 中心、half 範圍半徑
  focus(c, half, angle = 0.05, ao = 0.92) { this.sh = [c, half, angle]; this.aoK = ao; }
  shadows() { const [c, h, a] = this.sh || [[0, 0.6, -2.5], 17, 0.05]; this.eng.renderShadow(this.w.scene, V(...c), h, undefined, a); this.eng.renderHeight(this.w.scene, c[0], c[2], h * 2, this.aoK); this.w.sh = 0; this.w.shT = 0; }
  tick(dt) { this.vp0.copy(this.vp); this.dt = dt; const bf = this.s && this.s.bf; if (bf) this.b0.copy(bf.g.position); U.uTime.value = 20 + this.t; const S = this.shot; S.at(this, this.t, dt); this.w._shadows = () => {}; this.w.update(dt); if (this.sun) U.uSunDir.value.set(...this.sun).normalize(); if (this.look) for (const k in this.look) this.eng.grade[k] = this.look[k]; this.w.fx.fly.visible = false; { const w = this.w; this.sunM = this.sunM && this.sunM.parent ? this.sunM : w.far.children.find((m) => m.isMesh && Math.abs(m.position.x - Math.sin(11.5 * D2R) * 21) < 0.01 && Math.abs(m.position.z + Math.cos(11.5 * D2R) * 21) < 0.01); if (this.sunM) this.sunM.rotation.z = 0.025 * Math.sin(this.t * 0.8); this.eng.grade.exposure = w.env.cur.expo * lerp(1, this.expoK ?? 1, clamp(1 - w.env.cur.lamp * 1.4)); } // 吊著太陽的線保持垂直；白天曝光收一點，白色的花房才不會和天空糊在一起
    if (S.after) S.after(this, this.t, dt); this.applyCam(); const d = this.eng.dof; d.focus = this.w.rig.dof.focus; d.aperture = this.w.rig.dof.aperture; if (this.cam.near !== undefined) d.near = this.cam.near; const c = this.w.cam; this.vp.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); if (dt < 1e-5) this.vp0.copy(this.vp); }
  // 走到這一幕的第 t 秒。只能往前走，要回頭就重新 load
  seek(t) { if (t < this.t - 1e-6) this.load(this.id); while (this.t < t - 1e-6) { const dt = Math.min(STEP, t - this.t); this.t += dt; this.tick(dt); } return this; }
  render(keepShadow) { if (!keepShadow && this.shot.live !== false && (this.dirtyK || this.w.sh > 0 || this.live)) this.shadows(); const k = this.shutter ?? 1 / 60, bf = this.s.bf; if (!k || this.dt < 1e-5) return this.w.render(this.w.cam);
    // 快門打開 k 秒（一格時間的一半）裡的移動，抹成動態模糊
    const p = bf && bf.g.visible ? bf.g.position : null; this.sm.render(this.w.scene, this.w.cam, this.vp0, this.vp, k / this.dt, p && [p.toArray(), bf.span * 1.5 * bf.g.scale.x, [p.x - this.b0.x, p.y - this.b0.y, p.z - this.b0.z]]); }
}
const _v = new THREE.Vector3();
// 每一幕都從同樣的亂數開始，單獨重算任何一幕都會得到同樣的畫面
function seed(id) { let s = 20261228; for (const c of id) s = Math.imul(s ^ c.charCodeAt(0), 0x5bd1e995); Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
void [CELLS, Butterfly, D2R, LAYER, clamp, lerp, smooth, track, span, inOut, inOutSine, outCubic, outBack, spring, plant, patch, grass, fly, rng, TAU, PI, mat];
