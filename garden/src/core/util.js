// 共用小工具：亂數、顏色、矩陣
import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const PI = Math.PI;
export const GOLDEN = Math.PI * (3 - Math.sqrt(5));
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const easeOutBack = (t) => { const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// 可重現的亂數（同一格花每次開啟長得一樣）
export function rng(seed) {
  let s = (typeof seed === 'string' ? hash(seed) : seed) >>> 0 || 1;
  const f = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.r = (a, b) => a + (b - a) * f(); // 範圍
  f.s = (a = 1) => (f() * 2 - 1) * a; // 正負
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.int = (a, b) => Math.floor(f.r(a, b + 1));
  return f;
}
export function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// 顏色：一律用線性空間的 [r,g,b]
const _c = new THREE.Color();
const cache = new Map();
export function C(hex) {
  if (Array.isArray(hex)) return hex;
  let v = cache.get(hex);
  if (!v) { _c.set(hex); v = [_c.r, _c.g, _c.b]; cache.set(hex, v); }
  return v;
}
export const mix = (a, b, t) => { a = C(a); b = C(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
export const lighten = (c, k) => mix(c, '#fffdf8', k);
export const darken = (c, k) => { c = C(c); return [c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k)]; };
export function vary(c, r, amt = 0.05) { c = C(c); const k = 1 + r.s(amt), h = r.s(amt * 0.5); return [c[0] * (k + h), c[1] * k, c[2] * (k - h)]; }

// 矩陣小工具
export const T = (x = 0, y = 0, z = 0) => new THREE.Matrix4().makeTranslation(x, y, z);
export const RX = (a) => new THREE.Matrix4().makeRotationX(a);
export const RY = (a) => new THREE.Matrix4().makeRotationY(a);
export const RZ = (a) => new THREE.Matrix4().makeRotationZ(a);
export const S = (x, y = x, z = x) => new THREE.Matrix4().makeScale(x, y, z);
export const M = (...ms) => { const o = new THREE.Matrix4(); for (const m of ms) o.multiply(m); return o; };
const _y = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _d = new THREE.Vector3(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
// 讓 +Y 對準某個方向的座標框
export function frame(p, d, roll = 0, s = 1) {
  _d.set(d[0], d[1], d[2]).normalize();
  _q.setFromUnitVectors(_y, _d);
  const m = new THREE.Matrix4().compose(_p.set(p[0], p[1], p[2]), _q, _s.set(s, s, s));
  return roll ? m.multiply(RY(roll)) : m;
}
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
