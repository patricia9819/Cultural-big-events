// 由花卉資料產生 FLOWERS.md（圖鑑與配方）；資料改了就重跑：npm run guide
import { writeFileSync } from 'node:fs';
import { SPECIES, BY_ID } from '../src/flora/index.js';
import * as R from '../src/game/rules.js';
import { GUESTS, GUEST_IDS, SEED } from '../src/game/guests.js';
import { STARS, STAR_IDS } from '../src/game/stars.js';
import { RECIPE, WRAP, RIBBON } from '../src/game/bouquets.js';

const zh = (id) => BY_ID[id].zh, pad = (n) => String(n).padStart(2, '0'), esc = (t) => t.replace(/\|/g, '｜');
const HOW = {
  1: (s) => `種子袋購買，${s.price} 枚露水幣`,
  2: (s) => `${zh(s.par[0])} ＋ ${zh(s.par[1])}`,
  3: (s) => s.how,
  5: (s) => `${zh(s.par[0])} ＋ ${zh(s.par[1])}`,
  6: (s) => `${s.how}<br><small>圖鑑裡的謎語：${s.riddle}</small>`,
  4: (s) => `${zh(s.base)} ＋ ${R.LIGHT_NAME[s.clim.light]} ＋ ${R.TEMP_NAME[s.clim.temp]} ＋ ${R.MIST_NAME[s.clim.mist]}`,
  7: (s) => `${GUESTS[s.guest].name}的伴手禮`,
  8: (s) => `把${STARS[s.star].name}連起來`,
  9: (s) => (s.par ? `戶外花圃：${HOW[2](s)}` : s.clim ? `玻璃花房：${HOW[4](s)}` : s.how),
};
const TIME = { 1: (s) => `${s.hours} 小時`, 2: (s) => `${s.hours} 小時`, 3: (s) => `照料後約 ${s.need} 小時`, 4: (s) => `調對後約 ${Math.min(12, Math.max(8, s.hours))} 小時`, 5: (s) => `${s.hours} 小時`, 6: (s) => (s.secret ? `收到種子後 ${s.hours} 小時` : `照料後約 ${s.need} 小時`), 7: (s) => `${s.hours} 小時`, 8: (s) => `${s.hours} 小時`, 9: (s) => (s.clim ? TIME[4](s) : `${s.hours} 小時`) };
const COL = { 1: '取得方式', 2: '親本（種在相鄰兩格，同時盛開）', 3: '觸發條件', 4: '花房配方', 5: '親本（種在相鄰兩格，同時盛開）', 6: '怎麼遇見它', 7: '誰送的', 8: '誰寄來的', 9: '怎麼遇見它' };
const when = (G) => G.when.map((w) => { const p = (w.phase || []).map((k) => R.PHASE_NAME[k]).join('、'), q = (w.weather || []).map((k) => R.WEATHER_NAME[k]).join('或'); return p && q ? `${p}（${q}時）` : p || q || `擺了${R.DECOR[w.decor].name}`; }).join('，或');

let o = `# 花卉圖鑑與配方\n\n> 這份清單會透露所有配方。想自己慢慢發現的話，先別往下看，遊戲裡的圖鑑會給提示。\n\n每張圖由左到右是種子、25%、50%、75%、成花。這個檔案由 \`npm run guide\` 產生，請不要手動修改。\n`;
for (let v = 1; v < R.VOL.length; v++) {
  const L = SPECIES.filter((s) => s.vol === v); o += `\n## ${R.VOL[v].t}　${R.VOL[v].n}（${L.length} 種）\n\n${R.VOL[v].d}\n\n| 編號 | 五階段 | 名稱 | ${COL[v]} | 需要時間 | 花語 |\n|---|---|---|---|---|---|\n`;
  for (const s of L) o += `| ${pad(s.no)} | <img src="img/s/${s.id}.webp" width="300" alt="${s.zh}的五個階段"> | **${s.zh}**<br>${s.en}<br><i>${s.la}</i> | ${esc(HOW[v](s))} | ${TIME[v](s)} | ${esc(s.lang)} |\n`;
}
o += `\n## 花園客人\n\n花圃裡有花盛開時，小動物會來作客，最多同時兩位，一次待 2～3.5 小時。打招呼一顆心，把牠要的花湊齊再一顆（四朵以上兩顆），送牠花束也一顆，每 ${SEED} 顆心會收到一顆種子。下雨、下雪時大多不出門。\n\n牠要的花大多是喜歡的那幾種；如果你都存夠了，也會想試試別的、你種得出來的花。\n\n| 客人 | 名字 | 什麼時候會來 | 喜歡的花 | 伴手禮 |\n|---|---|---|---|---|\n`; for (const id of GUEST_IDS) { const G = GUESTS[id]; o += `| <img src="img/g/${id}.webp" width="84" alt="${G.name}"> | **${G.name}**<br>${G.bio} | ${when(G)} | ${G.like.map(zh).join('、')} | ${zh(G.seed)} |\n`; }
const any = (a, n) => (Array.isArray(a) ? `${a.map(zh).join('／')} 任一種` : zh(a)) + ` ×${n}`, mix = (q) => (q.same ? `同一種花 ×${q.same}` : q.kinds ? `${q.kinds} 種不一樣的花` : q.pick ? `${q.pick[0].map(zh).join('、')}，任 ${q.pick[1]} 種` : q.need.map(([a, n]) => any(a, n)).join('<br>')), free = (o, u) => Object.values(o).map((w) => (w.at ? `${w.name}（${w.at} ${u}）` : w.name)).join('、');
o += `\n## 花束譜\n\n花束要 3～7 朵花。湊齊下面的花就會變成有名字的花束，多放別的花也可以。\n\n| 花束 | 需要的花 | 提示 |\n|---|---|---|\n`; for (const q of Object.values(RECIPE)) o += `| **${q.name}**<br>${q.line} | ${mix(q)} | ${q.hint} |\n`;
o += `\n- 包裝紙，看押花書有幾枚書籤：${free(WRAP, '枚')}\n- 緞帶，看包過幾種有名字的花束：${free(RIBBON, '種')}\n`;
o += `\n## 星座\n\n一開始看得到兩個。連好一個之後，大約五小時雲會再散開一片。\n\n| 星座 | 圖案的故事 | 星星 | 種子 |\n|---|---|---|---|\n`; for (const id of STAR_IDS) { const S = STARS[id]; o += `| **${S.name}**<br><i>${S.en}</i> | ${S.story} | ${S.s.length} 顆 | ${zh(S.seed)} |\n`; }
o += `\n## 造景的效果\n\n花圃後方的草地一共能擺 16 件造景，位置隨你喜歡，效果給離它最近的那座花圃。同一座花圃的生長加成最多 60%。\n\n| 造景 | 名稱 | 分類 | 價格 | 效果 |\n|---|---|---|---|---|\n`; for (const [id, d] of Object.entries(R.DECOR)) o += `| <img src="img/d/${id}.webp" width="96" alt="${d.name}"> | **${d.name}**<br>${d.desc} | ${R.DECOR_CAT[d.cat]} | ${d.price} | ${d.eff} |\n`;
o += `\n## 澆水壺的外觀\n\n只換樣子，不影響澆水量。買過就能隨時更換。\n\n| 外觀 | 名稱 | 價格 |\n|---|---|---|\n`; for (const [id, k] of Object.entries(R.SKIN)) o += `| <img src="img/c/${id}.webp" width="120" alt="${k.name}"> | **${k.name}**<br>${k.desc} | ${k.price || '一開始就有'} |\n`;
writeFileSync(new URL('../FLOWERS.md', import.meta.url), o); console.log('FLOWERS.md', SPECIES.length, '種');
