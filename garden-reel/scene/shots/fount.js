// 二、噴泉在高音上噴起來，蝴蝶貼著鏡頭飛過去，翅膀把畫面整個遮住
import { Butterfly } from '../butterfly.js';
import { smooth, spring, track, patch, drift, fly } from '../kit.js';
import { lush, cam, near, wingWipe, WING } from './common.js';

const C = track([[4.1, 5.0, 1.15, 2.7, 8.6, 1.25, -0.05, 57], [5.8, 4.94, 1.6, 2.66, 8.55, 1.6, -0.02, 54]], { start: 'free', end: 'free' });
const P = near(C, track([[4.2, 0.62, 0.05, 2.3], [4.7, 0.3, 0.2, 1.8], [5.05, -0.14, 0.06, 1.25], [5.32, -0.36, -0.03, 0.62], [5.62, -0.3, -0.05, 0.25], [5.8, -0.2, -0.05, 0.1]], { start: 'free', end: 'free' }));
export const fount = {
  from: 4.47, dur: 1.27, pre: 0.3, blur: [[5.56, 5.75, 6]],
  setup(f) {
    const w = f.w; w.env.set({ phase: 'day', weather: 'sunny' }, true); lush(f); f.focus([7.6, 0.8, 0.6], 6, 0.04);
    patch(w.scene, 0.42, [['rose', 5.72, 1.98, 1.25, 1], ['peony', 5.5, 2.3, 1.2, 2], ['delphinium', 6.35, 1.75, 1.2, 0], ['hydrangea', 6.15, 2.25, 1.15, 0], ['lisianthus', 5.95, 1.62, 1.1, 0], ['foxglove', 5.35, 1.7, 1.15, 0]], { q: 1.1 });
    return { bf: new Butterfly(w.scene, 0.12), dr: drift(w.scene, { n: 46, box: [6.8, 1.5, 0.8, 1.9, 1.3, 1.5], vel: [0.22, -0.16, -0.05], size: [0.014, 0.028] }) };
  },
  at(f, t) {
    const s = f.s; cam(f, C(t), { f: 4.4, ap: 0.32 }); s.dr.userData.at(t); f.w.fx.water.scale.set(1, Math.max(0.02, spring(t - 4.42, 4.2, 8.5)), 1);
    fly(s.bf, P, t, { hz: 4.4 }); wingWipe(s.bf, f.cam, smooth(5.38, 5.5, t), WING(t));
  },
};
