// 場勘台：把花園的零件攤在 window 上，外面的腳本就能自由擺鏡頭、試拍
import * as THREE from 'three';
import { Engine, LAYER } from '../../garden/src/core/engine.js';
import * as paper from '../../garden/src/core/paper.js';
import { Batch } from '../../garden/src/core/batch.js';
import { World } from '../../garden/src/world/world.js';
import { CELLS } from '../../garden/src/world/plants.js';
import { SPOTS, facing } from '../../garden/src/game/lawn.js';
import { SPECIES, buildPlant } from '../../garden/src/flora/index.js';
import * as util from '../../garden/src/core/util.js';
import { POP, installPop } from './popup.js';
import * as bfly from './butterfly.js';
import * as bloom from './bloom.js';
import * as hero from './hero.js';
import * as kit from './kit.js';

const cv = document.getElementById('c');
const eng = new Engine(cv, { preserve: true }); eng.setSize(360, 640, 1);
const t0 = performance.now(); const w = new World(eng); const ms = performance.now() - t0;
Object.assign(window, { THREE, Engine, LAYER, paper, U: paper.U, Batch, World, CELLS, SPOTS, facing, SPECIES, buildPlant, util, eng, w, cv, POP, installPop, bfly, bloom, hero, kit, built: ms });
window.size = (W, H) => { cv.style.width = W + 'px'; cv.style.height = H + 'px'; eng.setSize(W, H, 1); w.cam.aspect = W / H; w.cam.updateProjectionMatrix(); };
window.step = (dt = 1 / 30, n = 1) => { for (let i = 0; i < n; i++) { paper.U.uTime.value += dt; w.update(dt); } };
window.camAt = (p, t, fov = 42, dof) => { const c = new THREE.PerspectiveCamera(fov, eng.w / eng.h, 0.05, 90); c.position.set(...p); c.lookAt(...t); c.updateMatrixWorld(); if (dof) { eng.dof.focus = dof[0]; eng.dof.aperture = dof[1]; } else eng.dof.aperture = 0; return c; };
window.shoot = (cam) => { const a = performance.now(); w.render(cam); const g = eng.renderer.getContext(), px = new Uint8Array(4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return performance.now() - a; };
window.done = true;
// 小攝影棚：只放要看的東西，淺色背景
window.studio = async (name, objs, o = {}) => { const s = new THREE.Scene(), b = new THREE.Box3(); for (const m of objs) { m.traverse((q) => { if (q.isMesh) { q.layers.enable(1); q.layers.enable(2); } }); s.add(m); } s.updateMatrixWorld(true); b.setFromObject(s, true); const W = o.w || 1500, H = o.h || 900, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3()), f = o.fov || 20; const D = Math.max(z.y / 2, z.x / 2 / (W / H)) * 1.06 / Math.tan(f * Math.PI / 360) + z.z / 2; size(W, H); const keep = eng.grade.fade; eng.renderShadow(s, c, Math.max(z.x, z.y, z.z) * 0.62, undefined, 0.05); eng.renderHeight(s, c.x, c.z, Math.max(z.x, z.z) * 1.3, 0.8); const p = (o.pitch ?? 10) * Math.PI / 180, cam = new THREE.PerspectiveCamera(f, W / H, D * 0.1, D * 4); cam.position.set(c.x, c.y + Math.sin(p) * D, c.z + Math.cos(p) * D); cam.lookAt(c); cam.updateMatrixWorld(); eng.dof.aperture = 0; const bg = new THREE.Mesh(new THREE.PlaneGeometry(D * 8, D * 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.bg || '#d9d4cc') })); bg.position.copy(c).addScaledVector(cam.getWorldDirection(new THREE.Vector3()), z.z + 1); bg.quaternion.copy(cam.quaternion); s.add(bg); eng.render(s, cam); await window.save(name, cv.toDataURL('image/jpeg', 0.92)); for (const m of objs) s.remove(m); w.dirty(0); };
