// 仰望星空：十個星座。s 是星星 [左右, 上下, 視星等]，由真實的赤經赤緯投影而來（有幾個轉正了，比較好認）；l 是要連起來的線
const HOUR = 3600e3;
export const STARS = {
  bear: {
    name: '小熊座', en: 'Ursa Minor', seed: 'compassrose', hint: '有一隻小熊舉高了手，手上的線繫著一顆不會動的星星。',
    story: '線的盡頭就是北極星。別的星星整夜繞著它轉，它只負責待在原地，讓大家找得到方向。',
    letter: '「我不太會說話，只會待在北邊。要是哪天你忘了路，抬頭就好。」',
    s: [[1, 0.71, 2], [0.49, 0.63, 4.4], [-0.07, 0.41, 4.2], [-0.45, -0.11, 4.3], [-0.79, 0.01, 4.9], [-1, -0.67, 3], [-0.59, -0.71, 2.1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]],
  },
  bootes: {
    name: '牧夫座', en: 'Boötes', seed: 'kite', hint: '一只風箏飛得好高，線頭繫在一顆橘色的星星上。',
    story: '橘色的那顆是大角星，春天的夜裡數它最亮。古時候的人看見一位牧人，我們看見一只風箏。',
    letter: '「線不用拉得太緊，我記得回來的路。」',
    s: [[0.29, -0.58, -0.05], [-0.21, 0, 2.4], [-0.67, 0.48, 3.5], [-0.43, 1, 3.5], [0, 0.83, 3], [0.01, 0.24, 3.6], [0.67, -0.62, 2.7], [-0.15, -1, 3.8]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [0, 7]],
  },
  lyra: {
    name: '天琴座', en: 'Lyra', seed: 'lyre', hint: '夏天最亮的那顆星，掛在一把琴的最上面。',
    story: '最亮的那顆是織女星。傳說這把琴一響，連河水和石頭都會停下來聽。',
    letter: '「風經過的時候，弦會自己響。你聽，剛剛那一聲是給你的。」',
    s: [[0.32, 0.95, 0], [-0.13, 1, 4.6], [0.08, 0.49, 4.3], [-0.32, 0.12, 4.3], [-0.1, -1, 3.3], [0.27, -0.64, 3.5]], l: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2]],
  },
  teapot: {
    name: '人馬座', en: 'Sagittarius', seed: 'teapot', hint: '夏天的南方，有人把茶壺放在銀河旁邊。',
    story: '人馬座裡藏著一只茶壺，銀河就從壺嘴飄出來，像熱騰騰的蒸氣。順著那個方向看過去，是銀河的中心。',
    letter: '「水剛剛滾。不急著走的話，坐一下吧。」',
    s: [[1, 0.22, 3], [0.5, 0.09, 2.7], [0.72, -0.58, 1.8], [-0.01, 0.58, 2.8], [-0.43, 0.09, 3.2], [-0.77, 0.02, 2], [-1, -0.36, 3.3], [-0.7, -0.57, 2.6]], l: [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [1, 4], [4, 5], [5, 6], [6, 7], [7, 4], [7, 2]],
  },
  leo: {
    name: '獅子座', en: 'Leo', seed: 'lionmane', hint: '一個左右相反的問號，底下趴著一隻大貓。',
    story: '左右相反的問號是牠的鬃毛，最亮的那顆叫軒轅十四。春天一到，牠就翻過屋頂來打盹。',
    letter: '「吼。」（翻譯：你今天也很勇敢。）',
    s: [[0.68, -0.48, 1.4], [0.68, -0.15, 3.5], [0.48, 0.04, 2], [0.52, 0.28, 3.4], [0.88, 0.48, 3.9], [1, 0.34, 3], [-0.37, 0.11, 2.6], [-0.4, -0.23, 3.3], [-1, -0.25, 2.1]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [2, 6], [6, 8], [8, 7], [7, 0], [6, 7]],
  },
  pleiades: {
    name: '昴宿星團', en: 'Pleiades', seed: 'pleiades', hint: '一小群擠在一起的星星，像七個手牽著手的姊妹。',
    story: '她們住在金牛座的背上。眼睛好的人可以數到六、七顆，其實那裡有一千多顆，都還很年輕。',
    letter: '「我們吵過架，可是從來沒有走散過。」',
    s: [[-1, -0.31, 3.6], [-0.23, -0.21, 2.9], [0.3, -0.52, 4.2], [0.97, -0.19, 3.7], [1, 0.16, 5.4], [0.81, 0.52, 4.3], [0.53, 0.32, 3.9]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1]],
  },
  cetus: {
    name: '鯨魚座', en: 'Cetus', seed: 'whale', hint: '秋天的海在天上，有一條尾巴翹得高高的。',
    story: '牠身上有一顆會呼吸的星星，叫芻藁增二，大約每十一個月亮一次，再慢慢暗下去，像在換氣。',
    letter: '「我唱歌很慢，可能要好幾年你才聽得到。先給你這個。」',
    s: [[1, -0.25, 3.6], [0.67, -0.7, 2], [0.36, -0.29, 3.5], [0.18, -0.18, 3.6], [-0.15, -0.28, 3.7], [-0.06, -0.55, 3.5], [-0.47, 0.06, 3], [-0.76, 0.36, 3.5], [-1, 0.41, 2.5], [-0.97, 0.65, 4.7], [-0.79, 0.7, 4.3], [-0.58, 0.61, 4.3]], l: [[0, 2], [2, 3], [3, 4], [0, 1], [1, 5], [5, 4], [4, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 7]],
  },
  pegasus: {
    name: '飛馬座', en: 'Pegasus', seed: 'pegasus', hint: '秋天的天空有一扇四方形的窗，誰從那裡飛出來了？',
    story: '四顆星星圍成大大的四方形，是牠的身體。其中一顆是向仙女座借的，牠每晚都記得還。',
    letter: '「別擔心掉下來。你的背後也有翅膀，只是平常收著。」',
    s: [[0.08, 0.17, 2.5], [0.04, -0.52, 2.4], [0.83, -0.66, 2.1], [1, 0.11, 2.8], [-0.22, 0.41, 3.4], [-0.65, 0.66, 3.5], [-1, 0.44, 2.4], [-0.2, -0.63, 2.9], [-0.16, -0.27, 3.9], [-0.64, -0.38, 3.8], [-0.91, -0.42, 4.1]], l: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [4, 5], [5, 6], [1, 7], [1, 8], [8, 9], [9, 10]],
  },
  mono: {
    name: '麒麟座', en: 'Monoceros', seed: 'unicorn', hint: '冬天的銀河裡有一隻很害羞的動物，頭上有一支角。',
    story: '這個星座的原名就是「獨角獸」。牠的星星都很暗，要等你的眼睛習慣了黑夜，才肯走出來。',
    letter: '「你等了我這麼久，我就相信你會好好種它。」',
    s: [[0.55, 0.68, 4.7], [0.69, 0.5, 4.5], [0.84, 0.31, 4.4], [0.43, 0.16, 4.5], [0.02, -0.04, 4.2], [0.76, -0.49, 3.7], [1, -0.44, 4], [-1, -0.22, 4.4], [-0.49, -0.68, 3.9]], l: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [4, 7], [7, 8]],
  },
  virgo: {
    name: '室女座', en: 'Virgo', seed: 'spica', hint: '春天的夜裡，一個女孩抱著麥穗站在天上。',
    story: '她手上最亮的那顆叫角宿一，名字的意思就是麥穗。農人看見她升起來，就知道該下田了。',
    letter: '「慢慢來。我在這裡站了幾千年，也還在等下一次收成。」',
    s: [[0.48, -0.12, 1], [0.24, 0.06, 4.4], [0.09, 0.38, 2.7], [0.07, 0.63, 3.9], [-0.02, 1, 3.6], [-0.14, 0.24, 3.4], [-0.48, 0.2, 2.8], [0.01, -0.19, 3.4], [-0.11, -0.48, 4.3], [-0.16, -1, 3.7], [0.22, -0.67, 4.1], [0.19, -0.98, 3.9]], l: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [5, 7], [7, 0], [7, 8], [8, 9], [0, 10], [10, 11]],
  },
};
export const STAR_IDS = Object.keys(STARS), STAR_N = STAR_IDS.length;
// 在天空的哪個方向（度）：先看得到的在正前方，後來的往兩旁排開。ORDER 是由左到右的順序
export const GAP = 26, AZ = Object.fromEntries(STAR_IDS.map((id, i) => [id, (i % 2 ? -1 : 1) * (Math.floor(i / 2) + 0.5) * GAP])), ORDER = [...STAR_IDS].sort((a, b) => AZ[a] - AZ[b]);
// 有名字的星星
export const NAMES = { bear: { 0: '北極星' }, bootes: { 0: '大角星' }, lyra: { 0: '織女星' }, teapot: { 5: '斗宿四' }, leo: { 0: '軒轅十四', 8: '五帝座一' }, pleiades: { 1: '昴宿六' }, cetus: { 1: '土司空', 6: '芻藁增二' }, pegasus: { 0: '室宿一', 1: '室宿二', 2: '壁宿二', 3: '壁宿一', 6: '危宿三' }, virgo: { 0: '角宿一' }, mono: {} };
// OPEN 一開始看得到幾個、WAIT 連好一個之後要等多久雲才會散開、AHEAD 最多同時有幾個還沒連、WISHES 一天有幾次流星會實現願望
export const OPEN = 2, WAIT = 5 * HOUR, AHEAD = 2, WISHES = 3, WISH = 8;
export const starOf = (seed) => STAR_IDS.find((id) => STARS[id].seed === seed);
export const freshStars = () => ({ done: {}, link: {}, open: OPEN, next: 0, day: '', wish: 0 });
export function mendStars(q) {
  const d = freshStars(); if (!q || typeof q !== 'object') return d; for (const id of STAR_IDS) { if (q.done && +q.done[id]) d.done[id] = +q.done[id]; const L = q.link && q.link[id]; if (Array.isArray(L) && !d.done[id]) d.link[id] = [...new Set(L)].filter((k) => STARS[id].l[k]); }
  d.open = Math.max(OPEN, Math.min(STAR_N, Math.floor(+q.open) || 0)); d.next = +q.next || 0; d.day = String(q.day || ''); d.wish = Math.max(0, +q.wish || 0); return d;
}
const waiting = (q) => STAR_IDS.slice(0, q.open).filter((id) => !q.done[id]).length;
export const isOpen = (g, id) => STAR_IDS.indexOf(id) < g.s.star.open;
// 下一條還沒連的線：先找和星星 a 接在一起的
export const missing = (g, id, a = -1) => { const L = linksOf(g, id), M = STARS[id].l.map((_, k) => k).filter((k) => !L.includes(k)); return M.find((k) => STARS[id].l[k].includes(a)) ?? M.find((k) => STARS[id].l[k].some((v) => L.some((q) => STARS[id].l[q].includes(v)))) ?? M[0]; };
export const linksOf = (g, id) => (g.s.star.done[id] ? STARS[id].l.map((_, k) => k) : g.s.star.link[id] || []);
// 現在可以連的星座
export const ready = (g) => STAR_IDS.slice(0, g.s.star.open).filter((id) => !g.s.star.done[id]);
// 時間到了，雲就散開一片
export function drift(g, t) { const q = g.s.star; if (!q.next || t < q.next) return; q.next = 0; if (q.open < STAR_N && waiting(q) < AHEAD) { q.open++; g.emit('star', { id: STAR_IDS[q.open - 1] }); if (q.open < STAR_N && waiting(q) < AHEAD) q.next = t + WAIT; } }
// 從星星 a 連到 b。沒有這條線就回傳 null；連完最後一條會收到種子
export function join(g, id, a, b) {
  const q = g.s.star, S = STARS[id]; if (!S || !isOpen(g, id) || q.done[id]) return null; const k = S.l.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a)); if (k < 0) return null; const L = (q.link[id] ||= []); if (L.includes(k)) return { k, n: L.length, old: true }; L.push(k); g.did(); if (L.length < S.l.length) return { k, n: L.length };
  delete q.link[id]; q.done[id] = g.s.last; if (!q.next && q.open < STAR_N) q.next = g.s.last + WAIT; const first = !g.s.got[S.seed]; g.give(S.seed, 1); g.did(); return { k, n: S.l.length, done: true, seed: S.seed, first };
}
// 對流星許願：一天前三次有一點露水幣，偶爾掉下一顆已經認識的星星的種子
export function wish(g) {
  const q = g.s.star, d = new Date(g.s.last).toDateString(); if (q.day !== d) { q.day = d; q.wish = 0; } q.wish++; g.did(); if (q.wish > WISHES) return { coins: 0 }; const D = STAR_IDS.filter((id) => q.done[id]); if (D.length && g.rnd() < 0.16) { const seed = STARS[D[Math.floor(g.rnd() * D.length)]].seed; g.give(seed, 1); return { coins: 0, seed }; } g.s.coins += WISH; return { coins: WISH };
}
