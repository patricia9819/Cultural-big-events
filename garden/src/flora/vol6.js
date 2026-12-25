// 第六輯：隱藏花朵（20 種）——圖鑑裡只留一句謎語，找到了才會現身
import * as K from './kit.js';
import * as H from './heads.js';
import * as X from './heads2.js';
import * as Z from './heads3.js';
import { toward, nod, azOf, spike } from './parts.js';
const { P, PAT, G, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, M, T, RX, RY, RZ, S, path, wrapPath, stem, leaf, leaves, basal, blade, compound, palmate, tendril, stamens, sepals, bud, spearBud, floret, onSphere, clump, bead, thread, bell, HK } = K;

export const VOL6 = [
  {
    id: 'rainbowrose', zh: '彩虹玫瑰', en: 'Rainbow Rose', la: 'Rosa iridis', lang: '雨停了，好事正在發生', hours: 10, base: 'rose', cond: { weather: ['rainbow'] }, need: 4, tone: '#f3dfe6',
    riddle: '雨過天晴的橋下，最經典的那一朵，把整座橋都喝進了花瓣裡。', how: '彩虹掛在天上時，照料盛開的庭園玫瑰',
    desc: '七種顏色繞著花心轉一圈，剛好是一道彩虹的長度。看見它的人，心情會自動放晴。',
    seed: { type: 'pearl', c: '#f0c4c8', c2: '#c5dcee', n: 4, s: 0.85, glow: -0.35 }, sprout: { type: 'dicot', g: G.sage, tint: '#d9b3cf', saw: 0.12 },
    build(b, st, r) {
      if (st > 2) { const cy = 0.2, a = st === 3 ? 0.42 : 0; b.at(T(0, cy, -0.075), () => Z.rainbowArc(b, 0.205, 0.0072, a, PI - a)); if (st === 4) { b.at(T(-0.178, cy - 0.006, -0.062), () => Z.cloud(b, 0.066, '#eef1f6')); b.at(T(0.18, cy - 0.006, -0.062), () => Z.cloud(b, 0.06, '#f3eef4')); b.set({ pat: 0, trans: 0.5, glow: -0.3 }, () => { for (let i = 0; i < 6; i++) { const s = i < 3 ? -1 : 1, k = i % 3, x = s * (0.15 + k * 0.024), y = cy - 0.035 - (k % 2) * 0.018; thread(b, [[x, cy - 0.012, -0.058], [x, y, -0.058]], 0.0005, '#dfe8ef'); bead(b, x, y - 0.004, -0.058, 0.0042, Z.RB[i], 1.5); } }); } }
      clump(b, st, r, { n: 4, h: 0.38, rad: 0.045, lean: 0.5, arch: 0.18, c: [G.dark[0], G.sage[1]], r0: 0.0062, r1: 0.0045, wob: 0.5, a0: 0.5 }, (p, i) => {
        const m = st === 2 ? 3 : 4; for (let j = 0; j < m; j++) compound(b, p.fr(lerp(0.22, 0.82, j / (m - 1))), { L: 0.098 * lerp(1, 0.7, j / m), ll: 0.05, lw: 0.021, phi: j * GOLDEN + i, tilt: 0.95, g: G.sage, saw: 0.14 }, r);
        if (st === 4 && i < 3) b.at(toward(p, r, { u: 0.75, f: 0.8 }), () => Z.rainbowRose(b, { R: [0.078, 0.069, 0.064][i] }, r)); else if (st >= 3) b.at(p.fr(1), () => Z.rainbowBud(b, 0.0165, 0.046));
      });
    },
  },
  {
    id: 'pawflower', zh: '貓掌花', en: 'Kitty Paw', la: 'Pawsonia mollis', lang: '你摸摸牠，牠也摸摸你', hours: 8, secret: { stat: 'pet', n: 7 }, tone: '#f5dcd6',
    riddle: '有位客人總是在石椅旁打盹。多摸摸牠幾次，牠會把口袋裡的東西送給你。', how: '摸摸花園裡睡午覺的貓咪，累計 7 次',
    letter: '貓咪伸了個懶腰，把一顆毛茸茸的種子推到你手邊，然後又睡著了。',
    desc: '軟軟的粉紅肉球，會在有人經過時輕輕晃兩下。盯著看太久的話，手會忍不住想伸過去。',
    seed: { type: 'puff', c: '#d9a894', c2: '#fbf1e6', n: 5, s: 0.95 }, sprout: { type: 'dicot', g: G.grey, cot: 'heart', prof: P.heart, saw: 0.12 },
    build(b, st, r) {
      const V = [['#fbf4ea', '#fbf4ea', '#eba6ae'], ['#f3c99c', '#e0a878', '#e59aa0'], ['#cfcac9', '#aaa5a8', '#e2a5ad'], ['#f7ece0', '#d9b79c', '#eba6ae']];
      if (st > 2) { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([-0.055 - 0.085 * Math.sin(t * 2.0) + 0.05 * t * t, 0.225 * t * (st === 3 ? 0.8 : 1) + 0.02 * Math.sin(t * 5), -0.045 + 0.02 * t]); } b.set({ pat: 0, trans: 0.12 }, () => b.tube(pts, (t) => 0.0125 * (0.55 + 0.6 * Math.sin(PI * Math.min(1, t * 0.9 + 0.08))), (t) => (t > 0.86 ? C('#fbf4ea') : (Math.sin(t * 34) > 0.1 ? C('#dda678') : C('#f3cda2'))), 10, { cap: true })); }
      clump(b, st, r, { n: 5, h: 0.37, rad: 0.05, lean: 0.55, wob: 0.35, c: [G.grey[0], G.sage[1]], r0: 0.0048, r1: 0.0042, a0: 0.2 }, (p, i) => {
        leaves(b, p, { n: st === 2 ? 4 : 5, per: 2, L: 0.062, W: 0.023, prof: P.heart, t0: 0.1, t1: st === 2 ? 0.95 : 0.6, taper: 0.62, g: G.grey, saw: 0.16, tilt: 1.0, bend: 0.45, nu: 9, dec: PI / 2 }, r); if (st < 3) return; const v = V[i % 4], R = [0.054, 0.048, 0.05, 0.045, 0.043][i] * (st === 3 ? 0.62 : 1);
        Z.pawArm(b, p, st === 3 ? 0.66 : 0.56, R * 0.42, v[0], v[1], i % 4 === 1 || i % 4 === 2); b.at(toward(p, r, st === 4 ? { u: 0.5, f: 1.0, o: 0.5 } : { u: 1.4, f: 0.5 }), () => b.at(T(0, R * 0.3, 0), () => Z.paw(b, { R, c: v[0], c2: v[1], bean: v[2], open: st === 4 ? 1 : 0 }, r)));
      });
    },
  },
  {
    id: 'poinsettia', zh: '聖誕紅', en: 'Poinsettia', la: 'Euphorbia pulcherrima', lang: '祝福、團圓的燭光', hours: 9, base: 'hellebore', cond: { weather: ['snow'], decor: 'lantern', or: { month: 12 } }, need: 4, tone: '#eec0bd',
    riddle: '雪地裡有一盞溫暖的燈，冬天的玫瑰會為了團圓換上紅衣裳。', how: '下雪天，在月光提燈旁照料盛開的聖誕玫瑰（十二月時不需要提燈和雪）',
    desc: '真正的花只有中間那幾粒小黃點，旁邊紅紅的都是來幫忙慶祝的葉子。',
    seed: { type: 'grain', c: '#a08a78', c2: '#d5c2ab', n: 7, s: 0.72 }, sprout: { type: 'dicot', g: G.deep, tint: '#c58884', saw: 0.1 },
    build(b, st, r) {
      const n = st === 2 ? 4 : 6; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 1.2, k = Math.sqrt((i + 0.15) / 6), p = path({ x: Math.cos(a) * 0.022 * k, z: Math.sin(a) * 0.022 * k, L: lerp(0.36, 0.25, k) * HK[st], az: a, th0: 0.05 + 0.6 * k, arch: -0.12, wob: 0.3, ph: i, n: 7 }); stem(b, p, 0.0068, 0.0046, ['#8f8a6e', G.deep[1]], 6);
        const m = st === 2 ? 5 : 6; for (let j = 0; j < m; j++) { const t = lerp(0.2, 0.93, j / (m - 1)); b.at(p.fr(t), () => { b.at(M(RY(-(j * GOLDEN + i)), RZ(-1.0)), () => { const q = path({ L: 0.02, n: 2 }); stem(b, q, 0.0018, 0.0015, '#b9807c', 4); b.at(q.fr(1), () => leaf(b, { L: 0.078 * lerp(1.05, 0.85, t), W: 0.025, prof: P.egg, tilt: 0.15, bend: 0.4, teeth: 0, saw: 0.1, g: [vary(G.dark[0], r), vary(G.deep[1], r)], stripe: '#b7c7a2', stripeK: 180, stripeA: 0.6, nu: 9 })); }); }); }
        const V = [['#a84f5b', '#c9686f', '#dd8f8e'], ['#b1585f', '#d0757a', '#e6a29e'], ['#cf8f8d', '#ecc4bb', '#f9e6da']][i === 3 ? 2 : i % 2]; if (st === 4) b.at(toward(p, r, { u: 1.0, f: 0.75, o: 0.75, j: 0.12 }), () => b.at(T(0, 0.004, 0), () => Z.poinsettia(b, { R: [0.092, 0.07, 0.066, 0.062, 0.06, 0.056][i], c: V }, r))); else if (st === 3) b.at(p.fr(1), () => { b.ring(5, { L: 0.05, W: 0.015, prof: P.egg, tilt: 0.95, bend: 0.1, saw: 0.06, c0: G.deep[1], cm: mix(G.deep[1], V[1], 0.55), c1: V[1], pat: PAT.vein, nu: 7, nv: 4 }, r, { tilt: 0.2, L: 0.15 }); for (let j = 0; j < 5; j++) bead(b, Math.cos(j * 2.4) * 0.004, 0.006, Math.sin(j * 2.4) * 0.004, 0.0024, '#d8d792'); }); }
      if (st > 2) b.at(Z.stand([0.0, 0.058, 0.074], [0, 0.2, 1]), () => { Z.bow(b, 0.062, '#c26a6c'); if (st === 4) for (const s of [1, -1]) { thread(b, [[0, 0, 0.004], [s * 0.012, -0.018, 0.008]], 0.0007, Z.GOLD); b.at(T(s * 0.0125, -0.026, 0.008), () => Z.jingle(b, 0.0082)); } });
    },
  },
  {
    id: 'bookrose', zh: '書頁玫瑰', en: 'Storybook Rose', la: 'Rosa litterarum', lang: '翻到下一頁，還有故事', hours: 12, secret: { found: 45 }, tone: '#f1e4c8',
    riddle: '當這本圖鑑越來越厚，厚到快要闔不起來的時候，書頁自己會開出一朵花。', how: '圖鑑收集滿 45 種花',
    letter: '圖鑑裡滑出一張舊舊的書籤，背面黏著一顆用字句包起來的種子。',
    desc: '每片花瓣都是一頁讀過很多次的故事。湊近一點，還聽得見翻書的聲音。',
    seed: { type: 'tuber', c: '#d3bf98', c2: '#f2e7cd', s: 0.85 }, sprout: { type: 'dicot', g: ['#cfc4a2', '#e9dfc2'], prof: P.leaf, saw: 0 },
    build(b, st, r) {
      const paper = ['#cfc7a4', '#e6dfc4'], ink = [mix(G.olive[0], paper[0], 0.35), mix(G.olive[1], paper[1], 0.45)];
      b.at(M(T(0.092, 0.0165, 0.075), RY(-0.42)), () => { Z.book(b, 0.098, 0.028, 0.07, '#a5b0a0'); if (st > 1) b.at(M(T(-0.004, 0.0265, 0.002), RY(0.38)), () => { Z.book(b, 0.084, 0.022, 0.06, '#c9958f', { heart: true }); b.set({ trans: 0.3 }, () => b.at(T(0.018, -0.002, 0.03), () => b.petal({ phi: -PI / 2, L: 0.036, W: 0.0032, prof: P.hair, flatTip: true, notch: 0.12, nW: 0.5, tilt: 1.7, bend: 0.9, c0: '#b9838f', c1: '#d8a8b0', nu: 5, nv: 2, pat: 1 }))); }); });
      clump(b, st, r, { n: 4, h: 0.41, rad: 0.05, lean: 0.55, arch: 0.18, c: ['#a08f6e', '#c4b792'], r0: 0.0058, r1: 0.0042, wob: 0.5, a0: 1.5 }, (p, i) => {
        const m = st === 2 ? 3 : 4; for (let j = 0; j < m; j++) b.at(p.fr(lerp(0.2, 0.82, j / (m - 1))), () => b.at(M(RY(-(j * GOLDEN + i)), RZ(-0.95)), () => { const q = path({ L: 0.075, arch: 0.3, n: 4 }); stem(b, q, 0.0018, 0.001, paper[0], 4); for (const [t, h, k] of [[1, 0, 1.1], [0.62, 1.15, 0.85], [0.62, -1.15, 0.85]]) b.at(q.fr(t), () => b.at(RX(h), () => leaf(b, { L: 0.044 * k, W: 0.0165 * k, prof: P.egg, tilt: 0.12, bend: 0.25, fold: 0.5, g: [vary(ink[0], r), vary(ink[1], r)], pat: PAT.print, nu: 5 }))); }));
        const V = [['#dcc79c', '#ecdfc0', '#f8f0de'], ['#d8bf98', '#ead9b8', '#f5ebd3'], ['#e0cfae', '#f0e6cd', '#fbf5e7']][i % 3]; if (st === 4 && i < 3) b.at(toward(p, r, { u: 0.75, f: 0.75 }), () => H.rose(b, { R: [0.08, 0.071, 0.064][i], c: V, pat: PAT.print, g: ink, ex: { nu: 6, ce: '#c9ab7c', ew: 0.55 } }, r)); else if (st >= 3) b.at(p.fr(1), () => Z.scrollBud(b, 0.0145, 0.044, r));
      });
    },
  },
  {
    id: 'melodybell', zh: '音符鈴蘭', en: 'Melody of the Valley', la: 'Convallaria musicalis', lang: '把今天哼成一首歌', hours: 9, base: 'lilyvalley', cond: { music: 300 }, need: 4, tone: '#e6ddf0',
    riddle: '把音樂打開，讓小鈴鐺慢慢聽完一首歌。它聽懂了，就會自己開始唱。', how: '開著配樂 5 分鐘以上，照料盛開的鈴蘭',
    desc: '五線譜繞著花莖飄，每一顆鈴鐺都是一個音。風大的時候唱快一點，風小的時候唱搖籃曲。',
    seed: { type: 'pearl', c: '#8f86a8', c2: '#e3daf0', n: 5, s: 0.72 }, sprout: { type: 'spear', g: G.mint, n: 2, s: 0.95 },
    build(b, st, r) {
      const n = st === 2 ? 4 : 6; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.4; b.at(T(Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02), () => leaf(b, { phi: a, L: 0.225 * (1 - 0.06 * i) * (st === 2 ? 0.86 : 1), W: 0.036, prof: P.egg, tilt: 0.3 + 0.09 * i, bend: 0.72, bendP: 1.8, cup: 0.35, g: [vary(G.mint[0], r), vary(G.mint[1], r)], pat: PAT.para, nu: 9, nv: 6 })); }
      if (st < 3) return; const cols = ['#8f86ab', '#c08fa4', '#8fa6bd', '#b9a27c', '#9c8fb8'];
      [[1.45, 0.4, 7], [2.75, 0.34, 6], [0.25, 0.36, 6], [3.9, 0.28, 5], [5.2, 0.27, 5]].forEach(([a, L, m], i) => { const p = path({ x: Math.cos(a) * 0.012, z: Math.sin(a) * 0.012, L: L * (st === 3 ? 0.8 : 1), az: a, th0: 0.06, arch: 1.35, archP: 2.6, n: 12 }); stem(b, p, 0.003, 0.0014, [G.mint[0], Z.GOLD], 5); for (let j = 0; j < m; j++) { const t = lerp(0.48, 1, j / (m - 1)), q = p.at(t), sd = (j % 2 ? 1 : -1) * 0.7, R = lerp(0.0205, 0.0125, j / (m - 1)) * (st === 3 ? 0.62 : 1); b.at(nod(b, q, a + sd, 0.02, Z.GOLD, { w: 0.0009, rise: 0.4, out: 0.8, drop: 0.55, lean: 0.12, dz: 0.1 }), () => { if (st === 4) { bell(b, { R, L: R * 1.32, lobes: 6, ld: 0.16, neck: 0.42, belly: 0.98, flare: 0.3, curlUp: 0.6, c0: '#e5dcf0', c1: '#fdfaf4', lip: Z.GOLD2, nu: 5, sv: 2, trans: 0.6 }); gold(b, () => b.ball(0, R * 1.15, 0, R * 0.2, Z.GOLD, { nu: 3, nv: 6 })); } else b.set({ pat: 0, trans: 0.3 }, () => b.ball(0, R * 0.7, 0, R * 0.72, '#dcd3ea', { nu: 4, nv: 7, sy: 1.15, c2: '#f7f2ee' })); }); } });
      // 飄起來的五線譜與音符
      const top = st === 3 ? 0.55 : 1, pts = [], N = 46; for (let i = 0; i <= N; i++) { const t = (i / N) * top, a = 2.5 - t * 6.6, q = 0.165 - 0.05 * t; pts.push([Math.cos(a) * q, 0.05 + 0.3 * t + 0.014 * Math.sin(t * 17), Math.sin(a) * q]); } Z.staff(b, pts, 0.0085); const wp = wrapPath(pts), at = (t, dy, fn) => { const q = wp.at(t), a = Math.atan2(q[2], q[0]); b.at(Z.stand([q[0] * 1.02, q[1] + dy, q[2] * 1.02], [Math.cos(a), 0.05, Math.sin(a)]), fn); };
      at(st === 3 ? 0.4 : 0.2, 0.004, () => Z.clef(b, 0.062)); const S1 = st === 3 ? [[0.62, 0.002], [0.82, -0.008]] : [[0.31, -0.006], [0.4, 0.008, 1], [0.6, 0], [0.7, -0.01], [0.8, 0.006, 1], [0.92, 0.0]]; S1.forEach(([t, dy, bm], i) => at(t, dy, () => Z.note(b, 0.0078, cols[i % 5], { beam: !!bm })));
    },
  },
  {
    id: 'honeysun', zh: '蜂蜜向日葵', en: 'Honeycomb Sunflower', la: 'Helianthus mellifer', lang: '日子甜甜的，慢慢滴下來', hours: 9, base: 'sunflower', cond: { decor: 'skep' }, need: 5, tone: '#fae3ab',
    riddle: '最愛太陽的那一朵，和嗡嗡嗡的鄰居當了室友，花心裡就住滿了甜味。', how: '在草編蜂箱旁照料盛開的向日葵',
    desc: '花心是一格一格剛釀好的蜜，曬太陽時會亮亮的，忍不住滴下一兩滴。舔手指是被允許的。',
    seed: { type: 'stripe', c: '#a9764a', c2: '#f3d28f', n: 4, s: 1.05, glow: -0.3 }, sprout: { type: 'dicot', g: G.lime, prof: P.egg, s: 1.15 },
    build(b, st, r) {
      const hv = (f, k, ph) => X.petiole(b, f, { phi: ph, pl: 0.05 * k, pw: 0.0028, tilt: 0.95, arch: 0.3, face: 0.35, R: 0.05 * k, g: G.olive, draw: () => X.arrowLeaf(b, { L: 0.098 * k, W: 0.043 * k, bend: 0.5, g: [vary(G.olive[0], r), vary(G.lime[0], r)], wav: 0.03 }) }, r);
      [[0.0, -0.02, 0.44, 1.55, 0.094], [-0.075, 0.02, 0.32, 2.75, 0.07], [0.078, 0.02, 0.35, 0.4, 0.072]].forEach(([x, z, L, az, R], i) => { const p = path({ x: x * 0.55, z: z * 0.55, L: L * HK[st], az, th0: 0.05 + 0.24 * (i > 0), arch: i ? 0 : 0.06, wob: 0.2, n: 8 }); stem(b, p, 0.0082, 0.0056, [G.olive[0], G.lime[0]], 7); const m = st === 2 ? 4 : i ? 4 : 5; for (let j = 0; j < m; j++) hv(p.fr(lerp(0.16, st === 2 ? 0.95 : 0.8, j / (m - 1))), lerp(1.05, 0.72, j / m) * (i ? 0.88 : 1), j * GOLDEN + i * 2);
        if (st === 4) { const f = toward(p, r, { u: 0.42, f: 1.0, o: 0.6, j: 0.1 }); b.at(f, () => b.at(T(0, 0.008, 0), () => Z.honeySun(b, { R }, r))); const e = f.elements, q = [e[12], e[13], e[14]], nx = e[4], ny = e[5], nz = e[6]; [[-0.16, 0.052], [0.02, 0.078], [0.2, 0.04]].forEach(([s, l]) => { const k = R * 0.4, x = q[0] + e[8] * s * R + nx * R * 0.16 - e[0] * k, y = q[1] + e[9] * s * R + ny * R * 0.16 - e[1] * k, zz = q[2] + e[10] * s * R + nz * R * 0.16 - e[2] * k; Z.drip(b, x, y, zz, l * R / 0.094, R * 0.034); }); }
        else if (st === 3) b.at(p.fr(1), () => { b.set({ pat: 0 }, () => b.ball(0, 0.004, 0, R * 0.3, G.olive[0], { nu: 5, nv: 9, sy: 0.7 })); b.set({ trans: 0.3 }, () => { b.ring(11, { L: R * 0.62, W: R * 0.14, prof: P.point, tilt: 1.05, bend: -1.05, bendP: 0.9, r0: R * 0.16, c0: G.olive[0], c1: G.lime[1], nu: 5, nv: 2, pat: 0, wrap: 0.5 }, r, { tilt: 0.08 }); b.ring(9, { phi: 0.2, L: R * 0.6, W: R * 0.12, prof: P.flame, tilt: 0.6, bend: -0.8, r0: R * 0.12, y0: R * 0.06, c0: '#e6b265', c1: '#f8dc9c', nu: 4, nv: 2, pat: 0, wrap: 0.5 }, r, { tilt: 0.08 }); }); }); });
      if (st === 4) [[0.125, 0.42, 0.06, 2.6, 0.02], [-0.15, 0.335, 0.07, -0.4, 0.017], [0.03, 0.225, 0.13, 0.9, 0.015]].forEach(([x, y, z, a, s]) => b.at(M(T(x, y, z), RY(a), RZ(0.2)), () => Z.bee(b, s)));
    },
  },
  {
    id: 'teacup', zh: '茶杯山茶', en: 'Teacup Camellia', la: 'Camellia theiera', lang: '坐下來，喝杯茶再走', hours: 10, base: 'camellia', cond: { decor: 'teatable' }, need: 5, tone: '#f5e3df',
    riddle: '擺好一桌下午茶，最端莊的那位客人，會自己帶著杯子來。', how: '在下午茶桌旁照料盛開的山茶',
    desc: '花開在杯子裡，熱氣從花瓣縫裡冒出來。它的下午茶時間沒有結束鈴，你可以坐到天黑。',
    seed: { type: 'bulb', c: '#c9998c', c2: '#f3e6da', n: 3, s: 0.95 }, sprout: { type: 'dicot', g: G.deep, prof: P.egg },
    build(b, st, r) {
      const V = [{ cup: '#fbf7f0', tint: '#f7e3e0', f: ['#dd97a0', '#f3cfcf'] }, { cup: '#f9f6ee', tint: '#dbe8e2', f: ['#f3e6d2', '#fdf8ee'] }, { cup: '#fbf6ee', tint: '#e3def0', f: ['#c9a3cc', '#ead6ec'] }];
      [[0.0, -0.015, 0.36, 1.6, 0.05], [-0.085, 0.03, 0.27, 2.75, 0.043], [0.088, 0.035, 0.29, 0.4, 0.044], [0.02, 0.085, 0.19, 1.3, 0.036]].forEach(([x, z, L, az, R], i) => { if (st === 2 && i === 3) return; const p = path({ x: x * 0.5, z: z * 0.5, L: L * HK[st], az, th0: 0.06 + 0.32 * (i > 0), arch: i ? -0.26 : 0.03, wob: 0.3, ph: i, n: 8 }); stem(b, p, 0.0066, 0.0044, ['#8f7f70', G.deep[0]], 6); const m = st === 2 ? 6 : i === 3 ? 4 : 7; for (let j = 0; j < m; j++) b.at(p.fr(lerp(0.12, st === 2 ? 1 : 0.86, j / (m - 1))), () => leaf(b, { phi: j * GOLDEN + i * 1.7, L: 0.076 * lerp(1.05, 0.8, j / m), W: 0.026, prof: P.egg, saw: 0.08, tilt: 1.12 + r.s(0.12), bend: 0.35, cup: 0.25, g: [vary(G.dark[0], r), vary(G.deep[1], r)], nu: 9 }));
        const v = V[i % 3], q = p.at(1); if (st === 4) b.at(M(T(...q), RX(0.2), RZ(i === 1 ? 0.12 : i === 2 ? -0.12 : 0)), () => { Z.saucer(b, R * 0.72, { c: v.cup, tint: v.tint }); b.at(M(T(0, R * 0.13, 0), RY(i === 1 ? PI : 0)), () => { Z.teacup(b, R * 0.8, { c: v.cup, tint: v.tint, tea: i === 3 ? '#cf9a6c' : null }); if (i === 3) { b.at(T(R * 0.1, R * 0.64, R * 0.05), () => floret(b, { R: R * 0.3, n: 5, c: '#f6d5da', eye: '#f3d48f', tilt: 1.3 })); } else b.at(M(T(0, R * 0.93, 0), RX(0.2)), () => H.camellia(b, { R: R * 0.84, c: v.f, n: 38 }, r)); }); Z.steam(b, R * 0.1, R * 1.75, -R * 0.1, R * 1.3, i); if (i !== 3) Z.steam(b, -R * 0.35, R * 1.7, 0, R * 0.95, i + 2); });
        else if (st === 3) b.at(p.fr(1), () => { b.set({ trans: 0.2 }, () => b.ring(5, { L: R * 0.75, W: R * 0.3, prof: P.round, tilt: 0.85, bend: -0.7, r0: R * 0.1, wrap: 0.7, c0: G.deep[0], c1: G.sage[1], nu: 4, nv: 2, pat: 0 })); b.at(T(0, R * 0.16, 0), () => { Z.teacup(b, R * 0.46, { c: v.cup, tint: v.tint, handle: i % 2 === 0 }); b.set({ trans: 0.4 }, () => { for (let j = 0; j < 5; j++) b.petal({ phi: j * GOLDEN, L: R * 0.52, W: R * 0.26, prof: P.round, tilt: 0.5, bend: -0.85, wrap: 0.9, r0: R * 0.05, y0: R * 0.2, c0: v.f[0], c1: v.f[1], nu: 4, nv: 4, pat: 1 }); }); }); }); });
    },
  },
  {
    id: 'ballerina', zh: '舞伶吊鐘', en: 'Prima Ballerina', la: 'Fuchsia saltatrix', lang: '為自己跳一支舞', hours: 10, base: 'fuchsia', cond: { decor: 'musicbox' }, need: 5, tone: '#f3d2de',
    riddle: '穿蓬蓬裙的小舞者們一直在練習，她們只缺一個會轉圈圈的音樂盒。', how: '在芭蕾音樂盒旁照料盛開的倒掛金鐘',
    desc: '踮著腳尖從枝頭垂下來，風一吹就開始轉圈。謝幕的時候記得鼓掌，她們會害羞地鞠躬。',
    seed: { type: 'wing', c: '#e3a6b4', c2: '#f9e3e6', n: 5, s: 0.8 }, sprout: { type: 'dicot', g: G.sage, tint: '#d9a0ae', saw: 0.08 },
    build(b, st, r) {
      const main = path({ x: 0.0, z: -0.035, L: 0.46 * HK[st], az: 1.6, th0: 0.02, arch: 0.05, n: 8 }); stem(b, main, 0.0074, 0.0044, ['#a07c74', '#c39a94'], 7); const A = [[2.95, 0.97, 0.185], [0.2, 0.99, 0.18], [1.5, 0.86, 0.165], [3.6, 0.62, 0.17], [-0.45, 0.64, 0.17], [1.62, 0.5, 0.15]], n = st === 2 ? 4 : 6, lf = (p, m) => { for (let j = 0; j < m; j++) for (const s of [1, -1]) b.at(M(T(...p.at(lerp(0.12, 0.96, j / (m - 1)))), RY(s * 1.0 + r.s(0.2) + j)), () => leaf(b, { L: 0.04 * lerp(1.1, 0.7, j / m), W: 0.0135, prof: P.egg, tilt: 1.15, bend: 0.4, saw: 0.08, g: [vary(G.sage[0], r), vary(G.mint[1], r)], stripe: '#d3a0a6', stripeK: 200, stripeA: 0.6, nu: 7 })); };
      for (let i = 0; i < n; i++) { const [az, t, L] = A[i], q = main.at(t), p = path({ x: q[0], y: q[1], z: q[2], L: L * HK[st], az, th0: 0.55, arch: 1.35, archP: 1.5, n: 10 }); stem(b, p, 0.0038, 0.0018, ['#b08a84', '#cfa49e'], 5); lf(p, st === 2 ? 4 : 5); if (st < 3) continue;
        const V = [{ tutu: ['#eab0bd', '#fbe3e6'], bod: ['#dd96a6', '#eab0bd'], hair: '#a9826c' }, { tutu: ['#c9b3dc', '#efe5f5'], bod: ['#b69acb', '#d0bce0'], hair: '#8a6a60', shoe: '#c9a8d6' }, { tutu: ['#f3e3c9', '#fffaf0'], bod: ['#ecd3a4', '#f7e8cc'], hair: '#c79a6c', shoe: '#ecc79a' }, { tutu: ['#b3cfdc', '#e6f1f5'], bod: ['#93b7c9', '#bcd6e0'], hair: '#7d6660', shoe: '#a9c6d6' }, { tutu: ['#eab0bd', '#fbe3e6'], bod: ['#dd96a6', '#eab0bd'], hair: '#c79a6c' }, { tutu: ['#c9b3dc', '#efe5f5'], bod: ['#b69acb', '#d0bce0'], hair: '#a9826c', shoe: '#c9a8d6' }][i];
        for (const [tt, R, k] of [[1, [0.079, 0.077, 0.082, 0.07, 0.07, 0.062][i], 1]]) { const e = p.at(tt), dr = 0.012, y = e[1] - dr; thread(b, [e, [e[0], y, e[2]]], 0.0011, '#cfa49e'); if (st === 4) b.at(H.face([e[0], y - R * 0.13, e[2]], [r.s(0.1), -1, 0.06], [0, 0, 1]), () => Z.dancer(b, { R: R * k, ...V, pose: i % 2 }, r)); else b.at(H.face([e[0], y - 0.02, e[2]], [0, -1, 0.05]), () => X.fuchsiaBud(b, 0.036, V.tutu[0], V.tutu[1])); } }
      leaves(b, main, { n: 6, per: 2, L: 0.056, W: 0.0185, prof: P.egg, t0: 0.1, t1: 0.56, g: G.sage, tilt: 1.05, bend: 0.4, saw: 0.08, nu: 7 }, r); basal(b, st === 2 ? 6 : 11, { L: 0.085, W: 0.024, tilt: 0.95, g: G.sage, rad: 0.012, prof: P.egg, saw: 0.08 }, r);
    },
  },
  {
    id: 'balloon', zh: '熱氣球花', en: 'Sky Balloon', la: 'Platycodon aeronauta', lang: '跟我去遠一點的地方', hours: 10, base: 'platycodon', cond: { decor: 'airballoon' }, need: 5, tone: '#d9e3f3',
    riddle: '愛鼓著臉的那朵花，一直很羨慕能飛上天的大傢伙。讓它們當鄰居看看。', how: '在熱氣球旁照料盛開的桔梗',
    desc: '晴天的早上，它們會拉緊小繩子，想飛又捨不得走。籃子裡放著要帶去給雲的花。',
    seed: { type: 'flat', c: '#8fa3c4', c2: '#dfe6f2', n: 6, s: 0.62 }, sprout: { type: 'dicot', g: G.blue, prof: P.egg, saw: 0.1 },
    build(b, st, r) {
      const Q = [[0.0, -0.05, 0.27, ['#e9a9ae', '#fbeee2'], 0.062, 0], [-0.105, 0.0, 0.17, ['#a9c3e2', '#f3f1ea'], 0.053, PAT.stars * 0], [0.108, 0.005, 0.2, ['#f2cd92', '#fdf3e0'], 0.054, 0], [-0.03, 0.09, 0.09, ['#b9d2b4', '#f6f3e6'], 0.042, 0], [0.075, 0.095, 0.115, ['#c9b3de', '#f5eef3'], 0.038, 0]], n = st === 2 ? 4 : 5;
      for (let i = 0; i < n; i++) { const [x, z, h, c, R] = Q[i], L = (st === 2 ? h * 0.62 + 0.03 : st === 3 ? h * 0.9 : h) + 0.02, a = Math.atan2(z, x), p = path({ x: x * 0.35, z: z * 0.35, L: Math.hypot(L, Math.hypot(x, z) * 0.65), az: a, th0: Math.atan2(Math.hypot(x, z) * 0.65, L) * 1.25, arch: -0.35, wob: 0.2, n: 8 }); stem(b, p, 0.0046, 0.0026, [G.blue[0], G.blue[1]], 5); leaves(b, p, { n: st === 2 ? 4 : 5, per: 2, L: 0.056, W: 0.0165, prof: P.egg, t0: 0.12, t1: 0.92, taper: 0.55, g: G.blue, saw: 0.1, tilt: 0.95, bend: 0.4, nu: 9, dec: PI / 2 }, r); if (st < 3) continue; const q = p.at(1);
        if (st === 3) b.at(p.fr(1), () => Z.hotAir(b, R * 0.9, { c, open: 0 }, r)); else { b.at(M(T(q[0], q[1] - 0.003, q[2]), RZ(-x * 0.55), RX(0.04), RY(i * 0.4)), () => Z.hotAir(b, R, { c }, r)); if (i < 3) b.at(M(T(q[0] + R * 0.24, q[1] + R * 0.1, q[2]), RY(-0.2)), () => tendril(b, T(0, 0, 0), 0.03, '#cbb596', 1.6)); } }
      if (st === 4) { b.at(T(-0.13, 0.385, -0.05), () => Z.cloud(b, 0.044, '#f3f4f7')); b.at(T(0.14, 0.42, -0.055), () => Z.cloud(b, 0.036, '#f6f3f4')); for (const [x, y] of [[-0.13, 0.385], [0.14, 0.42]]) thread(b, [[x, y - 0.006, -0.052], [x * 0.35, 0.05, -0.04]], 0.0006, '#dfe3e6'); }
    },
  },
  {
    id: 'snowcrystal', zh: '雪晶花', en: 'Snow Crystal', la: 'Galanthus crystallinus', lang: '世上沒有第二個你', hours: 9, base: 'snowdrop', cond: { weather: ['snow'], phase: ['night'] }, need: 4, tone: '#e1ebf4',
    riddle: '雪夜裡最安靜的時刻，低頭的小白花會把落下來的那一片，留在自己身上。', how: '下雪的夜晚，照料盛開的雪花蓮',
    desc: '每一朵都是六角形，卻沒有兩朵一模一樣。它不會融化，只是有時候會害羞地閃一下。',
    seed: { type: 'star', c: '#cfe0ee', c2: '#ffffff', n: 4, s: 0.9, glow: 0.25 }, sprout: { type: 'spear', g: G.grey, tint: '#dbe6ec', n: 3, s: 0.85 },
    build(b, st, r) {
      blade(b, st === 2 ? 11 : 15, { L: st === 2 ? 0.17 : 0.19, W: 0.0072, tilt: 0.28, bend: 0.95, bendP: 2, g: ['#8fa9a6', '#c3d6d4'], ce: '#f3f8fa', rad: 0.045, nu: 7, nv: 2, cup: 0.5 }, r); b.set({ pat: 0, trans: 0.4 }, () => { for (let i = 0; i < 9; i++) { const a = i * GOLDEN, q = 0.05 + 0.11 * Math.sqrt(i / 9); b.ball(Math.cos(a) * q, 0.002, Math.sin(a) * q, 0.013 + 0.009 * ((i * 5) % 3) / 2, '#eef3f7', { nu: 4, nv: 9, sy: 0.4, c2: '#ffffff' }); } }); if (st < 3) return;
      [[0.0, -0.03, 0.42, 1.6, 0.064, 0], [-0.08, 0.0, 0.33, 2.8, 0.055, 1], [0.082, 0.0, 0.35, 0.35, 0.056, 2], [-0.035, 0.07, 0.22, 2.2, 0.046, 2], [0.06, 0.075, 0.25, 0.9, 0.044, 0], [0.13, -0.05, 0.23, 0.1, 0.036, 1], [-0.13, -0.05, 0.24, 3.0, 0.038, 0]].forEach(([x, z, L, az, R, v], i) => { const p = path({ x: x * 0.4, z: z * 0.4, L: L * (st === 3 ? 0.82 : 1), az, th0: 0.05 + 0.2 * (i > 0), arch: 0.08, n: 8 }); stem(b, p, 0.0034, 0.0022, ['#a3bab8', '#dbe6ee'], 5); const q = p.at(1); if (st === 4) { b.at(H.face(q, [q[0] * 1.2 + r.s(0.1), 0.28, 1]), () => { b.at(T(0, 0, 0), () => Z.snowCrystal(b, R, { v, c: ['#d3e3f1', '#dde4f3', '#d6e9ec'][v] })); b.set({ trans: 0.4 }, () => { for (const s of [2.4, -2.4]) b.petal({ phi: PI + s * 0.2, L: R * 0.62, W: R * 0.11, prof: P.lance, tilt: 1.75, bend: 0.4, y0: -R * 0.08, c0: '#a9c0bd', c1: '#dfeaec', nu: 4, nv: 2, pat: 0 }); }); });
          if (i < 4) b.set({ pat: 0, trans: 0.7, glow: 0.1 }, () => { for (const s of [-0.5, 0.45]) { const x2 = q[0] + s * R, y2 = q[1] - R * 1.05; thread(b, [[x2, q[1] - R * 0.72, q[2]], [x2, y2, q[2]]], 0.0005, '#e6eef4'); b.ball(x2, y2 - 0.004, q[2], 0.0034, '#eaf3fa', { nu: 3, nv: 6, sy: 1.8, c2: '#ffffff' }); } }); }
        else b.at(p.fr(1), () => { b.set({ pat: 0, trans: 0.7, glow: 0.08 }, () => b.lathe([[0.0001, 0], [0.3, 0.16], [0.36, 0.62], [0.0001, 1.0]].map(([a, h]) => [a * R * 0.62, h * R * 1.25]), 6, (t) => mix('#cfdff0', '#ffffff', t), { hard: true })); b.set({ trans: 0.4 }, () => b.ring(3, { L: R * 0.75, W: R * 0.14, prof: P.lance, tilt: 0.6, bend: -0.5, c0: '#a3bab8', c1: '#dbe6ea', nu: 4, nv: 2, pat: 0 })); }); });
    },
  },
  {
    id: 'crescent', zh: '月牙花', en: 'Crescent Bloom', la: 'Selenicereus lunula', lang: '月亮也有想休息的晚上', hours: 11, base: 'queennight', cond: { phase: ['night'], decor: 'lantern' }, need: 5, tone: '#e9e3f3',
    riddle: '只在夜裡開的那位小姐，遇見了花圃裡的小月亮。那一晚，天上的月亮就下來坐了一會兒。', how: '夜裡，在月光提燈旁照料盛開的曇花',
    desc: '月牙彎彎的，剛好可以抱住一朵小小的曇花。夜深的時候會自己亮起來，替晚睡的人留一盞燈。',
    seed: { type: 'star', c: '#eccf92', c2: '#fdf2cf', n: 4, s: 0.95, glow: 0.35 }, sprout: { type: 'spear', g: G.blue, tint: '#ece0ba', n: 3, s: 0.95 },
    build(b, st, r) {
      const g = ['#6f8a95', '#b3c7cf']; basal(b, st === 2 ? 9 : 12, { L: st === 2 ? 0.16 : 0.15, W: 0.0135, prof: P.lance, tilt: 0.62, bend: 0.55, g, rad: 0.018, ce: '#eef3f3' }, r); if (st < 3) return;
      [[-0.02, -0.03, 0.47, 3.0, 0.066, 1.7], [0.02, -0.03, 0.43, 0.15, 0.06, 1.75], [0.0, 0.02, 0.34, 1.9, 0.054, 1.75], [0.035, 0.03, 0.25, 0.5, 0.042, 1.7], [-0.035, 0.03, 0.24, 2.7, 0.04, 1.7]].forEach(([x, z, L, az, R, ar], i) => { const p = path({ x: x * 0.6, z: z * 0.6, L: L * (st === 3 ? 0.85 : 1), az, th0: 0.02, arch: ar, archP: 2.6, n: 13 }); stem(b, p, 0.0044, 0.0018, [g[0], '#d8c48c'], 6); leaves(b, p, { n: 4, L: 0.06, W: 0.0092, prof: P.lance, t0: 0.2, t1: 0.68, taper: 0.7, g, tilt: 0.75, bend: 0.55 }, r); const e = p.at(1), y = e[1] - R * 0.55; thread(b, [e, [e[0], y, e[2]]], 0.0008, Z.GOLD);
        if (st === 4) { const cy = y - R * 0.86; b.at(M(Z.stand([e[0], cy, e[2]], [e[0] * 0.8, 0.02, 1]), RZ(-0.1 + r.s(0.12))), () => { Z.crescent(b, R); b.at(M(T(R * 0.2, R * 0.12, R * 0.06), RX(PI / 2)), () => Z.nightStar(b, R * 0.62, r)); const tp = [Math.cos(PI * 1.86) * R * 0.7, Math.sin(PI * 1.86) * R * 0.7]; [[tp[0] - R * 0.04, 0.62, 0.2], [tp[0] - R * 0.5, 0.98, 0.15]].forEach(([tx, dl, q], k) => { const y0 = k ? -R * 0.86 : tp[1]; thread(b, [[tx, y0, 0], [tx, y0 - R * dl * 0.6, 0]], 0.0006, Z.GOLD); b.at(T(tx, y0 - R * (dl * 0.6 + q), 0), () => b.set({ pat: 0, trans: 0.2, glow: 0.4 }, () => Z.foldStar(b, R * q, { c: '#f3d793' }))); }); }); }
        else { b.at(M(Z.stand([e[0], y - R * 0.5, e[2]], [e[0] * 0.8, 0.02, 1])), () => { Z.crescent(b, R * 0.6, { glow: 0.15, c: '#d9cf9f', c2: '#f0ecc9', pat: 0 }); b.at(M(T(R * 0.1, -R * 0.02, 0), RZ(0.12)), () => spearBud(b, { R: R * 0.13, H: R * 0.66, c: '#fbf6e2', g: G.blue })); }); } });
    },
  },
  {
    id: 'fairyslipper', zh: '仙履蘭', en: "Fairy's Slipper", la: 'Paphiopedilum fatuae', lang: '午夜以後，魔法還在', hours: 12, base: 'beeorchid', cond: { decor: 'fairyring' }, need: 5, tone: '#f1dcd8',
    riddle: '會假扮成小蜜蜂的那朵花，在蘑菇圈裡跳了一整晚的舞，還掉了一隻鞋。', how: '在精靈蘑菇圈旁照料盛開的蜂蘭',
    desc: '玫瑰金的小鞋子繫著蝴蝶結，尺寸剛好是仙女的腳。早上如果鞋裡有露水，表示她昨晚回來過。',
    seed: { type: 'pearl', c: '#dba79a', c2: '#f9e6dc', n: 5, s: 0.72, glow: -0.4 }, sprout: { type: 'spear', g: G.deep, tint: '#d3a59c', n: 3, s: 0.95 },
    build(b, st, r) {
      const n = st === 2 ? 6 : 8; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.8; b.at(T(Math.cos(a) * 0.012, 0, Math.sin(a) * 0.012), () => leaf(b, { phi: a, L: 0.165 * (1 - 0.05 * i) * (st === 2 ? 0.85 : 1), W: 0.021, prof: P.strap, tilt: 0.78 + 0.05 * (i % 3), bend: 0.62, bendP: 1.6, cup: 0.35, g: [vary(G.deep[0], r), vary(G.mint[1], r)], pat: PAT.check, nu: 9, nv: 4 })); } if (st < 3) return;
      const V = [{ dorsal: ['#c9879c', '#fbeef0', '#a8607c'], petal: ['#cf9aa0', '#f0d3cc', '#a8607c'], pouch: ['#cf9282', '#f3cdbd'], bow: '#f3cdd4' }, { dorsal: ['#b8c49a', '#fbf8ea', '#8f9f6a'], petal: ['#d9c08a', '#f6e9c6', '#a98a4e'], pouch: ['#d3a45e', '#f6dda6'], bow: '#f7ead0' }, { dorsal: ['#a593c4', '#f2ecf8', '#7f6ba5'], petal: ['#b9a6d0', '#e9def0', '#7f6ba5'], pouch: ['#ab93c2', '#e0d0ea'], bow: '#e3d6f0' }];
      [[0.0, -0.02, 0.36, 1.6, 0.088], [-0.03, 0.01, 0.28, 2.7, 0.076], [0.03, 0.01, 0.29, 0.45, 0.077], [0.005, 0.045, 0.17, 1.5, 0.06]].forEach(([x, z, L, az, R], i) => { const p = path({ x, z, L: L * (st === 3 ? 0.82 : 1), az, th0: 0.05 + 0.24 * (i === 1 || i === 2), arch: 0.12, wob: 0.15, n: 9 }); stem(b, p, 0.0044, 0.0033, ['#8f7a6e', '#b99a92'], 6); const e = p.at(1), v = V[i === 3 ? 0 : i]; b.at(p.fr(0.93), () => b.petal({ L: 0.032, W: 0.01, prof: P.egg, tilt: 0.45, bend: -0.2, cup: 0.6, c0: G.sage[0], c1: G.mint[1], nu: 5, nv: 4, pat: 0 }));
        if (st === 4) b.at(H.face([e[0], e[1] + R * 0.02, e[2] + 0.004], [e[0] * 1.6, 0.1, 1]), () => Z.slipperOrchid(b, { R, ...v, turn: [0.95, 0.85, -0.85, -0.95][i] }, r)); else b.at(p.fr(1), () => bud(b, { R: R * 0.25, H: R * 0.66, c: mix(v.dorsal[0], v.dorsal[1], 0.4), g: G.sage, sepal: 0.45 })); });
    },
  },
  {
    id: 'crowndaisy', zh: '皇冠雛菊', en: 'Crown Daisy', la: 'Bellis coronaria', lang: '普通的日子也值得加冕', hours: 8, base: 'daisy', cond: { full: 8 }, need: 3, tone: '#f7efd9',
    riddle: '最平凡的小白花，如果有一整圃的朋友陪它一起開，就會選出一位小國王。', how: '同一座花圃裡同時盛開 8 株雛菊，繼續照料其中一株',
    desc: '別看它小，它可是投票選出來的國王。政見只有一條：每個人都要記得曬太陽。',
    seed: { type: 'pearl', c: '#dcb878', c2: '#fbeec8', n: 5, s: 0.7, glow: -0.7 }, sprout: { type: 'rosette', g: G.sage, n: 6 },
    build(b, st, r) {
      basal(b, st === 2 ? 10 : 15, { L: 0.075, W: 0.017, prof: P.spoon, tilt: 1.12, bend: 0.4, g: G.sage, saw: 0.08 }, r); if (st < 3) return; clump(b, st, r, { n: 7, h: 0.32, rad: 0.045, lean: 0.62, fall: 0.35, arch: 0.18, c: [G.sage[0], G.mint[1]], r0: 0.0038, r1: 0.003, wob: 0.6, a0: 0.9 }, (p, i) => { leaves(b, p, { n: 2, L: 0.036, W: 0.009, prof: P.spoon, t0: 0.15, t1: 0.45, g: G.sage, tilt: 0.8, bend: 0.4 }, r); const R = [0.066, 0.056, 0.058, 0.052, 0.054, 0.05, 0.048][i];
        if (st === 4) b.at(toward(p, r, { u: 0.95, f: 0.8, o: 0.6 }), () => { const pk = i % 3 === 1 ? ['#f3c9cf', '#fdf3f0'] : i % 3 === 2 ? ['#f6e6c4', '#fffaf0'] : ['#f3ead8', '#fffef9']; H.rays(b, [{ n: 21, L: R, W: R * 0.125, prof: P.strap, tilt: 1.42, bend: 0.12, r0: R * 0.2, c0: pk[0], c1: pk[1], ce: Z.GOLD, ew: 0.62, margin: Z.GOLD2, marginA: 0.6, nu: 6, nv: 2, pat: PAT.para }, { n: 17, phi: 0.15, L: R * 0.84, W: R * 0.12, prof: P.strap, tilt: 1.16, bend: 0.1, r0: R * 0.18, y0: R * 0.03, c0: pk[0], c1: pk[1], ce: Z.GOLD, ew: 0.62, nu: 5, nv: 2, pat: PAT.para }], r); K.disc(b, { n: 40, r: R * 0.27, c0: '#e6b95e', c1: '#f5dc92', dome: 0.45 }); b.at(M(T(R * 0.64, R * 0.2, 0), RZ(-PI / 2 + 0.32)), () => Z.crown(b, R * 0.3, { h: 1.05 })); sepals(b, { n: 8, L: R * 0.4, W: R * 0.09, tilt: 1.55, y0: -R * 0.07, r0: R * 0.1 }); });
        else b.at(p.fr(1), () => { K.buttonBud(b, { R: R * 0.3, c: '#fbf3e2', g: G.sage }); b.at(T(0, R * 0.38, 0), () => Z.crown(b, R * 0.17, { h: 1.1 })); }); });
    },
  },
  {
    id: 'physalis', zh: '酸漿燈籠', en: 'Lantern Berry', la: 'Physalis lucerna', lang: '留一盞燈，等你回家', hours: 10, base: 'calendula', cond: { phase: ['dusk'], decor: 'streetlamp' }, need: 5, tone: '#f6d9bd',
    riddle: '黃昏的街燈剛亮，橘色的小花也想幫忙，於是學著把自己折成了燈籠。', how: '黃昏，在街燈旁照料盛開的金盞花',
    desc: '紙一樣薄的燈籠裡住著一顆亮亮的果子。等燈籠只剩下葉脈，光反而更清楚了。',
    seed: { type: 'flat', c: '#e0a468', c2: '#f8ddb4', n: 6, s: 0.62 }, sprout: { type: 'dicot', g: G.sage, prof: P.egg, s: 1.05 },
    build(b, st, r) {
      const lf = (f, L, k) => b.at(f, () => b.at(RZ(-0.9), () => { const q = path({ L: L * 0.3, n: 3 }); stem(b, q, 0.0019, 0.0015, G.olive[0], 4); b.at(q.fr(1), () => leaf(b, { L, W: L * 0.33, prof: P.egg, tilt: 0.18, bend: 0.45, teeth: 0.05, teethN: 4, ruf: 0.03, g: [vary(G.olive[0], r), vary(G.sage[1], r)], nu: 10, nv: 6 })); void k; }));
      const A = [[0.0, -0.02, 0.44, 2.75, 1.05, 0.06], [0.01, -0.02, 0.42, 0.35, 1.1, 0.08], [0.0, 0.02, 0.3, 1.75, 1.1, 0.12], [-0.01, 0.0, 0.27, 3.6, 0.95, 0.3], [0.012, 0.0, 0.26, -0.5, 0.95, 0.3]], n = st === 2 ? 3 : 5;
      for (let i = 0; i < n; i++) { const [x, z, L, az, ar, th] = A[i], p = path({ x, z, L: L * HK[st], az, th0: th, arch: ar, archP: 2, wob: 0.15, n: 11 }); stem(b, p, 0.0056, 0.003, ['#a7905c', G.olive[1]], 6); const m = i < 2 ? 5 : i === 2 ? 4 : 3; for (let j = 0; j < m; j++) { const t = lerp(0.24, 0.98, j / (m - 1)), sd = j % 2 ? 1 : -1; lf(M(T(...p.at(t)), RY(-az + sd * 1.15)), lerp(0.095, 0.062, t), j); if (st < 3 || (i > 2 && j === 0)) continue; const q = p.at(t), R = lerp(0.034, 0.024, j / (m - 1)) * (st === 3 ? 0.6 : 1), net = st === 4 && (i * 3 + j * 2) % 5 === 1, V = st === 3 ? ['#c3cf9a', '#e3e6bd'] : [['#e89a5e', '#f6cf98'], ['#eeb074', '#f9dfae'], ['#e58d6a', '#f5c29f']][(i + j) % 3]; if (net) V[0] = '#d8b98a', V[1] = '#efdcb4';
          b.at(nod(b, q, az - sd * 0.9, 0.032, G.olive[1], { w: 0.0014, rise: 0.35, out: 0.75, drop: 0.7, lean: 0.12, dz: 0.12 }), () => Z.lantern(b, { R, c: V[0], c2: V[1], net, glow: st === 3 ? 0.04 : 0.26 })); }
        if (st === 4 && i < 3) b.at(H.face(p.at(1), [Math.cos(az) * 0.6, 0.5, 1]), () => { b.set({ trans: 0.5 }, () => b.ring(5, { L: 0.017, W: 0.0095, prof: P.egg, tilt: 1.3, c0: '#eef0cf', c1: '#fffdf4', nu: 4, nv: 4, pat: 0 })); for (let k = 0; k < 5; k++) bead(b, Math.cos(k * 1.26) * 0.003, 0.004, Math.sin(k * 1.26) * 0.003, 0.0013, '#e6bf62'); }); }
    },
  },
  {
    id: 'parasol', zh: '雨傘花', en: 'Parasol Flower', la: 'Hydrangea umbraculum', lang: '下雨的時候，我有兩把傘', hours: 10, base: 'hydrangea', cond: { weather: ['rain'], decor: 'mushhouse' }, need: 5, tone: '#d5e2ee',
    riddle: '雨越下越大，蘑菇小屋的房客出不了門。愛雨的繡球花，替大家撐起了傘。', how: '下雨天，在蘑菇小屋旁照料盛開的繡球花',
    desc: '開花就是撐傘，謝花就是收傘。傘緣掛著的雨滴會叮叮噹噹地響，像是有人在輕輕敲門。',
    seed: { type: 'hook', c: '#8fa3b5', c2: '#dfe8ee', n: 5, s: 0.85 }, sprout: { type: 'dicot', g: G.deep, prof: P.egg, saw: 0.14 },
    build(b, st, r) {
      const n = st === 2 ? 4 : 5, Q = [[0.0, -0.035, 0.4, ['#e9b3bd', '#fbeee9'], 0.1, 0], [-0.1, 0.0, 0.29, ['#a9c6dc', '#f1f3ee'], 0.085, PAT.gingham], [0.105, 0.0, 0.31, ['#c9b5dc', '#f5eff4'], 0.086, 0], [0.035, 0.085, 0.175, ['#f1d08f', '#fdf6e2'], 0.064, 0], [-0.06, 0.08, 0.13, ['#b7d3bb', '#f5f5e8'], 0.05, 0]];
      for (let i = 0; i < n; i++) { const [x, z, L, c, R, pt] = Q[i], D = Math.hypot(x, z), p = path({ x: x * 0.3, z: z * 0.3, L: (L + 0.02) * (st === 2 ? 0.55 : st === 3 ? 0.84 : 1), az: Math.atan2(z, x), th0: 0.06 + (D * 0.7) / L * 1.3, arch: -0.3, wob: 0.2, n: 9 }); stem(b, p, 0.0056, 0.0034, [G.deep[0], '#c2a678'], 6); const m = st === 2 ? 3 : i < 3 ? 3 : 1; for (let j = 0; j < m; j++) for (const s of [0, 1]) b.at(p.fr(lerp(0.14, st === 2 ? 0.98 : 0.56, m > 1 ? j / (m - 1) : 0), (j * PI) / 2 + s * PI + i), () => leaf(b, { L: 0.084 * lerp(1.05, 0.75, j / 3), W: 0.0275, prof: P.egg, saw: 0.13, tilt: 1.08, bend: 0.42, cup: 0.2, g: [vary(G.deep[0], r), vary(G.sage[1], r)], nu: 10, nv: 4 })); if (st < 3) continue; const e = p.at(1), tl = [-x * 1.7, z ? 0.2 : 0.12];
        if (st === 3) b.at(p.fr(1), () => b.at(T(0, -0.004, 0), () => Z.parasol(b, R * 0.62, { c, closed: true }))); else b.at(M(T(...e), RZ(tl[0]), RX(tl[1]), RY(i * 0.35)), () => { Z.parasol(b, R, { c, pat: pt || 1 }); for (let g = 0; g < 8; g += i < 3 ? 1 : 2) { const a = (g / 8) * TAU, dl = R * (0.16 + 0.14 * (g % 3)), X1 = Math.cos(a) * R * 1.01, Z1 = -Math.sin(a) * R * 1.01; thread(b, [[X1, 0, Z1], [X1, -dl, Z1]], 0.0005, '#e6e0d2'); Z.drop(b, X1, -dl - R * 0.06, Z1, R * 0.042); } }); }
      if (st > 2) onSphere(st === 3 ? 14 : 22, ([x, y, z], i) => { const R = 0.034; b.at(H.face([x * R - 0.004, 0.034 + y * R, 0.098 + z * R], [x, y + 0.1, z]), () => floret(b, { R: 0.0135 * (st === 3 ? 0.7 : 1), n: 4, c: st === 3 ? '#cbd8b4' : ['#a9bfe0', '#c3b7e2', '#e3bcd3'][i % 3], eye: '#f6efd6', tilt: 1.25 })); }, { y0: -0.35, y1: 1 });
    },
  },
  {
    id: 'ghostpipe', zh: '水晶蘭', en: 'Ghost Pipe', la: 'Monotropa crystallina', lang: '安靜，也是一種陪伴', hours: 11, secret: { stat: 'wipe', n: 12 }, tone: '#e4e9ee',
    riddle: '花房裡的葉子蒙了灰。一片一片替它們擦乾淨的人，會遇見森林裡最透明的那位居民。', how: '在玻璃花房裡替花擦葉片，累計 12 次',
    letter: '擦亮的葉子上映出一個小小的影子——它留下了一把透明的種子，連聲音都是透明的。',
    desc: '沒有葉綠素，也不需要陽光，靠著和蘑菇當好朋友過日子。它低著頭，是因為在聽你說話。',
    seed: { type: 'pearl', c: '#dfe6ec', c2: '#ffffff', n: 7, s: 0.6, glow: -0.35 }, sprout: { type: 'spear', g: ['#d5dde3', '#f6f8fa'], n: 4, s: 0.8 },
    build(b, st, r) {
      b.set({ pat: PAT.foliage, trans: 0.1 }, () => { for (let i = 0; i < 9; i++) { const a = i * GOLDEN, q = 0.115 * Math.sqrt(i / 9); b.ball(Math.cos(a) * q, -0.004, Math.sin(a) * q, 0.034 - 0.012 * (i / 9), vary(G.sage[0], r), { nu: 5, nv: 9, sy: 0.62, c2: G.mint[1] }); } }); for (let i = 0; i < 26; i++) { const a = i * GOLDEN, q = 0.12 * Math.sqrt((i + 0.5) / 26); b.at(M(T(Math.cos(a) * q, 0.014, Math.sin(a) * q), RY(a)), () => b.petal({ L: 0.024, W: 0.0035, prof: P.lance, tilt: 0.5, bend: 0.3, c0: G.sage[0], c1: G.lime[1], nu: 3, nv: 2 })); }
      const V = [['#cfd9e1', '#eef3f6', '#ffffff'], ['#e6cfd4', '#f8e9ea', '#fffafa'], ['#cdd3e6', '#ebeef8', '#ffffff']], n = st === 2 ? 6 : 11; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 1.1, k = Math.sqrt((i + 0.1) / 11), L = lerp(0.34, 0.17, k) * (st === 2 ? 0.42 : st === 3 ? 0.78 : 1), az = i % 2 ? 0.35 + r.s(0.5) : 2.8 + r.s(0.5), p = path({ x: Math.cos(a) * 0.085 * k, z: Math.sin(a) * 0.085 * k, L, az, th0: 0.05 + 0.12 * k, arch: st === 4 ? 2.35 : 2.95, archP: 6.5, n: 16 }); Z.ghostPipe(b, p, { R: 0.0155 * lerp(1.1, 0.85, k), c: V[i % 5 === 2 ? 1 : i % 5 === 4 ? 2 : 0], open: st === 4, scales: st === 2 ? 4 : 7 }, r); }
      Z.toadstool(b, 0.105, 0.075, 0.032, 0.021, '#c9958f', '#e2b3a8'); Z.toadstool(b, 0.13, 0.045, 0.02, 0.014, '#c9a58f', '#e6c8ae'); if (st > 2) Z.toadstool(b, -0.115, 0.06, 0.026, 0.018, '#a9b5c4', '#d3dce4');
    },
  },
  {
    id: 'goldfish', zh: '金魚花', en: 'Goldfish Flower', la: 'Nematanthus carassius', lang: '記性不好，只記得開心的事', hours: 10, base: 'snapdragon', cond: { decor: 'pond' }, need: 5, tone: '#fbdcc7',
    riddle: '一張一合像在說話的那朵花，搬到池塘旁邊以後，學會了游泳。', how: '在錦鯉池塘旁照料盛開的金魚草',
    desc: '風一吹就甩著尾巴游來游去，但從來沒游出過花圃。數泡泡的時候，會忘記剛剛在煩什麼。',
    seed: { type: 'flat', c: '#ee9f72', c2: '#fce0c8', n: 6, s: 0.68, glow: -0.25 }, sprout: { type: 'dicot', g: G.mint, prof: P.leaf },
    build(b, st, r) {
      for (let i = 0; i < (st === 2 ? 7 : 10); i++) { const a = i * GOLDEN; b.at(T(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05), () => leaf(b, { phi: a, L: lerp(0.23, 0.13, i / 10) * (st === 2 ? 0.8 : 1), W: 0.0105, prof: P.strap, tilt: 0.14, bend: 0.5, ruf: 0.018, rufN: 2, tw: 0.35, g: [vary(G.mint[0], r), vary(G.mint[1], r)], nu: 12, nv: 4 })); }
      for (let i = 0; i < 7; i++) { const a = i * 2.1, q = 0.13 + 0.02 * (i % 2); b.set({ pat: PAT.stone }, () => b.ball(Math.cos(a) * q, 0.002, Math.sin(a) * q, 0.013 + 0.005 * (i % 3), ['#cfd5da', '#dccfc6', '#c7d3cc'][i % 3], { nu: 4, nv: 8, sy: 0.55 })); }
      const V = [['#eb9f78', '#fcebdb', '#fbd8c2'], ['#e98a80', '#fff3ea', '#fbd5cf'], ['#eec07c', '#fff5e2', '#fae5bf'], ['#f3efe9', '#fffaf4', '#f3cdbb'], ['#b9a5d3', '#f5eef6', '#e3d6f0']];
      [[0.0, -0.03, 0.47, 2.9, 1.5, 0.092, 1], [0.0, -0.03, 0.42, 0.2, 1.45, 0.088, -1], [0.02, 0.02, 0.33, 1.2, 1.3, 0.078, 1], [-0.02, 0.0, 0.27, 3.4, 1.5, 0.074, 1], [0.02, 0.0, 0.25, -0.3, 1.5, 0.07, -1]].forEach(([x, z, L, az, ar, s, hd], i) => { if (st === 2 && i > 3) return; const p = path({ x, z, L: L * HK[st], az, th0: 0.05, arch: ar, archP: 2.3, n: 11 }); stem(b, p, 0.0046, 0.0022, ['#8fae92', '#c3cf9d'], 5); leaves(b, p, { n: st === 2 ? 4 : 6, per: 2, L: 0.034, W: 0.0145, prof: P.egg, t0: 0.12, t1: 0.95, taper: 0.65, g: G.mint, tilt: 1.1, bend: 0.3, nu: 5, dec: PI / 2 }, r); if (st < 3) return; const e = p.at(1), y = e[1] - 0.012; thread(b, [e, [e[0], y, e[2]]], 0.0012, '#c3cf9d'); b.at(M(T(e[0], y, e[2]), RY(hd > 0 ? 0.25 + r.s(0.15) : PI - 0.25 + r.s(0.15)), RZ(0.06 + r.s(0.1))), () => { if (st === 4) { b.set({ trans: 0.2 }, () => b.ring(5, { L: s * 0.17, W: s * 0.06, prof: P.point, tilt: 1.9, bend: 0.5, y0: s * 0.02, c0: G.mint[0], c1: G.mint[1], nu: 3, nv: 2, pat: 0 })); Z.goldfish(b, s, { c: V[i] }, r); } else b.at(RX(PI), () => bud(b, { R: s * 0.17, H: s * 0.42, c: V[i][0], g: G.mint, sepal: 0.55 })); }); });
      if (st === 4) for (const [x, y, z, R] of [[-0.02, 0.4, 0.05, 0.009], [0.012, 0.44, 0.03, 0.006], [0.085, 0.24, 0.1, 0.0075], [-0.1, 0.22, 0.09, 0.006], [0.02, 0.13, 0.12, 0.008], [-0.015, 0.165, 0.12, 0.0055], [0.16, 0.36, 0.02, 0.006]]) Z.bubble(b, x, y, z, R);
    },
  },
  {
    id: 'crane', zh: '紙鶴花', en: 'Paper Crane', la: 'Strelitzia origami', lang: '每摺一隻，就許一個願', hours: 12, base: 'strelitzia', cond: { days: 7 }, need: 5, tone: '#f0dfe2',
    riddle: '像鳥一樣的花很想真的飛起來。來花園看它第七天的時候，它學會了摺自己。', how: '累計造訪花園 7 天以後，照料盛開的天堂鳥',
    desc: '每一道摺痕都壓得筆直。聽說湊滿一千隻可以許願，但它覺得，天天有人來就已經實現了。',
    seed: { type: 'star', c: '#e3b0b5', c2: '#fdf0ee', n: 5, s: 0.95 }, sprout: { type: 'spear', g: G.sage, n: 3, s: 1.05 },
    build(b, st, r) {
      const n = st === 2 ? 5 : 8; for (let i = 0; i < n; i++) { const a = [3.4, -0.3, 4.4, 5.2, 2.75, 0.35, 3.9, 5.7][i], L = lerp(0.3, 0.17, i / 8) * (st === 2 ? 0.72 : 1), p = path({ x: Math.cos(a) * 0.018, z: Math.sin(a) * 0.018, L: L * 0.62, az: a, th0: 0.16 + 0.04 * i, arch: 0.25, n: 4 }); b.set({ pat: 0 }, () => b.tube(p.pts, 0.0032, G.sage[0], 4)); b.at(p.fr(1), () => leaf(b, { L: L * 0.62, W: L * 0.15, prof: P.leaf, tilt: 0.12, bend: 0.12, fold: 0.85, g: [vary(G.deep[0], r), vary(G.mint[1], r)], pat: 0, nu: 4, nv: 2 })); } if (st < 3) return;
      const V = [{ c: '#dc8f96', c2: '#fbe9e4', pat: PAT.china, beak: '#e6b45e' }, { c: '#8fb0cf', c2: '#eef4f6', pat: PAT.gingham, beak: '#e6b45e' }, { c: '#e3ba72', c2: '#fdf3da', pat: PAT.scale, beak: '#d98a80' }, { c: '#a893c6', c2: '#f1eaf6', pat: PAT.stars, beak: '#e6b45e' }];
      [[0.0, -0.035, 0.4, 1.7, 0.125, -0.62], [-0.03, 0.0, 0.3, 2.75, 0.105, -0.8], [0.03, 0.0, 0.31, 0.35, 0.105, -2.35], [0.0, 0.03, 0.18, 1.5, 0.09, -0.55]].forEach(([x, z, L, az, s, yw], i) => { const p = path({ x, z, L: L * (st === 3 ? 0.84 : 1), az, th0: 0.05 + 0.26 * (i === 1 || i === 2), arch: 0.06, n: 8 }); stem(b, p, 0.005, 0.0036, [G.sage[0], '#cdb892'], 6); const e = p.at(1); b.at(p.fr(0.97), () => { for (const h of [0.5, 2.6, 4.7]) b.petal({ phi: h, L: s * 0.34, W: s * 0.1, prof: P.point, tilt: 0.7, bend: -0.1, fold: 0.7, c0: G.sage[0], c1: G.mint[1], nu: 2, nv: 2, pat: 0 }); }); b.at(M(T(...e), RY(yw), RZ(0.1)), () => { if (st === 4) Z.crane(b, s, { ...V[i], wing: [0.42, 0.34, 0.34, 0.38][i] }); else { const c = C(V[i].c), c2 = C(V[i].c2), q = s * 0.55; b.set({ pat: V[i].pat, trans: 0.3 }, () => { for (const k of [0, 1, 2, 3]) { const a0 = (k / 4) * TAU, a1 = ((k + 1) / 4) * TAU, v0 = b.count, i0 = b.idx.length, col = k % 2 ? c : c2; b.vert(0, 0, 0, col, 0, 0); b.vert(Math.cos(a0) * q * 0.26, q * 0.42, -Math.sin(a0) * q * 0.26, col, -1, 0.4); b.vert(Math.cos(a1) * q * 0.26, q * 0.42, -Math.sin(a1) * q * 0.26, col, 1, 0.4); b.vert(0, q * 1.25, 0, lighten(col, 0.2), 0, 1); b.tri(v0, v0 + 1, v0 + 2); b.tri(v0 + 1, v0 + 3, v0 + 2); b.smoothFrom(v0, i0); } }); } }); });
      if (st === 4) { const p = path({ x: 0.01, z: -0.05, L: 0.52, az: 0.25, th0: 0.12, arch: 1.5, archP: 2.2, n: 12 }); stem(b, p, 0.0038, 0.0018, [G.sage[0], Z.GOLD], 5); const e = p.at(1), ey = e[1]; thread(b, [e, [e[0], ey - 0.265, e[2]]], 0.0006, Z.GOLD); ['#eab0b6', '#f2cd92', '#b9d2b4', '#a9c3e2', '#c9b3de'].forEach((c, j) => { const y = ey - 0.045 - j * 0.052; b.at(M(T(e[0], y - 0.018, e[2]), RY(j * 0.9 + 0.3)), () => Z.crane(b, 0.034, { c, wing: 0.5 })); b.set({ pat: 0, glow: -0.8 }, () => b.ball(e[0], y + 0.008, e[2], 0.0026, '#fffaf0', { nu: 3, nv: 6 })); }); b.at(Z.stand([e[0], ey - 0.27, e[2]]), () => b.set({ pat: 0, glow: -0.8 }, () => Z.foldStar(b, 0.009, { c: Z.GOLD }))); }
    },
  },
  {
    id: 'constellation', zh: '星座花', en: 'Constellation Allium', la: 'Allium sidereum', lang: '抬頭的時候，我們看著同一片天空', hours: 12, base: 'allium', cond: { phase: ['night'], weather: ['sunny'], decor: 'telescope' }, need: 5, tone: '#d8d9ee',
    riddle: '晴朗的夜裡，圓圓的紫色花球透過黃銅鏡筒，第一次看清楚了自己的樣子。', how: '晴朗的夜裡，在黃銅望遠鏡旁照料盛開的大花蔥',
    desc: '每顆花球都是一片小宇宙，金線把星星連成只有你看得懂的圖案。許願的話，建議小聲一點。',
    seed: { type: 'star', c: '#a7a9d3', c2: '#f3e3b6', n: 5, s: 0.9, glow: 0.3 }, sprout: { type: 'spear', g: G.blue, tint: '#b9b3dc', n: 3 },
    build(b, st, r) {
      basal(b, st === 2 ? 7 : 9, { L: st === 2 ? 0.17 : 0.19, W: 0.0175, prof: P.strap, tilt: 0.55, bend: 0.7, bendP: 1.7, cup: 0.35, g: ['#5f7590', '#a3b7cb'], pat: PAT.stars, rad: 0.016, nu: 9, nv: 4 }, r); if (st < 3) return;
      const V = [{ core: ['#8a8cbd', '#c9c6e8'], st: ['#f7e0a2', '#fdf4d6', '#cfd9f3'] }, { core: ['#a58bbd', '#dfc8e6'], st: ['#f7d6c8', '#fdf4d6', '#f7e0a2'] }, { core: ['#84a5bf', '#bfdbe6'], st: ['#fdf4d6', '#d3e9f0', '#f7e0a2'] }], hp = [];
      [[0.0, -0.035, 0.4, 1.6, 0.074, 34], [-0.025, 0.0, 0.29, 2.72, 0.06, 28], [0.025, 0.0, 0.31, 0.42, 0.062, 28], [0.0, 0.035, 0.17, 1.5, 0.044, 20]].forEach(([x, z, L, az, R, n], i) => { const p = path({ x, z, L: L * (st === 3 ? 0.85 : 1), az, th0: 0.04 + 0.26 * (i === 1 || i === 2), arch: 0.04, n: 8 }); stem(b, p, 0.0052, 0.0038, ['#5f7590', '#a9b3cf'], 6); const e = p.at(1), v = V[i % 3]; if (st === 4) { const c = [e[0], e[1] + R * 0.5, e[2]]; hp.push([c, R]); b.at(M(T(...c), RY(i * 1.3), RZ(0.3)), () => Z.starSphere(b, R, n, v)); } else b.at(p.fr(1), () => { b.set({ pat: PAT.stars, trans: 0.5, glow: 0.14 }, () => b.ball(0, R * 0.3, 0, R * 0.42, v.core[0], { nu: 7, nv: 12, sy: 1.15, c2: v.core[1] })); b.set({ trans: 0.4 }, () => b.ring(3, { L: R * 1.1, W: R * 0.36, prof: P.egg, tilt: 0.75, bend: -0.7, wrap: 0.8, r0: R * 0.08, c0: '#a9b7c9', c1: '#e3e6f0', nu: 5, nv: 4, pat: PAT.para })); }); });
      if (st === 4) { const Q = [[-0.175, 0.22, 0.02], [-0.2, 0.33, 0.0], [-0.135, 0.43, -0.03], [-0.03, 0.5, -0.04], [0.085, 0.475, -0.04], [0.165, 0.41, -0.02], [0.2, 0.3, 0.0]]; gold(b, () => b.tube(Q, 0.0009, Z.GOLD2, 4)); Q.forEach((q, i) => b.at(Z.stand(q, [q[0] * 0.4, 0.05, 1]), () => b.set({ pat: 0, trans: 0.3, glow: 0.42 }, () => Z.foldStar(b, [0.011, 0.008, 0.013, 0.0095, 0.012, 0.0085, 0.011][i], { c: i % 2 ? '#fdf4d6' : '#f7dd98', a: i * 0.4 })))); }
    },
  },
  {
    id: 'forgetmenot', zh: '勿忘我', en: 'Forget-me-not', la: 'Myosotis epistola', lang: '你不在的時候，花園替你記得', hours: 8, secret: { away: 60 }, tone: '#d5e3f3',
    riddle: '有一封信，只寄給很久沒回家的人。別擔心，花園不會生氣，它只是想你了。', how: '離開花園兩天半以上再回來',
    letter: '門口的信箱塞著一封信：「你去好久喔。這是我們一起存的種子，下次早點回來。——花園裡的大家」',
    desc: '小小的藍花擠在一起，像是有好多話想說。信封裡沒有寫字，但你一打開就懂了。',
    seed: { type: 'pearl', c: '#8fa9cf', c2: '#dfe9f5', n: 8, s: 0.55 }, sprout: { type: 'dicot', g: G.sage, prof: P.spoon },
    build(b, st, r) {
      basal(b, st === 2 ? 11 : 14, { L: 0.088, W: 0.0165, prof: P.spoon, tilt: 1.0, bend: 0.45, cup: 0.25, g: G.sage, rad: 0.018 }, r); clump(b, st, r, { n: st === 2 ? 5 : 9, h: 0.27, rad: 0.05, lean: 0.75, fall: 0.35, arch: 0.25, c: [G.sage[0], G.mint[1]], r0: 0.0034, r1: 0.0022, wob: 0.5, a0: 0.5 }, (p, i) => {
        leaves(b, p, { n: st === 2 ? 4 : 5, L: 0.05, W: 0.0095, prof: P.leaf, t0: 0.12, t1: st === 2 ? 0.95 : 0.72, taper: 0.7, g: G.sage, tilt: 0.85, bend: 0.4 }, r); if (st < 3) return; const e = p.at(1), m = st === 3 ? 7 : 12, V = [['#9db8e0', '#c5d8f0'], ['#a9c3e6', '#d3e2f5'], ['#b3b3e2', '#d9d6f2'], ['#eab9cb', '#f8dde4']][i % 7 === 3 ? 3 : i % 7 === 5 ? 2 : i % 2];
        onSphere(m, ([x, y, z], j) => { const R = st === 3 ? 0.019 : 0.031, q = [e[0] + x * R * 1.12, e[1] + 0.004 + y * R * 0.62, e[2] + z * R * 1.05], tt = [x, y * 0.8 + 0.35, z + 0.45]; thread(b, [[e[0], e[1] - 0.012, e[2]], q], 0.0009, G.sage[1]); if (st === 3 || (j > m - 3 && i % 2)) b.set({ pat: 0, trans: 0.2 }, () => b.ball(q[0], q[1], q[2], 0.0042, j % 2 ? V[0] : '#dcb6cf', { nu: 3, nv: 6, sy: 1.2, c2: V[1] })); else b.at(H.face(q, tt), () => { const s = 0.0135 * (1 + r.s(0.12)); b.set({ trans: 0.45 }, () => b.ring(5, { L: s, W: s * 0.52, prof: P.round, tilt: 1.42, bend: 0.05, cup: 0.12, r0: s * 0.1, c0: V[0], c1: V[1], nu: 3, nv: 4, pat: 1 })); b.ring(5, { phi: 0.0, L: s * 0.34, W: s * 0.12, prof: P.round, tilt: 1.3, y0: s * 0.05, r0: s * 0.06, c0: '#fffdf5', c1: '#ffffff', nu: 2, nv: 2, pat: 0 }); bead(b, 0, s * 0.09, 0, s * 0.17, '#f3cf6c', 0.7); }); }, { y0: -0.35, y1: 1 }); });
      if (st > 2) b.at(M(T(0.088, 0.031, 0.098), RY(-0.34), RX(-0.3), RZ(-0.09)), () => Z.envelope(b, 0.088, 0.06, '#f3e4cf')); if (st === 4) b.at(M(T(-0.115, 0.004, 0.092), RY(0.7), RX(-PI / 2 + 0.06)), () => Z.envelope(b, 0.05, 0.035, '#d9e3f0', { sealC: '#c9a0c4' }));
    },
  },
];
const gold = Z.gold;
