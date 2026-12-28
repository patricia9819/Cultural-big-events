// 花朵展示架：採收的花插瓶擺上去。櫃子是兩面的，一次只看得到一面；翻面時整座轉半圈，換上另一輯的花
import { THREE, Batch, Scatter, PAT, P, W, mesh, both, mat, shapeFrom, scallop, arc, bez, cScroll, mix, lerp, smooth, clamp, rng, vary, T, M, RX, RY, RZ, S, TAU, PI, LAYER } from './craft.js';
import { bead } from '../flora/kit.js';
import { buildPlant } from '../flora/index.js';
import { handMeshes, setHands } from './plants.js';
import { lite } from './lite.js';
import { ROWS, rowsOf } from '../game/shelf.js';
import { easeOutBack } from '../core/util.js';

const AZ = (-114 * PI) / 180, R = 8.3, AXIS = -0.32; // 離廣場中心的方向與距離；轉軸在櫃子背面
export const SHELF = { az: AZ, x: Math.sin(AZ) * R, z: -Math.cos(AZ) * R, rot: -AZ, h: 2.42, hw: 0.99, d0: -0.34, d1: 0.38 };
// 客人來拿花時站的地方：花架的右前方，面向來看花架的你
export const STAND = (() => { const px = Math.sin(AZ) * 5, pz = -Math.cos(AZ) * 5, a = AZ + (27 * PI) / 180, x = px + Math.sin(a) * 2.25, z = pz - Math.cos(a) * 2.25; return { x, z, rot: Math.atan2(px - x, pz - z) - 0.25 }; })();
const VASE = ['#f7d9dc', '#dfe9f3', '#f6ecd2', '#e4dcf0', '#dcebe2', '#fbeee6'], DEEP = (i) => 0.52 - i * 0.075, Z = (i) => 0.02 + (3 - i) * 0.045, FRONT_Z = (i) => Z(i) - 0.038 + DEEP(i) / 2; // 第 i 層層板（0 最下面）的深度、前後位置、前緣在哪裡
const _m = new THREE.Matrix4(), _c = new THREE.Color(), _v = new THREE.Vector3();

// 一面 n 個位子各在哪裡（由上往下、由左往右）：x、y 是瓶底，h、w 是花最多可以多高多寬
export function places(v, n) {
  const out = [], R = rowsOf(v, n), d = [0, 0.5, 0.5, 0.5, 0.44, 0.365, 0.304][Math.max(...R)]; R.forEach((k, row) => { const i = ROWS - 1 - row; for (let j = 0; j < k; j++) out.push({ x: (j - (k - 1) / 2) * d, y: 0.138 + i * 0.44, z: FRONT_Z(i) - 0.125, i, h: i === 3 ? 0.395 : 0.27, w: Math.min(0.42, d * 0.98), f: FRONT_Z(i) }); }); return out;
}

function vase() {
  const b = new Batch(900), g = new Batch(300); b.lathe([[0.0001, 0], [0.034, 0], [0.052, 0.016], [0.058, 0.04], [0.05, 0.07], [0.034, 0.092], [0.031, 0.104], [0.041, 0.118], [0.037, 0.117], [0.026, 0.1]], 26, (t) => mix('#ffffff', '#fffdf8', t * 0.55), { hard: false });
  g.set({ pat: 0, glow: -0.9 }, () => g.lathe([[0.0325, 0.09], [0.0365, 0.095], [0.0325, 0.1]], 24, W.goldL, { hard: false })); return [b.geometry(), g.geometry()];
}

// 櫃子的一面。z = 0 是層板中間，背板在 AXIS
function cabinet() {
  const b = new Batch(16000), sc = new Scatter(), r = rng('shelf'), w = 1.9, H = 1.98, dk = '#aebfc6', d2 = '#c3d2d6', ed = '#f2f6f4';
  b.set({ pat: PAT.wood }, () => {
    b.at(T(0, H / 2, -0.3), () => b.box(w, H, 0.04, dk));
    const side = [[0, 0], [0.62, 0], [0.62, 0.46], ...bez([0.62, 0.5], [0.6, 0.6], [0.48, 0.54], [0.46, 0.66], 8), [0.44, 1.04], ...bez([0.43, 1.1], [0.41, 1.2], [0.32, 1.14], [0.3, 1.27], 8), [0.3, H], [0, H]];
    for (const s of [-1, 1]) b.at(M(T(s > 0 ? w / 2 + 0.05 : -w / 2, 0, AXIS), RY(-PI / 2)), () => b.slab(shapeFrom(side), 0.05, d2, { edge: ed }));
    for (let i = 0; i < ROWS; i++) b.at(T(0, 0.12 + i * 0.44, Z(i) - 0.05), () => b.box(w + 0.03, 0.035, DEEP(i), '#eef2ee', { bevel: 0.008 }));
  });
  // 側面：沿著輪廓的象牙白飾線和一朵小花，翻面的時候看得到；兩半接起來的地方用一條木條蓋住
  const line = [[0.05, 0.07], [0.565, 0.07], [0.565, 0.45], ...bez([0.565, 0.48], [0.55, 0.545], [0.44, 0.49], [0.405, 0.64], 8), [0.39, 1.03], ...bez([0.38, 1.08], [0.365, 1.15], [0.28, 1.09], [0.245, 1.25], 8), [0.245, H - 0.07], [0.05, H - 0.07], [0.05, 0.07]];
  for (const s of [-1, 1]) b.at(M(T(s * (w / 2 + 0.05), 0, AXIS), RY((s * PI) / 2)), () => b.set({ pat: 0 }, () => { const m = (q) => [-s * q[0], q[1]]; b.ribbon(line.map(m), 0.011, 0.012, '#fdf8ee', '#ffffff'); b.at(T(-s * 0.21, 0.82, 0.012), () => { b.slab(shapeFrom(scallop(0, 0, 0.066, 0.066, 9, 0.12)), 0.01, '#fdf6ea'); b.at(M(T(0, 0, 0.012), RX(PI / 2)), () => b.ring(8, { L: 0.05, W: 0.017, prof: P.round, tilt: 1.35, bend: -0.2, c0: '#eeb3bd', c1: '#fbe0e0', nu: 3, nv: 2, pat: 0 })); bead(b, 0, 0, 0.02, 0.012, W.gold); }); }));
  b.set({ pat: PAT.wood }, () => { for (const s of [-1, 1]) b.at(T(s * (w / 2 + 0.052), H / 2, AXIS + 0.017), () => b.box(0.014, H, 0.034, ed)); });
  // 層板前緣的扇形紙花邊，和一條細金線
  for (let i = 0; i < ROWS; i++) b.at(T(0, 0.09 + i * 0.44, Z(i) - 0.05 + DEEP(i) / 2), () => { for (let k = 0; k < 25; k++) b.at(T(lerp(-w / 2 + 0.038, w / 2 - 0.038, k / 24), 0, 0), () => b.set({ pat: 0 }, () => b.slab(shapeFrom(arc(0, 0.012, 0.038, PI, TAU, 7)), 0.008, k % 2 ? '#fdf8ee' : '#f6d6d6'))); b.at(T(0, 0.022, 0.006), () => b.set({ pat: 0, glow: -0.9 }, () => b.box(w - 0.04, 0.005, 0.004, W.goldL))); });
  // 山形頂飾
  b.at(T(0, H, AXIS), () => {
    const p = [[-w / 2 - 0.1, 0], [w / 2 + 0.1, 0], [w / 2 + 0.1, 0.08]], top = (t) => 0.08 + 0.34 * Math.pow(1 - Math.abs(t - 0.5) * 2, 1.5) + 0.03 * Math.sin((1 - Math.abs(t - 0.5) * 2) * PI); for (let i = 0; i <= 24; i++) { const t = i / 24; p.push([lerp(w / 2 + 0.04, -w / 2 - 0.04, t), top(t)]); } p.push([-w / 2 - 0.1, 0.08]); b.set({ pat: PAT.wood }, () => b.slab(shapeFrom(p), 0.48, d2, { edge: ed }));
    b.set({ pat: 0 }, () => {
      b.at(T(0, 0.2, 0.485), () => { b.slab(shapeFrom(scallop(0, 0, 0.1, 0.1, 9, 0.12)), 0.014, '#fdf6ea'); b.at(T(0, 0, 0.016), () => b.at(RX(PI / 2), () => b.ring(8, { L: 0.075, W: 0.024, prof: P.round, tilt: 1.35, bend: -0.2, c0: '#eeb3bd', c1: '#fbe0e0', nu: 4, nv: 2, pat: 0 }))); bead(b, 0, 0, 0.03, 0.018, W.gold); });
      for (const s of [-1, 1]) b.at(T(0, 0, 0.492), () => b.ribbon(cScroll(0.16, 0.14, 0.62, 0.1, 0.05, 0.16, 1.1).map(([x, y]) => [s * x, y]), 0.012, 0.016, '#fdf8ee', '#ffffff'));
      b.at(T(0, 0.45, 0.25), () => b.lathe([[0.05, 0], [0.03, 0.03], [0.02, 0.05], [0.05, 0.1], [0.03, 0.15], [0.0001, 0.2]], 12, '#f6ede0', { hard: false }));
    });
  });
  // 屋簷下一串小燈，晚上會亮
  { const n = 11, q = (t) => [lerp(-0.9, 0.9, t), H - 0.026 - 0.02 * Math.sin(((t * 5) % 1) * PI), AXIS + 0.465]; b.set({ pat: 0 }, () => b.tube([...Array(41)].map((_, i) => q(i / 40)), 0.0022, '#e9d9bd', 4)); for (let i = 0; i < n; i++) { const [x, y, z] = q((i + 0.5) / n); b.set({ pat: 0, glow: 1.5, trans: 0.4 }, () => b.at(T(x, y - 0.018, z), () => b.at(S(1, 1.25, 1), () => b.ball(0, 0, 0, 0.0125, i % 2 ? '#fdeecb' : '#fbdcd2', { nu: 6, nv: 9 })))); b.set({ pat: 0, glow: -0.8 }, () => b.at(T(x, y - 0.004, z), () => b.lathe([[0.006, -0.004], [0.006, 0.004], [0.0001, 0.005]], 8, W.gold))); } }
  // 屋角的小玫瑰花飾
  const RS = ['#f6c6ce', '#fdeee6', '#efb1bd', '#fbdcd6'], LF = ['#a9c19b', '#c1d3ac', '#b6caa2', '#9db593'];
  for (const s of [-1, 1]) for (let i = 0; i < 30; i++) { const t = Math.pow(i / 29, 1.25), x = s * lerp(0.98, 0.4, t), y = H + 0.05 + 0.1 * smooth(0, 0.35, t) + 0.17 * smooth(0.25, 1, t), z = AXIS + 0.47, k = 1 - 0.55 * t; sc.on('leaf', [x + r.s(0.03), y + r.s(0.035) * k, z + r.s(0.02)], [s * r.s(0.7), 0.35 + r.s(0.6), 1], 0.062 * (0.6 + 0.4 * k) * (1 + r.s(0.2)), vary(r.pick(LF), r, 0.08), r, 0.4); if (i % 3 === 0) sc.on(i % 2 ? 'blossom' : 'rosette', [x + r.s(0.02), y + 0.012 + r.s(0.02), z + 0.03], [r.s(0.3), 0.25, 1], (i % 2 ? 0.032 : 0.05) * (0.62 + 0.38 * k), r.pick(RS), r, 0.15); }
  return [b.geometry(), sc.build(0.04)];
}

class Slot {
  constructor(g) { this.g = new THREE.Group(); g.add(this.g); this.id = null; this.mesh = null; this.hands = null; this.k = 1; this.out = 0; this.lod = ''; this.hop = 0; this.p = null; }
  // 換上模型並縮放到放得進這一格
  put(geo, lod) {
    const b = geo.boundingBox, p = this.p, s = (this.s = Math.min(p.h / b.max.y, p.w / Math.max(b.max.x - b.min.x, b.max.z - b.min.z))); this.lod = lod; if (!this.mesh) { this.mesh = new THREE.Mesh(geo, mat().fine); this.mesh.layers.enable(LAYER.shadow); this.mesh.layers.enable(LAYER.height); this.g.add(this.mesh); } else this.mesh.geometry = geo; this.g.position.set(p.x, p.y + 0.095, p.z); this.g.rotation.y = 0.1; this.top = b.max.y * s + 0.095;
    if (this.hands) this.g.remove(...this.hands); this.hands = handMeshes(geo.userData.hands); if (this.hands) this.g.add(...this.hands); this.size();
  }
  clear() { if (this.mesh) this.g.remove(this.mesh); if (this.hands) this.g.remove(...this.hands); this.mesh = this.hands = null; this.lod = ''; this.out = 0; }
  size() { if (!this.mesh) return; const e = this.out ? 1 - smooth(0, 1, this.k) : this.k < 1 ? easeOutBack(this.k) : 1, z = Math.max(0.001, this.s * e * (1 + 0.07 * Math.sin(clamp(this.hop) * PI))); this.mesh.scale.setScalar(z); if (this.hands) setHands(this.hands, z); }
}

export class ShelfSet {
  constructor(world) {
    this.w = world; const root = (this.root = new THREE.Group()); root.position.set(SHELF.x, 0, SHELF.z); root.rotation.y = SHELF.rot; this.pivot = new THREE.Group(); this.pivot.position.z = AXIS; root.add(this.pivot); world.scene.add(root);
    const [cab, sc] = cabinet(), [vg, gg] = vase(); this.face = [0, 1].map((k) => {
      const g = new THREE.Group(), q = new THREE.Group(); g.rotation.y = k * PI; g.position.set(0, 0, 0); q.position.z = -AXIS; g.add(q); this.pivot.add(g); q.add(mesh(cab, 'std')); for (const m of sc) q.add(k ? m.clone() : m); const im = [vg, gg].map((geo) => { const m = new THREE.InstancedMesh(geo, mat().fine, 24); m.count = 0; m.frustumCulled = false; m.layers.enable(LAYER.shadow); m.layers.enable(LAYER.height); q.add(m); return m; }); g.visible = !k; return { g, q, im, slots: [...Array(24)].map(() => new Slot(q)), L: [], at: [], v: 0 };
    });
    this.cur = 0; this.turn = null; this.lean = 0; this.leaning = false; this.want = 'far'; this.far = new Map(); this.mid = new Map(); this.full = new Map(); this.queue = [];
  }
  get flipping() { return !!this.turn; }
  get front() { return this.face[this.cur]; }
  // 這一面要擺什麼：L 是 [{ id, on }]，on 表示架上有現貨；id 是空的就只有瓶子。dir 不是 0 就翻面
  show(v, L, { dir = 0, anim = true } = {}) {
    if (this.turn) { this.wait = [v, L]; return; } if (dir) { const f = this.face[1 - this.cur]; this.turn = { k: 0, from: this.pivot.rotation.y, to: (this.cur + Math.sign(dir)) * PI }; this.lean = 0; this.leaning = false; this._lay(f, v, L, false); f.g.visible = true; this.w.dirty(1.0); return; }
    this._lay(this.front, v, L, anim);
  }
  _lay(f, v, L, anim) {
    const at = places(v, v ? L.length : 24); f.v = v; f.L = L; f.at = at; for (const m of f.im) { m.count = at.length; at.forEach((p, i) => { _m.makeTranslation(p.x, p.y, p.z); m.setMatrixAt(i, _m); }); m.instanceMatrix.needsUpdate = true; } at.forEach((p, i) => f.im[0].setColorAt(i, _c.set(VASE[(p.i * 2 + i) % 6]))); if (f.im[0].instanceColor) f.im[0].instanceColor.needsUpdate = true;
    // 同一種花換了位子就直接移過去，不必重做
    const old = new Map(); for (const s of f.slots) if (s.mesh && !s.out) old.set(s.id, s.mesh.geometry); f.slots.forEach((s, i) => {
      const e = L[i], id = e && e.on ? e.id : null, p = at[i]; if (!id) { if (s.mesh && !s.out) { if (anim && s.id) { s.out = 1; s.k = 0; } else s.clear(); } s.id = null; s.p = p; return; }
      const same = s.id === id && s.mesh && !s.out; s.p = p; if (same) { s.put(s.mesh.geometry, s.lod); return; } s.out = 0; s.id = id; const g = old.get(id); if (g) { s.k = 1; s.put(g, this.full.get(id) === g ? 'full' : this.mid.get(id) === g ? 'mid' : 'far'); return; } s.clear(); s.k = anim ? 0 : 1;
    }); this._ask(); this.w.dirty(anim ? 0.7 : 0.05);
  }
  // 還沒做好的模型排隊，每格畫面只做一兩個。far 遠看、mid 省電畫質的近看、full 近看
  _ask() { const want = this.want; this.queue = this.queue.filter((q) => q[0].id === q[1] && q[0].lod !== q[2] && q[2] === want); for (const f of [this.turn ? this.face[1 - this.cur] : this.front, this.front]) for (const s of f.slots) if (s.id && s.lod !== want && !this.queue.some((q) => q[0] === s && q[1] === s.id && q[2] === want)) this.queue.push([s, s.id, want]); }
  _geo(id, lod) {
    const C = this[lod]; let g = C.get(id); if (g) { C.delete(id); C.set(id, g); return g; } const src = this.full.get(id) || buildPlant(id, 4, 'shelf', 0.75); g = lod === 'far' ? lite(src, 36) : lod === 'mid' ? lite(src, 84) : src; C.set(id, g);
    if (lod !== 'far' && C.size > 44) { const used = this._used(); for (const [n, x] of C) if (!used.has(x)) { x.dispose(); C.delete(n); break; } } return g;
  }
  _used() { return new Set(this.face.flatMap((f) => f.slots.map((s) => s.mesh && s.mesh.geometry))); }
  detail(near, low) { const want = near ? (low ? 'mid' : 'full') : 'far'; if (want === this.want) return; this.want = want; this._ask(); }
  flush() { while (this.queue.length) this._make(); }
  _make() { const [s, id, lod] = this.queue.shift(); if (s.id !== id || s.lod === lod) return; const back = s === undefined ? 0 : !this._seen(s); if (s.lod || back) s.k = 1; s.put(this._geo(id, lod), lod); this.w.dirty(s.k < 1 ? 0.6 : 0.05); }
  // 這一格現在朝著觀眾嗎（翻面翻到一半以前，背面的花先做好，不必再冒出來）
  _seen(s) { const f = this.face.find((x) => x.slots.includes(s)); return this.turn ? (f === this.front) === (this.turn.k < 0.5) : f === this.front; }
  hop(i) { const s = this.front.slots[i]; if (s && s.mesh) { s.hop = 1; } }
  update(dt) {
    const t0 = performance.now(); let n = 0; while (this.queue.length && (n < 1 || performance.now() - t0 < 6)) { this._make(); n++; } if (!this.queue.length && this.want === 'far' && this.full.size + this.mid.size) { const used = this._used(); for (const C of [this.full, this.mid]) for (const [k, g] of C) if (!used.has(g)) { g.dispose(); C.delete(k); } }
    if (this.turn) { const t = this.turn; t.k = Math.min(1, t.k + dt / (this.w.rig.calm ? 0.45 : 0.95)); this.pivot.rotation.y = lerp(t.from, t.to, smooth(0, 1, t.k)); if (t.k >= 1) { this.front.g.visible = false; for (const s of this.front.slots) { s.clear(); s.id = null; } this.cur = 1 - this.cur; this.pivot.rotation.y = this.cur * PI; this.turn = null; this.w.dirty(0.05); this._ask(); if (this.wait) { const [v, L] = this.wait; this.wait = null; this._lay(this.front, v, L, false); } if (this.onTurned) this.onTurned(); } }
    else if (this.leaning || this.lean) { if (!this.leaning) { this.lean *= Math.exp(-dt * 9); if (Math.abs(this.lean) < 0.002) this.lean = 0; } this.pivot.rotation.y = this.cur * PI + this.lean; }
    for (const f of this.face) if (f.g.visible) for (const s of f.slots) { if (!s.mesh) continue; if (s.k < 1) { s.k = Math.min(1, s.k + dt / (s.out ? 0.32 : 0.55)); if (s.out && s.k >= 1) { s.clear(); this.w.dirty(0.05); continue; } } if (s.hop > 0) s.hop = Math.max(0, s.hop - dt / 0.42); s.size(); }
  }
  // 第 i 個位子在世界裡的位置：k 是高度（0 瓶底、1 花頂）；front 是層板前緣掛小牌的地方
  at(i, k = 0, front = false) { const f = this.front, p = f.at[i]; if (!p) return null; f.q.updateWorldMatrix(true, false); const s = f.slots[i]; return f.q.localToWorld(_v.set(p.x, front ? p.y - 0.012 : p.y + k * (s.mesh ? s.top : 0.12), front ? p.f : p.z)).clone(); }
  // 櫃子的左緣、右緣、頂端（不管現在翻到哪裡）
  edges() { this.root.updateWorldMatrix(true, false); return [[-1.04, 1, 0.2], [1.04, 1, 0.2], [0, SHELF.h, 0.1]].map((p) => this.root.localToWorld(_v.set(...p)).clone()); }
  // 手指左右滑的時候，櫃子跟著轉一點點；放開就彈回來
  nudge(a) { this.lean = a; this.leaning = true; } let() { this.leaning = false; }
}
