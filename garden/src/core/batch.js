// 紙雕幾何產生器：花瓣、葉片、紙板、捲紙條、車削件……全部累積到一個大網格，減少繪製次數
import * as THREE from 'three';
import { C, mix, lighten, TAU, PI, clamp, smooth } from './util.js';

// 花紋編號（在著色器裡畫出來的壓紋）
export const PAT = { none: 0, crepe: 1, vein: 2, para: 3, check: 4, lace: 5, rays: 6, speck: 7, stars: 8, scale: 9, stripe: 10, feather: 11, wood: 12, stone: 13, weave: 14, foliage: 15, spots: 16, soil: 17, print: 18, honey: 19, marble: 20, net: 21, china: 22, gingham: 23, waffle: 24, tulle: 25, dots: 26, vein2: 27 };

class Buf {
  constructor(size, cap) { this.a = new Float32Array(cap * size); this.size = size; this.n = 0; }
  need(k) { if ((this.n + k) * this.size > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, (this.n + k) * this.size)); b.set(this.a); this.a = b; } }
}

// 輪廓：回傳 t(0..1) 位置的寬度比例
export const prof = (a = 0.6, base = 0.4, q = 2.4, r = 2, p = 1) => (t) => {
  if (t <= a) { const k = t / a; return base + (1 - base) * Math.sin((PI / 2) * Math.pow(k, p)); }
  const k = (t - a) / (1 - a);
  return Math.pow(Math.max(0, 1 - Math.pow(k, q)), 1 / r);
};
export const P = {
  round: prof(0.62, 0.3, 2.6, 2),       // 圓瓣（玫瑰、毛茛）
  broad: prof(0.58, 0.55, 2.6, 2),      // 寬圓瓣（罌粟、山茶）
  strap: prof(0.55, 0.5, 4, 2),         // 長條圓頭（雛菊）
  narrow: prof(0.5, 0.35, 2.4, 1.6),    // 細長
  point: prof(0.42, 0.35, 1.5, 1.05),   // 尖瓣（百合）
  drop: prof(0.66, 0.12, 2.2, 1.8),     // 水滴
  tulip: prof(0.46, 0.55, 2.0, 1.5),
  leaf: prof(0.36, 0.1, 1.5, 1.05),     // 一般葉
  lance: prof(0.3, 0.3, 1.6, 1.05),     // 披針葉
  blade: prof(0.25, 0.75, 1.7, 1.02),   // 劍葉
  heart: prof(0.3, 0.35, 1.7, 1.25),
  spoon: prof(0.72, 0.14, 2.4, 2),
  flame: prof(0.38, 0.45, 1.25, 1.0),
};

const COLS = {
  1: [-1, 1], 2: [-1, 0, 1], 4: [-1, -0.62, 0, 0.62, 1], 6: [-1, -0.86, -0.42, 0, 0.42, 0.86, 1], 8: [-1, -0.92, -0.62, -0.3, 0, 0.3, 0.62, 0.92, 1],
};
const UP = { 1: 2, 2: 4, 4: 6, 6: 8, 8: 8 }, DOWN = { 1: 1, 2: 2, 4: 2, 6: 4, 8: 6 };
const _m3 = new THREE.Matrix3();

export class Batch {
  constructor(cap = 2048) {
    this.P = new Buf(3, cap); this.N = new Buf(3, cap); this.K = new Buf(3, cap); this.U = new Buf(2, cap); this.A = new Buf(4, cap);
    this.idx = []; this.m = new THREE.Matrix4(); this.st = [];
    this.pat = 0; this.sway = 0; this.trans = 0; this.glow = 0;
    this.q = 1; // 細節倍率：近景 1.5、遠景 0.7
  }
  get count() { return this.P.n; }
  get tris() { return this.idx.length / 3; }
  // ---- 座標堆疊 ----
  push(m) { this.st.push(this.m); this.m = m ? this.m.clone().multiply(m) : this.m.clone(); return this; }
  pop() { this.m = this.st.pop(); return this; }
  at(m, fn) { this.push(m); fn(this); this.pop(); return this; }
  // 暫時改變紙張屬性
  set(o, fn) {
    const s = { pat: this.pat, sway: this.sway, trans: this.trans, glow: this.glow };
    Object.assign(this, o); if (fn) { fn(this); Object.assign(this, s); } return this;
  }
  // ---- 頂點 ----
  vert(x, y, z, c, u = 0, v = 0) {
    if (typeof c === 'string') c = C(c);
    const e = this.m.elements, P = this.P, i = P.n;
    P.need(1); this.N.need(1); this.K.need(1); this.U.need(1); this.A.need(1);
    const p = P.a, o = i * 3;
    p[o] = e[0] * x + e[4] * y + e[8] * z + e[12];
    p[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
    p[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    const k = this.K.a; k[o] = c[0]; k[o + 1] = c[1]; k[o + 2] = c[2];
    const uv = this.U.a; uv[i * 2] = u; uv[i * 2 + 1] = v;
    const a = this.A.a, q = i * 4; a[q] = this.pat; a[q + 1] = this.sway; a[q + 2] = this.trans; a[q + 3] = this.glow;
    P.n++; this.N.n++; this.K.n++; this.U.n++; this.A.n++;
    return i;
  }
  tri(a, b, c) { this.idx.push(a, b, c); }
  quad(a, b, c, d) { this.idx.push(a, b, c, a, c, d); }
  // 由三角面累積出平滑法線
  smoothFrom(v0, i0) {
    const p = this.P.a, n = this.N.a, ix = this.idx;
    for (let i = v0 * 3; i < this.P.n * 3; i++) n[i] = 0;
    for (let i = i0; i < ix.length; i += 3) {
      const a = ix[i] * 3, b = ix[i + 1] * 3, c = ix[i + 2] * 3;
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
      const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      for (const q of [a, b, c]) { n[q] += nx; n[q + 1] += ny; n[q + 2] += nz; }
    }
    for (let i = v0 * 3; i < this.P.n * 3; i += 3) {
      const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
      if (l === 1 && n[i] === 0 && n[i + 1] === 0 && n[i + 2] === 0) n[i + 1] = 1;
    }
    return this;
  }
  // 通用曲面：fn(i, j) → [x,y,z,color,u,v]
  surf(nu, nv, fn, closed = false) {
    const v0 = this.count, i0 = this.idx.length;
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const r = fn(i / nu, j / nv, i, j); this.vert(r[0], r[1], r[2], r[3], r[4] || 0, r[5] || 0); }
    const w = nv + 1;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = v0 + i * w + j; this.quad(a, a + 1, a + w + 1, a + w); }
    this.smoothFrom(v0, i0);
    if (closed) { // 車削件接縫兩側的法線取平均
      const n = this.N.a;
      for (let i = 0; i <= nu; i++) {
        const a = (v0 + i * w) * 3, b = (v0 + i * w + nv) * 3;
        const x = n[a] + n[b], y = n[a + 1] + n[b + 1], z = n[a + 2] + n[b + 2], l = Math.hypot(x, y, z) || 1;
        n[a] = n[b] = x / l; n[a + 1] = n[b + 1] = y / l; n[a + 2] = n[b + 2] = z / l;
      }
    }
    return this;
  }

  /* 花瓣／葉片：沿著長度捲曲、橫向凹凸、邊緣留一圈較淡的「剪紙邊」
     座標：花軸 = +Y，往 phi 方向向外張開；tilt 0 = 直立閉合，PI/2 = 平攤，>PI/2 = 反捲 */
  petal(o) {
    const L = o.L, W = o.W, pr = o.prof || P.round, tilt = o.tilt ?? 1.2, bend = o.bend || 0, bendP = o.bendP || 1.4, tip = o.tip || 0, tipP = o.tipP || 5;
    const cup = o.cup || 0, wrap = o.wrap || 0, ruf = o.ruf || 0, rufN = o.rufN || 2, edge = o.edge || 0, tw = o.tw || 0;
    const notch = o.notch || 0, nW = o.nW || 0.4, teeth = o.teeth || 0, teethN = o.teethN || 3, saw = o.saw || 0, fold = o.fold || 0;
    let nu = o.nu || 6, nv = o.nv || 4; const phi = o.phi || 0, ph = o.ph ?? phi * 3.1;
    const c0 = C(o.c0), c1 = C(o.c1 ?? o.c0), cm = o.cm ? C(o.cm) : null, ce = o.ce ? C(o.ce) : lighten(c1, 0.55), cw = o.ew ?? 0.75, gp = o.gp || 1;
    if (this.q > 1.2) { nv = UP[nv]; nu = Math.round(nu * this.q); if (saw) nu |= 1; } else if (this.q < 0.8 && nu > 3) { nv = DOWN[nv]; nu = Math.max(3, Math.round(nu * this.q)); }
    const vs = COLS[nv], v0 = this.count, i0 = this.idx.length, cp = Math.cos(phi), sp = Math.sin(phi);
    const sPat = this.pat; if (o.pat !== undefined) this.pat = o.pat;
    let r = o.r0 || 0, y = o.y0 || 0, pt = 0;
    for (let i = 0; i <= nu; i++) {
      const s = i / nu, t = 1 - Math.pow(1 - s, o.dense || 1.5); // 頂端取樣較密，輪廓才圓
      const tm = (t + pt) / 2, am = tilt + bend * Math.pow(tm, bendP) + tip * Math.pow(tm, tipP);
      r += Math.sin(am) * L * (t - pt); y += Math.cos(am) * L * (t - pt); pt = t;
      const a = tilt + bend * Math.pow(t, bendP) + tip * Math.pow(t, tipP), dr = Math.sin(a), dy = Math.cos(a), nr = -dy, ny = dr;
      let w = W * Math.max(pr(t), i === nu && !o.flatTip ? 0 : 0.02);
      if (saw && i > 0 && i < nu) w *= 1 - saw * (i % 2);
      const bell = Math.sin(PI * Math.min(1, t * 0.92 + 0.08)), g = Math.pow(t, gp);
      for (let j = 0; j < vs.length; j++) {
        const v = vs[j], av = Math.abs(v), v2 = v * v;
        let off = cup * w * v2 * (0.35 + 0.65 * bell) + edge * w * v2 * v2 + (ruf ? ruf * L * Math.sin(rufN * TAU * t + ph + v * 2.4) * av * av * smooth(0.15, 0.6, t) : 0) + fold * w * av;
        if (ruf) off += ruf * 0.6 * L * Math.sin(v * 5.2 + ph * 1.7) * smooth(0.72, 1, t);
        const dl = -L * ((o.arcTip || 0) * v2 + notch * Math.exp(-(v / nW) * (v / nW)) + teeth * (0.5 + 0.5 * Math.cos(v * PI * teethN + PI))) * smooth(0.45, 1, t);
        const tv = v * w, ct = tw ? Math.cos(tw * t) : 1, stw = tw ? Math.sin(tw * t) : 0;
        const R = r + nr * (off + tv * stw) + dr * dl, Y = y + ny * (off + tv * stw) + dy * dl, tan = tv * ct;
        let xr = R, xt = tan;
        if (wrap) { const rr = Math.max(Math.abs(R), w * 0.42) * (R < 0 ? -1 : 1), an = tan / Math.abs(rr); xr = R + (rr * Math.cos(an) - rr) * wrap; xt = tan + (Math.abs(rr) * Math.sin(an) - tan) * wrap; }
        let c = cm ? (g < 0.5 ? mix(c0, cm, g * 2) : mix(cm, c1, g * 2 - 1)) : mix(c0, c1, g);
        if (o.stripe) c = mix(c, o.stripe, Math.exp(-v2 * (o.stripeK || 26)) * (o.stripeA || 0.8) * (1 - t * 0.35));
        if (o.margin) c = mix(c, o.margin, smooth(0.45, 0.95, Math.max(av, (t - 0.62) * 2.4)) * (o.marginA || 1));
        if (av > 0.99 || (i === nu)) c = mix(c, ce, cw);
        this.vert(xr * cp - xt * sp, Y, xr * sp + xt * cp, c, v, t);
      }
    }
    const k = vs.length;
    for (let i = 0; i < nu; i++) for (let j = 0; j < k - 1; j++) { const a = v0 + i * k + j; this.idx.push(a, a + 1, a + k, a + 1, a + k + 1, a + k); }
    this.pat = sPat;
    return this.smoothFrom(v0, i0);
  }
  // 一圈花瓣
  ring(n, o, rnd, jit = {}) {
    const off = o.phi || 0;
    for (let i = 0; i < n; i++) {
      const q = { ...o, phi: off + (i / n) * TAU + (rnd ? rnd.s(jit.phi ?? 0.04) : 0) };
      if (rnd) { q.tilt = (o.tilt ?? 1.2) + rnd.s(jit.tilt ?? 0.05); q.L = o.L * (1 + rnd.s(jit.L ?? 0.04)); q.bend = (o.bend || 0) + rnd.s(jit.bend ?? 0.05); }
      if (o.each) o.each(q, i, n);
      this.petal(q);
    }
    return this;
  }

  // 沿路徑的圓管（莖、藤、鐵件）
  tube(pts, r, c, seg = 6, o = {}) {
    const v0 = this.count, i0 = this.idx.length, n = pts.length, rf = typeof r === 'function' ? r : () => r, cf = typeof c === 'function' ? c : (() => { const k = C(c); return () => k; })();
    let px = 0, py = 0, pz = 1; // 平行移動座標框
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      if (i === 0 && Math.abs(tz) > 0.9) { px = 1; pz = 0; }
      const d = px * tx + py * ty + pz * tz; px -= d * tx; py -= d * ty; pz -= d * tz; const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
      const qx = ty * pz - tz * py, qy = tz * px - tx * pz, qz = tx * py - ty * px, t = i / (n - 1), R = rf(t), k = cf(t);
      for (let j = 0; j <= seg; j++) { const an = (j / seg) * TAU, cs = Math.cos(an) * R, sn = Math.sin(an) * R; this.vert(pts[i][0] + px * cs + qx * sn, pts[i][1] + py * cs + qy * sn, pts[i][2] + pz * cs + qz * sn, k, j / seg * 2 - 1, t); }
    }
    const w = seg + 1;
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = v0 + i * w + j; this.quad(a, a + 1, a + w + 1, a + w); }
    if (o.cap) { const e = pts[n - 1], k = C(o.capC || cf(1)), c1 = this.vert(e[0], e[1], e[2], k); const b = v0 + (n - 1) * w; for (let j = 0; j < seg; j++) this.tri(b + j, b + j + 1, c1); }
    this.smoothFrom(v0, i0);
    const N = this.N.a; for (let i = 0; i < n; i++) { const a = (v0 + i * w) * 3, b = (v0 + i * w + seg) * 3; for (let k = 0; k < 3; k++) { const s = (N[a + k] + N[b + k]) / 2; N[a + k] = N[b + k] = s; } }
    return this;
  }

  // 捲紙條：在 XY 平面上的曲線，厚 t、深 d（沿 Z），邊緣顏色較淡，做鐵藝渦卷與蕾絲花邊
  ribbon(pts, t, d, c, edge, closed = false) {
    const ce = C(edge || lighten(c, 0.35)), cs = C(c), n = pts.length, h = d / 2;
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = closed ? pts[(i - 1 + n) % n] : pts[Math.max(0, i - 1)], b = closed ? pts[(i + 1) % n] : pts[Math.min(n - 1, i + 1)];
      let x = b[0] - a[0], y = b[1] - a[1]; const l = Math.hypot(x, y) || 1; x /= l; y /= l;
      const k = (typeof t === 'function' ? t(i / (n - 1)) : t) / 2; L.push([pts[i][0] - y * k, pts[i][1] + x * k]); R.push([pts[i][0] + y * k, pts[i][1] - x * k]);
    }
    const strip = (A, B, za, zb, col) => { const v0 = this.count, i0 = this.idx.length; const m = closed ? n + 1 : n; for (let i = 0; i < m; i++) { const q = i % n; this.vert(A[q][0], A[q][1], za, col, -1, i); this.vert(B[q][0], B[q][1], zb, col, 1, i); } for (let i = 0; i < m - 1; i++) { const a = v0 + i * 2; this.quad(a, a + 1, a + 3, a + 2); } this.smoothFrom(v0, i0); };
    strip(L, R, h, h, ce); strip(R, L, -h, -h, ce); strip(R, R, h, -h, cs); strip(L, L, -h, h, cs);
    if (!closed) for (const [i, s] of [[0, 1], [n - 1, -1]]) { const v0 = this.count, i0 = this.idx.length; const a = this.vert(L[i][0], L[i][1], h * s, ce), b = this.vert(L[i][0], L[i][1], -h * s, ce), e = this.vert(R[i][0], R[i][1], -h * s, ce), f = this.vert(R[i][0], R[i][1], h * s, ce); this.quad(a, b, e, f); this.smoothFrom(v0, i0); }
    return this;
  }

  // 帶倒角的紙盒：稜線較亮，像對摺的卡紙
  box(w, h, d, c, o = {}) {
    const b = Math.min(o.bevel ?? 0.012, w / 3, h / 3, d / 3), x = w / 2, y = h / 2, z = d / 2, k = C(c), ke = C(o.edge || lighten(c, 0.35)), kt = C(o.top || c);
    const face = (p, col, uvs) => { const v0 = this.count, i0 = this.idx.length; p.forEach((q, i) => this.vert(q[0], q[1], q[2], col, uvs ? uvs[i][0] : 0, uvs ? uvs[i][1] : 0)); for (let i = 1; i < p.length - 1; i++) this.tri(v0, v0 + i, v0 + i + 1); this.smoothFrom(v0, i0); };
    const X = x - b, Y = y - b, Z = z - b;
    const uw = [[-w, -h], [w, -h], [w, h], [-w, h]].map((q) => [q[0] / 2, q[1] / 2]), ud = [[-d, -h], [d, -h], [d, h], [-d, h]].map((q) => [q[0] / 2, q[1] / 2]), ut = [[-w, -d], [w, -d], [w, d], [-w, d]].map((q) => [q[0] / 2, q[1] / 2]);
    face([[-X, -Y, z], [X, -Y, z], [X, Y, z], [-X, Y, z]], k, uw); face([[X, -Y, -z], [-X, -Y, -z], [-X, Y, -z], [X, Y, -z]], k, uw);
    face([[x, -Y, Z], [x, -Y, -Z], [x, Y, -Z], [x, Y, Z]], k, ud); face([[-x, -Y, -Z], [-x, -Y, Z], [-x, Y, Z], [-x, Y, -Z]], k, ud);
    face([[-X, y, Z], [X, y, Z], [X, y, -Z], [-X, y, -Z]], kt, ut); if (!o.noBottom) face([[-X, -y, -Z], [X, -y, -Z], [X, -y, Z], [-X, -y, Z]], k, ut);
    const sp = this.pat; this.pat = 0;
    for (const s of [1, -1]) for (const t of [1, -1]) {
      const f = s * t > 0 ? 1 : -1, F = (p) => face(f > 0 ? p : p.slice().reverse(), ke);
      F([[s * x, t * Y, Z], [s * x, t * Y, -Z], [s * X, t * y, -Z], [s * X, t * y, Z]]);
      F([[-X, s * y, t * Z], [-X, s * Y, t * z], [X, s * Y, t * z], [X, s * y, t * Z]]);
      F([[s * X, -Y, t * z], [s * x, -Y, t * Z], [s * x, Y, t * Z], [s * X, Y, t * z]]);
      for (const q of [1, -1]) { const g = s * t * q > 0; const p = [[s * x, t * Y, q * Z], [s * X, t * y, q * Z], [s * X, t * Y, q * z]]; face(g ? p : p.reverse(), ke); }
    }
    this.pat = sp;
    return this;
  }

  // 2D 圖形剪下來的厚紙片（XY 平面，厚度往 +Z），側邊用較淡的紙芯色
  slab(shape, depth, c, o = {}) {
    const k = C(c), ke = C(o.edge || lighten(c, 0.5)), kb = C(o.back || c), cv = o.curve || 10, bv = o.bevel || 0;
    const pts = shape.extractPoints ? shape.extractPoints(cv) : { shape, holes: [] };
    let out = pts.shape.map((p) => (p.isVector2 ? p : new THREE.Vector2(p[0], p[1]))), holes = pts.holes || [];
    if (out.length > 2 && out[0].distanceTo(out[out.length - 1]) < 1e-6) out = out.slice(0, -1);
    if (THREE.ShapeUtils.isClockWise(out)) out = out.slice().reverse();
    holes = holes.map((h) => { h = h.length > 2 && h[0].distanceTo(h[h.length - 1]) < 1e-6 ? h.slice(0, -1) : h; return THREE.ShapeUtils.isClockWise(h) ? h : h.slice().reverse(); });
    const tris = THREE.ShapeUtils.triangulateShape(out, holes), all = out.concat(...holes);
    const cf = o.colorAt, z1 = depth;
    let v0 = this.count, i0 = this.idx.length;
    for (const p of all) this.vert(p.x, p.y, z1, cf ? cf(p.x, p.y) : k, p.x, p.y);
    for (const t of tris) this.tri(v0 + t[0], v0 + t[1], v0 + t[2]);
    this.smoothFrom(v0, i0);
    if (!o.noBack) { v0 = this.count; i0 = this.idx.length; for (const p of all) this.vert(p.x, p.y, 0, cf ? cf(p.x, p.y) : kb, p.x, p.y); for (const t of tris) this.tri(v0 + t[0], v0 + t[2], v0 + t[1]); this.smoothFrom(v0, i0); }
    const sp = this.pat; this.pat = 0;
    if (depth > 0) for (const L of [out, ...holes]) {
      const n = L.length;
      for (let i = 0; i < n; i++) {
        const a = L[i], b = L[(i + 1) % n]; v0 = this.count; i0 = this.idx.length;
        const e = cf && !o.edge ? lighten(cf(a.x, a.y), 0.45) : ke;
        this.vert(a.x, a.y, 0, e); this.vert(b.x, b.y, 0, e); this.vert(b.x, b.y, z1, e); this.vert(a.x, a.y, z1, e); this.quad(v0, v0 + 1, v0 + 2, v0 + 3); this.smoothFrom(v0, i0);
      }
    }
    this.pat = sp;
    return this;
  }

  // 車削件：花盆、噴泉、欄杆。prof = [[半徑, 高], …]，flute = 直向瓜稜
  lathe(pr, seg, c, o = {}) {
    const cf = typeof c === 'function' ? c : (() => { const k = C(c); return () => k; })(), fl = o.flute || 0, fa = o.fluteA || 0.06, n = pr.length, arc = o.arc || TAU, a0 = o.a0 || 0;
    const hard = o.hard !== false; // 轉折處切開法線，保留紙片接合的俐落感
    const segs = [];
    let cur = [0];
    for (let i = 1; i < n; i++) {
      cur.push(i);
      if (i < n - 1 && hard) { const a = Math.atan2(pr[i][1] - pr[i - 1][1], pr[i][0] - pr[i - 1][0]), b = Math.atan2(pr[i + 1][1] - pr[i][1], pr[i + 1][0] - pr[i][0]); let d = Math.abs(a - b); if (d > PI) d = TAU - d; if (d > 0.6) { segs.push(cur); cur = [i]; } }
    }
    segs.push(cur);
    for (const sg of segs) {
      this.surf(sg.length - 1, seg, (u, v, i, j) => {
        const q = pr[sg[i]], an = a0 + v * arc, fk = q[2] === undefined ? 1 : q[2], R = q[0] * (1 + (fl ? fa * fk * Math.cos(an * fl) : 0));
        return [Math.cos(an) * R, q[1], -Math.sin(an) * R, cf(sg[i] / (n - 1), v, q), v * 2 - 1, sg[i] / (n - 1)];
      }, arc >= TAU - 0.001);
    }
    return this;
  }
  // 小圓珠（低面數）
  ball(x, y, z, r, c, o = {}) {
    const k = C(c), nu = o.nu || 5, nv = o.nv || 7, sy = o.sy || 1, k2 = o.c2 ? C(o.c2) : k;
    return this.push(new THREE.Matrix4().makeTranslation(x, y, z)).surf(nu, nv, (u, v) => { const a = u * PI, b = v * TAU, s = Math.sin(a) * r; return [Math.cos(b) * s, -Math.cos(a) * r * sy, -Math.sin(b) * s, mix(k, k2, u), v * 2 - 1, u]; }, true).pop();
  }
  // 圓盤
  disc(r, y, c, seg = 16, o = {}) {
    const k = C(c), ke = o.edge ? C(o.edge) : k, v0 = this.count, i0 = this.idx.length;
    this.vert(0, y + (o.dome || 0), 0, k, 0, 0);
    for (let j = 0; j <= seg; j++) { const a = (j / seg) * TAU; this.vert(Math.cos(a) * r, y, -Math.sin(a) * r, ke, Math.cos(a), Math.sin(a)); }
    for (let j = 0; j < seg; j++) this.tri(v0, v0 + 1 + j, v0 + 2 + j);
    return this.smoothFrom(v0, i0);
  }
  // 併入現成的 three 幾何
  add(g, c, o = {}) {
    const k = C(c), pos = g.attributes.position, nor = g.attributes.normal, v0 = this.count, nm = _m3.getNormalMatrix(this.m).elements;
    for (let i = 0; i < pos.count; i++) {
      this.vert(pos.getX(i), pos.getY(i), pos.getZ(i), o.colorAt ? o.colorAt(pos.getX(i), pos.getY(i), pos.getZ(i)) : k, 0, 0);
      const x = nor.getX(i), y = nor.getY(i), z = nor.getZ(i), a = nm[0] * x + nm[3] * y + nm[6] * z, b = nm[1] * x + nm[4] * y + nm[7] * z, e = nm[2] * x + nm[5] * y + nm[8] * z, l = Math.hypot(a, b, e) || 1, q = (v0 + i) * 3;
      this.N.a[q] = a / l; this.N.a[q + 1] = b / l; this.N.a[q + 2] = e / l;
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.idx.push(v0 + g.index.getX(i)); else for (let i = 0; i < pos.count; i++) this.idx.push(v0 + i);
    return this;
  }
  // 植物：愈高愈會隨風擺動
  swayByHeight(h, amt = 1, pow = 1.6) { const p = this.P.a, a = this.A.a; for (let i = 0; i < this.count; i++) a[i * 4 + 1] = amt * Math.pow(clamp(p[i * 3 + 1] / h), pow); return this; }
  // 靠近地面的地方稍微壓暗
  groundShade(h = 0.12, k = 0.35) { const p = this.P.a, c = this.K.a; for (let i = 0; i < this.count; i++) { const f = 1 - k * (1 - smooth(0, h, p[i * 3 + 1])); c[i * 3] *= f; c[i * 3 + 1] *= f; c[i * 3 + 2] *= f; } return this; }

  geometry() {
    const g = new THREE.BufferGeometry(), n = this.count;
    // 算不出方向的法線（例如圓心那一點）改成朝上，不然畫面會出現黑點
    const N = this.N.a; for (let i = 0; i < n * 3; i += 3) if (!(N[i] * N[i] + N[i + 1] * N[i + 1] + N[i + 2] * N[i + 2] > 0.01)) { N[i] = N[i + 2] = 0; N[i + 1] = 1; }
    g.setAttribute('position', new THREE.BufferAttribute(this.P.a.slice(0, n * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.N.a.slice(0, n * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(this.K.a.slice(0, n * 3), 3));
    g.setAttribute('puv', new THREE.BufferAttribute(this.U.a.slice(0, n * 2), 2));
    g.setAttribute('aux', new THREE.BufferAttribute(this.A.a.slice(0, n * 4), 4));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.idx) : new Uint16Array(this.idx), 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
}

// ---- 平面曲線工具（給捲紙條用） ----
export function spiral(cx, cy, r0, r1, a0, turns, n = 26) { const p = []; for (let i = 0; i <= n; i++) { const t = i / n, a = a0 + turns * TAU * t, r = r0 + (r1 - r0) * Math.pow(t, 0.85); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; }
export function bez(p0, p1, p2, p3, n = 14) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; const f = (k) => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]; o.push(p0.length > 2 ? [f(0), f(1), f(2)] : [f(0), f(1)]); } return o; }
export function arc(cx, cy, r, a0, a1, n = 16, ry = r) { const p = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]); } return p; }
// C 形渦卷：兩端各一個小螺旋
export function cScroll(x0, y0, x1, y1, bulge, curl = 0.32, turns = 1.1) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, r = L * curl, s = Math.sign(bulge) || 1;
  const mid = bez([x0, y0], [x0 + nx * bulge * 1.3, y0 + ny * bulge * 1.3], [x1 + nx * bulge * 1.3, y1 + ny * bulge * 1.3], [x1, y1], 16);
  const end = (p, q, sg) => { const a = Math.atan2(p[1] - q[1], p[0] - q[0]); const cx = p[0] + Math.cos(a - sg * PI / 2) * r * -1 * 0 + Math.cos(a + sg * PI / 2) * r, cy = p[1] + Math.sin(a + sg * PI / 2) * r; const out = []; for (let i = 1; i <= 22; i++) { const t = i / 22, an = a - sg * PI / 2 + sg * turns * TAU * t, rr = r * (1 - 0.86 * t); out.push([cx + Math.cos(an) * rr, cy + Math.sin(an) * rr]); } return out; };
  const a = end(mid[0], mid[1], s).reverse(), b = end(mid[mid.length - 1], mid[mid.length - 2], -s);
  return [...a, ...mid, ...b];
}
// 2D 圖形工具
export function shapeFrom(pts, holes) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))); if (holes) for (const h of holes) s.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1])))); return s; }
export function scallop(cx, cy, rx, ry, n, bump, seg = 5) { const p = []; for (let i = 0; i < n * seg; i++) { const a = (i / (n * seg)) * TAU, k = 1 + bump * Math.abs(Math.sin((a * n) / 2)); p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return p; }
export function roundRect(w, h, r, n = 5) { const p = [], x = w / 2 - r, y = h / 2 - r; for (const [cx, cy, a] of [[x, -y, -PI / 2], [x, y, 0], [-x, y, PI / 2], [-x, -y, PI]]) for (let i = 0; i <= n; i++) { const an = a + (i / n) * PI / 2; p.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]); } return p; }
