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

// 造景小物：放在花圃後方的草地上，會影響最近的那座花圃。效果的鍵：
// grow 生長、day 白天、dark 黃昏與夜晚、dawn 清晨、clear 晴朗的夜、rain 雨天、mist 薄霧與雨天、snow 飄雪、wind 微風、air 微風與彩虹、baby 小苗、bud 花苞、
// guard 雨雪不減速、dry 乾燥速度、dew 露水幣、dewt 露水間隔、cut 採收露水幣、luck 多得種子、bee 配種、windbee 微風配種、omen 特殊綻放、mail 每日禮物
export const DECOR_CAT = { all: '全部', water: '水景雕像', animal: '小動物', house: '小屋花架', tea: '午後時光', sky: '燈光天空' };
export const DECOR = {
  pinwheel: { cat: 'sky', name: '紙風車花束', price: 80, desc: '風把陽光轉進花圃，花兒長得更快一些。', eff: '這座花圃生長 +12%', grow: 1.12 },
  bunny: { cat: 'animal', name: '抱花石兔', price: 90, desc: '牠會悄悄把露水推到花瓣上。', eff: '這座花圃的露水幣 +50%', dew: 1.5 },
  mailbox: { cat: 'house', name: '花信信箱', price: 110, desc: '收到的信都是花瓣寫的，郵票是一片小葉子。', eff: '每天的小禮物多 10 枚露水幣', mail: 10 },
  birdbath: { cat: 'water', name: '石雕鳥浴盆', price: 120, desc: '小鳥戲水濺起的水珠，讓四周總是潤潤的。', eff: '這座花圃土壤乾得慢 25%', dry: 0.75 },
  hedgehog: { cat: 'animal', name: '刺蝟一家', price: 130, desc: '媽媽走在前面，兩個小的抱著草莓跟在後頭。', eff: '這座花圃土壤乾得慢 12%', dry: 0.88 },
  weathercock: { cat: 'sky', name: '公雞風向儀', price: 140, desc: '風往哪裡走，花粉就往哪裡飛。', eff: '微風時這座花圃配種機率 ×1.8', windbee: 1.8 },
  sundial: { cat: 'sky', name: '太陽日晷', price: 150, desc: '金色晷針追著太陽走，白天的時光格外飽滿。', eff: '白天時這座花圃生長 +20%', day: 1.2 },
  skep: { cat: 'house', name: '草編蜂箱', price: 160, desc: '圓滾滾的蜜蜂在花間替花粉搬家。', eff: '這座花圃配種機率 ×1.5', bee: 1.5 },
  birdcage: { cat: 'house', name: '鳥籠花架', price: 170, desc: '籠門一直開著，小鳥只是喜歡住在花裡。', eff: '清晨時這座花圃生長 +25%', dawn: 1.25 },
  frogprince: { cat: 'animal', name: '青蛙王子', price: 170, desc: '他戴好王冠，等一場雨，也等一個吻。', eff: '下雨天這座花圃生長 +35%', rain: 1.35 },
  streetlamp: { cat: 'sky', name: '維多利亞街燈', price: 180, desc: '天色一暗就自己亮起來，兩邊還掛著花籃。', eff: '黃昏與夜晚時這座花圃生長 +15%', dark: 1.15 },
  swan: { cat: 'animal', name: '天鵝花盆', price: 190, desc: '用翅膀圍成花盆，把小苗護在懷裡。', eff: '這座花圃的小苗在 50% 以前長得快 25%', baby: 1.25 },
  fairyring: { cat: 'house', name: '蘑菇仙子圈', price: 200, desc: '住在蘑菇裡的小仙子，喜歡把好運藏進花叢。', eff: '這座花圃採收時更容易多得一顆種子', luck: 0.35 },
  bicycle: { cat: 'tea', name: '花籃腳踏車', price: 200, desc: '前後都載滿了花，正要騎去市集。', eff: '採收這座花圃的花，露水幣 +20%', cut: 1.2 },
  arch: { cat: 'house', name: '鍛鐵玫瑰花架', price: 220, desc: '藤蔓喜歡沿著白色鐵藝往上爬。', eff: '這座花圃生長 +8%，土壤乾得慢 10%', grow: 1.08, dry: 0.9 },
  flowercart: { cat: 'house', name: '條紋花車', price: 220, desc: '每天早上第一個到市集的那一臺。', eff: '這座花圃採收時容易多得一顆種子', luck: 0.25 },
  teatable: { cat: 'tea', name: '下午茶桌', price: 240, desc: '三層點心架、熱紅茶，還多擺了一張椅子。', eff: '採收這座花圃的花，露水幣 +30%', cut: 1.3 },
  lantern: { cat: 'sky', name: '月光提燈', price: 260, desc: '夜裡替花兒留一盞月亮。', eff: '黃昏與夜晚時這座花圃生長 +25%', dark: 1.25 },
  swing: { cat: 'tea', name: '花藤鞦韆', price: 260, desc: '風坐了上去，輕輕盪了一個下午。', eff: '這座花圃的露水幣 +30%', dew: 1.3 },
  snowglobe: { cat: 'sky', name: '雪花水晶球', price: 260, desc: '裡面一年四季都在下雪，外面的花就不怕冷了。', eff: '飄雪時這座花圃生長 +40%', snow: 1.4 },
  mushhouse: { cat: 'house', name: '蘑菇小屋', price: 280, desc: '煙囪冒煙的時候，就是有人在煮湯。', eff: '薄霧與雨天時這座花圃生長 +25%', mist: 1.25 },
  musicbox: { cat: 'tea', name: '芭蕾音樂盒', price: 280, desc: '盒蓋一打開，小舞者就會轉圈圈。', eff: '這座花圃的特殊綻放快 40%', omen: 1.4 },
  airballoon: { cat: 'sky', name: '紙雕熱氣球', price: 300, desc: '綁著一條繩子，每天都想飛高一點點。', eff: '微風與彩虹時這座花圃生長 +30%', air: 1.3 },
  angel: { cat: 'water', name: '祈禱天使', price: 300, desc: '張開翅膀，替花圃擋住冷雨和雪。', eff: '雨天與下雪時，這座花圃不會長得比較慢', guard: 1 },
  telescope: { cat: 'sky', name: '黃銅望遠鏡', price: 320, desc: '對準一朵花，也能看見一整片星空。', eff: '晴朗的夜裡這座花圃生長 +35%', clear: 1.35 },
  wishwell: { cat: 'water', name: '許願井', price: 330, desc: '丟一枚露水幣下去，會聽見很小聲的「收到」。', eff: '這座花圃的金色露水早 30% 出現', dewt: 0.7 },
  deer: { cat: 'animal', name: '花角小鹿', price: 340, desc: '角上開滿了花，所以走路特別小心。', eff: '這座花圃的花苞長得快 30%', bud: 1.3 },
  pond: { cat: 'water', name: '錦鯉池塘', price: 360, desc: '三隻錦鯉、一座小橋，水面映著花影。', eff: '這座花圃土壤乾得慢 35%', dry: 0.65 },
  piano: { cat: 'tea', name: '白色小鋼琴', price: 380, desc: '琴蓋裡長出了花，每個音都有香味。', eff: '這座花圃配種機率 ×1.35', bee: 1.35 },
  windmill: { cat: 'house', name: '荷蘭風車', price: 400, desc: '風車轉呀轉，磨的是陽光。', eff: '這座花圃生長 +5%，微風時再 +30%', grow: 1.05, wind: 1.3 },
  gazebo: { cat: 'house', name: '白色小涼亭', price: 420, desc: '藤蔓替它蓋了屋頂，剛好坐得下一個下午。', eff: '這座花圃生長 +10%，土壤乾得慢 15%', grow: 1.1, dry: 0.85 },
  carousel: { cat: 'tea', name: '旋轉木馬', price: 480, desc: '四匹小馬繞著燈光轉，永遠不會頭暈。', eff: '這座花圃生長 +15%', grow: 1.15 },
};
export { DECOR_N, SPOTS, bedAt, bedSpots, spotBed } from './lawn.js';
export const DECOR_CAP = 1.6;
// 造景讓生長快多少（多件相乘，最多 ×1.6）
export function decoGrow(D, sky, g = 0) {
  let k = 1; const { phase: p, weather: w } = sky; for (const id of D) { const d = DECOR[id]; if (!d) continue; const on = { grow: 1, day: p === 'day', dark: p === 'dusk' || p === 'night', dawn: p === 'dawn', clear: p === 'night' && w === 'sunny', rain: w === 'rain', mist: w === 'fog' || w === 'rain', snow: w === 'snow', wind: w === 'wind', air: w === 'wind' || w === 'rainbow', baby: g < 0.5, bud: g >= 0.75 }; for (const q in on) if (on[q] && d[q]) k *= d[q]; }
  return Math.min(DECOR_CAP, k);
}
// 澆水壺的外觀（只換樣子和水花，和能澆多少無關）
export const SKIN = {
  rose: { name: '玫瑰瓷壺', price: 0, desc: '金邊骨瓷，畫滿了庭園玫瑰，水裡飄著花瓣。' },
  mint: { name: '薄荷小壺', price: 0, desc: '陪你種下第一朵花的那一把。' },
  shell: { name: '貝殼珍珠壺', price: 80, desc: '從海邊帶回來的，倒出來的水有珍珠光。' },
  swan: { name: '天鵝壺', price: 120, desc: '彎彎的脖子就是壺嘴，低頭的時候最優雅。' },
  star: { name: '星月琉璃壺', price: 160, desc: '裝著一小片夜空，水滴落下來像流星。' },
  elephant: { name: '小象壺', price: 200, desc: '用鼻子澆花，澆完會冒出小愛心。' },
};

// 配方索引
const key2 = (a, b) => (a < b ? a + '+' + b : b + '+' + a);
const CROSS = {}, OMEN = {}, MUT = {}; for (const s of SPECIES) { if (s.par) CROSS[key2(...s.par)] = s.id; else if (s.cond) (OMEN[s.base] ||= []).push(s.id); else if (s.clim) (MUT[s.base] ||= []).push(s.id); }
export const crossOf = (a, b) => CROSS[key2(a, b)] || null, omensOf = (id) => OMEN[id] || [], mutsOf = (id) => MUT[id] || [];
// 第六輯：做到某件事就會收到一封信（和一顆種子）
export const SECRETS = SPECIES.filter((s) => s.secret);
// 這種花還能變成什麼（給圖鑑的「可以試試」）
export function usesOf(id) { const o = []; for (const s of SPECIES) { if (s.par && s.par.includes(id)) o.push({ id: s.id, kind: 'cross', with: s.par[0] === id ? s.par[1] : s.par[0] }); else if (s.base === id) o.push({ id: s.id, kind: s.vol === 6 ? 'hidden' : s.cond ? 'omen' : 'mut' }); } return o; }
export const seedCoins = (id) => BY_ID[id].price || 0;
export const VOL = [null, { t: '第一輯', n: '日常花種', d: '用露水幣在種子袋購買，是整座花園的起點。' }, { t: '第二輯', n: '鄰居配種', d: '在戶外花圃把兩種親本種在相鄰兩格，同時盛開時就有機會結出新種子。' }, { t: '第三輯', n: '天氣、日夜與造景', d: '在特定的天氣、時刻或造景旁照料盛開的花，會觸發特殊綻放或伴生。' }, { t: '第四輯', n: '微氣候變異', d: '在玻璃花房把燈光、溫度、霧氣調到剛剛好，細心培育 8～12 小時。' }, { t: '第五輯', n: '再次相遇', d: '拿配種得到的花再配一次。親本越特別，遇見的花越少見。' }, { t: '第六輯', n: '隱藏花朵', d: '花譜上找不到的花，每一朵都只留下一句謎語。' }, { t: '第七輯', n: '客人的伴手禮', d: '來作客的小動物會帶來家鄉的種子。打招呼、送牠喜歡的花，集滿四顆心就會收到。' }, { t: '第八輯', n: '星星的種子', d: '晴朗的夜裡抬頭看看，把星星連成星座，就會收到星星寄來的種子。' }, { t: '第九輯', n: '夢境混種', d: '拿客人和星星帶來的花再配種、再放進花房，會開出只在夢裡見過的花。' }];
export const CUT_COINS = [0, 9, 22, 28, 55, 36, 66, 44, 54, 72], DEW_COINS = [0, 3, 5, 6, 10, 7, 12, 8, 10, 13], FIND_COINS = [0, 10, 25, 35, 60, 45, 80, 50, 60, 90];
export const WET_LIMIT = 0.55, DRY_LIMIT = 0.15;

const h32 = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
// 自動天空：跟著使用者電腦的時間走；天氣每 3 小時換一次，冬天才比較常下雪
export function autoPhase(t) { const d = new Date(t), h = d.getHours() + d.getMinutes() / 60; return h < 5 ? 'night' : h < 7.5 ? 'dawn' : h < 17 ? 'day' : h < 19 ? 'dusk' : 'night'; }
export function autoWeather(t) {
  const slot = Math.floor(t / (3 * HOUR)), m = new Date(t).getMonth(), win = m === 11 || m < 2, pick = (k) => { const r = h32(k) * 100, W = win ? [['sunny', 36], ['cloudy', 18], ['rain', 10], ['wind', 9], ['fog', 8], ['snow', 15], ['rainbow', 4]] : [['sunny', 40], ['cloudy', 18], ['rain', 15], ['wind', 11], ['fog', 8], ['snow', 2], ['rainbow', 6]]; let a = 0; for (const [n, w] of W) { a += w; if (r < a) return n; } return 'sunny'; };
  const w = pick(slot); return pick(slot - 1) === 'rain' && w === 'sunny' && h32(slot + 77) < 0.55 ? 'rainbow' : w;
}
// 特殊綻放的條件。x 是天空以外的狀況：{ has(造景), month, song 聽過幾秒配樂, days 來過幾天, full 同一座花圃裡盛開的同種花 }
export function omenHolds(sp, sky, x) {
  const c = sp.cond; if (c.or && c.or.month === x.month) return true; if (c.phase && !c.phase.includes(sky.phase)) return false; if (c.weather && !c.weather.includes(sky.weather)) return false; if (c.decor && !x.has(c.decor)) return false;
  if (c.music && !(x.song >= c.music)) return false; if (c.days && !(x.days >= c.days)) return false; if (c.full && !(x.full >= c.full)) return false; return true;
}
// 只要做到一次就一直成立的條件：遇見過之後就不再觸發，免得想留著的花也跟著變
export const omenOnce = (sp) => !!(sp.cond.music || sp.cond.days || sp.cond.full);
export const climMatch = (sp, k) => (sp.clim.light === k.light ? 1 : 0) + (sp.clim.temp === k.temp ? 1 : 0) + (sp.clim.mist === k.mist ? 1 : 0);
export const stageOf = (g) => (g >= 1 ? 4 : g >= 0.75 ? 3 : g >= 0.5 ? 2 : g >= 0.25 ? 1 : 0);
export function fmtHours(h) { if (!isFinite(h)) return '—'; const m = Math.max(1, Math.round(h * 60)); if (m < 60) return m + ' 分鐘'; const H = Math.floor(m / 60), q = Math.round((m % 60) / 10) * 10; return q === 0 ? H + ' 小時' : q === 60 ? H + 1 + ' 小時' : H + ' 小時 ' + q + ' 分'; }
