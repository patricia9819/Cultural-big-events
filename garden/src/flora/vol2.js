// 第二輯：戶外花圃「鄰居配種」雜交花卉（18 種）
import * as K from './kit.js';
import * as H from './heads.js';
import { toward, nod, obelisk, vine, azOf, spike } from './parts.js';
const { P, PAT, G, C, mix, lighten, darken, vary, TAU, PI, GOLDEN, lerp, smooth, M, T, RX, RY, RZ, S, path, stem, leaf, leaves, basal, blade, compound, palmate, feathery, tendril, disc, stamens, sepals, bud, spearBud, buttonBud, greenBall, floret, onSphere, clump, bead, thread, bell, HK } = K;

// 圓滾滾、剛鬆開一點點的花苞（芍藥、山茶、大理花）
const ballBud = (b, R, c, g, r) => { b.set({ trans: 0.35 }, () => { for (let i = 0; i < 6; i++) b.petal({ phi: i * GOLDEN, L: R * 2.1, W: R * 0.95, prof: P.round, tilt: 1.02, bend: -1.55, bendP: 0.75, wrap: 0.9, r0: R * 0.12, y0: R * 0.02 * i, c0: darken(c, 0.12), c1: lighten(C(c), 0.08 + i * 0.02), nu: 6, nv: 4, pat: 1 }); }); sepals(b, { n: 5, L: R * 1.25, W: R * 0.5, prof: P.round, tilt: 1.2, bend: -1.1, wrap: 0.6, y0: -R * 0.04, c0: g[0], c1: g[1], nu: 4, nv: 4 }); };

export const VOL2 = [
  {
    id: 'ranunculus', zh: '洋牡丹', en: 'Ranunculus', la: 'Ranunculus asiaticus', lang: '受歡迎、充滿魅力', hours: 6, par: ['rose', 'calendula'], tone: '#f6d6c6',
    desc: '上百片薄如宣紙的花瓣，一層一層捲成小圓球。慢慢看，你會忘記自己原本在煩什麼。',
    seed: { type: 'tuber', c: '#a5866c', c2: '#cdb193', s: 0.95 }, sprout: { type: 'rosette', n: 5, g: G.mint, prof: P.fanSoft, saw: 0.2 },
    build(b, st, r) {
      basal(b, st === 2 ? 10 : 13, { L: 0.105, W: 0.03, prof: P.fan, flatTip: true, teeth: 0.34, teethN: 5, nu: 5, nv: 8, tilt: 0.86, bend: 0.5, g: G.mint, lk: (k) => 1 - 0.3 * k }, r);
      if (st > 2) clump(b, st, r, { n: 5, h: 0.31, rad: 0.055, lean: 0.55, wob: 0.4, c: [G.mint[0], G.lime[1]], r0: 0.0046, r1: 0.0038 }, (p, i) => {
        b.at(p.fr(0.5), () => { for (const s of [0, 2.4]) leaf(b, { phi: s + i, L: 0.05, W: 0.012, prof: P.fan, flatTip: true, teeth: 0.4, teethN: 3, nv: 6, tilt: 0.7, bend: 0.4, g: G.mint }); });
        const V = [['#eeb0a4', '#f8dccf'], ['#f0c892', '#fbeacb'], ['#eab0c0', '#f8dbe3'], ['#f3dfc2', '#fdf4e6'], ['#eeb0a4', '#f8dccf']][i];
        if (st === 4 && i < 4) b.at(toward(p, r, { u: 0.8, f: 0.62 }), () => H.ranunculus(b, { R: [0.056, 0.05, 0.053, 0.046][i], rings: 7, c: V }, r)); else b.at(p.fr(1), () => ballBud(b, 0.0145, V[0], G.mint, r));
      });
    },
  },
  {
    id: 'peony', zh: '芍藥', en: 'Peony', la: 'Paeonia lactiflora', lang: '情有獨鍾、羞澀', hours: 9, par: ['rose', 'hydrangea'], tone: '#f3cdd3',
    desc: '先是一顆握緊的小拳頭，某個早晨忽然攤開成一整碗花瓣。等待，會用很大的方式回報你。',
    seed: { type: 'tuber', c: '#8e7468', c2: '#b89a88', s: 1.1 }, sprout: { type: 'spear', g: G.red, tint: '#c98f92', n: 4 },
    build(b, st, r) {
      clump(b, st, r, { n: 4, h: 0.4, rad: 0.05, lean: 0.55, c: ['#a07c76', G.sage[1]], r0: 0.0058, r1: 0.0046, fall: 0.25 }, (p, i) => {
        const m = st === 2 ? 3 : 4; for (let j = 0; j < m; j++) compound(b, p.fr(lerp(0.2, 0.8, j / (m - 1))), { L: 0.11 * lerp(1, 0.75, j / m), ll: 0.074, lw: 0.021, phi: j * GOLDEN + i * 1.3, tilt: 0.95, g: G.deep, saw: 0, n: 5, nu: 6 }, r);
        const V = [['#efc3cb', '#f4d3d6', '#fbe9e4'], ['#e9afbd', '#f0c6cd', '#f8dfde']][i % 2];
        if (st === 4 && i < 2) b.at(toward(p, r, { u: 0.8, f: 0.72, j: 0.12 }), () => H.peony(b, { R: [0.092, 0.082][i], c: V, gold: true }, r)); else if (st >= 3) b.at(p.fr(1), () => ballBud(b, i < 2 ? 0.024 : 0.019, V[0], G.sage, r));
      });
    },
  },
  {
    id: 'dahlia', zh: '大理花', en: 'Dahlia', la: 'Dahlia pinnata', lang: '優雅、感謝', hours: 9, par: ['cosmos', 'calendula'], tone: '#e6c4d6',
    desc: '花瓣照著黃金比例一圈圈排好，像有人用圓規畫過。數學原來也可以這麼溫柔。',
    seed: { type: 'tuber', c: '#a98a70', c2: '#d1b497', s: 1.2 }, sprout: { type: 'dicot', g: G.dark, tint: '#8d7a86', saw: 0.14, s: 1.1 },
    build(b, st, r) {
      clump(b, st, r, { n: 4, h: 0.46, rad: 0.045, lean: 0.5, c: ['#84786f', G.sage[1]], r0: 0.0062, r1: 0.0042 }, (p, i) => {
        const m = st === 2 ? 3 : 4; for (let j = 0; j < m; j++) for (const s of [0, PI]) compound(b, p.fr(lerp(0.16, 0.8, j / (m - 1))), { L: 0.075 * lerp(1, 0.65, j / m), ll: 0.055, lw: 0.024, phi: j * 1.57 + s + i, tilt: 0.95, g: G.dark, saw: 0.12, n: 3, nu: 7 }, r);
        const V = [['#a9647e', '#d08fa4', '#efc6cc'], ['#8d6ba2', '#b896c8', '#e2cdea'], ['#cf8a5f', '#ecb487', '#f8dcb8'], ['#a9647e', '#d08fa4', '#efc6cc']][i];
        if (st === 4 && i < 3) b.at(toward(p, r, { u: 0.62, f: 0.8, j: 0.15 }), () => H.dahlia(b, { R: [0.076, 0.07, 0.066][i], n: 76, c: V }, r)); else if (st >= 3) b.at(p.fr(1), () => ballBud(b, 0.0165, V[1], G.sage, r));
      });
    },
  },
  {
    id: 'anemone', zh: '銀蓮花', en: 'Anemone', la: 'Anemone coronaria', lang: '期待、淡淡的愛', hours: 6, par: ['poppy', 'pansy'], tone: '#d8cde8',
    desc: '風之花。深色絨毛般的花心外圍，暈開一圈奶白，像夜裡有人替你留了一盞燈。',
    seed: { type: 'tuber', c: '#7c675f', c2: '#a08a7c', s: 0.85 }, sprout: { type: 'rosette', n: 6, g: G.sage, saw: 0.4, prof: P.fanSoft },
    build(b, st, r) {
      const n = st === 2 ? 9 : 11; for (let i = 0; i < n; i++) { const a = i * GOLDEN; palmate(b, T(Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02), { pl: 0.07 * (1 + r.s(0.15)), L: 0.056, W: 0.011, n: 5, phi: a, tilt: 0.75, face: 0.5, g: G.sage, saw: 0.42, nu: 7, prof: P.lance }, r); }
      if (st > 2) clump(b, st, r, { n: 6, h: 0.3, rad: 0.05, lean: 0.55, wob: 0.4, c: [G.sage[0], G.mint[1]], r0: 0.0038, r1: 0.0032 }, (p, i) => {
        b.at(p.fr(st === 3 ? 0.9 : 0.72), () => b.ring(7, { L: 0.032, W: 0.0062, prof: P.lance, tilt: st === 3 ? 0.55 : 1.15, bend: 0.35, saw: 0.4, c0: G.sage[0], c1: G.mint[1], nu: 6, nv: 2, pat: 0, ew: 0.3 }, r, { tilt: 0.2, phi: 0.1, L: 0.15 }));
        const V = [{ c: '#b3a4d8', dark: '#4e4668' }, { c: '#f3e6ea', dark: '#54486a', w: '#fdfaf5' }, { c: '#e4a7bb', dark: '#5c4460' }, { c: '#a3b3e0', dark: '#474a70' }, { c: '#f3e6ea', dark: '#54486a', w: '#fdfaf5' }, { c: '#c99cc4', dark: '#553f62' }][i];
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.62, f: 0.78 }), () => H.anemone(b, { R: [0.062, 0.055, 0.058, 0.052, 0.05][i], ...V }, r)); else b.at(p.fr(1), () => ballBud(b, 0.012, V.c, G.sage, r));
      });
    },
  },
  {
    id: 'bluepoppy', zh: '喜馬拉雅藍罌粟', en: 'Himalayan Blue Poppy', la: 'Meconopsis betonicifolia', lang: '深沉的神祕', hours: 9, par: ['poppy', 'cornflower'], tone: '#bcd9ee',
    desc: '高山上的稀客，只在夠涼的早晨打開那片藍。看見它的人，都會不自覺壓低聲音說話。',
    seed: { type: 'grain', c: '#5e5a72', c2: '#8d8fb0', n: 9, s: 0.6 }, sprout: { type: 'rosette', n: 6, g: G.mint, prof: P.spoon, saw: 0.12 },
    build(b, st, r) {
      basal(b, st === 2 ? 9 : 11, { L: 0.155, W: 0.026, prof: P.spoon, tilt: 0.72, bend: 0.65, g: G.mint, saw: 0.13, nu: 11, lk: (k) => 1 - k * 0.35 }, r);
      if (st > 2) clump(b, st, r, { n: 5, h: 0.46, rad: 0.045, lean: 0.42, wob: 0.4, c: [G.mint[0], '#a9b4b4'], r0: 0.0044, r1: 0.0034 }, (p, i) => {
        leaves(b, p, { n: 3, L: 0.075, W: 0.013, prof: P.spoon, t0: 0.18, t1: 0.62, g: G.mint, saw: 0.1, tilt: 0.75 }, r);
        for (let j = 0; j < 9; j++) b.at(p.fr(0.12 + j * 0.095, j * 2.4), () => b.petal({ L: 0.007, W: 0.0006, prof: P.hair, tilt: 1.35, r0: 0.0035, c0: '#dcd2b8', c1: '#efe8d4', nu: 1, nv: 1, pat: 0, ew: 0 }));
        if (st === 4 && i < 4) b.at(toward(p, r, { u: 0.38, f: 0.95 }), () => { H.poppy(b, { R: [0.076, 0.068, 0.072, 0.062][i], c: ['#95c0e6', '#a5c9ea', '#9ab6e4', '#b0d2ec'][i], blotch: '#b7aee0', gp: 0.8, anther: '#ecc67c', fil: '#f6eed6', pod: '#cbd6a4', podRay: '#8a8f6a', sn: 24, sn2: 14 }, r); });
        else b.at(nod(b, p.at(1), 1.2 + i, 0.032, G.mint[1], { dz: 0.2 }), () => { b.set({ trans: 0.2 }, () => { b.ring(2, { L: 0.036, W: 0.02, prof: P.egg, tilt: 0.65, bend: -1.05, bendP: 0.8, wrap: 1, r0: 0.004, c0: G.mint[0], c1: G.mint[1], nu: 5, nv: 4, pat: 0 }); b.ring(2, { phi: PI / 2, L: 0.036, W: 0.015, prof: P.egg, tilt: 0.52, bend: -0.92, bendP: 0.8, wrap: 1, r0: 0.003, c0: '#93bce2', c1: '#b9d6f0', nu: 5, nv: 4 }); }); });
      });
    },
  },
  {
    id: 'fritillary', zh: '花格貝母', en: 'Snake’s Head Fritillary', la: 'Fritillaria meleagris', lang: '謙虛、才能', hours: 7, par: ['tulip', 'lilyvalley'], tone: '#dcc0cf',
    desc: '低垂的小燈罩上印著棋盤格，沒有人知道是誰畫上去的。它也不解釋，只是安靜地垂著頭。',
    seed: { type: 'bulb', c: '#cbb79a', c2: '#ece0c8', s: 0.8, n: 2 }, sprout: { type: 'spear', g: G.grey, n: 3, s: 0.9 },
    build(b, st, r) {
      const n = st === 2 ? 4 : 6; clump(b, st, r, { n, h: 0.36, rad: 0.055, lean: 0.35, wob: 0.3, c: [G.grey[0], '#a89aa0'], r0: 0.0034, r1: 0.0026, ss: 4 }, (p, i) => {
        leaves(b, p, { n: 6, L: 0.12, W: 0.0052, prof: P.lance, pat: PAT.para, t0: 0.05, t1: 0.85, g: G.grey, tilt: 0.42, bend: 0.65, nu: 6, nv: 2, taper: 0.7 }, r);
        if (st > 2) { const wh = i % 3 === 2, a = [1.1, 2.4, 0.4, 1.9, 0.9, 2.9][i], f = nod(b, p.at(1), a, 0.05, '#a89aa0', { w: 0.0022, dz: 0.24, drop: 0.35 });
          b.at(f, () => { if (st === 4 && i < 5) bell(b, { R: 0.029, L: 0.05, lobes: 6, ld: 0.24, neck: 0.42, belly: 1.1, flare: 0.08, sq: 0.13, pat: PAT.check, c0: wh ? '#e3e2c8' : '#a77b96', c1: wh ? '#fbf7ee' : '#cfa3bb', lip: wh ? '#fffdf6' : '#e7c9d6', nu: 9, sv: 4, tongue: '#efe2a4', trans: 0.55 }); else b.set({ trans: 0.3 }, () => b.ring(3, { L: 0.036, W: 0.014, prof: P.egg, tilt: 0.55, bend: -0.95, bendP: 0.8, wrap: 1, r0: 0.004, c0: wh ? '#d9deb8' : '#a58799', c1: wh ? '#f3f0de' : '#c7a0b4', nu: 6, nv: 4, pat: PAT.check })); }); }
      });
    },
  },
  {
    id: 'bluebell', zh: '藍鈴花', en: 'English Bluebell', la: 'Hyacinthoides non-scripta', lang: '感謝、不變的心', hours: 7, par: ['hyacinth', 'lilyvalley'], tone: '#c0c6ec',
    desc: '春天的森林底下鋪滿這種藍，傳說精靈搖響它來召集同伴。耳朵貼近一點，也許聽得見。',
    seed: { type: 'bulb', c: '#d8c9b0', c2: '#f2e8d6', s: 0.75, n: 3 }, sprout: { type: 'spear', g: G.lime, n: 4, s: 0.85 },
    build(b, st, r) {
      for (let i = 0; i < 4; i++) { const a = i * GOLDEN + 0.4; b.at(T(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.045), () => blade(b, st === 2 ? 3 : 4, { L: 0.22 * (st === 2 ? 0.75 : 1), W: 0.0085, prof: P.blade, tilt: 0.3, bend: 1.15, bendP: 1.8, g: G.lime, a0: a, step: 1.9, rad: 0.006, nu: 7, nv: 2 }, r)); }
      if (st > 2) for (let i = 0; i < 6; i++) { const a = [1.25, 2.2, 0.35, 2.75, 1.75, 0.8][i], p = path({ x: [-0.045, 0.02, 0.075, -0.085, 0.045, -0.01][i], z: [0.04, 0.0, 0.02, 0.0, 0.055, -0.045][i], L: [0.31, 0.35, 0.28, 0.27, 0.24, 0.37][i] * (st === 3 ? 0.9 : 1), az: a, th0: 0.06, arch: 1.25, archP: 2.1, n: 11 }); stem(b, p, 0.0036, 0.002, [G.lime[0], '#9a97b8'], 5); const n = 8, c = [['#949ddb', '#b6bdf0'], ['#a3a0de', '#c5c1f2'], ['#8fa6de', '#b3c6f0']][i % 3];
        for (let j = 0; j < n; j++) { const t = lerp(0.5, 1, j / (n - 1)), q = p.at(t), d = p.dir(t), s = j % 2 ? 1 : -1, sz = lerp(1, 0.62, j / n), e = [q[0] - d[2] * s * 0.01 * sz + d[0] * 0.006, q[1] - 0.007 * sz, q[2] + d[0] * s * 0.01 * sz + d[2] * 0.006]; thread(b, [q, [lerp(q[0], e[0], 0.7), q[1] + 0.002, lerp(q[2], e[2], 0.7)], e], 0.001, '#9a97b8'); b.at(H.face(e, [d[0] * 0.25, -1, d[2] * 0.25 + 0.16]), () => { if (st === 4 && j < 7) { bell(b, { R: 0.0128 * sz, L: 0.029 * sz, lobes: 6, ld: 0.3, neck: 0.62, belly: 0.9, flare: 0.9, curlUp: 0.3, c0: c[0], c1: c[1], nu: 6, sv: 2, pat: 0, trans: 0.65 }); b.set({ pat: 0 }, () => bead(b, 0, 0, 0, 0.0035 * sz, '#9a97b8')); } else b.set({ trans: 0.3 }, () => b.ball(0, 0.008 * sz, 0, 0.0052 * sz, mix(G.lime[1], c[0], st === 4 ? 0.8 : 0.5), { nu: 4, nv: 5, sy: 1.6 })); }); } }
    },
  },
  {
    id: 'iris', zh: '鳶尾花', en: 'Iris', la: 'Iris germanica', lang: '好消息、智慧', hours: 9, par: ['lily', 'pansy'], tone: '#cfc3ea',
    desc: '名字來自彩虹女神，專門替人送信。看見它開，就當作有什麼好消息正在路上。',
    seed: { type: 'tuber', c: '#a88f78', c2: '#d6c0a6', s: 1.05 }, sprout: { type: 'spear', g: G.blue, n: 4, s: 1.15 },
    build(b, st, r) {
      for (let i = 0; i < 4; i++) { const x = [-0.075, 0.0, 0.075, 0.03][i], z = [0.0, -0.035, 0.01, 0.05][i], n = st === 2 ? 4 : 5; b.at(M(T(x, 0, z), RY([0.4, -0.3, 0.1, -0.6][i])), () => { for (let j = 0; j < n; j++) { const f = (j - (n - 1) / 2) / n; b.petal({ phi: f > 0 ? 0 : PI, L: 0.3 * (st === 2 ? 0.78 : 1) * (1 - Math.abs(f) * 0.7 + r.s(0.06)), W: 0.0165, prof: P.sword, tilt: Math.abs(f) * 0.85, bend: 0.3 + r.s(0.15), bendP: 2.4, c0: vary(G.blue[0], r), c1: vary(G.blue[1], r), nu: 7, nv: 2, pat: PAT.para, r0: Math.abs(f) * 0.02, ph: j, dense: 1.1 }); } }); }
      if (st > 2) for (let i = 0; i < 4; i++) { const p = path({ x: [-0.055, 0.03, 0.09, -0.01][i], z: [0.02, -0.01, 0.03, 0.06][i], L: [0.46, 0.52, 0.39, 0.33][i] * HK[st], az: [2.6, 1.2, 0.3, 1.8][i], th0: 0.06, arch: 0.1, n: 7 }); stem(b, p, 0.0056, 0.0044, [G.blue[0], G.lime[1]], 6);
        const V = [{ std: ['#c5b3e6', '#ddd1f3'], fall: ['#f3e1ae', '#b29ad8', '#9583c4'] }, { std: ['#f1dfc0', '#fbf1dc'], fall: ['#f0d089', '#d9b7d6', '#c39cc6'] }, { std: ['#b9c6ec', '#d7e0f7'], fall: ['#f6eec8', '#a5b0e2', '#8a97d0'] }][i % 3];
        if (st === 4 && i < 3) b.at(M(T(...p.at(1)), RX(0.16), RY(r.s(0.2))), () => b.at(T(0, 0.03, 0), () => H.iris(b, { R: [0.082, 0.086, 0.076][i], phi: PI / 2, ...V }, r))); else b.at(p.fr(1), () => { spearBud(b, { R: 0.0115, H: 0.062, c: V.fall[2], g: G.lime }); b.set({ trans: 0.3 }, () => b.ring(2, { L: 0.05, W: 0.012, prof: P.egg, tilt: 0.2, bend: -0.2, wrap: 0.8, y0: -0.012, r0: 0.004, c0: G.sage[0], c1: G.lime[1], nu: 4, nv: 2 })); }); }
    },
  },
  {
    id: 'bleedingheart', zh: '荷包牡丹', en: 'Bleeding Heart', la: 'Lamprocapnos spectabilis', lang: '答應追隨你', hours: 8, par: ['sweetpea', 'lilyvalley'], tone: '#f1bfcc',
    desc: '一條彎彎的枝上掛滿小愛心，風經過時整排輕輕搖。心事掛出來曬曬太陽，就不那麼重了。',
    seed: { type: 'grain', c: '#5d5058', c2: '#8a7a84', n: 6, s: 0.75 }, sprout: { type: 'curl', g: G.mint, tint: '#d8a2a8', n: 3 },
    build(b, st, r) {
      const n = st === 2 ? 9 : 11; for (let i = 0; i < n; i++) { const a = i * GOLDEN + 0.6, L = 0.12 * (1 + r.s(0.15)) * (st === 2 ? 0.8 : 1); compound(b, T(Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02), { L, ll: 0.052, lw: 0.024, phi: a, tilt: 0.5 + r() * 0.4, arch: 0.6, g: G.mint, saw: 0, teeth: 0.3, teethN: 3, prof: P.fanSoft, n: 5, nu: 5 }, r); }
      if (st > 2) for (let i = 0; i < 4; i++) { const a = [0.15, 2.95, 0.75, 2.3][i], p = path({ x: Math.cos(a) * 0.02, z: Math.sin(a) * 0.02, L: [0.44, 0.42, 0.36, 0.35][i] * (st === 3 ? 0.88 : 1), az: a, th0: 0.18, arch: 1.62, archP: 1.7, n: 13 }); stem(b, p, 0.0042, 0.0018, [G.mint[0], '#c79aa0'], 5); const m = 7, c = i % 2 ? '#e5a0b2' : '#dd8ea4';
        for (let j = 0; j < m; j++) { const t = lerp(0.46, 0.985, j / (m - 1)), q = p.at(t), s = lerp(1, 0.45, Math.pow(j / m, 1.3)) * (st === 3 ? 0.62 : 1), dy = 0.019 * s; thread(b, [q, [q[0], q[1] - dy, q[2] + 0.002]], 0.0009, '#c79aa0'); b.at(H.face([q[0], q[1] - dy, q[2] + 0.002], [r.s(0.08), -1, 0.06], [r.s(0.3), 0, 1]), () => { if (st === 4 && j < 6) H.heartFlower(b, { R: 0.026 * s, c }); else b.set({ pat: 0, trans: 0.3 }, () => { for (const k of [1, -1]) b.at(M(T(0, 0.0105 * s, k * 0.004 * s), RX(k * 0.4)), () => b.ball(0, 0, 0, 0.0105 * s, mix(c, '#efd2cf', st === 3 ? 0.35 : 0), { nu: 4, nv: 6 })); }); }); } }
    },
  },
  {
    id: 'delphinium', zh: '飛燕草', en: 'Delphinium', la: 'Delphinium elatum', lang: '清朗、自由', hours: 9, par: ['lavender', 'hyacinth'], tone: '#bfcdf0',
    desc: '一整座藍色高塔，花苞的形狀像要起飛的燕子。抬頭看它的時候，剛好也伸了個懶腰。',
    seed: { type: 'grain', c: '#6b6068', c2: '#978b96', n: 10, s: 0.55 }, sprout: { type: 'dicot', g: G.sage, s: 1.05, saw: 0.2 },
    build(b, st, r) {
      const n = st === 2 ? 10 : 12; for (let i = 0; i < n; i++) { const a = i * GOLDEN; palmate(b, T(Math.cos(a) * 0.025, 0, Math.sin(a) * 0.025), { pl: 0.1 * (1 + r.s(0.2)), L: 0.066, W: 0.017, n: 5, phi: a, tilt: 0.42 + r() * 0.5, face: 0.75, g: G.sage, saw: 0.28, nu: 7 }, r); }
      if (st > 2) for (let i = 0; i < 3; i++) { const p = path({ x: [0.0, -0.085, 0.085][i], z: [-0.02, 0.02, 0.025][i], L: [0.66, 0.53, 0.57][i] * HK[st], az: [1.4, 2.9, 0.2][i], th0: 0.03, arch: 0.08, n: 9 }); stem(b, p, 0.0072, 0.0026, [G.sage[0], '#9fa8c0'], 6);
        for (let j = 0; j < 3; j++) palmate(b, p.fr(0.12 + j * 0.1), { pl: 0.05, L: 0.05, W: 0.014, n: 5, phi: j * 2.3 + i, tilt: 0.9, g: G.sage, saw: 0.28, nu: 5 }, r);
        const V = [['#95a9e4', '#b9c5f2'], ['#b8a5e2', '#d3c4f0'], ['#a4c4ea', '#c8def5']][i];
        spike(b, p, { n: st === 3 ? 30 : 34, t0: 0.34, one: 0.32 }, (q, a, k) => { const open = st === 4 && k < 0.8, s = lerp(1, 0.55, Math.pow(k, 1.4)), R = 0.022 * s, out = lerp(0.021, 0.006, k), e = [q[0] + Math.cos(a) * out, q[1] + 0.003, q[2] + Math.sin(a) * out]; thread(b, [q, e], 0.0009, '#9fa8c0'); b.at(H.face(e, [Math.cos(a), open ? 0.12 : 0.7, Math.sin(a) + 0.15]), () => { if (open) H.larkspur(b, { R, c: vary(mix(V[0], V[1], r()), r, 0.05), bee: k < 0.4 ? '#fbf5ee' : '#efe6f4' }, r); else b.set({ pat: 0, trans: 0.3 }, () => { b.ball(0, 0, 0, 0.0075 * s, st === 3 ? mix(G.lime[1], V[0], 0.35 + 0.4 * (1 - k)) : mix(V[0], G.lime[1], 0.25), { nu: 4, nv: 6, sy: 1.25 }); b.petal({ phi: PI, L: 0.012 * s, W: 0.002, prof: P.point, tilt: 2.3, bend: 0.5, c0: V[0], c1: V[1], nu: 2, nv: 1, ew: 0, pat: 0 }); }); }); }); }
    },
  },
  {
    id: 'foxglove', zh: '毛地黃', en: 'Foxglove', la: 'Digitalis purpurea', lang: '熱愛、藏不住的心意', hours: 9, par: ['hyacinth', 'sweetpea'], tone: '#ecc7d6',
    desc: '一排往下斜的小鐘，裡面撒著斑點，是熊蜂專用的降落跑道。童話說，狐狸會拿它當手套。',
    seed: { type: 'grain', c: '#a98f74', c2: '#d0b799', n: 14, s: 0.4 }, sprout: { type: 'rosette', n: 6, g: G.sage, prof: P.leaf, saw: 0.08 },
    build(b, st, r) {
      basal(b, st === 2 ? 9 : 11, { L: 0.17, W: 0.038, prof: P.leaf, tilt: 0.82, bend: 0.55, g: G.sage, saw: 0.07, nu: 11, nv: 6, lk: (k) => 1 - k * 0.4, tk: (k) => -k * 0.35 }, r);
      if (st > 2) for (let i = 0; i < 3; i++) { const p = path({ x: [0.0, -0.08, 0.08][i], z: [-0.02, 0.025, 0.015][i], L: [0.64, 0.5, 0.56][i] * HK[st], az: [1.5, 2.8, 0.4][i], th0: 0.03, arch: 0.1, n: 9 }); stem(b, p, 0.0068, 0.0024, [G.sage[0], G.lime[1]], 6); leaves(b, p, { n: 5, L: 0.085, W: 0.02, t0: 0.08, t1: 0.34, g: G.sage, saw: 0.06, tilt: 1.0 }, r);
        const V = [['#d391b0', '#eec0d2', '#f8dde6'], ['#e6ab98', '#f5cdbc', '#fce6da'], ['#bb9ccc', '#dac0e4', '#eedff3']][i];
        spike(b, p, { n: 24, t0: 0.34, one: 0.45 }, (q, a, k) => { const open = st === 4 && k < 0.74, s = lerp(1.08, 0.5, Math.pow(k, 1.2)), out = lerp(0.012, 0.004, k), e = [q[0] + Math.cos(a) * out, q[1], q[2] + Math.sin(a) * out]; b.set({ trans: 0.2 }, () => b.at(H.face([q[0], q[1] + 0.006 * s, q[2]], [Math.cos(a), 0.2, Math.sin(a)]), () => b.petal({ L: 0.02 * s, W: 0.006 * s, prof: P.point, tilt: 0.5, bend: 0.4, c0: G.sage[0], c1: G.lime[1], nu: 3, nv: 2, pat: 0 })));
          b.at(H.face(e, [Math.cos(a), open ? lerp(-0.72, -0.4, k) : -0.35 + k * 0.6, Math.sin(a) + 0.1]), () => { if (open) { bell(b, { R: 0.0165 * s, L: 0.043 * s, lobes: 5, ld: 0.13, neck: 0.42, belly: 0.86, flare: 0.42, pat: PAT.spots, c0: V[0], c1: V[1], lip: V[2], nu: 6, sv: 3, trans: 0.55, ph: 0.3 }); b.set({ trans: 0.2 }, () => b.ring(5, { L: 0.011 * s, W: 0.005 * s, prof: P.point, tilt: 0.75, bend: -0.2, r0: 0.003, c0: G.sage[0], c1: G.lime[1], nu: 2, nv: 2, pat: 0 })); } else b.set({ pat: 0, trans: 0.3 }, () => b.ball(0, 0.007 * s, 0, 0.0062 * s, mix(G.lime[1], V[0], st === 3 ? 0.55 * (1 - k) : 0.7 * (1 - k) + 0.1), { nu: 4, nv: 6, sy: 1.6 })); }); }); }
    },
  },
  {
    id: 'clematis', zh: '鐵線蓮', en: 'Clematis', la: 'Clematis × jackmanii', lang: '高潔、美麗的心', hours: 8, par: ['lily', 'cosmos'], tone: '#d3c3ea',
    desc: '藤蔓皇后。細得像鐵絲的莖，卻能撐起手掌大的花。替它準備一座小花塔，它就會自己寫完整首詩。',
    seed: { type: 'puff', c: '#a98c72', c2: '#efe6d6', n: 5, s: 1.0 }, sprout: { type: 'dicot', g: G.sage, h: 0.06, prof: P.leaf },
    build(b, st, r) {
      const Ht = 0.54, R = 0.1; obelisk(b, Ht, R, { c: '#b7b3bd', c2: '#dcd8df' });
      const top = [0, 0, 0.5, 0.84, 0.98][st], fl = []; for (let v = 0; v < 3; v++) { const p = vine(b, Ht, R, { a0: v * TAU / 3 + 0.8, turns: 0.75, top, ph: v * 2, c: ['#94826f', G.sage[1]] }), m = Math.round(3 + top * 8);
        for (let j = 0; j < m; j++) { const t = (j + 0.5) / m, q = p.at(t), a = azOf(q); for (const s of [0.75, -0.75]) compound(b, T(...q), { L: 0.028, ll: 0.036, lw: 0.0135, phi: a + s + r.s(0.2), tilt: 1.0 + r.s(0.2), g: G.sage, saw: 0, n: 3, nu: 5 }, r); if (j % 3 === 0) tendril(b, M(T(...q), RY(-a)), 0.04, G.sage[1]); fl.push([q, a, t]); } }
      if (st > 2) { const V = [{ c0: '#cbb8ea', c1: '#b3a0dc', stripe: '#e8bcd8' }, { c0: '#f8e7ec', c1: '#efcddb', stripe: '#d99ab8' }, { c0: '#c3c9f0', c1: '#a9b2e2', stripe: '#e3d3f3' }], S0 = [[0.02, 0.1, 0.1], [-0.075, 0.2, 0.09], [0.075, 0.25, 0.085], [-0.01, 0.34, 0.1], [0.06, 0.43, 0.06], [-0.06, 0.44, 0.055], [0.0, 0.54, 0.03]];
        S0.forEach(([x, y, z], i) => { if (y > Ht * top + 0.04) return; const q = [x * 0.6, y - 0.015, z * 0.55], az = Math.atan2(z, x); thread(b, [q, [x * 0.85, y - 0.004, z * 0.8], [x, y, z]], 0.0014, G.sage[1]); if (st === 4 && i < 6) b.at(H.face([x, y, z], [x * 5 + r.s(0.15), 0.25 + r.s(0.12), 1]), () => H.clematis(b, { R: [0.05, 0.046, 0.048, 0.052, 0.044, 0.046][i], ...V[i % 3] }, r)); else b.at(H.face([x, y, z], [x * 4, 0.9, 0.7]), () => spearBud(b, { R: 0.0085, H: 0.034, c: V[i % 3].c1, g: G.lime })); }); }
    },
  },
  {
    id: 'lisianthus', zh: '洋桔梗', en: 'Lisianthus', la: 'Eustoma grandiflorum', lang: '真誠不變的愛', hours: 8, par: ['rose', 'tulip'], tone: '#e6daf0',
    desc: '乍看像玫瑰，卻沒有刺。花瓣邊緣染著一圈淡紫，像水彩筆不小心碰了一下，剛剛好。',
    seed: { type: 'grain', c: '#8b7a6c', c2: '#b8a695', n: 14, s: 0.38 }, sprout: { type: 'rosette', n: 5, g: G.blue, prof: P.round },
    build(b, st, r) {
      clump(b, st, r, { n: 5, h: 0.42, rad: 0.05, lean: 0.48, c: G.blue, r0: 0.0042, r1: 0.0032 }, (p, i) => {
        leaves(b, p, { n: st === 2 ? 4 : 5, per: 2, L: 0.062, W: 0.018, prof: P.egg, pat: PAT.para, t0: 0.08, t1: 0.74, g: G.blue, tilt: 0.85, bend: 0.4, nu: 5 }, r);
        const V = [{ c0: '#e9ecd4', c1: '#faf5f0', margin: '#bfa9dc' }, { c0: '#eee9d2', c1: '#f8e3e6', margin: '#e6a9be' }, { c0: '#e6ead8', c1: '#d9cdec', margin: '#b09cd4' }][i % 3];
        const tb = (b2, k = 1) => b2.at(S(k), () => { b2.set({ trans: 0.35 }, () => { for (let j = 0; j < 4; j++) b2.petal({ phi: j * TAU / 4, L: 0.044, W: 0.0125, prof: P.egg, tilt: 0.34, bend: -0.5, wrap: 1, tw: 0.9, r0: 0.003, c0: '#d5ddb4', cm: mix('#d5ddb4', V.margin, 0.45), c1: V.margin, nu: 6, nv: 4 }); }); sepals(b2, { L: 0.028, W: 0.0022, tilt: 0.5, bend: 0.2, c0: G.blue[0], c1: G.blue[1] }); });
        if (st >= 3) { const q = p.at(0.72), a = i * 2.2 + 0.8, fp = path({ x: q[0], y: q[1], z: q[2], L: 0.095, az: a, th0: 0.62, arch: -0.35, n: 5 }); stem(b, fp, 0.0024, 0.002, G.blue, 4); b.at(fp.fr(1), () => tb(b, 0.8)); }
        if (st === 4 && i < 4) b.at(toward(p, r, { u: 0.8, f: 0.62 }), () => H.lisianthus(b, { R: [0.05, 0.046, 0.048, 0.042][i], ...V }, r)); else if (st >= 3) b.at(p.fr(1), () => tb(b));
      });
    },
  },
  {
    id: 'scabiosa', zh: '松蟲草', en: 'Pincushion Flower', la: 'Scabiosa caucasica', lang: '風情、重新開始', hours: 6, par: ['daisy', 'cornflower'], tone: '#cdd2ee',
    desc: '花心像插滿珠針的針包，外圍是一圈荷葉邊。蝴蝶很喜歡在這裡歇腳，順便整理裙襬。',
    seed: { type: 'puff', c: '#bfa988', c2: '#f3ead8', n: 5, s: 0.85 }, sprout: { type: 'rosette', n: 5, g: G.grey, prof: P.lance },
    build(b, st, r) {
      basal(b, st === 2 ? 14 : 16, { L: 0.12, W: 0.012, prof: P.lance, tilt: 0.8, bend: 0.5, g: G.grey, saw: 0.36, nu: 9, nv: 2, pat: 0 }, r);
      if (st > 2) clump(b, st, r, { n: 7, h: 0.4, rad: 0.05, lean: 0.55, wob: 0.6, arch: 0.05, c: G.grey, r0: 0.003, r1: 0.0024, ss: 4 }, (p, i) => {
        leaves(b, p, { n: 2, per: 2, L: 0.05, W: 0.005, prof: P.lance, t0: 0.2, t1: 0.5, g: G.grey, saw: 0.3, nu: 6, nv: 2, pat: 0 }, r); const c = ['#a9b4e2', '#c3b2e4', '#efc6d4', '#a9b4e2', '#f3e3da', '#c3b2e4', '#efc6d4'][i];
        if (st === 4 && i < 5) b.at(toward(p, r, { u: 0.68, f: 0.7 }), () => H.scabiosa(b, { R: [0.05, 0.045, 0.047, 0.042, 0.044][i], c }, r)); else b.at(p.fr(1), () => { buttonBud(b, { R: 0.011, c: mix(c, G.lime[1], st === 3 ? 0.4 : 0), g: G.grey, n: 9 }); greenBall(b, 0.0095, 16, mix(c, G.lime[1], 0.5), c, r); });
      });
    },
  },
  {
    id: 'gypsophila', zh: '滿天星', en: 'Baby’s Breath', la: 'Gypsophila paniculata', lang: '純潔的心、思念', hours: 7, par: ['daisy', 'hydrangea'], tone: '#efe9ee',
    desc: '一朵一朵小得可以忽略，合在一起卻是一整片雲。它最擅長的事，是讓身邊的花更好看。',
    seed: { type: 'grain', c: '#7a6f72', c2: '#a49a9c', n: 16, s: 0.34 }, sprout: { type: 'dicot', g: G.grey, prof: P.lance, s: 0.9 },
    build(b, st, r) {
      const h = 0.4 * HK[st]; for (let i = 0; i < 7; i++) { const a = i * GOLDEN + 0.4, k = Math.sqrt((i + 0.3) / 7), p = path({ x: Math.cos(a) * 0.025 * k, z: Math.sin(a) * 0.025 * k, L: h * (1 - 0.18 * k), az: a, th0: 0.12 + 0.5 * k, arch: 0.1, wob: 0.5, ph: i, n: 7 }); stem(b, p, 0.003, 0.0014, G.grey, 4); leaves(b, p, { n: 5, per: 2, L: 0.052, W: 0.0042, prof: P.lance, pat: 0, t0: 0.05, t1: 0.62, g: G.grey, tilt: 0.75, nu: 4, nv: 2 }, r);
        if (st > 2) for (let j = 0; j < 5; j++) { const t = lerp(0.42, 1, j / 4), q = p.at(t), aa = a + j * 2.3 + r.s(0.4), bp = path({ x: q[0], y: q[1], z: q[2], L: lerp(0.115, 0.05, j / 4), az: aa, th0: 0.62, arch: -0.2, wob: 0.5, n: 4 }); thread(b, bp.pts, 0.0009, G.grey[1]);
          for (let m = 0; m < 4; m++) { const q2 = bp.at(0.5 + m * 0.17), a2 = aa + m * 2.1 + r.s(0.5), L2 = m === 3 ? 0.012 : 0.026, e = [q2[0] + Math.cos(a2) * L2 * 0.75, q2[1] + L2 * 0.8, q2[2] + Math.sin(a2) * L2 * 0.75]; thread(b, [q2, e], 0.0006, G.grey[1]); b.at(H.face(e, [Math.cos(a2) * 0.5, 0.75, Math.sin(a2) * 0.5 + 0.55]), () => { const R = 0.0142 * (1 + r.s(0.2)); if (st === 4 && (i + j + m) % 11) { const c = r() < 0.22 ? '#f7dfe5' : '#fffaf5'; b.set({ trans: 0.5 }, () => { b.ring(5, { L: R, W: R * 0.42, prof: P.round, tilt: 1.3, c0: '#eef0de', c1: c, nu: 2, nv: 2, pat: 0, ew: 0.3 }, r); b.ring(5, { phi: 0.6, L: R * 0.7, W: R * 0.32, prof: P.round, tilt: 0.75, c0: '#f4f0e2', c1: c, nu: 2, nv: 1, pat: 0, ew: 0 }, r); }); } else bead(b, 0, 0.002, 0, 0.0034, st === 3 ? '#d5dec4' : '#f4f1e6', 1.2); }); } } }
    },
  },
  {
    id: 'allium', zh: '大花蔥', en: 'Giant Allium', la: 'Allium giganteum', lang: '圓滿、聰明可愛', hours: 8, par: ['lavender', 'hydrangea'], tone: '#d6c5e8',
    desc: '長長的莖上頂著一顆紫色煙火，由上百顆小星星組成。圓滿這件事，它示範得最直接。',
    seed: { type: 'bulb', c: '#c0a688', c2: '#ead9c0', s: 1.15 }, sprout: { type: 'spear', g: G.blue, n: 3, s: 1.2 },
    build(b, st, r) {
      for (let i = 0; i < 3; i++) { const x = [0.0, -0.08, 0.085][i], z = [-0.02, 0.02, 0.03][i]; b.at(T(x, 0, z), () => blade(b, st === 2 ? 4 : 5, { L: 0.24 * (st === 2 ? 0.8 : 1), W: 0.017, prof: P.blade, tilt: 0.42, bend: 1.5, bendP: 1.7, g: G.blue, a0: i * 2 + 0.5, step: 1.7, rad: 0.008, nu: 8, ruf: 0.01 }, r));
        if (st > 2) { const p = path({ x, z, L: [0.56, 0.42, 0.48][i] * HK[st], az: [1.5, 2.7, 0.4][i], th0: 0.03, arch: 0.08, n: 8 }); stem(b, p, 0.0055, 0.0045, [G.blue[0], G.lime[1]], 6); const R = [0.068, 0.056, 0.06][i], V = [['#b79fd8', '#d9c8ee'], ['#d3a6c8', '#ecd0e3'], ['#a7a4dc', '#cdcbf1']][i], q = p.at(1); b.at(T(q[0], q[1] + R * (st === 3 ? 0.3 : 0.7), q[2]), () => { if (st === 3) { greenBall(b, R * 0.46, 46, mix(G.lime[1], V[0], 0.35), V[0], r); b.at(T(0, -R * 0.4, 0), () => b.set({ trans: 0.4 }, () => b.ring(2, { L: R * 0.9, W: R * 0.3, prof: P.egg, tilt: 1.0, bend: -0.6, c0: '#dcd7c2', c1: '#eee9da', nu: 4, nv: 4, pat: PAT.para }))); } else { b.set({ pat: 0 }, () => b.ball(0, 0, 0, R * 0.2, G.lime[1], { nu: 4, nv: 6 })); onSphere(96, (d, k) => { const e = d.map((v) => v * R); thread(b, [[d[0] * R * 0.18, d[1] * R * 0.18, d[2] * R * 0.18], e], 0.0007, mix(G.lime[1], V[0], 0.5)); b.at(H.face(e, d), () => { b.ring(6, { L: R * 0.22, W: R * 0.045, prof: P.point, tilt: 1.28, bend: 0.15, c0: V[1], c1: vary(k % 4 ? V[0] : V[1], r, 0.05), nu: 2, nv: 1, pat: 0, ew: 0.2, phi: k }); bead(b, 0, R * 0.02, 0, R * 0.036, '#cbbf9a'); }); }); } }); } }
    },
  },
  {
    id: 'columbine', zh: '耬斗菜', en: 'Columbine', la: 'Aquilegia vulgaris', lang: '勝利的誓言', hours: 7, par: ['pansy', 'daffodil'], tone: '#ccc8ec',
    desc: '花瓣後面拖著五條細長的尾巴，裡頭藏著蜜。像五隻小鴿子圍成一圈，正在開祕密會議。',
    seed: { type: 'grain', c: '#4f4852', c2: '#7d7480', n: 11, s: 0.5 }, sprout: { type: 'dicot', g: G.blue, cot: 'heart', prof: P.fanSoft },
    build(b, st, r) {
      const n = st === 2 ? 10 : 12; for (let i = 0; i < n; i++) { const a = i * GOLDEN; compound(b, T(Math.cos(a) * 0.02, 0, Math.sin(a) * 0.02), { L: 0.1 * (1 + r.s(0.2)), ll: 0.04, lw: 0.023, phi: a, tilt: 0.45 + r() * 0.5, g: G.blue, saw: 0, teeth: 0.32, teethN: 3, prof: P.fanSoft, n: 3, nu: 5 }, r); }
      if (st > 2) clump(b, st, r, { n: 6, h: 0.44, rad: 0.045, lean: 0.5, wob: 0.6, c: [G.blue[0], '#a69bb2'], r0: 0.0036, r1: 0.0022, ss: 4 }, (p, i) => {
        const V = [{ c: '#a9a6de', c2: '#fbf5e6' }, { c: '#e2a3b8', c2: '#fdf1dd' }, { c: '#9cb8e2', c2: '#fbf6ea' }, { c: '#cba9d6', c2: '#fbeedd' }, { c: '#f0c9a8', c2: '#fdf4dc' }, { c: '#a9a6de', c2: '#fbf5e6' }][i], q = p.at(1), a = i * 2.2;
        if (st === 4 && i < 5) { const e = [q[0] + 0.004, q[1] + 0.006, q[2] + 0.026]; thread(b, [q, [q[0], q[1] + 0.012, q[2] + 0.012], e], 0.0018, '#a69bb2'); b.at(H.face([e[0], e[1] - 0.004, e[2] + 0.018], [p.dir(1)[0] * 0.8 + r.s(0.25), 0.1 + r.s(0.12), 1]), () => H.columbine(b, { R: [0.052, 0.047, 0.05, 0.044, 0.046][i], ...V }, r)); }
        else b.at(nod(b, q, a, 0.03, '#a69bb2', { dz: 0.2 }), () => { b.set({ trans: 0.35 }, () => b.ring(5, { L: 0.028, W: 0.009, prof: P.egg, tilt: 0.5, bend: -0.8, wrap: 1, r0: 0.003, c0: mix(V.c, G.lime[1], 0.3), c1: V.c, nu: 4, nv: 2 })); for (let j = 0; j < 5; j++) { const an = j / 5 * TAU; b.tube([[Math.cos(an) * 0.004, 0.004, Math.sin(an) * 0.004], [Math.cos(an) * 0.009, -0.008, Math.sin(an) * 0.009], [Math.cos(an) * 0.005, -0.019, Math.sin(an) * 0.005]], (t) => 0.0024 * (1 - t * 0.7), V.c, 4); } });
      });
    },
  },
  {
    id: 'camellia', zh: '山茶花', en: 'Camellia', la: 'Camellia japonica', lang: '理想的愛、謙讓', hours: 10, par: ['ranunculus', 'peony'], tone: '#f2c4c4',
    desc: '花瓣像屋瓦一樣整齊疊好，凋謝時整朵落下，不拖泥帶水。最安靜的花，往往最有個性。',
    seed: { type: 'pearl', c: '#7c5f54', c2: '#a98a7a', n: 3, s: 1.0 }, sprout: { type: 'dicot', g: G.dark, s: 1.15, prof: P.leaf },
    build(b, st, r) {
      const lf = (f, k = 1) => b.at(f, () => leaf(b, { phi: 0, L: 0.078 * k, W: 0.024 * k, prof: P.leaf, tilt: 0.95 + r.s(0.15), bend: 0.35, fold: 0.3, cup: 0.05, saw: 0.05, g: [vary(G.dark[0], r), vary(G.dark[1], r)], nu: 9, nv: 4 }));
      const Bn = [[2.5, 0.4], [0.6, 0.38], [4.6, 0.43], [5.6, 0.34], [1.6, 0.33]]; Bn.forEach(([a, L], i) => { const p = path({ x: Math.cos(a) * 0.012, z: Math.sin(a) * 0.012, L: L * HK[st], az: a, th0: 0.2, arch: 0.22, wob: 0.6, ph: i, n: 8 }); stem(b, p, 0.0068, 0.0036, ['#8f7a6c', '#a89a80'], 6);
        const m = st === 2 ? 6 : 9; for (let j = 0; j < m; j++) lf(p.fr(lerp(0.24, 0.98, j / (m - 1)), j * GOLDEN + i), 1); for (const t of [0.45, 0.68]) { const q = p.at(t), a2 = a + (t > 0.5 ? 1.2 : -1.2), bp = path({ x: q[0], y: q[1], z: q[2], L: 0.1 * HK[st], az: a2, th0: 0.8, arch: -0.3, n: 4 }); stem(b, bp, 0.0032, 0.0024, ['#8f7a6c', '#a89a80'], 4); for (let j = 0; j < 4; j++) lf(bp.fr(lerp(0.35, 1, j / 3), j * GOLDEN), 0.86); }
        const c = [['#e4a0a6', '#f4cccb'], ['#f4dcd6', '#fdf3ee'], ['#dd8f98', '#efbabd'], ['#e4a0a6', '#f4cccb'], ['#f4dcd6', '#fdf3ee']][i]; if (st === 4 && i !== 3) b.at(toward(p, r, { u: 0.55, f: 0.9, j: 0.15 }), () => b.at(T(0, 0.012, 0), () => H.camellia(b, { R: [0.054, 0.05, 0.056, 0, 0.048][i], n: 48, c }, r))); else if (st >= 3) b.at(p.fr(1), () => ballBud(b, 0.0145, c[0], G.sage, r)); });
    },
  },
];
