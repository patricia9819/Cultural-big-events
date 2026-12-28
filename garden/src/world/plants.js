// 花株管理：每一格的模型、細節層級、長大動畫、時計花的即時指針
import * as THREE from 'three';
import { OUT_CELLS } from './beds.js';
import { IN_CELLS } from './house.js';
import { buildPlant, BY_ID } from '../flora/index.js';
import { Batch } from '../core/batch.js';
import { clockHands } from '../flora/heads.js';
import { clamp, lerp, easeOutBack, smooth, TAU } from '../core/util.js';
import { mat, W } from './craft.js';
import { C } from '../core/util.js';
import { LAYER } from '../core/engine.js';

export const CELLS = [...OUT_CELLS.map((c) => ({ ...c, zone: 'out', s: 1.2, R: 0.3 })), ...IN_CELLS];
export const zoneOf = (i) => CELLS[i].zone;
const SC = { waterlily: 1.05, stardust: 0.95, wisteria: 0.95, butterflyorchid: 0.9, hydrangea: 0.95 }; // 個別品種微調大小

let hg = null;
const handGeo = () => hg || (hg = ['h', 'm'].map((k) => { const b = new Batch(200); clockHands(b, 1, k); return b.geometry(); }));
// 時計花的指針：每朵花兩根，跟著現在的時間走
export const handMeshes = (hs) => { if (!hs || !hs.length) return null; const L = []; for (const h of hs) for (let k = 0; k < 2; k++) { const m = new THREE.Mesh(handGeo()[k], mat().fine); m.matrixAutoUpdate = false; m.userData = { m: h.m, R: h.R, k }; L.push(m); } return L; };
export const setHands = (L, z) => { const d = new Date(), a = [((d.getHours() % 12) + d.getMinutes() / 60) / 12, (d.getMinutes() + d.getSeconds() / 60) / 60]; for (const h of L) { const u = h.userData; h.matrix.makeScale(z, z, z).multiply(u.m).multiply(_r.makeRotationY(-a[u.k] * TAU)).multiply(_s.makeScale(u.R, u.R, u.R)); h.matrixWorldNeedsUpdate = true; } };

export class Plants {
  constructor(world) {
    this.world = world; this.g = new THREE.Group(); world.scene.add(this.g); this.cache = new Map(); this.detail = new Float32Array(CELLS.length).fill(0.75); this.queue = [];
    this.slots = CELLS.map((c) => { const g = new THREE.Group(); g.position.set(c.x, c.y, c.z); g.rotation.y = c.rot; this.g.add(g); return { c, g, mesh: null, key: '', cur: null, k: 1, from: 0, prog: 0, old: null, hands: null }; });
    this._pots();
  }
  // 花房盆栽的土面：顏色跟著濕度變
  _pots() {
    const b = new Batch(300); b.disc(1, 0, '#ffffff', 22, { dome: 0.1 }); this.wet = new Float32Array(IN_CELLS.length).fill(-1); this.pots = new THREE.InstancedMesh(b.geometry(), mat().fine, IN_CELLS.length); const m = new THREE.Matrix4(), K = { table: 0.79, shelf: 0.82, basket: 1.02, nursery: 0.98 };
    IN_CELLS.forEach((c, i) => { const r = c.R * K[c.zone]; m.makeScale(r, r, r).setPosition(c.x, c.y + 0.004, c.z); this.pots.setMatrixAt(i, m); this.pots.setColorAt(i, new THREE.Color(1, 1, 1)); }); this.pots.frustumCulled = false; this.g.add(this.pots); IN_CELLS.forEach((c, i) => this.soil(i + OUT_CELLS.length, 0.3));
  }
  soil(i, m) { const k = i - OUT_CELLS.length; if (k < 0) return; m = clamp(m); if (Math.abs(this.wet[k] - m) < 0.012) return; this.wet[k] = m; const t = smooth(0.05, 0.85, m), a = C(W.soilDry), z = C(W.soilWet); this.pots.setColorAt(k, _c.setRGB(lerp(a[0], z[0], t), lerp(a[1], z[1], t), lerp(a[2], z[2], t))); this.pots.instanceColor.needsUpdate = true; }
  geo(id, st, seed, q) {
    const k = id + st + seed + q; let g = this.cache.get(k); if (g) { this.cache.delete(k); this.cache.set(k, g); return g; }
    g = buildPlant(id, st, seed, q); this.cache.set(k, g); if (this.cache.size > 150) { const used = new Set(this.slots.map((s) => s.mesh && s.mesh.geometry)); for (const [n, x] of this.cache) { if (!used.has(x)) { x.dispose(); this.cache.delete(n); break; } } } return g;
  }
  // p = { id, stage, seed, prog(0–1 階段內進度) } 或 null
  set(i, p, anim = true) {
    const s = this.slots[i], was = s.cur; s.cur = p; if (!p) { if (was) { s.k = 0; s.leaving = true; if (!anim) this._clear(s); } return; }
    s.leaving = false; s.prog = p.prog || 0; const same = was && was.id === p.id && was.stage === p.stage && was.seed === p.seed; if (same) return;
    this._mesh(i); if (anim) { s.k = 0; s.from = was && was.id === p.id ? 0.62 : 0.05; } else s.k = 1; this.world.dirty(anim ? 1.0 : 0.05);
  }
  _clear(s) { if (s.mesh) s.g.remove(s.mesh); if (s.hands) s.g.remove(...s.hands); s.mesh = null; s.hands = null; s.key = ''; s.leaving = false; s.k = 1; this.world.dirty(0.05); }
  _mesh(i) {
    const s = this.slots[i], p = s.cur; if (!p) return; const q = this.detail[i], key = p.id + p.stage + p.seed + q; if (s.key === key && s.mesh) return; s.key = key; const g = this.geo(p.id, p.stage, p.seed, q);
    if (!s.mesh) { s.mesh = new THREE.Mesh(g, mat().fine); s.mesh.layers.enable(LAYER.shadow); s.mesh.layers.enable(LAYER.height); s.g.add(s.mesh); } else s.mesh.geometry = g;
    if (s.hands) s.g.remove(...s.hands); s.hands = handMeshes(g.userData.hands); if (s.hands) s.g.add(...s.hands);
  }
  // 近景換上高細節模型（每格每次只重建一株，避免卡頓）
  setDetail(fn) { this.queue.length = 0; CELLS.forEach((c, i) => { const q = fn(c, i); if (q !== this.detail[i]) this.queue.push([i, q]); }); }
  flush() { while (this.queue.length) this._step(); }
  _step() { const [i, q] = this.queue.shift(); this.detail[i] = q; if (this.slots[i].cur) { this._mesh(i); return true; } return false; }
  update(dt) {
    let n = 0; while (this.queue.length && n < 1) if (this._step()) n++;
    for (const s of this.slots) {
      if (!s.mesh) continue; if (s.k < 1) { s.k = Math.min(1, s.k + dt / (s.leaving ? 0.45 : 1.0)); if (s.leaving && s.k >= 1) { this._clear(s); continue; } }
      const p = s.cur, base = s.c.s * (p ? SC[p.id] || 1 : 1), gr = p ? (p.stage === 4 ? 1 : lerp(0.86, 1.0, clamp(s.prog))) : 1, e = s.leaving ? 1 - smooth(0, 1, s.k) : s.k < 1 ? lerp(s.from, 1, easeOutBack(s.k)) : 1, z = Math.max(0.001, base * gr * e); s.mesh.scale.setScalar(z);
      if (s.hands) setHands(s.hands, z);
    }
  }
  height(i) { const s = this.slots[i]; return s.mesh ? s.mesh.geometry.boundingBox.max.y * s.mesh.scale.x : 0.05; }
}
const _r = new THREE.Matrix4(), _s = new THREE.Matrix4(), _c = new THREE.Color();
