// 開發用：把每種花的五個階段、盛開大圖與造景小圖畫成去背圖片（由 tools/thumbs.cjs 呼叫）
import * as THREE from 'three';
import { Engine, LAYER } from '../../src/core/engine.js';
import { paperMaterial, U } from '../../src/core/paper.js';
import { Batch, PAT } from '../../src/core/batch.js';
import { rng, C, mix, T } from '../../src/core/util.js';
import { SPECIES, BY_ID, buildPlant } from '../../src/flora/index.js';
import { DecorSet, DEF } from '../../src/world/decor.js';
import { CANS, canGeo } from '../../src/world/cans.js';
import { CAST, Puppet } from '../../src/world/puppet.js';

const cv = document.getElementById('c'); cv.style.width = cv.style.height = '10px';
const eng = new Engine(cv, { preserve: true, alpha: true, quality: { shadow: 2048 } }), SS = 2;
const scene = new THREE.Scene(), mat = paperMaterial({ grain: [3, 11] });
U.uSunDir.value.set(0.55, 0.78, 0.55).normalize(); U.uSunCol.value.set(0.98, 0.89, 0.76); U.uSky.value.set(0.56, 0.58, 0.64); U.uGnd.value.set(0.5, 0.44, 0.42); U.uFill.value.set(0.08, 0.08, 0.08); eng.grade.sat = 1.1; U.uFogCol.value.set(0.9, 0.88, 0.85); U.uFog.value.set(0, 1, 0, 0); U.uWind.value.set(0, 0, 1); U.uGlow.value = 0.5; eng.grade.con = 0.3;
const cam = new THREE.PerspectiveCamera(17, 1, 0.1, 60), PITCH = 13 * Math.PI / 180;
const mound = (() => { const b = new Batch(3000), r = rng('mound'); b.set({ pat: 0 }, () => { b.lathe([[1, -0.03], [0.985, 0.02], [0.86, 0.075], [0.55, 0.115], [0.2, 0.13], [0.0001, 0.132]], 48, (t) => mix('#84736a', '#a08f84', t), { hard: false, wob: (v) => 1 + 0.03 * Math.sin(v * 31) }); for (let i = 0; i < 34; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.9; b.ball(Math.cos(a) * q, 0.13 * (1 - q * q) + 0.01, Math.sin(a) * q, r.r(0.018, 0.045), r.pick(['#7f6f67', '#ab9b8f', '#93837a']), { nu: 3, nv: 5 }); } }); return b.geometry(); })();
const o = new THREE.Mesh(mound, mat), M = new THREE.Mesh(mound, mat); for (const m of [o, M]) { m.layers.enable(LAYER.shadow); m.layers.enable(LAYER.height); }
let targets = {}; const tgt = (w, h) => (targets[w + 'x' + h] ||= eng._targets(w, h));
const out = (w, h, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, w, h, 0, 0, W, H); return c; };
// 畫一格：plant 幾何、寬高比、佔畫面比例
function shot(geo, W, H, fill, soil = true, lift = 0, seedy = false) {
  const w = W * SS, h = H * SS; eng.setSize(w, h, 1); scene.clear(); const bb = geo.boundingBox, as = W / H, hh = Math.max(bb.max.y, 0.03), ww = 2 * Math.max(bb.max.x, -bb.min.x, 0.02) * 1.02; const rs = seedy ? Math.max(ww * 0.66, (bb.max.z - bb.min.z) * 0.66) : 0.035, F = Math.max(Math.max(hh / (soil ? 0.86 : 0.9), ww / as / 0.95) / fill, seedy ? rs * 2.3 / as : 0); M.geometry = geo; scene.add(M); const cz = seedy ? (bb.max.z + bb.min.z) / 2 : 0; M.position.set(0, seedy ? Math.max(0, -bb.min.y - 0.07 * ww) : 0, -cz); if (soil) { const R = Math.max(F * as * 0.24, rs); const sy = seedy ? 0.42 : 0.8; o.scale.set(R, R * sy, R); o.position.y = -0.13 * R * sy + (seedy ? 0.012 * ww : 0.001); scene.add(o); }
  cam.aspect = as; cam.updateProjectionMatrix(); const D = F / 2 / Math.tan((17 / 2) * Math.PI / 180), ty = F * 0.5 - F * (seedy ? 0.24 : soil ? 0.1 : 0.05) + lift * F; cam.position.set(0, ty + Math.sin(PITCH) * D, Math.cos(PITCH) * D); cam.lookAt(0, ty, 0); cam.near = D * 0.2; cam.far = D * 4; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const span = Math.max(F, ww) * 0.75; eng.renderShadow(scene, new THREE.Vector3(0, F * 0.4, 0), span, undefined, 0.05); eng.renderHeight(scene, 0, 0, span * 2, 0.75); eng.render(scene, cam, { alpha: true, exposure: 1.04 }); return out(w, h, W, H);
}
const FILL = [0.62, 0.62, 0.78, 0.9, 0.97];
window.strip = (id, W = 200, H = 250, q = 0.86) => { const c = document.createElement('canvas'); c.width = W * 5; c.height = H; const x = c.getContext('2d'); for (let s = 0; s < 5; s++) x.drawImage(shot(buildPlant(id, s, 'a', 1.2, { hands: true }), W, H, FILL[s], true, 0, s === 0), s * W, 0); return c.toDataURL('image/webp', q); };
window.bloom = (id, W = 420, H = 500, q = 0.86) => shot(buildPlant(id, 4, 'a', 1.5, { hands: true }), W, H, 0.97).toDataURL('image/webp', q);
window.decor = (id, W = 360, H = 360, q = 0.88) => { const fake = { scene: new THREE.Scene(), dirty() {} }, d = new DecorSet(fake), g = d.put(id, 0, 0, 0, false).g; d.update(0.4, 0.5); g.updateMatrixWorld(true); const bb = new THREE.Box3(); g.traverse((m) => { if (m.isMesh && !m.isInstancedMesh) { m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld)); } }); const w = W * SS, h = H * SS; eng.setSize(w, h, 1); scene.clear(); scene.add(g); const F = Math.max(bb.max.y / 0.82, (bb.max.x - bb.min.x + 0.12) / 0.9), D = F / 2 / Math.tan((17 / 2) * Math.PI / 180), cx = (bb.max.x + bb.min.x) / 2; cam.aspect = 1; cam.position.set(cx, F * 0.4 + Math.sin(PITCH) * D, Math.cos(PITCH) * D); cam.lookAt(cx, F * 0.4, 0); cam.near = D * 0.2; cam.far = D * 4; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); eng.renderShadow(scene, new THREE.Vector3(cx, F * 0.4, 0), F * 0.8, undefined, 0.05); eng.renderHeight(scene, cx, 0, F * 1.6, 0.75); eng.render(scene, cam, { alpha: true, exposure: 0.94 }); return out(w, h, W, H).toDataURL('image/webp', q); };
// 澆水壺：微微側身，壺嘴朝右
window.can = (id, W = 360, H = 360, q = 0.88) => {
  const geo = canGeo(id.slice(4)), w = W * SS, h = H * SS, g = new THREE.Mesh(geo, mat); eng.setSize(w, h, 1); scene.clear(); g.layers.enable(LAYER.shadow); g.layers.enable(LAYER.height); g.rotation.y = 0.32; g.updateMatrixWorld(true); scene.add(g); const bb = new THREE.Box3().setFromObject(g, true), F = Math.max((bb.max.y - bb.min.y) / 0.86, (bb.max.x - bb.min.x) / 0.92), D = F / 2 / Math.tan((17 / 2) * Math.PI / 180), cx = (bb.max.x + bb.min.x) / 2, cy = (bb.max.y + bb.min.y) / 2, p = 17 * Math.PI / 180;
  cam.aspect = 1; cam.position.set(cx, cy + Math.sin(p) * D, Math.cos(p) * D); cam.lookAt(cx, cy, 0); cam.near = D * 0.2; cam.far = D * 4; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); eng.renderShadow(scene, new THREE.Vector3(cx, cy, 0), F * 0.8, undefined, 0.05); eng.renderHeight(scene, 0, 0, F * 1.6, 0.75); eng.render(scene, cam, { alpha: true, exposure: 0.94 }); return out(w, h, W, H).toDataURL('image/webp', q);
};
// 花園的客人：turn 轉多少、wave 揮手、shut 瞇眼笑
window.guest = (id, W = 360, H = 440, q = 0.86, o = {}) => {
  const p = new Puppet(id), g = p.g, w = W * SS, h = H * SS; g.rotation.y = o.turn ?? 0.3; p.head.rotation.set(0.02, (o.turn ?? 0.3) * -0.45, o.tilt ?? 0.05); if (o.wave) p.wave(1, 0.6); p.smile(o.shut); g.updateMatrixWorld(true); eng.setSize(w, h, 1); scene.clear(); scene.add(g); const bb = new THREE.Box3().setFromObject(g, true), F = Math.max(bb.max.y / 0.93, ((bb.max.x - bb.min.x) / 0.94) * (H / W)), D = F / 2 / Math.tan((17 / 2) * Math.PI / 180), cx = (bb.max.x + bb.min.x) / 2, pt = 9 * Math.PI / 180;
  cam.aspect = W / H; cam.position.set(cx, F * 0.48 + Math.sin(pt) * D, Math.cos(pt) * D); cam.lookAt(cx, F * 0.48, 0); cam.near = D * 0.2; cam.far = D * 4; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); eng.renderShadow(scene, new THREE.Vector3(cx, F * 0.4, 0), F * 0.8, undefined, 0.05); eng.renderHeight(scene, cx, 0, F * 1.6, 0.75); eng.render(scene, cam, { alpha: true, exposure: 0.98 }); window.GTRI = p.tris; return out(w, h, W, H).toDataURL('image/webp', q);
};
window.GUESTS = Object.keys(CAST);
window.TRI = (id) => [1, 2, 3, 4].map((s) => buildPlant(id, s, "a", 1).index.count / 3).join("/"); window.LIST = SPECIES.map((s) => s.id); window.DECO = Object.keys(DEF); window.CANL = Object.keys(CANS).map((k) => 'can-' + k); window.done = true;
