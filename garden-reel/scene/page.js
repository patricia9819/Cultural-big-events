// 算圖用的頁面：外面的程式告訴它要哪一幕、第幾秒，它就畫出那一格
import { Film } from './film.js';
import * as kit from './kit.js';
import { SHOTS } from './shots.js';
import { POP } from './popup.js';
import * as bloom from './bloom.js';
import * as parts from './parts.js';
const film = new Film(document.getElementById('c')); Object.assign(window, { film, kit, SHOTS, POP, bloom, parts, THREE: kit.THREE });
window.flush = () => { const g = film.eng.renderer.getContext(), px = new Uint8Array(4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); };
// 畫出第 t 秒。鏡頭和蝴蝶的移動由 smear.js 抹成動態模糊；翅膀貼著鏡頭掃過去這種動作，用 N > 1 在快門打開的時間裡畫 N 次再平均
const cv = document.getElementById('c'), acc = document.createElement('canvas');
window.frame = (t, N = 1, shutter = 1 / 60, q = 0.96) => {
  film.shutter = shutter / N; if (N <= 1) {
    film.seek(t); if (!film.cross) { film.render(); flush(); return cv.toDataURL('image/jpeg', q); }
    // 陰影的範圍正在換：舊的、新的各畫一張，照比例混起來
    const [a, b, k] = film.cross, g = ((acc.width = cv.width), (acc.height = cv.height), acc.getContext('2d')); [a, b].forEach((s, i) => { film.focus(...s); film.shadows(); film.render(true); flush(); g.globalAlpha = i ? k : 1; g.drawImage(cv, 0, 0); }); return acc.toDataURL('image/jpeg', q);
  }
  const W = cv.width, H = cv.height, sum = new Uint16Array(W * H * 4), g = ((acc.width = W), (acc.height = H), acc.getContext('2d', { willReadFrequently: true }));
  for (let i = 0; i < N; i++) { film.seek(Math.max(film.t, t + shutter * ((i + 0.5) / N - 0.5))); film.render(i > 0); flush(); g.drawImage(cv, 0, 0); const d = g.getImageData(0, 0, W, H).data; for (let k = 0; k < d.length; k++) sum[k] += d[k]; }
  const o = g.createImageData(W, H), h = N >> 1; for (let k = 0; k < sum.length; k++) o.data[k] = (sum[k] + h) / N; g.putImageData(o, 0, 0); return acc.toDataURL('image/jpeg', q);
};
window.done = true;
