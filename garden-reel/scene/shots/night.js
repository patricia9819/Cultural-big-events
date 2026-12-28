// 七、傍晚的小客人 → 鏡頭往後退，整座花園入夜、亮燈 → 星星連成飛馬 → 標題一個字一個字垂下來，蝴蝶停上去
import { Butterfly } from '../butterfly.js';
import { Title } from '../title.js';
import { AZ, STARS } from '../../../garden/src/game/stars.js';
import { EYE } from '../../../garden/src/world/sky.js';
import { U, D2R, lerp, smooth, track, patch, grass, fly, rng, lanterns } from '../kit.js';
import { Bits } from '../bits.js';
import { lush, cam, aisle } from './common.js';

const GUESTS = [['rabbit', -0.42, -1.5, 'rose'], ['hedgehog', 0.02, -1.05, null], ['fox', 0.46, -1.55, 'tulip'], ['bear', -0.1, -2.15, 'sunflower'], ['fawn', -0.86, -2.2, 'cosmos'], ['owl', 0.86, -2.2, 'lavender']];
// 最後兩個數字：對焦距離、景深強弱
const CAM = track([[18.6, 0.2, 0.79, 1.3, 0.0, 0.55, -1.6, 44.5, 3.05, 0.42], [20.9, -0.03, 0.77, 1.12, 0.0, 0.57, -1.6, 44, 2.8, 0.42], [21.6, -0.03, 0.82, 1.4, 0.0, 0.66, -1.6, 45, 3.0, 0.36], [23.0, 0, 1.38, 4.9, 0, 2.05, -5.4, 57, 7.5, 0.08], [24.3, 0, 1.13, 7.0, 0, 3.98, -5.4, 62, 9, 0.02], [29.8, 0, 1.13, 6.86, 0, 3.96, -5.4, 61.4, 9, 0.02]], { still: [24.3] });
const LAND = [25.1, 25.26, 25.42, 25.58, 25.96];
export const night = {
  late: 86 / 60, from: 19.83, dur: 8.64, pre: 1.2, head: 0.1, // 下面的時間都是這一幕自己的時鐘，比全片晚 86 格
  setup(f) {
    const w = f.w; w.env.set({ phase: 'dusk', weather: 'sunny' }, true); lush(f, 0.8); aisle(f, { w: 1.3, z0: 3.6, z1: -4.2, n: 26, flare: 0.12, q: 0.7 }); w.setClimate({ light: 'amber', mist: 'dry' }, true); for (const [id, x, z, gift] of GUESTS) w.guests.come(id, x, z, Math.atan2(0.1 - x, 1.2 - z), { anim: false, hi: true, gift });
    patch(w.scene, 0, [['peony', -0.5, -0.3, 1.1, 0], ['rose', 0.52, -0.25, 1.1, 1], ['lavender', -0.34, -0.45, 1.0, 1], ['ranunculus', 0.36, -0.5, 1.0, 1], ['hydrangea', -0.7, -0.6, 1.1, 1], ['cosmos', 0.72, -0.6, 1.1, 1]], { q: 1 });
    // 片尾的前景：和片頭同一片花海
    const r = rng('nightfg'), L = [['peony', -0.34, 6.02, 1.3, 0.4], ['rose', -0.12, 6.1, 1.15, 1], ['peony', 0.36, 6.0, 1.3, 2.0], ['hydrangea', 0.12, 5.9, 1.2, 0], ['lisianthus', 0.58, 5.86, 1.2, 1], ['delphinium', -0.62, 5.72, 1.15, 0], ['foxglove', 0.8, 5.66, 1.15, 0], ['cosmos', -0.8, 5.95, 1.2, 1], ['lavender', 0.24, 6.22, 1.05, 0], ['ranunculus', -0.26, 6.3, 1.0, 0], ['camellia', -0.05, 5.7, 1.2, 0.6], ['delphinium', 0.44, 5.5, 1.1, 1], ['foxglove', -0.4, 5.45, 1.1, 1], ['hydrangea', -1.05, 5.8, 1.2, 1], ['dahlia', 1.05, 5.85, 1.2, 0], ['gypsophila', 0.0, 5.45, 1.15, 0]]; patch(w.scene, 0.3, L, { q: 1.2 }); const pts = []; for (let i = 0; i < 220; i++) pts.push([r.s(1.8), r.r(5.15, 6.3), r.r(0.8, 1.4)]); grass(w.scene, pts, 0.3, {});
    Object.assign(AZ, { bear: 100, bootes: -100, pegasus: 0 }); EYE.set(0, 7.9, 1.6); w.rig.level = 'sky'; w.rig.yaw = 0; const T = new Title(w.scene, ['紙雕', '小花園'], 1.38, [0, 4.4, -2], { lead: 1.1 }); f.focus([0, 0.6, -2.0], 17, 0.045); f.live = false;
    // 兩排紙燈籠，入夜時從近到遠一盞一盞亮；螢火蟲自己排，不會飛到鏡頭前面
    const LP = [[-0.66, 4.55, 1, 1], [0.66, 4.55, 1, -1], [-1.02, 3.1, 1, 1], [1.02, 3.1, 1, -1], [-1.36, 1.5, 1, 1], [1.36, 1.5, 1, -1], [-1.62, -0.3, 1, 1], [1.62, -0.3, 1, -1], [-1.72, -2.2, 1, 1], [1.72, -2.2, 1, -1], [-1.5, -4.2, 1, 1], [1.5, -4.2, 1, -1]], on = LP.map((_, i) => 23.3 - Math.floor(i / 2) * 0.26 + (i % 2) * 0.08), la = lanterns(w.scene, LP);
    const ff = new Bits(w.scene, 'dust', 90); for (let i = 0; i < 80; i++) { const z = r.r(-4, 4.4), x = r.s(0.6 + (7 - z) * 0.3), t0 = r.r(22.4, 28); ff.add({ t: t0, p: [x, r.r(0.35, 2.1), z], v: [r.s(0.12), r.r(0.0, 0.12), r.s(0.1)], life: r.r(2.2, 4.4), inn: 0.7, hold: 0.45, s: r.r(0.018, 0.034), tw: r.r(2, 4), ph: r() * 6, sw: 0.18, sf: r.r(0.7, 1.4), c: ['#fff0b8', '#ffe39a', '#fff7dc'][i % 3] }); }
    const gs = new Bits(w.scene, 'glint', 80, { face: 1 }), st = new Bits(w.scene, 'star', 60), du = new Bits(w.scene, 'dust', 160); for (let i = 0; i < 72; i++) { const x = r.s(2.6), y = 4.4 + r.s(1.6), a = Math.atan2(y - 4.4, x), v = r.r(0.25, 1.1); (i % 2 ? gs : st).add({ t: 25.93 + r.r(0, 0.12), p: [x * 0.8, 4.4 + (y - 4.4) * 0.8, -2.25], v: [Math.cos(a) * v, Math.sin(a) * v * 0.8 + 0.12, r.r(0.05, 0.5)], g: -0.1, k: 1.5, life: r.r(1.3, 3.0), hold: 0.35, s: i % 2 ? r.r(0.1, 0.26) : r.r(0.05, 0.1), w: i % 2 ? 0.6 : 2, c: ['#fff1c4', '#ffe0a0', '#fffaf0', '#ffd7de'][i % 4] }); }
    for (let i = 0; i < 140; i++) { const a = r() * 6.283, v = r.r(0.2, 1.5); du.add({ t: 25.92 + r.r(0, 0.1), p: [r.s(1.9), 4.4 + r.s(1.2), -2.2], v: [Math.cos(a) * v, Math.sin(a) * v + 0.1, r.r(0, 0.6)], g: -0.12, k: 1.6, life: r.r(1.0, 2.8), hold: 0.4, s: r.r(0.014, 0.034), c: ['#fff1c4', '#ffe0a0', '#ffffff'][i % 3] }); }
    return { gs, sr: st, du, la, on, ff, T, st: 0, bf: new Butterfly(w.scene, 0.95), done: {} };
  },
  at(f, t, dt) {
    const c = CAM(t), s = f.s, w = f.w; cam(f, c, { f: c[7], ap: c[8] }); if (t > 20.92 && s.st < 1) { s.st = 1; GUESTS.forEach(([id]) => w.guests.greet(id)); } if (t > 21.35 && s.st < 2) { s.st = 2; w.env.dur = 2.4; w.env.set({ phase: 'night' }); } f.live = w.env.busy || (t > 21.3 && t < 23.9);
    if (w.sky.it && !s.sk) { s.sk = 1; w.sky.sync({ open: 12, done: {}, link: {} }, false); w.sky.nextM = 99; } if (s.sk) STARS.pegasus.l.forEach((e, k) => { const b = k < 4 ? 23.16 + k * 0.09 : 23.54 + (k - 4) * 0.08; if (t > b && !s.done[k]) { s.done[k] = 1; w.sky.join('pegasus', k, e[0]); } }); if (t > 23.96 && s.st < 3) { s.st = 3; w.sky.finish('pegasus'); w.sky.nextM = 99; }
    s.la.userData.at(t, s.on); s.ff.at(t); for (const b of [s.gs, s.sr, s.du]) b.at(t, w.cam); s.T.at(t, LAND, 28.2); const P = this.path; s.bf.g.visible = t > 23.9; const k = lerp(0.16, 0.8, smooth(24.0, 25.7, t)); s.bf.g.scale.setScalar(k); if (s.bf.g.visible) fly(s.bf, P, t, { hz: 4.0, rest: (q) => smooth(25.86, 26.1, q), restFl: (q) => 0.42 + 0.24 * Math.sin(q * 2.6), head: (q) => lerp(0.9, 0.3, smooth(25, 25.96, q)), pitch: (q) => lerp(0, 1.3, smooth(25.55, 26, q)) }); void dt;
  },
  path: track([[23.9, -0.5, 0.85, 6.1], [24.4, -0.28, 1.5, 5.0], [25.0, 0.75, 2.9, 2.0], [25.5, 2.45, 5.1, -0.9], [25.96, 2.3, 4.96, -1.75], [30, 2.3, 4.96, -1.75]]),
  // 月亮和那朵雲往上移，不要被標題擋住；夜裡的燈光重新分配：門燈、花房裡、客人頭上、前景的花
  after(f, t) {
    const w = f.w, F = w.far.children, nt = smooth(0.3, 0.8, w.env.cur.nite), put = (m, d, y, R) => { m.position.set(Math.sin(d * D2R) * R, y, -Math.cos(d * D2R) * R); m.rotation.y = -d * D2R; }; f.s.moon ||= F.find((m) => m.isMesh && Math.abs(m.position.x - Math.sin(-21 * D2R) * 21) < 0.01 && Math.abs(m.position.z + Math.cos(-21 * D2R) * 21) < 0.01); f.s.cloud ||= F.find((m) => m.userData.R === 26 && Math.abs(m.userData.a + 13 * D2R) < 0.01);
    if (f.s.moon) put(f.s.moon, -13.2, lerp(27, 16.2, nt), 21); if (f.s.moon) f.s.moon.visible = nt > 0.02; if (f.s.cloud) { f.s.cloud.userData.a = lerp(-13, -14.5, nt) * D2R; f.s.cloud.userData.y = lerp(10.6, 16.6, nt); }
    if (t > 21.4) { const k = smooth(21.5, 23.4, t), P = U.uLP.value, L = U.uLC.value, lp = w.garden.userData.lamps, fl = 1 + 0.03 * Math.sin(t * 7), add = (i, x, y, z, r, c, m) => { P[i].set(x, y, z, r); L[i].set(c[0] * m * fl, c[1] * m * fl, c[2] * m * fl); }, W = [1.0, 0.72, 0.42]; const n0 = lerp(0.6, 1.15, k); lp.slice(0, 2).forEach((p, i) => add(i, p[0], p[1] - 0.05, p[2] + 0.02, 4.8, W, n0)); add(2, 0, 2.3, -12.4, 6, W, n0); add(3, 0, 1.75, -0.4, 3.6, W, 0.85 * k); add(4, -0.62, 0.98, 4.9, 2.4, W, 0.6 * k); add(5, 0.62, 0.98, 4.9, 2.4, W, 0.6 * k); U.uLN.value = 6; }
  },
};
