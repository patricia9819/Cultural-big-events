// 第五輯：再次相遇（用雜交花再配一次，20 種）
import * as K from './kit.js';
import * as H from './heads.js';
import * as X from './heads2.js';
import { toward, nod, vine, azOf, spike } from './parts.js';
const { P, PAT, G, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, M, T, RX, RY, RZ, S, path, wrapPath, stem, leaf, leaves, basal, blade, compound, palmate, tendril, stamens, sepals, bud, spearBud, floret, onSphere, clump, bead, thread, bell, HK } = K;

const clamp01 = (x) => Math.max(0, Math.min(1, x));

export const VOL5 = [
  {
    id: 'carnation', zh: '康乃馨', en: 'Carnation', la: 'Dianthus caryophyllus', lang: '溫柔的感謝、母親的愛', hours: 8, par: ['ranunculus', 'gypsophila'], tone: '#f4ccd2',
    desc: '花瓣邊緣像用花邊剪刀細細剪過。說不出口的謝謝，交給它就好，它練習這句話很多年了。',
    seed: { type: 'flat', c: '#5f5552', c2: '#8a7a72', n: 6, s: 0.62 }, sprout: { type: 'spear', g: G.grey, n: 4, s: 0.62 },
    build(b, st, r) {
      basal(b, st === 2 ? 14 : 18, { L: 0.12, W: 0.0055, prof: P.lance, tilt: 0.62, bend: 0.95, bendP: 2, fold: 0.5, g: G.grey, nu: 7, nv: 2, pat: PAT.para, rad: 0.03 }, r);
      clump(b, st, r, { n: 5, h: 0.4, rad: 0.05, lean: 0.52, wob: 0.35, c: [G.grey[0], G.grey[1]], r0: 0.0038, r1: 0.003 }, (p, i) => {
        for (let j = 0; j < 4; j++) { const t = 0.2 + j * 0.2; b.at(p.fr(t, j * PI / 2 + i), () => { b.set({ pat: 0 }, () => b.ball(0, 0, 0, 0.0052, G.grey[0], { nu: 3, nv: 6, sy: 0.8 })); for (const s of [0, PI]) leaf(b, { phi: s, L: 0.085 * (1 - j * 0.15), W: 0.0048, prof: P.lance, tilt: 0.4, bend: 1.5, bendP: 1.8, fold: 0.5, g: G.grey, nu: 7, nv: 2, pat: PAT.para }); }); }
        const V = [{ c: ['#e08f9d', '#eeb3ba', '#f7d6d6'] }, { c: ['#fbf0e2', '#fdf6ec', '#fdf3ee'], margin: '#dd8d9f' }, { c: ['#ecab8d', '#f5cbb0', '#fbe4d2'] }, { c: ['#c98bab', '#dcaec6', '#efd2e0'] }, { c: ['#e08f9d', '#eeb3ba', '#f7d6d6'] }][i];
        if (st === 4 && i < 4) b.at(toward(p, r, { u: 0.85, f: 0.62 }), () => X.carnation(b, { R: [0.066, 0.06, 0.062, 0.055][i], ...V }, r)); else if (st > 2) b.at(p.fr(1), () => b.at(T(0, 0.024, 0), () => X.carnationBud(b, 0.034, V.margin || V.c[1], G.grey)));
        if (st > 2) b.at(p.fr(0.72), () => b.at(M(RY(i * 2.1), RZ(-0.7)), () => { const q = path({ L: 0.055, arch: -0.45, n: 4 }); stem(b, q, 0.0022, 0.0018, G.grey, 4); b.at(q.fr(1), () => b.at(T(0, 0.017, 0), () => X.carnationBud(b, 0.024, V.margin || V.c[1], G.grey))); }));
      });
    },
  },
  {
    id: 'snapdragon', zh: '金魚草', en: 'Snapdragon', la: 'Antirrhinum majus', lang: '活潑熱鬧、有話直說', hours: 7, par: ['foxglove', 'sweetpea'], tone: '#f6d3c4',
    desc: '一整串小金魚嘴巴，輕輕捏兩頰就會張開。聽說它們最愛聊天，風一來就整排講個不停。',
    seed: { type: 'grain', c: '#6f625c', c2: '#9b8b80', n: 16, s: 0.36 }, sprout: { type: 'dicot', g: G.sage, prof: P.lance },
    build(b, st, r) {
      for (let i = 0; i < (st === 2 ? 4 : 5); i++) {
        const p = path({ x: [0.0, -0.085, 0.088, -0.035, 0.05][i], z: [-0.045, 0.0, -0.005, 0.06, 0.065][i], L: [0.58, 0.47, 0.5, 0.4, 0.34][i] * HK[st], az: [1.5, 2.9, 0.2, 2.2, 0.9][i], th0: 0.05, arch: 0.13, wob: 0.2, n: 9 }); stem(b, p, 0.0058, 0.0024, [G.sage[0], G.lime[1]], 6);
        leaves(b, p, { n: st === 2 ? 14 : 12, L: 0.088, W: 0.0125, prof: P.lance, t0: 0.05, t1: st === 2 ? 0.94 : 0.46, g: G.sage, tilt: 0.92, bend: 0.5, taper: 0.62, nu: 6 }, r);
        if (st < 3) continue; const V = [['#eda9b4', '#f9d9da'], ['#f2bf97', '#fbe6cd'], ['#c9acd8', '#ead9f0'], ['#f6ddb0', '#fdf5e0'], ['#e39aa0', '#f6d1cd']][i];
        spike(b, p, { n: 19, t0: 0.48, t1: 0.985, one: 0.42 }, (q, a, k) => { const open = st === 4 && k < 0.66, s = lerp(1.12, 0.46, Math.pow(k, 1.1)), up = lerp(0.12, 0.9, k), d = [Math.cos(a), up, Math.sin(a) + 0.12]; b.set({ trans: 0.2 }, () => b.at(H.face(q, d), () => b.petal({ phi: PI, L: 0.02 * s, W: 0.005 * s, prof: P.point, tilt: 1.1, bend: 0.4, c0: G.sage[0], c1: G.lime[1], nu: 3, nv: 2, pat: 0 })));
          const e = [q[0] + Math.cos(a) * 0.007 * s, q[1] + 0.003, q[2] + Math.sin(a) * 0.007 * s]; b.at(H.face(e, d), () => { if (open) X.snap(b, { R: 0.0335 * s, c: V[0], c2: V[1] }); else b.set({ pat: 0, trans: 0.3 }, () => { b.ball(0, 0.008 * s, 0, 0.0066 * s, mix(G.lime[1], V[0], st === 3 ? 0.6 * (1 - k) : 0.85 * (1 - k * 0.8)), { nu: 4, nv: 6, sy: 1.7 }); b.ring(4, { L: 0.009 * s, W: 0.0035 * s, prof: P.egg, tilt: 0.6, bend: -0.3, r0: 0.002, c0: G.sage[0], c1: G.lime[1], nu: 2, nv: 1 }); }); });
        });
      }
    },
  },
  {
    id: 'lupin', zh: '魯冰花', en: 'Lupin', la: 'Lupinus polyphyllus', lang: '母愛、幸福的牽掛', hours: 8, par: ['delphinium', 'sweetpea'], tone: '#d9cbec',
    desc: '一層一層往天空蓋的小高塔，每片掌狀葉的正中央，都替早晨留著一顆露珠。',
    seed: { type: 'stripe', c: '#c9b79c', c2: '#7f6d62', n: 5, s: 0.7 }, sprout: { type: 'dicot', g: G.mint, prof: P.lance, s: 1.05 },
    build(b, st, r) {
      const nl = st === 2 ? 11 : 14; for (let i = 0; i < nl; i++) { const a = i * GOLDEN + 0.6, k = (i + 0.5) / nl; b.at(T(Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02), () => palmate(b, RY(0), { pl: lerp(0.11, 0.19, 1 - k) * (st === 2 ? 0.85 : 1), L: 0.066, W: 0.0098, prof: P.lance, n: 9, saw: 0, nu: 5, phi: a, tilt: lerp(0.95, 0.34, k), face: 0.62, bend: 0.14, g: [vary(G.mint[0], r), vary(G.mint[1], r)] }, r)); }
      if (st > 2) [[0.0, -0.03, 0.55, 1.5], [-0.095, 0.03, 0.44, 2.7], [0.09, 0.035, 0.47, 0.5], [0.0, 0.085, 0.33, 1.5]].forEach(([x, z, L, az], i) => {
        const p = path({ x: x * 0.4, z: z * 0.4, L: L * HK[st], az, th0: 0.16, arch: i ? -0.05 : 0.02, n: 9 }); stem(b, p, 0.0062, 0.003, [G.mint[0], '#c9b6b4'], 6); const V = [['#b9a0dc', '#f0e6f7'], ['#e79fae', '#fbe3e2'], ['#8fa8dc', '#e6ecf8'], ['#f0bd8f', '#fbeccf']][i], rows = 17;
        for (let j = 0; j < rows; j++) { const k = j / (rows - 1), t = lerp(0.36, 0.995, k), q = p.at(t), open = st === 4 && k < 0.78, w = 0.03 * Math.pow(1 - k, 0.72) + 0.0035, s = (open ? 0.0235 : 0.012) * lerp(1.06, 0.5, k) * (st === 3 ? 0.85 : 1), n = k > 0.9 ? 5 : 8, c = mix(V[0], mix(V[0], G.lime[1], 0.55), Math.pow(k, 2.4)), c2 = mix(V[1], V[0], k * 0.7);
          for (let h = 0; h < n; h++) { const a = (h / n) * TAU + j * 0.4, e = [q[0] + Math.cos(a) * w * 0.55, q[1] + r.s(0.002), q[2] + Math.sin(a) * w * 0.55]; if (open) b.at(H.face(e, [Math.cos(a), lerp(0.2, 0.8, k), Math.sin(a)]), () => X.lupinPea(b, s, C(c), C(c2))); else b.at(H.face(e, [Math.cos(a), lerp(0.5, 1.4, k), Math.sin(a)]), () => b.set({ pat: 0, trans: 0.3 }, () => b.ball(0, s * 0.5, 0, s * 0.36, c, { nu: 3, nv: 5, sy: 1.7, c2: lighten(C(c), 0.25) }))); } }
      });
    },
  },
  {
    id: 'hollyhock', zh: '蜀葵', en: 'Hollyhock', la: 'Alcea rosea', lang: '夢想、溫和', hours: 9, par: ['foxglove', 'peony'], tone: '#efc6cb',
    desc: '鄉間小屋的門邊總站著一排。它一路長高、一路開花，好像只是想看看屋頂上面有什麼。',
    seed: { type: 'flat', c: '#9a8672', c2: '#cbb79f', n: 5, s: 0.82 }, sprout: { type: 'dicot', g: G.sage, cot: 'heart', prof: P.round, saw: 0.16 },
    build(b, st, r) {
      const lf = (a, pl, R, tilt, face) => X.petiole(b, RY(0), { phi: a, pl, R, tilt, face, arch: 0.35, pw: 0.0034, g: [vary(G.sage[0], r), vary(G.sage[1], r)], lob: 0.13, n: 5, gap: 0.22, wav: 0.07, wn: 5, cup: 0.12, ph: a, nv: 30, nu: 4, vein: 0.6 }, r);
      for (let i = 0; i < (st === 2 ? 8 : 10); i++) { const a = i * GOLDEN + 0.3, k = i / 10; b.at(T(Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02), () => lf(a, lerp(0.13, 0.08, k), lerp(0.056, 0.04, k), lerp(0.98, 0.4, k), 0.45)); }
      if (st > 2) [[0.0, -0.035, 0.66, 1.55], [-0.09, 0.02, 0.5, 2.8], [0.092, 0.03, 0.54, 0.35]].forEach(([x, z, L, az], i) => {
        const p = path({ x, z, L: L * HK[st], az, th0: 0.03, arch: 0.08, n: 10 }), V = [{ c: ['#b9546f', '#dd93a4', '#f0c2c8'], stripe: '#c5748a' }, { c: ['#d8b06a', '#f5dcaa', '#fcf1d8'], dbl: true }, { c: ['#7f5a86', '#b795c0', '#dcc6e2'], stripe: '#8f6b98' }][i]; stem(b, p, 0.0085, 0.0034, [G.sage[0], G.lime[1]], 7);
        for (let j = 0; j < 6; j++) { const t = 0.12 + j * 0.05; b.at(T(...p.at(t)), () => lf(j * GOLDEN + i, 0.055, 0.032 - j * 0.002, 0.95, 0.5)); }
        const n = 11; for (let j = 0; j < n; j++) { const k = j / (n - 1), t = lerp(0.36, 0.99, Math.pow(k, 0.92)), q = p.at(t), a = PI / 2 + [0, 1.0, -1.0, 0.35, -0.75, 0.8, -0.2, 1.1, -1.0, 0.3, 0][j] * 0.95, open = st === 4 && k < 0.62, R = lerp(0.054, 0.034, k / 0.62) * (V.dbl ? 0.92 : 1), out = open ? 0.013 : 0.007, e = [q[0] + Math.cos(a) * out, q[1], q[2] + Math.sin(a) * out];
          b.at(T(q[0], q[1] - 0.008, q[2]), () => b.at(RY(-a), () => X.petiole(b, RY(0), { phi: r.s(0.7), pl: 0.02, R: 0.017 * (1.1 - k * 0.6), tilt: 1.2, face: 0.4, pw: 0.0016, g: G.sage, lob: 0.12, n: 3, nv: 18, nu: 3 }, r)));
          if (open) b.at(H.face(e, [Math.cos(a) * 0.75, 0.2, Math.sin(a) + 0.35]), () => X.mallow(b, { R, ...V }, r)); else { const s = lerp(1.15, 0.5, k) * (st === 3 ? 0.95 : 1); b.at(H.face(e, [Math.cos(a), lerp(0.4, 1.5, k), Math.sin(a)]), () => { b.set({ trans: 0.3, pat: 0 }, () => { b.ball(0, 0.0095 * s, 0, 0.0098 * s, k < 0.55 ? V.c[1] : G.lime[1], { nu: 5, nv: 8, sy: 1.1 }); b.ring(5, { L: 0.019 * s, W: 0.0075 * s, prof: P.egg, tilt: 1.0, bend: -1.15, bendP: 0.8, wrap: 0.8, r0: 0.002, c0: G.sage[0], c1: G.lime[1], nu: 5, nv: 2 }); }); }); } }
      });
    },
  },
  {
    id: 'chrysanthemum', zh: '菊花', en: 'Chrysanthemum', la: 'Chrysanthemum × morifolium', lang: '高雅、長長久久', hours: 8, par: ['dahlia', 'daisy'], tone: '#f5e3b8',
    desc: '外圈的花瓣捲成細細的管子，像煙火停在半空中。古人說看著它喝茶，日子會變得很長。',
    seed: { type: 'grain', c: '#a08f78', c2: '#cfc0a4', n: 13, s: 0.44 }, sprout: { type: 'rosette', n: 6, g: G.sage, prof: P.spoon, saw: 0.24 },
    build(b, st, r) {
      clump(b, st, r, { n: 5, h: 0.4, rad: 0.06, lean: 0.5, wob: 0.4, c: ['#9c8c76', G.sage[1]], r0: 0.0056, r1: 0.004 }, (p, i) => {
        const m = st === 2 ? 7 : 8; for (let j = 0; j < m; j++) b.at(p.fr(lerp(0.1, 0.88, j / (m - 1))), () => leaf(b, { phi: j * GOLDEN + i, L: 0.078 * lerp(1.05, 0.72, j / m), W: 0.027, prof: P.spoon, teeth: 0.14, teethN: 3, saw: 0.34, tilt: 1.0 + r.s(0.15), bend: 0.5, nu: 11, nv: 6, g: [vary(G.sage[0], r), vary(G.sage[1], r)] }));
        const V = [{ c: ['#dfe0a2', '#f6e2a0', '#fbf0c9'] }, { c: ['#e9a5b5', '#efbcc8', '#f8dde2'] }, { c: ['#c3d3a0', '#dbe5bd', '#eef2da'], pom: true }, { c: ['#c79cc4', '#d9b7d8', '#eddcee'] }, { c: ['#e9a5b5', '#efbcc8', '#f8dde2'] }][i];
        if (st === 4 && i < 4) b.at(toward(p, r, { u: 0.8, f: 0.66 }), () => X.mum(b, { R: [0.07, 0.064, 0.06, 0.06][i], ...V }, r)); else if (st > 2) b.at(p.fr(1), () => b.at(T(0, 0.006, 0), () => { b.set({ trans: 0.3 }, () => { for (let j = 0; j < 3; j++) b.ring(9 - j * 2, { phi: j * 0.3, L: 0.028 - j * 0.003, W: 0.0045, prof: P.strap, cup: 0.8, tilt: 1.1 - j * 0.32, bend: -1.6, bendP: 0.9, r0: 0.003, c0: V.c[0], c1: V.c[1], nu: 5, nv: 2, pat: 0 }); }); b.set({ trans: 0.2 }, () => b.ring(9, { L: 0.02, W: 0.0062, prof: P.egg, tilt: 1.15, bend: -1.2, bendP: 0.8, wrap: 0.6, r0: 0.003, y0: -0.003, c0: G.sage[0], c1: G.lime[1], nu: 4, nv: 2, pat: 0 })); }));
      });
    },
  },
  {
    id: 'cyclamen', zh: '仙客來', en: 'Cyclamen', la: 'Cyclamen persicum', lang: '內向、含蓄的歡迎', hours: 8, par: ['columbine', 'lilyvalley'], tone: '#f3c9d8',
    desc: '花瓣全往後翻，像兔子豎起耳朵聽誰來了。葉子上的銀色花紋，每一片都不一樣。',
    seed: { type: 'grain', c: '#a58a72', c2: '#d3bda2', n: 8, s: 0.6 }, sprout: { type: 'rosette', n: 4, g: G.deep, prof: P.round },
    build(b, st, r) {
      const n = st === 2 ? 9 : 15; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.4, k = i / n, R = lerp(0.052, 0.037, k); b.at(T(Math.cos(a) * 0.016, 0, Math.sin(a) * 0.016), () => X.petiole(b, RY(0), { phi: a, pl: lerp(0.115, 0.062, k), tilt: lerp(1.02, 0.45, k) + r.s(0.08), arch: 0.35, R, face: 0.25, pw: 0.0028, g: [G.red[0], G.red[0]], draw: () => X.roundLeaf(b, { R, gap: 0.2, heart: 0.12, cup: 0.12, wav: 0.045, wn: 9, ph: a, lob: 0.018, n: 13, g: [vary(G.deep[0], r), vary(G.sage[0], r)], ring: '#c6d6c6', ringAt: 0.64, ringK: 0.75, vein: 0.35, rim: '#cfdcc6', nu: 7, nv: 36 }) }, r)); }
      if (st > 2) for (let i = 0; i < (st === 4 ? 11 : 9); i++) { const a = i * GOLDEN + 1.3, k = Math.sqrt((i + 0.3) / 11), az = Math.atan2(Math.sin(a) + 0.35, Math.cos(a)), p = path({ x: Math.cos(a) * 0.012, z: Math.sin(a) * 0.012, L: lerp(0.32, 0.2, k) * (st === 3 ? 0.78 : 1) + r.s(0.012), az: a, th0: 0.06 + 0.44 * k, arch: 0.12 * k, wob: 0.2, ph: i, n: 7 }); stem(b, p, 0.0034, 0.0026, ['#a8797c', '#c79aa0'], 5);
        const V = [['#c4688b', '#e79fb8', '#f6d3de'], ['#cf6f92', '#f9e6ea', '#fdf4f2'], ['#a56a9c', '#d6a4cc', '#efd6ea']][i % 3], open = st === 4 && i < 9, q = p.at(1); b.at(nod(b, q, az, open ? 0.02 : 0.024, '#c79aa0', { w: 0.0026, rise: 0.7, out: 0.8, drop: 0.35, lean: 0.55, dz: 0.3 }), () => { if (open) X.cyclamen(b, { R: lerp(0.05, 0.042, k), c: V, ruf: i % 3 === 1 ? 0.05 : 0.03 }, r); else X.cyclamenBud(b, 0.042, V[1], V[2]); }); }
    },
  },
  {
    id: 'muscari', zh: '葡萄風信子', en: 'Grape Hyacinth', la: 'Muscari armeniacum', lang: '悲傷裡的一點信心', hours: 7, par: ['bluebell', 'hyacinth'], tone: '#c9d3f0',
    desc: '一串串迷你葡萄，其實是上百個小鈴鐺倒掛著。低頭聞一聞，真的有果汁的味道。',
    seed: { type: 'bulb', c: '#e9dcc6', c2: '#f7efdf', n: 4, s: 0.58 }, sprout: { type: 'spear', g: G.mint, n: 4, s: 0.6 },
    build(b, st, r) {
      blade(b, st === 2 ? 14 : 22, { L: st === 2 ? 0.17 : 0.2, W: 0.0058, tilt: 0.3, bend: 1.1, bendP: 2, g: G.mint, rad: 0.05, nu: 7, nv: 2, cup: 0.6 }, r);
      if (st < 3) return; const m = 9; for (let i = 0; i < m; i++) { const a = i * GOLDEN + 0.8, k = Math.sqrt((i + 0.2) / m), p = path({ x: Math.cos(a) * 0.075 * k, z: Math.sin(a) * 0.07 * k, L: lerp(0.31, 0.21, k) * (st === 3 ? 0.76 : 1) + r.s(0.012), az: a, th0: 0.03 + 0.17 * k, arch: 0.1, wob: 0.2, ph: i, n: 7 }); stem(b, p, 0.0036, 0.0022, [G.mint[1], '#a9b0c8'], 5);
        const V = [['#7583c0', '#a3b0de', '#d0d8f2'], ['#8d98d2', '#b7c2ea', '#dfe5f8'], ['#8d79bd', '#b9a6dc', '#ddd0ee'], ['#cfdcf0', '#e9f0f8', '#fbfcfb']][[0, 1, 0, 2, 0, 3, 1, 0, 2, 1, 0][i]], rows = 10, s0 = st === 3 ? 0.0052 : 0.0068, len = st === 3 ? 0.055 : 0.082;
        for (let j = 0; j < rows; j++) { const t = j / (rows - 1), tt = 1 - (len / 0.24) * (1 - t), q = p.at(tt), w = (st === 3 ? 0.0055 : 0.0092) * Math.pow(Math.sin(PI * (0.16 + 0.74 * t)), 0.7), nn = Math.round(lerp(7, 4, Math.pow(t, 1.6))), s = s0 * lerp(1.02, 0.52, Math.pow(t, 1.5)), c = mix(mix(V[0], V[1], 0.15 + r() * 0.3), V[2], Math.pow(t, 1.8) * 0.8);
          for (let h = 0; h < nn; h++) { const an = (h / nn) * TAU + j * 0.42; b.at(H.face([q[0] + Math.cos(an) * w, q[1], q[2] + Math.sin(an) * w], [Math.cos(an), st === 3 ? 0.1 + t : lerp(-0.75, 0.75, Math.pow(t, 1.4)), Math.sin(an)]), () => { if (st === 4 && t < 0.86) X.muscariBell(b, s, C(c), lighten(C(c), 0.22)); else b.set({ pat: 0, trans: 0.3 }, () => b.ball(0, s * 0.7, 0, s * 0.8, st === 3 ? mix(c, G.lime[1], 0.35 + t * 0.35) : c, { nu: 3, nv: 6, sy: 1.25 })); }); } }
        b.at(p.fr(1), () => b.set({ pat: 0, trans: 0.3 }, () => b.ball(0, 0.002, 0, 0.0035, V[2], { nu: 3, nv: 5, sy: 1.3 }))); }
    },
  },
  {
    id: 'platycodon', zh: '桔梗', en: 'Balloon Flower', la: 'Platycodon grandiflorus', lang: '不變的心、誠實', hours: 8, par: ['campanula', 'lisianthus'], tone: '#cfd0ee',
    desc: '開花前會先鼓成一顆紙氣球，啵的一聲，攤成一顆五角星。忍住，別去捏它。',
    seed: { type: 'flat', c: '#6d5a52', c2: '#94806f', n: 9, s: 0.45 }, sprout: { type: 'dicot', g: G.blue, tint: '#b8a4b8', prof: P.egg, saw: 0.12 },
    build(b, st, r) {
      clump(b, st, r, { n: 6, h: 0.42, rad: 0.05, lean: 0.46, wob: 0.35, c: [G.red[1], G.blue[1]], r0: 0.0046, r1: 0.0034 }, (p, i) => {
        leaves(b, p, { n: st === 2 ? 5 : 6, per: 2, L: 0.066, W: 0.0165, prof: P.egg, t0: 0.12, t1: st === 2 ? 0.95 : 0.76, taper: 0.62, g: G.blue, saw: 0.1, tilt: 0.95, bend: 0.4, nu: 9, dec: PI / 2 }, r);
        if (st < 3) return; const V = [['#e8e4f6', '#a0a4d8', '#c2c5ec'], ['#fdf3f6', '#eab9cb', '#f8dbe4'], ['#eef0fa', '#e4e8f6', '#fbfbfd'], ['#e2ddf4', '#a58fd0', '#cbb9e6'], ['#e8e4f6', '#a0a4d8', '#c2c5ec'], ['#fdf3f6', '#eab9cb', '#f8dbe4']][i];
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.62, f: 0.85 }), () => X.platycodon(b, { R: [0.055, 0.05, 0.052, 0.048, 0.044][i], c: V, dbl: i === 1 }, r)); else b.at(p.fr(1), () => X.balloonBud(b, 0.021, V[1], st === 3 ? (i % 2 ? 0.55 : 1) : 1));
        b.at(p.fr(0.78), () => b.at(M(RY(i * 1.7), RZ(-0.75)), () => { const q = path({ L: 0.052, arch: -0.5, n: 4 }); stem(b, q, 0.0022, 0.0018, G.blue, 4); b.at(q.fr(1), () => X.balloonBud(b, st === 4 ? 0.0185 : 0.0125, V[1], st === 4 ? 1 : 0.3)); }));
      });
    },
  },
  {
    id: 'freesia', zh: '小蒼蘭', en: 'Freesia', la: 'Freesia refracta', lang: '純真、幸福正在路上', hours: 8, par: ['iris', 'sweetpea'], tone: '#f8e6b4',
    desc: '花莖彎成一道小拱橋，花朵排著隊往前走。香氣甜甜的，像剛拆開的新信紙。',
    seed: { type: 'bulb', c: '#b99a78', c2: '#dcc6a6', n: 5, s: 0.5 }, sprout: { type: 'spear', g: G.lime, n: 4, s: 0.7 },
    build(b, st, r) {
      for (let i = 0; i < (st === 2 ? 3 : 4); i++) { const x = [-0.05, 0.045, 0.0, 0.01][i], z = [0.0, 0.01, -0.045, 0.055][i]; b.at(T(x, 0, z), () => { for (let j = 0; j < 5; j++) leaf(b, { phi: (j % 2 ? PI : 0) + r.s(0.12) + i * 0.6, L: lerp(0.24, 0.12, j / 5) * (st === 2 ? 0.86 : 1), W: 0.0085, prof: P.sword, tilt: 0.16 + j * 0.09, bend: 0.2, fold: 0.45, r0: 0.003, g: [vary(G.lime[0], r), vary(G.lime[1], r)], pat: PAT.para, nu: 7, nv: 2 }); }); }
      if (st < 3) return; [[-0.05, 0.0, 0.36, 2.7, ['#f0cf7e', '#fbeab4']], [0.045, 0.01, 0.38, 0.35, ['#c9a0d8', '#ecd9f2']], [0.0, -0.045, 0.43, 1.2, ['#f3efe2', '#fefcf6'], '#f3d98c'], [0.01, 0.055, 0.29, 1.8, ['#e79a9f', '#f8d3cf']], [-0.02, -0.02, 0.39, 2.2, ['#c9a0d8', '#ecd9f2']], [0.03, -0.03, 0.34, 0.8, ['#f0cf7e', '#fbeab4']]].forEach(([x, z, L, az, V, lip], i) => {
        const p = path({ x, z, L: L * (st === 3 ? 0.84 : 1), az, th0: 0.05, arch: 0.26, wob: 0.15, ph: i, n: 8 }); stem(b, p, 0.0034, 0.0024, [G.lime[0], G.lime[1]], 5); leaves(b, p, { n: 2, L: 0.09, W: 0.006, prof: P.sword, t0: 0.18, t1: 0.42, g: G.lime, tilt: 0.3, pat: PAT.para, nv: 2 }, r);
        // 花序：從莖頂往前平伸的小拱橋
        const q0 = p.at(1), d = [Math.cos(az), Math.sin(az)], pts = [], m = 9; for (let j = 0; j <= m; j++) { const t = j / m, s = 0.105 * t; pts.push([q0[0] + d[0] * s, q0[1] + 0.03 * Math.sin(t * 2.3), q0[2] + d[1] * s]); } const h = wrapPath(pts); stem(b, h, 0.0024, 0.0012, [G.lime[1], G.lime[1]], 4);
        for (let j = 0; j < 7; j++) { const t = 0.02 + j * 0.155, q = h.at(t), sd = j % 2 ? 1 : -1, open = st === 4 && j < 4, nx = -d[1] * sd, nz = d[0] * sd, up = open ? 0.85 : 1.2, D = [nx * 0.42 + d[0] * 0.25, up, nz * 0.42 + d[1] * 0.25 + 0.18]; b.at(H.face(q, D), () => { if (open) X.freesia(b, { R: [0.036, 0.034, 0.031, 0.027][j], open: [1, 1, 0.9, 0.6][j], c: V, lip }, r); else { const s = (st === 4 ? 0.0065 : 0.0072) * lerp(1.1, 0.5, j / 7); spearBud(b, { R: s * 0.75, H: s * 4.6, c: V[0], g: G.lime }); } b.set({ trans: 0.2 }, () => { for (const a of [0, PI]) b.petal({ phi: a, L: 0.01, W: 0.0035, prof: P.egg, tilt: 0.5, bend: -0.4, wrap: 0.7, r0: 0.0015, c0: G.lime[0], c1: G.lime[1], nu: 2, nv: 2, pat: 0 }); }); }); }
      });
    },
  },
  {
    id: 'amaryllis', zh: '孤挺花', en: 'Amaryllis', la: 'Hippeastrum × hortorum', lang: '渴望被愛、抬頭挺胸', hours: 9, par: ['lily', 'peony'], tone: '#f3bfc0',
    desc: '一根直挺挺的花莖，頂著四個方向的大喇叭。它不需要伴奏，自己就是一場演奏會。',
    seed: { type: 'bulb', c: '#b08465', c2: '#e7cda9', n: 1, s: 1.35 }, sprout: { type: 'spear', g: G.sage, tint: '#d9a29c', n: 2, s: 0.95 },
    build(b, st, r) {
      X.paperBulb(b, -0.045, 0.0, 1); X.paperBulb(b, 0.055, 0.02, 0.86);
      const fan = (x, z, y, n, L, a0) => { for (let i = 0; i < n; i++) b.at(T(x, y, z), () => leaf(b, { phi: a0 + (i % 2 ? PI : 0) + r.s(0.15), L: L * lerp(1, 0.62, i / n), W: 0.0135, prof: P.strap, tilt: 0.32 + i * 0.1, bend: 1.25, bendP: 1.8, cup: 0.3, fold: 0.15, r0: 0.005, g: [vary(G.sage[0], r), vary(G.sage[1], r)], pat: PAT.para, nu: 9, nv: 4 })); }; fan(-0.045, 0, 0.055, st === 2 ? 4 : 6, 0.27, 0.35); fan(0.055, 0.02, 0.048, st === 2 ? 4 : 5, 0.23, -0.3);
      const V = [{ c0: '#e6efc6', cm: '#db8489', c1: '#eca9a6', stripe: '#fbeee4' }, { c0: '#dfe8bd', cm: '#fbf1ea', c1: '#fdf6f0', stripe: '#e79aa2' }], sc = (x, z, y, L, az, v, big) => { const p = path({ x, z, y, L: L * (st === 2 ? 0.4 : st === 3 ? 0.84 : 1), az, th0: 0.02, arch: 0.05, n: 7 }); stem(b, p, 0.0088, 0.0072, [G.sage[0], G.lime[1]], 9); const q = p.at(1);
        if (st === 2) { b.at(p.fr(1), () => b.set({ trans: 0.3 }, () => { for (const a of [0, PI]) b.petal({ phi: a, L: 0.06, W: 0.013, prof: P.egg, tilt: 0.2, bend: -0.42, wrap: 1, r0: 0.004, c0: G.sage[0], c1: mix(G.lime[1], v.cm, 0.35), nu: 5, nv: 4, pat: PAT.para }); })); return; }
        b.set({ trans: 0.35 }, () => { for (const s of [1, -1]) b.at(T(...q), () => b.petal({ phi: s * 1.57 + 0.4, L: 0.06, W: 0.0105, prof: P.point, tilt: 1.9, bend: 0.5, c0: '#cfc0a4', c1: '#e9dcc6', nu: 5, nv: 2, pat: PAT.para })); });
        const F = st === 4 ? [[0.25, 0.24, 1], [2.55, 0.2, 0.97], [1.42, 0.42, 1], [-1.6, 0.35, 0.9]] : [[0.25, 0.7, 1], [2.55, 0.75, 1], [1.42, 0.95, 1], [-1.6, 0.8, 1]]; F.forEach(([a, up, k], j) => { const d = [Math.cos(a), up, Math.sin(a)], l = 0.042, e = [q[0] + d[0] * l, q[1] + 0.012 + up * l * 0.6, q[2] + d[2] * l]; b.set({ pat: 0, trans: 0.2 }, () => b.tube([[q[0], q[1], q[2]], [q[0] + d[0] * l * 0.5, q[1] + 0.016 + up * l * 0.3, q[2] + d[2] * l * 0.5], e], (t) => lerp(0.0032, 0.0052, t), (t) => mix(G.lime[0], G.lime[1], t), 6)); b.at(H.face(e, d), () => { if (st === 4 && !(j === 3 && !big)) H.lily(b, { R: 0.082 * k * (big ? 1 : 0.9), open: 0.8, ...v, pat: PAT.crepe, anther: '#efd28c', trans: 0.55 }, r); else spearBud(b, { R: 0.0145, H: 0.066, c: v.cm, g: G.lime }); }); }); };
      sc(-0.045, 0, 0.05, 0.4, 1.9, V[0], true); if (st > 2) sc(0.055, 0.02, 0.04, 0.26, 0.6, V[1], false);
    },
  },
  {
    id: 'gloriosa', zh: '嘉蘭', en: 'Flame Lily', la: 'Gloriosa superba', lang: '熱情、照亮榮光', hours: 9, par: ['lily', 'clematis'], tone: '#f5c9ae',
    desc: '花瓣倒豎起來，像一小簇沒有溫度的火。葉尖長著小鉤子，牽著架子一路往上爬。',
    seed: { type: 'tuber', c: '#b39b82', c2: '#dcc9ae', s: 0.95 }, sprout: { type: 'spear', g: G.lime, n: 1, s: 1.0 },
    build(b, st, r) {
      // 扇形小花架
      const Hh = 0.52; b.set({ pat: 0, trans: 0 }, () => { const c = '#c8b8a6', c2 = '#e8dccb'; for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.17, L = Hh * (1 - Math.abs(i - 2) * 0.07); b.tube([[Math.sin(a) * 0.03, 0, -0.03], [Math.sin(a) * L * 0.6, L * 0.55, -0.03], [Math.sin(a) * L * 1.05, L, -0.03]], (t) => lerp(0.0036, 0.0026, t), (t) => mix(c, c2, t), 6); b.ball(Math.sin(a) * L * 1.05, L + 0.004, -0.03, 0.006, c2, { nu: 4, nv: 7 }); } for (const [y, k] of [[0.17, 0.62], [0.3, 0.72], [0.42, 0.82]]) { const p = []; for (let i = 0; i <= 14; i++) { const u = (i / 14) * 2 - 1, a = u * 0.34; p.push([Math.sin(a) * y * 1.18, Math.cos(a) * y * 1.02 - 0.004, -0.026]); } b.tube(p, 0.0024, c2, 5); } });
      const top = [0, 0, 0.5, 0.86, 1][st], ps = []; for (let v = 0; v < 3; v++) { const pts = [], s = [-1, 1, 0.15][v], n = 20; for (let i = 0; i <= n; i++) { const t = (i / n) * top, y = 0.49 * t * [0.92, 0.84, 1][v]; pts.push([s * (0.03 + 0.1 * Math.pow(t, 1.1)) + 0.016 * Math.sin(t * 13 + v * 2), y, -0.018 + 0.016 * Math.cos(t * 13 + v * 2)]); } const p = wrapPath(pts); stem(b, p, 0.0036, 0.002, G.lime, 5); ps.push(p); const m = Math.round(4 + top * 8);
        for (let j = 0; j < m; j++) { const t = (j + 0.7) / (m + 0.4), q = p.at(t), a = j * 2.5 + v * 2, L = 0.076 * lerp(1.05, 0.7, t); b.at(M(T(...q), RY(-a)), () => { leaf(b, { L, W: 0.0105, prof: P.egg, tilt: 1.02, bend: 0.35, tip: 0.5, g: [vary(G.lime[0], r), vary(G.lime[1], r)], pat: PAT.para, nu: 7 }); if (j % 2 === 0) b.at(M(T(L * 0.92, L * 0.24, 0), RZ(-0.6)), () => tendril(b, T(0, 0, 0), 0.03, G.lime[1], 1.7)); }); } }
      if (st < 3) return; [[-0.1, 0.36, 0.03, 0.056, 0], [0.105, 0.4, 0.02, 0.054, 1], [0.0, 0.475, 0.012, 0.052, 2], [-0.02, 0.27, 0.055, 0.05, 1], [0.115, 0.255, 0.035, 0.044, 0], [-0.12, 0.225, 0.03, 0.04, 2], [-0.075, 0.485, -0.005, 0.03, 0]].forEach(([x, y, z, R, v], i) => { const V = [['#f3d692', '#e8a07c', '#d87f7c'], ['#f7e3a8', '#efbb86', '#e59a7a'], ['#f2dc9c', '#df8f8b', '#c8708a']][v], open = st === 4 && i < 6, p = ps[x < -0.03 ? 0 : x > 0.05 ? 1 : 2], q = p.at(clamp01(y / 0.5)); thread(b, [q, [(q[0] + x) / 2, y + 0.03, z * 0.6 + 0.004], [x, y + (open ? 0.006 : 0.018), z]], 0.0018, G.lime[1]);
        if (open) b.at(H.face([x, y, z], [x * 1.6, -0.42, 1]), () => X.gloriosa(b, { R, c: V }, r)); else b.at(H.face([x, y + 0.016, z], [x * 2, -1, 0.35]), () => spearBud(b, { R: 0.0075, H: 0.034, c: st === 3 ? mix(V[1], G.lime[1], 0.4) : V[1], g: G.lime })); });
    },
  },
  {
    id: 'protea', zh: '帝王花', en: 'King Protea', la: 'Protea cynaroides', lang: '勇敢、從容的王者', hours: 10, par: ['dahlia', 'scabiosa'], tone: '#f2c4c4',
    desc: '比臉還大的一朵，慢慢地、一層一層地打開。真正的大人物從來不趕時間。',
    seed: { type: 'puff', c: '#8f7a68', c2: '#e9d5c4', n: 4, s: 1.05 }, sprout: { type: 'rosette', n: 5, g: G.grey, prof: P.egg },
    build(b, st, r) {
      const V = [['#d98f9c', '#ecb9bd', '#f7dcd6'], ['#e2a28f', '#f2c9b4', '#fbe7da'], ['#c98fae', '#e2bbd0', '#f4dfe8']];
      [[0.0, 0.0, 0.33, 1.6, 0], [-0.075, 0.03, 0.22, 2.7, 1], [0.08, 0.035, 0.25, 0.45, 2]].forEach(([x, z, L, az, v], i) => { if (st === 2 && i > 1) L *= 0.9; const p = path({ x: x * 0.5, z: z * 0.5, L: L * [0, 0, 0.7, 0.95, 1][st], az, th0: 0.1 + 0.26 * (i > 0), arch: i ? -0.1 : 0.05, n: 8 }); stem(b, p, 0.0095, 0.0074, ['#9c8578', '#b79a88'], 8);
        const m = st === 2 ? 10 : 13; for (let j = 0; j < m; j++) { const t = lerp(0.12, 0.97, j / (m - 1)); b.at(p.fr(t), () => { b.at(M(RY(-(j * GOLDEN + i)), RZ(-lerp(1.05, 0.72, t))), () => { const q = path({ L: 0.03, arch: 0.15, n: 3 }); stem(b, q, 0.0022, 0.0018, ['#b98a80', '#c9a08e'], 4); b.at(q.fr(1), () => leaf(b, { L: 0.072 * lerp(1.05, 0.85, t), W: 0.0245, prof: P.round, tilt: 0.12, bend: 0.3, cup: 0.35, g: [vary(G.grey[0], r), vary(G.grey[1], r)], ce: '#d99a94', ew: 0.8, nu: 7 })); }); }); }
        if (st === 4 && i < 3) b.at(toward(p, r, { u: 0.85, f: 0.85, o: 0.7, j: 0.1 }), () => X.protea(b, { R: [0.098, 0.074, 0.078][i], c: V[v] }, r)); else if (st > 2) b.at(p.fr(1), () => b.at(T(0, 0.008, 0), () => X.protea(b, { R: i ? 0.052 : 0.066, c: V[v].map((c) => mix(c, G.sage[1], 0.18)), open: 0.3 }, r))); });
    },
  },
  {
    id: 'strelitzia', zh: '天堂鳥', en: 'Bird of Paradise', la: 'Strelitzia reginae', lang: '自由、展翅高飛', hours: 9, par: ['iris', 'calendula'], tone: '#f8d7ae',
    desc: '遠遠看像一隻正要起飛的小鳥，橘色羽冠、藍色舌尖。它只是還沒決定好，要飛去哪裡。',
    seed: { type: 'puff', c: '#5f5350', c2: '#eda274', n: 4, s: 0.95 }, sprout: { type: 'spear', g: G.blue, tint: '#d9b0a0', n: 2, s: 1.0 },
    build(b, st, r) {
      const n = st === 2 ? 5 : 8; for (let i = 0; i < n; i++) { const a = [2.7, 0.4, 2.1, 1.0, 3.5, -0.4, 4.4, 5.3][i], k = [1, 0.96, 0.82, 0.86, 0.7, 0.72, 0.95, 0.9][i], L = 0.27 * k * (st === 2 ? 0.74 : 1); const p = path({ x: Math.cos(a) * 0.014, z: Math.sin(a) * 0.012, L, az: a, th0: 0.1, arch: 0.22 + 0.1 * (i % 3), n: 6 }); stem(b, p, 0.005, 0.0034, [G.blue[0], G.blue[1]], 6);
        b.at(p.fr(1), () => { b.set({ trans: 0.35 }, () => b.petal({ phi: a, L: 0.165 * k * (st === 2 ? 0.8 : 1), W: 0.034 * k, prof: P.egg, tilt: 0.22, bend: 0.62, bendP: 1.6, fold: -0.35, ruf: 0.012, rufN: 3, c0: vary(G.blue[0], r), c1: vary(G.blue[1], r), stripe: '#e3c3b0', stripeK: 260, stripeA: 0.85, ce: '#d5e2d2', nu: 10, nv: 6, pat: PAT.vein })); }); }
      if (st < 3) return; [[0.0, 0.02, 0.44, 1.7, 0.18, 0.165], [-0.045, 0.0, 0.34, 2.9, 2.85, 0.145], [0.05, 0.02, 0.27, 0.6, 0.55, 0.13]].forEach(([x, z, L, az, face, s], i) => { const p = path({ x, z, L: L * (st === 3 ? 0.84 : 1), az, th0: 0.05, arch: 0.12, n: 7 }); stem(b, p, 0.0062, 0.0052, [G.blue[0], G.blue[1]], 7); for (const t of [0.3, 0.62]) b.at(p.fr(t), () => leaf(b, { phi: az + PI * (t > 0.5), L: 0.06, W: 0.012, prof: P.point, tilt: 0.12, bend: 0.12, wrap: 1, r0: 0.0056, g: [G.blue[0], '#d6c3ae'], pat: PAT.para, nu: 4 })); const q = p.at(1);
        b.at(M(T(...q), RY(-face), RZ(0.12)), () => b.at(T(-s * 0.05, -s * 0.01, 0), () => X.strelitzia(b, { s, open: st === 4 ? 1 : 0.2, n: i === 0 ? 3 : 2 }, r))); });
    },
  },
  {
    id: 'lotus', zh: '蓮花', en: 'Sacred Lotus', la: 'Nelumbo nucifera', lang: '清淨、溫柔而堅定', hours: 10, par: ['waterlily', 'peony'], tone: '#f7d3dc',
    desc: '從泥水裡長出來，卻一點也不沾。葉子上的水珠滾來滾去，像在陪它玩一整個夏天。',
    seed: { type: 'grain', c: '#5f5450', c2: '#8f7d74', n: 4, s: 1.05 }, sprout: { type: 'pads' },
    base3d(b, st) { // 青瓷大缽
      b.set({ pat: 0, trans: 0.06, glow: -0.25 }, () => { b.lathe([[0.075, 0], [0.09, 0.004], [0.1, 0.012], [0.142, 0.026], [0.176, 0.05], [0.19, 0.074]], 48, (t) => mix('#a3bfb0', '#cfdfd0', t), { flute: 16, fluteA: 0.028, hard: false }); b.lathe([[0.19, 0.074], [0.197, 0.078], [0.194, 0.084], [0.183, 0.08], [0.172, 0.066]], 48, '#d9e6d8', { flute: 16, fluteA: 0.02, hard: false }); });
      b.set({ pat: 0, trans: 0.1 }, () => { for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU; b.petal({ phi: a, L: 0.074, W: 0.0175, prof: P.egg, tilt: 1.02, bend: -0.68, r0: 0.111, y0: 0.0125, c0: '#b6cec0', c1: '#e3ede0', ce: '#f4f8f0', nu: 5, nv: 4 }); } }); b.set({ pat: 0, glow: -1 }, () => { const p = []; for (let i = 0; i < 64; i++) { const a = (i / 64) * TAU; p.push([Math.cos(a) * 0.1955, 0.0845, Math.sin(a) * 0.1955]); } b.tube([...p, p[0]], 0.0016, '#e0bf86', 5); });
      b.set({ pat: 0, glow: -0.35 }, () => b.disc(0.182, 0.071, '#bcd8d3', 40, { edge: '#a6c9c5' })); b.set({ pat: 0 }, () => { for (const [x, z, R] of [[0.075, 0.1, 0.026], [-0.115, 0.03, 0.02], [0.02, -0.11, 0.022]]) { const p = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; p.push([Math.cos(a) * R, Math.sin(a) * R]); } b.at(M(T(x, 0.0716, z), RX(-PI / 2)), () => b.ribbon(p, 0.0011, 0.001, '#d9ece8', '#eff8f5', true)); } });
    },
    leafAt(b, x, z, y, R, o, r) { const a = r() * TAU; if (y > 0.09) { const p = path({ x: x * 0.55, y: 0.068, z: z * 0.55, L: Math.hypot(x * 0.45, z * 0.45, y - 0.068), az: Math.atan2(z, x), th0: Math.atan2(Math.hypot(x, z) * 0.45, y - 0.068), n: 5 }); stem(b, p, 0.0034, 0.0028, G.mint, 6); const e = p.at(1); x = e[0]; z = e[2]; y = e[1]; }
      b.at(M(T(x, y, z), RY(a), RZ(o.lean ?? 0.12)), () => { X.roundLeaf(b, { R, gap: 0, cup: o.cup ?? 0.22, wav: 0.06, wn: 5, ph: a, n: 21, lob: 0.006, g: [vary('#86a88f', r), vary('#a9c6a4', r)], rim: '#dbe8c8', vein: 0.5, nu: 7, nv: 42 }); b.set({ pat: 0, glow: -0.4, trans: 0.4 }, () => { b.ball(R * 0.1, R * 0.05, R * 0.06, R * 0.085, '#e6f4f4', { nu: 4, nv: 8, sy: 0.72, c2: '#ffffff' }); if (R > 0.05) b.ball(-R * 0.22, R * 0.055, R * 0.2, R * 0.045, '#e6f4f4', { nu: 4, nv: 7, sy: 0.72, c2: '#ffffff' }); }); }); },
    pads(b, n, k, r) { for (let i = 0; i < n; i++) { const a = [2.5, 0.6, 4.5][i]; this.leafAt(b, Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0.0735 + i * 0.0012, 0.066 * k * [1, 0.86, 0.9][i], { lean: 0, cup: 0.02 }, r); } },
    build(b, st, r) {
      const Lf = [[-0.1, 0.075, 0.0745, 0.046], [0.11, 0.06, 0.0757, 0.04], [0.02, 0.125, 0.0769, 0.036], [-0.09, -0.06, 0.0745, 0.044], [-0.135, 0.02, 0.21, 0.062], [0.14, -0.01, 0.185, 0.058], [-0.03, -0.1, 0.27, 0.066], [0.09, -0.1, 0.235, 0.056], [0.055, 0.085, 0.145, 0.05]]; (st === 2 ? Lf.slice(0, 7) : Lf).forEach(([x, z, y, R], i) => this.leafAt(b, x, z, st === 2 && y > 0.09 ? y * 0.68 : y, R * (st === 2 && i > 3 ? 0.8 : 1), { lean: y > 0.09 ? 0.2 : 0, cup: y > 0.09 ? 0.26 : 0.04 }, r)); if (st < 3) return;
      const st0 = (x, z, y, fn, D = [x * 2, 1, 0.55]) => { const p = path({ x: x * 0.4, y: 0.066, z: z * 0.4, L: Math.hypot(x * 0.6, y - 0.066, z * 0.6) * (st === 3 ? 0.84 : 1), az: Math.atan2(z, x), th0: Math.atan2(Math.hypot(x, z) * 0.6, y), arch: 0.06, n: 7 }); stem(b, p, 0.0042, 0.0032, [G.mint[0], G.lime[1]], 7); b.at(H.face(p.at(1), D), () => fn()); };
      const V = [['#fbf1e0', '#f7d5de', '#e9a3ba'], ['#fbf6e6', '#fbeef0', '#f3c9d6']], bd = (s, v) => b.set({ trans: 0.45 }, () => { for (let j = 0; j < 7; j++) b.petal({ phi: j * GOLDEN, L: 0.074 * s, W: 0.024 * s, prof: P.egg, tilt: 0.5, bend: -0.78, bendP: 0.9, wrap: 0.9, r0: 0.004, c0: '#c3cda0', cm: V[v][1], c1: V[v][2], nu: 6, nv: 4, pat: PAT.para }); });
      st0(-0.03, 0.03, 0.36, () => (st === 4 ? X.lotus(b, { R: 0.092, c: V[0] }, r) : bd(1.05, 0)), [-0.12, 0.8, 0.75]); st0(0.1, 0.02, 0.27, () => (st === 4 ? X.lotus(b, { R: 0.068, c: V[1], open: 0.86 }, r) : bd(0.85, 1)), [0.35, 0.85, 0.6]); st0(-0.11, -0.03, 0.3, () => bd(0.72, 0), [-0.25, 1, 0.1]);
      if (st === 4) st0(0.045, -0.05, 0.4, () => X.lotusPod(b, 0.026, 0.034, '#a9b07a', '#cdd09a', '#7f9468'), [0.3, 1, 0.5]);
    },
  },
  {
    id: 'magnolia', zh: '木蘭', en: 'Magnolia', la: 'Magnolia × soulangeana', lang: '高潔的靈魂、天生自信', hours: 10, par: ['camellia', 'tulip'], tone: '#efc9da',
    desc: '還沒長葉子就急著開花，一朵朵像停在枝頭的小酒杯。舉起來吧，敬這個剛剛好的日子。',
    seed: { type: 'pearl', c: '#c96f68', c2: '#eba89a', n: 5, s: 0.62 }, sprout: { type: 'dicot', g: G.sage, prof: P.egg, h: 0.07, s: 1.05 },
    build(b, st, r) {
      const { ends } = X.sapling(b, st, r, { H: 0.22, L: 0.25, n: 6, m: 1, w: 0.0125, bark: ['#978779', '#bcae9f'], sp: 0.05, arch: -0.42, lean: 0.1 });
      const lf = (f, k, a) => b.at(f, () => leaf(b, { phi: a, L: 0.078 * k, W: 0.0235 * k, prof: P.egg, tilt: 0.95, bend: 0.35, g: [vary(G.sage[0], r), vary(G.lime[1], r)], nu: 7 }));
      ends.forEach(({ p, a, main }, i) => { if (st === 2) { for (const [t, k] of [[0.35, 0.8], [0.62, 1], [0.9, 0.95]]) lf(p.fr(t), k, i * 2 + t * 7); return; } if (st === 4) { lf(p.fr(0.96), 0.5, i * 1.3); if (i % 2) lf(p.fr(0.9), 0.42, i * 1.3 + 2.6); } else if (i % 2) lf(p.fr(0.7), 0.42, i * 2.2);
        const V = [['#b3627f', '#dfa3bb', '#fbeeec'], ['#bb7494', '#e9bccf', '#fdf5f2']][i % 2], d = p.dir(1), D = [d[0] * 0.75, 1.0, d[2] * 0.75 + 0.35]; b.at(H.face(p.at(1), D), () => { if (st === 4 && (main || i % 3 !== 0)) X.magnolia(b, { R: main ? 0.054 : 0.045, c: V, open: main ? lerp(1.1, 0.72, (i % 5) / 4) : 0.5 }, r); else { const s = st === 4 ? 0.9 : main ? 1 : 0.75; b.set({ trans: 0.2, pat: PAT.feather }, () => { for (const [q, l] of [[0, 1], [PI * 0.95, 0.92]]) b.petal({ phi: q, L: 0.036 * s * l, W: 0.0105 * s, prof: P.egg, tilt: 0.5, bend: -0.82, wrap: 0.9, r0: 0.002, c0: '#9c9682', c1: '#c9c4ac', ce: '#ece8d4', nu: 5, nv: 4 }); }); b.set({ trans: 0.4 }, () => { for (let j = 0; j < 3; j++) b.petal({ phi: j * 2.1 + 0.8, L: 0.045 * s, W: 0.011 * s, prof: P.egg, tilt: 0.34, bend: -0.6, wrap: 1, r0: 0.0025, c0: V[0], c1: V[1], nu: 5, nv: 4, pat: 1 }); }); } }); });
    },
  },
  {
    id: 'cherry', zh: '櫻花', en: 'Cherry Blossom', la: 'Prunus × yedoensis', lang: '短暫卻燦爛的美好', hours: 10, par: ['magnolia', 'cosmos'], tone: '#fadbe2',
    desc: '一整樹說開就開，說謝就謝。站在底下的人都會安靜下來，很認真地看完這一場。',
    seed: { type: 'grain', c: '#b9907a', c2: '#dcc0a6', n: 5, s: 0.95 }, sprout: { type: 'dicot', g: G.lime, tint: '#cf9f94', saw: 0.2, h: 0.07 },
    build(b, st, r) {
      const { ends } = X.sapling(b, st, r, { H: 0.24, L: 0.235, n: 7, m: 2, w: 0.0135, bark: ['#8b7672', '#b09a94'], sp: 0.1, arch: -0.2, lean: 0.12, t0: 0.52, a0: 2.3 });
      const lf = (f, k, a, g = [G.lime[0], '#d9b79c']) => b.at(f, () => leaf(b, { phi: a, L: 0.056 * k, W: 0.0165 * k, prof: P.egg, tilt: 0.9, bend: 0.45, saw: 0.14, g: [vary(g[0], r), vary(g[1], r)], nu: 9 }));
      ends.forEach(({ p, a, main }, i) => { if (st === 2) { for (const [t, k] of [[0.3, 0.8], [0.55, 1], [0.78, 1], [1, 0.9]]) lf(p.fr(t), k, i * 2.1 + t * 9, G.lime); return; } lf(p.fr(0.98), 0.6, i * 1.3); if (st === 3) lf(p.fr(0.8), 0.55, i * 1.3 + 2);
        const V = [['#dd89a3', '#f5cdd8', '#fbe6ea'], ['#d97c9a', '#f1b9c9', '#f8d8e0']][i % 3 === 1 ? 1 : 0], ts = main ? [0.46, 0.72, 1] : [0.5, 0.98]; ts.forEach((t, j) => { const q = p.at(t), m = main && t > 0.95 ? 4 : 3; for (let h = 0; h < m; h++) { const an = (h / m) * TAU + i + j, L = 0.026 + r() * 0.012, up = t > 0.95 ? 0.75 : 0.1, D = [Math.cos(an), up + r.s(0.4), Math.sin(an) + 0.25], l = Math.hypot(...D), e = [q[0] + D[0] / l * L, q[1] + D[1] / l * L, q[2] + D[2] / l * L]; thread(b, [q, [q[0] + D[0] / l * L * 0.6, q[1] + D[1] / l * L * 0.6 + 0.002, q[2] + D[2] / l * L * 0.6], e], 0.0011, '#b98a80', '#c9a08e');
          b.at(H.face(e, [D[0], D[1] + 0.15, D[2] + 0.35]), () => { if (st === 4 && !(h === 0 && j === 1 && main)) X.cherry(b, { R: 0.0262 + r() * 0.005, c: V, dbl: i % 3 === 1 }, r); else b.set({ trans: 0.4 }, () => { for (let z = 0; z < 3; z++) b.petal({ phi: z * 2.1, L: 0.0135, W: 0.0068, prof: P.round, tilt: 0.5, bend: -0.7, wrap: 0.9, r0: 0.001, c0: V[0], c1: V[1], nu: 3, nv: 2, pat: 1 }); b.set({ pat: 0 }, () => bead(b, 0, -0.001, 0, 0.0028, '#b9787c', 1.8)); }); }); } }); });
      if (st === 4) b.set({ trans: 0.5 }, () => { for (let i = 0; i < 26; i++) { const a = i * GOLDEN, q = 0.05 + 0.13 * Math.sqrt(i / 26); b.at(M(T(Math.cos(a) * q, 0.004 + r() * 0.003, Math.sin(a) * q), RY(r() * TAU), RX(r.s(0.35))), () => b.petal({ L: 0.0135, W: 0.0062, prof: P.round, notch: 0.14, nW: 0.25, tilt: 1.42, bend: -0.2, cup: 0.4, c0: '#f0b9c7', c1: '#fbe3e8', nu: 3, nv: 2, pat: 1 })); } });
    },
  },
  {
    id: 'fuchsia', zh: '倒掛金鐘', en: 'Fuchsia', la: 'Fuchsia magellanica', lang: '優雅的品味、溫柔信賴', hours: 9, par: ['fritillary', 'bleedingheart'], tone: '#eec3d6',
    desc: '一群穿著蓬蓬裙、踮著腳尖的小舞者。等音樂一停，就會一起回頭看你一眼。',
    seed: { type: 'grain', c: '#8f7a70', c2: '#bfa899', n: 12, s: 0.42 }, sprout: { type: 'dicot', g: G.sage, tint: '#c58f98', saw: 0.1 },
    build(b, st, r) {
      const n = st === 2 ? 5 : 8; for (let i = 0; i < n; i++) { const a = [1.3, 2.7, 0.3, 4.2, 1.9, 5.4, 0.8, 3.4][i], L = [0.42, 0.4, 0.41, 0.36, 0.33, 0.34, 0.36, 0.33][i] * HK[st], p = path({ x: Math.cos(a) * 0.012, z: Math.sin(a) * 0.012, L, az: a, th0: 0.12 + 0.05 * (i % 3), arch: 1.55, archP: 2.1, n: 12 }); stem(b, p, 0.0052, 0.0018, ['#a3766f', '#c59490'], 5);
        const m = st === 2 ? 7 : 9; for (let j = 0; j < m; j++) { const t = lerp(0.16, 0.96, j / (m - 1)), q = p.at(t); for (const s of [1, -1]) b.at(M(T(...q), RY(-(a + s * (j % 2 ? 1.5 : 0.75)))), () => leaf(b, { L: 0.046 * lerp(1.15, 0.6, t), W: 0.0145 * lerp(1.15, 0.65, t), prof: P.egg, tilt: 1.2, bend: 0.45, saw: 0.1, g: [vary(G.sage[0], r), vary(G.mint[1], r)], stripe: '#c98f98', stripeK: 200, stripeA: 0.7, nu: 7 })); }
        if (st < 3) continue; const V = [{ s: ['#cf6f8c', '#e79bb0'], c: ['#a48cc4', '#cdbbe2'] }, { s: ['#dd8a92', '#f0b5b6'], c: ['#f7e8ea', '#fdf6f4'] }, { s: ['#f3d6d6', '#fbeae6'], c: ['#d987a2', '#efb6c6'] }][i % 3]; const ts = [0.6, 0.76, 0.9, 1]; ts.forEach((t, j) => { const q = p.at(t), sd = j % 2 ? 0.55 : -0.55, open = st === 4 && !(j === 3), R = [0.04, 0.038, 0.034, 0.026][j] * (st === 3 ? 0.72 : 1), dr = R * 0.55 + 0.028 + 0.008 * (j % 2), e = [q[0] + Math.cos(a + sd) * 0.016, q[1] - dr, q[2] + Math.sin(a + sd) * 0.016]; if (e[1] < R * 1.55) return; thread(b, [q, [q[0] + Math.cos(a + sd) * 0.013, q[1] - dr * 0.35, q[2] + Math.sin(a + sd) * 0.013], [e[0], e[1] + R * 0.55, e[2]]], 0.0013, '#b57f84'); b.at(H.face(e, [Math.cos(a) * 0.14 + r.s(0.08), -1, Math.sin(a) * 0.14 + 0.14]), () => { if (open) X.fuchsia(b, { R, ...V }, r); else X.fuchsiaBud(b, R, V.s[0], V.s[1]); }); }); }
    },
  },
  {
    id: 'eryngium', zh: '海冬青', en: 'Sea Holly', la: 'Eryngium planum', lang: '獨立、低調的吸引力', hours: 8, par: ['allium', 'scabiosa'], tone: '#c8d6e6',
    desc: '一身銀藍色的小尖刺，看起來很酷。其實它只是把溫柔藏得比較裡面，需要一點耐心。',
    seed: { type: 'grain', c: '#a89a80', c2: '#d2c7ad', n: 11, s: 0.48 }, sprout: { type: 'rosette', n: 5, g: G.blue, prof: P.egg, saw: 0.2 },
    build(b, st, r) {
      basal(b, st === 2 ? 8 : 9, { L: 0.105, W: 0.03, prof: P.egg, tilt: 1.0, bend: 0.4, saw: 0.16, g: [mix(G.blue[0], G.sage[0], 0.4), mix(G.blue[1], G.sage[1], 0.3)], stripe: '#e3ece6', stripeK: 200, stripeA: 0.7, nu: 11, nv: 6 }, r);
      clump(b, st, r, { n: 5, h: 0.42, rad: 0.05, lean: 0.4, wob: 0.3, c: [G.blue[0], '#8f9fc0'], r0: 0.0046, r1: 0.0032 }, (p, i) => { const s0 = ['#8fa3c8', '#b9c8e2'], holly = (R, open, lo) => X.seaHolly(b, { R, lo, c: open ? s0 : [G.blue[0], '#b2c4c6'], h: open ? ['#7687b8', '#a9b6dc'] : ['#93ab9e', '#c3d2c4'] }, r);
        for (let j = 0; j < 3; j++) b.at(p.fr(0.3 + j * 0.2), () => { for (let h = 0; h < 3; h++) leaf(b, { phi: h * TAU / 3 + j, L: 0.05 * (1 - j * 0.18), W: 0.013, prof: P.lance, saw: 0.55, tilt: 1.05, bend: 0.2, g: [mix(G.blue[0], s0[0], j * 0.3), mix(G.blue[1], s0[1], j * 0.3)], fold: 0.4, nu: 11, pat: 0 }); }); if (st < 3) return;
        const big = (f, R) => b.at(f, () => holly(R, st === 4, true)); if (st === 4) { b.at(toward(p, r, { u: 1.25, f: 0.55 }), () => holly([0.052, 0.047, 0.049, 0.044, 0.042][i], true)); } else big(p.fr(1), 0.036);
        for (const [t, s, L] of [[0.7, 1, 0.12], [0.76, -1, 0.1]]) { const q = p.at(t), a = i * GOLDEN + s * 1.3, p2 = path({ x: q[0], y: q[1], z: q[2], L: L * (st === 3 ? 0.82 : 1), az: a, th0: 0.75, arch: -0.4, n: 5 }); stem(b, p2, 0.0028, 0.0022, ['#8fa1b0', '#8f9fc0'], 4); big(p2.fr(1), st === 4 ? 0.03 : 0.022); } });
    },
  },
  {
    id: 'calla', zh: '海芋', en: 'Calla Lily', la: 'Zantedeschia aethiopica', lang: '純潔的愛、內斂的美', hours: 9, par: ['lily', 'lisianthus'], tone: '#f3ead2',
    desc: '一張白紙，隨手一捲，就成了一朵花。最高明的設計，常常看起來什麼都沒做。',
    seed: { type: 'tuber', c: '#a98c74', c2: '#d5bda2', s: 1.05 }, sprout: { type: 'spear', g: G.lime, n: 3, s: 1.0 },
    build(b, st, r) {
      const n = st === 2 ? 6 : 10; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.5, k = i / n, L = lerp(0.2, 0.12, k) * (st === 2 ? 0.8 : 1), p = path({ x: Math.cos(a) * 0.02, z: Math.sin(a) * 0.02, L, az: a, th0: 0.16 + 0.2 * k, arch: 0.35, n: 6 }); stem(b, p, 0.0046, 0.0032, [G.lime[0], G.sage[1]], 6); const e = p.at(1); b.at(M(T(...e), RY(-a), RZ(0.28 - 0.35 * k)), () => X.arrowLeaf(b, { L: 0.12 * lerp(1.05, 0.75, k) * (st === 2 ? 0.85 : 1), W: 0.036 * lerp(1.05, 0.8, k), g: [vary(G.sage[0], r), vary(G.lime[1], r)], bend: 0.9, spot: i % 2 === 0 })); }
      if (st < 3) return; const V = [{ c: ['#d9dfb0', '#fbf7ea', '#fefdf8'] }, { c: ['#dfe0b4', '#f3c6cd', '#e9a0af'] }, { c: ['#d3d8ac', '#c9a9d4', '#a784bd'], throat: '#8f6ba4' }, { c: ['#dfe0ae', '#f9e2a8', '#f3cf83'] }];
      [[0.0, 0.0, 0.44, 1.7, 0, 0.052], [-0.03, 0.02, 0.36, 2.9, 1, 0.046], [0.035, 0.015, 0.39, 0.3, 2, 0.046], [0.01, 0.045, 0.27, 1.2, 0, 0.044], [-0.015, 0.045, 0.24, 2.3, 3, 0.04], [0.02, -0.03, 0.46, 0.9, 1, 0.034]].forEach(([x, z, L, az, v, R], i) => { const p = path({ x, z, L: L * (st === 3 ? 0.82 : 1), az, th0: 0.05, arch: 0.2, n: 7 }); stem(b, p, 0.005, 0.0044, [G.sage[0], G.lime[1]], 7); const d = p.dir(1); b.at(H.face(p.at(1), [d[0] * 0.9, 1.0, d[2] * 0.4 + 0.55], [0, 1, 0]), () => X.calla(b, { R, ...V[v], open: st === 4 ? (i === 5 ? 0.35 : 1) : 0.12 + 0.1 * (i % 3) }, r)); });
    },
  },
  {
    id: 'gardenia', zh: '梔子花', en: 'Gardenia', la: 'Gardenia jasminoides', lang: '守候一生、說不出的喜歡', hours: 9, par: ['camellia', 'lilyvalley'], tone: '#f6f0da',
    desc: '還沒看見花，就先聞到香。白色的花瓣像奶油一樣厚，放在窗邊，整個夏天都甜甜的。',
    seed: { type: 'grain', c: '#c98d62', c2: '#e6bb8c', n: 9, s: 0.5 }, sprout: { type: 'dicot', g: G.deep, prof: P.egg },
    build(b, st, r) {
      const n = st === 2 ? 5 : 7; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.5, k = Math.sqrt((i + 0.25) / 7), p = path({ x: Math.cos(a) * 0.03 * k, z: Math.sin(a) * 0.03 * k, L: lerp(0.33, 0.24, k) * HK[st] * 1.02, az: a, th0: 0.1 + 0.62 * k, arch: -0.12, wob: 0.4, ph: i, n: 7 }); stem(b, p, 0.0062, 0.0036, ['#8f7f70', G.sage[1]], 6);
        const m = st === 2 ? 4 : 5; for (let j = 0; j < m; j++) { const t = lerp(0.22, st === 4 && i < 6 ? 0.86 : 1, j / (m - 1)); b.at(p.fr(t), () => { for (let h = 0; h < 3; h++) leaf(b, { phi: h * TAU / 3 + j * 1.05 + i, L: 0.07 * lerp(1.05, 0.85, t), W: 0.0235, prof: P.egg, tilt: 1.12 - (j === m - 1 && st < 4 ? 0.2 : 0) + r.s(0.1), bend: 0.42, cup: 0.25, g: [vary(G.dark[0], r), vary(G.deep[1], r)], nu: 6 }); }); }
        for (const s of [1, -1]) { const q = p.at(0.6), p2 = path({ x: q[0], y: q[1], z: q[2], L: 0.07 * HK[st], az: a + s * 1.2, th0: 0.7, arch: -0.3, n: 4 }); stem(b, p2, 0.003, 0.0022, ['#a39480', G.sage[1]], 4); b.at(p2.fr(1), () => { for (let h = 0; h < 4; h++) leaf(b, { phi: h * PI / 2 + s, L: 0.054, W: 0.019, prof: P.egg, tilt: 1.0, bend: 0.4, cup: 0.25, g: [vary(G.dark[0], r), vary(G.deep[1], r)], nu: 6 }); }); if (st > 2 && (i + (s > 0 ? 1 : 0)) % 2) b.at(p2.fr(1), () => b.at(T(0, 0.004, 0), () => X.gardeniaBud(b, 0.0135, st === 4 ? 1 : 0.35))); }
        if (st === 4 && i < 6) b.at(toward(p, r, { u: 0.9, f: 0.7, o: 0.8, j: 0.15 }), () => b.at(T(0, 0.012, 0), () => X.gardenia(b, { R: [0.062, 0.056, 0.058, 0.052, 0.054, 0.05][i], open: i === 3 ? 0.72 : 1 }, r))); else if (st > 2) b.at(p.fr(1), () => b.at(T(0, 0.004, 0), () => X.gardeniaBud(b, 0.0165, st === 4 ? 1 : 0.7))); }
    },
  },
];
