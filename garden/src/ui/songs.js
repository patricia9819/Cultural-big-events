// 配樂清單，照順序一首接一首。全部是真人演奏的錄音；整理的方法和授權說明在 tools/music/README.md
import { HARMONY } from './harmony.js';
const wiki = (f) => 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(f.replace(/ /g, '_'));
export const LICENSE = { 'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/deed.zh-hant', 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/deed.zh-hant' };
const SA2 = 'CC BY-SA 2.0', SA4 = 'CC BY-SA 4.0', WICHITA = ['小提琴 John Harrison', 'Wichita State University Chamber Players', '指揮 Robert Turizziani'];
// 檔名、作曲家、曲名、演奏者、授權、錄音來源
const L = [
  ['viv11', '韋瓦第', '四季〈春〉 第一樂章', WICHITA, SA4, 'Vivaldi - Four Seasons 1 Spring mvt 1 Allegro - John Harrison violin.oga'],
  ['czerny', '徹爾尼', '協奏二重奏 輪旋曲', ['長笛 Alex Murray', '鋼琴 Martha Goldstein'], SA2, 'Carl Czerny - Duo Concertante - 4. Rondo - Allegretto.ogg'],
  ['dvhum', '德弗札克', '幽默曲', ['中提琴 Elias Goldstein', '鋼琴 Monica Pavel'], SA2, 'Dvořák - Humoresque Op. 101 No. 7.ogg'],
  ['viv13', '韋瓦第', '四季〈春〉 第三樂章', WICHITA, SA4, 'Vivaldi - Four Seasons 1 Spring mvt 3 Allegro - John Harrison violin.oga'],
  ['nacht1', '莫札特', '弦樂小夜曲 第一樂章', ['Advent Chamber Orchestra'], SA2, 'Mozart - Eine kleine Nachtmusik - 1. Allegro.ogg'],
  ['fharp3', '莫札特', '長笛與豎琴協奏曲 第三樂章', ['長笛 Alexander Murray', '豎琴 Ann Yeung', 'Sinfonia da Camera', '指揮 Ian Hobson'], SA2, 'Mozart - Concerto for Flute and Harp - 3. Rondeau Allegro.ogg'],
  ['viv33', '韋瓦第', '四季〈秋〉 第三樂章', WICHITA, SA4, 'Vivaldi - Four Seasons 3 Autumn mvt 3 Allegro - John Harrison violin.oga'],
  ['czerny2', '徹爾尼', '協奏二重奏 詼諧曲', ['長笛 Alex Murray', '鋼琴 Martha Goldstein'], SA2, 'Carl Czerny - Duo Concertante - 2. Scherzo - Allegro Molto.ogg'],
];
export const SONGS = L.map(([id, of, name, by, lic, file]) => ({ id, of, name, by, lic, page: wiki(file), src: `music/${id}.mp3`, ...HARMONY[id] }));
