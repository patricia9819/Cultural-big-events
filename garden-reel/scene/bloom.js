// 讓花瓣真的一片一片打開：蓋花的時候攔下每一片花瓣，依照「打開多少」把它收攏或攤平
import { Batch, PAT } from '../../garden/src/core/batch.js';
import { buildPlant } from '../../garden/src/flora/index.js';
import { clamp, lerp, smooth } from '../../garden/src/core/util.js';

const petal0 = Batch.prototype.petal, LEAF = new Set([PAT.vein, PAT.vein2, PAT.foliage]);
let S = null;
Batch.prototype.petal = function (o) {
  if (!S) return petal0.call(this, o);
  const leaf = LEAF.has(o.pat ?? this.pat) || o.leaf; if (leaf) return petal0.call(this, S.leaf >= 1 ? o : { ...o, L: o.L * lerp(0.55, 1, S.leaf), W: o.W * lerp(0.5, 1, S.leaf), tilt: lerp(0.25, o.tilt ?? 1.2, S.leaf) });
  // 攤得越平的花瓣越外圈，越早打開；裡面的花瓣晚一點
  const tilt = o.tilt ?? 1.2, out = clamp((tilt + (o.bend || 0) * 0.5) / 1.7), d = (1 - out) * S.lag + S.jit * ((Math.sin((o.phi || 0) * 12.9898 + tilt * 78.2) * 43758.5) % 1 + 1) % 1, e = S.ease(clamp((S.u - d) / Math.max(0.05, 1 - S.lag - S.jit))), k = Math.max(0, e);
  return petal0.call(this, { ...o, tilt: lerp(Math.min(tilt, S.t0 + out * 0.1), tilt, e), bend: lerp(-S.b0, o.bend || 0, e), tip: (o.tip || 0) * k, L: o.L * lerp(S.l0, 1, Math.min(1, k * 1.15)), W: o.W * lerp(S.w0, 1, Math.min(1, k * 1.1)), cup: lerp((o.cup || 0) + S.c0, o.cup || 0, clamp(e)), ruf: (o.ruf || 0) * clamp(e) });
};
const back = (x) => { const c = 1.25; x = clamp(x) - 1; return 1 + (c + 1) * x * x * x + c * x * x; };
// u：0 是花苞、1 是盛開。其他數字調整花苞的樣子
export function buildOpen(id, u, seed = 'a', detail = 1.2, o = {}) {
  S = { u, leaf: 1, lag: 0.38, jit: 0.1, t0: 0.12, b0: 0.35, l0: 0.62, w0: 0.72, c0: 0.25, ease: back, ...o }; try { return buildPlant(id, o.stage ?? 4, seed, detail, { hands: true }); } finally { S = null; }
}
// 同一套花瓣開合，套在自己畫的花上
export function opening(u, o, fn) { S = { u, leaf: 1, lag: 0.38, jit: 0.1, t0: 0.12, b0: 0.35, l0: 0.62, w0: 0.72, c0: 0.25, ease: back, ...o }; try { return fn(); } finally { S = null; } }
