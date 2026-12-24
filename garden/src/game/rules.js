// 遊戲規則的常數與純函式（不碰畫面，方便測試）
import { SPECIES, BY_ID } from '../flora/index.js';

export const HOUR = 3600e3, STEP = 5 * 60e3, MAX_AWAY = 7 * 24 * HOUR;
export const STAGE_NAME = ['種子', '25%', '50%', '75%', '成花'], STAGE_DESC = ['種子剛剛落土', '冒出嫩芽', '枝葉舒展', '結出花苞', '盛開'];
export const CELL_N = 52, OUT_N = 32;
export const zoneOf = (i) => (i < 32 ? 'out' : i < 36 ? 'table' : i < 42 ? 'shelf' : i < 46 ? 'basket' : 'nursery');
export const bedOf = (i) => (i < 32 ? i >> 3 : -1);
export const ZONE_NAME = { out: '戶外花圃', table: '中央培育桌', shelf: '原木盆栽架', basket: '窗邊懸吊花籃', nursery: '育苗箱' };
export const BED_NAME = ['紫藤花圃', '晨光花圃', '玫瑰花圃', '噴泉花圃'];
// 同一座花圃裡上下左右相鄰的格子
export const PAIRS = []; for (let i = 0; i < 32; i++) { if (i % 4 < 3) PAIRS.push([i, i + 1]); if (i % 8 < 4) PAIRS.push([i, i + 4]); }
export const NEI = [...Array(CELL_N)].map((_, i) => PAIRS.filter((p) => p.includes(i)).map((p) => (p[0] === i ? p[1] : p[0])));
// 澆水壺一次能澆到的範圍
export function reach(i, lv) {
  if (lv <= 1) return [i]; const z = zoneOf(i); if (z === 'out') { if (lv >= 3) { const b = i - (i % 8); return [...Array(8)].map((_, k) => b + k); } return [i - 1, i, i + 1].filter((k) => k >= 0 && k >> 2 === i >> 2); }
  const [a, n] = { table: [32, 4], shelf: [36, 6], basket: [42, 4], nursery: [46, 6] }[z]; if (lv >= 3) return [...Array(n)].map((_, k) => a + k); return [i - 1, i, i + 1].filter((k) => k >= a && k < a + n);
}
export const CAN = [null, { name: '小巧澆水壺', desc: '一次澆一株' }, { name: '長嘴澆水壺', desc: '左右相鄰的花也一起澆', price: 120 }, { name: '花園灑水壺', desc: '整座花圃（或整排花架）一起澆', price: 320 }];

export const PHASE_NAME = { dawn: '清晨', day: '白天', dusk: '黃昏', night: '夜晚' };
export const WEATHER_NAME = { sunny: '晴朗', cloudy: '多雲', rain: '細雨', fog: '薄霧', wind: '微風', snow: '飄雪', rainbow: '彩虹' };
export const WEATHER_TIP = { sunny: '土壤乾得稍快', cloudy: '土壤乾得較慢', rain: '雨水會替花圃澆水，花長得稍慢', fog: '空氣濕潤，土壤乾得慢', wind: '土壤乾得較快', snow: '花長得比較慢，土壤不易乾', rainbow: '配種更容易成功' };
export const LIGHT_NAME = { sun: '自然日光', star: '紫藍星光燈', amber: '暖陽琥珀燈' }, TEMP_NAME = { 15: '涼爽 15°C', 22: '舒適 22°C', 28: '暖濕 28°C' }, MIST_NAME = { dry: '乾燥模式', moist: '濕潤微霧', fog: '濃霧模式' };

export const DECOR = {
  pinwheel: { name: '紙風車花束', price: 80, desc: '風把陽光轉進花圃，花兒長得更快一些。', eff: '這座花圃生長 +12%', grow: 1.12 },
  bunny: { name: '抱花石兔', price: 90, desc: '牠會悄悄把露水推到花瓣上。', eff: '這座花圃的露水幣 +50%', dew: 1.5 },
  birdbath: { name: '石雕鳥浴盆', price: 120, desc: '小鳥戲水濺起的水珠，讓四周總是潤潤的。', eff: '這座花圃土壤乾得慢 25%', dry: 0.75 },
  sundial: { name: '太陽日晷', price: 150, desc: '金色晷針追著太陽走，白天的時光格外飽滿。', eff: '白天時這座花圃生長 +20%', day: 1.2 },
  skep: { name: '草編蜂箱', price: 160, desc: '圓滾滾的蜜蜂在花間替花粉搬家。', eff: '這座花圃配種機率 ×1.5', bee: 1.5 },
  fairyring: { name: '蘑菇仙子圈', price: 200, desc: '住在蘑菇裡的小仙子，喜歡把好運藏進花叢。', eff: '這座花圃採收時更容易多得一顆種子', luck: 0.35 },
  arch: { name: '鍛鐵玫瑰花架', price: 220, desc: '藤蔓喜歡沿著白色鐵藝往上爬。', eff: '這座花圃生長 +8%，土壤乾得慢 10%', grow: 1.08, dry: 0.9 },
  lantern: { name: '月光提燈', price: 260, desc: '夜裡替花兒留一盞月亮。', eff: '黃昏與夜晚時這座花圃生長 +25%', dark: 1.25 },
};

// 配方索引
const key2 = (a, b) => (a < b ? a + '+' + b : b + '+' + a);
const CROSS = {}, OMEN = {}, MUT = {}; for (const s of SPECIES) { if (s.vol === 2) CROSS[key2(...s.par)] = s.id; if (s.vol === 3) OMEN[s.base] = s.id; if (s.vol === 4) (MUT[s.base] ||= []).push(s.id); }
export const crossOf = (a, b) => CROSS[key2(a, b)] || null, omenOf = (id) => OMEN[id] || null, mutsOf = (id) => MUT[id] || [];
// 這種花還能變成什麼（給圖鑑的「可以試試」）
export function usesOf(id) { const o = []; for (const s of SPECIES) { if (s.par && s.par.includes(id)) o.push({ id: s.id, kind: 'cross', with: s.par[0] === id ? s.par[1] : s.par[0] }); else if (s.base === id) o.push({ id: s.id, kind: s.vol === 3 ? 'omen' : 'mut' }); } return o; }
export const seedCoins = (id) => BY_ID[id].price || 0;
export const VOL = [null, { t: '第一輯', n: '日常花種', d: '用露水幣在種子袋購買，是整座花園的起點。' }, { t: '第二輯', n: '鄰居配種', d: '在戶外花圃把兩種親本種在相鄰兩格，同時盛開時就有機會結出新種子。' }, { t: '第三輯', n: '天氣、日夜與造景', d: '在特定的天氣、時刻或造景旁照料盛開的花，會觸發特殊綻放或伴生。' }, { t: '第四輯', n: '微氣候變異', d: '在玻璃花房把燈光、溫度、霧氣調到剛剛好，細心培育 8～12 小時。' }];
export const CUT_COINS = [0, 9, 22, 28, 55], DEW_COINS = [0, 3, 5, 6, 10], FIND_COINS = [0, 10, 25, 35, 60];
export const WET_LIMIT = 0.55, DRY_LIMIT = 0.15;

const h32 = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
// 自動天空：跟著使用者電腦的時間走；天氣每 3 小時換一次，冬天才比較常下雪
export function autoPhase(t) { const d = new Date(t), h = d.getHours() + d.getMinutes() / 60; return h < 5 ? 'night' : h < 7.5 ? 'dawn' : h < 17 ? 'day' : h < 19 ? 'dusk' : 'night'; }
export function autoWeather(t) {
  const slot = Math.floor(t / (3 * HOUR)), m = new Date(t).getMonth(), win = m === 11 || m < 2, pick = (k) => { const r = h32(k) * 100, W = win ? [['sunny', 36], ['cloudy', 18], ['rain', 10], ['wind', 9], ['fog', 8], ['snow', 15], ['rainbow', 4]] : [['sunny', 40], ['cloudy', 18], ['rain', 15], ['wind', 11], ['fog', 8], ['snow', 2], ['rainbow', 6]]; let a = 0; for (const [n, w] of W) { a += w; if (r < a) return n; } return 'sunny'; };
  const w = pick(slot); return pick(slot - 1) === 'rain' && w === 'sunny' && h32(slot + 77) < 0.55 ? 'rainbow' : w;
}
export function omenHolds(sp, sky, hasDecor) { const c = sp.cond; if (c.phase && !c.phase.includes(sky.phase)) return false; if (c.weather && !c.weather.includes(sky.weather)) return false; if (c.decor && !hasDecor(c.decor)) return false; return true; }
export const climMatch = (sp, k) => (sp.clim.light === k.light ? 1 : 0) + (sp.clim.temp === k.temp ? 1 : 0) + (sp.clim.mist === k.mist ? 1 : 0);
export const stageOf = (g) => (g >= 1 ? 4 : g >= 0.75 ? 3 : g >= 0.5 ? 2 : g >= 0.25 ? 1 : 0);
export function fmtHours(h) { if (!isFinite(h)) return '—'; const m = Math.max(1, Math.round(h * 60)); if (m < 60) return m + ' 分鐘'; const H = Math.floor(m / 60), q = Math.round((m % 60) / 10) * 10; return q === 0 ? H + ' 小時' : q === 60 ? H + 1 + ' 小時' : H + ' 小時 ' + q + ' 分'; }
