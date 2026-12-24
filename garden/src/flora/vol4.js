// 第四輯：玻璃花房「微氣候變異」夢幻珍稀種（14 種）
import * as THREE from 'three';
import * as K from './kit.js';
import * as H from './heads.js';
import { toward, nod, vine, azOf } from './parts.js';
const { P, PAT, G, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, M, T, RX, RY, RZ, S, path, wrapPath, stem, leaf, leaves, basal, blade, compound, palmate, tendril, disc, stamens, sepals, bud, spearBud, buttonBud, greenBall, onSphere, clump, bead, thread, bell, HK } = K;

const star = (b, R, c, o = {}) => b.ring(5, { L: R, W: R * 0.36, prof: P.point, tilt: 1.42, bend: 0.08, cup: -0.3, c0: lighten(C(c), 0.3), c1: c, nu: 2, nv: 2, pat: 0, ew: 0.3, phi: PI / 10, ...o });
// 金線串著小星星，繞在花旁邊
const orbit = (b, R, n, r) => b.set({ pat: 0, glow: -1 }, () => { for (let i = 0; i < n; i++) { const a = i * GOLDEN + r.s(0.4), p = []; for (let j = 0; j <= 8; j++) { const t = j / 8; p.push([Math.cos(a + t * 0.9) * R * (0.4 + t * 0.85), R * (0.05 + t * 0.75 - t * t * 0.15), Math.sin(a + t * 0.9) * R * (0.4 + t * 0.85)]); } thread(b, p, R * 0.008, '#d9b06a'); b.at(H.face(p[8], [Math.cos(a + 0.9), 0.4, Math.sin(a + 0.9) + 0.8]), () => star(b, R * 0.13, '#edcb8b')); } });

// 水母鈴：透光圓傘、荷葉邊、飄動的觸鬚
const jelly = (b, R, c, r, k = 1) => { const [a0, a1, a2] = c; bell(b, { R, L: R * 1.12, lobes: 8, ld: 0.12, neck: 0.62, belly: 1.02, flare: 0.16, sq: 0.05, c0: a0, c1: a1, lip: a2, nu: 7, sv: 3, pat: PAT.stars, trans: 0.95 }); b.set({ trans: 0.95 }, () => { for (let i = 0; i < 4; i++) { const an = i * PI / 2 + 0.4; b.petal({ phi: an, L: R * 1.9 * k, W: R * 0.17, prof: P.lance, tilt: 0.1, bend: 0.12, ruf: 0.05, rufN: 3, r0: R * 0.18, y0: R * 0.35, c0: a1, c1: a2, nu: 9, nv: 4, pat: 0, flatTip: false }); } });
  for (let i = 0; i < 9; i++) { const an = i / 9 * TAU, L = R * (1.5 + r.r(0, 1.0)) * k, p = []; for (let j = 0; j <= 7; j++) { const t = j / 7, w = Math.sin(t * 7 + i * 1.7) * R * 0.09 * t; p.push([Math.cos(an) * (R * 0.92 + w), R * 0.95 + L * t, Math.sin(an) * (R * 0.92 + w)]); } thread(b, p, R * 0.014, a2); for (const t of [3, 5, 7]) bead(b, ...p[t], R * (t === 7 ? 0.055 : 0.032), a2); } };

// 紙天鵝花苞：S 形頸子、珊瑚色嘴、羽毛瓣當翅膀
const swan = (b, R, r) => { b.set({ trans: 0.4 }, () => { for (const s of [1, -1]) for (let i = 0; i < 4; i++) b.petal({ phi: PI + s * (0.55 + i * 0.12), L: R * (1.45 - i * 0.16), W: R * 0.36, prof: P.leaf, tilt: 1.02 - i * 0.17, bend: -0.55, wrap: 0.4, r0: R * 0.12, y0: R * (0.02 + i * 0.05), c0: '#e9e9ee', c1: '#fffdf9', nu: 7, nv: 6, pat: PAT.feather, ew: 0.9 }); for (let i = 0; i < 3; i++) b.petal({ phi: PI + (i - 1) * 0.35, L: R * 1.05, W: R * 0.22, prof: P.leaf, tilt: 0.95, bend: -0.7, c0: '#e4e4ec', c1: '#fffdf9', nu: 5, nv: 4, pat: PAT.feather }); });
  b.set({ pat: 0, trans: 0.15 }, () => { b.at(S(1.25, 0.72, 0.85), () => b.ball(R * 0.02, R * 0.3, 0, R * 0.5, '#f1f0f2', { nu: 7, nv: 12, c2: '#fffdf9' })); const p = []; for (let i = 0; i <= 16; i++) { const t = i / 16; p.push([R * (0.42 + 0.34 * Math.sin(t * 3.4) - 0.42 * t * t * 0.6 + smooth(0.72, 1, t) * 0.42), R * (0.3 + 1.45 * Math.sin(t * 1.86)), 0]); } b.tube(p, (t) => R * lerp(0.17, 0.085, Math.pow(t, 0.6)), '#fffdf9', 8); const e = p[16]; b.at(T(...e), () => { b.at(S(1.3, 1, 0.92), () => b.ball(0, 0, 0, R * 0.135, '#fffdf9', { nu: 6, nv: 9 })); b.at(M(T(R * 0.13, -R * 0.03, 0), RZ(-1.85)), () => b.lathe([[R * 0.075, 0], [R * 0.05, R * 0.1], [R * 0.024, R * 0.19], [0.0001, R * 0.215]], 8, '#eea98d', { hard: false })); for (const s of [1, -1]) bead(b, R * 0.075, R * 0.035, s * R * 0.105, R * 0.022, '#4a4350'); }); }); };

// 發光燈籠：棋盤格紙罩、金邊、流蘇
const lantern = (b, R, c, r, lit) => { const Lh = R * 1.9; b.set({ pat: PAT.check, trans: 0.95, glow: lit ? 1.0 : 0.15 }, () => b.lathe([[R * 0.34, 0], [R * 0.72, Lh * 0.12], [R * 0.98, Lh * 0.36], [R * 1.0, Lh * 0.56], [R * 0.82, Lh * 0.8], [R * 0.56, Lh * 0.94]], 30, (t) => mix(c[0], c[1], smooth(0, 1, t)), { flute: 6, fluteA: 0.07, hard: false }));
  b.set({ pat: 0, glow: -1 }, () => { b.lathe([[R * 0.12, -Lh * 0.07], [R * 0.36, -Lh * 0.02], [R * 0.4, Lh * 0.02], [R * 0.35, Lh * 0.035]], 18, '#dfb470', { flute: 6, fluteA: 0.05 }); b.lathe([[R * 0.55, Lh * 0.915], [R * 0.61, Lh * 0.945], [R * 0.55, Lh * 0.975]], 18, '#dfb470', { flute: 6, fluteA: 0.05 }); thread(b, [[0, Lh * 0.7, 0], [0, Lh * 1.08, 0]], R * 0.018, '#dfb470'); bead(b, 0, Lh * 1.1, 0, R * 0.08, '#efcc8e'); }); b.set({ trans: 0.6 }, () => b.ring(10, { L: R * 0.62, W: R * 0.025, prof: P.hair, tilt: 0.14, bend: 0.08, y0: Lh * 1.11, c0: '#e7b184', c1: '#f8dfb4', nu: 3, nv: 1, pat: 0 }, r)); if (lit) b.set({ pat: 0, glow: 2.6 }, () => b.ball(0, Lh * 0.5, 0, R * 0.2, '#fff0c4', { nu: 5, nv: 8 })); b.set({ trans: 0.4 }, () => b.ring(6, { L: R * 0.75, W: R * 0.15, prof: P.point, tilt: 1.1, bend: -0.5, r0: R * 0.08, y0: -Lh * 0.05, c0: G.sage[0], c1: G.lime[1], nu: 4, nv: 2, pat: 0 })); };

export const VOL4 = [
  {
    id: 'galaxyrose', zh: '星河玫瑰', en: 'Galaxy Rose', la: 'Rosa stellarum', lang: '願你抬頭時總有星光', hours: 10, base: 'rose', clim: { light: 'star', temp: 15, mist: 'moist' }, tone: '#b9b0dd',
    desc: '把夜空剪成花瓣，再撒上一把會眨眼的星星。加班到很晚的夜裡，它會亮得特別清楚。',
    seed: { type: 'star', c: '#8d86bf', c2: '#d9cdf0', n: 3, s: 0.95, glow: 0.5 }, sprout: { type: 'dicot', g: G.violet, tint: '#8f88c0', saw: 0.12 },
    build(b, st, r) {
      clump(b, st, r, { n: 4, h: 0.38, rad: 0.05, lean: 0.55, arch: 0.18, c: ['#6f6a90', G.violet[1]], r0: 0.006, r1: 0.0044, wob: 0.5 }, (p, i) => {
        const m = st === 2 ? 3 : 4; for (let j = 0; j < m; j++) compound(b, p.fr(lerp(0.22, 0.82, j / (m - 1))), { L: 0.1 * lerp(1, 0.7, j / m), ll: 0.05, lw: 0.021, phi: j * GOLDEN + i, tilt: 0.95, g: G.violet, saw: 0.14 }, r);
        const V = [['#5f5f9f', '#8480c4', '#c5a8dd'], ['#6d64a6', '#a08bce', '#e2b5d6'], ['#58699f', '#8597d2', '#c0c0ee']][i % 3];
        if (st === 4 && i < 3) b.at(toward(p, r, { u: 0.75, f: 0.72 }), () => { const R = [0.08, 0.071, 0.064][i]; H.rose(b, { R, c: V, pat: PAT.stars, glow: 0.3, trans: 0.6, g: G.violet, ex: { nu: 6, nv: 4 } }, r); orbit(b, R, 4, r); }); else if (st >= 3) b.at(p.fr(1), () => bud(b, { R: 0.0165, H: 0.045, c: V[1], g: G.violet }));
      });
    },
  },
  {
    id: 'auroratulip', zh: '極光鬱金香', en: 'Aurora Tulip', la: 'Tulipa aurorae', lang: '在最冷的地方遇見光', hours: 10, base: 'tulip', clim: { light: 'star', temp: 15, mist: 'dry' }, tone: '#bfe0dd',
    desc: '薄荷綠一路暈到粉紫，像把北極的天空摺進小酒杯裡。越冷越安靜的時候，光就流得越慢。',
    seed: { type: 'bulb', c: '#8fc4bd', c2: '#e3d1ee', s: 1.15, glow: 0.3 }, sprout: { type: 'spear', g: G.teal, tint: '#b9c4ee', n: 3, s: 1.1 },
    build(b, st, r) {
      for (let i = 0; i < 4; i++) { const a = [2.3, 0.35, 4.4, 1.35][i], x = Math.cos(a) * 0.065, z = Math.sin(a) * 0.05, h = [0.37, 0.33, 0.43, 0.27][i] * HK[st]; b.at(T(x, 0, z), () => blade(b, 2, { L: 0.235 * (st === 2 ? 0.8 : 1), W: 0.028, prof: P.lance, tilt: 0.24, bend: 0.85, g: G.teal, a0: a, step: 2.6, ruf: 0.03, rad: 0.008 }, r));
        if (st > 2) { const p = path({ x, z, L: h, az: a, th0: 0.05, arch: 0.13, n: 7 }); stem(b, p, 0.0056, 0.0048, [G.teal[0], '#b5cfd8'], 6); const V = [['#93dccb', '#a7c1ef', '#ecb2dd'], ['#a5e2cf', '#b9b9f0', '#f3bdd4'], ['#8bd2d2', '#a9b0ec', '#dfb0e6'], ['#a9e6c8', '#a9d0ee', '#c9b6f0']][i]; b.at(p.fr(1), () => H.tulip(b, { L: st === 3 ? 0.075 : 0.096, open: st === 3 ? -0.62 : 0.2, c0: V[0], cm: V[1], c1: V[2], ce: '#fff4fb', ruf: st === 3 ? 0 : 0.022, glow: 0.5, trans: 0.75, anther: '#e2c07c' }, r)); if (st === 4) b.at(p.fr(1), () => b.set({ trans: 0.8, glow: 0.6 }, () => { for (let j = 0; j < 3; j++) b.petal({ phi: j * TAU / 3 + 0.4, L: 0.12, W: 0.006, prof: P.blade, tilt: 0.65, bend: 1.1, ruf: 0.05, rufN: 2, tw: 2.4, r0: 0.012, c0: V[0], cm: V[1], c1: V[2], nu: 9, nv: 2, pat: 0 }); })); } }
    },
  },
  {
    id: 'jellylily', zh: '水母鈴蘭', en: 'Jellyfish Lily of the Valley', la: 'Convallaria medusae', lang: '漂浮也是一種前進', hours: 11, base: 'lilyvalley', clim: { light: 'star', temp: 22, mist: 'fog' }, tone: '#c3dfe9',
    desc: '小鈴鐺忽然長出了觸鬚，在濃霧裡一開一合，像在深海慢慢呼吸。跟著它吐氣，肩膀就鬆了。',
    seed: { type: 'pearl', c: '#9fcfdd', c2: '#e9f4f6', n: 4, s: 0.85, glow: 0.6 }, sprout: { type: 'curl', g: G.teal, tint: '#a9d3e6', n: 3 },
    build(b, st, r) {
      const k = st === 2 ? 0.75 : 1; for (let i = 0; i < 5; i++) { const a = [2.7, 0.4, 4.3, 5.6, 3.5][i]; b.at(T(Math.cos(a) * 0.045, 0, Math.sin(a) * 0.035 - 0.02), () => leaf(b, { phi: a, L: 0.23 * k * (1 + r.s(0.1)), W: 0.042 * k, prof: P.leaf, pat: PAT.para, tilt: 0.36, bend: 0.8, bendP: 1.7, cup: 0.32, fold: 0.05, g: [vary(G.teal[0], r), vary(G.teal[1], r)], nu: 9, nv: 6, dense: 1.1 })); }
      if (st > 2) for (let i = 0; i < 4; i++) { const a = [2.75, 0.4, 1.9, 1.2][i], p = path({ x: [-0.02, 0.02, 0.0, 0.0][i], z: [0.0, 0.01, -0.03, 0.04][i], L: [0.42, 0.44, 0.5, 0.33][i] * (st === 3 ? 0.88 : 1), az: a, th0: 0.12, arch: 1.7, archP: 2.2, n: 12 }); stem(b, p, 0.0042, 0.0018, [G.teal[0], '#a9b9e0'], 5); const V = [['#a9dbe6', '#c8ebee', '#f2fbf9'], ['#c2b9ec', '#dcd4f6', '#f8f2fd'], ['#f0b9cf', '#f8d5e1', '#fff3f4'], ['#a9c9ee', '#cbdff6', '#f3f9ff']][i];
        [0.62, 0.82, 1].forEach((t, j) => { const q = p.at(t), s = [1, 0.86, 0.7][j] * (st === 3 ? 0.5 : 1), e = [q[0], q[1] - 0.018, q[2] + 0.004]; thread(b, [q, e], 0.0011, '#a9b9e0'); b.set({ glow: 0.6 }, () => b.at(H.face(e, [r.s(0.12), -1, 0.08]), () => { if (st === 4) jelly(b, 0.028 * s, V, r, 0.95); else b.set({ trans: 0.8, pat: 0 }, () => b.ball(0, 0.012, 0, 0.018 * s, V[1], { nu: 5, nv: 8, c2: V[0] })); })); }); }
    },
  },
  {
    id: 'mermaidiris', zh: '人魚鳶尾', en: 'Mermaid Iris', la: 'Iris sirenica', lang: '記得大海的方向', hours: 12, base: 'iris', clim: { light: 'star', temp: 28, mist: 'fog' }, tone: '#bcdcdc',
    desc: '垂瓣上長滿珍珠光澤的細鱗，像剛從海裡游上岸。靠近一點，好像聽得見很遠的潮聲。',
    seed: { type: 'pearl', c: '#8fc6c4', c2: '#e3d9f2', n: 3, s: 1.05, glow: -0.6 }, sprout: { type: 'spear', g: G.teal, tint: '#93cfc9', n: 4, s: 1.15 },
    build(b, st, r) {
      for (let i = 0; i < 4; i++) { const x = [-0.075, 0.0, 0.075, 0.03][i], z = [0.0, -0.035, 0.01, 0.05][i], n = st === 2 ? 4 : 5; b.at(M(T(x, 0, z), RY([0.4, -0.3, 0.1, -0.6][i])), () => { for (let j = 0; j < n; j++) { const f = (j - (n - 1) / 2) / n; b.petal({ phi: f > 0 ? 0 : PI, L: 0.29 * (st === 2 ? 0.78 : 1) * (1 - Math.abs(f) * 0.7 + r.s(0.06)), W: 0.0165, prof: P.sword, tilt: Math.abs(f) * 0.85, bend: 0.45 + r.s(0.15), bendP: 2.2, tw: 0.9, c0: vary(G.teal[0], r), c1: vary(G.teal[1], r), ce: '#d9d2f2', nu: 8, nv: 2, pat: PAT.para, r0: Math.abs(f) * 0.02, ph: j, dense: 1.1 }); } }); }
      if (st > 2) for (let i = 0; i < 4; i++) { const p = path({ x: [-0.055, 0.03, 0.09, -0.01][i], z: [0.02, -0.01, 0.03, 0.06][i], L: [0.45, 0.51, 0.38, 0.32][i] * HK[st], az: [2.6, 1.2, 0.3, 1.8][i], th0: 0.06, arch: 0.1, n: 7 }); stem(b, p, 0.0056, 0.0044, [G.teal[0], G.teal[1]], 6); const V = [{ std: ['#a9ded6', '#d6c9f0'], fall: ['#f7efd6', '#7fc6c4', '#9b9bd8'] }, { std: ['#d2c3ee', '#f3d3e4'], fall: ['#f7efd6', '#93cfd2', '#c39fd6'] }, { std: ['#b2d6ee', '#cfe9e2'], fall: ['#f7efd6', '#8bb6dc', '#79bfbd'] }][i % 3];
        if (st === 4 && i < 3) b.at(M(T(...p.at(1)), RX(0.16), RY(r.s(0.2))), () => b.at(T(0, 0.03, 0), () => { H.iris(b, { R: [0.084, 0.088, 0.078][i], phi: PI / 2, pat: PAT.scale, beard: '#fdf6ee', glow: -0.38, ...V }, r); })); else b.at(p.fr(1), () => { spearBud(b, { R: 0.0125, H: 0.064, c: V.fall[2], g: G.teal }); b.set({ trans: 0.3 }, () => b.ring(2, { L: 0.05, W: 0.012, prof: P.egg, tilt: 0.2, bend: -0.2, wrap: 0.8, y0: -0.012, r0: 0.004, c0: G.teal[0], c1: G.teal[1], nu: 4, nv: 2 })); }); }
      if (st === 4) b.set({ pat: 0, glow: -0.7 }, () => { for (let i = 0; i < 9; i++) { const a = i * GOLDEN, d = 0.05 + 0.02 * (i % 4); b.ball(Math.cos(a) * d, 0.007 + (i % 3) * 0.001, Math.sin(a) * d, 0.0062 + (i % 3) * 0.0012, ['#f7eef2', '#e2eef2', '#efe6f6'][i % 3], { nu: 5, nv: 7 }); } });
    },
  },
  {
    id: 'stardust', zh: '星塵滿天星', en: 'Stardust Gypsophila', la: 'Gypsophila astralis', lang: '再小的光也算數', hours: 10, base: 'gypsophila', clim: { light: 'star', temp: 15, mist: 'fog' }, tone: '#d2d3f0',
    desc: '每一朵都是一顆真的會發亮的小星星。關掉補光燈的瞬間，整個花房會多出一條銀河。',
    seed: { type: 'star', c: '#c9b48a', c2: '#f7e7bd', n: 6, s: 0.6, glow: 0.8 }, sprout: { type: 'dicot', g: G.violet, prof: P.lance, s: 0.9 },
    build(b, st, r) {
      const h = 0.41 * HK[st], pal = ['#fdeebf', '#cfe0fb', '#f7d3e8', '#fdf7e6', '#d6cdf8']; for (let i = 0; i < 7; i++) { const a = i * GOLDEN + 0.4, k = Math.sqrt((i + 0.3) / 7), p = path({ x: Math.cos(a) * 0.025 * k, z: Math.sin(a) * 0.025 * k, L: h * (1 - 0.18 * k), az: a, th0: 0.12 + 0.52 * k, arch: 0.1, wob: 0.5, ph: i, n: 7 }); stem(b, p, 0.003, 0.0014, G.violet, 4); leaves(b, p, { n: 5, per: 2, L: 0.05, W: 0.0045, prof: P.lance, pat: 0, t0: 0.05, t1: 0.62, g: G.violet, tilt: 0.75, nu: 4, nv: 2 }, r);
        if (st > 2) for (let j = 0; j < 5; j++) { const t = lerp(0.42, 1, j / 4), q = p.at(t), aa = a + j * 2.3 + r.s(0.4), bp = path({ x: q[0], y: q[1], z: q[2], L: lerp(0.12, 0.055, j / 4), az: aa, th0: 0.62, arch: -0.2, wob: 0.5, n: 4 }); thread(b, bp.pts, 0.0008, G.violet[1]); for (let m = 0; m < 4; m++) { const q2 = bp.at(0.45 + m * 0.18), a2 = aa + m * 2.1 + r.s(0.5), L2 = m === 3 ? 0.014 : 0.028, e = [q2[0] + Math.cos(a2) * L2 * 0.75, q2[1] + L2 * 0.8, q2[2] + Math.sin(a2) * L2 * 0.75]; thread(b, [q2, e], 0.0006, G.violet[1]); const c = pal[(i * 3 + j + m) % 5]; b.at(H.face(e, [Math.cos(a2) * 0.5, 0.6, Math.sin(a2) * 0.5 + 0.8]), () => { if (st === 4 && (i + j + m) % 11) { b.set({ glow: 0.5, trans: 0.6 }, () => star(b, 0.0148 * (1 + r.s(0.28)), c)); b.set({ glow: 1.4, pat: 0 }, () => bead(b, 0, 0.0014, 0, 0.0022, '#fffbe8')); } else b.set({ glow: 0.6, pat: 0 }, () => bead(b, 0, 0.002, 0, 0.0034, c, 1.2)); }); } } }
      if (st === 4) for (let i = 0; i < 5; i++) { const a = i * GOLDEN + 1, p = path({ x: 0, z: 0, L: 0.42 + r.s(0.03), az: a, th0: 0.25 + i * 0.05, arch: 0.5, n: 9 }); b.set({ pat: 0, glow: -1 }, () => { thread(b, p.pts, 0.0007, '#d9b06a'); b.at(H.face(p.at(1), [Math.cos(a) * 0.4, 0.3, 1]), () => star(b, 0.015, '#eecb8a')); }); }
    },
  },
  {
    id: 'lacepoppy', zh: '蕾絲罌粟', en: 'Lace Poppy', la: 'Papaver dentellum', lang: '留一點空白給風', hours: 9, base: 'poppy', clim: { light: 'sun', temp: 22, mist: 'dry' }, tone: '#f3dfd6',
    desc: '花瓣上刻滿整齊的小孔，像外婆抽屜裡的蕾絲桌巾。陽光穿過去，桌面也會跟著開出花。',
    seed: { type: 'grain', c: '#c9a594', c2: '#f2ded2', n: 10, s: 0.56 }, sprout: { type: 'rosette', n: 6, g: G.grey, saw: 0.35, prof: P.lance },
    build(b, st, r) {
      basal(b, st === 2 ? 9 : 12, { L: 0.135, W: 0.027, prof: P.lance, tilt: 0.9, bend: 0.5, g: G.grey, saw: 0.55, nu: 12, nv: 4, lk: (k) => 1 - k * 0.3 }, r);
      if (st > 2) clump(b, st, r, { n: 6, h: 0.42, rad: 0.05, lean: 0.48, wob: 0.6, c: G.grey, r0: 0.0034, r1: 0.003, ss: 4 }, (p, i) => {
        const V = ['#f6d9cf', '#fbf0e2', '#ecd3e4', '#f9e3d3', '#e3dbee', '#f6d9cf'][i];
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.55, f: 0.82 }), () => { const R = [0.084, 0.075, 0.079, 0.068, 0.072][i]; b.set({ trans: 0.8 }, () => { const q = { W: R * 0.86, prof: P.shell, flatTip: true, arcTip: 0.24, bend: -0.3, cup: 0.26, wrap: 0.25, ruf: 0.02, rufN: 1.5, teeth: 0.05, teethN: 7, c0: lighten(C(V), 0.3), c1: V, ce: '#fffdf8', ew: 0.95, nu: 9, nv: 8, r0: R * 0.05, pat: PAT.lace }; b.ring(3, { ...q, L: R * 1.06, tilt: 1.36, y0: -R * 0.03, phi: 0.2 }, r); b.ring(3, { ...q, L: R * 0.96, tilt: 1.12, phi: 0.2 + PI / 3 }, r); b.ring(5, { ...q, L: R * 0.62, W: R * 0.36, tilt: 0.86, phi: 0.5, c1: lighten(C(V), 0.35) }, r); }); K.pod(b, { r: R * 0.13, h: R * 0.24, c: '#d3cfb8', cap: '#f0ead6', rays: '#c9a878' }); stamens(b, { n: 24, L: R * 0.36, tilt: 0.92, jt: 0.32, ca: '#fffaf0', cf: '#e9dcc6', as: R * 0.034, asy: 1, w: R * 0.007, r0: R * 0.09 }, r); b.set({ pat: 0, glow: -0.8 }, () => { for (let j = 0; j < 12; j++) { const a = j / 12 * TAU; bead(b, Math.cos(a) * R * 0.2, R * 0.05, Math.sin(a) * R * 0.2, R * 0.022, '#e9c98e'); } }); });
        else b.at(nod(b, p.at(1), 1.2 + i, 0.032, G.grey[1], { dz: 0.2 }), () => { b.set({ trans: 0.3 }, () => { b.ring(2, { L: 0.037, W: 0.02, prof: P.egg, tilt: 0.65, bend: -1.05, bendP: 0.8, wrap: 1, r0: 0.004, c0: G.grey[0], c1: G.grey[1], nu: 5, nv: 4, pat: 0 }); b.ring(2, { phi: PI / 2, L: 0.038, W: 0.015, prof: P.egg, tilt: 0.52, bend: -0.92, bendP: 0.8, wrap: 1, r0: 0.003, c0: V, c1: lighten(C(V), 0.3), nu: 5, nv: 4, pat: PAT.lace }); }); });
      });
    },
  },
  {
    id: 'glasslily', zh: '玻璃百合', en: 'Glass Lily', la: 'Lilium vitreum', lang: '清澈如初', hours: 11, base: 'lily', clim: { light: 'sun', temp: 15, mist: 'fog' }, tone: '#d5e6ef',
    desc: '花瓣透得看得見後面的光，邊緣泛著一點彩虹。輕輕碰一下，像敲到薄薄的玻璃杯。',
    seed: { type: 'flat', c: '#b6d6de', c2: '#f1f8fa', n: 6, s: 0.85, glow: -0.6 }, sprout: { type: 'spear', g: G.teal, tint: '#bcdde6', n: 3, s: 1.05 },
    build(b, st, r) {
      for (let i = 0; i < 3; i++) { const a = [2.4, 0.5, 4.5][i], x = Math.cos(a) * 0.06, z = Math.sin(a) * 0.045, p = path({ x, z, L: [0.5, 0.43, 0.56][i] * HK[st], az: a, th0: 0.05, arch: 0.16, n: 9 }); stem(b, p, 0.0064, 0.0044, [G.teal[0], '#b7d6da'], 6); b.set({ glow: -0.25 }, () => leaves(b, p, { n: Math.round(15 * HK[st]), L: 0.096, W: 0.0125, prof: P.lance, pat: PAT.para, t0: 0.07, t1: 0.9, g: G.teal, tilt: 0.95, bend: 0.45, taper: 0.6, nu: 5, nv: 2 }, r));
        if (st > 2) for (let j = 0; j < 3; j++) { const t = [1, 0.93, 0.86][j], q = p.at(t), aa = PI / 2 + [0, 1.15, -1.2][j] + r.s(0.2), fp = path({ x: q[0], y: q[1], z: q[2], L: 0.05 + j * 0.012, az: aa, th0: j ? 0.7 : 0.25, arch: 0.55, n: 5 }); stem(b, fp, 0.0032, 0.0028, G.teal, 4); const e = fp.at(1), d = [Math.cos(aa) * 0.85, j ? 0.12 : 0.38, Math.sin(aa) * 0.7 + 0.25]; if (st === 4 && j < 2) b.at(H.face(e, d), () => { const V = [['#b9dfe6', '#cfe4f4', '#f3eefc'], ['#c3d9f0', '#dfe0f8', '#fbeef6'], ['#b4e0da', '#cdeaf0', '#eef3ff']][i]; H.lily(b, { R: [0.076, 0.07, 0.072][i], c0: V[0], cm: V[1], c1: V[2], ce: '#ffffff', pat: PAT.para, glow: -0.62, trans: 1, anther: '#c9b6e6' }, r); }); else b.set({ glow: -0.4 }, () => b.at(H.face(e, [d[0] * 0.8, st === 3 ? 0.55 : 0.8, d[2] * 0.8]), () => spearBud(b, { R: 0.0115, H: st === 3 ? 0.062 : 0.052, c: '#d3e6f2', g: G.teal }))); } }
    },
  },
  {
    id: 'butterflyorchid', zh: '蝶夢蘭', en: 'Butterfly Dream Orchid', la: 'Phalaenopsis somnium', lang: '醒來時，夢還停在肩上', hours: 11, base: 'sweetpea', clim: { light: 'sun', temp: 28, mist: 'moist' }, tone: '#ead0e6',
    desc: '到底是花變成了蝴蝶，還是蝴蝶夢見自己是花？牠們停得很安穩，好像也不急著知道答案。',
    seed: { type: 'wing', c: '#a98fae', c2: '#f0dcec', n: 3, s: 0.9 }, sprout: { type: 'rosette', n: 4, g: G.mint, prof: P.egg, s: 1.15 },
    build(b, st, r) {
      for (let i = 0; i < (st === 2 ? 5 : 6); i++) b.at(T(0, i * 0.004, 0), () => leaf(b, { phi: i * PI + r.s(0.35) + (i > 3 ? 0.8 : 0), L: (0.16 - i * 0.012) * (st === 2 ? 0.85 : 1), W: 0.036, prof: P.egg, pat: PAT.para, tilt: 0.92 - i * 0.07, bend: 0.6, fold: 0.16, cup: 0.1, r0: 0.01, g: [vary(G.deep[0], r), vary(G.mint[1], r)], nu: 9, nv: 6 }));
      for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.4, p = path({ x: 0, y: 0.012, z: 0, L: 0.09, az: a, th0: 1.35, arch: 0.7, wob: 0.8, ph: i, n: 6 }); b.set({ pat: 0 }, () => b.tube(p.pts, (t) => 0.0032 * (1 - t * 0.3), (t) => mix('#b9c4ae', '#d9dccb', t), 5)); }
      if (st > 2) for (let i = 0; i < 3; i++) { const a = [2.9, 0.25, 1.35][i], p = path({ x: 0, y: 0.02, z: 0, L: [0.44, 0.46, 0.52][i] * HK[st], az: a, th0: [0.12, 0.12, 0.02][i], arch: [1.5, 1.45, 1.1][i], archP: 2.6, n: 13 }); stem(b, p, 0.0042, 0.0022, [G.mint[0], '#b59ab4'], 5); const m = 6, V = [['#d9a9dc', '#f2cfe6', '#a583bf'], ['#a9b9ea', '#d5d3f6', '#7f86c4'], ['#f3b9ca', '#fbdcd6', '#cf8aa6']][i];
        for (let j = 0; j < m; j++) { const t = lerp(0.52, 1, j / (m - 1)), q = p.at(t), s = j % 2 ? 1 : -1, e = [q[0] + s * 0.012, q[1] - 0.006, q[2] + 0.024]; thread(b, [q, [q[0] + s * 0.006, q[1] + 0.004, q[2] + 0.012], e], 0.0013, '#b59ab4'); if (st === 4 && j < m - 1) b.at(H.face(e, [s * 0.35 + r.s(0.15), 0.28 + r.s(0.15), 1], [s * 0.2, 1, 0]), () => H.butterfly(b, { R: 0.041 * lerp(1, 0.78, j / m), up: 0.32 + r.s(0.12), c: V[0], c2: V[1], margin: V[2], body: '#8d6f8f', glow: 0.12 })); else b.set({ trans: 0.4, pat: 0 }, () => b.ball(e[0], e[1], e[2], 0.0068 * (st === 3 ? lerp(1.3, 0.8, j / m) : 1), mix(V[0], G.lime[1], st === 3 ? 0.4 : 0.2), { nu: 5, nv: 7, sy: 1.2 })); } }
    },
  },
  {
    id: 'swanpeony', zh: '天鵝芍藥', en: 'Swan Peony', la: 'Paeonia cygnea', lang: '從容地長成自己', hours: 12, base: 'peony', clim: { light: 'sun', temp: 15, mist: 'moist' }, tone: '#eeeaf0',
    desc: '花瓣是一根根羽毛，花苞是一隻彎著頸子的小天鵝。它們排成一列，像清晨的湖面。',
    seed: { type: 'pearl', c: '#e6e2e6', c2: '#ffffff', n: 3, s: 1.1 }, sprout: { type: 'spear', g: G.cream, tint: '#e9dfe6', n: 4 },
    build(b, st, r) {
      clump(b, st, r, { n: 4, h: 0.4, rad: 0.05, lean: 0.55, c: ['#b3a4a4', G.grey[1]], r0: 0.0058, r1: 0.0046, fall: 0.25 }, (p, i) => {
        const m = st === 2 ? 3 : 4; for (let j = 0; j < m; j++) compound(b, p.fr(lerp(0.2, 0.8, j / (m - 1))), { L: 0.11 * lerp(1, 0.75, j / m), ll: 0.074, lw: 0.021, phi: j * GOLDEN + i * 1.3, tilt: 0.95, g: G.grey, saw: 0, n: 5, nu: 6 }, r);
        if (st === 4 && i < 2) b.at(toward(p, r, { u: 0.8, f: 0.72, j: 0.12 }), () => { const R = [0.096, 0.084][i]; H.peony(b, { R, c: i ? ['#f3e9ee', '#faf4f4', '#fffdf9'] : ['#eef0f5', '#fbfaf9', '#fffdf6'], pat: PAT.feather, gold: true, inner: 30 }, r); });
        else if (st === 4) { const q = p.at(1); b.at(M(T(q[0], q[1], q[2]), RY(i === 2 ? 0.35 : PI - 0.5)), () => swan(b, i === 2 ? 0.056 : 0.047, r)); } else if (st >= 3) b.at(p.fr(1), () => { b.set({ trans: 0.4 }, () => { for (let k = 0; k < 7; k++) b.petal({ phi: k * GOLDEN, L: 0.045, W: 0.018, prof: P.egg, tilt: 0.98, bend: -1.5, bendP: 0.75, wrap: 0.9, r0: 0.003, c0: '#e3dfe6', c1: '#fffdf9', nu: 6, nv: 4, pat: PAT.feather }); }); sepals(b, { n: 5, L: 0.026, W: 0.011, prof: P.round, tilt: 1.2, bend: -1.1, wrap: 0.6, c0: G.grey[0], c1: G.grey[1], nu: 4, nv: 4 }); });
      });
    },
  },
  {
    id: 'amberdahlia', zh: '琥珀大理花', en: 'Amber Dahlia', la: 'Dahlia succina', lang: '時間會留下最亮的部分', hours: 11, base: 'dahlia', clim: { light: 'amber', temp: 28, mist: 'dry' }, tone: '#f3d3a3',
    desc: '花瓣像凝固的蜂蜜，把整個下午的陽光都收在裡面。冷的時候看著它，會覺得手心暖暖的。',
    seed: { type: 'pearl', c: '#cf9450', c2: '#f7d79a', n: 3, s: 1.0, glow: -0.5 }, sprout: { type: 'dicot', g: G.red, tint: '#d9a46a', saw: 0.14, s: 1.1 },
    build(b, st, r) {
      const g = ['#a8a27e', '#d9cd9f']; clump(b, st, r, { n: 4, h: 0.45, rad: 0.045, lean: 0.5, c: ['#a38c68', g[1]], r0: 0.0062, r1: 0.0042 }, (p, i) => {
        const m = st === 2 ? 3 : 4; for (let j = 0; j < m; j++) for (const s of [0, PI]) compound(b, p.fr(lerp(0.16, 0.8, j / (m - 1))), { L: 0.075 * lerp(1, 0.65, j / m), ll: 0.055, lw: 0.024, phi: j * 1.57 + s + i, tilt: 0.95, g, saw: 0.12, n: 3, nu: 7 }, r);
        const V = [['#d2954f', '#eebb74', '#fdeab8'], ['#cc8a5e', '#ebb07c', '#fcdeb0'], ['#dcae62', '#f4d08d', '#fef4d0']][i % 3];
        if (st === 4 && i < 3) b.at(toward(p, r, { u: 0.62, f: 0.8, j: 0.15 }), () => { const R = [0.08, 0.073, 0.069][i]; H.dahlia(b, { R, n: 72, c: V, prof: P.leaf, pat: 0, glow: (k) => (k < 0.72 ? -0.55 : 0.35) }, r); b.set({ pat: 0, glow: 1.4 }, () => bead(b, 0, R * 0.36, 0, R * 0.05, '#fff0c2')); }); else if (st >= 3) b.at(p.fr(1), () => { b.set({ trans: 0.6, glow: -0.45 }, () => { for (let k = 0; k < 7; k++) b.petal({ phi: k * GOLDEN, L: 0.036, W: 0.015, prof: P.egg, tilt: 1.0, bend: -1.5, bendP: 0.75, wrap: 0.9, c0: V[0], c1: V[1], nu: 5, nv: 4, pat: 0 }); }); sepals(b, { n: 6, L: 0.02, W: 0.007, tilt: 1.25, bend: -0.9, c0: g[0], c1: g[1] }); });
      });
      if (st === 4) b.set({ pat: 0, glow: -0.6, trans: 0.9 }, () => { for (let i = 0; i < 6; i++) { const a = i * GOLDEN + 0.6, d = 0.07 + 0.012 * (i % 3); b.at(M(T(Math.cos(a) * d, 0.006, Math.sin(a) * d), RY(i), S(1.3, 0.8, 1)), () => b.ball(0, 0, 0, 0.0078 + (i % 3) * 0.0018, ['#d79a4e', '#efc27a', '#c98545'][i % 3], { nu: 4, nv: 6 })); } });
    },
  },
  {
    id: 'macaron', zh: '馬卡龍洋牡丹', en: 'Macaron Ranunculus', la: 'Ranunculus dulcis', lang: '日子需要一點甜', hours: 9, base: 'ranunculus', clim: { light: 'amber', temp: 22, mist: 'moist' }, tone: '#f6d5dd',
    desc: '一圈草莓、一圈開心果、一圈檸檬，包得比甜點師傅還仔細。下午三點看它，效果最好。',
    seed: { type: 'pearl', c: '#f2b8c6', c2: '#fbe6ea', n: 5, s: 0.78 }, sprout: { type: 'rosette', n: 5, g: G.mint, prof: P.fanSoft, saw: 0.2 },
    build(b, st, r) {
      basal(b, st === 2 ? 10 : 13, { L: 0.105, W: 0.03, prof: P.fan, flatTip: true, teeth: 0.34, teethN: 5, nu: 5, nv: 8, tilt: 0.86, bend: 0.5, g: G.mint, lk: (k) => 1 - 0.3 * k }, r);
      const pal = ['#fbc4d3', '#c9efd8', '#fff3b8', '#e0d1fb', '#c6e7fb', '#ffdabd', '#fffaf0']; if (st > 2) clump(b, st, r, { n: 6, h: 0.32, rad: 0.055, lean: 0.55, wob: 0.4, c: [G.mint[0], G.lime[1]], r0: 0.0048, r1: 0.004 }, (p, i) => {
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.8, f: 0.64 }), () => { const R = [0.062, 0.054, 0.058, 0.05, 0.048][i]; H.ranunculus(b, { R, rings: 8, c: ['#fff', '#fff'], ringC: (j) => pal[(j + [0, 1, 3, 4, 5][i]) % 6], center: '#fbf3e4', dk: 0.06 }, r); b.set({ pat: 0, glow: -0.7 }, () => { for (let j = 0; j < 7; j++) { const a = j * GOLDEN; bead(b, Math.cos(a) * R * 0.09, R * 0.36, Math.sin(a) * R * 0.09, R * 0.022, '#f2d59c'); } }); }); else b.at(p.fr(1), () => { b.set({ trans: 0.4 }, () => { for (let k = 0; k < 6; k++) b.petal({ phi: k * GOLDEN, L: 0.032, W: 0.0145, prof: P.round, tilt: 1.02, bend: -1.55, bendP: 0.75, wrap: 0.9, c0: pal[(k + i) % 6], c1: lighten(C(pal[(k + i) % 6]), 0.2), nu: 6, nv: 4 }); }); sepals(b, { n: 5, L: 0.019, W: 0.0075, prof: P.round, tilt: 1.2, bend: -1.1, c0: G.mint[0], c1: G.mint[1], nu: 4, nv: 2 }); });
      });
    },
  },
  {
    id: 'cottoncandy', zh: '棉花糖繡球', en: 'Cotton Candy Hydrangea', la: 'Hydrangea nubicula', lang: '輕飄飄的好心情', hours: 9, base: 'hydrangea', clim: { light: 'amber', temp: 22, mist: 'fog' }, tone: '#f3d3e4',
    desc: '濃霧和暖光一起把花球打發成蓬鬆的糖絲，連花莖都變成條紋糖棍。不能吃，但聞起來是甜的。',
    seed: { type: 'pearl', c: '#f3bfd6', c2: '#cfe0f7', n: 5, s: 0.72 }, sprout: { type: 'dicot', g: G.mint, tint: '#f0c3d6', saw: 0.16, s: 1.1 },
    build(b, st, r) {
      const cane = (t) => (Math.floor(t * 15) % 2 ? '#fdf6f1' : '#f0b3c6'); for (let i = 0; i < 4; i++) { const a = [2.6, 0.7, 4.6, 5.5][i], p = path({ x: Math.cos(a) * 0.03, z: Math.sin(a) * 0.03, L: [0.3, 0.27, 0.38, 0.2][i] * HK[st], az: a, th0: 0.24, arch: 0.15, n: 30 }); b.set({ pat: 0 }, () => b.tube(p.pts, 0.0066, (t) => C(cane(t)), 7)); for (let j = 0; j < 3; j++) b.at(p.fr(lerp(0.3, 0.82, j / 2)), () => { for (const s of [0, PI]) leaf(b, { phi: j * PI / 2 + s + a, L: 0.115 * lerp(1, 0.85, j / 3), W: 0.04, tilt: 1.02 + r.s(0.12), bend: 0.45, g: [vary('#a3c4ac', r), vary('#cfe3cd', r)], saw: 0.1, nu: 9, nv: 4 }); });
        if (st > 2 && i < 3) { const R = [0.09, 0.083, 0.096][i], q = p.at(1), V = [['#f6bcd3', '#fbdde8', '#cfdcf8'], ['#c4d9f6', '#e2eefb', '#e3cff3'], ['#e3c6f0', '#f6dcee', '#fbe3cf']][i]; b.at(T(q[0], q[1] + R * 0.68, q[2] + 0.01), () => { if (st === 3) greenBall(b, R * 0.62, 60, mix(V[0], '#e6ecd6', 0.5), V[1], r); else { b.set({ pat: 0, trans: 0.5 }, () => b.ball(0, 0, 0, R * 0.7, V[1], { nu: 7, nv: 11 })); b.set({ trans: 0.75, glow: 0.12 }, () => onSphere(92, (d, k) => { if (d[1] < -0.86) return; const h = d[1] * 0.5 + 0.5, c = vary(mix(mix(V[2], V[0], smooth(0, 0.6, h)), V[1], smooth(0.5, 1, h)), r, 0.05); b.at(H.face([d[0] * R * 0.6, d[1] * R * 0.6, d[2] * R * 0.6], d), () => { for (let m = 0; m < 2; m++) b.petal({ phi: k + m * 2.6, L: R * 0.5 * (1 + r.s(0.2)), W: R * 0.2, prof: P.round, tilt: 0.32 + m * 0.3 + r.s(0.2), bend: 0.75, ruf: 0.1, rufN: 1.6, notch: 0.12, nW: 0.4, c0: c, c1: lighten(c, 0.3), ce: '#fffaf8', nu: 4, nv: 4 }); }); })); b.set({ pat: 0 }, () => onSphere(16, (d, k) => { if (d[1] < -0.3) return; b.at(H.face(d.map((v) => v * R * 1.04), d), () => b.at(M(RZ(PI / 2), RY(k)), () => b.box(R * 0.03, R * 0.13, R * 0.03, ['#f4d58e', '#a9d6c4', '#e39bb6', '#a9bdea'][k % 4], { bevel: R * 0.008 }))); })); } }); } }
    },
  },
  {
    id: 'fairylantern', zh: '精靈燈籠貝母', en: 'Fairy Lantern Fritillary', la: 'Fritillaria lucerna', lang: '替晚歸的人留燈', hours: 10, base: 'fritillary', clim: { light: 'amber', temp: 15, mist: 'moist' }, tone: '#f7dcae',
    desc: '格子紙罩裡真的住著一點光，天越暗就越亮。據說精靈下班回家，靠的就是這幾盞。',
    seed: { type: 'bulb', c: '#d9b07a', c2: '#fbecc8', s: 0.85, n: 2, glow: 0.7 }, sprout: { type: 'spear', g: G.grey, tint: '#e6c48f', n: 3, s: 0.95 },
    build(b, st, r) {
      const n = st === 2 ? 4 : 6; clump(b, st, r, { n, h: 0.4, rad: 0.055, lean: 0.36, wob: 0.3, c: [G.grey[0], '#b7a58a'], r0: 0.0038, r1: 0.0028, ss: 5 }, (p, i) => {
        leaves(b, p, { n: 6, L: 0.12, W: 0.0056, prof: P.lance, pat: PAT.para, t0: 0.05, t1: 0.85, g: G.grey, tilt: 0.42, bend: 0.65, nu: 6, nv: 2, taper: 0.7 }, r);
        if (st > 2) { const a = [1.1, 2.4, 0.4, 1.9, 0.9, 2.9][i], V = [['#e9a45f', '#fbd795'], ['#eeb37a', '#fde4b4'], ['#e59a72', '#f9cf9f']][i % 3]; b.at(nod(b, p.at(1), a, 0.055, '#b7a58a', { w: 0.0026, dz: 0.14, drop: 0.3 }), () => { if (st === 4 && i < 5) lantern(b, [0.031, 0.028, 0.029, 0.026, 0.027][i], V, r, true); else b.at(S(0.6), () => lantern(b, 0.028, [mix(V[0], G.lime[1], 0.45), mix(V[1], G.lime[1], 0.4)], r, false)); }); }
      });
    },
  },
  {
    id: 'timepassion', zh: '時光西番蓮', en: 'Passage Passionflower', la: 'Passiflora horologii', lang: '此刻正好', hours: 12, base: 'clematis', clim: { light: 'amber', temp: 28, mist: 'moist' }, tone: '#e2d2ea',
    desc: '花心是一座走得很準的小時鐘，金色的指針跟著現在的時間轉。它想說的是：慢慢來，來得及。',
    seed: { type: 'stripe', c: '#8f7aa6', c2: '#f0d9a8', n: 4, s: 0.9 }, sprout: { type: 'dicot', g: G.sage, tint: '#b9a2cc', h: 0.06 },
    build(b, st, r) {
      // 圓形金框花架，像一座小鐘
      const cy = 0.31, R0 = 0.185; b.set({ pat: 0, glow: -0.8 }, () => { const p = []; for (let i = 0; i < 56; i++) { const a = i / 56 * TAU; p.push([Math.cos(a) * R0, Math.sin(a) * R0]); } b.at(T(0, cy, -0.03), () => b.ribbon(p, 0.0042, 0.009, '#d8b274', '#f1dba9', true)); b.tube([[0, 0, -0.03], [0, cy - R0, -0.03]], 0.0042, '#d8b274', 7); for (const s of [1, -1]) b.tube([[0, 0.085, -0.03], [s * 0.03, 0.045, -0.028], [s * 0.062, 0.0, -0.02]], 0.003, '#d8b274', 6); b.at(T(0, cy + R0 + 0.004, -0.03), () => b.lathe([[0.01, 0], [0.012, 0.006], [0.005, 0.012], [0.009, 0.02], [0.004, 0.03], [0.0001, 0.04]], 10, '#e6c58c', { hard: false })); });
      const top = [0, 0, 0.55, 0.92, 1][st]; for (const s of [1, -1]) { const pts = [], n = 26; for (let i = 0; i <= n; i++) { const t = i / n * top; if (t < 0.14) pts.push([s * 0.03 * (1 - t / 0.14) + s * 0.008, (cy - R0) * t / 0.14, 0.012 - 0.036 * t / 0.14]); else { const u = (t - 0.14) / 0.86, a = -PI / 2 + s * u * PI * 1.02; pts.push([Math.cos(a) * (R0 + 0.006 * Math.sin(u * 30)), cy + Math.sin(a) * (R0 + 0.006 * Math.sin(u * 30)), -0.026 + 0.01 * Math.cos(u * 30)]); } } const p = wrapPath(pts); stem(b, p, 0.0036, 0.002, ['#8f8a72', G.sage[1]], 5); const m = Math.round(3 + top * 8); for (let j = 0; j < m; j++) { const t = lerp(0.2, 1, j / (m - 1)), q = p.at(t), out = [q[0] / R0, (q[1] - cy) / R0], a = Math.atan2(0.75, out[0] * (j % 2 ? 1 : -0.7)); b.at(M(T(...q), RY(-a), RZ(-1.0 + out[1] * 0.35)), () => { b.at(T(0, 0.012, 0), () => { for (const [h, k] of [[0, 1], [0.95, 0.8], [-0.95, 0.8]]) leaf(b, { phi: h, L: 0.046 * k, W: 0.0125 * k, prof: P.egg, tilt: 1.15, bend: 0.4, g: [vary(G.sage[0], r), vary(G.sage[1], r)], nu: 6 }); }); }); if (j % 3 === 1) tendril(b, M(T(...q), RY(-PI / 2 + s * 0.4)), 0.045, G.lime[1]); } }
      if (st > 2) [[0, 0.33, 0.012, 0.082], [-0.135, 0.17, 0.02, 0.055], [0.142, 0.215, 0.018, 0.052], [0.1, 0.47, 0.0, 0.03]].forEach(([x, y, z, R], i) => { const m = H.face([x, y, z], [x * 1.4, 0.16, 1]); const a = Math.atan2(y - cy, x), q = i === 0 ? [0, cy + R0 * 0.02, -0.03] : [Math.cos(a) * R0, cy + Math.sin(a) * R0, -0.026]; if (i) thread(b, [q, [x, y, z - 0.008]], 0.0018, G.lime[1]); else { const tp = [0, cy + R0, -0.026]; const hp = []; for (let k = 0; k <= 12; k++) { const t = k / 12; hp.push([0.034 * Math.sin(PI * t) * (1 - 0.3 * t), lerp(tp[1], y, t), -0.028 - 0.01 * Math.sin(PI * t) + 0.01 * t]); } stem(b, wrapPath(hp), 0.0022, 0.0028, G.sage, 6); for (const s of [1, -1]) tendril(b, M(T(0.02 * s, cy + R0 * 0.72, -0.03), RY(s > 0 ? 0.3 : PI - 0.3)), 0.04, G.lime[1]); } if (st === 4 && i < 3) { b.at(m, () => H.passion(b, { R }, r)); b.hands.push({ m: b.m.clone().multiply(m), R }); } else b.at(H.face([x, y, z], [x * 2, 0.7, 0.8]), () => { b.set({ trans: 0.35 }, () => b.ring(5, { L: 0.04, W: 0.013, prof: P.egg, tilt: 0.62, bend: -0.95, wrap: 1, r0: 0.004, c0: '#c9d2a8', c1: '#e3cfe0', nu: 6, nv: 4 })); }); });
    },
  },
];
