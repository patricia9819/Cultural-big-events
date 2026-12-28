// 客人的訂單：打招呼的時候，客人會說想要哪些花。花從展示架拿，可以先給一部分；期限到了還沒給齊，就失去這次的機會
// g.s.order = [{ id 客人, at, due 期限, want: [[花, 要幾朵, 給了幾朵]], w 提醒過了, z 你不在，牠在等, x 已經多等過一次 }]
import { SPECIES, BY_ID } from '../flora/index.js';
import { HOUR, CUT_COINS } from './rules.js';
import { GUESTS, heart } from './guests.js';
import { stock, take } from './shelf.js';

export const SLACK = 1.5, SOON = HOUR, GRACE = 30 * 60e3, EACH = 3; // 期限是開花時間的幾倍、剩多久提醒、回來後再等多久、同一種最多要幾朵
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// 越熟的客人要得越多
export const sizeOf = (hearts) => clamp(Math.ceil(hearts / 2), 1, 5);
export const payOf = (id) => Math.round(CUT_COINS[BY_ID[id].vol] * 1.5) + 4;
export const orderOf = (g, id) => g.s.order.find((o) => o.id === id) || null;
export const short = (o) => o.want.reduce((a, [, n, k]) => a + n - k, 0);
// 架上現在能給這張訂單幾朵
export const ready = (g, o) => o.want.reduce((a, [f, n, k]) => a + Math.min(n - k, stock(g.s, f)), 0);
export const left = (g, o) => Math.max(0, o.due - g.s.last);

// 這種花現在種不種得出來：正種著的最優先，其次是手上有種子、買得到的、架上已經有的
// 回傳 [花, 分量, 期限內大約湊得到幾朵, 架上有幾朵]
function odds(g, f) {
  const s = g.s, sp = BY_ID[f], up = s.cells.filter((c) => c && c.id === f).length, seeds = s.seeds[f] || 0, buy = sp.vol === 1 ? Math.floor(s.coins / sp.price) : 0, have = stock(s, f), w = (up ? 4 : 0) + (seeds ? 2 : 0) + (buy ? 1.2 : 0) + (have ? 1 : 0);
  return [f, w * (s.order.some((o) => o.want.some((q) => q[0] === f)) ? 0.4 : 1), Math.min(EACH, have + up * 2 + seeds + Math.min(EACH, buy)), have];
}
/* 客人開口：在花園裡、這次還沒說過、沒有別的訂單沒給齊。大約一半的訂單會有一種是架上不夠的，要趕快種：
   先從牠喜歡的花裡找；喜歡的花你都存夠了，就想試試別的、你種得出來的花 */
export function ask(g, id) {
  const s = g.s, c = s.guest.cur.find((q) => q.id === id), old = orderOf(g, id); if (old || !c || c.o) return old; c.o = 1; const like = GUESTS[id].like, open = (f) => BY_ID[f].vol !== 6 || s.found[f], can = (P) => P.filter(open).map((f) => odds(g, f)).filter((q) => q[1] > 0 && q[2] > 0);
  let n = Math.max(1, sizeOf((s.guest.seen[id] || { n: 0 }).n) - (g.rnd() < 0.3 ? 1 : 0)), L = can(like), kinds = n > 4 ? (g.rnd() < 0.6 ? 3 : 2) : n > 2 ? (g.rnd() < 0.75 ? 2 : 1) : n > 1 && g.rnd() < 0.5 ? 2 : 1; if (!L.length) L = like.filter((f) => BY_ID[f].vol === 1).map((f) => [f, 1, 1, 0]);
  const W = [], pull = (P) => { let k = g.rnd() * P.reduce((a, q) => a + q[1], 0), i = 0; while (i < P.length - 1 && (k -= P[i][1]) > 0) i++; W.push(P[i]); L = L.filter((q) => q !== P[i]); }, few = (P) => P.filter((q) => q[3] < Math.min(q[2], n - kinds + 1));
  if (g.rnd() < 0.55) { let P = few(L); if (!P.length) P = few(can(SPECIES.map((x) => x.id).filter((f) => !like.includes(f)))); if (P.length) pull(P); } while (W.length < kinds && L.length) pull(L);
  const want = W.map(([f]) => [f, 1, 0]); n -= want.length; for (let i = 0; n > 0 && i < want.length; i++) { const k = Math.min(n, W[i][2] - 1); want[i][1] += k; n -= k; }
  const o = { id, at: s.last, due: s.last + SLACK * HOUR * Math.max(...want.map(([f]) => BY_ID[f].hours)) * (g.stay || 1), want }; s.order.push(o); g.did(); return o;
}
// 從架上拿花給牠：f 指定哪一種，不指定就能給的都給
export function give(g, id, f) {
  const s = g.s, o = orderOf(g, id); if (!o) return null; const got = []; let coins = 0; for (const q of o.want) { const k = f && q[0] !== f ? 0 : Math.min(q[1] - q[2], stock(s, q[0])); if (k <= 0) continue; take(s, q[0], k); q[2] += k; coins += k * payOf(q[0]); got.push([q[0], k]); } if (!got.length) return null;
  const c = s.guest.cur.find((q) => q.id === id), r = { got, coins, done: !short(o) }; if (c) c.gift = got[got.length - 1][0]; if (r.done) { const n = o.want.reduce((a, q) => a + q[1], 0); r.coins += n * 5; s.order = s.order.filter((q) => q !== o); s.stat.order++; Object.assign(r, heart(g, id, n > 3 ? 2 : 1)); r.hearts = n > 3 ? 2 : 1; } s.coins += r.coins; g.did(); return r;
}
// 時間走一小步。期限到的時候你在，牠就先回去了；你不在，牠會等你回來
export function wait(g, t) {
  for (const o of [...g.s.order]) { if (o.z) continue; if (t < o.due) { if (!o.w && t >= o.due - SOON * (g.stay || 1)) { o.w = 1; g.emit('soon', { id: o.id }); } continue; } if (!o.x && !g.here()) { o.z = 1; g.dirty = true; continue; } g.s.order = g.s.order.filter((q) => q !== o); g.s.stat.late++; g.emit('late', { id: o.id, want: o.want }); }
}
// 你回來了：等著的客人再給半小時（每張訂單一次）
export function back(g) { const L = g.s.order.filter((o) => o.z); for (const o of L) { delete o.z; o.x = o.w = 1; o.due = g.s.last + GRACE * (g.stay || 1); } if (L.length) g.dirty = true; return L.map((o) => o.id); }

export function mendOrders(L) {
  const o = []; for (const q of Array.isArray(L) ? L : []) { if (!q || !GUESTS[q.id] || o.some((e) => e.id === q.id) || !Number.isFinite(q.due) || !Array.isArray(q.want)) continue; const want = q.want.filter((w) => Array.isArray(w) && BY_ID[w[0]] && w[1] > 0).map(([f, n, k]) => { n = clamp(Math.floor(n), 1, 9); return [f, n, clamp(Math.floor(+k || 0), 0, n)]; }); if (want.some(([, n, k]) => k < n)) o.push({ ...q, at: +q.at || q.due, want }); } return o;
}
