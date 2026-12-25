// 第五、六輯的花頭與特殊構件
import * as K from './kit.js';
import * as H from './heads.js';
const { P, PAT, G, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, M, T, RX, RY, RZ, S, path, wrapPath, stem, thread, bead, leaf, stamens, sepals, bell } = K;

// ---- 葉 ----
// 圓形／心形的葉面：gap = 葉柄處的缺口角度，lob/n = 裂片，cup = 碗狀深度，wav = 波浪邊；+Y 是葉面朝上的方向，缺口朝 −X
export function roundLeaf(b, o) {
  const R = o.R, gap = o.gap ?? 0.25, n = o.n || 7, lob = o.lob || 0, g = o.g || G.sage, c0 = C(g[0]), c1 = C(g[1]), ce = lighten(c1, 0.4), nu = o.nu || 5, nv = o.nv || 34, vk = o.vein ?? 0.55, hs = o.heart ?? 0;
  b.set({ trans: o.trans ?? 0.32, pat: o.pat || 0 }, () => b.surf(nu, nv, (u, v) => {
    const an = -PI + gap + v * (TAU - 2 * gap), edge = 1 + lob * Math.cos(an * n) + hs * Math.pow(Math.abs(an) / PI, 3), q = u * R * edge, ph = (an / PI) * n, vein = Math.pow(Math.abs(Math.cos(an * n / 2)), 40);
    const y = (o.cup || 0) * R * u * u + (o.wav || 0) * R * Math.sin(an * (o.wn || 5) + (o.ph || 0)) * u * u + (o.fold || 0) * R * Math.abs(Math.sin(an)) * u;
    let c = mix(c0, c1, Math.pow(u, 1.2)); c = mix(c, lighten(c1, 0.45), vein * vk * (1 - u * 0.55)); if (o.ring) c = mix(c, o.ring, smooth(0.12, 0.02, Math.abs(u - (o.ringAt ?? 0.62))) * (o.ringK ?? 0.6)); if (u > 0.985) c = mix(c, o.rim || ce, 0.75);
    return [Math.cos(an) * q, y, -Math.sin(an) * q, c, Math.sin(ph * 0.5), u];
  }));
}
// 帶葉柄的圓葉：f 是莖上的座標框
export function petiole(b, f, o, r) {
  b.at(f, () => b.at(M(RY(-(o.phi || 0)), RZ(-(o.tilt ?? 0.8))), () => {
    const p = path({ L: o.pl, arch: o.arch ?? 0.4, n: 5 }); stem(b, p, o.pw || 0.0026, (o.pw || 0.0026) * 0.72, (o.g || G.sage)[0], 4);
    b.at(M(p.fr(1), RZ(-(o.face ?? 0.6))), () => b.at(T(o.off ?? o.R * 0.1, 0, 0), () => o.draw ? o.draw(b) : roundLeaf(b, o)));
  }));
}

// ---- 第五輯 ----
// 康乃馨：剪刀剪過的扇形花瓣，一層層擠在細長的花萼裡
export function carnation(b, o, r) {
  const R = o.R, op = o.open ?? 1, g = o.g || G.grey; b.set({ trans: 0.55 }, () => {
    const q = { prof: P.fan, flatTip: true, teeth: 0.1, teethN: 5, arcTip: 0.12, ruf: 0.075, rufN: 2.3, nu: 6, nv: 8, r0: R * 0.05, c0: o.c[0], cm: o.c[1], c1: o.c[2], margin: o.margin, marginA: 0.85, ce: o.ce || lighten(C(o.margin || o.c[2]), 0.5), gp: 0.8, pat: PAT.crepe, bendP: 1.2 };
    [[10, 1.62, 1.0, 0.33], [9, 1.32, 0.97, 0.33], [9, 1.04, 0.9, 0.31], [8, 0.76, 0.82, 0.29], [6, 0.48, 0.74, 0.27], [5, 0.2, 0.66, 0.24]].forEach(([n, t, L, W], j) => b.ring(n, { ...q, phi: j * 0.43, L: R * L, W: R * W, tilt: t * op, bend: 0.12 - j * 0.03, y0: R * 0.035 * j }, r, { tilt: 0.11, phi: 0.14, L: 0.07 }));
  });
  calyx(b, R, g);
}
export function calyx(b, R, g) {
  b.set({ pat: 0, trans: 0.1 }, () => b.lathe([[0.0001, -0.74], [0.09, -0.72], [0.15, -0.6], [0.185, -0.35], [0.2, -0.08], [0.19, 0.04]].map(([x, y]) => [x * R, y * R]), 10, (t) => mix(g[0], g[1], t), { hard: false, flute: 5, fluteA: 0.05 }));
  b.set({ trans: 0.2 }, () => { b.ring(5, { L: R * 0.26, W: R * 0.13, prof: P.point, tilt: 0.3, bend: 0.5, r0: R * 0.18, y0: R * -0.04, c0: g[1], c1: lighten(C(g[1]), 0.3), nu: 3, nv: 2, pat: 0, wrap: 0.6 }); b.ring(4, { L: R * 0.24, W: R * 0.12, prof: P.egg, tilt: 0.28, bend: 0.3, r0: R * 0.12, y0: R * -0.72, c0: g[0], c1: g[1], nu: 3, nv: 2, pat: 0, wrap: 0.6 }); });
}
export function carnationBud(b, R, c, g) { calyx(b, R, g); b.set({ trans: 0.4 }, () => { for (let i = 0; i < 6; i++) b.petal({ phi: i * GOLDEN, L: R * 0.62, W: R * 0.17, prof: P.fan, flatTip: true, teeth: 0.16, teethN: 5, tilt: 0.16, bend: 0.12, wrap: 1, r0: R * 0.05, y0: R * 0.0, c0: darken(C(c), 0.08), c1: lighten(C(c), 0.16), nu: 4, nv: 8, pat: 1 }); }); }

// 金魚草：上唇兩片往後翻、下唇三片，中間鼓起一對黃色的小腮幫
export function snap(b, o) {
  const R = o.R, c = C(o.c), c2 = C(o.c2 || lighten(c, 0.35));
  bell(b, { R: R * 0.3, L: R * 0.8, lobes: 5, ld: 0, neck: 0.62, belly: 0.96, flare: 0.05, c0: lighten(c, 0.35), c1: c, nu: 4, sv: 2, trans: 0.5 });
  b.set({ trans: 0.55 }, () => {
    for (const s of [1, -1]) b.petal({ phi: s * 0.42, L: R * 0.72, W: R * 0.4, prof: P.fanSoft, tilt: 0.28, bend: 1.35, bendP: 1.1, ruf: 0.05, rufN: 1.6, r0: R * 0.22, y0: R * 0.62, c0: c, c1: c2, nu: 4, nv: 4, pat: 1 });
    for (const a of [0, 0.86, -0.86]) b.petal({ phi: PI + a, L: R * (a ? 0.5 : 0.56), W: R * 0.27, prof: P.round, tilt: 0.95, bend: 1.25, bendP: 1.2, ruf: 0.04, r0: R * 0.27, y0: R * 0.6, c0: c, c1: c2, nu: 4, nv: 2, pat: 1 });
  });
  b.set({ pat: 0, trans: 0.3 }, () => { for (const s of [1, -1]) b.ball(-R * 0.2, R * 0.8, s * R * 0.12, R * 0.15, o.eye || '#f3dc9a', { nu: 3, nv: 6, sy: 0.9, c2: '#fbeec6' }); });
  b.set({ trans: 0.2 }, () => b.ring(5, { L: R * 0.3, W: R * 0.1, prof: P.egg, tilt: 0.8, bend: -0.35, r0: R * 0.05, c0: G.sage[0], c1: G.lime[1], nu: 2, nv: 2, pat: 0 }));
}

// 魯冰花小花：立起的旗瓣，前面抱著一隻小船
export function lupinPea(b, s, c, c2) {
  b.set({ trans: 0.55, pat: 0 }, () => {
    b.petal({ phi: 0, L: s * 1.1, W: s * 0.62, prof: P.round, tilt: 1.02, bend: -0.75, cup: -0.3, c0: lighten(c2, 0.2), c1: c2, nu: 3, nv: 2 });
    for (const q of [1, -1]) b.petal({ phi: PI - q * 0.34, L: s * 1.05, W: s * 0.42, prof: P.egg, tilt: 0.62, bend: 0.55, cup: 0.8, c0: lighten(c, 0.12), c1: c, nu: 3, nv: 2 });
  });
}

// 蜀葵、木槿：五片大花瓣旋著疊在一起，中間一根花蕊柱
export function mallow(b, o, r) {
  const R = o.R; b.set({ trans: 0.55 }, () => {
    b.ring(5, { L: R, W: R * 0.62, prof: P.fanSoft, tilt: 1.22, bend: 0.22, cup: -0.08, ruf: 0.045, rufN: 2, edge: 0.1, r0: R * 0.05, c0: o.c[0], cm: o.c[1], c1: o.c[2], gp: 0.72, stripe: o.stripe, stripeK: 90, stripeA: 0.35, nu: 6, nv: 6, pat: PAT.rays, tw: 0.28 }, r, { tilt: 0.05 });
    if (o.dbl) for (let j = 0; j < 3; j++) b.ring(7 - j, { phi: j * 0.5 + 0.3, L: R * (0.62 - j * 0.1), W: R * 0.2, prof: P.fan, flatTip: true, teeth: 0.18, teethN: 5, tilt: 0.95 - j * 0.32, bend: 0.1, ruf: 0.1, rufN: 2, r0: R * 0.06, y0: R * 0.03, c0: o.c[1], c1: lighten(C(o.c[2]), 0.12), nu: 4, nv: 4, pat: 1 }, r, { tilt: 0.14, phi: 0.2 });
  });
  if (!o.dbl) { b.set({ pat: 0, trans: 0.2 }, () => b.tube([[0, 0, 0], [0, R * 0.2, 0], [R * 0.03, R * 0.42, 0]], (t) => R * lerp(0.07, 0.04, t), (t) => mix(o.eye || '#dfe0a8', '#f7efc8', t), 6)); for (let i = 0; i < 16; i++) { const t = 0.2 + 0.8 * (i / 16), a = i * GOLDEN; bead(b, R * 0.03 * t + Math.cos(a) * R * 0.085 * (1.1 - t * 0.5), R * 0.44 * t + R * 0.03, Math.sin(a) * R * 0.085 * (1.1 - t * 0.5), R * 0.03, i % 3 ? '#f6e3a6' : '#ecca86'); } }
  sepals(b, { n: 5, L: R * 0.36, W: R * 0.13, prof: P.egg, tilt: 1.35, bend: 0.1, y0: -R * 0.03, c0: G.sage[0], c1: G.lime[1] });
}

// 菊花：內圈向內抱、外圈是捲起來的長管瓣
export function mum(b, o, r) {
  const R = o.R, [ci, cm, co] = o.c; b.set({ trans: 0.5 }, () => {
    if (!o.pom) { b.ring(15, { L: R * 1.25, W: R * 0.055, prof: P.spoon, cup: 1.6, tilt: 1.62, bend: 0.5, tip: -2.7, tipP: 3.4, r0: R * 0.12, y0: R * 0.02, c0: cm, c1: co, nu: 11, nv: 4, pat: 0, ew: 0.4 }, r, { tilt: 0.16, L: 0.12, phi: 0.1 }); b.ring(15, { phi: 0.2, L: R * 1.02, W: R * 0.056, prof: P.spoon, cup: 1.6, tilt: 1.28, bend: 0.42, tip: -2.6, tipP: 3.2, r0: R * 0.12, y0: R * 0.05, c0: cm, c1: co, nu: 10, nv: 4, pat: 0, ew: 0.4 }, r, { tilt: 0.16, L: 0.12, phi: 0.1 }); }
    const m = o.pom ? 9 : 6; for (let j = 0; j < m; j++) { const k = j / (m - 1), t = lerp(o.pom ? 1.95 : 1.15, 0.12, k), n = Math.round(lerp(o.pom ? 20 : 15, 6, k)); b.ring(n, { phi: j * 0.23, L: R * lerp(o.pom ? 0.86 : 0.72, 0.5, k), W: R * lerp(0.1, 0.085, k), prof: P.strap, cup: 1.1, tilt: t, bend: -1.25, bendP: 1.0, r0: R * 0.1, y0: R * 0.02 * j, c0: mix(ci, cm, 0.4), c1: mix(o.pom ? co : cm, ci, k * 0.85), nu: 6, nv: 2, pat: 0 }, r, { tilt: 0.05, phi: 0.05 }); }
  });
  b.set({ trans: 0.2 }, () => b.ring(12, { L: R * 0.3, W: R * 0.07, prof: P.point, tilt: 1.7, bend: -0.6, y0: -R * 0.05, r0: R * 0.04, c0: G.sage[0], c1: G.lime[1], nu: 3, nv: 2, pat: 0 }));
}

// 仙客來：花口朝下（+Y＝花口方向），花瓣整片往後翻、像剛被風吹起的裙擺
export function cyclamen(b, o, r) {
  const R = o.R, [ce, cm, co] = o.c;
  b.set({ trans: 0.55 }, () => {
    b.lathe([[0.1, -0.34], [0.2, -0.26], [0.235, -0.1], [0.22, 0.02], [0.19, 0.045]].map(([x, y]) => [x * R, y * R]), 12, (t) => mix(co, ce, t), { hard: false });
    b.ring(5, { L: R * 1.42, W: R * 0.36, prof: P.egg, tilt: 1.15, bend: 1.62, bendP: 0.3, tip: -0.25, cup: -0.3, tw: 1.0, ruf: o.ruf ?? 0.03, rufN: 1.6, r0: R * 0.17, y0: R * 0.02, c0: ce, cm, c1: co, gp: 0.5, nu: 11, nv: 6, pat: PAT.crepe }, r, { tilt: 0.07, L: 0.07, phi: 0.08 });
  });
  b.set({ pat: 0, trans: 0 }, () => b.lathe([[0.17, 0.04], [0.12, 0.075], [0.05, 0.07], [0.0001, 0.12]].map(([x, y]) => [x * R, y * R]), 8, mix(ce, '#8d4f68', 0.4), { hard: false }));
  b.set({ trans: 0.2 }, () => b.ring(5, { L: R * 0.26, W: R * 0.09, prof: P.point, tilt: 0.42, bend: 0.2, r0: R * 0.04, y0: -R * 0.37, c0: G.red[0], c1: G.sage[1], nu: 2, nv: 2, pat: 0, wrap: 0.7 }));
}
// 仙客來的花苞：擰成一支的小冰淇淋
export function cyclamenBud(b, R, c, c2) {
  b.set({ trans: 0.45 }, () => b.surf(7, 15, (u, v) => { const a = v * TAU + u * 2.6, q = R * 0.2 * Math.pow(Math.sin(PI * Math.min(1, u * 0.86 + 0.12)), 0.8) * (1 + 0.16 * Math.cos(a * 5 - u * 2)), ph = v * TAU + u * 2.0; return [Math.cos(ph) * q, u * R * 0.98 - R * 0.1, Math.sin(ph) * q, mix(c, c2, u * 0.75 + 0.15 * Math.cos(a * 5)), 0, u]; }));
  b.set({ trans: 0.2 }, () => b.ring(5, { L: R * 0.24, W: R * 0.09, prof: P.point, tilt: 0.42, bend: -0.2, r0: R * 0.05, y0: -R * 0.12, c0: G.red[0], c1: G.sage[1], nu: 2, nv: 2, pat: 0, wrap: 0.7 }));
}

// 桔梗：五角星花；沒開時是一顆鼓鼓的紙氣球
export function platycodon(b, o, r) {
  const R = o.R, [ce, cm, co] = o.c;
  b.set({ trans: 0.55, pat: PAT.rays }, () => {
    const nv = 40, nu = 8, k = o.dbl ? 2 : 1; for (let q = 0; q < k; q++) b.at(M(RY(q * PI / 5), T(0, -q * R * 0.05, 0)), () => b.surf(nu, nv, (u, v) => {
      const a = v * TAU, lob = Math.pow(Math.abs(Math.cos(a * 2.5)), 1.15), ext = lerp(1, 0.6 + 0.5 * lob, smooth(0.38, 1, u)), rr = R * (1 + q * 0.05) * u * ext, y = R * (0.42 * Math.pow(u, 1.7) - 0.13 * smooth(0.6, 1, u) * lob - 0.03 * Math.cos(a * 10) * u * u);
      const vein = Math.pow(Math.abs(Math.cos(a * 2.5)), 60) + 0.45 * Math.pow(Math.abs(Math.cos(a * 7.5)), 30) * smooth(0.25, 0.6, u); let c = u < 0.4 ? mix(ce, cm, u / 0.4) : mix(cm, co, (u - 0.4) / 0.6); c = mix(c, darken(C(cm), 0.35), vein * 0.5 * (1 - u * 0.5)); if (u > 0.98) c = mix(c, lighten(C(co), 0.6), 0.7);
      return [Math.cos(a) * rr, y, Math.sin(a) * rr, c, Math.sin(a * 2.5), u];
    }));
  });
  b.set({ trans: 0.3, pat: 0 }, () => { b.ring(5, { L: R * 0.27, W: R * 0.06, prof: P.spoon, tilt: 0.85, bend: 0.3, r0: R * 0.05, y0: R * 0.05, c0: '#efe6f2', c1: '#dcc8e6', nu: 3, nv: 2 }); b.ring(5, { phi: 0.63, L: R * 0.2, W: R * 0.045, prof: P.strap, tilt: 1.15, bend: -0.6, r0: R * 0.06, y0: R * 0.35, c0: '#fbf7ee', c1: '#f4efe0', nu: 3, nv: 2 }); b.tube([[0, 0, 0], [0, R * 0.36, 0]], R * 0.035, '#f7f1e4', 5); });
  sepals(b, { n: 5, L: R * 0.34, W: R * 0.075, prof: P.point, tilt: 1.1, bend: -0.2, y0: -R * 0.02, c0: G.blue[0], c1: G.blue[1] });
  b.set({ pat: 0 }, () => b.ball(0, -R * 0.08, 0, R * 0.12, G.blue[1], { nu: 3, nv: 7 }));
}
export function balloonBud(b, R, c, k = 1) { // k 1 = 鼓滿
  const g = C(G.lime[1]), cc = C(c), Y = [0, 0.05, 0.2, 0.5, 0.86, 1.2, 1.45, 1.58, 1.66], Q = [0.16, 0.42, 0.72, 0.97, 1.0, 0.8, 0.48, 0.2, 0.0001].map((q, i) => (i > 1 ? q * (0.55 + 0.45 * k) : q));
  b.set({ trans: 0.55, pat: PAT.crepe }, () => b.surf(Y.length - 1, 30, (u, v, i) => { const a = v * TAU, rib = Math.abs(Math.cos(a * 2.5)), q = R * Q[i] * (0.86 + 0.14 * Math.pow(rib, 0.35)), c2 = mix(mix(g, cc, smooth(0, 0.42, u) * (0.35 + 0.65 * k)), lighten(cc, 0.32), smooth(0.45, 1, u) * k); return [Math.cos(a) * q, Y[i] * R * (0.8 + 0.2 * k), Math.sin(a) * q, mix(c2, darken(c2, 0.26), Math.pow(1 - rib, 5) * 0.7), Math.sin(a * 2.5), u]; }));
  b.set({ trans: 0.2 }, () => b.ring(5, { L: R * 0.72, W: R * 0.2, prof: P.point, tilt: 1.0, bend: -0.8, r0: R * 0.14, y0: -R * 0.03, c0: G.blue[0], c1: G.blue[1], nu: 4, nv: 2, pat: 0, wrap: 0.5 }));
}

// 小蒼蘭：細長喇叭、六片花瓣，喉嚨裡一抹蜜色
export function freesia(b, o, r) {
  const R = o.R, op = o.open ?? 1; b.set({ trans: 0.55 }, () => {
    b.surf(6, 12, (u, v) => { const a = v * TAU, q = R * lerp(0.075, 0.36, Math.pow(u, 1.7)); return [Math.cos(a) * q, u * R * 1.05, Math.sin(a) * q, mix(o.throat || '#f3dc9c', o.c[0], smooth(0.2, 1, u)), 0, u]; });
    const q = { prof: P.egg, L: R * 0.86, W: R * 0.36, bend: 0.62 * op, bendP: 1.4, cup: 0.35, r0: R * 0.3, y0: R * 0.96, c0: o.c[0], c1: o.c[1], nu: 6, nv: 4, pat: PAT.crepe, gp: 0.8 };
    b.ring(3, { ...q, tilt: 0.42 * op + 0.08, phi: PI / 3 }, r, { tilt: 0.05 }); b.ring(3, { ...q, tilt: 0.36 * op + 0.05, W: R * 0.38, y0: R * 0.98, phi: 0 }, r, { tilt: 0.05 }); if (o.lip) b.petal({ ...q, phi: PI, tilt: 0.38 * op, L: R * 0.5, W: R * 0.18, y0: R * 1.0, c0: o.lip, c1: o.lip, pat: 0, ew: 0 });
  });
  if (op > 0.6) stamens(b, { n: 3, L: R * 0.62, y0: R * 0.8, tilt: 0.12, cf: '#fbf3e0', ca: '#c7a2d2', as: R * 0.055, asy: 2.4 }, r);
}

// 並蒂小鐘（葡萄風信子）：圓鼓鼓的小壺，口沿一圈白
export function muscariBell(b, s, c, c2) {
  b.set({ trans: 0.4, pat: 0 }, () => b.lathe([[0.3, 0.02], [0.98, 0.6], [0.93, 1.16], [0.46, 1.66], [0.6, 1.86]].map(([x, y]) => [x * s, y * s]), 7, (t) => (t > 0.9 ? lighten(c2, 0.72) : mix(c, c2, t)), { hard: false }));
}

// 紙皮球根：露在土面上的球根，外面還黏著幾片乾掉的薄皮
export function paperBulb(b, x, z, s, c = '#b58a6a', c2 = '#e6d0ad') {
  b.at(T(x, 0, z), () => { b.set({ pat: PAT.para }, () => b.lathe([[0.034, -0.008], [0.05, 0.012], [0.047, 0.032], [0.028, 0.052], [0.017, 0.064], [0.012, 0.07]].map(([a, h]) => [a * s, h * s]), 20, (t) => mix(c, c2, smooth(0.1, 0.9, t)), { flute: 11, fluteA: 0.03, hard: false }));
    b.set({ trans: 0.3 }, () => { for (let i = 0; i < 7; i++) b.petal({ phi: i * GOLDEN + x * 40, L: 0.088 * s * (1 - 0.08 * (i % 3)), W: 0.022 * s, prof: P.egg, tilt: 1.15, bend: -1.75, bendP: 0.7, tip: i % 2 ? 0.9 : 0.2, wrap: 0.7, r0: 0.022 * s, y0: -0.004, c0: darken(C(c), 0.06 * (i % 3)), c1: lighten(C(c2), 0.18), ce: lighten(C(c2), 0.55), nu: 7, nv: 4, pat: PAT.para }); }); });
}

// 嘉蘭：六片波浪火焰瓣往上翻，雄蕊像小錨一樣往外伸（+Y＝朝外／朝下）
export function gloriosa(b, o, r) {
  const R = o.R, [cy, cm, co] = o.c; b.set({ trans: 0.55 }, () => b.ring(6, { L: R * 1.25, W: R * 0.135, prof: P.lance, tilt: 1.2, bend: 1.55, bendP: 0.6, ruf: 0.06, rufN: 3.4, edge: 0.3, r0: R * 0.06, c0: cy, cm, c1: co, margin: cy, marginA: 0.55, ce: lighten(C(cy), 0.3), gp: 0.75, nu: 14, nv: 6, pat: PAT.crepe }, r, { tilt: 0.08, L: 0.06 }));
  for (let i = 0; i < 6; i++) { const a = (i + 0.5) / 6 * TAU, ca = Math.cos(a), sa = Math.sin(a), q = (t) => [ca * R * (0.06 + 0.82 * t), R * (0.1 + 0.28 * Math.sin(t * 2.4)), sa * R * (0.06 + 0.82 * t)]; thread(b, [q(0), q(0.35), q(0.7), q(1)], R * 0.016, '#e6dfa2', '#f0c98e'); const e = q(1); b.at(M(T(...e), RY(-a + PI / 2)), () => b.set({ pat: 0 }, () => { b.at(RZ(PI / 2), () => bead(b, 0, 0, 0, R * 0.032, '#d8a35c', 2.9, '#f0cf8f')); })); }
  b.set({ pat: 0 }, () => b.ball(0, R * 0.12, 0, R * 0.075, '#b9cc8e', { nu: 4, nv: 7, sy: 1.8 })); thread(b, [[0, R * 0.22, 0], [R * 0.3, R * 0.34, R * 0.04], [R * 0.62, R * 0.38, R * 0.1]], R * 0.014, '#cfd99e', '#eac5a8');
}

// 帝王花：層層苞片圍成的大碗，中央一座絨毛小圓頂
export function protea(b, o, r) {
  const R = o.R, op = o.open ?? 1, [co, cm, ci] = o.c; b.set({ trans: 0.35 }, () => {
    [[13, 0.62, 1.55, 0.95], [14, 0.84, 1.22, 0.45], [15, 1.0, 0.96, 0.05], [15, 1.06, 0.74, 0.0], [14, 1.02, 0.53, 0.0]].forEach(([n, L, t, g], j) => b.ring(n, { phi: j * 0.22, L: R * L, W: R * 0.135 * (1 - j * 0.05), prof: P.flame, tilt: t * op, bend: -0.34 + 0.2 * op, cup: 0.5, r0: R * 0.2, y0: R * (-0.12 + j * 0.03), c0: mix(ci, G.sage[1], g), cm: mix(mix(co, cm, j / 4), G.sage[1], g * 0.6), c1: mix(co, cm, j / 4), ce: '#fdf3ee', ew: 0.8, tip: 0.15, nu: 7, nv: 4, pat: PAT.para }, r, { tilt: 0.05, L: 0.04 }));
  });
  if (op < 0.6) return; const n = 120; b.set({ pat: 0, trans: 0.3 }, () => { b.lathe([[0.36, 0], [0.4, 0.14], [0.34, 0.34], [0.2, 0.5], [0.0001, 0.56]].map(([x, y]) => [x * R, y * R]), 14, (t) => mix('#c98d9b', '#f0d9cf', t), { hard: false }); for (let i = 0; i < n; i++) { const k = Math.sqrt((i + 0.5) / n), a = i * GOLDEN, y = R * (0.54 * (1 - k * k * 0.92)), q = R * 0.39 * k; b.petal({ phi: a, L: R * lerp(0.2, 0.34, k), W: R * 0.017, prof: P.hair, tilt: 0.12 + 0.35 * k, bend: -0.95 * k - 0.1, r0: q, y0: y - R * 0.05, c0: '#f1dcd2', cm: '#fbf4ec', c1: k > 0.72 ? '#d98fa0' : '#f2c9b5', ew: 0, nu: 3, nv: 1, pat: 0 }); } });
}

// 天堂鳥：船形苞片是鳥喙、橘色萼片是羽冠、藍色花瓣是舌尖（+X＝鳥喙朝向）
export function strelitzia(b, o, r) {
  const s = o.s, op = o.open ?? 1, g0 = C('#93ab92'), g1 = C('#c6b39a'), rd = C('#d98a8a');
  b.set({ trans: 0.2, pat: PAT.para }, () => b.surf(16, 10, (u, v) => { const w = v * 2 - 1, av = Math.abs(w), h = Math.pow(Math.sin(PI * Math.pow(Math.min(1, u * 0.93 + 0.07), 0.62)), 0.8), ct = 0.02 * Math.sin(PI * u) - 0.012 * u * u, x = u * 1.0, y = ct + av * av * 0.135 * h, z = w * 0.055 * h * (1 - 0.25 * av); let c = mix(g0, g1, u); c = mix(c, rd, smooth(0.62, 1, av) * 0.85 + smooth(0.75, 1, u) * 0.5); if (av > 0.98) c = mix(c, '#f6cfc0', 0.6); return [x * s, y * s, z * s, c, w, u]; }));
  if (op < 0.35) { b.set({ trans: 0.3 }, () => { for (let i = 0; i < 3; i++) b.petal({ phi: 0.04 * (i - 1), L: s * (0.3 + 0.35 * op), W: s * 0.035, prof: P.lance, tilt: 0.95 - i * 0.12, bend: 0.2, r0: s * 0.22, y0: s * 0.03, wrap: 0.6, c0: '#eec493', c1: '#eda06e', nu: 4, nv: 4, pat: PAT.para }); }); return; }
  const F = [[0.2, -0.42, 1.0], [0.27, 0.0, 1.05], [0.35, 0.32, 0.88]].slice(0, o.n || 3);
  F.forEach(([x, t, k], j) => { b.at(T(s * x, s * 0.05, 0), () => {
    b.set({ trans: 0.5 }, () => { for (const [dt, dz, l] of [[-0.2, 0.16, 0.95], [0.0, -0.13, 1], [0.24, 0.05, 0.82]]) b.petal({ phi: t + dt > 0 ? dz : PI - dz, L: s * 0.86 * k * l, W: s * 0.068, prof: P.lance, tilt: Math.abs(t + dt) + 0.06, bend: 0.12, fold: 0.5, r0: 0, c0: '#f6d6a8', cm: '#f0b98a', c1: '#e79b78', ce: '#fce8d0', gp: 0.8, nu: 7, nv: 4, pat: PAT.para }); });
    b.set({ trans: 0.4 }, () => { b.petal({ phi: 0, L: s * 0.62 * k, W: s * 0.026, prof: P.lance, tilt: 0.92 + t * 0.3, bend: -0.12, fold: 0.7, c0: '#b9c4e8', cm: '#8f9dd4', c1: '#7684be', nu: 5, nv: 4, pat: 0 }); for (const q of [1, -1]) b.petal({ phi: q * 0.09, L: s * 0.3 * k, W: s * 0.04, prof: P.flame, tilt: 0.9 + t * 0.3, bend: 0.1, r0: s * 0.14, y0: s * 0.09, c0: '#9aa7da', c1: '#8290c8', nu: 4, nv: 2, pat: 0 }); });
  }); });
}

// 蓮花：一圈圈大瓣捧著小蓮蓬
export function lotus(b, o, r) {
  const R = o.R, op = o.open ?? 1, [c0, cm, c1] = o.c; b.set({ trans: 0.6 }, () => { const q = { prof: P.egg, cup: 0.42, c0, cm, c1, stripe: lighten(C(cm), 0.3), stripeK: 40, stripeA: 0.25, ce: o.ce || lighten(C(c1), 0.3), nu: 8, nv: 6, r0: R * 0.13, pat: PAT.para, gp: 0.9 };
    [[9, 1.0, 0.33, 1.5, -0.3], [9, 1.02, 0.34, 1.16, -0.44], [8, 0.96, 0.33, 0.84, -0.42], [7, 0.86, 0.3, 0.56, -0.36], [5, 0.74, 0.25, 0.36, -0.3]].forEach(([n, L, W, t, bd], j) => b.ring(n, { ...q, phi: j * 0.36, L: R * L, W: R * W, tilt: t * op, bend: bd, y0: R * 0.02 * j }, r, { tilt: 0.06, L: 0.05, phi: 0.05 })); });
  if (op > 0.6) { stamens(b, { n: 34, L: R * 0.34, tilt: 0.62, bend: -0.5, jt: 0.25, r0: R * 0.12, cf: '#f3d58c', ca: '#fbeab8', as: R * 0.024, asy: 2.6, w: R * 0.011 }, r); lotusPod(b, R * 0.17, R * 0.24, '#d3d79a', '#eceab4'); }
}
export function lotusPod(b, R, Hh, c, c2, seedC = '#a7b878') { b.set({ pat: 0, trans: 0.1 }, () => { b.lathe([[0.0001, 0], [R * 0.4, Hh * 0.08], [R * 0.72, Hh * 0.6], [R, Hh * 0.94], [R * 0.97, Hh], [0.0001, Hh * 1.02]], 16, (t) => mix(c, c2, t), { flute: 12, fluteA: 0.03 }); for (let i = 0; i < 10; i++) { const k = Math.sqrt((i + 0.3) / 10), a = i * GOLDEN; b.ball(Math.cos(a) * R * 0.78 * k, Hh * 1.02, Math.sin(a) * R * 0.78 * k, R * 0.105, seedC, { nu: 3, nv: 6, sy: 0.7, c2: lighten(C(seedC), 0.35) }); } }); }

// 小樹：樹幹＋主枝＋小枝，回傳每個枝梢
export function sapling(b, st, r, o) {
  const k = o.k ?? [0, 0, 0.66, 0.92, 1][st], bark = o.bark || ['#8f7d70', '#b3a092'], w = o.w || 0.0125, ends = [], tr = path({ L: (o.H || 0.26) * k, az: o.az ?? 1.1, th0: o.lean ?? 0.14, arch: -0.3, wob: 0.5, n: 9, x: o.x || 0, z: o.z || 0 });
  b.set({ pat: PAT.wood, trans: 0 }, () => { b.tube(tr.pts, (t) => w * lerp(1, 0.55, t) * (1 + 0.5 * Math.exp(-t * 16)), (t) => mix(bark[0], bark[1], t), 9); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.5; b.tube([[Math.cos(a) * w * 0.5 + (o.x || 0), 0.018, Math.sin(a) * w * 0.5 + (o.z || 0)], [Math.cos(a) * w * 1.7 + (o.x || 0), 0.004, Math.sin(a) * w * 1.7 + (o.z || 0)], [Math.cos(a) * w * 2.8 + (o.x || 0), -0.006, Math.sin(a) * w * 2.8 + (o.z || 0)]], (t) => w * lerp(0.5, 0.18, t), bark[0], 5); } });
  const n = st === 2 ? Math.max(3, (o.n || 6) - 1) : o.n || 6; for (let i = 0; i < n; i++) { const t = lerp(o.t0 ?? 0.5, 1, i / (n - 1)), q = tr.at(t), a = i * GOLDEN + (o.a0 ?? 0.6), L = (o.L || 0.2) * k * (1 - 0.16 * (i % 3) / 2), p = path({ x: q[0], y: q[1], z: q[2], L, az: a, th0: lerp(1.0, 0.28, t * t) + (o.sp || 0), arch: o.arch ?? -0.3, wob: 0.5, ph: i, n: 8 });
    b.set({ pat: PAT.wood, trans: 0 }, () => b.tube(p.pts, (s) => w * 0.5 * lerp(1, 0.34, s), (s) => mix(bark[0], bark[1], 0.4 + 0.6 * s), 6)); ends.push({ p, a, main: 1, i }); const m = o.m ?? 2; for (let j = 0; j < m; j++) { const s = lerp(0.38, 0.72, m === 1 ? 0.5 : j / (m - 1)), e = p.at(s), sd = (j + i) % 2 ? 1 : -1, p2 = path({ x: e[0], y: e[1], z: e[2], L: L * (0.52 - 0.12 * j), az: a + sd * 0.95, th0: 0.78, arch: -0.5, wob: 0.4, n: 6 }); b.set({ pat: PAT.wood, trans: 0 }, () => b.tube(p2.pts, (u) => w * 0.3 * lerp(1, 0.45, u), (u) => mix(bark[0], bark[1], 0.6 + 0.4 * u), 5)); ends.push({ p: p2, a: a + sd * 0.95, main: 0, i }); } }
  return { ends, trunk: tr };
}
// 玉蘭：厚厚的瓣子攏成一只酒杯
export function magnolia(b, o, r) {
  const R = o.R, op = o.open ?? 1, [c0, cm, c1] = o.c; b.set({ trans: 0.5 }, () => { const q = { prof: P.spoon, cup: 0.5, wrap: 0.35, c0, cm, c1, stripe: c0, stripeK: 14, stripeA: 0.35, nu: 8, nv: 6, r0: R * 0.08, pat: PAT.para, gp: 0.62, ce: lighten(C(c1), 0.5) };
    b.ring(4, { ...q, L: R * 1.32, W: R * 0.43, tilt: 0.95 * op, bend: -0.62 * op + 0.1, tip: 0.35 * op, phi: 0.3 }, r, { tilt: 0.12, L: 0.05 }); b.ring(4, { ...q, L: R * 1.36, W: R * 0.42, tilt: 0.6 * op, bend: -0.5 * op, phi: 1.05, y0: R * 0.02 }, r, { tilt: 0.08, L: 0.04 }); if (op > 0.5) b.ring(3, { ...q, L: R * 1.24, W: R * 0.38, tilt: 0.32 * op, bend: -0.32, phi: 0.4, y0: R * 0.04 }, r, { tilt: 0.06 }); });
  if (op > 0.5) { b.set({ pat: 0 }, () => b.ball(0, R * 0.22, 0, R * 0.075, '#b9c58e', { nu: 5, nv: 8, sy: 2.5, c2: '#dfe2b0' })); stamens(b, { n: 16, L: R * 0.26, tilt: 0.66, bend: -0.2, r0: R * 0.06, cf: '#d58fa6', ca: '#eab9c4', as: R * 0.026, asy: 2.4, w: R * 0.016 }, r); }
  b.set({ trans: 0.1, pat: 0 }, () => { b.petal({ phi: 1.9, L: R * 0.42, W: R * 0.17, prof: P.egg, tilt: 1.3, bend: -0.5, cup: 0.7, c0: '#8f8878', c1: '#b9b39c', nu: 4, nv: 4 }); b.petal({ phi: 4.6, L: R * 0.36, W: R * 0.15, prof: P.egg, tilt: 1.5, bend: -0.4, cup: 0.7, c0: '#8f8878', c1: '#b9b39c', nu: 4, nv: 4 }); });
}

// 櫻花：五片（或重瓣）有缺口的小瓣，細長花絲
export function cherry(b, o, r) { // 一棵樹有一百多朵，細緻度封頂
  const R = o.R, [ce, cm, co] = o.c, q0 = b.q; b.q = Math.min(q0, 0.85); b.set({ trans: 0.62 }, () => { const q = { prof: P.round, notch: 0.13, nW: 0.22, cup: 0.22, c0: ce, cm, c1: co, gp: 0.62, nu: 4, nv: 2, r0: R * 0.05, pat: 1 }; b.ring(5, { ...q, L: R, W: R * 0.47, tilt: 1.18, bend: 0.05 }, r, { tilt: 0.08, phi: 0.04 });
    if (o.dbl) { b.ring(5, { ...q, phi: 0.6, L: R * 0.84, W: R * 0.4, tilt: 0.9, ruf: 0.05 }, r, { tilt: 0.12, phi: 0.1 }); b.ring(4, { ...q, phi: 0.2, L: R * 0.66, W: R * 0.3, tilt: 0.55, ruf: 0.06 }, r, { tilt: 0.14, phi: 0.12 }); } });
  stamens(b, { n: o.dbl ? 3 : 6, L: R * 0.52, tilt: 0.44, jt: 0.22, cf: '#f7e3e6', ca: '#e9c078', as: R * 0.05, asy: 1.2, w: R * 0.018, seg: 1 }, r);
  b.set({ trans: 0.2 }, () => { b.ring(5, { phi: 0.63, L: R * 0.42, W: R * 0.11, prof: P.point, tilt: 1.4, bend: 0.1, y0: -R * 0.02, c0: '#b9787c', c1: '#c9a08e', nu: 2, nv: 1, pat: 0 }); }); b.set({ pat: 0 }, () => bead(b, 0, -R * 0.1, 0, R * 0.11, '#b9787c', 1.7)); b.q = q0;
}

// 倒掛金鐘：+Y＝下垂方向。四片萼往外翻、裡面是捲捲的小蓬裙
export function fuchsia(b, o, r) {
  const R = o.R, [s0, s1] = o.s, [c0, c1] = o.c; b.set({ pat: 0, trans: 0.35 }, () => { b.ball(0, -R * 0.52, 0, R * 0.12, '#9fb184', { nu: 4, nv: 7, sy: 1.35 }); b.lathe([[0.075, -0.4], [0.12, -0.3], [0.125, -0.12], [0.2, 0.02]].map(([x, y]) => [x * R, y * R]), 9, (t) => mix(s0, s1, t * 0.5), { hard: false }); });
  b.set({ trans: 0.5 }, () => { b.ring(4, { phi: 0.4, L: R * 1.0, W: R * 0.215, prof: P.flame, tilt: 0.85, bend: 1.25, bendP: 0.8, cup: 0.3, r0: R * 0.17, c0: s0, c1: s1, ce: lighten(C(s1), 0.5), tip: 0.35, nu: 6, nv: 4, pat: PAT.para }, r, { tilt: 0.1 });
    b.ring(6, { phi: 0.1, L: R * 0.76, W: R * 0.33, prof: P.fan, flatTip: true, ruf: 0.05, rufN: 2, tilt: 0.42, bend: 0.12, wrap: 0.8, r0: R * 0.1, y0: R * 0.02, c0, c1, arcTip: 0.1, nu: 4, nv: 4, pat: 1 }, r, { tilt: 0.05 }); b.ring(4, { phi: 0.6, L: R * 0.68, W: R * 0.26, prof: P.fan, flatTip: true, ruf: 0.05, tilt: 0.2, bend: 0.1, wrap: 0.9, r0: R * 0.07, y0: R * 0.04, c0: darken(C(c0), 0.1), c1: mix(c0, c1, 0.7), nu: 3, nv: 4, pat: 1 }, r, { tilt: 0.05 }); });
  stamens(b, { n: 6, L: R * 1.22, tilt: 0.12, jt: 0.06, cf: s1, ca: '#f1d9a0', as: R * 0.045, asy: 1.6, w: R * 0.014, seg: 1 }, r); thread(b, [[0, 0, 0], [R * 0.02, R * 0.8, 0], [R * 0.05, R * 1.55, R * 0.02]], R * 0.017, s1, '#f7e6ea'); bead(b, R * 0.05, R * 1.57, R * 0.02, R * 0.055, '#fbeef0');
}
export function fuchsiaBud(b, R, s0, s1) { b.set({ pat: 0, trans: 0.35 }, () => { b.ball(0, -R * 0.5, 0, R * 0.11, '#9fb184', { nu: 3, nv: 6, sy: 1.35 }); b.lathe([[0.07, -0.4], [0.11, -0.26], [0.13, -0.08], [0.24, 0.2], [0.27, 0.42], [0.18, 0.72], [0.05, 0.94], [0.0001, 1.0]].map(([x, y]) => [x * R, y * R]), 12, (t) => mix(s0, s1, t), { flute: 4, fluteA: 0.07, hard: false }); }); }

// 海冬青：銀藍尖刺圍巾＋一顆小松果
export function seaHolly(b, o, r) {
  const R = o.R, [cb, ct] = o.c, [h0, h1] = o.h, lo = o.lo; b.set({ trans: 0.3 }, () => { for (let j = 0; j < 2; j++) b.ring((j ? 9 : 11) - (lo ? 2 : 0), { phi: j * 0.27, L: R * (j ? 0.86 : 1.08), W: R * 0.12, prof: P.lance, saw: 0.62, tilt: j ? 1.05 : 1.42, bend: -0.25, tip: 0.35, fold: 0.5, r0: R * 0.12, y0: j * R * 0.03, c0: cb, c1: ct, ce: lighten(C(ct), 0.5), ew: 0.8, stripe: lighten(C(ct), 0.4), stripeK: 120, stripeA: 0.6, nu: lo ? 7 : 11, nv: 2, pat: 0 }, r, { tilt: 0.1, L: 0.08, phi: 0.06 }); });
  b.set({ pat: 0, trans: 0.1 }, () => { const n = lo ? 34 : 66, Hh = R * 0.74, w = R * 0.27; b.lathe([[0.7, 0], [1, 0.24], [0.94, 0.55], [0.6, 0.86], [0.0001, 1]].map(([x, y]) => [x * w * 0.92, y * Hh]), lo ? 8 : 12, (t) => mix(h0, h1, t), { hard: false }); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, a = i * GOLDEN, q = w * Math.pow(Math.sin(PI * (0.2 + 0.78 * k)), 0.62), y = Hh * k; bead(b, Math.cos(a) * q, y, Math.sin(a) * q, R * (lo ? 0.062 : 0.05) * (1.05 - k * 0.35), vary(mix(h0, h1, k), r, 0.06), 1.25, lighten(C(h1), 0.45)); } });
}

// 海芋：一張紙捲成的高腳杯，杯緣往外翻、背面拉出一個尖
export function calla(b, o, r) {
  const R = o.R, op = o.open ?? 1, c0 = C(o.c[0]), cm = C(o.c[1]), c1 = C(o.c[2]), Hh = R * 1.9;
  b.set({ trans: 0.55, pat: PAT.crepe }, () => b.surf(12, 34, (u, v) => { // v 0→1 由右側捲到左側，右側壓在外面
    const a = lerp(-PI * 1.12, PI * 1.12, v), back = 0.5 + 0.5 * Math.cos(a), k = Math.pow(u, 1.9), ov = 1 + 0.1 * (v < 0.12 ? 1 - v / 0.12 : 0) * u, tip = Math.exp(-Math.pow(a / 0.24, 2)), q = R * (0.13 + 0.09 * u + 0.86 * k * op * (0.62 + 0.38 * back)) * ov * (1 + 0.24 * tip * smooth(0.6, 1, u)), y = Hh * u * (0.62 + 0.42 * back * Math.pow(u, 0.6)) - R * 0.36 * op * Math.pow(smooth(0.62, 1, u), 1.5) * (0.6 + 0.6 * back) + R * 0.1 * tip * smooth(0.8, 1, u) * (op > 0.5 ? -0.9 : 1);
    let c = u < 0.45 ? mix(c0, cm, u / 0.45) : mix(cm, c1, (u - 0.45) / 0.55); if (o.throat) c = mix(c, o.throat, smooth(0.62, 0.2, u) * 0.8 * smooth(0.02, 0.2, u)); if (u > 0.985) c = mix(c, lighten(c1, 0.6), 0.8); c = mix(c, G.lime[1], tip * smooth(0.93, 1, u) * 0.7); return [-Math.cos(a) * q, y, Math.sin(a) * q, c, Math.sin(a * 6), u]; }));
  if (op > 0.4) b.set({ pat: 0, trans: 0.1 }, () => { b.tube([[0, R * 0.1, 0], [0, R * 0.8, 0], [-R * 0.03, R * 1.42, 0]], (t) => R * 0.085 * (1 - 0.35 * t), (t) => mix('#e2b863', '#f6dc98', t), 8, { cap: true }); for (let i = 0; i < 60; i++) { const t = (i + 0.5) / 60, a = i * GOLDEN, q = R * 0.09 * (1 - 0.3 * t); bead(b, Math.cos(a) * q - R * 0.03 * t * t, R * (0.42 + 1.02 * t), Math.sin(a) * q, R * 0.022, i % 2 ? '#f4d68c' : '#edc673'); } });
}
// 箭形葉
export function arrowLeaf(b, o) {
  const L = o.L, W = o.W, g0 = C(o.g[0]), g1 = C(o.g[1]); b.set({ trans: 0.35, pat: o.pat ?? PAT.vein }, () => b.surf(14, 6, (u, v) => { const s = v * 2 - 1, av = Math.abs(s), t = u * 1.0, w = W * Math.pow(Math.sin(PI * Math.pow(Math.min(1, t * 0.985 + 0.012), 0.62)), 0.85), lob = L * 0.34 * Math.pow(av, 2.2) * Math.pow(1 - t, 2.4), x = L * t - lob, th = (o.bend ?? 0.5) * t * t, y = -L * 0.5 * (o.bend ?? 0.5) * t * t + 0.22 * w * av + (o.wav ?? 0.05) * W * Math.sin(t * 11 + s * 1.5) * av; let c = mix(g0, g1, Math.pow(t, 1.2)); if (o.spot) { const h = Math.sin(t * 47 + s * 31) * Math.sin(t * 29 - s * 53); if (h > 0.62 && av < 0.86) c = mix(c, '#edf2e2', 0.85); } if (av > 0.98 || u > 0.99) c = mix(c, lighten(g1, 0.5), 0.6); return [x * Math.cos(th * 0.4), y, s * w * (1 + 0.35 * Math.pow(1 - t, 6)), c, s, t]; }));
}

// 梔子花：厚厚的奶油白，一圈一圈順時針旋開
export function gardenia(b, o, r) {
  const R = o.R, op = o.open ?? 1, c = o.c || ['#d9cf9f', '#f6eed6', '#fdfaf0']; b.set({ trans: 0.35 }, () => { const q = { prof: P.round, cup: 0.25, tw: 0.42, c0: c[0], cm: c[1], c1: c[2], ce: '#ffffff', nu: 6, nv: 4, r0: R * 0.06, pat: 1, gp: 0.62 };
    [[6, 1.0, 0.45, 1.5, 0.1], [6, 0.9, 0.41, 1.18, -0.12], [6, 0.76, 0.35, 0.86, -0.3], [5, 0.6, 0.27, 0.52, -0.42], [4, 0.46, 0.2, 0.24, -0.4]].forEach(([n, L, W, t, bd], j) => b.ring(n, { ...q, phi: j * 0.52, L: R * L, W: R * W, tilt: t * op, bend: bd, y0: R * 0.035 * j, tip: j < 2 ? 0.25 : 0 }, r, { tilt: 0.07, L: 0.05, phi: 0.05 })); });
  b.set({ trans: 0.2 }, () => b.ring(6, { L: R * 0.34, W: R * 0.05, prof: P.lance, tilt: 1.75, bend: -0.3, y0: -R * 0.05, c0: G.deep[0], c1: G.lime[1], nu: 3, nv: 2, pat: 0 }));
}
export function gardeniaBud(b, R, k = 1) { // 螺旋擰緊的花苞
  b.set({ trans: 0.35, pat: 0 }, () => b.surf(9, 24, (u, v) => { const a = v * TAU, tw = u * 2.2, rib = Math.abs(Math.sin((a * 6) / 2)), q = R * (0.24 + 0.32 * Math.pow(Math.sin(PI * Math.pow(u, 1.3)), 0.8)) * (1 - 0.95 * smooth(0.72, 1, u)) * (0.86 + 0.18 * rib), c = mix(mix('#b9c795', '#f3efda', smooth(0.15, 0.75, u) * k), '#fffdf6', smooth(0.7, 1, u) * k); return [Math.cos(a + tw) * q, R * 2.0 * u, Math.sin(a + tw) * q, mix(c, '#a9b985', Math.pow(1 - rib, 3) * 0.55), 0, u]; }));
  b.set({ trans: 0.2 }, () => b.ring(6, { L: R * 0.95, W: R * 0.12, prof: P.lance, tilt: 0.42, bend: -0.2, r0: R * 0.2, y0: -R * 0.05, c0: G.deep[0], c1: G.lime[1], nu: 4, nv: 2, pat: 0 }));
}
