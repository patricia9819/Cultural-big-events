// 片尾標題：五個剪紙字，一層一層疊起來，用金線吊在夜空裡
import { THREE, Batch, PAT, mat, LAYER, C, lighten, darken, mix, clamp, lerp, smooth, rng, V, PI, TAU } from './kit.js';
import { paperMaterial } from '../../garden/src/core/paper.js';
import GLYPH from './title.json';

function shapes(ch) { const p = new THREE.ShapePath(); for (const c of GLYPH[ch].c) { c.forEach((q, i) => { if (!i) p.moveTo(q[0] - 0.5, q[1] - 0.38); else if (q.length === 2) p.lineTo(q[0] - 0.5, q[1] - 0.38); else if (q.length === 4) p.quadraticCurveTo(q[0] - 0.5, q[1] - 0.38, q[2] - 0.5, q[3] - 0.38); else p.bezierCurveTo(...q.map((v, k) => v - (k % 2 ? 0.38 : 0.5))); }); p.currentPath.closePath(); } return p.toShapes(false); }
// grow：往外長胖多少；深度 d；正面顏色 c0（下）到 c1（上），側面 e
function layer(ch, grow, d, z, c0, c1, e, aux) {
  const g = new THREE.ExtrudeGeometry(shapes(ch), { depth: d, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelOffset: grow - 0.008, bevelSegments: 3, curveSegments: 10 }), P = g.attributes.position, N = g.attributes.normal, n = P.count, col = new Float32Array(n * 3), puv = new Float32Array(n * 2), ax = new Float32Array(n * 4), A = C(c0), B = C(c1), E = C(e);
  for (let i = 0; i < n; i++) { const y = P.getY(i), f = N.getZ(i) > 0.9, k = f ? mix(A, B, smooth(-0.45, 0.5, y + P.getX(i) * 0.3)) : E; col.set(k, i * 3); puv[i * 2] = P.getX(i) * 6; puv[i * 2 + 1] = y * 6; ax.set(aux, i * 4); } g.translate(0, 0, z); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('puv', new THREE.BufferAttribute(puv, 2)); g.setAttribute('aux', new THREE.BufferAttribute(ax, 4)); g.deleteAttribute('uv'); return g;
}
const SKIN = [['#f2a9b8', '#f9cfd4'], ['#b7a5e0', '#d9ccf1'], ['#f0c98a', '#fae3b5'], ['#f3b0a6', '#fad3c8'], ['#9ec7b6', '#cfe5d3']];
export class Title {
  // rows：每一排的字；size：一個字多大（公尺）；at：中心
  constructor(scene, rows, size, at, o = {}) {
    this.g = new THREE.Group(); this.g.position.set(...at); scene.add(this.g); this.L = []; const M = paperMaterial({ grain: [1.6, 6] }), gap = o.gap || 1.06, lead = o.lead || 1.16; let k = 0;
    rows.forEach((row, j) => [...row].forEach((ch, i) => { const h = new THREE.Group(), x = (i - (row.length - 1) / 2) * size * gap + (o.shift ? o.shift[j] : 0) * size, y = ((rows.length - 1) / 2 - j) * size * lead, [a, b] = SKIN[k % 5]; const body = new THREE.Group(), card = new THREE.Group(), leafG = new THREE.Group(); body.scale.setScalar(size); card.position.y = 0.46; leafG.position.y = -0.46; card.add(leafG); body.add(card); for (const [gr, d, z, c0, c1, e, ax] of [[0.05, 0.018, -0.07, '#e9c27c', '#f6dca0', '#f3d695', [0, 0, 0, -0.9]], [0.034, 0.022, -0.03, a, b, lighten(C(b), 0.4), [0, 0, 0.2, 0.1]], [0.0, 0.03, 0.02, '#fff6ea', '#ffffff', '#ffffff', [0, 0, 0.35, 0.3]]]) { const m = new THREE.Mesh(layer(ch, gr, d, z, c0, c1, e, ax), M); m.layers.enable(LAYER.shadow); m.frustumCulled = false; leafG.add(m); }
      // 兩條金線往上吊；字的角落別兩朵小紙花
      const top = 0.5; const t = new Batch(400); t.set({ pat: 0, glow: -0.8 }, () => { for (const s of [-0.24, 0.24]) t.tube([[s, top - 0.06, -0.03], [s * 0.96, top + 5, -0.03]], 0.0045, '#f0d59c', 4); }); const tm = new THREE.Mesh(t.geometry(), M); tm.frustumCulled = false; body.add(tm); const fl = new THREE.Mesh(this._bloom(k), M); fl.layers.enable(LAYER.shadow); leafG.add(fl);
      h.position.set(x, y + size * 5, 0); body.position.y = -size * 5; h.add(body); this.g.add(h); this.L.push({ h, body, card, k, y0: -size * 5, size, ph: k * 1.9 }); k++; }));
  }
  _bloom(k) { const r = rng('tb' + k), b = new Batch(3000), cs = ['#f3a9ba', '#fbe0b0', '#cdbcf0', '#ffd9cf', '#bfe0d2'], P = [[[-0.42, 0.36], [-0.33, 0.44]], [[0.43, 0.4], [0.35, -0.42]], [[-0.36, -0.3], [0.4, -0.2]], [[0.42, 0.33], [-0.42, -0.36]], [[0.44, -0.42], [-0.45, 0.42]]][k % 5]; P.forEach(([x, y], i) => { const R = i ? 0.062 : 0.088, c = C(cs[(k * 2 + i) % 5]); b.at(new THREE.Matrix4().makeTranslation(x, y, 0.075), () => b.at(new THREE.Matrix4().makeRotationX(PI / 2 - 0.12), () => { b.set({ trans: 0.4, glow: 0.18 }, () => { b.ring(6, { phi: i, L: R, W: R * 0.52, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.94 + 0.06)), 0.62), tilt: 1.3, bend: 0.1, cup: 0.25, c0: darken(c, 0.1), c1: lighten(c, 0.3), ce: '#ffffff', nu: 5, nv: 4, pat: PAT.para }); b.ring(5, { phi: 0.4 + i, L: R * 0.6, W: R * 0.34, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.94 + 0.06)), 0.62), tilt: 0.85, bend: 0, cup: 0.3, y0: R * 0.05, c0: darken(c, 0.14), c1: lighten(c, 0.18), nu: 4, nv: 4, pat: 1 }); }); b.set({ pat: 0, glow: -0.7 }, () => b.ball(0, R * 0.16, 0, R * 0.13, '#e9bd68', { nu: 4, nv: 8 })); b.set({ trans: 0.3 }, () => { for (const a of [2.2, 4.4]) b.petal({ phi: a + r.s(0.4), L: R * 1.5, W: R * 0.34, prof: (t) => Math.pow(Math.sin(PI * Math.min(1, t * 0.95 + 0.04)), 0.8), tilt: 1.5, bend: 0.2, fold: 0.2, y0: -R * 0.12, c0: '#86a884', c1: '#bfd3a9', nu: 5, nv: 4, pat: PAT.vein }); }); })); }); return b.geometry(); }
  // t：秒。land[k]：第 k 個字翻正的時間。每個字像立體書的紙片，掛在金線上從平躺翻到正面，晃兩下，最後完全靜止
  at(t, land, still) {
    for (const q of this.L) {
      const x = t - land[q.k], fall = 0.5; if (x < -fall) { q.h.visible = false; continue; } q.h.visible = true; const u = clamp((x + fall) / fall), rest = 1 - smooth(still - 0.8, still, t);
      const flip = x < 0 ? 1.5 * (1 - Math.pow(u, 1.7)) : -0.5 * Math.exp(-3.6 * x) * Math.sin(9.5 * x) * rest, sw = 0.05 * Math.exp(-1.5 * Math.max(0, x)) * Math.sin(5.2 * x + q.ph) * rest;
      q.card.rotation.x = flip; q.card.scale.setScalar(lerp(0.55, 1, 1 - Math.pow(1 - u, 2.2))); q.body.position.y = q.y0 + q.size * 0.55 * Math.pow(1 - u, 2.4); q.h.rotation.set(0, sw * 3.2, sw * 0.55);
    }
  }
}
void [clamp, lerp, V, TAU];
