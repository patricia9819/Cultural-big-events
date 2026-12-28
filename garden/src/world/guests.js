// 花園客人的舞臺：木樁座位、像立體卡片一樣展開進場，平常會呼吸、眨眼、抖耳朵、四處看看，還沒打招呼時會向你揮手
import { THREE, Batch, PAT, P, mix, lighten, darken, C, TAU, PI, lerp, smooth, clamp, M, T, RX, RY, RZ, S, rng, mesh, Scatter } from './craft.js';
import { easeOutBack } from '../core/util.js';
import { buildPlant } from '../flora/index.js';
import { tuft } from './decorkit.js';
import { daisy, goldK } from './guestkit.js';
import { Puppet } from './puppet.js';
import { bouquetGeo } from './bouquet.js';

export const SEAT = 0.3; // 座位的高度：站在花圃後面也看得到
const RS = 0.186, HS = 0.262, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
// 坐墊的顏色，跟著每位客人的衣服
const PAD = { rabbit: ['#f3c6cd', '#fff6ee'], hedgehog: ['#cfdcc0', '#fff8ec'], squirrel: ['#e9cfa0', '#fdf3dd'], fox: ['#b9cbe2', '#f5f1ea'], duck: ['#f6dfa0', '#fffaf0'], owl: ['#cdc0e2', '#f8f1f4'], fawn: ['#eec3c0', '#fdf2e8'], sheep: ['#c5d2e8', '#fdf6ee'], penguin: ['#f0b9ae', '#fff3ea'], bear: ['#f5d9b6', '#fff8ee'], mouse: ['#d5c9e6', '#fbf4ef'], robin: ['#bcd5e2', '#fff6ea'] };

let wood = null; const pads = {}, sizes = {};
function stump() {
  if (wood) return wood; const b = new Batch(9000), r = rng('stump'), p0 = r() * 6, p1 = r() * 6, sc = new Scatter();
  // 樹皮：直直的裂紋，底下長出幾條根
  const rough = (a) => 0.034 * Math.sin(a * 11 + p0) + 0.02 * Math.sin(a * 23 + p1), rad = (a, u) => RS * (1 + rough(a) * (1.1 - 0.4 * u) + 0.42 * Math.pow(1 - u, 3.4) * (0.75 + 0.6 * Math.sin(a * 5 + p1)));
  b.set({ pat: PAT.wood }, () => b.surf(9, 78, (u, v) => { const a = v * TAU, q = rad(a, u); return [Math.cos(a) * q, HS * u, Math.sin(a) * q, mix('#9d8270', '#d3b89d', clamp(0.42 + rough(a) * 8 + u * 0.22)), v * 1.2, u * 0.26]; }, true));
  // 切面：一圈一圈的年輪
  b.set({ pat: 0 }, () => { const N = 26, L = [[RS * 1.012, HS - 0.004]]; for (let i = 0; i <= N; i++) { const t = i / N; L.push([Math.max(0.0001, RS * 0.985 * (1 - t)), HS + 0.004 + 0.0012 * Math.sin(t * 40)]); } b.lathe(L, 40, (t) => mix('#f3e2c8', '#d5b793', t < 0.06 ? 1 : 0.5 + 0.5 * Math.sin(t * 42 + 1.2)), { hard: false }); });
  // 青苔、小蘑菇、幾朵雛菊
  b.set({ pat: PAT.foliage }, () => { for (const [a, y, s] of [[0.5, 0.03, 0.05], [0.95, 0.012, 0.062], [2.5, 0.02, 0.055], [4.1, 0.24, 0.036], [4.45, 0.215, 0.044], [4.8, 0.246, 0.03], [5.6, 0.014, 0.058]]) { const q = rad(a, y / HS) * 0.97; b.at(M(T(Math.cos(a) * q, y, Math.sin(a) * q), RY(-a), S(0.55, 0.62, 1)), () => b.ball(0, 0, 0, s, mix('#a9bf93', '#c2d2a6', r()), { nu: 7, nv: 12 })); } });
  const shroom = (a, d, h, R, c) => b.at(M(T(Math.cos(a) * d, 0, Math.sin(a) * d), RZ(-Math.cos(a) * 0.16), RX(Math.sin(a) * 0.16)), () => { b.set({ pat: 0 }, () => b.lathe([[R * 0.42, 0], [R * 0.3, h * 0.5], [R * 0.34, h]], 14, '#fbf1e4', { hard: false })); b.set({ pat: 0, trans: 0.15 }, () => b.lathe([[R * 0.3, h - 0.002], [R, h - 0.001], [R * 0.98, h + R * 0.22], [R * 0.66, h + R * 0.64], [0.0001, h + R * 0.82]], 20, (t) => mix('#fbe6da', c, smooth(0.1, 0.35, t)), { hard: false })); b.set({ pat: 0 }, () => { for (let i = 0; i < 6; i++) { const e = i * 2.4, k = 0.3 + 0.1 * i, y = h + R * 0.82 * Math.sqrt(Math.max(0, 1 - k * k)) - 0.001; b.ball(Math.cos(e) * R * k, y, Math.sin(e) * R * k, R * 0.1, '#fffaf2', { nu: 4, nv: 8 }); } }); });
  shroom(1.25, RS * 1.26, 0.052, 0.034, '#e3a39c'); shroom(1.6, RS * 1.42, 0.034, 0.023, '#e9b7a4'); shroom(2.05, RS * 1.24, 0.042, 0.027, '#e3a39c');
  for (const [a, d, h, R, c] of [[0.62, 1.44, 0.075, 0.026, '#fffaf2'], [0.3, 1.36, 0.06, 0.022, '#fbe2e4'], [2.62, 1.38, 0.07, 0.025, '#fffaf2'], [5.75, 1.4, 0.066, 0.024, '#f3e3f4']]) { const x = Math.cos(a) * RS * d, z = Math.sin(a) * RS * d; b.set({ pat: 0 }, () => b.tube([[x * 0.93, 0, z * 0.93], [x, h, z]], 0.0028, '#9fb78e', 5)); b.at(M(T(x, h, z), RY(-a), RZ(-0.55)), () => daisy(b, R, c)); }
  tuft(sc, r, RS * 1.12, 30); return (wood = { geo: b.geometry(), sc });
}
// 圓坐墊：格子布、荷葉邊、一圈金色滾邊
function pad(id) {
  if (pads[id]) return pads[id]; const b = new Batch(4000), [c, l] = PAD[id] || PAD.rabbit, R = 0.15, y = HS + 0.004, h = SEAT - y; b.set({ trans: 0.25 }, () => { b.ring(30, { L: 0.032, W: 0.021, prof: P.round, tilt: 1.62, bend: 0.3, r0: R * 0.97, y0: y + h * 0.42, c0: l, c1: lighten(C(l), 0.4), nu: 5, nv: 4, pat: PAT.lace }); });
  b.set({ pat: PAT.gingham }, () => b.lathe([[0.0001, y], [R * 0.93, y], [R * 1.0, y + h * 0.3], [R * 0.98, y + h * 0.62], [R * 0.84, y + h * 0.94], [R * 0.5, y + h * 1.0], [0.0001, y + h * 0.97]], 44, C(c), { hard: false })); goldK(b, () => b.tube([...Array(41)].map((_, i) => { const a = (i / 40) * TAU; return [Math.cos(a) * R * 1.003, y + h * 0.46, Math.sin(a) * R * 1.003]; }), 0.0032, '#e3c07e', 5)); return (pads[id] = b.geometry());
}
const measure = (id, p) => (sizes[id] ||= (() => { p.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(p.g, true); return { h: b.max.y, r: Math.min(0.26, Math.max(b.max.x, -b.min.x)) }; })());

export class GuestSet {
  constructor(world) { this.world = world; this.g = new THREE.Group(); world.scene.add(this.g); this.items = new Map(); this.out = []; this.t = 0; this.r = rng('guests'); }
  get(id) { return this.items.get(id) || null; }
  _make(id) {
    const p = new Puppet(id), sz = measure(id, p), g = new THREE.Group(), seat = new THREE.Group(), W = stump(), r = this.r; seat.add(mesh(W.geo, 'fine'), mesh(pad(id), 'fine'), ...W.sc.build(0.1)); p.g.position.y = SEAT; g.add(seat, p.g); this.g.add(g); seat.rotation.y = r.s(0.5);
    return { id, g, p, seat, x: 0, z: 0, rot: 0, k: 0, gone: false, hi: false, on: false, h: SEAT + sz.h, r: sz.r, hy: SEAT + p.head.position.y * p.D.size + 0.1, ph: r() * 9, blink: 1.6, lids: 0, ear: 2.4, ek: p.ears.map(() => 0), wait: 1.7, wk: 0, wt: 0, lt: 0, mode: 0, side: 0, hx: 0, hyw: 0, tz: 0, tzT: 0, yaw: 0, joy: 0, hop: 0, spin: 0, talk: 0, hold: null, lk: 0 };
  }
  // 來了：anim 為 false 時直接出現在那裡（剛打開花園的時候）
  come(id, x, z, rot, o = {}) { const old = this.items.get(id); if (old) this.leave(id, o.anim); const s = this._make(id); Object.assign(s, { x, z, rot, k: o.anim === false ? 1 : 0, hi: !!o.hi, fy: o.see ? wrap(Math.atan2(o.see.x - x, o.see.z - z) - rot) : 0 }); s.g.position.set(x, 0, z); s.g.rotation.y = rot; this.items.set(id, s); if (o.gift || (o.bq && o.bq.f)) this.give(id, o.gift, o.bq); this._pose(s, 0); if (o.anim === false) this.world.dirty(0.05); else { this.world.dirty(1.7); this.world.fx.burst(x, 0.1, z, 'leaf'); } return s; }
  leave(id, anim = true) { const s = this.items.get(id); if (!s) return; this.items.delete(id); if (anim === false) { this._del(s); this.world.dirty(0.05); return; } s.gone = true; s.on = false; this.out.push(s); this.world.dirty(1.1); }
  _del(s) { this.g.remove(s.g); s.g.traverse((m) => { if (m.isInstancedMesh) m.dispose(); }); if (s.hold) s.hold.geometry.dispose(); }
  // 打招呼：瞇著眼睛笑、跳兩下
  greet(id) { const s = this.get(id); if (!s) return; s.hi = true; s.joy = 2.6; s.hop = 1; s.wait = 0; s.wt = 1.5; const y = s.h; this.world.fx.burst(s.x, y - 0.04, s.z, 'heart'); }
  // 開口說話：頭輕輕點著
  say(id) { const s = this.get(id); if (s) { s.talk = 1.5; s.mode = 0; s.lt = 4; } }
  // 收到花：轉一圈，把花拿在手上
  thank(id, f, bq) { const s = this.get(id); if (!s) return; this.give(id, f, bq); s.joy = 3.4; s.spin = 1; s.hop = 1; this.world.fx.burst(s.x, s.h, s.z, 'heart'); this.world.fx.burst(s.x, s.h - 0.12, s.z, 'petal'); }
  // f 一朵花；bq 是一整束
  give(id, f, bq) { const s = this.get(id); if (!s) return; if (s.hold) { s.hold.parent.remove(s.hold); s.hold.geometry.dispose(); s.hold = null; } if (bq && bq.f) return this._hug(s, bq); let g; try { g = buildPlant(f, 4, 'gift', 0.6); } catch { return; } g.computeBoundingBox(); const m = mesh(g, 'fine'), k = 0.2 / Math.max(0.12, g.boundingBox.max.y); m.scale.setScalar(k); m.position.set(0.05, -0.108, 0.04); s.hold = m; s.p.armL.add(m); }
  // 抱著花束：比單朵花大一點，斜斜靠在胸前
  _hug(s, bq) { const g = bouquetGeo(bq, 34), m = mesh(g, 'fine'), k = 0.285 / g.boundingBox.max.y; m.scale.setScalar(k); m.position.set(0.042, -0.18, 0.062); m.rotation.set(0.08, 0, -0.05); s.hold = m; s.p.armL.add(m); }
  // 走近看著牠（on）：身體轉過來，眼睛看著你
  face(id) { for (const s of this.items.values()) s.on = s.id === id; }
  _pose(s, dt) {
    const { p } = s, k = s.k, t = this.t + s.ph, r = this.r, w = this.world, cam = w.cam.position, e1 = s.gone ? smooth(0, 1, clamp(k / 0.3)) : easeOutBack(clamp(k / 0.3)), a = clamp((k - 0.2) / 0.45), up = s.gone ? smooth(0, 1, a) : easeOutBack(a), dep = lerp(0.045, 1, smooth(0.5, 1, clamp((k - 0.2) / 0.8)));
    s.seat.scale.setScalar(Math.max(0.001, e1)); p.g.visible = k > 0.2; const z = p.D.size; p.in.rotation.x = -(1 - up) * PI * 0.5;
    // 呼吸、跳、轉圈
    const br = Math.sin(t * 1.9), u = 1 - s.hop, j = s.hop > 0 ? Math.abs(Math.sin(u * PI * 2)) * (1 - u * 0.35) : 0, sq = s.hop > 0 ? (j - 0.35) * 0.1 : 0; p.in.position.y = j * 0.085; p.in.scale.set(z * (1 - sq * 0.6), z * (1 + sq), z * dep * (1 - sq * 0.6)); p.torso.scale.set(1 + br * 0.006, 1 + br * 0.009, 1 + br * 0.012);
    const dx = cam.x - s.x, dz = cam.z - s.z, D = Math.hypot(dx, dz) || 1, want = wrap(Math.atan2(dx, dz) - s.rot), f = 1 - Math.exp(-dt * 3.2), by = clamp(want, -1.1, 1.1) * (s.on ? 0.78 : 0.3); s.yaw += (by - s.yaw) * (dt ? f : 1); p.g.rotation.y = s.yaw + (s.spin > 0 ? smooth(0, 1, 1 - s.spin) * TAU : 0);
    // 頭：看看你、看看花、看看旁邊
    s.lt -= dt; if (s.lt < 0) { const q = r(); s.lt = r.r(2.2, 5.2); s.mode = s.on || !s.hi ? (q < 0.78 ? 0 : 1) : q < 0.4 ? 0 : q < 0.72 ? 1 : 2; s.side = r.s(1); s.tzT = r.s(0.12); }
    const cy = clamp(wrap(want - s.yaw), -0.62, 0.62), cp = clamp(Math.atan2(cam.y - s.hy, D), -0.3, 0.5), T0 = [[-cp * 0.72, cy], [0.2, clamp(wrap(s.fy - s.yaw), -0.6, 0.6)], [-0.04, s.side * 0.55]][s.mode], g = 1 - Math.exp(-dt * 4); s.hx += (T0[0] - s.hx) * g; s.hyw += (T0[1] - s.hyw) * g; s.tz += (s.tzT - s.tz) * g; const tk = s.talk > 0 ? Math.sin(this.t * 12) * 0.045 * Math.min(1, s.talk * 2) : 0; p.head.rotation.set(s.hx + tk + br * 0.008, s.hyw, s.tz + (s.joy > 0 ? Math.sin(this.t * 5) * 0.05 : 0));
    // 眨眼、抖耳朵、搖尾巴
    s.blink -= dt; if (s.blink < 0) { s.lids = 0.13; s.blink = r() < 0.18 ? 0.32 : r.r(2.2, 5.6); } s.lids = Math.max(0, s.lids - dt); p.smile(s.joy > 0 || s.lids > 0);
    if (p.ears.length) { s.ear -= dt; if (s.ear < 0) { s.ear = r.r(1.8, 6); s.ek[r.int(0, p.ears.length - 1)] = 1; if (r() < 0.3) s.ek.fill(1); } p.ears.forEach((o, i) => { const q = (s.ek[i] = Math.max(0, s.ek[i] - dt / 0.42)), v = q > 0 ? Math.sin((1 - q) * PI * 3) * q : 0; o.rotation.set(v * 0.16 + 0.02 * Math.sin(t * 1.3 + i), 0, v * 0.2 * (i ? -1 : 1)); }); }
    if (p.tail) p.tail.rotation.set(0.03 * Math.sin(t * 1.1), s.joy > 0 ? Math.sin(this.t * 10) * 0.16 : 0, 0.05 * Math.sin(t * 1.5));
    // 揮手：還沒打過招呼的時候，每隔幾秒揮一次
    s.wait -= dt; if (!s.hi && s.wait < 0 && k >= 1 && !s.gone) { s.wt = 2.1; s.wait = r.r(5.5, 8.5); this._puff(s); } s.wt = Math.max(0, s.wt - dt); s.wk += ((s.wt > 0 ? 1 : 0) - s.wk) * (1 - Math.exp(-dt * 8)); const hold = s.hold ? 1 : 0; p.wave(s.wk, this.t * 9); const L = p.armL.rotation; L.x += (1 - s.wk) * (0.035 * Math.sin(t * 1.3) - hold * 0.8 - (s.talk > 0 ? 0.18 : 0)); L.z += (1 - s.wk) * (hold * 0.22 + 0.02 * Math.sin(t * 0.9)); if (s.hold) s.hold.rotation.set(-L.x * 0.8 + 0.12, 0, -L.z - 0.16); p.armR.rotation.x = 0.02 * Math.sin(t * 1.9 + 0.6);
    for (const q of ['joy', 'talk']) s[q] = Math.max(0, s[q] - dt); s.hop = Math.max(0, s.hop - dt / 0.95); s.spin = Math.max(0, s.spin - dt / 0.95);
  }
  // 揮手時飄出一顆小愛心或音符
  _puff(s) { const w = this.world, lv = w.rig.level; if (lv === 'house' || w.rig.busy) return; const r = this.r, q = r() < 0.6 ? 0 : 8, c = C(q ? r.pick(['#c9b8e6', '#a9c8dc']) : r.pick(['#f0a3b4', '#f7c6cf', '#f5d08f'])), far = lv === 'garden' ? 1.7 : 1; w.fx.bits.add({ x: s.x + r.s(0.05), y: s.h + 0.05, z: s.z, vy: 0.13, k: q, s: 0.026 * far, life: 2.1, c, a: r.s(0.3), sw: 0.025, pop: true }); }
  update(dt) {
    this.t += dt; const inn = !!this.world._in; this.g.visible = !inn; for (const s of this.items.values()) { if (s.k < 1) { s.k = Math.min(1, s.k + dt / 1.5); if (s.k >= 1) this.world.dirty(0.05); } if (!inn) this._pose(s, dt); }
    for (const s of [...this.out]) { s.k -= dt / 0.95; if (s.k <= 0 || inn) { this.out.splice(this.out.indexOf(s), 1); this.world.fx.burst(s.x, 0.12, s.z, 'spark'); this._del(s); this.world.dirty(0.05); continue; } this._pose(s, dt); }
  }
}
