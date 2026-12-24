// 由花卉資料產生 FLOWERS.md（圖鑑與配方）；資料改了就重跑：npm run guide
import { writeFileSync } from 'node:fs';
import { SPECIES, BY_ID } from '../src/flora/index.js';
import * as R from '../src/game/rules.js';

const zh = (id) => BY_ID[id].zh, pad = (n) => String(n).padStart(2, '0'), esc = (t) => t.replace(/\|/g, '｜');
const HOW = {
  1: (s) => `種子袋購買，${s.price} 枚露水幣`,
  2: (s) => `${zh(s.par[0])} ＋ ${zh(s.par[1])}`,
  3: (s) => s.how,
  4: (s) => `${zh(s.base)} ＋ ${R.LIGHT_NAME[s.clim.light]} ＋ ${R.TEMP_NAME[s.clim.temp]} ＋ ${R.MIST_NAME[s.clim.mist]}`,
};
const TIME = { 1: (s) => `${s.hours} 小時`, 2: (s) => `${s.hours} 小時`, 3: (s) => `照料後約 ${s.need} 小時`, 4: (s) => `調對後約 ${Math.min(12, Math.max(8, s.hours))} 小時` };
const COL = { 1: '取得方式', 2: '親本（種在相鄰兩格，同時盛開）', 3: '觸發條件', 4: '花房配方' };

let o = `# 花卉圖鑑與配方\n\n> 這份清單會透露所有配方。想自己慢慢發現的話，先別往下看，遊戲裡的圖鑑會給提示。\n\n每張圖由左到右是種子、25%、50%、75%、成花。這個檔案由 \`npm run guide\` 產生，請不要手動修改。\n`;
for (let v = 1; v <= 4; v++) {
  const L = SPECIES.filter((s) => s.vol === v); o += `\n## ${R.VOL[v].t}　${R.VOL[v].n}（${L.length} 種）\n\n${R.VOL[v].d}\n\n| 編號 | 五階段 | 名稱 | ${COL[v]} | 需要時間 | 花語 |\n|---|---|---|---|---|---|\n`;
  for (const s of L) o += `| ${pad(s.no)} | <img src="img/s/${s.id}.webp" width="300" alt="${s.zh}的五個階段"> | **${s.zh}**<br>${s.en}<br><i>${s.la}</i> | ${esc(HOW[v](s))} | ${TIME[v](s)} | ${esc(s.lang)} |\n`;
}
o += `\n## 造景的效果\n\n每座花圃可以擺兩件造景。\n\n| 造景 | 價格 | 效果 |\n|---|---|---|\n`; for (const d of Object.values(R.DECOR)) o += `| ${d.name} | ${d.price} | ${d.eff} |\n`;
writeFileSync(new URL('../FLOWERS.md', import.meta.url), o); console.log('FLOWERS.md', SPECIES.length, '種');
