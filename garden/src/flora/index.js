// 140 種花的總表與植株產生器
import { Batch, seed, sprout, RY, TAU } from './kit.js';
import { rng } from '../core/util.js';
import { clockHands } from './heads.js';
import { VOL1 } from './vol1.js';
import { VOL2 } from './vol2.js';
import { VOL3 } from './vol3.js';
import { VOL4 } from './vol4.js';
import { VOL5 } from './vol5.js';
import { VOL6 } from './vol6.js';
import { VOL7 } from './vol7.js';
import { VOL8 } from './vol8.js';
import { VOL9 } from './vol9.js';

const tag = (list, vol) => list.map((s) => Object.assign(s, { vol }));
export const SPECIES = [...tag(VOL1, 1), ...tag(VOL2, 2), ...tag(VOL3, 3), ...tag(VOL4, 4), ...tag(VOL5, 5), ...tag(VOL6, 6), ...tag(VOL7, 7), ...tag(VOL8, 8), ...tag(VOL9, 9)];
SPECIES.forEach((s, i) => { s.no = i + 1; });
export const BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

// stage 0 種子、1 = 25%、2 = 50%、3 = 75%、4 成花
export function buildPlant(id, stage, seedKey = 'a', detail = 1, o = {}) {
  const sp = BY_ID[id], r = rng(id + seedKey), b = new Batch(6000); b.q = detail; b.hands = [];
  if (stage > 0 && sp.base3d) sp.base3d(b, stage);
  if (stage === 0) seed(b, sp.seed, r); else if (stage === 1) { if (sp.sprout.type === 'pads') sp.pads(b, 3, 0.5, r); else sprout(b, sp.sprout, r); } else sp.build(b, stage, r);
  if (o.hands) for (const h of b.hands) b.at(h.m, () => { b.at(RY(-TAU * 0.847), () => clockHands(b, h.R, 'h')); b.at(RY(-TAU * 0.167), () => clockHands(b, h.R, 'm')); });
  if (!sp.noShade) b.groundShade(0.07, 0.3);
  b.swayByHeight(0.45, 1, 1.5);
  const g = b.geometry(); g.userData.hands = b.hands; return g;
}
