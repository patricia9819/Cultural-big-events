// 四、特寫：一朵晨霧玫瑰從花苞開到盛放，花瓣一層一層攤開，蝴蝶停上去
import { Butterfly } from '../butterfly.js';
import { Bits, PASTEL, GOLDS } from '../bits.js';
import { heroGeo } from '../hero.js';
import { THREE, V, LAYER, clamp, lerp, smooth, inOutSine, span, track, patch, meadow, drift, fly, rng, mat, outBack } from '../kit.js';
import { lush, cam } from './common.js';

const H = [0, 0.66, 7.2]; // 主角花的位置
// [種類, 位置, 半徑, 朝鏡頭傾多少, 轉多少, 何時開始開, 開多久]
const SIDE = [['galaxy', -0.215, 0.5, 7.02, 0.088, 0.85, -0.35, 9.25, 1.1], ['peony', 0.225, 0.47, 7.06, 0.088, 0.8, 0.4, 9.45, 1.0], ['lotus', 0.1, 0.36, 7.3, 0.07, 0.7, 0.2, 9.75, 1.0], ['galaxy', -0.12, 0.35, 7.33, 0.062, 0.75, -0.2, 9.95, 1.0], ['peony', -0.36, 0.72, 6.75, 0.085, 0.8, -0.3, 9.6, 1.1], ['mist', 0.36, 0.74, 6.72, 0.085, 0.8, 0.35, 9.85, 1.1]];
export const bloom = {
  from: 8.34, dur: 2.5,
  setup(f) {
    const w = f.w; w.env.set({ phase: 'day', weather: 'sunny' }, true); lush(f, 0.45); meadow(f, 0, 7.1, 1.5, 1.2, { n: 340, m: 30, fs: 1.0, skip: (x, z) => z > 7.45 && Math.abs(x) < 0.6 });
    patch(w.scene, 0, [['cosmos', -0.42, 6.9, 1.15, 1], ['delphinium', -0.56, 6.7, 1.2, 0], ['foxglove', 0.55, 6.74, 1.2, 0], ['lisianthus', 0.42, 6.95, 1.15, 1], ['bluepoppy', 0.02, 6.7, 1.2, 1], ['gypsophila', -0.02, 7.0, 1.1, 0], ['cosmos', 0.18, 6.62, 1.3, 2], ['delphinium', -0.16, 6.55, 1.25, 1]], { q: 1.0 });
    const L = [['mist', ...H, 0.128, 0.98, 0, 8.3, 1.42], ...SIDE].map(([k, x, y, z, R, tilt, yaw, t0, d], i) => { const m = new THREE.Mesh(undefined, mat().fine); m.position.set(x, y, z); m.rotation.set(tilt, yaw, 0, 'YXZ'); m.layers.enable(LAYER.shadow); m.layers.enable(LAYER.height); w.scene.add(m); return { k, m, R, t0, d, u: -1, q: i ? 1.25 : 1.7, seed: 's' + i, tilt }; });
    f.sun = [-0.3, 0.75, 0.65]; f.expoK = 0.87; f.focus([0, 0.5, 7.15], 0.75, 0.025, 0.8); f.live = true; const r = rng('bl'), pet = new Bits(w.scene, 'petal', 160), gl = new Bits(w.scene, 'glint', 160, { face: 1 }), du = new Bits(w.scene, 'dust', 260);
    const c = [H[0], H[1] + 0.05, H[2] + 0.07]; gl.burst(9.45, c, 26, { up: 0.35, v: [0.12, 0.5], g: -0.02, k: 1.6, life: [0.7, 1.5], s: [0.008, 0.02], c: GOLDS, r: 0.04, w: 0.8, spread: 0.35, hold: 0.35 }, r); du.burst(9.4, c, 110, { up: 0.4, v: [0.08, 0.5], g: 0.03, k: 1.4, life: [0.9, 1.9], s: [0.0016, 0.0036], c: GOLDS, r: 0.03, spread: 0.45, hold: 0.4 }, r); pet.burst(9.5, c, 16, { up: 0.5, v: [0.2, 0.55], g: -0.12, k: 1.6, life: [1.2, 2], s: [0.014, 0.024], c: PASTEL, r: 0.09, spread: 0.3 }, r);
    return { L, pet, gl, du, bf: new Butterfly(w.scene, 0.115), dr: drift(w.scene, { n: 34, box: [0, 0.75, 7.0, 0.7, 0.5, 0.8], vel: [0.09, -0.07, 0.02], size: [0.008, 0.015] }) };
  },
  cam: (t) => { const k = span(t, 8.2, 11.1), a = lerp(-0.42, 0.3, inOutSine(k * 0.86 + 0.07)), R = lerp(0.92, 0.74, inOutSine(k)); return [H[0] + Math.sin(a) * R, H[1] + lerp(0.13, 0.17, k), H[2] + 0.04 + Math.cos(a) * R, H[0], H[1] + lerp(0.0, 0.035, k), H[2] + 0.04, 39]; },
  path: track([[9.3, 0.62, 1.16, 7.7], [9.75, 0.36, 0.99, 7.52], [10.15, 0.12, 0.88, 7.36], [10.5, 0.062, 0.772, 7.225], [11.2, 0.062, 0.772, 7.225]]),
  at(f, t) {
    const s = f.s, c = this.cam(t); cam(f, c, { f: 0.72 * (c[2] - H[2] + 0.3 * Math.abs(c[0])) / 0.72 + 0.0, ap: 0.62 }); f.cam.f = Math.hypot(c[0] - H[0], c[1] - H[1], c[2] - H[2]) - 0.05; s.dr.userData.at(t); for (const b of [s.pet, s.gl, s.du]) b.at(t, f.w.cam);
    for (const q of s.L) { const x = clamp((t - q.t0) / q.d), v = Math.pow(x, 0.92); if (Math.abs(v - q.u) > 1e-4) { q.u = v; if (q.m.geometry) q.m.geometry.dispose(); q.m.geometry = heroGeo(q.k, v, { R: q.R, q: q.q, seed: q.seed }); } q.m.scale.setScalar(lerp(0.92, 1, outBack(x, 1.2))); q.m.rotation.z = 0.02 * Math.sin(t * 1.7 + q.t0 * 3); }
    fly(s.bf, this.path, t, { head: (q) => lerp(-2.7, -2.35, smooth(9.8, 10.5, q)), rest: (q) => smooth(10.3, 10.52, q), restFl: (q) => 0.62 + 0.3 * Math.sin(q * 4.6), pitch: (q) => lerp(0, -0.5, smooth(10.1, 10.5, q)) }); s.bf.g.visible = t > 9.1; void V;
  },
};
