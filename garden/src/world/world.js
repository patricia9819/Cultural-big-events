// 整座花園的場景總管：組合各區模型、對焦陰影、逐格更新
import * as THREE from 'three';
import { Env } from './env.js';
import { buildBackdrop } from './backdrop.js';
import { buildGround } from './ground.js';
import { buildBeds, OUT_CELLS } from './beds.js';
import { buildGarden } from './garden.js';

export class World {
  constructor(engine, o = {}) {
    this.eng = engine; this.scene = new THREE.Scene(); this.env = new Env(engine); this.t = 0;
    this.far = buildBackdrop(); this.ground = buildGround(); this.beds = buildBeds(); this.garden = buildGarden();
    this.scene.add(this.far, this.ground, this.beds, this.garden); OUT_CELLS.forEach((c) => this.beds.userData.soil(c.i, 0.5));
  }
  focusFor(lv) {
    const F = { garden: [0, 0.6, -2.5, 17], beds: [0, 0.6, -2.4, 9.5], house: [0, 1.4, -13, 6.2] }[lv] || [0, 0.6, -2.5, 17]; this.focus = F;
    this.eng.renderShadow(this.scene, new THREE.Vector3(F[0], F[1], F[2]), F[3]); this.eng.renderHeight(this.scene, F[0], F[2], F[3] * 2, 0.92);
  }
  update(dt, cam) { this.t += dt; this.env.update(dt, this.t); this.far.userData.update(this.t, this.env.cur); }
  render(cam) { this.eng.render(this.scene, cam); }
}
