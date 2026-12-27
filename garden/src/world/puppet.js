// 把客人的零件組成會動的紙偶：呼吸、眨眼、抖耳朵、揮手、跳一下
import { THREE, Batch, mesh, lerp, smooth, clamp, PI } from './craft.js';
import { orb, eyeOpen, eyeShut, HEAD, NECK, SHO } from './guestkit.js';
import { CAST1 } from './guestcast.js';
import { CAST2 } from './guestcast2.js';

export const CAST = { ...CAST1, ...CAST2 };
const cache = {}, geo = (fn) => { const b = new Batch(6000); fn(b); return b.geometry(); };
export function parts(id) {
  if (cache[id]) return cache[id]; const D = CAST[id], E = D.eye, at = orb(new Batch(8), D.skull || HEAD, D.sr || [0.122, 0.102, 0.102], '#fff', { nu: 1, nv: 1 }), eyes = (fn) => geo((b) => { for (const q of [1, -1]) fn(b, at(q * E.a, E.e, E.k || 1), E.s, { ...E, lash: E.lash ? q * E.lash : 0 }); });
  return (cache[id] = { body: geo((b) => D.body(b)), head: geo((b) => D.head(b)), open: eyes(eyeOpen), shut: eyes(eyeShut), ears: (D.ears || []).map((e) => ({ at: e.at, geo: geo(e.build) })), armR: geo((b) => D.armR(b)), armL: geo((b) => D.armL(b)), tail: D.tail ? { at: D.tail.at, geo: geo(D.tail.build) } : null });
}
const pivot = (p, ...g) => { const o = new THREE.Group(); o.position.set(...p); o.add(...g); return o; };
export class Puppet {
  constructor(id) {
    const D = CAST[id], L = parts(id), mk = (g) => mesh(g, 'fine'), [sx, sy, sz] = D.sho || SHO; this.id = id; this.D = D; this.t = 0; this.g = new THREE.Group(); this.in = new THREE.Group(); this.g.add(this.in); this.in.scale.setScalar(D.size); this.body = new THREE.Group(); this.torso = mk(L.body); this.body.add(this.torso); this.in.add(this.body);
    this.open = mk(L.open); this.shut = mk(L.shut); this.shut.visible = false; this.head = pivot(D.neck || NECK, mk(L.head), this.open, this.shut); this.armL = pivot([sx, sy, sz], mk(L.armL)); this.armR = pivot([-sx, sy, sz], mk(L.armR)); this.body.add(this.head, this.armL, this.armR);
    this.ears = L.ears.map((e) => { const a = new THREE.Group(), o = new THREE.Group(); a.applyMatrix4(e.at); o.add(mk(e.geo)); a.add(o); this.head.add(a); return o; }); if (L.tail) { const a = new THREE.Group(); a.applyMatrix4(L.tail.at); this.tail = new THREE.Group(); this.tail.add(mk(L.tail.geo)); a.add(this.tail); this.body.add(a); }
  }
  // k：揮手的程度 0–1；ph：揮到哪裡
  wave(k, ph = 0) { const w = this.D.wave || [1.72, -0.35], e = smooth(0, 1, k); this.armL.rotation.set(w[1] * e, 0, e * (w[0] + 0.3 * Math.sin(ph))); }
  smile(on) { this.open.visible = !on; this.shut.visible = !!on; }
  get tris() { let n = 0; this.g.traverse((m) => { if (m.isMesh) n += m.geometry.index.count / 3; }); return n; }
}
