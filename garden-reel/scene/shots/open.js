// 一、清晨，蝴蝶從花上醒來；整座花園像立體書一樣一圈一圈站起來
import { POP } from '../popup.js';
import { Butterfly } from '../butterfly.js';
import { Bits } from '../bits.js';
import { clamp, lerp, smooth, track, patch, grass, garlands, creamBase, fly, rng, TAU, PI } from '../kit.js';
import { lush, aisle } from './common.js';

// 封面那朵芍藥拉得很近：下面花苞的葉子會穿出花瓣，收掉；花心縫隙裡看得到的萼片染成花瓣的顏色
function tidy(m) {
  const g = (m.geometry = m.geometry.clone()), P = g.attributes.position, C = g.attributes.color, I = g.index, s = m.scale.x, sum = (t, f) => t.reduce((a, k) => a + f(k), 0);
  for (let i = 0; i < I.count; i += 3) {
    const t = [0, 1, 2].map((k) => I.getX(i + k)); if (sum(t, (k) => C.getY(k)) <= sum(t, (k) => C.getX(k)) * 1.02) continue;
    const x = (sum(t, (k) => P.getX(k)) * s) / 3, y = (sum(t, (k) => P.getY(k)) * s) / 3, z = (sum(t, (k) => P.getZ(k)) * s) / 3; if (x < 0.06 || y < 0.385) continue;
    if (z > 0.02) { I.setX(i + 1, t[0]); I.setX(i + 2, t[0]); } else if (y > 0.455) t.forEach((k) => C.setXYZ(k, 0.76, 0.48, 0.53));
  }
}

export const open = {
  dur: 4.47,
  setup(f) {
    const w = f.w; w.env.set({ phase: 'dawn', weather: 'sunny' }, true); w.t = 40; creamBase(w); POP.uPop.value.set(0, 1, 0, 0); POP.uPopK.value.set(0.105, 1.0, 3.4, 4.6); POP.uPopH.value.set(0.06, 0.02, 0.16, 4.98); lush(f); aisle(f, { w: 0.84, z0: 1.5, z1: -4.3, n: 20, flare: 0.42 });
    // 前景花海：中間一朵最大的芍藥給蝴蝶停，四周高高低低圍起來
    const L = [['peony', 0.0, 6.1, 1.35, 0.4], ['rose', -0.2, 6.24, 1.1, 1], ['ranunculus', 0.2, 6.3, 1.12, 2.2], ['anemone', 0.02, 6.4, 0.95, 2], ['cosmos', -0.3, 6.02, 1.12, 1], ['lisianthus', 0.27, 6.04, 1.15, 1], ['bluepoppy', -0.13, 5.86, 1.18, 1], ['delphinium', 0.16, 5.78, 1.02, 0], ['foxglove', -0.38, 5.74, 1.0, 0], ['camellia', 0.42, 5.86, 1.15, 0.6], ['lavender', -0.14, 6.42, 1.05, 0], ['daisy', 0.2, 6.5, 1.0, 0.5], ['hydrangea', -0.52, 6.1, 1.15, 0], ['dahlia', 0.52, 6.16, 1.1, 1.2], ['peony', -0.66, 5.84, 1.2, 2], ['lily', 0.66, 5.76, 1.0, 0.8], ['gypsophila', 0.0, 5.72, 1.15, 0], ['hydrangea', 0.8, 6.02, 1.1, 1], ['delphinium', -0.82, 5.82, 1.05, 1], ['rose', 0.34, 6.42, 0.95, 0], ['ranunculus', -0.34, 6.44, 0.95, 0],
      ['cosmos', -0.27, 5.6, 1.75, 0.5], ['bluepoppy', 0.33, 5.5, 1.75, 0.2], ['delphinium', -0.47, 5.34, 1.9, 1], ['lily', 0.47, 5.28, 1.8, 1], ['peony', -0.2, 5.34, 1.6, 0.5], ['gypsophila', 0.17, 5.36, 1.8, 1.4], ['daisy', -0.07, 5.42, 1.6, 0], ['cosmos', 0.33, 5.2, 1.8, 0.4], ['rose', -0.36, 5.2, 1.7, 1.2], ['lavender', 0.05, 5.3, 1.6, 0]];
    const fg = patch(w.scene, 0, L, { q: 1.6 }), r = rng('open'), pts = []; for (let i = 0; i < 260; i++) pts.push([r.s(1.7), r.r(5.12, 6.7), r.r(0.8, 1.5)]); grass(w.scene, pts, 0, {});
    const gl = garlands(w.scene, [[-0.115, 1.25, 6.3, 0.4, 1], [-0.16, 1.3, 6.12, 0.36, 1], [0.13, 1.3, 6.26, 0.46, 1], [0.2, 1.36, 6.02, 0.42, 1], [0.075, 1.28, 6.14, 0.24, 1], [-0.045, 1.3, 6.0, 0.22, 1], [-0.3, 1.45, 5.75, 0.44, 1.1], [0.33, 1.45, 5.7, 0.4, 1.1]]);
    // 晨光裡慢慢飄的小光點，鏡頭往前飛之前就淡掉
    const mo = new Bits(w.scene, 'dust', 130); for (let i = 0; i < 120; i++) mo.add({ t: -3 - r(), p: [r.s(0.4), r.r(0.46, 1.16), r.r(5.1, 6.5)], v: [r.s(0.016), r.r(0.006, 0.026), r.s(0.016)], life: r.r(4.3, 4.9), hold: 0.84, s: r.r(0.0024, 0.0068), c: r.pick(['#fff6dc', '#ffe6b8', '#ffdfe6', '#efe2ff']), tw: r.r(1.6, 4), ph: r() * TAU, sw: 0.014, sf: r.r(0.6, 1.4) });
    tidy(fg.children[0]); const bf = new Butterfly(w.scene, 0.12); f.focus([0, 0.5, 5.9], 1.5, 0.04); return { bf, fg, gl, mo };
  },
  cam: track([[0, 0.0, 0.85, 6.96, 0, 0.7, 6.08, 40], [0.5, 0.0, 0.86, 6.93, 0, 0.72, 6.08, 40], [1.9, 0.0, 1.32, 5.7, 0, 1.25, -4, 50], [4.47, 0, 1.5, 3.0, 0, 1.55, -6, 54]], { end: 'free' }),
  path: track([[0.5, 0.0, 0.655, 6.14], [0.85, -0.05, 0.88, 6.02], [1.25, 0.1, 1.15, 5.3], [1.8, 0.22, 1.36, 4.3], [2.5, -0.22, 1.5, 3.3], [3.2, -0.08, 1.5, 2.5], [3.9, 0.28, 1.62, 1.8], [4.47, 0.95, 1.8, 1.4]], { end: 'free' }),
  at(f, t) {
    const w = f.w, c = this.cam(t), s = f.s; f.cam.p = c.slice(0, 3); f.cam.at = c.slice(3, 6); f.cam.fov = c[6]; const k = smooth(1.15, 2.0, t), bz = this.path(t); f.cam.f = lerp(Math.max(0.8, Math.hypot(bz[0] - c[0], bz[1] - c[1], bz[2] - c[2])), 3.6, k); f.cam.ap = lerp(0.8, 0.07, k); POP.uPop.value.x = t - 0.42; s.gl.userData.swing(t); s.mo.at(t, w.cam); if (t > 1.2 && !s.day) { s.day = 1; w.env.dur = 2.6; w.env.set({ phase: 'day' }); }
    const P = this.path; fly(s.bf, P, t, { head: (q) => { const a = P(q - 0.05), b = P(q + 0.05); let h = Math.atan2(b[0] - a[0], b[2] - a[2]); if (h < 0.5 - PI) h += TAU; return lerp(0.5, h, smooth(0.62, 1.05, q)); }, rest: (q) => 1 - smooth(0.48, 0.66, q), restFl: (q) => 0.42 + 0.2 * Math.sin(q * 5.2 + 0.6), pitch: (q) => lerp(0.95, 0.12, smooth(0.55, 0.95, q)) });
    if (t > 0.42) { if (t > 0.9 && !s.wide) { s.wide = 1; f.focus([0, 0.6, -2.5], 17, 0.05); } f.live = true; }
  },
};
