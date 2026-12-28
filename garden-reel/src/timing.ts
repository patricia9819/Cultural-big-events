// 全片時間表（秒）。剪接點都落在音樂的拍子上；要和 scene/shots/ 裡每一幕的 from、dur 一致（scene/render.cjs 會檢查）
export const FPS = 60;
export const SECONDS = 29.9;
// grade：白天的遠景和花房裡顏色偏淡，稍微加一點對比和彩度；from～to 秒之間慢慢加上去
export type Grade = {
  from: number;
  to: number;
  brightness: number;
  contrast: number;
  saturate: number;
};
export type Cut = {
  id: string;
  name: string;
  from: number;
  to: number;
  fadeIn?: number;
  grade?: Grade;
};
const DAY = { brightness: 0.94, contrast: 1.14, saturate: 1.18 };
const GLASSHOUSE = { brightness: 0.95, contrast: 1.11, saturate: 1.14 };
export const CUTS: Cut[] = [
  {
    id: "open",
    name: "清晨的蝴蝶，花園像立體書一樣立起來",
    from: 0,
    to: 4.47,
    grade: { from: 1.5, to: 2.6, ...DAY },
  },
  { id: "fount", name: "噴泉噴起來，蝴蝶翅膀掃過鏡頭", from: 4.47, to: 5.74 },
  { id: "grow", name: "澆水、冒芽、開滿一整片", from: 5.74, to: 8.34 },
  { id: "bloom", name: "一朵晨霧玫瑰從花苞開到盛放", from: 8.34, to: 10.84 },
  {
    id: "magic",
    name: "孔雀、摺扇、摩天輪、飛馬四朵幻想花",
    from: 10.84,
    to: 13.41,
  },
  {
    id: "breed",
    name: "配種，再一路飛進玻璃花房",
    from: 13.41,
    to: 21.26,
    grade: { from: 18.7, to: 19.6, ...GLASSHOUSE },
  },
  {
    id: "night",
    name: "小動物客人、入夜、飛馬星座、標題",
    from: 21.26,
    to: SECONDS,
    fadeIn: 0.36,
  },
];
export const frameOf = (s: number, fps: number) => Math.ceil(s * fps - 1e-6);
