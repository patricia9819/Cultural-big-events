// 依照 src/ui/songs.js 更新 garden/README.md 最後的曲目與授權表。用法：node tools/music/credits.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { SONGS, LICENSE } from '../../src/ui/songs.js';
const f = new URL('../../README.md', import.meta.url), s = readFileSync(f, 'utf8'), A = '<!-- 曲目開始 -->', B = '<!-- 曲目結束 -->';
const t = ['| 曲目 | 演奏 | 檔案 | 錄音來源與授權 |', '|---|---|---|---|', ...SONGS.map((x) => `| ${x.of}：${x.name} | ${x.by.join('、')} | \`${x.src}\` | [錄音來源](${x.page})・[${x.lic}](${LICENSE[x.lic]}) |`)].join('\n');
writeFileSync(f, s.slice(0, s.indexOf(A) + A.length) + '\n\n' + t + '\n\n' + s.slice(s.indexOf(B))); console.log(SONGS.length, '首', Math.round(SONGS.reduce((n, x) => n + x.sec, 0) / 6) / 10, '分鐘');
