// The whole film sits on one musical grid: 128.57 bpm at 60 fps is exactly 28 frames per beat.
export const FPS = 60;
export const BEAT = 28;
export const BEATS = 128;
export const beat = (b: number) => Math.round(b * BEAT);

export type Scene = { name: string; from: number; to: number };

// [from, to) in beats
export const STORY: Scene[] = [
  { name: "01 星期天翻成星期一", from: 0, to: 4 },
  { name: "02 公文堆成山", from: 4, to: 8 },
  { name: "03 杯子用杯底蓋章上班", from: 8, to: 14 },
  { name: "04 玩偶來找他", from: 14, to: 20 },
  { name: "05 一、二、三，拔！", from: 20, to: 24 },
  { name: "06 啵！", from: 24, to: 26.25 },
  { name: "07 海水淹沒辦公室", from: 26.25, to: 40 },
  { name: "08 一起潛下去", from: 40, to: 47 },
  { name: "09 剪紙", from: 47, to: 51.5 },
  { name: "10 像素", from: 51.5, to: 55.5 },
  { name: "11 積木", from: 55.5, to: 60 },
  { name: "12 普普漫畫", from: 60, to: 64 },
  { name: "13 針織", from: 64, to: 68 },
  { name: "14 原子筆塗鴉", from: 68, to: 71.5 },
  { name: "15 彩繪玻璃", from: 71.5, to: 76 },
  { name: "16 海底的燈", from: 76, to: 84 },
  { name: "17 一口氣衝回去", from: 84, to: 92 },
  { name: "18 跳出海面", from: 92, to: 100 },
  { name: "19 把海喝回杯子裡", from: 100, to: 108 },
  { name: "20 才過了一分鐘", from: 108, to: 112 },
  { name: "21 他在想什麼", from: 112, to: 128 },
];
