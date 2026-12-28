// 灑在空中的小紙片：花瓣、愛心、摺紙星星、金粉、水滴。每一片的位置都用公式從時間直接算出來，
// 所以從任何一秒開始畫都一樣；它們是真的立體紙片，會跟著景深清楚或模糊，不會糊成一團白光
import { THREE, Batch, PAT, mat, LAYER, C, clamp, lerp, smooth, rng, V, PI, TAU, outBack, heartGeo } from './kit.js';
import { foldStar, drop } from '../../garden/src/flora/heads3.js';

const petalW = (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.92 + 0.05)), 0.7);
const GEO = {
  petal: () => { const b = new Batch(200); b.set({ trans: 0.8, glow: 0.45 }, () => b.petal({ phi: 0, L: 1, W: 0.46, r0: -0.5, prof: petalW, tilt: PI / 2, bend: -0.7, cup: 0.7, c0: '#f1e9e8', c1: '#ffffff', nu: 7, nv: 6, pat: PAT.para })); return b.geometry(); },
  heart: () => heartGeo(0.5, '#ffffff'),
  star: () => { const b = new Batch(200); b.set({ trans: 0.4, glow: 0.35, pat: 0 }, () => foldStar(b, 0.5, { n: 5, c: '#ffffff', c2: '#e9e2dc' })); return b.geometry(); },
  glint: () => { const b = new Batch(200); b.set({ trans: 0.5, glow: 0.95, pat: 0 }, () => foldStar(b, 0.5, { n: 4, k: 0.2, d: 0.12, c: '#ffffff', c2: '#fff4dc' })); return b.geometry(); },
  dust: () => { const b = new Batch(200); b.set({ pat: 0, glow: 0.7 }, () => b.ball(0, 0, 0, 0.5, '#ffffff', { nu: 4, nv: 8 })); return b.geometry(); },
  leaf: () => { const b = new Batch(200); b.set({ trans: 0.4 }, () => b.petal({ phi: 0, L: 1, W: 0.26, r0: -0.5, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.95 + 0.04)), 0.8), tilt: PI / 2, bend: 0.5, fold: 0.25, c0: '#d9dfd2', c1: '#ffffff', nu: 6, nv: 4, pat: PAT.vein })); return b.geometry(); },
  drop: () => { const b = new Batch(200); drop(b, 0, 0, 0, 0.42, '#d9eef6'); return b.geometry(); },
};
const cache = {}, M = new THREE.Matrix4(), P = V(0, 0, 0), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = V(1, 1, 1), Z = V(0, 0, 1), Y = V(0, 1, 0), col = new THREE.Color();
export class Bits {
  // kind：哪一種紙片；o.face：永遠面向鏡頭；o.vel：順著飛行方向（水滴）
  constructor(scene, kind, n = 200, o = {}) { this.o = o; this.L = []; this.n = n; this.m = new THREE.InstancedMesh(cache[kind] || (cache[kind] = GEO[kind]()), mat().fine, n); this.m.frustumCulled = false; if (o.shadow) this.m.layers.enable(LAYER.shadow); this.m.count = 0; this.m.setColorAt(0, col.setRGB(1, 1, 1)); scene.add(this.m); }
  add(p) { this.L.push({ g: 0, k: 0, life: 1, s: 0.02, a: 0, w: 0, sw: 0, sf: 2, ph: 0, inn: 0.12, hold: 0.62, ax: Y, ...p, c: C(p.c || '#ffffff') }); }
  // 從一點往四面八方灑。up：往上的比例；v：速度範圍；r：起點散開多少
  burst(t, c, n, o = {}, r = rng('burst' + t)) { for (let i = 0; i < n; i++) { const u = r.s(1), a = r() * TAU, q = Math.sqrt(1 - u * u), sp = r.r(...(o.v || [0.2, 0.6])), R = o.r || 0, f = o.flat ?? 1; const d = [q * Math.cos(a), (o.up ?? 0) + (1 - Math.abs(o.up ?? 0) * 0.5) * u * f, q * Math.sin(a)]; this.add({ t: t + r() * (o.spread || 0.05), p: [c[0] + d[0] * R, c[1] + d[1] * R, c[2] + d[2] * R], v: d.map((x) => x * sp), g: o.g ?? -0.35, k: o.k ?? 2.2, life: r.r(...(o.life || [1, 1.8])), s: r.r(...(o.s || [0.01, 0.02])), c: r.pick(o.c || ['#ffffff']), a: r() * TAU, w: r.s(o.w ?? 5), ax: V(r.s(1), r.s(1), r.s(1)).normalize(), sw: o.sw ?? 0.02, sf: r.r(1.4, 3), ph: r() * TAU, hold: o.hold ?? 0.62, inn: o.inn ?? 0.12 }); } return this; }
  at(t, cam) {
    let n = 0; if (this.o.face && cam) Q2.copy(cam.quaternion); for (const p of this.L) {
      const x = t - p.t; if (x <= 0 || x >= p.life || n >= this.n) continue; const ek = p.k ? (1 - Math.exp(-p.k * x)) / p.k : x, gy = p.k ? (p.g * (x - ek)) / p.k : 0.5 * p.g * x * x, sw = p.sw * Math.min(1, x * 1.5); P.set(p.p[0] + p.v[0] * ek + sw * Math.sin(x * p.sf + p.ph), p.p[1] + p.v[1] * ek + gy, p.p[2] + p.v[2] * ek + sw * Math.cos(x * p.sf * 0.8 + p.ph));
      const k = outBack(clamp(x / p.inn), 1.6) * (1 - smooth(p.hold, 1, x / p.life)), tw = p.tw ? 0.55 + 0.45 * Math.sin(x * p.tw + p.ph) : 1; S.setScalar(Math.max(1e-5, p.s * k * tw));
      if (this.o.face) Q.setFromAxisAngle(Z, p.a + p.w * x).premultiply(Q2); else if (this.o.vel) { const e = p.k ? Math.exp(-p.k * x) : 1; _d.set(-p.v[0] * e, -(p.v[1] * e + (p.k ? (p.g * (1 - e)) / p.k : p.g * x)), -p.v[2] * e).normalize(); Q.setFromUnitVectors(Y, _d); } else Q.setFromAxisAngle(p.ax, p.a + p.w * x);
      this.m.setMatrixAt(n, M.compose(P, Q, S)); this.m.setColorAt(n, col.setRGB(p.c[0], p.c[1], p.c[2])); n++;
    }
    this.m.count = n; this.m.visible = n > 0; this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = true; return this;
  }
}
const _d = V(0, 1, 0);
export const PASTEL = ['#f4b8c4', '#fbdbe0', '#fdeccb', '#d6c8ee', '#fffaf2', '#f8cdb9'], GOLDS = ['#fff0c8', '#ffe3a6', '#fff8e6', '#ffdfc9'], HEARTS = ['#f2a5b6', '#f6bf96', '#e9a6c6', '#f7c9d0'], WATER = ['#eaf7fb', '#d5edf6', '#ffffff', '#f3e8f6'];
void [lerp];
