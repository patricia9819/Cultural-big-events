// 第三輯：天氣、日夜與造景觸發種（13 種）
import * as THREE from 'three';
import * as K from './kit.js';
import * as H from './heads.js';
import { toward, nod, obelisk, vine, azOf } from './parts.js';
const { P, PAT, G, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, M, T, RX, RY, RZ, S, path, wrapPath, stem, leaf, leaves, basal, blade, compound, palmate, feathery, tendril, disc, stamens, sepals, bud, spearBud, buttonBud, greenBall, onSphere, clump, bead, thread, bell, HK } = K;

// 月見草：四片心形瓣、十字柱頭，夜裡微微發亮
const primrose = (b, o, r) => { const R = o.R; b.set({ trans: 0.65, glow: o.glow ?? 0.35 }, () => { const q = { L: R, W: R * 0.62, prof: P.shell, flatTip: true, notch: 0.17, nW: 0.42, bend: -0.12, cup: 0.18, ruf: 0.02, c0: '#dfe3a0', cm: '#f6e9a2', c1: o.c, nu: 7, nv: 6, r0: R * 0.05, pat: PAT.rays }; b.ring(2, { ...q, tilt: 1.34, y0: -R * 0.02, phi: 0.4 }, r); b.ring(2, { ...q, tilt: 1.22, phi: 0.4 + PI / 2 }, r); }); stamens(b, { n: 8, L: R * 0.5, tilt: 0.55, cf: '#f3eec2', ca: '#ecc874', as: R * 0.045, asy: 2, w: R * 0.013 }, r); b.set({ pat: 0 }, () => { thread(b, [[0, 0, 0], [0, R * 0.52, 0]], R * 0.016, '#e8efc4'); b.at(T(0, R * 0.52, 0), () => b.ring(4, { L: R * 0.2, W: R * 0.028, prof: P.strap, tilt: 1.1, c0: '#e8efc4', c1: '#f6f8de', nu: 2, nv: 1 })); }); };

// 曇花：細長外瓣往後翻、雪白內瓣層層打開、滿滿的花絲
const cereus = (b, o, r) => { const R = o.R, op = o.open ?? 1; b.set({ trans: 0.7, glow: 0.45 }, () => {
  b.ring(12, { L: R * 1.16, W: R * 0.075, prof: P.lance, tilt: 1.72 * op, bend: -0.3, c0: '#d3a29c', c1: '#efd0c8', nu: 6, nv: 2, r0: R * 0.1, y0: -R * 0.1, pat: 0 }, r, { tilt: 0.14, L: 0.06, phi: 0.08 }); b.ring(10, { phi: 0.2, L: R * 1.08, W: R * 0.17, prof: P.point, tilt: 1.4 * op, bend: -0.36, cup: 0.18, c0: '#f3ead8', c1: '#fdf9f1', nu: 7, nv: 4, r0: R * 0.1, y0: -R * 0.05 }, r, { tilt: 0.08 });
  b.ring(9, { phi: 0.5, L: R * 1.0, W: R * 0.215, prof: P.point, tilt: 1.12 * op, bend: -0.42, cup: 0.22, c0: '#f1ecd4', c1: '#fffdf8', nu: 7, nv: 4, r0: R * 0.09 }, r, { tilt: 0.07 }); b.ring(8, { phi: 0.1, L: R * 0.88, W: R * 0.22, prof: P.point, tilt: 0.82 * op, bend: -0.42, cup: 0.26, c0: '#eef0d2', c1: '#fffdf8', nu: 6, nv: 4, r0: R * 0.08, y0: R * 0.03 }, r, { tilt: 0.07 }); });
  stamens(b, { n: 30, L: R * 0.62, tilt: 0.52, bend: 0.35, jt: 0.2, cf: '#fbf8ea', ca: '#f3dc9c', as: R * 0.022, w: R * 0.007, r0: R * 0.03 }, r); stamens(b, { n: 16, L: R * 0.44, tilt: 0.28, jt: 0.16, cf: '#fbf8ea', ca: '#f3dc9c', as: R * 0.022, w: R * 0.007 }, r);
  thread(b, [[0, 0, 0], [0, R * 0.44, 0], [R * 0.05, R * 0.82, 0]], R * 0.018, '#fbf6e2'); b.at(T(R * 0.05, R * 0.82, 0), () => b.ring(9, { L: R * 0.16, W: R * 0.016, prof: P.strap, tilt: 0.95, bend: 0.4, c0: '#fbf6e2', c1: '#fff6da', nu: 2, nv: 1, ew: 0 }));
  b.set({ pat: 0 }, () => { b.tube([[0, -R * 0.1, 0], [-R * 0.06, -R * 0.62, 0], [-R * 0.3, -R * 1.12, 0]], (t) => R * lerp(0.13, 0.07, t), (t) => mix('#cfa39a', '#a9b38f', t), 7); for (let i = 0; i < 9; i++) { const t = i / 9; b.at(M(T(-R * 0.3 * t * t, -R * (0.15 + t * 0.9), 0), RY(i * GOLDEN)), () => b.petal({ L: R * 0.2, W: R * 0.04, prof: P.point, tilt: 0.7, bend: 0.3, r0: R * 0.09, c0: '#cfa39a', c1: '#e8c5ba', nu: 2, nv: 2 })); } }); };

// 雪花蓮：三長三短
const snowdrop = (b, R, open) => { b.set({ trans: 0.65 }, () => { b.ring(3, { phi: PI / 6, L: R * 0.62, W: R * 0.27, prof: P.egg, tilt: 0.5, bend: -0.45, wrap: 0.8, notch: 0.16, nW: 0.35, r0: R * 0.05, c0: '#f7f8ef', cm: '#fbfbf4', c1: '#a9c493', gp: 1.5, nu: 5, nv: 4, pat: 0 }); b.ring(3, { phi: -PI / 6, L: R * 1.08, W: R * 0.34, prof: P.egg, tilt: 0.36 + open, bend: -0.36, cup: 0.45, r0: R * 0.05, c0: '#f3f4e8', c1: '#fffefa', nu: 6, nv: 4, pat: PAT.para }); }); b.set({ pat: 0 }, () => b.ball(0, -R * 0.12, 0, R * 0.15, '#a4bd8d', { nu: 4, nv: 7, sy: 1.3 })); };

// 蒲公英絨球
const puff = (b, R, r) => { b.set({ pat: 0 }, () => { b.ball(0, 0, 0, R * 0.14, '#cdb99a', { nu: 4, nv: 7 }); onSphere(76, (d, k) => { if (d[1] < -0.9) return; const e = d.map((v) => v * R * 0.8), s = d.map((v) => v * R * 0.24); thread(b, [d.map((v) => v * R * 0.12), s], R * 0.012, '#a48b72'); thread(b, [s, e], R * 0.004, '#f0e9dd'); b.set({ trans: 0.8 }, () => b.at(H.face(e, d), () => b.ring(9, { phi: k, L: R * 0.25, W: R * 0.011, prof: P.hair, tilt: 1.12, bend: 0.2, c0: '#fbf7f0', c1: '#ffffff', nu: 1, nv: 1, ew: 0 }))); }, { y0: -0.98 }); }); };

// 蜂蘭：花唇長得像一隻毛茸茸的小蜜蜂
const beeOrchid = (b, R, o, r) => { b.set({ trans: 0.55 }, () => { b.petal({ phi: 0, L: R * 0.95, W: R * 0.36, prof: P.egg, tilt: 1.35, bend: 0.2, c0: lighten(C(o.c), 0.25), c1: o.c, stripe: '#a9b38a', stripeK: 60, stripeA: 0.5, nu: 6, nv: 4 }); for (const s of [1, -1]) { b.petal({ phi: s * 2.0, L: R * 0.98, W: R * 0.35, prof: P.egg, tilt: 1.4, bend: 0.2, c0: lighten(C(o.c), 0.25), c1: o.c, stripe: '#a9b38a', stripeK: 60, stripeA: 0.5, nu: 6, nv: 4 }); b.petal({ phi: s * 0.85, L: R * 0.4, W: R * 0.09, prof: P.lance, tilt: 1.05, bend: 0.3, y0: R * 0.05, c0: '#c2b27c', c1: '#d8b9a4', nu: 3, nv: 2, pat: 0 }); } });
  b.set({ pat: 0 }, () => { b.at(M(T(-R * 0.3, R * 0.16, 0), S(1.35, 0.72, 1.02)), () => b.surf(9, 12, (u, v) => { const a = u * PI, f = v * TAU, s = Math.sin(a) * R * 0.33, x = Math.cos(a) * R * 0.36; const band = u > 0.3 ? smooth(0.32, 0.5, Math.abs(((u * 5.2) % 1) - 0.5)) : 0; return [x, Math.cos(f) * s, Math.sin(f) * s, mix('#8f6b58', '#f4dfae', band * 0.92), 0, 0]; }, true)); for (const s of [1, -1]) { b.at(M(T(-R * 0.16, R * 0.17, s * R * 0.32), RX(s * 0.5), S(1.1, 0.7, 0.6)), () => b.ball(0, 0, 0, R * 0.17, '#a47e68', { nu: 4, nv: 7, c2: '#c9a58a' })); bead(b, R * 0.14, R * 0.36, s * R * 0.1, R * 0.036, '#4b3d42'); } b.petal({ phi: 0, L: R * 0.34, W: R * 0.11, prof: P.round, tilt: 0.5, bend: -0.8, y0: R * 0.12, r0: 0, cup: 0.7, c0: '#cfd3a0', c1: '#e8e4b8', nu: 4, nv: 4 }); }); };

// 四葉幸運草的一片葉
const clover4 = (b, L, o = {}) => b.set({ trans: 0.4, glow: o.gold ? -1 : 0 }, () => { for (let i = 0; i < 4; i++) b.petal({ phi: i * PI / 2 + 0.4, L, W: L * 0.62, prof: P.shell, flatTip: true, arcTip: 0.12, notch: 0.24, nW: 0.3, tilt: 1.32 + (o.t || 0), bend: 0.18, fold: 0.2, c0: o.gold ? '#d9ab5c' : o.g[0], cm: o.gold ? '#efcf8e' : o.g[1], c1: o.gold ? '#e2b76c' : o.g[0], nu: 5, nv: 4, pat: o.gold ? 0 : PAT.vein, ew: 0.45 }); });

export const VOL3 = [
  {
    id: 'morningglory', zh: '牽牛花', en: 'Morning Glory', la: 'Ipomoea purpurea', lang: '黎明的約定、短暫的愛', hours: 5, base: 'sweetpea', cond: { phase: ['dawn'] }, need: 3, tone: '#c5cbef',
    how: '清晨時分，照料盛開的香豌豆', desc: '只在天剛亮時吹響的小喇叭，太陽一高就收工。早起的人，會得到它一整天的好心情。',
    seed: { type: 'pod', c: '#6e6268', c2: '#968892', n: 4, s: 0.8 }, sprout: { type: 'dicot', g: G.lime, cot: 'heart', h: 0.06 },
    build(b, st, r) {
      const Ht = 0.52, R = 0.105; obelisk(b, Ht, R, { n: 3, c: '#c4ab8d', c2: '#e0cdb2' }); const top = [0, 0, 0.5, 0.86, 1][st];
      for (let v = 0; v < 3; v++) { const p = vine(b, Ht, R, { a0: v * TAU / 3 + 0.3, turns: 0.9, top, ph: v * 2, c: G.lime }), m = Math.round(3 + top * 7); for (let j = 0; j < m; j++) { const t = (j + 0.6) / m, q = p.at(t), a = azOf(q), fp = path({ x: q[0], y: q[1], z: q[2], L: 0.022, az: a, th0: 0.9, n: 3 }); thread(b, fp.pts, 0.001, G.lime[1]); b.at(T(...fp.at(1)), () => { for (const s of [1, -1]) leaf(b, { phi: a + s * 0.42, L: 0.046, W: 0.0245, prof: P.heart, tilt: 1.15 + r.s(0.15), bend: 0.45, g: [vary(G.lime[0], r), vary(G.lime[1], r)], nu: 7 }); }); if (j % 3 === 1) tendril(b, M(T(...q), RY(-a)), 0.04, G.lime[1]); } }
      if (st > 2) { const cs = ['#93a9e6', '#dc9cc4', '#a998dd', '#9dc0ea', '#e2a9cf', '#8fa2e0', '#b9a6e4'], S0 = [[0.03, 0.12, 0.1], [-0.085, 0.19, 0.08], [0.085, 0.24, 0.07], [-0.02, 0.32, 0.09], [0.06, 0.41, 0.055], [-0.065, 0.43, 0.045], [0.005, 0.53, 0.03]];
        S0.forEach(([x, y, z], i) => { if (y > Ht * top + 0.04) return; const d = [x * 7 + r.s(0.15), 0.32, 1], q = [x * 0.5, y - 0.02, z * 0.45]; thread(b, [q, [x * 0.75, y - 0.01, z * 0.7], [x, y, z]], 0.0013, G.lime[1]); b.at(H.face([x, y, z], d), () => { if (st === 4 && i < 6) H.trumpet(b, { R: [0.046, 0.043, 0.045, 0.047, 0.041, 0.042][i], L: 0.05, c: cs[i] }); else { b.set({ trans: 0.4, pat: 0 }, () => b.lathe([[0.003, 0], [0.0055, 0.012], [0.0072, 0.03], [0.004, 0.044], [0.0002, 0.052]], 9, (t) => mix('#eceadb', cs[i], smooth(0.1, 0.6, t)), { flute: 5, fluteA: 0.16, hard: false })); sepals(b, { L: 0.016, W: 0.0035, tilt: 0.35 }); } }); }); }
    },
  },
  {
    id: 'eveningprimrose', zh: '月見草', en: 'Evening Primrose', la: 'Oenothera biennis', lang: '默默的愛、自由的心', hours: 5, base: 'poppy', cond: { phase: ['dusk', 'night'] }, need: 4, boost: 'lantern', tone: '#f6efc0',
    how: '黃昏或夜晚，照料盛開的虞美人（擺放月光提燈會更快）', desc: '別的花準備睡了，它才輕輕打開。淡淡的鵝黃像一小片月光，專門留給晚回家的人。',
    seed: { type: 'grain', c: '#85705f', c2: '#b39d86', n: 11, s: 0.48 }, sprout: { type: 'rosette', n: 6, g: G.sage, prof: P.lance },
    build(b, st, r) {
      basal(b, st === 2 ? 12 : 9, { L: 0.13, W: 0.017, prof: P.lance, tilt: 0.95, bend: 0.4, g: G.sage, saw: 0.05, nu: 8 }, r);
      clump(b, st, r, { n: 4, h: 0.5, rad: 0.045, lean: 0.42, c: ['#a98a80', G.sage[1]], r0: 0.0046, r1: 0.0032 }, (p, i) => {
        leaves(b, p, { n: st === 2 ? 7 : 11, L: 0.078, W: 0.0125, prof: P.lance, t0: 0.1, t1: 0.95, g: G.sage, tilt: 0.8, bend: 0.4, nu: 5, taper: 0.55 }, r);
        if (st > 2) for (let j = 0; j < 4; j++) { const t = [1, 0.88, 0.76, 0.64][j], q = p.at(t), a = PI / 2 + [0.1, 1.0, -0.9, 0.5][j] * (i % 2 ? -1 : 1) + r.s(0.2), fp = path({ x: q[0], y: q[1], z: q[2], L: 0.032, az: a, th0: j ? 0.75 : 0.35, n: 3 }), e = fp.at(1); stem(b, fp, 0.0018, 0.0022, ['#a98a80', G.lime[1]], 4); const d = [Math.cos(a) * 0.9, 0.42, Math.sin(a) * 0.6 + 0.55]; if (st === 4 && j < (i < 2 ? 3 : 2)) b.at(H.face(e, d), () => primrose(b, { R: [0.043, 0.038, 0.036][j], c: ['#fbf2bd', '#f9eeb0', '#fdf6cf', '#f9ecb8'][i] }, r)); else b.at(H.face(e, [d[0] * 0.7, 0.9, d[2] * 0.6]), () => spearBud(b, { R: 0.0055, H: 0.036, c: '#f6e9a2', g: G.lime })); }
      });
    },
  },
  {
    id: 'queennight', zh: '曇花', en: 'Queen of the Night', la: 'Epiphyllum oxypetalum', lang: '剎那即永恆', hours: 8, base: 'lily', cond: { phase: ['night'], weather: ['sunny', 'wind', 'cloudy'] }, need: 5, tone: '#f1ece2',
    how: '晴朗的夜晚，照料盛開的百合', desc: '一年只開幾個晚上，每次不過幾小時。能親眼看見它打開，本身就是一種被選中的好運。',
    seed: { type: 'pod', c: '#c98a86', c2: '#e6b9ae', n: 3, s: 0.85 }, sprout: { type: 'spear', g: G.mint, tint: '#c99a90', n: 3, s: 0.95 },
    build(b, st, r) {
      const n = st === 2 ? 7 : 11; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.3, L = [0.3, 0.26, 0.33, 0.24][i % 4] * (st === 2 ? 0.72 : 1); b.at(T(Math.cos(a) * 0.03, 0, Math.sin(a) * 0.025), () => b.set({ trans: 0.35 }, () => b.petal({ phi: a, L, W: 0.024, prof: P.blade, tilt: 0.18 + (i / n) * 0.35, bend: 0.9 + r.s(0.25), bendP: 1.8, saw: 0.16, fold: 0.06, c0: vary(G.sage[0], r), c1: vary(G.mint[1], r), nu: 14, nv: 4, pat: PAT.vein, dense: 1, stripe: '#d3dfbf', stripeK: 180, stripeA: 0.6 }))); }
      if (st > 2) { const F = [[-0.075, 0.33, 0.1, 0.088], [0.085, 0.27, 0.11, 0.078], [0.03, 0.42, 0.03, 0.07]]; F.forEach(([x, y, z, R], i) => { const d = [x * 3.5, 0.28, 1], base = [x * 0.35, y - 0.17, z * 0.2]; if (st === 4 && i < 2) { const m = H.face([x, y, z], d), e = new THREE.Vector3(-R * 0.3, -R * 1.12, 0).applyMatrix4(m); b.at(m, () => cereus(b, { R }, r)); stem(b, wrapPath([base, [lerp(base[0], e.x, 0.3), lerp(base[1], e.y, 0.55), lerp(base[2], e.z, 0.15)], [lerp(base[0], e.x, 0.7), lerp(base[1], e.y, 0.92), lerp(base[2], e.z, 0.55)], [e.x, e.y, e.z]]), 0.005, 0.0062, [G.sage[0], '#a9b38f'], 6); } else { const p = path({ x: base[0], y: base[1], z: base[2], L: 0.12, az: Math.atan2(z, x), th0: 0.7, arch: 0.7, n: 7 }); stem(b, p, 0.0042, 0.0052, [G.sage[0], '#cfa39a'], 6); b.at(H.face(p.at(1), [x * 4, 0.5, 1]), () => { b.set({ trans: 0.4 }, () => { for (let j = 0; j < 5; j++) b.petal({ phi: j * GOLDEN, L: 0.075, W: 0.017, prof: P.egg, tilt: 0.3, bend: -0.5, wrap: 1, r0: 0.004, c0: '#e6d6c4', c1: '#fbf6ea', nu: 6, nv: 4 }); b.ring(8, { L: 0.07, W: 0.0045, prof: P.lance, tilt: 0.42, bend: -0.45, r0: 0.006, c0: '#c9968f', c1: '#e5bdb4', nu: 5, nv: 2, pat: 0 }); }); }); } }); }
    },
  },
  {
    id: 'snowdrop', zh: '雪花蓮', en: 'Snowdrop', la: 'Galanthus nivalis', lang: '希望、慰藉', hours: 5, base: 'lilyvalley', cond: { weather: ['snow'] }, need: 3, tone: '#e6eee0',
    how: '下雪的日子，照料盛開的鈴蘭', desc: '雪還沒化，它就先探出頭來。白色的花瓣裡藏著一小點綠，那是春天偷偷寫好的簽名。',
    seed: { type: 'bulb', c: '#d3c4a8', c2: '#f3ecdc', s: 0.72, n: 4 }, sprout: { type: 'spear', g: G.blue, n: 4, s: 0.75 },
    build(b, st, r) {
      const n = st === 2 ? 6 : 10; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.5, k = Math.sqrt((i + 0.3) / 10) * 0.085, x = Math.cos(a) * k, z = Math.sin(a) * k; b.at(T(x, 0, z), () => blade(b, 3, { L: 0.13 * (st === 2 ? 0.75 : 1), W: 0.0072, prof: P.blade, tilt: 0.28, bend: 0.55, g: G.blue, a0: a, step: 2.3, rad: 0.004, nu: 6, nv: 2 }, r)); if (st > 2) { const p = path({ x, z, L: (0.235 - k * 0.6) * HK[st], az: a, th0: 0.06, arch: 0.2, n: 6 }); stem(b, p, 0.0026, 0.0019, [G.blue[0], G.lime[1]], 4); const q = p.at(1), az = 0.6 + i * 0.7; b.set({ trans: 0.4 }, () => b.at(p.fr(1), () => b.petal({ phi: az + PI, L: 0.026, W: 0.0045, prof: P.point, tilt: 0.12, bend: 0.5, c0: G.lime[0], c1: G.lime[1], nu: 4, nv: 2, pat: 0 }))); b.at(nod(b, q, az, 0.03, G.lime[1], { w: 0.0012, dz: 0.2, drop: 0.45 }), () => snowdrop(b, st === 4 && i < 9 ? 0.034 : 0.021, st === 4 && i < 9 ? 0.32 : -0.2)); } }
    },
  },
  {
    id: 'hellebore', zh: '聖誕玫瑰', en: 'Christmas Rose', la: 'Helleborus niger', lang: '撫慰不安的心', hours: 7, base: 'rose', cond: { weather: ['snow'] }, need: 5, tone: '#eadfe0',
    how: '下雪的日子，照料盛開的庭園玫瑰', desc: '冬天最深的時候，它捧著奶油色的小碗靜靜開著。不熱鬧，卻總讓人安心。',
    seed: { type: 'grain', c: '#5a5054', c2: '#867a7c', n: 7, s: 0.72 }, sprout: { type: 'dicot', g: G.dark, tint: '#a98a94' },
    build(b, st, r) {
      const n = st === 2 ? 6 : 8; for (let i = 0; i < n; i++) { const a = i * GOLDEN; palmate(b, T(Math.cos(a) * 0.025, 0, Math.sin(a) * 0.025), { pl: 0.12 * (1 + r.s(0.15)) * (st === 2 ? 0.8 : 1), L: 0.088, W: 0.0165, n: 7, phi: a, tilt: 0.62 + r() * 0.25, face: 0.7, g: G.dark, saw: 0.12, nu: 7, prof: P.lance }, r); }
      if (st > 2) clump(b, st, r, { n: 6, h: 0.29, rad: 0.045, lean: 0.62, arch: 0.18, c: ['#a38690', G.lime[1]], r0: 0.0046, r1: 0.0034 }, (p, i) => {
        leaves(b, p, { n: 2, per: 2, L: 0.038, W: 0.011, prof: P.egg, t0: 0.72, t1: 0.88, g: G.lime, tilt: 0.75, nu: 4 }, r); const V = [['#dfe3bf', '#fbf5ea', '#f3dcdc'], ['#c9b7a2', '#c79ab0', '#ab7f9c'], ['#e3e6c4', '#fdf9ef', '#f7e9e2'], ['#d6d2b0', '#eac6cf', '#dba8b8'], ['#e3e6c4', '#fdf9ef', '#f7e9e2'], ['#c9b7a2', '#c79ab0', '#ab7f9c']][i];
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.3, f: 1 }), () => { const R = [0.056, 0.05, 0.053, 0.048, 0.046][i], q = { L: R, W: R * 0.6, prof: P.round, bend: -0.12, cup: 0.22, c0: V[0], cm: V[1], c1: V[2], nu: 6, nv: 6, r0: R * 0.05, pat: i % 2 ? PAT.spots : 1, tip: 0.2 }; b.set({ trans: 0.5 }, () => { b.ring(3, { ...q, tilt: 1.36, y0: -R * 0.02 }, r, { phi: 0.1 }); b.ring(2, { ...q, phi: 1.15, tilt: 1.24 }, r, { phi: 0.3 }); b.ring(10, { L: R * 0.24, W: R * 0.06, prof: P.spoon, tilt: 0.95, cup: 0.8, c0: '#b9c98c', c1: '#dbe2ae', nu: 3, nv: 2, pat: 0 }); }); stamens(b, { n: 28, L: R * 0.42, tilt: 0.55, jt: 0.3, bend: 0.4, cf: '#eef0cf', ca: '#f1dc9a', as: R * 0.033, w: R * 0.009 }, r); b.ring(5, { L: R * 0.42, W: R * 0.035, prof: P.lance, tilt: 0.2, bend: 0.25, c0: '#b9c98c', c1: '#c99ab0', nu: 3, nv: 1, pat: 0 }); });
        else b.at(nod(b, p.at(1), 1.3 + i, 0.024, G.lime[1], { dz: 0.3 }), () => b.set({ trans: 0.35 }, () => b.ring(5, { L: 0.03, W: 0.013, prof: P.egg, tilt: 0.75, bend: -1.2, bendP: 0.8, wrap: 1, c0: V[0], c1: V[2], nu: 5, nv: 4 })));
      });
    },
  },
  {
    id: 'nigella', zh: '黑種草', en: 'Love-in-a-Mist', la: 'Nigella damascena', lang: '霧中的戀人', hours: 5, base: 'cornflower', cond: { weather: ['fog'] }, need: 3, tone: '#cbd9ec',
    how: '起霧的日子，照料盛開的矢車菊', desc: '淡藍的花躲在一團細絲後面，若隱若現。英文名叫「霧中之愛」，喜歡的人都懂。',
    seed: { type: 'grain', c: '#4b474d', c2: '#77717a', n: 14, s: 0.42 }, sprout: { type: 'dicot', g: G.lime, prof: P.lance, h: 0.06 },
    build(b, st, r) {
      clump(b, st, r, { n: 6, h: 0.37, rad: 0.05, lean: 0.5, wob: 0.6, c: G.lime, r0: 0.0034, r1: 0.0026, ss: 4 }, (p, i) => {
        const m = 5; for (let j = 0; j < m; j++) feathery(b, p.fr(lerp(0.12, 0.82, j / (m - 1))), { L: 0.085, phi: j * GOLDEN + i, g: G.sage, tilt: 0.8, n: 5 }, r);
        const mist = (R, t) => { for (let j = 0; j < 6; j++) { const a = j / 6 * TAU + 0.3; b.at(T(0, -R * 0.1, 0), () => { b.petal({ phi: a, L: R * 1.35, W: R * 0.018, prof: P.hair, tilt: t, bend: -0.5, c0: G.sage[0], c1: G.lime[1], nu: 5, nv: 1, pat: 0, ew: 0 }); for (let k = 0; k < 6; k++) { const u = 0.3 + k * 0.12, rr = Math.sin(t - 0.2) * R * 1.35 * u, y = Math.cos(t - 0.3) * R * 1.35 * u; for (const s of [1, -1]) b.at(M(T(Math.cos(a) * rr, y, Math.sin(a) * rr), RY(-a)), () => b.petal({ phi: s * 1.0, L: R * 0.36, W: R * 0.012, prof: P.hair, tilt: t - 0.15, bend: -0.3, c0: G.sage[1], c1: G.lime[1], nu: 2, nv: 1, pat: 0, ew: 0 })); } }); } };
        const c = ['#a3bbe8', '#c3cff2', '#93aee2', '#f1e4ee', '#b4c6ee', '#a3bbe8'][i];
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.75, f: 0.65 }), () => { const R = [0.045, 0.041, 0.043, 0.039, 0.04][i]; mist(R, 1.25); b.set({ trans: 0.55 }, () => { b.ring(8, { L: R, W: R * 0.3, prof: P.flame, tilt: 1.32, bend: 0.12, c0: '#eef0ea', cm: c, c1: c, r0: R * 0.08, nu: 6, nv: 4, pat: PAT.rays, tip: -0.3 }, r); b.ring(6, { phi: 0.3, L: R * 0.7, W: R * 0.22, prof: P.flame, tilt: 1.02, c0: '#eef0ea', c1: lighten(C(c), 0.2), r0: R * 0.07, nu: 5, nv: 4 }, r); }); stamens(b, { n: 18, L: R * 0.42, tilt: 0.95, bend: -0.2, cf: '#7f86ad', ca: '#5d5f86', as: R * 0.03, w: R * 0.009, r0: R * 0.08 }, r); b.set({ pat: 0 }, () => b.ball(0, R * 0.12, 0, R * 0.13, '#b4c495', { nu: 5, nv: 8, sy: 1.2 })); b.ring(5, { L: R * 0.42, W: R * 0.026, prof: P.lance, tilt: 0.55, bend: 0.9, y0: R * 0.2, c0: '#b4c495', c1: '#8f9bc0', nu: 4, nv: 1, pat: 0 }); });
        else if (st > 2) b.at(p.fr(1), () => { mist(0.032, st === 4 ? 1.0 : 0.6); if (st === 4) { b.set({ pat: PAT.para, trans: 0.4 }, () => b.lathe([[0.003, 0], [0.013, 0.008], [0.017, 0.02], [0.013, 0.033], [0.006, 0.04], [0.0002, 0.042]], 15, (t, v) => mix('#b9c99a', '#c79fae', Math.pow(Math.abs(Math.sin(v * PI * 5)), 6) * 0.9), { flute: 5, fluteA: 0.08, hard: false })); b.ring(5, { L: 0.015, W: 0.0012, prof: P.lance, tilt: 0.7, bend: 0.8, y0: 0.04, c0: '#b9c99a', c1: '#c79fae', nu: 3, nv: 1, pat: 0 }); } else bud(b, { R: 0.0095, H: 0.02, c, g: G.lime, sepal: 0.5 }); });
      });
    },
  },
  {
    id: 'campanula', zh: '風鈴草', en: 'Canterbury Bells', la: 'Campanula medium', lang: '感謝、溫柔的愛', hours: 6, base: 'hyacinth', cond: { weather: ['rain'] }, need: 3, tone: '#cdc9ee',
    how: '下雨的日子，照料盛開的風信子', desc: '雨滴打在花鐘上，叮叮咚咚自成一首曲子。下雨天也值得期待，多半是因為它。',
    seed: { type: 'grain', c: '#9a836e', c2: '#c4ad95', n: 14, s: 0.4 }, sprout: { type: 'rosette', n: 6, g: G.sage, prof: P.lance, saw: 0.06 },
    build(b, st, r) {
      basal(b, st === 2 ? 11 : 13, { L: 0.115, W: 0.019, prof: P.lance, tilt: 0.95, bend: 0.4, g: G.sage, saw: 0.09, nu: 9 }, r);
      if (st > 2) clump(b, st, r, { n: 4, h: 0.46, rad: 0.05, lean: 0.34, c: G.sage, r0: 0.005, r1: 0.0032 }, (p, i) => {
        leaves(b, p, { n: 7, L: 0.06, W: 0.0125, prof: P.lance, t0: 0.12, t1: 0.92, g: G.sage, saw: 0.06, tilt: 0.95, nu: 6 }, r); const V = [['#a6a0de', '#c6c2f0'], ['#f2e6ea', '#fdf7f6'], ['#e3a9c4', '#f3cedd'], ['#a2b3e4', '#c5d1f4']][i];
        for (let j = 0; j < 6; j++) { const t = lerp(0.46, 1, j / 5), q = p.at(t), a = PI / 2 + [0.9, -0.9, 0.2, 1.3, -1.2, 0][j] * (i % 2 ? -1 : 1) + r.s(0.2), fp = path({ x: q[0], y: q[1], z: q[2], L: 0.022, az: a, th0: j === 5 ? 0.2 : 0.7, n: 3 }), e = fp.at(1); stem(b, fp, 0.0018, 0.0022, G.sage, 4); b.at(H.face(e, [Math.cos(a) * 0.95, j === 5 ? 0.9 : 0.28, Math.sin(a) * 0.8 + 0.2]), () => { const s = lerp(1.05, 0.78, j / 5); if (st === 4 && j < 5) { bell(b, { R: 0.0245 * s, L: 0.043 * s, lobes: 5, ld: 0.2, neck: 0.55, belly: 0.86, flare: 0.62, curlUp: 0.12, sq: 0.06, c0: V[0], c1: V[1], nu: 7, sv: 4, pat: PAT.crepe, trans: 0.65 }); thread(b, [[0, 0.004, 0], [0, 0.034 * s, 0]], 0.0014, '#f5f2de'); b.at(T(0, 0.034 * s, 0), () => b.ring(3, { L: 0.007, W: 0.0013, prof: P.strap, tilt: 1.0, bend: 0.9, c0: '#f5f2de', c1: '#fffbe9', nu: 3, nv: 1, pat: 0 })); } else b.set({ trans: 0.3, pat: 0 }, () => b.lathe([[0.003, 0], [0.0075, 0.007], [0.0085, 0.017], [0.004, 0.026], [0.0002, 0.03]], 10, (t) => mix(G.lime[1], V[0], t * (st === 3 ? 0.7 : 1)), { flute: 5, fluteA: 0.12, hard: false })); sepals(b, { L: 0.017 * s, W: 0.004, tilt: 0.85, bend: 0.2 }); }); }
      });
    },
  },
  {
    id: 'dandelion', zh: '蒲公英', en: 'Dandelion', la: 'Taraxacum officinale', lang: '傳遞幸福、停不下來的愛', hours: 4, base: 'daisy', cond: { weather: ['wind'] }, need: 3, tone: '#f3ead0',
    how: '起風的日子，照料盛開的雛菊', desc: '吹一口氣，願望就會長出翅膀。它從不擔心要去哪裡，風會替它決定最好的落腳處。',
    seed: { type: 'puff', c: '#a88f70', c2: '#f3ece0', n: 6, s: 1.05 }, sprout: { type: 'rosette', n: 6, g: G.lime, prof: P.lance, saw: 0.5 },
    build(b, st, r) {
      basal(b, st === 2 ? 11 : 15, { L: 0.14, W: 0.022, prof: P.spoon, tilt: 1.12, bend: 0.3, g: G.lime, saw: 0.62, nu: 11, nv: 4, lk: (k) => 1 - k * 0.35 }, r);
      if (st > 2) clump(b, st, r, { n: 7, h: 0.28, rad: 0.045, lean: 0.5, wob: 0.4, c: ['#c9a99a', G.lime[1]], r0: 0.0036, r1: 0.003 }, (p, i) => {
        const inv = () => b.set({ trans: 0.2 }, () => { b.ring(12, { L: 0.019, W: 0.0032, prof: P.lance, tilt: 0.6, bend: 0.2, r0: 0.004, y0: -0.006, c0: G.sage[0], c1: G.lime[1], nu: 3, nv: 1, pat: 0 }); b.ring(9, { L: 0.013, W: 0.003, prof: P.lance, tilt: 1.6, bend: 1.3, r0: 0.004, y0: -0.006, c0: G.sage[0], c1: G.lime[1], nu: 3, nv: 1, pat: 0 }); });
        if (st === 4 && i % 2 === 0 && i < 6) { const q = p.at(1), R = [0.05, 0, 0.044, 0, 0.041][i]; b.at(T(q[0], q[1] + R * 0.12, q[2]), () => puff(b, R, r)); b.at(p.fr(1), () => b.ring(10, { L: 0.016, W: 0.003, prof: P.lance, tilt: 2.3, bend: 0.6, r0: 0.004, c0: G.sage[0], c1: G.lime[1], nu: 3, nv: 1, pat: 0 })); }
        else if (st === 4 && i < 6) b.at(toward(p, r, { u: 0.85, f: 0.55 }), () => { b.set({ trans: 0.45 }, () => { for (let j = 0; j < 72; j++) { const k = j / 72; b.petal({ phi: j * GOLDEN, L: lerp(0.034, 0.014, k), W: 0.0027, prof: P.fan, flatTip: true, teeth: 0.06, teethN: 3, tilt: lerp(1.45, 0.12, k), bend: 0.1, r0: 0.003, c0: '#f0c572', c1: vary('#f7dd98', r, 0.05), nu: 3, nv: 1, pat: 0, ew: 0.4 }); } }); inv(); });
        else b.at(p.fr(1), () => { inv(); b.ring(9, { L: 0.022, W: 0.0028, prof: P.strap, tilt: 0.24, bend: -0.1, r0: 0.003, c0: '#eec574', c1: '#f6dc9a', nu: 2, nv: 1, pat: 0 }); });
      });
    },
  },
  {
    id: 'sunflower', zh: '向日葵', en: 'Sunflower', la: 'Helianthus annuus', lang: '我的眼中只有你', hours: 7, base: 'calendula', cond: { weather: ['sunny'], phase: ['day'], decor: 'sundial' }, need: 4, tone: '#f8e2ac',
    how: '晴朗的白天，在日晷旁照料盛開的金盞花', desc: '日晷量著時間，它量著陽光。整座花園裡最挺直腰桿的一朵，看了也會跟著坐正。',
    seed: { type: 'stripe', c: '#6d625f', c2: '#f3eadc', n: 5, s: 1.0 }, sprout: { type: 'dicot', g: G.lime, s: 1.3, h: 0.06, saw: 0.08 },
    build(b, st, r) {
      const D = [[0.0, -0.02, 0.6, 0.098, 1.5], [-0.095, 0.02, 0.44, 0.078, 2.7], [0.095, 0.025, 0.5, 0.084, 0.4]]; D.forEach(([x, z, L, R, az], i) => {
        const p = path({ x, z, L: L * HK[st], az, th0: 0.04, arch: 0.07, n: 8 }); stem(b, p, 0.0085, 0.0065, [G.sage[0], G.lime[1]], 7); const m = st === 2 ? 5 : 6; for (let j = 0; j < m; j++) { const t = lerp(0.18, 0.86, j / (m - 1)), a = j * GOLDEN + i, q = p.at(t), fp = path({ x: q[0], y: q[1], z: q[2], L: 0.035, az: a, th0: 0.85, n: 3 }); stem(b, fp, 0.0026, 0.002, G.sage, 4); b.at(T(...fp.at(1)), () => leaf(b, { phi: a, L: 0.105 * lerp(1.05, 0.75, j / m), W: 0.042 * lerp(1.05, 0.75, j / m), prof: P.heart, tilt: 1.12 + r.s(0.12), bend: 0.45, saw: 0.07, g: [vary(G.sage[0], r), vary(G.lime[1], r)], nu: 11, nv: 6 })); }
        if (st < 3) return; const q = p.at(1); if (st === 4) b.at(H.face([q[0], q[1] + 0.012, q[2] + 0.014], [x * 2.5, 0.34, 1]), () => { const c = [['#edc07c', '#fae4b0'], ['#f0cd96', '#fcedc8'], ['#ebb67a', '#f8dba6']][i]; H.rays(b, [{ n: 19, L: R, W: R * 0.17, prof: P.flame, tilt: 1.52, bend: 0.1, c0: c[0], c1: c[1], nu: 6, nv: 4, r0: R * 0.36, y0: -R * 0.04, pat: PAT.para }, { n: 17, phi: 0.16, L: R * 0.86, W: R * 0.165, prof: P.flame, tilt: 1.3, bend: 0.12, c0: c[0], c1: c[1], nu: 6, nv: 4, r0: R * 0.36, pat: PAT.para }], r); disc(b, { r: R * 0.44, c0: '#c79a62', c1: '#7d5a48', n: 120, dome: 0.3 }); sepals(b, { n: 14, L: R * 0.62, W: R * 0.1, tilt: 1.62, bend: 0.2, y0: -R * 0.08, r0: R * 0.2 }); b.set({ pat: 0 }, () => b.ball(0, -R * 0.1, 0, R * 0.3, G.sage[1], { nu: 4, nv: 9, sy: 0.5 })); }); else b.at(H.face(q, [x * 2, 0.8, 0.6]), () => buttonBud(b, { R: 0.027, c: '#f1c679', g: G.sage, cc: '#a9835f', n: 14 }));
      });
    },
  },
  {
    id: 'waterlily', zh: '睡蓮', en: 'Water Lily', la: 'Nymphaea odorata', lang: '清純的心、纖塵不染', hours: 7, base: 'daffodil', cond: { decor: 'birdbath' }, need: 5, tone: '#f3d5de',
    how: '在石雕鳥浴盆旁照料盛開的水仙', desc: '水面是它的床，午後打開、傍晚闔上，作息比誰都規律。看它一眼，心也跟著靜成一池水。',
    seed: { type: 'tuber', c: '#8b7566', c2: '#b9a08c', s: 1.0 }, sprout: { type: 'pads' },
    base3d(b, st) { // 紙雕小水盆
      b.set({ pat: PAT.stone, trans: 0 }, () => b.lathe([[0.15, 0], [0.165, 0.012], [0.176, 0.045], [0.19, 0.058], [0.19, 0.068], [0.176, 0.07], [0.168, 0.058]], 32, (t) => mix('#c3bcb4', '#e3ddd4', t), { flute: 16, fluteA: 0.025 })); b.set({ pat: 0, glow: -0.35 }, () => b.disc(0.17, 0.056, '#b9d6dc', 32, { edge: '#a5c6d0' })); b.set({ pat: 0 }, () => { for (const [x, z, R] of [[0.05, 0.08, 0.03], [-0.09, -0.02, 0.024]]) { const p = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; p.push([Math.cos(a) * R, Math.sin(a) * R]); } b.at(M(T(x, 0.0565, z), RX(-PI / 2)), () => b.ribbon(p, 0.0012, 0.001, '#e6f2f2', '#f4fafa', true)); } });
    },
    pads(b, n, k, r) { for (let i = 0; i < n; i++) { const a = [2.6, 0.5, 4.4, 5.5, 1.6, 3.5][i], d = [0.085, 0.09, 0.09, 0.1, 0.11, 0.03][i] * (k < 0.6 ? 0.8 : 1), R = [0.056, 0.05, 0.053, 0.042, 0.038, 0.045][i] * k; b.at(M(T(Math.cos(a) * d, 0.0595 + i * 0.0012, Math.sin(a) * d), RY(r() * TAU)), () => b.set({ trans: 0.35, pat: 0 }, () => b.surf(3, 26, (u, v) => { const an = 0.16 + v * (TAU - 0.32), q = u * R, c = mix(u < 0.9 ? mix('#a4bb8c', '#8fae8a', u) : '#c99f98', '#dbe3bd', Math.pow(Math.abs(Math.sin(an * 6)), 24) * 0.7 * u); return [Math.cos(an) * q, Math.pow(u, 6) * 0.004 * (1 + Math.sin(an * 5) * 0.5), -Math.sin(an) * q, c, v * 2 - 1, u]; }))); } },
    build(b, st, r) {
      this.pads(b, st === 2 ? 5 : 6, st === 2 ? 0.85 : 1, r); if (st < 3) return; const F = [[-0.03, 0.045, 0.062], [0.075, -0.035, 0.05], [0.02, -0.085, 0.034]]; F.forEach(([x, z, R], i) => { b.at(T(x, 0.064, z), () => { if (st === 4 && i < 2) { const V = [['#e8a7bf', '#f6d3df', '#fdf1f2'], ['#d9b9e2', '#eedcf2', '#fbf4fb']][i]; b.at(T(0, 0.01, 0), () => { b.set({ trans: 0.6 }, () => { const q = { prof: P.flame, cup: 0.32, c0: V[0], cm: V[1], c1: V[2], nu: 6, nv: 4, r0: R * 0.1 }; b.ring(9, { ...q, L: R * 1.05, W: R * 0.23, tilt: 1.36, bend: -0.36 }, r); b.ring(9, { ...q, phi: 0.35, L: R, W: R * 0.22, tilt: 1.08, bend: -0.36, y0: R * 0.02 }, r); b.ring(8, { ...q, L: R * 0.9, W: R * 0.2, tilt: 0.78, bend: -0.34, y0: R * 0.04 }, r); b.ring(6, { ...q, phi: 0.3, L: R * 0.74, W: R * 0.17, tilt: 0.45, bend: -0.3, y0: R * 0.05 }, r); }); stamens(b, { n: 24, L: R * 0.4, tilt: 0.55, bend: -0.5, jt: 0.3, cf: '#f3cf83', ca: '#f7e0a2', as: R * 0.035, asy: 2.4, w: R * 0.02 }, r); }); } else b.at(T(0, 0.012, 0), () => b.set({ trans: 0.4 }, () => { for (let j = 0; j < 6; j++) b.petal({ phi: j * GOLDEN, L: 0.05, W: 0.014, prof: P.egg, tilt: 0.42, bend: -0.62, wrap: 1, r0: 0.004, c0: '#b7bd96', cm: '#e9b9c8', c1: '#f3d3dc', nu: 5, nv: 4 }); })); }); });
    },
  },
  {
    id: 'wisteria', zh: '紫藤', en: 'Wisteria', la: 'Wisteria sinensis', lang: '歡迎、沉醉於愛', hours: 8, base: 'lavender', cond: { decor: 'arch' }, need: 6, tone: '#d5c8ee',
    how: '在鍛鐵花架旁照料盛開的薰衣草', desc: '一串串淡紫色的簾子從枝頭垂下來，風一吹就輕輕搖晃。在底下站一會兒，時間會走得比較慢。',
    seed: { type: 'flat', c: '#8d7768', c2: '#bfa890', n: 5, s: 0.9 }, sprout: { type: 'dicot', g: G.lime, tint: '#c9a58e', h: 0.065 },
    build(b, st, r) {
      const Ht = 0.44 * [0, 0, 0.72, 0.94, 1][st], bark = ['#9a8775', '#b9a690']; b.set({ pat: PAT.wood }, () => { for (let k = 0; k < 2; k++) { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14, a = t * 6.6 + k * PI, q = 0.0125 * (1 - t * 0.45); p.push([Math.cos(a) * q + 0.012 * Math.sin(t * 3), Ht * t, Math.sin(a) * q]); } b.tube(p, (t) => 0.0115 * (1 - t * 0.5), (t) => mix(bark[0], bark[1], t), 7); } });
      const cx = 0.012 * Math.sin(3), n = st === 2 ? 7 : 12, ends = []; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.4, L = (0.075 + 0.1 * Math.sqrt((i + 0.4) / 12)) * (st === 2 ? 0.8 : 1), p = path({ x: cx, y: Ht * 0.97, z: 0, L, az: a, th0: 0.7, arch: 0.75, n: 6 }); stem(b, p, 0.004, 0.0018, bark, 5); ends.push([p, a]); for (const t of [0.45, 0.8]) compound(b, p.fr(t), { L: 0.075, ll: 0.036, lw: 0.0105, phi: a * 2 + t * 5, tilt: 0.95, g: st === 4 ? G.lime : G.lime, saw: 0, n: 7, nu: 4 }, r); compound(b, p.fr(1), { L: 0.08, ll: 0.036, lw: 0.0105, phi: 0, tilt: 0.3, arch: 1.1, g: G.lime, saw: 0, n: 7, nu: 4 }, r); }
      if (st > 2) ends.forEach(([p, a], i) => { const q = p.at(0.86), L = (st === 3 ? 0.09 : 0.2) * (1 - 0.18 * ((i * 7) % 4) / 3) * (q[1] - 0.03 > 0.2 ? 1 : 0.8), rows = st === 3 ? 7 : 13; thread(b, [q, [q[0], q[1] - L, q[2]]], 0.0011, '#b7a9b4'); for (let j = 0; j < rows; j++) { const k = j / (rows - 1), y = q[1] - 0.012 - (L - 0.012) * k, w = (st === 3 ? 0.011 : 0.028) * (1 - Math.pow(k, 1.7) * 0.86) * (j === 0 ? 0.7 : 1), m = k > 0.86 ? 1 : 3, c = mix('#e3d8f4', '#a792d6', Math.pow(k, 0.8)); for (let h = 0; h < m; h++) { const an = j * 1.1 + h * TAU / m, e = [q[0] + Math.cos(an) * w, y, q[2] + Math.sin(an) * w]; b.at(H.face(e, [Math.cos(an), -0.1, Math.sin(an)]), () => { if (st === 4 && k < 0.85) { const R = 0.0145 * (1 - k * 0.35); b.set({ trans: 0.6, pat: 0 }, () => { b.petal({ phi: 0, L: R, W: R * 0.72, prof: P.round, tilt: 1.35, bend: -0.2, c0: '#f7efc9', cm: c, c1: lighten(c, 0.12), gp: 0.7, nu: 3, nv: 4 }); b.petal({ phi: PI, L: R * 0.86, W: R * 0.42, prof: P.egg, tilt: 0.75, cup: 0.7, c0: c, c1: darken(c, 0.1), nu: 3, nv: 2 }); }); } else b.set({ pat: 0, trans: 0.3 }, () => b.ball(0, 0, 0, 0.0042 * (1.15 - k * 0.5), c, { nu: 3, nv: 5, sy: 1.5 })); }); } } });
    },
  },
  {
    id: 'beeorchid', zh: '蜂蘭', en: 'Bee Orchid', la: 'Ophrys apifera', lang: '勤勉、可愛的誤會', hours: 7, base: 'pansy', cond: { decor: 'skep' }, need: 5, tone: '#ecc9da',
    how: '在草編蜂箱旁照料盛開的三色堇', desc: '花瓣中間住著一隻永遠飛不走的小蜜蜂。真正的蜜蜂常常跑來打招呼，然後不好意思地離開。',
    seed: { type: 'tuber', c: '#b39a80', c2: '#dcc8ae', s: 0.75 }, sprout: { type: 'rosette', n: 5, g: G.grey, prof: P.egg },
    build(b, st, r) {
      basal(b, st === 2 ? 8 : 10, { L: 0.12, W: 0.024, prof: P.egg, pat: PAT.para, tilt: 1.05, bend: 0.35, g: G.grey, nu: 7 }, r);
      if (st > 2) for (let i = 0; i < 4; i++) { const p = path({ x: [-0.05, 0.05, 0.0, 0.085][i], z: [0.02, 0.03, -0.03, -0.02][i], L: [0.33, 0.29, 0.38, 0.25][i] * HK[st], az: [2.5, 0.6, 1.6, 0.2][i], th0: 0.06, arch: 0.1, n: 7 }); stem(b, p, 0.0048, 0.0034, [G.grey[0], G.lime[1]], 6); b.at(p.fr(0.18), () => leaf(b, { phi: i * 2, L: 0.075, W: 0.014, prof: P.lance, pat: PAT.para, tilt: 0.4, bend: 0.5, wrap: 0.6, g: G.grey })); const m = 5; for (let j = 0; j < m; j++) { const t = lerp(0.46, 1, j / (m - 1)), q = p.at(t), a = PI / 2 + [0.75, -0.75, 0.45, -0.5, 0][j], e = [q[0] + Math.cos(a) * 0.017, q[1] + 0.006, q[2] + Math.sin(a) * 0.017]; b.set({ trans: 0.4 }, () => b.at(p.fr(t), () => b.petal({ phi: a, L: 0.034, W: 0.0065, prof: P.lance, tilt: 0.75, bend: 0.3, c0: G.lime[0], c1: G.lime[1], nu: 4, nv: 2, pat: PAT.para }))); stem(b, wrapPath([q, [(q[0] + e[0]) / 2, e[1] - 0.002, (q[2] + e[2]) / 2], e]), 0.0026, 0.0024, G.lime, 5); if (st === 4 && j < 4) b.at(H.face(e, [Math.cos(a), 0.02, Math.sin(a) + 0.3]), () => beeOrchid(b, 0.029 * lerp(1, 0.85, j / m), { c: ['#e6a5c4', '#dba0cc', '#efb9cc', '#e6a5c4'][i] }, r)); else b.at(H.face(e, [Math.cos(a) * 0.7, 0.8, Math.sin(a) * 0.7]), () => b.set({ trans: 0.35 }, () => b.ring(3, { L: 0.019, W: 0.008, prof: P.egg, tilt: 0.6, bend: -0.95, wrap: 1, c0: G.lime[1], c1: '#e0aac6', nu: 4, nv: 4 }))); } }
    },
  },
  {
    id: 'clover', zh: '四葉幸運草', en: 'Four-Leaf Clover', la: 'Trifolium repens', lang: '幸運、請想起我', hours: 5, base: 'cosmos', cond: { decor: 'fairyring' }, need: 5, boost: 'rainbow', companion: true, tone: '#d6e6c2',
    how: '在蘑菇仙子圈旁照料盛開的波斯菊，會在旁邊悄悄伴生（出現彩虹時更快）', desc: '仙子跳完舞的地方，會長出四片葉子的草。其中有一片閃著金光，找到的人今天會很順利。',
    seed: { type: 'grain', c: '#c9a467', c2: '#e6cb95', n: 16, s: 0.36 }, sprout: { type: 'rosette', n: 5, g: G.mint, prof: P.round },
    build(b, st, r) {
      const n = st === 2 ? 14 : 24; for (let i = 0; i < n; i++) { const a = i * GOLDEN, k = Math.sqrt((i + 0.4) / 24) * 0.125, h = (0.15 - k * 0.5) * (st === 2 ? 0.7 : 1) * (1 + r.s(0.12)), p = path({ x: Math.cos(a) * k * 0.6, z: Math.sin(a) * k * 0.6, L: h, az: a, th0: 0.1 + k * 3, arch: 0.15, n: 4 }), gold = st === 4 && i === 3; stem(b, p, 0.0018, 0.0014, gold ? ['#c9a05a', '#e6c582'] : G.lime, 3); const d = p.dir(1); b.at(H.face(p.at(1), [d[0] * 0.5 + r.s(0.15), 1, d[2] * 0.5 + 0.25]), () => clover4(b, 0.0245 * (gold ? 1.12 : 1 + r.s(0.12)), { gold, g: [vary('#8fb08a', r, 0.07), '#c6dcb0'], t: r.s(0.1) })); }
      if (st > 2) for (let i = 0; i < 6; i++) { const a = i * GOLDEN + 1, k = 0.03 + i * 0.009, p = path({ x: Math.cos(a) * k, z: Math.sin(a) * k, L: (0.205 - i * 0.008) * (st === 3 ? 0.85 : 1), az: a, th0: 0.08 + i * 0.05, arch: 0.1, n: 5 }); stem(b, p, 0.0021, 0.0017, G.lime, 4); b.at(p.fr(1), () => { if (st === 4) { const R = 0.021; b.set({ trans: 0.5, pat: 0 }, () => { b.ball(0, R * 0.55, 0, R * 0.5, '#e6e6cf', { nu: 4, nv: 7 }); onSphere(58, (d, j) => b.at(H.face([d[0] * R * 0.42, R * 0.55 + d[1] * R * 0.42, d[2] * R * 0.42], [d[0], d[1] * 0.75 + 0.35, d[2]]), () => b.petal({ L: R * 0.62, W: R * 0.13, prof: P.egg, tilt: 0.1, cup: 0.8, bend: 0.2, c0: '#e9efd8', c1: d[1] < -0.1 ? '#e9b3c2' : vary('#fbf1ef', r, 0.03), nu: 2, nv: 2, ew: 0.3 })), { y0: -0.75 }); }); } else greenBall(b, 0.0095, 20, '#c3d3a4', '#e6e7cf', r); }); }
    },
  },
];
