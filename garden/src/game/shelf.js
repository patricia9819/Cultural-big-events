// 花朵展示架與押花書：採收的花都擺在這裡。只有算式，畫面在 world/shelf.js
// n 架上現有幾朵、sum 一共採過幾朵、pin 釘在「精選」的花
import { SPECIES, BY_ID } from '../flora/index.js';

export const FRONT = 24, ROWS = 4;
export const freshShelf = () => ({ n: {}, sum: {}, pin: [] });
const total = (o) => Object.values(o).reduce((a, b) => a + b, 0);
export const stock = (s, id) => s.shelf.n[id] || 0, sumOf = (s, id) => s.shelf.sum[id] || 0;
export function put(s, id, k = 1) { s.shelf.n[id] = stock(s, id) + k; }
export function take(s, id, k = 1) { const n = stock(s, id); if (n < k) return false; if (n === k) delete s.shelf.n[id]; else s.shelf.n[id] = n - k; return true; }

// ---- 有展示架以前就採收的花 ----
// 以前的存檔只記得一共採了幾朵，和每種花開過幾次。開過的次數扣掉還開著的，再扣掉後來變成別種花的，就是採走的
function guess(s) {
  const E = {}, now = (id, all) => s.cells.filter((c) => c && c.id === id && (all || c.g >= 1)).length;
  for (const id in s.found) { const e = (s.found[id].n || 0) - now(id); if (e > 0) E[id] = e; }
  for (const id in s.found) { const b = BY_ID[id].base; if (E[b]) E[b] = Math.max(0, E[b] - Math.max(1, now(id, true))); }
  return E;
}
// 照比例分成剛好 T 朵（零頭給剩最多的）
function share(E, T) {
  const sum = total(E), L = Object.entries(E).filter((e) => e[1] > 0).map(([id, e]) => [id, (e * T) / sum]), O = {}; let left = T; for (const [id, v] of L) { O[id] = Math.floor(v + 1e-9); left -= O[id]; }
  L.sort((a, b) => (b[1] % 1) - (a[1] % 1) || b[1] - a[1]); for (let i = 0; left > 0; i++, left--) O[L[i % L.length][0]]++; return O;
}
// 補好展示架。總數一定等於採收過的朵數：以前採的、還沒更新的分頁裡採的，都會補進來
export function mendShelf(s) {
  const q = s.shelf && typeof s.shelf === 'object' ? s.shelf : {}, ok = (o) => { const r = {}; for (const id in o || {}) { const v = Math.floor(+o[id]); if (BY_ID[id] && v > 0) r[id] = v; } return r; }, n = ok(q.n), sum = ok(q.sum), T = Math.floor(+s.stat.cut || 0) - total(sum);
  if (T > 0) { const G = guess(s), E = {}; for (const id in G) if (G[id] > (sum[id] || 0)) E[id] = G[id] - (sum[id] || 0); const O = share(total(E) ? E : total(G) ? G : { daisy: 1 }, T); for (const id in O) if (O[id]) { n[id] = (n[id] || 0) + O[id]; sum[id] = (sum[id] || 0) + O[id]; } }
  return { n, sum, pin: [...new Set(Array.isArray(q.pin) ? q.pin : [])].filter((id) => BY_ID[id]).slice(0, FRONT) };
}

// ---- 一面擺哪些花 ----
// 精選：客人正在要的、自己釘選的、剩下用數量最多的補滿
export function front(s) {
  const L = [], add = (id) => { if (!L.includes(id) && L.length < FRONT) L.push(id); }; for (const o of s.order) for (const [id, need, got] of o.want) if (got < need) add(id); s.shelf.pin.forEach(add);
  const more = Object.entries(s.shelf.n).filter(([id]) => !L.includes(id)).sort((a, b) => b[1] - a[1] || BY_ID[a[0]].no - BY_ID[b[0]].no).slice(0, FRONT - L.length).map(([id]) => id); return [...L, ...more.sort((a, b) => BY_ID[a].no - BY_ID[b].no)];
}
export const page = (s, v) => (v ? SPECIES.filter((x) => x.vol === v).map((x) => x.id) : front(s));
// 每一層擺幾瓶，從最上層開始；精選固定一層六瓶
export const rowsOf = (v, n) => { if (!v) return [6, 6, 6, 6]; const a = Math.floor(n / ROWS); return [[0, 0, 0, 0], [1, 0, 0, 0], [1, 0, 1, 0], [1, 1, 1, 0]][n % ROWS].map((e) => a + e); };
// 這一輯現在有幾種擺在架上
export const inStock = (s, v) => SPECIES.filter((x) => (!v || x.vol === v) && s.shelf.n[x.id]).length;

// ---- 押花書 ----
// 同一種花累計採收 1、5、10 朵：書籤、金邊小牌、長得快一點
export const PRESS = [1, 5, 10], PRESS_GROW = 1.1;
export const pressOf = (n) => (n >= 10 ? 3 : n >= 5 ? 2 : n >= 1 ? 1 : 0);
export const pressGrow = (s, id) => (sumOf(s, id) >= 10 ? PRESS_GROW : 1);
// 有幾種花到了第 k 階
export const pressed = (s, k = 1, v = 0) => SPECIES.filter((x) => (!v || x.vol === v) && pressOf(sumOf(s, x.id)) >= k).length;
