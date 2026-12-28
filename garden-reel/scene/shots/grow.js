// 三、澆水，種子一拍一拍長大，最後一口氣開滿
import { Butterfly } from '../butterfly.js';
import { Bits, PASTEL, GOLDS, WATER } from '../bits.js';
import { buildOpen } from '../bloom.js';
import { canGeo, CANS } from '../../../garden/src/world/cans.js';
import { THREE, V, LAYER, lerp, smooth, track, clamp, Growing, soilBed, meadow, patch, drift, fly, rng, TAU, mat } from '../kit.js';
import { lush, cam, near, wingWipe, WING } from './common.js';

const Z = 7.2, SC = 0.76, FLOOR = 0.055;
const C = track([[5.74, 0.02, 0.44, 8.36, 0, 0.2, 7.2, 42], [6.6, -0.04, 0.46, 8.34, 0, 0.24, 7.2, 42], [7.63, 0.03, 0.6, 8.36, 0, 0.35, 7.15, 43], [8.34, 0.09, 0.74, 8.42, 0, 0.42, 7.1, 45], [8.7, 0.12, 0.79, 8.44, 0, 0.44, 7.1, 45]], { end: 'free' });
const P = near(C, track([[5.6, 0.0, 0.0, 0.1], [5.9, 0.16, 0.02, 0.2], [6.2, 0.36, 0.2, 0.62], [6.6, 0.62, 0.5, 1.0], [6.8, 0.8, 0.7, 1.2]], { start: 'free', end: 'free' }));
const canP = track([[5.5, -0.62, 0.9, 7.05, 0.0], [5.8, -0.385, 0.63, 7.05, -0.4], [5.96, -0.36, 0.585, 7.05, -0.76], [6.95, -0.24, 0.61, 7.05, -0.82], [7.25, -0.3, 0.78, 7.05, -0.3], [7.65, -0.6, 1.32, 7.05, 0.1]]);
const BEATS = [[6.35, 1], [6.99, 2], [7.31, 3], [7.63, 4]];
const TINT = { peony: ['#f4b8c4', '#fbdbe0'], rose: ['#f3c0c8', '#fbdbe0'], ranunculus: ['#f8cdb9', '#fdeccb'], anemone: ['#fffaf2', '#d6c8ee'], camellia: ['#f2a5b6', '#fbdbe0'], cosmos: ['#f4b8c4', '#fffaf2'], dahlia: ['#f8cdb9', '#f4b8c4'], lisianthus: ['#d6c8ee', '#fffaf2'], daisy: ['#fffaf2', '#fdeccb'], delphinium: ['#c5d3f0', '#d6c8ee'], foxglove: ['#f4b8c4', '#d6c8ee'], lily: ['#fffaf2', '#fbdbe0'], bluepoppy: ['#bcd4ef', '#d6c8ee'] };
export const grow = {
  from: 5.74, dur: 2.6, blur: [[5.73, 5.98, 6]],
  setup(f) {
    const w = f.w, r = rng('grow'); w.env.set({ phase: 'day', weather: 'sunny' }, true); lush(f, 0.4); const soil = soilBed(w.scene, 0, Z, 0.95, 0.66, { h: 0.05, c0: '#a18d84', c1: '#c4b0a2' }), y = soil.userData.y; meadow(f, 0, Z, 1.9, 1.5, { n: 300, m: 40, skip: (x, z) => Math.abs(x) < 1.0 && z > Z - 0.7 && z < Z + 1.3, fs: 0.95 });
    const R = [[0.5, ['daisy', 'ranunculus', 'anemone', 'ranunculus', 'daisy', 'anemone'], 0.95, 0.17], [0.27, ['ranunculus', 'peony', 'rose', 'anemone', 'camellia', 'rose'], 1.02, 0.185], [0.02, ['rose', 'dahlia', 'peony', 'lisianthus', 'peony', 'cosmos'], 1.1, 0.2], [-0.24, ['cosmos', 'bluepoppy', 'camellia', 'cosmos', 'dahlia', 'lisianthus'], 1.18, 0.21], [-0.48, ['delphinium', 'lily', 'foxglove', 'delphinium', 'foxglove', 'lily'], 1.12, 0.2]], L = [];
    R.forEach(([dz, ids, s, gap], j) => ids.forEach((id, i) => { const x = (i - 2.5 + (j % 2 ? 0.3 : -0.2)) * gap + r.s(0.018), z = Z + dz + r.s(0.022); L.push(new Growing(w.scene, id, x, y(x, z) - 0.006, z, s * r.r(0.94, 1.08), { rot: r() * TAU, seed: 'g' + (i % 2), d: Math.max(0, x + 0.45) * 0.1 + (0.5 - dz) * 0.07 + r() * 0.02, q: 1.2, opener: buildOpen })); }));
    patch(w.scene, 0, [['pansy', -0.135, Z + 0.66, 0.95, 1], ['forgetmenot', 0.125, Z + 0.72, 0.95, 0], ['daisy', 0.19, Z + 0.56, 0.7, 1], ['forgetmenot', -0.2, Z + 0.54, 0.9, 2]], { q: 1.0 });
    const can = new THREE.Mesh(canGeo('rose'), mat().fine); can.layers.enable(LAYER.shadow); w.scene.add(can); f.focus([0, 0.2, Z], 1.3, 0.03, 0.9); f.live = true;
    // 水滴：先算好每一滴什麼時候離開壺嘴、往哪裡飛、何時落地
    const drops = new Bits(w.scene, 'drop', 420, { vel: 1 }), hop = new Bits(w.scene, 'drop', 260, { vel: 1 }), M = new THREE.Object3D(), T = CANS.rose.tip, rr = rng('pour');
    for (let q = 5.93; q < 7.06; q += 1 / 330) { const k = canP(q), [x, yy, z, a] = k; M.position.set(x, yy, z); M.rotation.set(0, 0.14, a); M.scale.setScalar(SC); M.updateMatrixWorld(); const tip = V(...T).applyMatrix4(M.matrixWorld), k0 = canP(q - 0.01); M.position.set(k0[0], k0[1], k0[2]); M.rotation.z = k0[3]; M.updateMatrixWorld(); const tv = tip.clone().sub(V(...T).applyMatrix4(M.matrixWorld)).multiplyScalar(100 * 0.9); M.position.set(x, yy, z); M.rotation.z = a; M.updateMatrixWorld(); const e = Math.sqrt(rr()), h = rr() * TAU, p = V(T[0] + 0.004, T[1] + e * 0.036 * Math.sin(h), e * 0.036 * Math.cos(h)).applyMatrix4(M.matrixWorld), v = [tv.x + 0.34 + rr.s(0.13), tv.y - 0.2 + e * 0.1 * Math.sin(h), tv.z + e * 0.3 * Math.cos(h)], g = -2.7, H = p.y - FLOOR, life = (v[1] + Math.sqrt(v[1] * v[1] - 2 * g * H)) / -g; drops.add({ t: q, p: [p.x, p.y, p.z], v, g, life, hold: 0.985, inn: 0.03, s: rr.r(0.011, 0.019), c: rr.pick(WATER) }); if (rr() < 0.4) hop.add({ t: q + life, p: [p.x + v[0] * life, FLOOR + 0.004, p.z + v[2] * life], v: [rr.s(0.22), rr.r(0.35, 0.7), rr.s(0.22)], g: -3.6, life: rr.r(0.18, 0.32), s: rr.r(0.005, 0.0095), inn: 0.02, hold: 0.8, c: rr.pick(WATER) }); }
    // 冒芽時掀起一點土，開花時灑花瓣
    const dirt = new Bits(w.scene, 'dust', 260), pet = new Bits(w.scene, 'petal', 420), gl = new Bits(w.scene, 'glint', 120, { face: 1 });
    for (const g of L) { const p = g.m.position, d = g.o.d; dirt.burst(6.35 + d, [p.x, p.y + 0.012, p.z], 6, { up: 0.75, v: [0.25, 0.6], g: -2.6, k: 1, life: [0.3, 0.5], s: [0.004, 0.009], c: ['#a18d84', '#c4b0a2', '#8f7b72', '#d8c8ba'], sw: 0, spread: 0.03 }, rr); const h = { delphinium: 0.62, foxglove: 0.58, lily: 0.6, cosmos: 0.5, bluepoppy: 0.48 }[g.id] || 0.36; pet.burst(7.66 + d, [p.x, p.y + h * g.s * 0.9, p.z], 9, { up: 0.55, v: [0.25, 0.85], g: -0.22, k: 2.1, life: [1.1, 2.2], s: [0.012, 0.022], c: TINT[g.id] || PASTEL, r: 0.03, w: 4 }, rr); gl.burst(7.68 + d, [p.x, p.y + h * g.s, p.z + 0.03], 2, { up: 0.5, v: [0.1, 0.35], g: -0.05, k: 2, life: [0.4, 0.8], s: [0.012, 0.024], c: GOLDS, r: 0.05, w: 1, hold: 0.3 }, rr); }
    return { L, can, drops, hop, dirt, pet, gl, bf: new Butterfly(w.scene, 0.12), dr: drift(w.scene, { n: 26, box: [0, 0.5, Z, 0.6, 0.5, 0.9], vel: [0.1, -0.1, 0.02], size: [0.007, 0.013] }) };
  },
  at(f, t) {
    const s = f.s, c = C(t); cam(f, c, { f: 1.12, ap: lerp(0.62, 0.42, smooth(7.4, 8.2, t)) }); s.dr.userData.at(t); for (const g of s.L) g.at(t, BEATS);
    const k = canP(t); s.can.position.set(k[0], k[1], k[2]); s.can.rotation.set(0, 0.14, k[3]); s.can.scale.setScalar(SC); s.can.visible = t < 7.65; for (const b of [s.drops, s.hop, s.dirt, s.pet, s.gl]) b.at(t, f.w.cam);
    s.bf.g.visible = t < 6.6; if (s.bf.g.visible) { fly(s.bf, P, t, { hz: 4.4 }); wingWipe(s.bf, f.cam, 1 - smooth(5.95, 6.12, t), WING(t)); } void clamp;
  },
};
