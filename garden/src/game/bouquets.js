// 花束工作桌：選 3～7 朵花，配一張包裝紙和一條緞帶。湊齊指定的花，就會變成有名字的花束
// g.s.bqt = { id 下一束的編號, list: [{ k: 'b1', f: [花…], w 包裝紙, r 緞帶, name 花束譜的哪一束, p: [x, z, 轉向] 擺在草地上 }], seen: { 花束譜: 第一次包好的時間 } }
import { BY_ID } from '../flora/index.js';
import { CUT_COINS } from './rules.js';
import { GUESTS, heart } from './guests.js';
import { stock, take, put, pressed } from './shelf.js';

export const MIN = 3, MAX = 7, OUT_MAX = 4, KEEP = 40; // 一束幾朵、草地上最多擺幾束、最多收著幾束
const BELLS = ['lilyvalley', 'bluebell', 'campanula', 'snowdrop', 'fuchsia', 'melodybell', 'acornbell'], SWEET = ['strawberry', 'icecream', 'icingcookie', 'birthdaycake', 'teacup'], SEA = ['waterlily', 'lotus', 'rainboots', 'whale', 'pearlshell', 'coral'];
const GIFTS = Object.values(GUESTS).map((q) => q.seed), SKY = Object.values(BY_ID).filter((x) => x.star).map((x) => x.id);
// eg、look 花束譜上的示範（花、包裝紙和緞帶）；need [花或好幾種裡的任一種, 幾朵]；same 同一種幾朵；kinds 幾種不一樣的；pick [這些花裡, 幾種不一樣的]。hint 還沒包過時的提示，line 卡片上的一句話
export const RECIPE = {
  morning: { name: '早安雛菊', eg: 'daisy daisy lilyvalley', look: 'mint cream', need: [['daisy', 2], ['lilyvalley', 1]], hint: '兩朵白白圓圓的小花，配一串會搖的小鈴鐺。', line: '睡過頭也沒關係，花會等你。' },
  goodnight: { name: '薰衣草晚安', eg: 'lavender hyacinth lavender', look: 'lace lilac', need: [['lavender', 2], ['hyacinth', 1]], hint: '兩份助眠的紫色香味，再加一座春天的小花塔。', line: '聞一聞，今天就到這裡。' },
  letter: { name: '玫瑰情書', eg: 'rose rose rose', look: 'news pink', need: [['rose', 3]], hint: '最常被寫進信裡的那種花，三朵。', line: '沒有寫名字，可是你知道是給你的。' },
  monday: { name: '藍色星期一', eg: 'cornflower hydrangea cornflower', look: 'marble blue', need: [['cornflower', 2], ['hydrangea', 1]], hint: '兩朵麥田邊的藍，加一團會變色的藍。', line: '星期一也可以很漂亮。' },
  spring: { name: '春天的信', eg: 'hyacinth tulip daffodil', look: 'mint pink', need: [['tulip', 1], ['daffodil', 1], ['hyacinth', 1]], hint: '三種從球根裡醒來的花，各一朵。', line: '冬天寄出的，現在才送到。' },
  sunset: { name: '暖暖下班路', eg: 'calendula poppy cosmos', look: 'kraft pink', need: [['calendula', 1], ['poppy', 1], ['cosmos', 1]], hint: '橘色、紅色、粉紅色，像傍晚的天空。都是第一輯的花。', line: '走慢一點，晚霞還沒收攤。' },
  picnic: { name: '野餐墊上', eg: 'cornflower daisy poppy pansy', look: 'gingham sage', need: [['daisy', 1], ['cornflower', 1], ['poppy', 1], ['pansy', 1]], hint: '雛菊、矢車菊，再加兩種草地上常見的小花。', line: '三明治吃完了，花還開著。' },
  perfume: { name: '打翻的香水', eg: 'lily sweetpea freesia', look: 'rose cream', need: [['lily', 1], ['sweetpea', 1], [['gardenia', 'freesia', 'lavender', 'hyacinth'], 1]], hint: '百合、香豌豆，再加一朵也很香的花。', line: '整個房間都知道你回來了。' },
  botanic: { name: '小小植物園', eg: 'lavender cornflower tulip rose daisy poppy', look: 'kraft sage', kinds: 6, hint: '六種不一樣的花，一種一朵就好。', line: '不用選，全部都喜歡也可以。' },
  onlyyou: { name: '一心一意', eg: 'tulip tulip tulip tulip tulip tulip tulip', look: 'rose gold', same: 7, hint: '七朵一模一樣的花。', line: '想了很久，還是你。' },
  bride: { name: '新娘捧花', eg: 'lisianthus peony rose gypsophila', look: 'marble cream', need: [['peony', 1], ['rose', 1], ['gypsophila', 1], [['lisianthus', 'lily', 'gardenia'], 1]], hint: '芍藥、玫瑰、滿天星，還差一朵白白淨淨的。', line: '接到的人，要一起笑。' },
  windowsill: { name: '雨後的窗臺', eg: 'iris bluebell hydrangea', look: 'news blue', need: [['bluebell', 1], ['hydrangea', 1], ['iris', 1]], hint: '三種藍紫色的花，都喜歡潮濕的空氣。其中兩種在第二輯。', line: '雨停了，窗戶可以打開了。' },
  mother: { name: '謝謝媽媽', eg: 'carnation carnation carnation', look: 'rose pink', need: [['carnation', 3]], hint: '五月最忙的花，三朵。', line: '有些話不好意思說，就讓花說。' },
  firstsnow: { name: '初雪', eg: 'snowdrop hellebore gypsophila', look: 'marble sage', need: [['snowdrop', 1], ['hellebore', 1], ['gypsophila', 1]], hint: '雪花蓮、聖誕玫瑰，再撒上一把小白點。', line: '第一片雪落下來的時候，要許願。' },
  autumn: { name: '秋日收藏', eg: 'chrysanthemum dahlia calendula', look: 'kraft gold', need: [['chrysanthemum', 1], ['dahlia', 1], ['calendula', 1]], hint: '菊花、大理花，和一朵小太陽。', line: '把夏天剩下的陽光存起來。' },
  awake: { name: '不睡覺的花', eg: 'queennight eveningprimrose lavender', look: 'star gold', need: [['eveningprimrose', 1], ['queennight', 1], ['lavender', 1]], hint: '兩種夜裡才開的花，加一點薰衣草。', line: '它們醒著，所以你可以睡了。' },
  choir: { name: '向日葵合唱團', eg: 'sunflower sunflower sunflower', look: 'gingham blue', need: [['sunflower', 3]], hint: '三張圓圓的臉，一起看著太陽。', line: '唱錯也沒關係，大聲就好。' },
  lucky: { name: '幸運四葉', eg: 'clover clover daisy', look: 'mint sage', need: [['clover', 2], ['daisy', 1]], hint: '兩把四片葉子的草，加一朵雛菊。', line: '好運不用找，綁起來就好。' },
  bells: { name: '小鈴鐺合奏', eg: 'campanula bluebell lilyvalley', look: 'lace cream', pick: [BELLS, 3], hint: '三種垂著頭、長得像鈴鐺的花。', line: '風一來，就開始了。' },
  galaxy: { name: '口袋銀河', eg: 'galaxyrose stardust scabiosa', look: 'star lilac', need: [['galaxyrose', 1], ['stardust', 1], ['scabiosa', 1]], hint: '花房裡才有的星河與星塵，加一朵松蟲草。', line: '會議很長的時候，可以偷看一眼。' },
  dessert: { name: '甜點櫥窗', eg: 'cottoncandy macaron strawberry', look: 'gingham pink', need: [['macaron', 1], ['cottoncandy', 1], [SWEET, 1]], hint: '馬卡龍、棉花糖，再選一樣想吃的。', line: '用看的，不會胖。' },
  bottle: { name: '海底來信', eg: 'mermaidiris jellylily pearlshell', look: 'news blue', need: [['jellylily', 1], ['mermaidiris', 1], [SEA, 1]], hint: '水母、人魚，再找一朵和水有關的花。', line: '瓶中信漂了好久，剛剛靠岸。' },
  forest: { name: '森林派對', eg: 'cotton bunnyear strawberry', look: 'kraft cream', pick: [GIFTS, 3], hint: '客人們帶來的花，三種。', line: '大家都到了，就差你。' },
  stargazer: { name: '摘星星的人', eg: 'unicorn lyre pegasus', look: 'star gold', pick: [SKY, 3], hint: '星星寄來的花，三種。', line: '手伸高一點，再高一點。' },
};
export const RECIPE_IDS = Object.keys(RECIPE);
// 花束譜上的示範：照著它包的樣子
export const sample = (id) => { const [w, r] = RECIPE[id].look.split(' '); return { f: RECIPE[id].eg.split(' '), w, r, name: id }; };
// 包裝紙：押花書收到幾枚書籤就多一款；緞帶：包出幾種有名字的花束就多一條
export const WRAP = {
  kraft: { name: '牛皮紙', at: 0 }, rose: { name: '玫瑰點點', at: 0 }, mint: { name: '薄荷條紋', at: 0 }, news: { name: '舊報紙', at: 10 },
  gingham: { name: '奶油格紋', at: 20 }, lace: { name: '薰衣草蕾絲', at: 35 }, marble: { name: '金線大理石', at: 50 }, star: { name: '夜空星星', at: 70 },
};
export const RIBBON = { cream: { name: '奶油白', at: 0 }, pink: { name: '玫瑰粉', at: 0 }, sage: { name: '鼠尾草綠', at: 0 }, blue: { name: '霧藍', at: 2 }, lilac: { name: '薰衣草紫', at: 5 }, gold: { name: '香檳金', at: 9 } };

export const freshBqt = () => ({ id: 1, list: [], seen: {} });
const count = (f) => f.reduce((o, id) => ((o[id] = (o[id] || 0) + 1), o), {});
export const sizeOf = (R) => R.same || R.kinds || (R.pick ? R.pick[1] : R.need.reduce((a, q) => a + q[1], 0));
const fits = (R, c) => (R.same ? Object.values(c).some((n) => n >= R.same) : R.kinds ? Object.keys(c).length >= R.kinds : R.pick ? R.pick[0].filter((id) => c[id]).length >= R.pick[1] : R.need.every(([a, n]) => [].concat(a).reduce((t, id) => t + (c[id] || 0), 0) >= n));
// 這些花包起來會是哪一束：還沒包過的優先，再來看用到比較多朵的
export function match(f, seen = {}) { if (f.length < MIN) return null; const c = count(f), L = RECIPE_IDS.filter((id) => fits(RECIPE[id], c)); return L.sort((a, b) => !!seen[a] - !!seen[b] || sizeOf(RECIPE[b]) - sizeOf(RECIPE[a]))[0] || null; }
// 照花束譜從架上把花挑齊，同樣可以用的就先用最多的那一種。miss 是還缺的：[可以用的花（空的就是哪一種都行）, 幾朵]
export function fill(s, id) {
  const R = RECIPE[id], n = { ...s.shelf.n }, f = [], miss = [], rich = (L) => L.filter((x) => n[x]).sort((a, b) => n[b] - n[a] || BY_ID[a].no - BY_ID[b].no), take1 = (L) => { const x = rich(L)[0]; if (x) { n[x]--; f.push(x); } return !!x; };
  if (R.same) { const x = rich(Object.keys(n))[0], k = Math.min(R.same, x ? n[x] : 0); f.push(...Array(k).fill(x)); if (k < R.same) miss.push([x ? [x] : [], R.same - k]); }
  else if (R.kinds || R.pick) { const L = rich(R.pick ? R.pick[0] : Object.keys(n)).slice(0, sizeOf(R)); f.push(...L); if (L.length < sizeOf(R)) miss.push([R.pick ? R.pick[0].filter((x) => !L.includes(x)) : [], sizeOf(R) - L.length]); }
  else for (const [a, k] of R.need) { const L = [].concat(a); let c = 0; while (c < k && take1(L)) c++; if (c < k) miss.push([L, k - c]); } return { f, miss };
}
export const named = (s) => RECIPE_IDS.filter((id) => s.bqt.seen[id]).length;
export const hasWrap = (s, w) => !!WRAP[w] && pressed(s) >= WRAP[w].at, hasRibbon = (s, r) => !!RIBBON[r] && named(s) >= RIBBON[r].at;
export const bouquet = (g, k) => g.s.bqt.list.find((b) => b.k === k) || null;
export const nameOf = (b) => (b.name ? RECIPE[b.name].name : [...new Set(b.f)].length === 1 ? `一束${BY_ID[b.f[0]].zh}` : `${BY_ID[b.f[0]].zh}花束`);
export const placed = (s) => s.bqt.list.filter((b) => b.p);

// 包好一束：花從架上拿走
export function make(g, f, w, r) {
  const s = g.s, q = s.bqt; if (f.length < MIN || f.length > MAX || q.list.length >= KEEP || !hasWrap(s, w) || !hasRibbon(s, r)) return null; const c = count(f); if (Object.entries(c).some(([id, n]) => stock(s, id) < n)) return null; for (const id in c) take(s, id, c[id]);
  const name = match(f, q.seen), first = !!name && !q.seen[name], had = named(s); if (first) q.seen[name] = s.last; const b = { k: 'b' + q.id++, f: [...f], w, r, ...(name ? { name } : {}) }; q.list.push(b); s.stat.bqt++; g.did(); return { b, first, ribbon: Object.keys(RIBBON).find((k) => RIBBON[k].at > had && RIBBON[k].at <= named(s)) || null };
}
// 拆開：花回到架上
export function undo(g, k) { const b = bouquet(g, k); if (!b) return null; g.s.bqt.list = g.s.bqt.list.filter((q) => q !== b); for (const id of b.f) put(g.s, id); g.did(); return b; }
// 送給正在花園裡的客人：多一顆心，每次來訪一束
export const canGift = (g) => g.s.guest.cur.filter((c) => c.hi && !c.bq).map((c) => c.id);
export const worth = (b) => b.f.reduce((a, id) => a + Math.round(CUT_COINS[BY_ID[id].vol] * 1.3), 0) + (b.name ? 15 : 0);
export function gift(g, k, id) { const b = bouquet(g, k), c = g.s.guest.cur.find((q) => q.id === id); if (!b || !c || !c.hi || c.bq) return null; g.s.bqt.list = g.s.bqt.list.filter((q) => q !== b); c.bq = { f: b.f, w: b.w, r: b.r, ...(b.name ? { name: b.name } : {}) }; c.gift = b.f[0]; const coins = worth(b); g.s.coins += coins; const r = { b, coins, ...heart(g, id) }; g.did(); return r; }

export function mendBqt(q) {
  const d = freshBqt(); if (!q || typeof q !== 'object') return d; for (const id in q.seen || {}) if (RECIPE[id]) d.seen[id] = +q.seen[id] || 1; let out = 0; for (const b of Array.isArray(q.list) ? q.list : []) { if (!b || !Array.isArray(b.f)) continue; const f = b.f.filter((id) => BY_ID[id]).slice(0, MAX), n = +String(b.k).slice(1); if (f.length < MIN || !(n > 0) || d.list.some((e) => e.k === b.k)) continue; const e = { k: b.k, f, w: WRAP[b.w] ? b.w : 'kraft', r: RIBBON[b.r] ? b.r : 'cream' }; if (RECIPE[b.name]) e.name = b.name; if (Array.isArray(b.p) && b.p.length === 3 && b.p.every(Number.isFinite) && Math.abs(Math.hypot(b.p[0], b.p[1]) - 8.6) < 2.4 && out < OUT_MAX) { e.p = b.p; out++; } d.list.push(e); d.id = Math.max(d.id, n + 1); }
  d.id = Math.max(d.id, Math.floor(+q.id) || 1); return d;
}
