// 第一輯：基礎日常花種（15 種）
import * as K from './kit.js';
import * as H from './heads.js';
import { toward } from './parts.js';
const { P, PAT, G, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, M, T, RX, RY, RZ, S, path, stem, leaf, leaves, basal, blade, compound, feathery, tendril, disc, sepals, bud, spearBud, buttonBud, greenBall, floret, onSphere, clump, bead, thread, bell, HK, frame } = K;

export const VOL1 = [
  {
    id: 'daisy', zh: '雛菊', en: 'Daisy', la: 'Bellis perennis', lang: '純真、藏在心底的愛', hours: 4, price: 8, tone: '#f2d3d6',
    desc: '清晨張開、傍晚闔上的小白花，瓣尖染著一點粉紅。種下第一株雛菊，花園就有了眨眼睛的朋友。',
    seed: { type: 'grain', c: '#cdb58f', c2: '#e9dabb', n: 7, s: 0.8 }, sprout: { type: 'rosette', n: 5, g: G.lime, s: 0.85 },
    build(b, st, r) {
      basal(b, st === 2 ? 9 : 14, { L: st === 2 ? 0.085 : 0.105, W: 0.026, prof: P.spoon, tilt: 1.02, bend: 0.35, g: G.lime, saw: 0.1, nu: 7 }, r);
      if (st > 2) clump(b, st, r, { n: 7, h: 0.24, rad: 0.06, lean: 0.55, c: G.sage, r0: 0.0036, r1: 0.003, ss: 4 }, (p, i) => {
        if (st === 4 && i < 6) b.at(toward(p, r), () => { H.rays(b, [{ n: 21, L: 0.056, W: 0.0068, tilt: 1.46, c0: '#fff9f0', cm: '#fffaf3', c1: '#f1bfca', nu: 5, nv: 2, r0: 0.012 }, { n: 18, L: 0.048, W: 0.0066, tilt: 1.2, y0: 0.003, phi: 0.15, c0: '#fff9f0', c1: '#f7d9dd', nu: 5, nv: 2, r0: 0.01 }], r); disc(b, { r: 0.0175, c0: '#efc878', c1: '#f6dfa0', n: 34, dome: 0.55 }); sepals(b, { n: 8, L: 0.018, W: 0.005 }); });
        else b.at(p.fr(1), () => buttonBud(b, { R: 0.013, c: '#f0c3cb', g: G.sage, cc: '#f1d58f' }));
      });
    },
  },
  {
    id: 'tulip', zh: '鬱金香', en: 'Tulip', la: 'Tulipa gesneriana', lang: '愛的告白、體貼', hours: 5, price: 12, tone: '#efb9b7',
    desc: '荷蘭花田裡最端正的小酒杯。葉片裹著淡淡的白粉，像剛從信封裡抽出來的卡片。',
    seed: { type: 'bulb', c: '#b98e73', c2: '#e2c2a4', s: 1.15 }, sprout: { type: 'spear', g: G.blue, n: 3, s: 1.1 },
    build(b, st, r) {
      const cs = [['#f6d9c8', '#eeb0ae', '#e79c9f'], ['#f8e3cf', '#f0bdb4', '#eba9a4'], ['#f4d2c8', '#e7a3a8', '#dd9096']];
      for (let i = 0; i < 3; i++) { const a = [2.2, 0.35, 4.4][i], x = Math.cos(a) * 0.055, z = Math.sin(a) * 0.045, h = [0.36, 0.31, 0.42][i] * HK[st];
        b.at(T(x, 0, z), () => blade(b, st === 2 ? 2 : 3, { L: 0.24 * (st === 2 ? 0.8 : 1), W: 0.03, prof: P.lance, tilt: 0.24, bend: 0.85, g: G.blue, a0: a, step: 2.3, ruf: 0.02, rad: 0.008 }, r));
        if (st > 2) { const p = path({ x, z, L: h, az: a, th0: 0.05, arch: 0.12, n: 7 }); stem(b, p, 0.0058, 0.005, [G.blue[0], G.lime[1]], 6); b.at(p.fr(1), () => H.tulip(b, { L: st === 3 ? 0.075 : 0.094, open: st === 3 ? -0.62 : 0.12, c0: st === 3 ? G.lime[1] : cs[i][0], cm: st === 3 ? mix(G.lime[1], cs[i][1], 0.5) : cs[i][1], c1: cs[i][2] }, r)); } }
    },
  },
  {
    id: 'lavender', zh: '薰衣草', en: 'Lavender', la: 'Lavandula angustifolia', lang: '等待愛情', hours: 5, price: 12, tone: '#cbbfe2',
    desc: '一陣風過去，整叢紫色穗子就輕輕點頭。把它種在路邊，下班的疲倦會先在這裡停一下。',
    seed: { type: 'grain', c: '#8f7f8c', c2: '#b8a9bb', n: 9, s: 0.62 }, sprout: { type: 'dicot', g: G.grey, s: 0.9, prof: P.lance },
    build(b, st, r) {
      basal(b, st === 2 ? 26 : 40, { L: st === 2 ? 0.1 : 0.13, W: 0.0052, prof: P.lance, pat: 0, tilt: 0.62, bend: 0.25, g: G.grey, rad: 0.03, nu: 4, nv: 2, tk: (k) => (k - 0.4) * 0.7 }, r);
      if (st > 2) clump(b, st, r, { n: 13, h: 0.34, rad: 0.05, lean: 0.62, arch: 0.05, c: [G.grey[0], G.grey[1]], r0: 0.0026, r1: 0.0022, ss: 3 }, (p, i) => {
        const n = 8, c0 = st === 3 ? '#a9ad9d' : '#a592cb', c1 = st === 3 ? '#b9a9cc' : '#c9b7e6';
        for (let j = 0; j < n; j++) { const t = lerp(0.66, 0.99, j / (n - 1)) - (j === 0 ? 0.06 : 0), s = (1 - 0.45 * (j / n)) * (st === 3 ? 0.72 : 1); b.at(p.fr(t, j * 0.5), () => b.ring(5, { L: 0.019 * s, W: 0.0062 * s, prof: P.drop, tilt: 0.78, bend: -0.25, cup: 0.6, r0: 0.002, c0: c0, c1: vary(c1, r, 0.07), nu: 2, nv: 2, pat: 0 }, r, { tilt: 0.15, phi: 0.2 })); if (st === 4 && j % 2) b.at(p.fr(t, j), () => b.ring(3, { L: 0.012, W: 0.005, prof: P.round, tilt: 1.25, r0: 0.007, y0: 0.008, c0: '#d9cbef', c1: '#e9ddf7', nu: 2, nv: 2, pat: 0 }, r)); }
        if (st === 4) b.at(p.fr(1), () => b.ring(4, { L: 0.016, W: 0.0042, prof: P.drop, tilt: 0.35, bend: 0.4, c0: '#c9b7e6', c1: '#e6d9f6', nu: 2, nv: 2, pat: 0 }, r));
      });
    },
  },
  {
    id: 'rose', zh: '庭園玫瑰', en: 'Garden Rose', la: 'Rosa × centifolia', lang: '愛與美、初戀', hours: 6, price: 20, tone: '#eebdc1',
    desc: '歐洲花園的主角。花瓣一片片往外翻捲，像有人把心事慢慢攤開給你看。',
    seed: { type: 'pod', c: '#c98d83', c2: '#e3b3a2', n: 3, s: 0.95 }, sprout: { type: 'dicot', g: G.sage, tint: '#c79a94', saw: 0.12 },
    build(b, st, r) {
      clump(b, st, r, { n: 4, h: 0.4, rad: 0.05, lean: 0.55, arch: 0.18, c: [G.dark[0], G.sage[1]], r0: 0.0062, r1: 0.0045, wob: 0.5 }, (p, i) => {
        const m = st === 2 ? 3 : 4; for (let j = 0; j < m; j++) compound(b, p.fr(lerp(0.22, 0.82, j / (m - 1))), { L: 0.1 * lerp(1, 0.7, j / m), ll: 0.05, lw: 0.021, phi: j * GOLDEN + i, tilt: 0.95, g: G.deep, saw: 0.14 }, r);
        for (let j = 0; j < 4; j++) b.at(p.fr(0.2 + j * 0.17, j * 2.2), () => b.petal({ L: 0.01, W: 0.002, prof: P.point, tilt: 1.4, r0: 0.004, c0: '#c99a8c', c1: '#dcb7a4', nu: 1, nv: 1, pat: 0 }));
        if (st === 4 && i < 3) b.at(toward(p, r, { u: 0.75, f: 0.7 }), () => H.rose(b, { R: [0.078, 0.07, 0.062][i], c: [['#d68f97', '#e3a5a9', '#efc2c0'], ['#d98f93', '#e6aaaa', '#f1c9c4'], ['#d48892', '#e3a3aa', '#eebfc2']][i], ex: { nu: 6, nv: 4 } }, r));
        else if (st >= 3) b.at(p.fr(1), () => bud(b, { R: 0.016, H: 0.044, c: '#e2a0a6', g: G.sage }));
      });
    },
  },
  {
    id: 'pansy', zh: '三色堇', en: 'Pansy', la: 'Viola × wittrockiana', lang: '沉思、請思念我', hours: 4, price: 10, tone: '#d5c3e4',
    desc: '每一朵都有一張小臉。盯著它看久了，會覺得它也正歪著頭想你在想什麼。',
    seed: { type: 'grain', c: '#a27d63', c2: '#c9a689', n: 8, s: 0.7 }, sprout: { type: 'dicot', g: G.sage, h: 0.035, saw: 0.1 },
    build(b, st, r) {
      const k = st === 2 ? 0.8 : 1; clump(b, 4, r, { n: st === 2 ? 5 : 7, h: 0.12 * k, rad: 0.09, lean: 0.7, c: G.sage, r0: 0.004, ss: 4 }, (p, i) => leaves(b, p, { n: 4, L: 0.062 * k, W: 0.021 * k, t0: 0.2, t1: 1, g: G.sage, saw: 0.13, nu: 7, tilt: 1.0, taper: 0.85 }, r));
      if (st > 2) clump(b, st, r, { n: 7, h: 0.2, rad: 0.09, lean: 0.6, arch: 0.1, c: G.lime, r0: 0.003, ss: 4 }, (p, i) => {
        const V = [{ up: '#a898cf', low: '#f3e4b6', face: '#f0d694', dark: '#6b5880', margin: '#cdbfe6' }, { up: '#b98fb4', low: '#ecd3e2', face: '#f4e3c0', dark: '#734f70', margin: '#dcb3d0' }, { up: '#8f9ccb', low: '#d5dcf0', face: '#f4e8c4', dark: '#4f5580', margin: '#b0bae0' }][i % 3];
        if (st === 4 && i < 6) b.at(toward(p, r, { u: 0.42, f: 1, j: 0.3 }), () => H.pansy(b, { R: 0.05, ...V }, r)); else b.at(p.fr(1), () => bud(b, { R: 0.009, H: 0.026, c: V.up, g: G.sage, sepal: 0.85 }));
      });
    },
  },
  {
    id: 'lilyvalley', zh: '鈴蘭', en: 'Lily of the Valley', la: 'Convallaria majalis', lang: '幸福歸來', hours: 5, price: 16, tone: '#e4ecd9',
    desc: '法國人在五月一日把它送給喜歡的人。一串小鈴鐺藏在寬寬的葉子後面，要彎下腰才看得見。',
    seed: { type: 'pearl', c: '#d79a86', c2: '#efc3ae', n: 4, s: 0.8 }, sprout: { type: 'spear', g: G.lime, n: 2 },
    build(b, st, r) {
      const k = st === 2 ? 0.72 : 1; for (let i = 0; i < (st === 2 ? 4 : 6); i++) { const a = [2.7, 0.4, 4.3, 5.6, 3.5, 1.6][i]; b.at(T(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.04 - 0.02), () => leaf(b, { phi: a, L: 0.25 * k * (1 + r.s(0.1)), W: 0.047 * k, prof: P.leaf, pat: PAT.para, tilt: 0.3, bend: 0.75, bendP: 1.7, cup: 0.32, fold: 0.05, g: [vary(G.sage[0], r), vary(G.lime[1], r)], nu: 9, nv: 6, dense: 1.1 })); }
      if (st > 2) for (let i = 0; i < 4; i++) { const a = [1.2, 2.3, 0.2, 1.75][i], p = path({ x: [-0.05, 0.03, 0.08, -0.01][i], z: 0.03 + r.s(0.02), L: [0.25, 0.28, 0.21, 0.19][i] * (st === 3 ? 0.9 : 1), az: a, th0: 0.08, arch: 1.35, archP: 1.8, n: 10 }); stem(b, p, 0.0036, 0.0022, G.lime, 5); const n = 9; for (let j = 0; j < n; j++) { const t = lerp(0.38, 1, j / (n - 1)), q = p.at(t), d = p.dir(t), s = (j % 2 ? 1 : -1), sz = lerp(1, 0.62, j / n); const e = [q[0] - d[2] * s * 0.014 * sz, q[1] - 0.006, q[2] + d[0] * s * 0.014 * sz + 0.006]; thread(b, [q, [lerp(q[0], e[0], 0.7), q[1] + 0.003, lerp(q[2], e[2], 0.7)], e], 0.0011, G.lime[1]); b.at(H.face(e, [d[2] * -s * 0.25, -1, 0.28]), () => st === 4 && j < 8 ? bell(b, { R: 0.0155 * sz, L: 0.019 * sz, lobes: 6, ld: 0.34, neck: 0.55, belly: 1.0, flare: 0.5, curlUp: 0.12, c0: '#fdfaf0', c1: '#fffdf8', nu: 6, sv: 3, pat: 0, tongue: '#efe0a8', trans: 0.7 }) : b.set({ trans: 0.3 }, () => b.ball(0, 0.006, 0, 0.0068 * sz, st === 3 ? '#dfe6c2' : '#eef0da', { nu: 4, nv: 6 }))); } }
    },
  },
  {
    id: 'poppy', zh: '虞美人', en: 'Corn Poppy', la: 'Papaver rhoeas', lang: '慰藉、溫柔的體諒', hours: 4.5, price: 12, tone: '#f2bfae',
    desc: '薄得像皺紋紙的花瓣，花苞低著頭，直到開花那天才忽然抬起臉。',
    seed: { type: 'grain', c: '#6f6370', c2: '#94869a', n: 11, s: 0.5 }, sprout: { type: 'rosette', n: 6, g: G.mint, saw: 0.35, prof: P.lance },
    build(b, st, r) {
      basal(b, st === 2 ? 9 : 12, { L: 0.14, W: 0.026, prof: P.lance, tilt: 0.9, bend: 0.5, g: G.mint, saw: 0.55, nu: 12, nv: 4, lk: (k) => 1 - k * 0.3 }, r);
      if (st > 2) clump(b, st, r, { n: 6, h: 0.42, rad: 0.05, lean: 0.48, wob: 0.6, c: G.mint, r0: 0.0034, r1: 0.003, ss: 4 }, (p, i) => {
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.62, f: 0.72 }), () => H.poppy(b, { R: [0.078, 0.07, 0.074, 0.064, 0.068][i], c: ['#eba08c', '#f0ad98', '#e9967f', '#f2b9a6', '#eca290'][i], blotch: '#6b525e' }, r));
        else { const q = p.at(1), pts = [q, [q[0], q[1] + 0.014, q[2] + 0.007], [q[0], q[1] + 0.011, q[2] + 0.021], [q[0], q[1] - 0.006, q[2] + 0.027]]; thread(b, pts, 0.0026, G.mint[1]); b.at(H.face(pts[3], [0, -1, 0.15]), () => { b.set({ trans: 0.2 }, () => { b.ring(2, { L: 0.036, W: 0.02, prof: P.egg, tilt: 0.6, bend: -1.0, bendP: 0.8, wrap: 1, r0: 0.004, c0: G.mint[0], c1: G.mint[1], nu: 5, nv: 4, pat: 0 }); b.ring(2, { phi: PI / 2, L: 0.034, W: 0.014, prof: P.egg, tilt: 0.5, bend: -0.9, bendP: 0.8, wrap: 1, r0: 0.003, c0: '#e79a86', c1: '#f0b19d', nu: 5, nv: 4 }); }); }); }
      });
    },
  },
  {
    id: 'cornflower', zh: '矢車菊', en: 'Cornflower', la: 'Centaurea cyanus', lang: '遇見幸福、纖細優雅', hours: 4.5, price: 12, tone: '#bccbe8',
    desc: '麥田邊緣的一點藍。古時候的人相信，只要它在口袋裡不褪色，戀情就會順利。',
    seed: { type: 'puff', c: '#c6b28f', c2: '#efe5cf', n: 5, s: 0.95 }, sprout: { type: 'dicot', g: G.grey, prof: P.lance },
    build(b, st, r) {
      basal(b, st === 2 ? 12 : 10, { L: 0.14, W: 0.0085, prof: P.lance, tilt: 0.55, bend: 0.6, g: G.grey, nu: 5, nv: 2, pat: 0 }, r);
      clump(b, st, r, { n: 7, h: 0.4, rad: 0.05, lean: 0.5, wob: 0.5, c: G.grey, r0: 0.0033, r1: 0.0028, ss: 4 }, (p, i) => {
        leaves(b, p, { n: 5, L: 0.085, W: 0.0062, prof: P.lance, t0: 0.15, t1: 0.85, g: G.grey, tilt: 0.6, bend: 0.4, pat: 0, nu: 4, nv: 2 }, r);
        if (st === 4 && i < 6) b.at(toward(p, r, { u: 0.75, f: 0.6 }), () => H.cornflower(b, { R: [0.054, 0.05, 0.052, 0.046, 0.05, 0.044][i], c: ['#8fa8da', '#9db4e2', '#8ba0d6', '#a5b9e6', '#93abdc', '#b3b7e8'][i], ci: '#9a83c0' }, r)); else if (st >= 3) b.at(p.fr(1), () => { b.set({ pat: 0 }, () => b.lathe([[0.002, 0], [0.0095, 0.006], [0.0105, 0.014], [0.006, 0.024], [0.004, 0.027]], 8, (t) => mix(G.grey[0], G.sage[1], t), { hard: false })); b.ring(7, { L: 0.016, W: 0.003, prof: P.point, tilt: 0.25, y0: 0.022, r0: 0.003, c0: '#8fa8da', c1: '#b3c4ea', nu: 2, nv: 1, pat: 0 }); });
      });
    },
  },
  {
    id: 'daffodil', zh: '水仙', en: 'Daffodil', la: 'Narcissus pseudonarcissus', lang: '新生、珍惜自己', hours: 5, price: 14, tone: '#f5e3ae',
    desc: '早春第一個吹起小號的花。奶油色的花瓣托著杏桃色的副花冠，看著就讓人精神起來。',
    seed: { type: 'bulb', c: '#a98667', c2: '#d9bd99', s: 1.05 }, sprout: { type: 'spear', g: G.blue, n: 4 },
    build(b, st, r) {
      for (let i = 0; i < 5; i++) { const a = i * GOLDEN + 0.6, x = Math.cos(a) * 0.06, z = Math.sin(a) * 0.05; b.at(T(x, 0, z), () => blade(b, st === 2 ? 3 : 4, { L: 0.27 * (st === 2 ? 0.7 : 1), W: 0.0095, prof: P.sword, tilt: 0.16, bend: 0.55, g: G.blue, a0: a, step: 1.9, rad: 0.006, nu: 7, nv: 2 }, r)); if (st > 2) { const p = path({ x, z, L: [0.33, 0.29, 0.36, 0.26, 0.31][i] * HK[st], az: a, th0: 0.06, arch: 0.18, n: 7 }); stem(b, p, 0.0048, 0.004, [G.blue[0], G.lime[1]], 5); const q = p.at(1); if (st === 4) { const f = H.face([q[0], q[1] + 0.004, q[2] + 0.022], [r.s(0.35) + Math.cos(a) * 0.35, 0.12 + r.s(0.1), 1]); thread(b, [q, [q[0], q[1] + 0.008, q[2] + 0.008], [q[0], q[1] + 0.004, q[2] + 0.02]], 0.0032, G.lime[1]); b.at(f, () => H.daffodil(b, { R: 0.056, c0: '#f3dc97', c1: '#f9eab8', cc: '#efb98a' }, r)); b.at(H.face([q[0], q[1] - 0.004, q[2]], [0, 0.6, 0.8]), () => b.petal({ L: 0.035, W: 0.01, prof: P.point, tilt: 0.6, bend: 0.3, c0: '#d9c9a4', c1: '#eadcbd', nu: 4, nv: 2, pat: PAT.para })); } else b.at(p.fr(1), () => spearBud(b, { R: 0.0105, H: 0.05, c: '#f2dc98', g: G.lime })); } }
    },
  },
  {
    id: 'hyacinth', zh: '風信子', en: 'Hyacinth', la: 'Hyacinthus orientalis', lang: '點燃生命之火，同享豐盛', hours: 5, price: 16, tone: '#c5c2e8',
    desc: '整條花穗擠滿捲捲的小星星。放一盆在桌邊，連空氣都會變成淡紫色。',
    seed: { type: 'bulb', c: '#9a83a8', c2: '#cbb6d2', s: 1.2 }, sprout: { type: 'spear', g: G.lime, n: 4, s: 0.95 },
    build(b, st, r) {
      const D = [[0, 0.02, 0.27, '#a9a6de', '#cfcdf2'], [-0.085, -0.025, 0.23, '#dfa9c4', '#f4d2df'], [0.085, -0.02, 0.24, '#b6bfe6', '#dde2f6']];
      b.push(S(1.28)); D.forEach(([x, z, h, c0, c1], i) => { b.at(T(x, 0, z), () => blade(b, st === 2 ? 4 : 6, { L: 0.19 * (st === 2 ? 0.75 : 1), W: 0.013, prof: P.blade, tilt: 0.3, bend: 0.5, cup: 0.6, g: G.lime, a0: i, rad: 0.012, nu: 6 }, r)); if (st > 2) { const p = path({ x, z, L: h * HK[st], th0: 0.03, arch: 0.06, az: i * 2, n: 6 }); stem(b, p, 0.0075, 0.005, [G.lime[0], G.lime[1]], 6); const n = st === 3 ? 34 : 38; for (let j = 0; j < n; j++) { const t = lerp(0.36, 1, j / (n - 1)), a = j * GOLDEN, s = lerp(1, 0.62, Math.pow(j / n, 1.6)); b.at(M(p.fr(t), RY(-a), T(0.006, 0, 0), RZ(-lerp(1.62, 0.5, Math.pow(j / n, 3)))), () => { if (st === 3) b.set({ pat: 0, trans: 0.3 }, () => b.ball(0, 0.0075 * s, 0, 0.0058 * s, mix(G.lime[1], c0, lerp(0.85, 0.2, j / n)), { nu: 4, nv: 6, sy: 1.55, c2: mix(G.lime[1], c1, 0.6) })); else { b.set({ pat: 0, trans: 0.4 }, () => b.tube([[0, 0, 0], [0, 0.013 * s, 0]], (u) => 0.0036 * s * (1 + u * 0.4), mix(c0, '#ffffff', 0.12), 5)); b.at(T(0, 0.012 * s, 0), () => b.ring(6, { L: 0.021 * s, W: 0.0048 * s, prof: P.lance, tilt: 0.72, bend: 1.7, bendP: 1.2, r0: 0.0035 * s, c0, c1: vary(c1, r, 0.03), nu: 3, nv: 2, pat: 0, ew: 0.5 })); } }); } } }); b.pop();
    },
  },
  {
    id: 'cosmos', zh: '波斯菊', en: 'Cosmos', la: 'Cosmos bipinnatus', lang: '少女的純情、和諧', hours: 4.5, price: 12, tone: '#f1c9d7',
    desc: '細細的莖撐著大大的花，風一來就整片搖晃。看著它，肩膀會不知不覺放鬆下來。',
    seed: { type: 'hook', c: '#7d6a62', c2: '#a48e80', n: 6, s: 0.75 }, sprout: { type: 'dicot', g: G.lime, h: 0.06, prof: P.lance },
    build(b, st, r) {
      clump(b, st, r, { n: 6, h: 0.5, rad: 0.05, lean: 0.42, wob: 0.6, arch: 0.15, c: [G.sage[0], G.lime[1]], r0: 0.0036, r1: 0.0025, ss: 4 }, (p, i) => {
        const m = st === 2 ? 5 : 5; for (let j = 0; j < m; j++) for (const s of [0, PI]) feathery(b, p.fr(lerp(0.12, 0.78, j / (m - 1))), { L: 0.095 * lerp(1, 0.6, j / m), phi: j * 1.57 + s + i, g: G.lime, tilt: 0.85, n: 4 }, r);
        const V = [['#e3a0ba', '#f4cad8'], ['#f3dbe2', '#fbeff0'], ['#dd96b4', '#eeb9cd'], ['#efc0d2', '#f8dde6'], ['#e6a7c0', '#f3c9d8'], ['#f3dbe2', '#fbeff0']][i];
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.6, f: 0.75 }), () => { H.rays(b, [{ n: 8, L: 0.066, W: 0.0235, prof: P.fan, flatTip: true, teeth: 0.075, teethN: 3, tilt: 1.4, bend: 0.12, cup: 0.12, c0: V[0], c1: V[1], nu: 7, nv: 6, pat: PAT.rays, r0: 0.007, each: (q, k) => { q.y0 = (k % 2) * 0.0015; } }], r); disc(b, { r: 0.0125, c0: '#e4b364', c1: '#f3d691', n: 28, dome: 0.5 }); sepals(b, { n: 8, L: 0.018, W: 0.0032 }); }); else if (st >= 3) b.at(p.fr(1), () => bud(b, { R: 0.0095, H: 0.018, c: V[0], g: G.lime, sepal: 0.9, sn: 6 }));
      });
    },
  },
  {
    id: 'calendula', zh: '金盞花', en: 'Calendula', la: 'Calendula officinalis', lang: '惜別、溫柔的守候', hours: 4, price: 10, tone: '#f7d9ab',
    desc: '跟著太陽轉頭的小圓盤，顏色像剛出爐的卡士達。摘一朵泡茶，手指也會染上陽光。',
    seed: { type: 'hook', c: '#bda27b', c2: '#dcc7a0', n: 6, s: 0.85 }, sprout: { type: 'dicot', g: G.lime, h: 0.045, prof: P.spoon },
    build(b, st, r) {
      clump(b, st, r, { n: 6, h: 0.28, rad: 0.06, lean: 0.62, c: G.lime, r0: 0.0052, r1: 0.0042 }, (p, i) => {
        leaves(b, p, { n: 5, L: 0.095, W: 0.02, prof: P.spoon, t0: 0.08, t1: 0.8, g: G.lime, tilt: 0.85, bend: 0.55, nu: 6 }, r);
        const V = [['#eeb878', '#f7d6a0'], ['#f1c388', '#f9e0b2'], ['#e9ac74', '#f4cb99']][i % 3];
        if (st === 4 && i < 5) b.at(toward(p, r), () => { H.rays(b, [{ n: 22, L: 0.054, W: 0.0076, tilt: 1.5, c0: V[0], c1: V[1], nu: 4, nv: 2, r0: 0.012 }, { n: 20, L: 0.047, W: 0.0074, tilt: 1.28, phi: 0.12, y0: 0.003, c0: V[0], c1: V[1], nu: 4, nv: 2, r0: 0.011 }, { n: 16, L: 0.037, W: 0.007, tilt: 1.02, phi: 0.25, y0: 0.005, c0: darken(V[0], 0.06), c1: V[1], nu: 4, nv: 2, r0: 0.009 }], r); disc(b, { r: 0.0155, c0: '#b98258', c1: '#dba76c', n: 34, dome: 0.4 }); sepals(b, { n: 10, L: 0.02, W: 0.004 }); }); else if (st >= 3) b.at(p.fr(1), () => buttonBud(b, { R: 0.0125, c: V[0], g: G.lime, cc: '#c9925f' }));
      });
    },
  },
  {
    id: 'sweetpea', zh: '香豌豆', en: 'Sweet Pea', la: 'Lathyrus odoratus', lang: '溫柔的回憶、啟程', hours: 5, price: 14, tone: '#f0cbdc',
    desc: '沿著細竹架往上爬，用捲鬚抓住每一點機會。花像停在藤上的一群粉色小蝴蝶。',
    seed: { type: 'pod', c: '#8d8070', c2: '#b7a78f', n: 4, s: 0.85 }, sprout: { type: 'dicot', g: G.mint, h: 0.06 },
    build(b, st, r) {
      const Ht = 0.5, wood = ['#c4a584', '#dcc3a3']; if (st >= 2) b.set({ pat: 0 }, () => { for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + 0.5; b.tube([[Math.cos(a) * 0.1, 0, Math.sin(a) * 0.1], [Math.cos(a) * -0.012, Ht + 0.04, Math.sin(a) * -0.012]], 0.0042, (t) => mix(wood[0], wood[1], t), 5, { cap: true }); } b.at(T(0, Ht - 0.012, 0), () => { for (let i = 0; i < 3; i++) { const p = []; for (let j = 0; j < 16; j++) { const a = j / 16 * TAU; p.push([Math.cos(a) * 0.014, Math.sin(a) * 0.014]); } b.at(M(T(0, i * 0.004, 0), RX(-PI / 2)), () => b.ribbon(p, 0.002, 0.003, '#d9b6a2', '#ecd3c3', true)); } }); });
      const top = Ht * [0, 0, 0.5, 0.86, 1][st]; for (let v = 0; v < 3; v++) { const pts = []; const n = 22; for (let i = 0; i <= n; i++) { const t = i / n, y = top * t, a = v * TAU / 3 + 0.5 + t * 2.6, q = 0.104 * (1 - t * top / Ht * 0.86) + 0.012 * Math.sin(t * 14 + v); pts.push([Math.cos(a) * q, y, Math.sin(a) * q]); } const p = K.wrapPath(pts); b.set({ pat: 0 }, () => b.tube(pts, (t) => 0.0032 * (1 - t * 0.4), (t) => mix(G.mint[0], G.mint[1], t), 4)); const m = Math.round(3 + top * 11); for (let j = 0; j < m; j++) { const t = (j + 0.6) / m, a = Math.atan2(p.at(t)[2], p.at(t)[0]); const f = T(...p.at(t)); b.at(f, () => { for (const s of [0.5, -0.5]) leaf(b, { phi: a + s, L: 0.046, W: 0.014, tilt: 1.1 + r.s(0.2), bend: 0.4, g: G.mint, nu: 5 }); }); if (j % 2) tendril(b, M(f, RY(-a)), 0.045, G.mint[1]); }
        if (st > 2) for (let j = 0; j < 3; j++) { const t = [0.5, 0.74, 0.96][j], q = p.at(t), a = Math.atan2(q[2], q[0]) * 0.35 + (v - 1) * 0.5, fp = path({ x: q[0], y: q[1], z: q[2], L: 0.075, az: PI / 2 - a * 0.6 + r.s(0.4), th0: 0.6, arch: 0.35, n: 5 }); stem(b, fp, 0.002, 0.0016, G.mint, 3); const V = [['#eeb3cc', '#f8dbe6'], ['#cdbbe6', '#e9dff5'], ['#f6d8cf', '#fdf0ea']][(v + j) % 3]; for (let k = 0; k < 3; k++) { const q2 = fp.at(0.62 + k * 0.19); b.at(H.face([q2[0] + (k - 1) * 0.014, q2[1] + 0.004, q2[2] + 0.006], [(k - 1) * 0.5 + r.s(0.2), 0.1, 1]), () => { if (st === 4) H.sweetpea(b, { R: 0.034, c: V[0], c2: V[1] }); else b.set({ trans: 0.3 }, () => b.ring(2, { L: 0.021, W: 0.0085, prof: P.egg, tilt: 0.55, bend: -0.95, wrap: 1, phi: PI / 2, c0: G.mint[1], cm: mix(G.mint[1], V[0], 0.6), c1: V[0], nu: 4, nv: 4 })); }); } } }
    },
  },
  {
    id: 'lily', zh: '百合', en: 'Lily', la: 'Lilium speciosum', lang: '純潔、百年好合', hours: 6, price: 20, tone: '#f6dce0',
    desc: '花瓣優雅地往後翻，露出長長的花蕊與淡淡的雀斑，像寫著祝福的信箋。',
    seed: { type: 'flat', c: '#c4a582', c2: '#e8d6b8', n: 7, s: 0.8 }, sprout: { type: 'spear', g: G.lime, n: 3, s: 1.05 },
    build(b, st, r) {
      for (let i = 0; i < 3; i++) { const a = [2.4, 0.5, 4.5][i], x = Math.cos(a) * 0.06, z = Math.sin(a) * 0.045, p = path({ x, z, L: [0.5, 0.43, 0.56][i] * HK[st], az: a, th0: 0.05, arch: 0.16, n: 9 }); stem(b, p, 0.0066, 0.0045, [G.deep[0], G.lime[1]], 6); leaves(b, p, { n: Math.round(16 * HK[st]), L: 0.1, W: 0.0125, prof: P.lance, pat: PAT.para, t0: 0.07, t1: 0.9, g: G.sage, tilt: 0.95, bend: 0.45, taper: 0.6, nu: 5, nv: 2 }, r);
        if (st > 2) { const m = 3; for (let j = 0; j < m; j++) { const t = [1, 0.93, 0.86][j], q = p.at(t), aa = PI / 2 + [0, 1.15, -1.2][j] + r.s(0.2), fp = path({ x: q[0], y: q[1], z: q[2], L: 0.05 + j * 0.012, az: aa, th0: j ? 0.7 : 0.25, arch: 0.55, n: 5 }); stem(b, fp, 0.0032, 0.0028, G.lime, 4); const e = fp.at(1), d = [Math.cos(aa) * 0.85, j ? 0.12 : 0.38, Math.sin(aa) * 0.7 + 0.25]; if (st === 4 && j < 2) b.at(H.face(e, d), () => H.lily(b, { R: [0.074, 0.068, 0.07][i], c0: '#dfe3b7', cm: '#f5d3da', c1: '#fdf1ee', stripe: '#e8a7b6' }, r)); else b.at(H.face(e, [d[0] * 0.8, st === 3 ? 0.55 : 0.8, d[2] * 0.8]), () => spearBud(b, { R: 0.0115, H: st === 3 ? 0.062 : 0.052, c: '#f3d5da', g: G.lime })); } } }
    },
  },
  {
    id: 'hydrangea', zh: '繡球花', en: 'Hydrangea', la: 'Hydrangea macrophylla', lang: '希望、團聚', hours: 6, price: 22, tone: '#c8d3ec',
    desc: '土壤的心情會寫在花色上：有點酸就偏藍，暖一點就透粉。一球裡常常藏著好幾種顏色。',
    seed: { type: 'grain', c: '#b09a7a', c2: '#d5c3a2', n: 10, s: 0.5 }, sprout: { type: 'dicot', g: G.sage, saw: 0.16, s: 1.1 },
    build(b, st, r) {
      const n = 4; for (let i = 0; i < n; i++) { const a = [2.6, 0.7, 4.6, 5.5][i], p = path({ x: Math.cos(a) * 0.03, z: Math.sin(a) * 0.03, L: [0.29, 0.26, 0.35, 0.2][i] * HK[st], az: a, th0: 0.24, arch: 0.15, n: 6 }); stem(b, p, 0.0075, 0.006, ['#9c8b74', G.sage[1]], 6); const m = st === 2 ? 3 : 3; for (let j = 0; j < m; j++) b.at(p.fr(lerp(0.3, 0.86, j / (m - 1))), () => { for (const s of [0, PI]) leaf(b, { phi: j * PI / 2 + s + a, L: 0.125 * lerp(1, 0.85, j / m), W: 0.043, tilt: 1.02 + r.s(0.12), bend: 0.45, g: [vary(G.deep[0], r), vary(G.sage[1], r)], saw: 0.1, nu: 11, nv: 6 }); });
        if (st > 2 && i < 3) { const R = [0.088, 0.082, 0.094][i], q = p.at(1); b.at(T(q[0], q[1] + R * 0.62, q[2] + 0.01), () => { if (st === 3) greenBall(b, R * 0.62, 60, '#c9d6b2', '#dfe4cf', r); else { b.set({ pat: 0 }, () => b.ball(0, 0, 0, R * 0.72, '#b6c0cf', { nu: 6, nv: 9 })); const pal = [['#a9bbe4', '#c9d5f1', '#c7bce8'], ['#cdb9e4', '#e3cdea', '#efc9dc'], ['#aecbe4', '#cbdff0', '#bcc4ec']][i]; onSphere(62, (d, k) => { if (d[1] < -0.72) return; const c = vary(pal[k % 3], r, 0.05); b.at(H.face([d[0] * R * 0.86, d[1] * R * 0.8, d[2] * R * 0.86], d), () => floret(b, { R: R * 0.235, W: R * 0.13, n: 4, c, c0: lighten(C(c), 0.35), phi: r() * 1.5, tilt: 1.32 + r.s(0.1), bend: 0.14, nu: 2, nv: 2, pat: 0, eye: '#f4efd6' })); }); } }); } }
    },
  },
];
