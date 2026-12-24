// 開發用：花卉對照表（不會放進遊戲）
import * as THREE from 'three';
import { Engine, LAYER } from '../../src/core/engine.js';
import { paperMaterial, U } from '../../src/core/paper.js';
import { Batch } from '../../src/core/batch.js';
import { rng, C, mix } from '../../src/core/util.js';
import { SPECIES, buildPlant } from '../../src/flora/index.js';

const q = new URLSearchParams(location.search);
const ids = (q.get('ids') || SPECIES.map((s) => s.id).join(',')).split(',');
const stages = (q.get('st') || '0,1,2,3,4').split(',').map(Number);
const W = +(q.get('w') || 1600), Hh = +(q.get('h') || 900), cols = +(q.get('cols') || stages.length), sp = +(q.get('sp') || 0.62), pitch = +(q.get('pitch') || 16), zoom = +(q.get('zoom') || 1);
const cv = document.getElementById('c'); cv.style.width = W + 'px'; cv.style.height = Hh + 'px';
const eng = new Engine(cv, { preserve: true, quality: { shadow: 4096 } }); eng.setSize(W, Hh, 1);
const scene = new THREE.Scene(), mat = paperMaterial({ grain: [3, 11] }), matG = paperMaterial({ grain: [1.2, 5] });
const items = []; for (const id of ids) for (const s of stages) items.push([id, s]);
const rows = Math.ceil(items.length / cols), rowD = +(q.get('row') || 0.9);
const g = new Batch(); const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.layers.enable(LAYER.shadow); o.layers.enable(LAYER.height); scene.add(o); return o; };
g.at(new THREE.Matrix4().makeTranslation(0, -0.045, 0), () => g.box(60, 0.02, 60, '#e9dfd0'));
let tris = 0; const report = [];
items.forEach(([id, s], i) => { const x = ((i % cols) - (cols - 1) / 2) * sp, z = -(rows - 1 - Math.floor(i / cols)) * -rowD - rowD * (rows - 1) / 2; const r = rng(i + 5);
  g.at(new THREE.Matrix4().makeTranslation(x, -0.035, z), () => { g.lathe([[0.17, 0], [0.165, 0.018], [0.13, 0.032], [0.06, 0.036], [0.0001, 0.037]], 22, (t) => mix('#8a7062', '#7b6256', t), { hard: false }); });
  const t0 = performance.now(), geo = buildPlant(id, s, q.get('seed') || 'a', +(q.get('q') || 1), { hands: true }); const n = geo.index.count / 3; tris += n; report.push(id + s + ':' + n + '/' + (performance.now() - t0).toFixed(0) + 'ms'); add(geo, mat, x, 0, z); });
add(g.geometry(), matG, 0, 0, 0);
U.uSunDir.value.set(0.55, 0.75, 0.5).normalize(); U.uSunCol.value.set(0.64, 0.58, 0.5); U.uSky.value.set(0.4, 0.43, 0.5); U.uGnd.value.set(0.3, 0.26, 0.26); U.uFogCol.value.set(0.9, 0.88, 0.85); U.uFog.value.set(0.0, 1, 0, 0);
if (q.get('night')) { U.uSunCol.value.set(0.1, 0.12, 0.2); U.uSky.value.set(0.1, 0.11, 0.18); U.uGnd.value.set(0.06, 0.055, 0.08); U.uGlow.value = 1.2; }
const cam = new THREE.PerspectiveCamera(24, W / Hh, 0.1, 60); const halfW = (cols * sp) / 2 + 0.05, extH = rows > 1 ? rows * rowD * Math.sin(pitch * Math.PI / 180) + 0.7 : 0.72; const dW = halfW / Math.tan(12 * Math.PI / 180) / (W / Hh), dH = (extH / 2) / Math.tan(12 * Math.PI / 180); const D = Math.max(dW, dH) / zoom + rows * rowD * 0.3;
const ty = +(q.get('ty') || 0.22); const pr = pitch * Math.PI / 180; cam.position.set(0, ty + Math.sin(pr) * D, Math.cos(pr) * D); cam.lookAt(0, ty, 0);
const span = Math.max(cols * sp, rows * rowD) / 2 + 0.5; eng.renderShadow(scene, new THREE.Vector3(0, 0, 0), span, undefined, 0.09); eng.renderHeight(scene, 0, 0, span * 2, 0.9);
eng.grade.vig = 0.1; eng.grade.bloom = q.get('night') ? 0.8 : 0.25;
eng.render(scene, cam); window.done = true; window.report = report.join(' '); window.tris = tris;
