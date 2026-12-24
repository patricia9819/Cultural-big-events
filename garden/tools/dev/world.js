// 開發用：看場景的各個角度（不會放進遊戲）
import * as THREE from 'three';
import { Engine } from '../../src/core/engine.js';
import { U } from '../../src/core/paper.js';
import { World } from '../../src/world/world.js';

const q = new URLSearchParams(location.search), n = (k, d) => (q.get(k) === null ? d : +q.get(k));
const W = n('w', 1600), H = n('h', 900), cv = document.getElementById('c'); cv.style.width = W + 'px'; cv.style.height = H + 'px';
const eng = new Engine(cv, { preserve: true }); eng.setSize(W, H, n('dpr', 1));
const w = new World(eng); w.env.set({ phase: q.get('phase') || 'day', weather: q.get('weather') || 'sunny' }, true); if (q.get('light')) w.setClimate({ light: q.get('light'), mist: q.get('mist') || 'moist', temp: n('temp', 22) }, true); else w.setClimate({ mist: 'dry' }, true);
const lv = q.get('lv') || q.get('focus') || 'garden'; if (q.get('plants')) { if (n('hq', 0)) w.plants.setDetail(() => 1.3); w.demoPlants(q.get('plants')); }
w.cam.aspect = W / H; w.cam.updateProjectionMatrix(); w.t = n('time', 3); w.rig.jump(lv, n('yaw', 0) * Math.PI / 180); w.rig.zoom = w.rig.tz = n('zoom', 0); w.rig.door = n('door', lv === 'house' ? 1 : 0); if (q.get('cell')) { w.rig.look(n('cell', 0), w.plants.height(n('cell', 0))); w.rig.fk = 1; w.shift = n('shift', 0); }
w.show(lv); w.focusFor(lv); w.update(0.001); U.uTime.value = n('time', 3); if (w.fx) for (let i = 0; i < n('sim', 60); i++) w.fx.update(0.05, w);
let cam = w.cam; if (q.get('p')) { cam = new THREE.PerspectiveCamera(n('fov', 42), W / H, 0.05, 90); cam.position.set(...q.get('p').split(',').map(Number)); cam.lookAt(...(q.get('t') || '0,1.3,-6').split(',').map(Number)); cam.updateMatrixWorld(); eng.dof.aperture = 0; }
const t0 = performance.now(); w.render(cam); eng.renderer.getContext().finish(); window.report = 'tris ' + eng.lastInfo.tris + ' calls ' + eng.lastInfo.calls + ' ms ' + (performance.now() - t0).toFixed(0); window.tris = 0; window.done = true;
if (q.get('info')) { const o = []; w.scene.traverse((m) => { if (m.isMesh) { const n = m.geometry.index ? m.geometry.index.count / 3 : 0; o.push([n * (m.count || 1), (m.isInstancedMesh ? 'inst x' + m.count + ' of ' + n : 'mesh') + ' ' + (m.name || '')]); } }); o.sort((a, b) => b[0] - a[0]); window.report += '\n' + o.slice(0, 30).map((x) => x.join(' ')).join('\n'); }
