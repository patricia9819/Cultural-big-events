// 開發用：造景小物預覽，一次畫多件（不會放進遊戲）
// 參數：ids=teatable:30:12:1.2,pond（名稱:轉角:俯角:放大）、w/h 每格大小、cols、night=1、t 動畫時間
import * as THREE from 'three';
import { Engine, LAYER } from '../../src/core/engine.js';
import { paperMaterial, U } from '../../src/core/paper.js';
import { Batch } from '../../src/core/batch.js';
import { rng, C, mix } from '../../src/core/util.js';
import { DecorSet, DEF } from '../../src/world/decor.js';
import { Scatter } from '../../src/world/craft.js';
import { Env } from '../../src/world/env.js';
import { CANS } from '../../src/world/cans.js';
// 澆水壺也能預覽：can-rose、can-swan…
for (const k in CANS) DEF['can-' + k] = { build: (b, sc, r) => b.at(new THREE.Matrix4().makeScale(3.4, 3.4, 3.4), () => CANS[k].build(b, r)) };

const q = new URLSearchParams(location.search), ids = (q.get('ids') || Object.keys(DEF).join(',')).split(','), W = +(q.get('w') || 700), H = +(q.get('h') || 700), cols = +(q.get('cols') || Math.min(3, ids.length)), night = !!q.get('night'), SS = +(q.get('ss') || 1.5);
const gl = document.createElement('canvas'), cv = document.getElementById('c'); cv.width = W * cols; cv.height = H * Math.ceil(ids.length / cols); cv.style.width = cv.width + 'px'; const X = cv.getContext('2d'); X.imageSmoothingQuality = 'high'; X.font = '16px sans-serif';
const eng = new Engine(gl, { preserve: true, quality: { shadow: 3072 } }); eng.setSize(Math.round(W * SS), Math.round(H * SS), 1);
// 光線直接用遊戲裡的時段設定
const env = new Env(eng); env.set({ phase: q.get('phase') || (night ? 'night' : 'day'), weather: q.get('wx') || 'sunny' }, true); U.uFog.value.set(0, 1, 0, 0); U.uWind.value.set(0, 0, 1); const lampK = env.cur.lamp;
const lawn = new Batch(4000), sc = new Scatter(), r = rng('lawn'); lawn.set({ pat: 0 }, () => lawn.surf(40, 40, (u, v) => { const x = (v - 0.5) * 30, z = (0.5 - u) * 30; return [x, 0, z, mix('#b9c89f', '#cbd7b1', 0.5 + 0.5 * Math.sin(x * 1.3) * Math.cos(z * 1.1)), 0, u]; })); for (let i = 0; i < 420; i++) { const x = r.s(4), z = r.s(3); if (Math.hypot(x, z) > 0.75) sc.put('grass', new THREE.Matrix4().makeRotationY(r() * 6).setPosition(x, 0, z).multiply(new THREE.Matrix4().makeScale(0.12, 0.12, 0.12)), r.pick(['#a9bd8d', '#bccd9f', '#9bb189'])); }
const scene = new THREE.Scene(), ground = new THREE.Mesh(lawn.geometry(), paperMaterial({ grain: [0.55, 2.4] })); scene.add(ground, ...sc.build(0.02, { noHeight: true })); const holder = new THREE.Group(); scene.add(holder);
const cam = new THREE.PerspectiveCamera(17, W / H, 0.1, 90), rep = []; let tot = 0;
ids.forEach((s, n) => {
  const [id, yaw = 0, pitch = 13, zoom = 1, ty] = s.split(':').map((v, i) => (i ? +v : v)), world = { scene: new THREE.Scene(), dirty() {}, env: { cur: { nite: night ? 1 : 0, lamp: night ? 1 : 0, wind: 0.4 } } }, t0 = performance.now(), d = new DecorSet(world); if (!DEF[id]) { console.log('沒有 ' + id); return; } d.slots[0].s = { ...d.slots[0].s, x: 0, z: 0, rot: 0 }; d.set(0, id, false); const T = +(q.get('t') || 0.6); for (let k = 0; k < 20; k++) d.update(T / 20, 0.4); if (q.get('poke')) { d.poke(0); for (let k = 0; k < 24; k++) d.update(+q.get('poke') / 24, 0.4); } const g = d.slots[0].g; g.position.set(0, 0, 0); g.rotation.y = 0; holder.clear(); holder.add(g); holder.rotation.y = -yaw * Math.PI / 180; scene.updateMatrixWorld(true); const ms = performance.now() - t0; let tris = 0; const bb = new THREE.Box3(); g.traverse((m) => { if (!m.isMesh) return; tris += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); if (!m.isInstancedMesh && m.geometry.attributes.color) { m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().makeRotationY(yaw * Math.PI / 180).multiply(m.matrixWorld))); let bad = 0; const P = m.geometry.attributes.position.array; for (let i = 0; i < P.length; i++) if (!isFinite(P[i])) bad++; if (bad) console.log(id + ' 有 NaN：' + bad); } }); tot += tris; rep.push(`${id}: ${Math.round(tris / 100) / 10}k 面 ${ms.toFixed(0)}ms 寬${(bb.max.x - bb.min.x).toFixed(2)} 高${bb.max.y.toFixed(2)} 深${(bb.max.z - bb.min.z).toFixed(2)}`);
  let k = 0; const L = world.extraLights || []; for (const l of L) if (k < 6 && lampK > 0.02) { U.uLP.value[k].set(...l.p, l.r); U.uLC.value[k].set(...l.c.map((c) => c * l.k * lampK)); k++; } U.uLN.value = k;
  const p = pitch * Math.PI / 180, F = Math.max(bb.max.y / 0.8, (bb.max.x - bb.min.x + 0.12) / 0.88 / (W / H)) / zoom, D = F / 2 / Math.tan(8.5 * Math.PI / 180), y = ty ?? bb.max.y * 0.46; cam.position.set(0, y + Math.sin(p) * D, Math.cos(p) * D); cam.lookAt(0, y, 0); cam.near = D * 0.2; cam.far = D * 6; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  eng.renderShadow(scene, new THREE.Vector3(0, bb.max.y * 0.4, 0), Math.max(F, 1.6) * 0.9, undefined, 0.05); eng.renderHeight(scene, 0, 0, F * 2, 0.75); eng.render(scene, cam, { exposure: env.cur.expo }); X.drawImage(gl, 0, 0, gl.width, gl.height, (n % cols) * W, Math.floor(n / cols) * H, W, H); X.fillStyle = night ? '#fff' : '#665'; X.fillText(id, (n % cols) * W + 10, Math.floor(n / cols) * H + 20);
});
window.report = rep.join('\n'); window.tris = Math.round(tot); window.done = true;
