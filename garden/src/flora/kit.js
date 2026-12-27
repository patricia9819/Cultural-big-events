// 花藝零件庫：莖、葉、花心、花苞、種子、嫩芽
import * as THREE from 'three';
import { Batch, P, PAT, prof } from '../core/batch.js';
import { C, mix, lighten, darken, vary, TAU, PI, GOLDEN, clamp, lerp, smooth, frame, M, T, RX, RY, RZ, S } from '../core/util.js';

export { Batch, P, PAT, prof, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, clamp, lerp, smooth, frame, M, T, RX, RY, RZ, S };

// 葉色（莫蘭迪綠）
export const G = {
  sage: ['#8ea385', '#b3c4a4'], deep: ['#6f8a6e', '#97ad8b'], mint: ['#93b39a', '#bfd6bb'], olive: ['#949c72', '#bcc194'], blue: ['#7f9f95', '#aac6ba'],
  grey: ['#9aa996', '#c3ccb9'], lime: ['#a8b87f', '#d0d9a6'], dark: ['#58745f', '#7f9a7c'], red: ['#a3837a', '#b9b08e'], teal: ['#6f9793', '#a5c6bf'], violet: ['#857f9f', '#b0b3c4'], cream: ['#c9cba6', '#e6e4c6'],
};
P.fan = (t) => 0.16 + 0.84 * Math.pow(Math.sin((PI / 2) * Math.min(1, t * 1.04)), 0.9);       // 扇形、平頭
P.fanSoft = (t) => 0.2 + 0.8 * Math.pow(Math.sin((PI / 2) * Math.min(1, t * 1.15)), 0.8) * (1 - 0.16 * smooth(0.8, 1, t));
P.shell = (t) => 0.14 + 0.86 * Math.pow(Math.sin((PI / 2) * Math.min(1, t * 1.28)), 0.85) * (1 - 0.1 * smooth(0.82, 1, t));
P.hair = () => 1;
P.sword = prof(0.12, 0.8, 2.6, 1.1);
P.egg = prof(0.5, 0.42, 2.2, 1.7);

// ---- 莖 ----
// 以角度積分：th0 起始傾角、arch 總彎曲量、az 方位
export function path(o) {
  const n = o.n || 8, L = o.L, th0 = o.th0 || 0, arch = o.arch || 0, ap = o.archP || 1.5, az = o.az || 0, wob = o.wob || 0, ph = o.ph || 0, tw = o.tw || 0;
  let x = o.x || 0, y = o.y || 0, z = o.z || 0; const pts = [[x, y, z]];
  for (let i = 1; i <= n; i++) { const t = (i - 0.5) / n, th = th0 + arch * Math.pow(t, ap), a = az + wob * Math.sin(t * 5 + ph) + tw * t; x += Math.sin(th) * Math.cos(a) * L / n; z += Math.sin(th) * Math.sin(a) * L / n; y += Math.cos(th) * L / n; pts.push([x, y, z]); }
  return wrapPath(pts);
}
export function wrapPath(pts) {
  const n = pts.length - 1;
  const at = (t) => { const f = clamp(t) * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
  const dir = (t) => { const a = at(t - 0.06), b = at(t + 0.06), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; return d.map((v) => v / l); };
  return { pts, at, dir, fr: (t, roll = 0, s = 1) => frame(at(t), dir(t), roll, s) };
}
export function stem(b, p, r0, r1, c, seg = 5) { const a = C(Array.isArray(c) && typeof c[0] === 'string' ? c[0] : c), e = C(Array.isArray(c) && typeof c[0] === 'string' ? c[1] : c); return b.set({ pat: 0, trans: 0.1 }, () => b.tube(p.pts, (t) => lerp(r0, r1, t), (t) => mix(a, e, t), seg)); }

// 便宜的小八面體（花藥、花粉、露珠狀小點）
export function bead(b, x, y, z, r, c, sy = 1, c2) {
  c = C(c); c2 = c2 ? C(c2) : lighten(c, 0.25); const v0 = b.count, i0 = b.idx.length, h = r * sy;
  b.vert(x, y - h, z, darken(c, 0.12)); b.vert(x + r, y, z, c); b.vert(x, y, z - r, c); b.vert(x - r, y, z, c); b.vert(x, y, z + r, c); b.vert(x, y + h, z, c2);
  for (let i = 0; i < 4; i++) { const a = v0 + 1 + i, d = v0 + 1 + ((i + 1) % 4); b.tri(v0, d, a); b.tri(v0 + 5, a, d); }
  return b.smoothFrom(v0, i0);
}
// 細絲（花絲、鬚）
export function thread(b, pts, r, c, c2) { const a = C(c), e = C(c2 || c); return b.set({ pat: 0 }, () => b.tube(pts, r, (t) => mix(a, e, t), 3)); }

// ---- 葉 ----
export function leaf(b, o) {
  const g = o.g || G.sage; const [c0, c1] = g;
  return b.set({ trans: o.trans ?? 0.35 }, () => b.petal({ L: 0.1, W: 0.025, prof: P.leaf, tilt: 0.9, bend: 0.5, bendP: 1.2, cup: 0.12, fold: 0.22, nu: 6, nv: 4, dense: 1, c0, c1, ce: lighten(C(c1), 0.35), ew: 0.6, pat: PAT.vein, gp: 0.8, ...o }));
}
// 沿莖互生／對生的葉
export function leaves(b, p, o, r) {
  const n = o.n || 5, t0 = o.t0 ?? 0.15, t1 = o.t1 ?? 0.75, per = o.per || 1; let a = o.a0 ?? r() * TAU;
  for (let i = 0; i < n; i++) { const t = n === 1 ? t0 : lerp(t0, t1, i / (n - 1)), k = lerp(1, o.taper ?? 0.6, i / Math.max(1, n - 1)); for (let j = 0; j < per; j++) b.at(p.fr(t), () => leaf(b, { ...o, n: undefined, phi: a + (j / per) * TAU + r.s(0.2), L: o.L * k * (1 + r.s(0.08)), W: o.W * k, tilt: (o.tilt ?? 0.9) + r.s(0.12), g: [vary(o.g ? o.g[0] : G.sage[0], r, 0.06), vary(o.g ? o.g[1] : G.sage[1], r, 0.06)] })); a += per > 1 ? (o.dec ?? PI / per) : GOLDEN; }
}
// 基生葉叢
export function basal(b, n, o, r) {
  for (let i = 0; i < n; i++) { const a = (o.a0 || 0) + i * (o.step || GOLDEN), k = 1 + r.s(0.14); const g = o.g || G.sage; b.at(T(Math.cos(a) * (o.rad || 0.012), 0, Math.sin(a) * (o.rad || 0.012)), () => leaf(b, { ...o, phi: a + r.s(0.15), L: o.L * k * (o.lk ? o.lk(i / n) : 1), tilt: (o.tilt ?? 0.75) + r.s(0.16) + (o.tk ? o.tk(i / n) : 0), g: [vary(g[0], r, 0.07), vary(g[1], r, 0.07)] })); }
}
// 劍形葉（鬱金香、水仙、鳶尾）
export const blade = (b, n, o, r) => basal(b, n, { prof: P.blade, pat: PAT.para, W: 0.012, tilt: 0.16, bend: 0.9, bendP: 2.2, cup: 0.35, fold: 0.1, nu: 8, nv: 4, ...o }, r);

// 複葉：玫瑰五小葉、牡丹、荷包牡丹……
export function compound(b, f, o, r) {
  const g = o.g || G.sage, n = o.n || 5, L = o.L; const pairs = (n - 1) / 2;
  b.at(f, () => b.at(M(RY(-(o.phi || 0)), RZ(-(o.tilt ?? 0.9))), () => {
    const p = path({ L, arch: o.arch ?? 0.5, az: 0, n: 5 }); stem(b, p, L * 0.012, L * 0.008, g[0], 4);
    const lf = (t, a, k) => b.at(p.fr(t), () => leaf(b, { L: o.ll * k, W: o.lw * k, phi: a, tilt: 1.05, bend: 0.35, g, saw: o.saw ?? 0.12, prof: o.prof || P.leaf, nu: o.nu || 7, notch: o.notch || 0, nW: o.nW, teeth: o.teeth || 0, teethN: o.teethN }));
    for (let i = 0; i < pairs; i++) { const t = lerp(0.36, 0.82, pairs === 1 ? 0.6 : i / (pairs - 1)); lf(t, PI / 2 + r.s(0.12), 0.85); lf(t, -PI / 2 + r.s(0.12), 0.85); }
    b.at(p.fr(1), () => leaf(b, { L: o.ll, W: o.lw, phi: 0, tilt: 0.35, bend: 0.5, g, saw: o.saw ?? 0.12, prof: o.prof || P.leaf, nu: o.nu || 7, notch: o.notch || 0, nW: o.nW, teeth: o.teeth || 0, teethN: o.teethN }));
  }));
}
// 掌狀葉：飛燕草、聖誕玫瑰
export function palmate(b, f, o, r) {
  const g = o.g || G.sage, n = o.n || 7;
  b.at(f, () => b.at(M(RY(-(o.phi || 0)), RZ(-(o.tilt ?? 0.7))), () => {
    const p = path({ L: o.pl, arch: 0.35, n: 4 }); stem(b, p, o.pl * 0.016, o.pl * 0.011, g[0], 4);
    b.at(M(p.fr(1), RZ(-(o.face ?? 0.7))), () => { for (let i = 0; i < n; i++) { const a = lerp(-2.25, 2.25, i / (n - 1)), k = 1 - 0.32 * Math.pow(Math.abs(a) / 2.25, 1.5); leaf(b, { phi: a, L: o.L * k, W: o.W * k, tilt: 1.42, bend: o.bend ?? 0.25, prof: o.prof || P.drop, saw: o.saw ?? 0.2, nu: o.nu || 7, g, teeth: o.teeth || 0, teethN: o.teethN || 3 }); } });
  }));
}
// 羽絲葉：波斯菊、黑種草
export function feathery(b, f, o, r) {
  const g = o.g || G.lime;
  b.at(f, () => b.at(M(RY(-(o.phi || 0)), RZ(-(o.tilt ?? 0.8))), () => {
    const p = path({ L: o.L, arch: 0.45, n: 5 }); thread(b, p.pts, o.L * 0.009, g[0], g[1]); const n = o.n || 5;
    for (let i = 0; i < n; i++) for (const s of [1, -1]) { const t = lerp(0.25, 0.95, i / (n - 1)), k = (1 - 0.55 * Math.abs(t - 0.5)) * o.L * 0.42; b.at(p.fr(t), () => b.petal({ phi: s * PI / 2 + r.s(0.35), L: k, W: o.L * 0.012, prof: P.hair, tilt: 0.75 + r.s(0.15), bend: -0.3, nu: 3, nv: 1, c0: g[0], c1: g[1], pat: 0, ew: 0 })); }
  }));
}
// 捲鬚
export function tendril(b, f, L, c, turns = 2.4, r0 = 0.14) { b.at(f, () => { const pts = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = t * turns * TAU, rr = L * r0 * (1 - t * 0.6) * smooth(0, 0.3, t); pts.push([L * t * 0.7 + Math.cos(a) * rr - rr, L * 0.25 * t + Math.sin(a) * rr, Math.sin(a) * rr * 0.5]); } thread(b, pts, L * 0.012, c); }); }

// ---- 花心 ----
// 向日葵式螺旋排列的小圓點
export function disc(b, o) {
  const n = o.n || 46, R = o.r, c0 = C(o.c0), c1 = C(o.c1 || o.c0), dome = o.dome ?? 0.4, s = o.s || R * 1.05 / Math.sqrt(n), h = o.h || s * 1.1;
  b.set({ pat: 0, trans: 0.05 }, () => {
    b.lathe([[R * 1.02, -R * 0.12], [R * 1.0, R * 0.02], [R * 0.75, R * dome * 0.42], [R * 0.4, R * dome * 0.8], [0.0001, R * dome]], 12, darken(c0, 0.22), { hard: false });
    for (let i = 0; i < n; i++) {
      const k = Math.sqrt((i + 0.5) / n), a = i * GOLDEN, x = Math.cos(a) * R * k, z = Math.sin(a) * R * k, y = R * dome * (1 - k * k) * 0.96, c = mix(c0, c1, k), v0 = b.count, i0 = b.idx.length, nx = x * dome * 1.4, nz = z * dome * 1.4;
      const q = 4; for (let j = 0; j < q; j++) { const an = a + (j / q) * TAU; b.vert(x + Math.cos(an) * s, y - s * 0.2, z + Math.sin(an) * s, darken(c, 0.16)); }
      b.vert(x + nx * 0.4, y + h, z + nz * 0.4, lighten(c, 0.22)); for (let j = 0; j < q; j++) b.tri(v0 + j, v0 + q, v0 + ((j + 1) % q)); b.smoothFrom(v0, i0);
    }
  });
}
// 一圈雄蕊
export function stamens(b, o, r) {
  const n = o.n || 14, cf = C(o.cf || '#f0e6c8'), ca = C(o.ca || '#d9b06c'), as = o.as || o.L * 0.09;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + (r ? r.s(0.14) : 0), th = (o.tilt ?? 0.5) + (r ? r.s(o.jt ?? 0.16) : 0), L = o.L * (1 + (r ? r.s(0.12) : 0)), bd = o.bend || 0, p = [];
    let x = o.r0 || 0, y = o.y0 || 0; p.push([x * Math.cos(a), y, x * Math.sin(a)]); const seg = o.seg || 3;
    for (let k = 1; k <= seg; k++) { const an = th + bd * (k / seg); x += Math.sin(an) * L / seg; y += Math.cos(an) * L / seg; p.push([x * Math.cos(a), y, x * Math.sin(a)]); }
    thread(b, p, o.w || L * 0.014, cf); const e = p[seg]; b.set({ pat: 0 }, () => bead(b, e[0], e[1], e[2], as, ca, o.asy || 1.5));
  }
}
// 花萼
export const sepals = (b, o) => b.set({ trans: 0.2 }, () => b.ring(o.n || 5, { L: 0.03, W: 0.008, prof: P.point, tilt: 2.0, bend: 0.4, c0: G.sage[0], c1: G.sage[1], nu: 3, nv: 2, pat: 0, ew: 0.4, y0: -0.002, ...o }));
// 蒴果／子房
export function pod(b, o) {
  const R = o.r, H = o.h, c = C(o.c), n = o.ribs || 8;
  b.set({ pat: 0 }, () => {
    b.lathe([[R * 0.35, 0], [R * 0.86, H * 0.25], [R, H * 0.55], [R * 0.82, H * 0.86], [R * 0.7, H * 0.95]], 14, (t) => mix(darken(c, 0.12), lighten(c, 0.12), t), { flute: n, fluteA: 0.07, hard: false });
    b.lathe([[R * 0.7, H * 0.95], [R * 0.98, H * 1.0], [R * 0.9, H * 1.05], [0.0001, H * 1.09]], 14, C(o.cap || lighten(c, 0.3)), { flute: n, fluteA: 0.12 });
    if (o.rays) for (let i = 0; i < n; i++) b.petal({ phi: (i / n) * TAU, L: R * 0.86, W: R * 0.09, prof: P.hair, tilt: PI / 2, y0: H * 1.1, nu: 1, nv: 1, c0: o.rays, c1: o.rays, ew: 0, pat: 0 });
  });
}

// ---- 鐘形花 ----  +Y 為開口方向
export function bell(b, o) {
  const R = o.R, L = o.L, n = o.lobes || 5, ld = o.ld ?? 0.28, fl = o.flare ?? 0.35, c0 = C(o.c0), c1 = C(o.c1 || o.c0), cl = o.lip ? C(o.lip) : lighten(c1, 0.45), hq = b.q > 1.2 ? 1.5 : 1, nu = Math.round((o.nu || 7) * hq), nv = n * Math.round((o.sv || 4) * hq), neck = o.neck ?? 0.35, belly = o.belly ?? 0.85, ph = o.ph || 0, sq = o.sq || 0;
  const v0 = b.count, i0 = b.idx.length;
  b.set({ pat: o.pat ?? PAT.crepe, trans: o.trans ?? 0.6 }, () => {
    for (let i = 0; i <= nu; i++) {
      const u = i / nu;
      for (let j = 0; j <= nv; j++) {
        const a = (j / nv) * TAU, lobe = Math.pow(Math.abs(Math.cos((a * n) / 2)), o.lp || 0.7), k = u * (1 - ld * (1 - lobe) * smooth(0.35, 1, u));
        let rr = R * (u < 0.5 ? lerp(neck, belly, Math.sin((PI / 2) * Math.min(1, u * 2))) : lerp(belly, 1, smooth(0.5, 1, u)));
        rr *= 1 + sq * Math.cos(a * n) * smooth(0.1, 0.5, u) * 0.5; // 瓜稜
        const curl = fl * R * Math.pow(smooth(0.62, 1, u), 1.4) * lobe; rr += curl;
        const y = L * k - (o.curlUp || 0) * L * Math.pow(smooth(0.78, 1, u), 2) * lobe;
        let c = mix(c0, c1, Math.pow(u, o.gp || 1)); if (o.margin) c = mix(c, o.margin, smooth(0.55, 0.95, u)); if (i === nu) c = mix(c, cl, 0.8);
        b.vert(Math.cos(a + ph) * rr, y, Math.sin(a + ph) * rr, c, Math.sin((a * n) / 2) , u);
      }
    }
    const w = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = v0 + i * w + j; b.quad(a, a + w, a + w + 1, a + 1); }
    b.smoothFrom(v0, i0);
    const N = b.N.a; for (let i = 0; i <= nu; i++) { const a = (v0 + i * w) * 3, d = (v0 + i * w + nv) * 3; for (let k = 0; k < 3; k++) { const s = (N[a + k] + N[d + k]) / 2; N[a + k] = N[d + k] = s; } }
  });
  if (o.cap) b.set({ pat: 0 }, () => b.ball(0, 0, 0, R * (o.capR || 0.42), o.cap, { nu: 3, nv: 6, sy: 0.8 }));
  if (o.tongue) { thread(b, [[0, L * 0.2, 0], [0, L * 0.92, 0]], R * 0.045, o.tongue); bead(b, 0, L * 0.95, 0, R * 0.12, o.tongue, 1.3); }
}

// ---- 花苞 ----  +Y 為頂端
export function bud(b, o) { // 圓錐花苞：外包花萼，露出花色
  const { R, H } = o, c = C(o.c), n = o.n || 5, g = o.g || G.sage;
  b.set({ trans: 0.3 }, () => { for (let i = 0; i < n; i++) b.petal({ phi: i * GOLDEN, L: H, W: R * 1.05, prof: P.egg, tilt: 0.42, bend: -0.72, bendP: 0.8, wrap: 1, r0: R * 0.25, y0: H * 0.04, c0: darken(c, 0.12), c1: lighten(c, 0.1), nu: 5, nv: 4, pat: PAT.crepe }); });
  if (o.sepal !== 0) b.set({ trans: 0.2 }, () => b.ring(o.sn || 5, { L: H * (o.sepal || 0.72), W: R * 0.62, prof: P.point, tilt: 0.55, bend: -0.75, bendP: 0.7, wrap: 0.8, r0: R * 0.3, c0: g[0], c1: g[1], nu: 4, nv: 2, pat: 0, tip: 0.5, phi: 0.3 }));
  b.set({ pat: 0 }, () => b.ball(0, H * 0.02, 0, R * 0.42, g[0], { nu: 3, nv: 6 }));
}
export function spearBud(b, o) { // 長形花苞（百合、鳶尾、孤挺）
  const { R, H } = o, c0 = C(o.g ? o.g[1] : G.lime[1]), c = C(o.c);
  b.set({ trans: 0.3 }, () => { for (let i = 0; i < 3; i++) b.petal({ phi: (i / 3) * TAU, L: H, W: R * 1.25, prof: P.egg, tilt: 0.16, bend: -0.34, wrap: 1, r0: R * 0.35, c0, cm: mix(c0, c, 0.6), c1: c, nu: 6, nv: 4, pat: PAT.para }); });
}
export function buttonBud(b, o) { // 菊科花苞：綠色總苞＋露出瓣尖
  const { R } = o, g = o.g || G.sage;
  b.set({ trans: 0.2 }, () => { b.ring(9, { L: R * 1.25, W: R * 0.36, prof: P.point, tilt: 0.95, bend: -1.15, bendP: 0.8, r0: R * 0.25, c0: g[0], c1: g[1], nu: 4, nv: 2, pat: 0, wrap: 0.6 }); b.ring(9, { phi: 0.35, L: R * 1.05, W: R * 0.32, prof: P.point, tilt: 1.15, bend: -1.1, bendP: 0.8, r0: R * 0.3, c0: g[0], c1: g[1], nu: 3, nv: 2, pat: 0, wrap: 0.6 }); });
  b.ring(o.n || 10, { L: R * 1.5, W: R * 0.24, prof: P.strap, tilt: 0.42, bend: -0.5, r0: R * 0.3, y0: R * 0.2, c0: o.c, c1: lighten(C(o.c), 0.2), nu: 3, nv: 2, wrap: 0.5 });
  if (o.cc) b.set({ pat: 0 }, () => b.ball(0, R * 0.85, 0, R * 0.42, o.cc, { nu: 3, nv: 7 }));
}
export function greenBall(b, R, n, c, c2, r) { // 未開的球狀花序
  b.set({ pat: 0, trans: 0.1 }, () => { b.ball(0, 0, 0, R * 0.82, darken(C(c), 0.15), { nu: 5, nv: 9 }); for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * GOLDEN; bead(b, Math.cos(a) * q * R * 0.86, y * R * 0.86, Math.sin(a) * q * R * 0.86, R * 0.16, vary(mix(c, c2, r()), r, 0.08), 1.1); } });
}

// ---- 小花 ----
export function floret(b, o) { // n 瓣小花（繡球、福祿考……）
  const n = o.n || 4, R = o.R; b.ring(n, { L: R, W: o.W || R * 0.5, prof: o.prof || P.round, tilt: o.tilt ?? 1.25, bend: o.bend ?? 0.2, cup: o.cup ?? 0.15, c0: o.c0 || o.c, c1: o.c, nu: o.nu || 2, nv: o.nv || 2, r0: R * 0.06, phi: o.phi || 0, pat: o.pat ?? 1, notch: o.notch || 0, ew: 0.6, tip: o.tip || 0, gp: o.gp });
  if (o.eye) bead(b, 0, R * 0.06, 0, R * (o.eyeR || 0.17), o.eye, 0.8);
}
// 在球面上均勻排列
export function onSphere(n, fn, o = {}) { const y0 = o.y0 ?? -1, y1 = o.y1 ?? 1; for (let i = 0; i < n; i++) { const y = y1 - ((y1 - y0) * (i + 0.5)) / n, q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * GOLDEN; fn([Math.cos(a) * q, y, Math.sin(a) * q], i); } }

// ---- 種子（0%） ----
export function seed(b, sp, r) {
  const { type, c, c2, n = 1, s = 1 } = sp, A = C(c), B2 = C(c2 || lighten(A, 0.35)), k = 0.03 * s;
  const place = (i, m) => { if (n === 1) return T(0, k * 0.55, 0); const a = i * GOLDEN + r.s(0.3), q = 0.052 * Math.sqrt((i + 0.4) / n) * (m || 1.35); return T(Math.cos(a) * q, k * 0.32, Math.sin(a) * q); };
  b.set({ pat: 0, trans: 0.05, glow: sp.glow || 0 }, () => {
    for (let i = 0; i < n; i++) b.at(M(place(i), RY(r() * TAU), RZ(r.s(0.5)), RX(r.s(0.4))), () => {
      if (type === 'bulb') { // 球根：一層層紙皮
        b.lathe([[k * 0.25, -k * 0.55], [k * 0.8, -k * 0.3], [k * 0.98, k * 0.1], [k * 0.78, k * 0.62], [k * 0.34, k * 1.15], [k * 0.12, k * 1.5]], 12, (t) => mix(A, B2, smooth(0.1, 0.9, t)), { flute: 9, fluteA: 0.03, hard: false });
        b.set({ trans: 0.4 }, () => b.ring(4, { L: k * 1.9, W: k * 0.62, prof: P.egg, tilt: 1.15, bend: -1.35, bendP: 0.6, wrap: 1, r0: k * 0.55, y0: -k * 0.3, c0: A, c1: lighten(B2, 0.2), nu: 5, nv: 4, pat: PAT.para }, r));
        b.ring(3, { L: k * 0.75, W: k * 0.17, prof: P.point, tilt: 0.14, bend: -0.05, r0: k * 0.05, y0: k * 1.2, c0: '#dfe3bd', c1: '#a9bd8c', nu: 3, nv: 2, wrap: 1 });
      } else if (type === 'flat') b.lathe([[0.0001, -k * 0.12], [k * 0.6, -k * 0.1], [k * 0.86, 0], [k * 0.6, k * 0.12], [0.0001, k * 0.17]], 12, (t) => mix(A, B2, Math.abs(t - 0.5) * 2), {});
      else if (type === 'stripe') { b.petal({ L: k * 1.7, W: k * 0.42, prof: P.drop, tilt: PI / 2, cup: -0.7, c0: A, c1: A, stripe: B2, stripeK: 16, nu: 6, nv: 6, y0: k * 0.3, r0: -k * 0.8 }); b.petal({ L: k * 1.7, W: k * 0.42, prof: P.drop, tilt: PI / 2, cup: 0.5, c0: A, c1: A, nu: 6, nv: 4, y0: k * 0.05, r0: -k * 0.8 }); } else if (type === 'tuber') { for (let j = 0; j < 6; j++) { const a = (j / 6) * TAU + r.s(0.2), L = k * r.r(1.0, 1.5); const p = path({ L, th0: 1.9, arch: 0.5, az: a, n: 5, y: k * 0.25 }); b.tube(p.pts, (t) => k * 0.27 * Math.sin(PI * (0.16 + t * 0.8)), (t) => mix(A, B2, t), 7, { cap: true }); } b.ball(0, k * 0.36, 0, k * 0.3, B2); } else if (type === 'wing') { b.ball(0, 0, 0, k * 0.34, A, { sy: 0.6 }); b.set({ trans: 0.7 }, () => { for (const q of [0, PI]) b.petal({ phi: q, L: k * 1.25, W: k * 0.6, prof: P.round, tilt: 1.45, bend: 0.2, c0: B2, c1: lighten(B2, 0.3), nu: 5, nv: 4, pat: PAT.para }); }); } else if (type === 'hook') { const p = []; for (let j = 0; j <= 12; j++) { const a = (j / 12) * 4.4, q = k * 0.55; p.push([Math.cos(a) * q, j * k * 0.02, Math.sin(a) * q]); } b.tube(p, (t) => k * 0.24 * Math.sin(PI * (0.08 + t * 0.86)), (t) => mix(A, B2, t), 6); } else if (type === 'puff') { b.ball(0, 0, 0, k * 0.2, A, { sy: 2 }); thread(b, [[0, k * 0.3, 0], [0, k * 1.3, 0]], k * 0.03, B2); b.ring(12, { L: k * 0.7, W: k * 0.035, prof: P.hair, tilt: 1.1, y0: k * 1.3, nu: 2, nv: 1, c0: '#ffffff', c1: '#ffffff', ew: 0 }); } else if (type === 'star') { b.ring(5, { L: k * 0.95, W: k * 0.42, prof: P.point, tilt: 1.35, bend: 0.1, cup: -0.35, c0: B2, c1: A, nu: 4, nv: 4 }); b.ring(5, { L: k * 0.95, W: k * 0.42, prof: P.point, tilt: 1.75, bend: -0.1, cup: 0.3, c0: B2, c1: A, nu: 3, nv: 2 }); b.ball(0, 0, 0, k * 0.3, lighten(B2, 0.4)); } else if (type === 'pearl') b.ball(0, k * 0.1, 0, k * 0.55, A, { nu: 8, nv: 12, c2: B2 }); else if (sp.draw) sp.draw(b, k, i, r); else b.ball(0, 0, 0, k * 0.42, A, { nu: 5, nv: 8, sy: 0.82, c2: B2 }); // grain
    });
  });
}
// ---- 嫩芽（25%） ----
export function sprout(b, sp, r) {
  const g = sp.g || G.mint, k = sp.s || 1, t = sp.tint ? [mix(g[0], sp.tint, 0.45), mix(g[1], sp.tint, 0.3)] : g;
  if (sp.type === 'spear') { // 單子葉：尖尖的葉芽
    const n = sp.n || 3; for (let i = 0; i < n; i++) { const a = i * 2.2 + r.s(0.3), q = i === 0 ? 0 : 0.02 * k; b.at(T(Math.cos(a) * q, 0, Math.sin(a) * q), () => { b.set({ trans: 0.4 }, () => { b.petal({ phi: a, L: (0.12 - i * 0.018) * k, W: 0.017 * k, prof: P.blade, tilt: 0.12, bend: 0.3, bendP: 2, wrap: 1, cup: 0.5, r0: 0.004, c0: '#e6e3c4', cm: t[0], c1: t[1], nu: 6, nv: 4, pat: PAT.para }); b.petal({ phi: a + PI, L: (0.085 - i * 0.012) * k, W: 0.016 * k, prof: P.blade, tilt: 0.2, bend: 0.45, bendP: 2, wrap: 1, r0: 0.004, c0: '#e6e3c4', cm: t[0], c1: t[1], nu: 6, nv: 4, pat: PAT.para }); }); }); }
  } else if (sp.type === 'curl') { // 蕨捲芽
    const n = sp.n || 3; for (let i = 0; i < n; i++) { const a = i * 2.1 + r.s(0.3), p = []; const H = (0.09 - i * 0.014) * k; for (let j = 0; j <= 20; j++) { const u = j / 20; if (u < 0.55) p.push([0.01 * u, H * u / 0.55, 0]); else { const v = (u - 0.55) / 0.45, an = -v * 1.35 * TAU, q = 0.021 * k * (1 - v * 0.72); p.push([0.0055 + 0.021 * k - Math.cos(an) * q, H - Math.sin(an) * q, 0]); } } b.at(M(T(Math.cos(a) * 0.022 * k, 0, Math.sin(a) * 0.022 * k), RY(-a)), () => { b.set({ pat: 0, trans: 0.2 }, () => b.tube(p, (u) => 0.0052 * k * (1 - u * 0.55), (u) => mix(t[0], t[1], u), 6)); }); }
    basal(b, 4, { L: 0.045 * k, W: 0.014 * k, tilt: 1.05, g: t }, r);
  } else if (sp.type === 'rosette') { basal(b, sp.n || 6, { L: 0.062 * k, W: 0.02 * k, tilt: 1.0, bend: 0.4, g: t, prof: sp.prof || P.spoon, saw: sp.saw || 0 }, r); } else { // 雙子葉
    const H = (sp.h || 0.052) * k, p = path({ L: H, wob: 0.4, th0: r.s(0.12), n: 5 }); stem(b, p, 0.0042 * k, 0.0034 * k, ['#e2dcc0', t[0]], 6);
    b.at(p.fr(1), () => { for (const q of [0, PI]) leaf(b, { phi: q + 0.35, L: 0.044 * k, W: 0.02 * k, prof: sp.cot === 'heart' ? P.spoon : P.round, notch: sp.cot === 'heart' ? 0.2 : 0, nW: 0.35, tilt: 1.12, bend: 0.3, cup: 0.25, g: [t[0], lighten(C(t[1]), 0.15)], pat: 0 }); for (const q of [PI / 2, -PI / 2]) leaf(b, { phi: q + 0.35, L: 0.036 * k, W: 0.011 * k, prof: sp.prof || P.leaf, tilt: 0.5, bend: 0.4, g: t, saw: sp.saw || 0 }); });
  }
}
// 莖束：依階段長高的共同邏輯；fn(p, i, n) 畫葉與花
export const HK = [0, 0, 0.52, 0.88, 1]; // 各階段高度比例
export function clump(b, st, r, o, fn) {
  const n = st === 2 ? Math.max(2, Math.round(o.n * 0.6)) : o.n;
  for (let i = 0; i < n; i++) {
    const a = (o.a0 || 0) + i * GOLDEN + r.s(0.2), k = Math.sqrt((i + 0.25) / o.n), rad = (o.rad ?? 0.05) * k, h = o.h * (1 - (o.fall ?? 0.2) * k + r.s(0.05)) * HK[st];
    const p = path({ x: Math.cos(a) * rad, z: Math.sin(a) * rad, L: h, az: a, th0: (o.th0 ?? 0.05) + (o.lean ?? 0.35) * k, arch: (o.arch ?? 0.12) * k + (o.arch0 || 0), wob: o.wob ?? 0.25, ph: i * 2, n: o.seg || 7 });
    if (o.c) stem(b, p, o.r0 ?? 0.005, o.r1 ?? 0.0035, o.c, o.ss || 5);
    fn(p, i, n, a, k);
  }
}
