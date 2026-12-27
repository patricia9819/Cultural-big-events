// 種子莢：掛在一頂蒲公英小傘下，飄在花的上方。高度會跟著花和鏡頭調整，不會被前面的花擋住
import * as THREE from 'three';
import { Batch, P, PAT } from '../core/batch.js';
import { C, rng, clamp, lerp, TAU, PI, GOLDEN, T, RX, RZ, M, easeOutBack, easeOut } from '../core/util.js';
import { mat } from './craft.js';
import { CELLS } from './plants.js';
import { thread } from '../flora/kit.js';

export const POD = { r: 0.115, y0: 0.05, y1: 0.215, top: 0.27 }; // 點擊範圍：下面的果莢、上面的小傘
let geo = null;
export function podGeo() {
  if (geo) return geo; const b = new Batch(6000), r = rng('pod');
  // 果莢：六片彎彎的苞葉，裡面托著七顆珍珠似的種子
  b.set({ trans: 0.35 }, () => { b.ring(6, { L: 0.085, W: 0.026, r0: 0.012, prof: P.leaf, tilt: 0.95, bend: -1.25, wrap: 0.6, cup: 0.2, c0: '#a9c39c', cm: '#cbdcb4', c1: '#f3d9c4', nu: 8, nv: 4, pat: PAT.para }, r); b.ring(6, { phi: 0.52, L: 0.05, W: 0.02, r0: 0.012, prof: P.leaf, tilt: 1.3, bend: 0.5, c0: '#a9c39c', c1: '#dbe6c2', nu: 6, nv: 4, pat: PAT.vein }, r); });
  b.set({ pat: 0, glow: -0.8 }, () => { for (let i = 0; i < 7; i++) { const a = i * GOLDEN, q = i ? 0.016 : 0; b.ball(Math.cos(a) * q, 0.05 + (i ? 0 : 0.012), Math.sin(a) * q, 0.0125, i % 2 ? '#f7dba0' : '#f8d3d0'); } });
  b.set({ pat: 0 }, () => { b.at(T(0, 0.014, 0), () => b.lathe([[0.02, -0.006], [0.024, 0], [0.02, 0.006]], 14, '#f1b3bd')); for (const s of [-1, 1]) { b.at(M(T(s * 0.008, 0.014, 0.024), RZ(-s * 0.5), RX(PI / 2)), () => b.petal({ phi: s > 0 ? 0 : PI, L: 0.034, W: 0.013, prof: P.round, tilt: 1.35, cup: 0.4, c0: '#eda3b0', c1: '#f9d2d6', nu: 4, nv: 2, pat: 0 })); b.at(M(T(s * 0.006, 0.012, 0.025), RX(PI / 2)), () => b.petal({ phi: PI / 2 + s * 0.45, L: 0.04, W: 0.007, prof: P.blade, tilt: 1.4, c0: '#eda3b0', c1: '#f6c5cb', nu: 4, nv: 1, pat: 0 })); } });
  // 小傘：一根細柄，頂端散開兩圈羽毛般的冠毛
  thread(b, [[0, 0.07, 0], [0.002, 0.12, 0.001], [0.001, 0.165, 0], [0, 0.198, 0]], 0.0021, '#d9c79f', '#f3e6cb');
  b.set({ trans: 0.8, glow: -0.35 }, () => {
    for (const [n, L, th, bd, ph] of [[21, 0.112, 0.92, 0.42, 0], [13, 0.098, 0.5, 0.36, 0.14]]) for (let i = 0; i < n; i++) {
      const a = ph + (i / n) * TAU + r.s(0.05), t0 = th + r.s(0.07), l = L * (1 + r.s(0.07)), p = []; let q = 0.002, y = 0.198; for (let k = 0; k <= 4; k++) { p.push([Math.cos(a) * q, y, Math.sin(a) * q]); const an = t0 + bd * (k / 4); q += (Math.sin(an) * l) / 4; y += (Math.cos(an) * l) / 4; }
      thread(b, p, 0.00125, '#f1e6cf', '#ffffff'); const e = p[4], an = t0 + bd * 0.8; b.at(T(...e), () => { for (const s of [-0.62, 0, 0.62]) b.petal({ phi: a + s, L: s ? 0.013 : 0.017, W: 0.0034, r0: -0.002, prof: P.narrow, tilt: an + 0.1, nu: 2, nv: 2, c0: '#fffdf8', c1: i % 3 ? '#ffffff' : '#fbdfe2', pat: 0, ew: 0.3 }); });
    }
  });
  b.set({ pat: 0, glow: -0.9 }, () => b.ball(0, 0.201, 0, 0.0085, '#f6d58f', { nu: 4, nv: 7 }));
  return (geo = b.geometry());
}

export class Pods {
  constructor(fx) { this.fx = fx; this.map = new Map(); }
  // 前後左右兩株的正中間；伴生的種子莢則飄在那株花旁邊
  _spot(p) { if (p.comp && p.key[0] === 'c') { const c = CELLS[+p.key.slice(1)], l = Math.hypot(c.x, c.z), k = 0.13; return [c.x - (c.x / l) * 0.08 + (c.z / l) * k, c.z - (c.z / l) * 0.08 - (c.x / l) * k, c.y]; } const A = CELLS[p.a], B = CELLS[p.b]; return [(A.x + B.x) / 2, (A.z + B.z) / 2, Math.max(A.y, B.y)]; }
  set(L) {
    const keep = new Set(); for (const p of L) { keep.add(p.key); if (this.map.has(p.key)) { this.map.get(p.key).p = p; continue; } const [x, z, y] = this._spot(p), m = new THREE.Mesh(podGeo(), mat().fine); m.position.set(x, y, z); m.rotation.y = CELLS[p.a].rot; m.scale.setScalar(0.001); this.fx.g.add(m); this.map.set(p.key, { m, k: 0, p, y0: y, y: null, ph: (x * 7 + z * 3) % TAU }); if (this.fx.t > 1) this.fx.burst(x, y + 0.12, z, 'magic'); }
    for (const [k, q] of this.map) if (!keep.has(k)) { this.fx.g.remove(q.m); this.map.delete(k); }
  }
  // 至少要飄多高：不碰到旁邊的花，也不被鏡頭前面的花遮住；最高不超出畫面上緣的按鈕
  want(q, w) {
    const cam = w.cam, o = cam.position, x = q.m.position.x, z = q.m.position.z, dx = x - o.x, dz = z - o.z, D2 = dx * dx + dz * dz, D = Math.sqrt(D2) || 1, b0 = (q.p.a >> 3) * 8; let y = q.y0 + 0.15;
    for (let i = b0; i < b0 + 8; i++) {
      const s = w.plants.slots[i]; if (!s.mesh || s.leaving) continue; const c = CELLS[i], bb = s.mesh.geometry.boundingBox, k = s.mesh.scale.x, hw = Math.max(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z) * k * 0.82, top = c.y + bb.max.y * k * 0.97, ex = c.x - o.x, ez = c.z - o.z;
      if (Math.hypot(c.x - x, c.z - z) < hw + 0.06) y = Math.max(y, top + 0.02);
      const t = (ex * dx + ez * dz) / D2; if (t > 0.05 && t < 0.985 && Math.abs(ex * dz - ez * dx) / D < hw + 0.1 * t) y = Math.max(y, o.y + (top + 0.015 - o.y) / t);
    }
    // 畫面上緣的按鈕和下緣的工具列也不能蓋到它
    const H = w.eng.cssH || 760, tn = Math.tan((cam.fov * PI) / 360), at = (n) => o.y + D * Math.tan(cam.rotation.x + Math.atan(n * tn)), lo = at(-1 + (2 * Math.min(140, H * 0.27)) / H), hi = at(clamp(1 - 180 / Math.max(H, 300), 0.35, 0.8)) - POD.top; return Math.max(q.y0 + 0.1, Math.min(Math.max(y, lo), hi));
  }
  update(dt, w) {
    if (!this.map.size) return; const out = w.rig.level !== 'house' || w.rig.tr, t = this.fx.t; for (const q of this.map.values()) {
      q.k = Math.min(1, q.k + dt / 1.5); if (out) { const y = this.want(q, w); q.y = q.y === null || q.k < 0.02 ? y : q.y + (y - q.y) * (1 - Math.exp(-dt * 3.2)); }
      const k = easeOut(clamp(q.k * 1.1)), m = q.m; m.scale.setScalar(Math.max(0.001, 1.06 * easeOutBack(clamp(q.k * 1.7)))); m.position.y = lerp(q.y0, q.y ?? q.y0 + 0.2, k) + 0.011 * Math.sin(t * 1.15 + q.ph) * k; m.rotation.z = 0.085 * Math.sin(t * 0.9 + q.ph * 1.7); m.rotation.x = 0.06 * Math.sin(t * 0.73 + q.ph); m.rotation.y = CELLS[q.p.a].rot + 0.35 * Math.sin(t * 0.31 + q.ph);
      if (this.fx.r() < dt * 0.8) this.fx.sparkle(m.position.x, m.position.y + 0.07, m.position.z);
    }
  }
}
