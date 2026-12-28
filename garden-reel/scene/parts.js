// 讓一株花的零件各自動起來：蓋模型的時候，把每個零件佔了哪些頂點、放在哪個位置記下來，之後就能單獨移動、旋轉、展開
import { THREE, Batch, mat, LAYER, clamp, lerp, smooth, outBack, PI, TAU } from './kit.js';
import { buildPlant } from '../../garden/src/flora/index.js';
import { buildOpen } from './bloom.js';

const at0 = Batch.prototype.at; let R = null;
Batch.prototype.at = function (m, fn) { if (!R) return at0.call(this, m, fn); const n = { a: this.count, kids: [] }, up = R.cur; up.kids.push(n); R.cur = n; at0.call(this, m, (b) => { n.m = b.m.clone(); fn(b); }); n.b = this.count; R.cur = up; return this; };
const record = (fn) => { const root = { kids: [] }; R = { cur: root }; try { return [fn(), root]; } finally { R = null; } };

const _v = new THREE.Vector3(), _n = new THREE.Vector3(), M4 = () => new THREE.Matrix4(), T = (x, y, z) => M4().makeTranslation(x, y, z), RX = (a) => M4().makeRotationX(a), RY = (a) => M4().makeRotationY(a), RZ = (a) => M4().makeRotationZ(a), S = (x, y, z) => M4().makeScale(x, y ?? x, z ?? x), mul = (...L) => L.reduce((a, m) => a.multiply(m), M4());
const about = (p, m) => mul(T(p.x, p.y, p.z), m, T(-p.x, -p.y, -p.z)), org = (n) => new THREE.Vector3().setFromMatrixPosition(n.m);

export class Moving {
  constructor(id, o = {}) {
    this.id = id; this.o = { q: 1.5, seed: 'a', ...o }; this.K = KINDS[id]; this.mesh = new THREE.Mesh(undefined, mat().fine); this.mesh.layers.enable(LAYER.shadow); this.mesh.layers.enable(LAYER.height); this.build(1); if (this.K.init) this.K.init(this);
  }
  build(u) { const { q, seed } = this.o, [g, root] = record(() => (this.K.open ? buildOpen(this.id, u, seed, q, this.K.open) : buildPlant(this.id, 4, seed, q, { hands: true }))); if (this.geo) this.geo.dispose(); this.geo = this.mesh.geometry = g; this.root = root; this.P0 = g.attributes.position.array.slice(); this.N0 = g.attributes.normal.array.slice(); this.P = g.attributes.position; this.N = g.attributes.normal; g.boundingSphere.radius += 0.4; }
  // 整個零件一起搬動
  rigid(n, D) { const nm = new THREE.Matrix3().getNormalMatrix(D), { P0, N0 } = this, P = this.P.array, N = this.N.array; for (let i = n.a * 3; i < n.b * 3; i += 3) { _v.set(P0[i], P0[i + 1], P0[i + 2]).applyMatrix4(D); _n.set(N0[i], N0[i + 1], N0[i + 2]).applyMatrix3(nm).normalize(); P[i] = _v.x; P[i + 1] = _v.y; P[i + 2] = _v.z; N[i] = _n.x; N[i + 1] = _n.y; N[i + 2] = _n.z; } }
  // 像扇子一樣收合：在零件自己的座標裡，把角度乘上 k
  fan(n, k, a = n.a, b = n.b) { const inv = n.m.clone().invert(), nm = new THREE.Matrix3().getNormalMatrix(inv), nb = new THREE.Matrix3().getNormalMatrix(n.m), { P0, N0 } = this, P = this.P.array, N = this.N.array, kk = Math.max(0.03, k); for (let i = a * 3; i < b * 3; i += 3) { _v.set(P0[i], P0[i + 1], P0[i + 2]).applyMatrix4(inv); _n.set(N0[i], N0[i + 1], N0[i + 2]).applyMatrix3(nm); const r = Math.hypot(_v.x, _v.y), f = Math.atan2(_v.x, _v.y), s = Math.sin(f), c = Math.cos(f), nr = _n.x * s + _n.y * c, nt = (_n.x * c - _n.y * s) / kk, f2 = f * k, s2 = Math.sin(f2), c2 = Math.cos(f2); _v.set(r * s2, r * c2, _v.z * lerp(1.5, 1, clamp(k))).applyMatrix4(n.m); _n.set(nr * s2 + nt * c2, nr * c2 - nt * s2, _n.z).applyMatrix3(nb).normalize(); P[i] = _v.x; P[i + 1] = _v.y; P[i + 2] = _v.z; N[i] = _n.x; N[i + 1] = _n.y; N[i + 2] = _n.z; } }
  // u：0 還沒打開、1 完全打開；t：秒，打開後繼續輕輕動
  set(u, t = 0) { this.K.pose(this, u, t); this.P.needsUpdate = this.N.needsUpdate = true; return this; }
}

const all = (n, f, L = []) => { for (const k of n.kids) { if (f(k)) L.push(k); all(k, f, L); } return L; };
const KINDS = {
  // 孔雀開屏：三層羽毛從一束慢慢展開，打開後輕輕抖一下
  peacock: {
    init(s) { s.f = s.root.kids.filter((k) => { const p = org(k); return Math.abs(p.x) < 1e-6 && Math.abs(p.y - 0.16) < 1e-4 && p.z < 0; }).map((n) => { const d = new THREE.Vector3(0, 1, 0).transformDirection(n.m); return { n, p: org(n), a: Math.atan2(d.x, d.y), q: org(n).z < -0.025 ? 0 : org(n).z < -0.01 ? 1 : 2 }; }); if (s.f.length !== 30) throw new Error('孔雀羽毛數不對 ' + s.f.length); },
    pose(s, u, t) { for (const { n, p, a, q } of s.f) { const v = clamp((u - (2 - q) * 0.07 - Math.abs(a) * 0.07) / 0.76), k = lerp(0.05, 1, outBack(v, 1.3)), g = lerp(0.62, 1, outBack(clamp(v * 1.5), 1.1)), sh = v >= 1 ? 0.011 * Math.sin(t * 34 + a * 9) * Math.max(0, Math.sin(t * 1.3)) : 0; s.rigid(n, about(p, mul(RZ(-a * (k - 1) + sh), RX(-0.1 * (1 - v)), S(g)))); } },
  },
  // 摩天輪：輪子轉，花籃永遠朝下
  ferriswheel: {
    init(s) { s.w = s.root.kids.find((k) => k.kids.length > 8 && Math.abs(org(k).x) < 1e-6); s.g = s.w.kids.slice(-8).map((n) => ({ n, p: org(n) })); s.c = org(s.w); },
    pose(s, u, t) { const th = -(s.spin ?? 0.55) * t - 1.7 * (1 - outBack(u, 0.6)), c = s.c, rot = about(c, RZ(th)); s.rigid(s.w, rot); s.g.forEach(({ n, p }, i) => { const q = p.clone().applyMatrix4(rot), sw = 0.05 * Math.sin(t * 2.2 + i * 1.3) + 0.12 * (1 - clamp(u)); s.rigid(n, mul(T(q.x, q.y, q.z), RZ(sw), S(outBack(clamp(u * 2.2 - i * 0.13), 1.6) || 0.001), T(-p.x, -p.y, -p.z))); }); },
  },
  // 蕾絲摺扇：四把扇子一把接一把「唰」地打開，扇面上的小花最後才冒出來
  lacefan: {
    init(s) { s.f = s.root.kids.filter((k) => k.kids.length >= 9); if (s.f.length !== 4) throw new Error('扇子數不對 ' + s.f.length); },
    pose(s, u, t) { s.f.forEach((n, i) => { const v = clamp(u * 1.75 - i * 0.25), k = lerp(0.07, 1, outBack(v, 1.5)) + (v >= 1 ? 0.018 * Math.sin(t * 2 + i * 2) : 0); s.fan(n, k, n.a, n.kids[0].a); n.kids.forEach((c, j) => { const L = c.m.clone().premultiply(n.m.clone().invert()), q = new THREE.Vector3().setFromMatrixPosition(L); if (q.y < 0) return; const r = Math.hypot(q.x, q.y), f = Math.atan2(q.x, q.y) * k, e = Math.max(0.001, outBack(clamp((v - 0.62) * 3.4 - (j % 5) * 0.12), 1.9)); s.rigid(c, mul(n.m, T(r * Math.sin(f), r * Math.cos(f), q.z), S(e), T(-q.x, -q.y, -q.z), n.m.clone().invert())); }); }); },
  },
  // 飛馬羽花：翅膀由下往上展開，再拍兩下
  pegasus: {
    init(s) { s.f = s.root.kids.filter((k) => k.kids.length >= 3 && k.kids[0].kids.length === 21 && k.kids[1].kids.length === 21); if (s.f.length !== 3) throw new Error('飛馬花數不對 ' + s.f.length); },
    pose(s, u, t) { s.f.forEach((n, i) => { const v = clamp(u * 1.5 - i * 0.22), e = outBack(v, 1.7), fl = 0.2 * Math.sin(t * 5.2 + i * 0.9) * (v >= 1 ? 0.45 + 0.55 * Math.exp(-Math.max(0, t - 1.2) * 0.6) : v); for (const w of n.kids.slice(0, 2)) { const inv = w.m.clone().invert(); s.rigid(w, mul(w.m, RY(0.9 * (1 - e) - fl * 0.8), RZ(-1.15 * (1 - e) + fl), S(lerp(0.35, 1, e)), inv)); } }); },
  },
  // 玻璃罩玫瑰：花苞打開，玻璃罩再輕輕降下來
  clocherose: {
    open: { t0: 0.1, l0: 0.55, lag: 0.45 },
    init(s) { s.find = () => { s.d = s.root.kids.find((k) => { const p = org(k); return Math.abs(p.x) + Math.abs(p.z) < 1e-6 && Math.abs(p.y - 0.021) < 1e-5; }); if (!s.d) throw new Error('找不到玻璃罩'); const A = s.geo.attributes.aux.array, P = s.P0; for (let i = s.d.a; i < s.d.b; i++) if (Math.abs(A[i * 4 + 2] - 0.9) < 0.02 && Math.abs(A[i * 4 + 3] - 0.12) < 0.02) { const x = P[i * 3], z = P[i * 3 + 2], q = Math.hypot(x, z), a = Math.atan2(z, x), c = [1.95, 1.72, 0.72].reduce((m, v) => (Math.abs(v - a) < Math.abs(m - a) ? v : m)), n = c + (a - c) * 0.32; P[i * 3] = Math.cos(n) * q; P[i * 3 + 2] = Math.sin(n) * q; } }; s.find(); s.u = 1; },
    pose(s, u, t) { const [bloom, dome] = Array.isArray(u) ? u : [u, 1]; if (Math.abs(bloom - s.u) > 1e-4) { s.build(bloom); s.find(); s.u = bloom; } const e = clamp(dome), y = 0.42 * Math.pow(1 - e, 2.2); s.rigid(s.d, mul(T(0, 0.021 + y, 0), RY((1 - e) * 1.6), S(dome <= 0 ? 0.0001 : lerp(0.75, 1, outBack(clamp(e * 2), 1.2))), T(0, -0.021, 0))); void t; },
  },
};
void [smooth, PI, TAU, all];
