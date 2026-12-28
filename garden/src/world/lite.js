// 遠看用的簡化模型：把空間切成小格，同一格裡的頂點併成一個；細到併成一條線的花莖，補成細長的小紙片
import * as THREE from 'three';

export function lite(g, n = 36) {
  const P = g.attributes.position.array, N = g.attributes.normal.array, K = g.attributes.color.array, U = g.attributes.puv.array, A = g.attributes.aux.array, ix = g.index.array, b = g.boundingBox, V = P.length / 3;
  const c = Math.max(b.max.y - b.min.y, (b.max.x - b.min.x) * 0.8, (b.max.z - b.min.z) * 0.8) / n, id = new Int32Array(V), map = new Map(), S = [];
  for (let i = 0; i < V; i++) {
    const o = i * 3, key = Math.floor((P[o] - b.min.x) / c) + 1024 * (Math.floor((P[o + 1] - b.min.y) / c) + 1024 * Math.floor((P[o + 2] - b.min.z) / c)); let q = map.get(key); if (q === undefined) { q = S.length; map.set(key, q); S.push([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, i]); }
    const s = S[q]; for (let k = 0; k < 3; k++) { s[k] += P[o + k]; s[3 + k] += N[o + k]; s[6 + k] += K[o + k]; } s[9] += A[i * 4 + 1]; s[10]++; id[i] = q;
  }
  const m = S.length, T = new Set(), E = new Set(), out = [], ek = (a, d) => (a < d ? a * m + d : d * m + a);
  for (let i = 0; i < ix.length; i += 3) { const a = id[ix[i]], d = id[ix[i + 1]], e = id[ix[i + 2]]; if (a === d || d === e || a === e) { if (a !== d) E.add(ek(a, d)); else if (d !== e) E.add(ek(d, e)); continue; } const q = [a, d, e].sort((x, y) => x - y), k = (q[0] * m + q[1]) * m + q[2]; if (!T.has(k)) { T.add(k); out.push(a, d, e); } }
  for (let i = 0; i < out.length; i += 3) { E.delete(ek(out[i], out[i + 1])); E.delete(ek(out[i + 1], out[i + 2])); E.delete(ek(out[i], out[i + 2])); }
  const M = m + E.size * 4, pos = new Float32Array(M * 3), nor = new Float32Array(M * 3), col = new Float32Array(M * 3), uv = new Float32Array(M * 2), aux = new Float32Array(M * 4), put = (i, s, dx = 0, dz = 0) => {
    const w = s[10], l = Math.hypot(s[3], s[4], s[5]), f = s[11], ok = l > 0.02 * w; for (let k = 0; k < 3; k++) { pos[i * 3 + k] = s[k] / w; nor[i * 3 + k] = ok ? s[3 + k] / l : N[f * 3 + k]; col[i * 3 + k] = s[6 + k] / w; } pos[i * 3] += dx; pos[i * 3 + 2] += dz; uv[i * 2] = U[f * 2]; uv[i * 2 + 1] = U[f * 2 + 1]; aux[i * 4] = A[f * 4]; aux[i * 4 + 1] = s[9] / w; aux[i * 4 + 2] = A[f * 4 + 2]; aux[i * 4 + 3] = A[f * 4 + 3];
  };
  S.forEach((s, i) => put(i, s)); let v = m; for (const k of E) { const a = S[Math.floor(k / m)], d = S[k % m], w = c * 0.3; put(v, a, -w); put(v + 1, a, w); put(v + 2, d, -w); put(v + 3, d, w); out.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); v += 4; }
  const o = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['puv', uv, 2], ['aux', aux, 4]]) o.setAttribute(k, new THREE.BufferAttribute(a, s)); o.setIndex(new THREE.BufferAttribute(M > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1)); o.boundingBox = b.clone(); o.boundingSphere = g.boundingSphere.clone(); o.userData.hands = g.userData.hands; return o;
}
