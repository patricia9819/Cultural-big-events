// 五、幻想花圃：兩層花台上，四朵幻想花一拍一朵打開
import { Butterfly } from '../butterfly.js';
import { Bits, GOLDS } from '../bits.js';
import { Moving } from '../parts.js';
import { U, D2R, clamp, lerp, smooth, outBack, track, plant, drift, fly, rng, TAU } from '../kit.js';
import { lush, cam } from './common.js';

const A0 = -30, pol = (R, a) => [Math.sin(a * D2R) * R, -Math.cos(a * D2R) * R]; // 角度從正北算起
// [種類, 角度, 半徑, 花台高, 大小, 開始, 開多久]
const K = [['peacock', -36.6, 5.46, 0.215, 1.0, 10.8, 0.72], ['lacefan', -34.2, 6.3, 0.435, 1.36, 11.38, 0.72], ['ferriswheel', -25.6, 5.46, 0.215, 1.04, 12.02, 0.66], ['pegasus', -23.2, 6.3, 0.435, 1.36, 12.66, 0.6]];
const PAN = track([[10.6, -36.5], [11.72, -35.2], [12.22, -25.4], [13.2, -23.6], [13.45, -21.6], [13.6, -19.6]], { start: 'free', end: 'free' });
const FOC = track([[10.8, 1.62], [11.4, 1.66], [11.75, 1.86], [12.2, 1.72], [12.7, 1.86], [13.5, 1.95]]); // 對焦在前排、後排之間慢慢移動
const camOf = (t) => { const a = PAN(t)[0], [x, z] = pol(3.92, a), [u, v] = pol(5.9, a + 0.2); return [x, 0.9, z, u, lerp(0.66, 0.7, smooth(10.8, 13.4, t)), v, 41]; };
export const magic = {
  from: 10.84, dur: 2.57, blur: [[11.7, 12.27, 4], [13.15, 13.42, 5]],
  setup(f) {
    const w = f.w, r = rng('magic'); w.env.set({ phase: 'day', weather: 'sunny' }, true); lush(f, 0.5, (a, row) => a > A0 - 13 && a < A0 + 13 && (row === 0 || K.some(([, q]) => Math.abs(q - a) < 2.6))); const L = K.map(([id, a, R, y, s, t0, d]) => { const m = new Moving(id, { q: 1.5 }), [x, z] = pol(R, a); m.mesh.position.set(x, y - 0.01, z); m.mesh.rotation.y = -a * D2R; w.scene.add(m.mesh); return { m, t0, d, s }; });
    // 花台上其他的小花：矮的在前面，不擋主角
    const low = ['ranunculus', 'anemone', 'daisy', 'pansy', 'muscari', 'primrose', 'forgetmenot', 'cyclamen'].filter((id) => { try { return !!plant(id, 0, 0, 0, 1, { q: 0.4 }); } catch { return false; } }); let n = 0; for (let a = A0 - 14; a <= A0 + 14; a += 1.15) for (const [R, y, k] of [[5.25, 0.2, 0.62], [5.76, 0.2, 0.86], [6.06, 0.42, 0.72]]) { const q = a + r.s(0.4); if (K.some(([, b, RR]) => Math.abs(b - q) < (Math.abs(RR - R) < 0.32 ? 2.1 : 0))) continue; const [x, z] = pol(R + r.s(0.05), q); w.scene.add(plant(low[n++ % low.length], x, y, z, k * r.r(0.85, 1.15), { rot: r() * TAU, q: 0.8, seed: 'm' + (n % 3) })); }
    // 樹籬後面一整排開花的樹
    { const back = ['cherry', 'magnolia', 'wisteria', 'cherry', 'hydrangea', 'magnolia', 'lupin']; for (let i = 0; i < 15; i++) { const a = -30.5 + i * 1.35 + r.s(0.4), [x, z] = pol(9.5 + (i % 3) * 0.45, a); w.scene.add(plant(back[i % back.length], x, 0.5, z, r.r(2.35, 2.95), { rot: r() * TAU, q: 0.45, seed: 'bk' + (i % 3) })); } }
    const [cx, cz] = pol(5.8, A0); f.focus([cx, 0.6, cz], 2.1, 0.03, 0.85); f.live = true; const gl = new Bits(w.scene, 'glint', 200, { face: 1 }), du = new Bits(w.scene, 'dust', 260); for (const [i, [, a, R, y, s, t0, d]] of K.entries()) { const [x, z] = pol(R - 0.06, a), c = [x, y + 0.36 * s, z]; gl.burst(t0 + d * 0.55, c, 14, { up: 0.25, v: [0.3, 0.95], g: -0.05, k: 2.6, life: [0.45, 1], s: [0.012, 0.03], c: GOLDS, r: 0.12, w: 1, spread: 0.18, hold: 0.35 }, r); du.burst(t0 + d * 0.5, c, 34, { up: 0.25, v: [0.3, 1.1], g: -0.06, k: 2.4, life: [0.5, 1.2], s: [0.003, 0.006], c: GOLDS, r: 0.12, spread: 0.2, hold: 0.4 }, r); void i; }
    return { L, gl, du, bf: new Butterfly(w.scene, 0.12), dr: drift(w.scene, { n: 60, box: [cx * 0.88, 0.95, cz * 0.88, 1.6, 0.7, 1.4], vel: [0.12, -0.08, 0.05], size: [0.009, 0.018] }) };
  },
  at(f, t) {
    const s = f.s, c = camOf(t), v = (PAN(t + 0.03)[0] - PAN(t - 0.03)[0]) / 0.06; cam(f, c, { f: FOC(t)[0], ap: 0.48, roll: -v * 0.0009 }); s.dr.userData.at(t); s.gl.at(t, f.w.cam); s.du.at(t, f.w.cam);
    for (const q of s.L) { const u = clamp((t - q.t0) / q.d), g = outBack(clamp((t - q.t0 + 0.3) / 0.5), 1.5); q.m.mesh.scale.set(q.s * lerp(0.55, 1, g), q.s * lerp(0.35, 1, g), q.s * lerp(0.55, 1, g)); q.m.set(u, Math.max(0, t - q.t0)); }
    const P = (q) => { const a = PAN(q)[0] + 1.2 + 2.0 * Math.sin(q * 2.3 + 0.6), [x, z] = pol(5.62 + 0.14 * Math.sin(q * 3.1), a); return [x, 1.2 + 0.07 * Math.sin(q * 3.7 + 1), z]; }; fly(s.bf, P, t, {});
  },
  after() { U.uFog.value.x = 0.017; }, // 遠一點的地方蒙上一層淡淡的霧，主角才會跳出來
};
