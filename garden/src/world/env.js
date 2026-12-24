// 天色與天氣：四個時段 × 七種天氣，所有光線參數都平滑過渡
import * as THREE from 'three';
import { U } from '../core/paper.js';
import { C, clamp, lerp, smooth } from '../core/util.js';

const v = (...a) => a;
// 每個時段的光（線性空間；太陽＋天空＋地面反光的總和約為 1，紙張才不會過曝）
const PH = {
  dawn: { sun: v(0.66, 0.52, 0.43), dir: v(0.86, 0.52, 0.42), din: v(-0.74, 0.86, 0.22), sky: v(0.44, 0.43, 0.52), gnd: v(0.33, 0.27, 0.27), fill: v(0.075, 0.065, 0.07), ao: v(0.5, 0.38, 0.46), top: C('#a9b9de'), mid: C('#ecd3df'), low: C('#ffe6d2'), fog: C('#f6dfd8'), dens: 0.0098, gfh: 0.5, gfd: 0.006, glow: 0.35, lamp: 0.25, star: 0.08, expo: 1.06, sh: v(1.02, 0.98, 1.05), hi: v(1.05, 1.0, 0.96), sat: 1.1, bloom: 0.42, thr: 0.92, vig: 0.2, con: 0.6, piv: 0.58 },
  day: { sun: v(0.68, 0.61, 0.52), dir: v(0.74, 0.92, 0.5), din: v(-0.62, 1.0, 0.3), sky: v(0.46, 0.49, 0.55), gnd: v(0.34, 0.3, 0.28), fill: v(0.08, 0.075, 0.075), ao: v(0.48, 0.4, 0.45), top: C('#a4c8e4'), mid: C('#d3e6ee'), low: C('#fbeee0'), fog: C('#e6e9ec'), dens: 0.0082, gfh: 0.5, gfd: 0, glow: 0.22, lamp: 0, star: 0, expo: 1.08, sh: v(1.0, 0.99, 1.04), hi: v(1.03, 1.005, 0.97), sat: 1.12, bloom: 0.32, thr: 0.95, vig: 0.17, con: 0.85, piv: 0.62 },
  dusk: { sun: v(0.74, 0.47, 0.33), dir: v(-0.84, 0.5, 0.46), din: v(-0.8, 0.8, 0.34), sky: v(0.4, 0.37, 0.5), gnd: v(0.33, 0.24, 0.27), fill: v(0.07, 0.055, 0.065), ao: v(0.48, 0.34, 0.48), top: C('#93a0cc'), mid: C('#e2bfce'), low: C('#ffd8b8'), fog: C('#efc6bf'), dens: 0.0098, gfh: 0.5, gfd: 0.003, glow: 0.6, lamp: 0.75, star: 0.2, expo: 1.05, sh: v(1.0, 0.96, 1.07), hi: v(1.06, 0.995, 0.94), sat: 1.03, bloom: 0.5, thr: 0.9, vig: 0.24, con: 0.6, piv: 0.52 },
  night: { sun: v(0.2, 0.23, 0.36), dir: v(-0.42, 0.9, 0.55), din: v(-0.55, 1.0, 0.42), sky: v(0.155, 0.17, 0.29), gnd: v(0.1, 0.09, 0.15), fill: v(0.03, 0.03, 0.045), ao: v(0.42, 0.36, 0.52), top: C('#3b426e'), mid: C('#666b97'), low: C('#a39bbf'), fog: C('#6e70a3'), dens: 0.0105, gfh: 0.5, gfd: 0.004, glow: 1.05, lamp: 1, star: 1, expo: 1.18, sh: v(0.97, 0.97, 1.09), hi: v(1.03, 1.0, 0.99), sat: 1.0, bloom: 0.85, thr: 0.72, vig: 0.3, con: 0.4, piv: 0.4 },
};
export const PHASES = ['dawn', 'day', 'dusk', 'night'], WEATHERS = ['sunny', 'cloudy', 'rain', 'fog', 'wind', 'snow', 'rainbow'];

const mul = (a, k) => a.map((x, i) => x * (Array.isArray(k) ? k[i] : k)), mx = (a, b, t) => a.map((x, i) => lerp(x, b[i], t)), grey = (a, t) => { const l = a[0] * 0.3 + a[1] * 0.59 + a[2] * 0.11; return a.map((x) => lerp(x, l, t)); };
// 天氣把時段的光再調整一次
function weather(p, w) {
  const o = { ...p, nite: p.star, wet: 0, snow: 0, rain: 0, snowfall: 0, petals: 0, bow: 0, wind: 1, cloud: 0.35, shOn: 1 }, night = p.star > 0.5, L = (k) => (night ? 1 - (1 - k) * 0.6 : k);
  if (w === 'sunny') { o.petals = 0.25; }
  if (w === 'cloudy') { o.sun = mul(grey(p.sun, 0.4), L(0.5)); o.sky = mul(p.sky, 1.16); o.gnd = mul(p.gnd, 1.05); for (const k of ['top', 'mid', 'low', 'fog']) o[k] = mx(grey(p[k], 0.42), night ? [0.13, 0.13, 0.2] : [0.76, 0.77, 0.8], 0.22); o.cloud = 1; o.dens = p.dens * 1.2; o.sat = p.sat * 0.96; o.shOn = 0.75; o.star = p.star * 0.3; }
  if (w === 'rain') { o.sun = mul(grey(p.sun, 0.55), L(0.28)); o.sky = mul(mx(p.sky, [p.sky[2] * 0.86, p.sky[2] * 0.94, p.sky[2]], 0.4), 1.1); for (const k of ['top', 'mid', 'low', 'fog']) o[k] = mul(mx(grey(p[k], 0.5), night ? [0.1, 0.11, 0.18] : [0.56, 0.62, 0.68], 0.4), 0.9); o.cloud = 1; o.dens = p.dens * 1.65; o.gfd = 0.006; o.wet = 1; o.rain = 1; o.wind = 1.3; o.sat = p.sat * 0.97; o.lamp = Math.max(p.lamp, 0.55); o.glow = Math.max(p.glow, 0.45); o.star = 0; }
  if (w === 'fog') { o.sun = mul(grey(p.sun, 0.35), L(0.42)); o.sky = mul(p.sky, 1.16); const f = night ? [0.24, 0.24, 0.38] : mul(mx(p.fog, [0.78, 0.81, 0.85], 0.6), 0.95); o.fog = f; o.low = mx(p.low, f, 0.8); o.mid = mx(p.mid, f, 0.62); o.top = mx(p.top, f, 0.35); o.dens = 0.03; o.gfh = 0.6; o.gfd = 0.034; o.cloud = 0.6; o.lamp = Math.max(p.lamp, 0.6); o.glow = Math.max(p.glow, 0.5); o.star = p.star * 0.25; o.wind = 0.6; }
  if (w === 'wind') { o.wind = 2.7; o.petals = 1; o.cloud = 0.7; o.dens = p.dens * 0.9; }
  if (w === 'snow') { o.sun = mul(mx(p.sun, grey(p.sun, 1), 0.45), L(0.55)); o.sky = mul(mx(p.sky, [p.sky[2] * 0.93, p.sky[2] * 0.97, p.sky[2]], 0.5), 1.16); o.gnd = mul(mx(p.gnd, p.sky, 0.5), 1.05); for (const k of ['top', 'mid', 'low', 'fog']) o[k] = mx(p[k], night ? [0.24, 0.26, 0.4] : [0.82, 0.86, 0.92], 0.5); o.snow = 1; o.snowfall = 1; o.dens = p.dens * 1.5; o.cloud = 0.9; o.lamp = Math.max(p.lamp, 0.4); o.wind = 0.8; }
  if (w === 'rainbow') { o.wet = 0.55; o.bow = 1; o.petals = 0.35; o.cloud = 0.55; o.sat = p.sat * 1.03; if (night) o.bow = 0.45; }
  return o;
}

export class Env {
  constructor(engine) { this.eng = engine; this.phase = 'day'; this.wx = 'sunny'; this.cur = weather(PH.day, 'sunny'); this.from = null; this.to = this.cur; this.k = 1; this.dur = 2.6; this.windT = 0; this.sunMoved = true; this.apply(); }
  set({ phase, weather: w }, instant = false) {
    phase = phase || this.phase; w = w || this.wx; if (phase === this.phase && w === this.wx && !instant) return false; this.phase = phase; this.wx = w;
    this.from = this.cur; this.to = weather(PH[phase], w); this.k = instant ? 1 : 0; if (instant) { this.cur = this.to; this.sunMoved = true; this.apply(); } return true;
  }
  get busy() { return this.k < 1; }
  update(dt, t) {
    if (this.k < 1) { this.k = Math.min(1, this.k + dt / this.dur); const e = smooth(0, 1, this.k), a = this.from, z = this.to, o = {}; for (const q in z) o[q] = Array.isArray(z[q]) ? mx(a[q], z[q], e) : lerp(a[q], z[q], e); if (this.k >= 1) Object.assign(o, z); this.cur = o; this.sunMoved = a.dir !== z.dir; this.apply(); }
    const c = this.cur, g = 0.62 + 0.38 * Math.sin(t * 0.31) * Math.sin(t * 0.17 + 1); U.uWind.value.set(0.019 * c.wind * g, 0.012 * c.wind * g, 0.85 + 0.35 * Math.min(c.wind, 2.4));
  }
  // 走進花房後，陽光改從左後方的玻璃屋頂斜斜灑下（din），窗格與花籃的影子才會完整落在右側的育苗桌和地磚上
  setHouse(h) { if (h === !!this.house) return; this.house = h; this.apply(); }
  apply() {
    const c = this.cur, e = this.eng, s = (u, a) => U[u].value.set(...a); U.uSunDir.value.set(...(this.house ? c.din : c.dir)).normalize(); s('uSunCol', c.sun); s('uSky', c.sky); s('uGnd', c.gnd); s('uFill', c.fill); s('uAoCol', c.ao); s('uFogCol', c.fog);
    U.uFog.value.set(c.dens, c.gfh, c.gfd, 0); U.uSnow.value = c.snow; U.uWet.value = c.wet; U.uGlow.value = c.glow;
    const g = e.grade; g.exposure = c.expo; g.shadow.set(...c.sh); g.high.set(...c.hi); g.sat = c.sat; g.bloom = c.bloom; g.thr = c.thr; g.vig = c.vig; g.con = c.con; g.piv = c.piv;
  }
}
