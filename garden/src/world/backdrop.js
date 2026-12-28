// 遠景：天空紙、層層紙山、城堡、風車、吊線的雲朵與日月星辰、熱氣球、彩虹
import { THREE, Batch, PAT, P, C, W, mix, lighten, darken, vary, TAU, PI, lerp, smooth, clamp, M, T, RX, RY, RZ, S, rng, mesh, mat, shapeFrom, scallop, roundRect, polar, paperMaterial } from './craft.js';
import { U } from '../core/paper.js';

const D2R = PI / 180;
// ---- 天空：漸層紙＋纖維 ----
function sky() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uTop: { value: new THREE.Vector3() }, uMid: { value: new THREE.Vector3() }, uLow: { value: new THREE.Vector3() }, uStar: { value: 0 }, uSunD: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Vector3() }, uTime: U.uTime, uGrain: U.uGrain },
    vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */`varying vec3 vD; uniform vec3 uTop, uMid, uLow, uSunD, uSunC; uniform float uStar, uTime; uniform sampler2D uGrain;
      float h1(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      void main(){ vec3 d = normalize(vD); float az = atan(d.x, -d.z), y = d.y; vec2 uv = vec2(az * 1.9, y * 2.1); vec4 g = texture2D(uGrain, uv * .55), g2 = texture2D(uGrain, uv * 2.3 + .4);
        float yy = y + (g.g - .5) * .06; vec3 c = mix(uLow, uMid, smoothstep(-.02, .22, yy)); c = mix(c, uTop, smoothstep(.16, .78, yy));
        c += uSunC * pow(max(dot(d, uSunD), 0.), 5.) * .16; c *= 1. + (g.g - .5) * .05 + (g2.g - .5) * .045 + (g2.r - .5) * .05;
        if (uStar > .01) { vec2 q = vec2(az * 26., y * 30.); vec2 i = floor(q), f = fract(q) - .5; float r = h1(i + 7.); vec2 o = (vec2(h1(i + 2.1), h1(i + 5.7)) - .5) * .7; float s = smoothstep(.09 * r + .015, .0, length(f - o)) * step(.62, r) * smoothstep(.08, .3, y); c += vec3(1., .95, .85) * s * uStar * (.55 + .45 * sin(uTime * (.6 + r) + r * 50.)) * 1.3; }
        gl_FragColor = vec4(c, 1.); }` });
  const x = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 28), m); x.frustumCulled = false; x.renderOrder = -10; return x;
}

// ---- 一層紙山 ----
function hill(b, R, base, hf, c0, c1, o = {}) {
  const n = o.n || 236, a0 = -177 * D2R, a1 = 177 * D2R, th = o.th || 0.3, ce = C(o.edge || lighten(C(c1), 0.5)); c0 = C(c0); c1 = C(c1);
  const at = (v) => lerp(a0, a1, v), rowsF = [0, 0.25, 0.55, 0.8, 0.94, 1];
  b.set({ pat: 0 }, () => { const fr = o.front, FB = [-0.6, -0.2, 0.05, 0.35, 0.8, 1.6]; b.surf(fr ? 9 : 5, n, (u, v, i) => { const a = at(v), h = hf(a), yp = fr ? 2.4 + (fr[1](a) - 2.4) * (R + 3.6) / (fr[0] + 3.6) : base, y = fr ? (i < 6 ? Math.min(h - 0.05, yp + FB[i]) : lerp(Math.min(h - 0.05, yp + 1.6), h, (i - 5) / 4)) : lerp(base, h, rowsF[i]), [x, z] = polar(R, a), sh = fr ? 1 - (o.shade || 0.42) * Math.exp(-Math.max(0, y - yp) / (o.soft || 0.5)) : 1; const c = mix(c0, c1, smooth(0, 1, fr ? clamp((y - yp) / Math.max(0.3, h - yp)) : rowsF[i])); return [x, y, z, [c[0] * sh, c[1] * sh, c[2] * sh], v * 2 - 1, u]; }); b.surf(1, n, (u, v) => { const a = at(v), h = hf(a), [x, z] = polar(R + u * th, a); return [x, h, z, ce]; }); });
}
const sag = (list) => (a) => { let y = 0; for (const [am, f, p] of list) y += am * Math.sin(a * f + p); return y; };
const place = (b, R, az, y, fn, s = 1) => b.at(M(RY(-az), T(0, y, -R), S(s)), fn);

// 紙板剪影小樹
function cutTree(b, type, h, c, r) {
  const cc = C(c), e = lighten(cc, 0.42); b.set({ pat: 0 }, () => {
    if (type === 'cypress') { const p = [], w = h * 0.15; for (let i = 0; i <= 26; i++) { const t = i / 26, s = t < 0.5 ? t * 2 : 2 - t * 2, sd = t < 0.5 ? 1 : -1, y = s, q = Math.sin(PI * Math.pow(1 - y, 0.72)) * w * (1 + 0.12 * (i % 2)); p.push([sd * q, h * (0.06 + 0.94 * y)]); } b.slab(shapeFrom(p), h * 0.03, cc, { edge: e, colorAt: (x, y) => mix(darken(cc, 0.12), lighten(cc, 0.12), y / h) }); b.at(T(0, 0, 0.03), () => b.slab(shapeFrom(p.map(([x, y]) => [x * 0.55 - w * 0.12, y * 0.82 + h * 0.05])), h * 0.02, lighten(cc, 0.12), { edge: e })); }
    else if (type === 'poplar') { for (let k = 0; k < 3; k++) { const p = scallop(0, h * (0.5 + k * 0.06), h * (0.17 - k * 0.035), h * (0.47 - k * 0.09), 11 - k * 2, 0.1, 4); b.at(T((k - 1) * h * 0.015, 0, k * 0.035), () => b.slab(shapeFrom(p), h * 0.02, mix(cc, '#fff8ea', k * 0.12), { edge: e })); } b.at(T(0, h * 0.04, -0.01), () => b.box(h * 0.03, h * 0.1, h * 0.02, '#b39c88')); }
    else { for (let k = 0; k < 3; k++) { const p = scallop((k - 1) * h * 0.05, h * (0.62 + k * 0.05), h * (0.34 - k * 0.075), h * (0.32 - k * 0.07), 9 - k, 0.13, 5); b.at(T(0, 0, k * 0.04), () => b.slab(shapeFrom(p), h * 0.025, mix(cc, '#fff6e8', k * 0.14), { edge: e })); } b.at(T(0, h * 0.18, -0.01), () => b.box(h * 0.05, h * 0.36, h * 0.03, '#b39c88', { edge: '#d8c8b6' })); }
  });
}
// 小城堡
function chateau(b, r) {
  const wall = '#f4e9dc', w2 = '#ecdccf', roof = '#a9b6cf', rf2 = '#c5a9b8', win = '#8f94ab', ed = '#fffaf2';
  const block = (x, y, z, w, h, d, c) => b.at(T(x, y + h / 2, z), () => b.box(w, h, d, c, { bevel: 0.03, edge: ed }));
  const cone = (x, y, z, R, h, c) => { b.at(T(x, y, z), () => { b.lathe([[R * 1.18, 0], [R * 1.2, 0.05], [R * 0.8, h * 0.3], [R * 0.34, h * 0.68], [0.02, h], [0.0001, h]], 12, (t) => mix(darken(C(c), 0.05), lighten(C(c), 0.2), t), { hard: false }); b.lathe([[0.014, h - 0.03], [0.014, h + 0.28], [0.0001, h + 0.29]], 5, W.gold); }); b.at(T(x + 0.014, y + h + 0.16, z), () => b.slab(shapeFrom([[0, 0], [0.26, 0.05], [0.16, 0.08], [0.26, 0.12], [0, 0.12]]), 0.012, '#eab7bd')); };
  const tower = (x, z, R, h, rh, c) => { b.at(T(x, 0, z), () => b.lathe([[R * 1.1, 0], [R, 0.2], [R, h * 0.92], [R * 1.16, h * 0.96], [R * 1.16, h], [0.001, h]], 12, (t) => mix(darken(C(w2), 0.05), C(wall), t))); cone(x, h, z, R, rh, c); for (let k = 0; k < 3; k++) window1(x + (k % 2 ? -0.1 : 0.06) * R * 4, h * (0.3 + k * 0.22), z + R * 0.98, 0.11, 0.24); };
  const window1 = (x, y, z, w, h) => { const p = [[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.6]]; for (let i = 1; i <= 6; i++) { const a = (i / 6) * PI; p.push([Math.cos(a) * w / 2, h * 0.6 + Math.sin(a) * h * 0.4]); } b.set({ glow: 0.9 }, () => b.at(T(x, y, z), () => b.slab(shapeFrom(p), 0.02, '#f7deb2', { edge: win }))); b.at(T(x, y - 0.03, z + 0.01), () => b.box(w * 1.5, 0.035, 0.04, ed)); };
  b.set({ pat: 0 }, () => {
    block(0, 0, 0, 3.2, 1.5, 0.9, wall); block(-2.3, 0, 0.1, 1.6, 1.15, 0.8, w2); block(2.3, 0, 0.1, 1.6, 1.15, 0.8, w2);
    const gable = (x, y, z, w, h, d, c) => b.at(T(x, y, z - d / 2), () => b.slab(shapeFrom([[-w / 2 - 0.1, 0], [w / 2 + 0.1, 0], [w / 2 - 0.25, h], [-w / 2 + 0.25, h]]), d + 0.12, c, { edge: lighten(C(c), 0.3) }));
    gable(0, 1.5, 0, 3.2, 0.75, 0.9, roof); gable(-2.3, 1.15, 0.1, 1.6, 0.55, 0.8, rf2); gable(2.3, 1.15, 0.1, 1.6, 0.55, 0.8, rf2);
    tower(-1.55, 0.35, 0.36, 2.35, 1.15, rf2); tower(1.55, 0.35, 0.36, 2.35, 1.15, rf2); tower(-0.55, -0.35, 0.42, 3.2, 1.5, roof); tower(0.75, -0.4, 0.3, 2.85, 1.2, roof); tower(-3.1, 0.2, 0.3, 1.7, 0.95, roof); tower(3.1, 0.2, 0.3, 1.7, 0.95, roof);
    for (let i = 0; i < 5; i++) { window1(-0.9 + i * 0.45, 0.86, 0.46, 0.17, 0.36); if (i !== 2) window1(-0.9 + i * 0.45, 0.28, 0.46, 0.17, 0.36); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { window1(s * 2.3 - 0.45 + i * 0.45, 0.62, 0.51, 0.15, 0.3); window1(s * 2.3 - 0.45 + i * 0.45, 0.16, 0.51, 0.15, 0.3); }
    { const p = [[-0.24, 0], [0.24, 0], [0.24, 0.42]]; for (let i = 1; i <= 8; i++) { const a = (i / 8) * PI; p.push([Math.cos(a) * 0.24, 0.42 + Math.sin(a) * 0.24]); } b.at(T(0, 0, 0.45), () => b.slab(shapeFrom(p), 0.05, '#c0958e', { edge: ed })); }
    for (let i = 0; i < 16; i++) b.at(T(-1.52 + i * 0.2, 1.5, 0.46), () => b.box(0.1, 0.12, 0.06, ed));
  });
}
function windmill(b) {
  b.set({ pat: 0 }, () => { b.lathe([[0.62, 0], [0.42, 1.5], [0.48, 1.56], [0.48, 1.62], [0.001, 1.62]], 10, (t) => mix('#efe1d3', '#fbf3e8', t)); b.at(T(0, 1.62, 0), () => b.lathe([[0.5, 0], [0.42, 0.22], [0.2, 0.48], [0.0001, 0.6]], 10, '#c9a5ac', { hard: false })); b.at(T(0, 0.02, 0.6), () => b.slab(shapeFrom(roundRect(0.28, 0.6, 0.12).map(([x, y]) => [x, y + 0.3])), 0.03, '#b98f86')); b.set({ glow: 0.9 }, () => b.at(T(0, 0.95, 0.49), () => b.slab(shapeFrom(scallop(0, 0, 0.1, 0.1, 8, 0)), 0.02, '#f7deb2'))); });
}
export function sails(b) { b.set({ pat: 0 }, () => { for (let i = 0; i < 4; i++) b.at(RZ(i * PI / 2 + 0.3), () => { b.at(T(0, 0.62, 0), () => b.box(0.05, 1.24, 0.04, '#b79a86')); for (let k = 0; k < 7; k++) b.at(T(0.13, 0.28 + k * 0.145, 0), () => b.box(0.26, 0.02, 0.02, '#cdb39c')); b.at(T(0.14, 0.72, -0.012), () => b.slab(shapeFrom([[-0.12, -0.48], [0.12, -0.48], [0.12, 0.48], [-0.12, 0.48]]), 0.01, '#fdf6ea')); }); b.ball(0, 0, 0.03, 0.09, '#caa79b'); }); }

function village(b, r) { const cs = ['#f7eadb', '#f3dcd3', '#efe6d2', '#e9dfe6'], rs = ['#cf9d92', '#b7a4bd', '#a9b5c8', '#d9ae8f']; b.set({ pat: 0 }, () => { let x = -2.6; for (let i = 0; i < 9; i++) { const w = r.r(0.42, 0.7), h = r.r(0.5, 0.9), z = r.s(0.35); b.at(T(x + w / 2, h / 2, z), () => b.box(w, h, 0.5, cs[i % 4], { bevel: 0.02, edge: '#fffaf2' })); b.at(T(x + w / 2, h, z - 0.3), () => b.slab(shapeFrom([[-w / 2 - 0.06, 0], [w / 2 + 0.06, 0], [0, w * 0.62]]), 0.62, rs[(i * 3) % 4])); b.set({ glow: 0.9 }, () => { for (let k = 0; k < 2; k++) b.at(T(x + w * (0.28 + k * 0.4), h * 0.45, z + 0.25), () => b.box(0.09, 0.14, 0.02, '#f8e0b4')); }); x += w * 0.94; } b.at(T(0.3, 0, -0.5), () => { b.at(T(0, 1.0, 0), () => b.box(0.42, 2.0, 0.42, '#f6eadc', { bevel: 0.02, edge: '#fffaf2' })); b.at(T(0, 2.0, 0), () => b.lathe([[0.34, 0], [0.24, 0.3], [0.05, 1.05], [0.0001, 1.1]], 4, '#a8b4ca', { hard: false, a0: PI / 4 })); b.set({ glow: 0.9 }, () => b.at(T(0, 1.6, 0.21), () => b.slab(shapeFrom(scallop(0, 0, 0.12, 0.12, 8, 0)), 0.02, '#fbe9c4'))); }); }); }

// ---- 雲朵：三層扇貝紙片，吊著細線 ----
export function cloudGeo(seed, w, h) {
  const r = rng(seed), b = new Batch(3000), n = 3; b.set({ pat: 0, trans: 0.45, glow: 1.15 }, () => {
    for (let k = 0; k < n; k++) { const f = 1 - k * 0.2, p = [], m = 5 + r.int(0, 1), W0 = w * f; const tops = []; for (let i = 0; i < m; i++) { const u = (i + 0.5) / m; tops.push([(-0.5 + u) * W0, Math.sin(PI * u) * h * f * (0.62 + r() * 0.3), W0 / m * (0.62 + r() * 0.16)]); } p.push([-W0 / 2 - 0.02, 0]); for (let i = 0; i <= 8; i++) p.push([lerp(-W0 / 2, W0 / 2, i / 8), -Math.abs(Math.sin(i * PI * 0.5)) * h * 0.1]); const N = 60; for (let i = 0; i <= N; i++) { const x = lerp(W0 / 2, -W0 / 2, i / N); let y = 0.02; for (const [cx, hy, R] of tops) { const d = (x - cx) / R; if (Math.abs(d) < 1) y = Math.max(y, hy * 0.55 + Math.sqrt(1 - d * d) * R * 0.75); } p.push([x, y]); }
      const c0 = mix('#e9e4ee', '#fffdf8', k / (n - 1)); b.at(T((k - 1) * w * 0.05, -k * h * 0.06, k * 0.13), () => b.slab(shapeFrom(p), 0.05, c0, { edge: '#ffffff', colorAt: (x, y) => mix(darken(c0, 0.1), c0, smooth(-h * 0.1, h * 0.45, y)) })); }
  }); return b.geometry();
}
// 吊著雲的兩條細線。分開做，抬頭看星空的時候才能慢慢變細、讓出天空
function cordGeo() { const b = new Batch(60); b.set({ pat: 0, trans: 0.45, glow: 1.15 }, () => b.at(T(0, 14, 0.02), () => b.box(0.012, 28, 0.012, '#efe6da', { bevel: 0.003 }))); return b.geometry(); }
function sunGeo() { const b = new Batch(3000); b.set({ pat: 0 }, () => { b.set({ glow: 0.5 }, () => { for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU, L = i % 2 ? 1.42 : 1.68; b.at(M(RZ(a), T(0, 0, -0.06)), () => b.slab(shapeFrom([[-0.1, 0.86], [0.1, 0.86], [0.02, L], [-0.02, L]]), 0.03, i % 2 ? '#f6cf95' : '#fbe2b2')); } b.slab(shapeFrom(scallop(0, 0, 0.94, 0.94, 24, 0.05, 4)), 0.06, '#fbe3b4'); b.at(T(0, 0, 0.07), () => b.slab(shapeFrom(scallop(0, 0, 0.78, 0.78, 40, 0, 2)), 0.06, '#fdf0cf')); b.at(T(0, 0, 0.14), () => b.slab(shapeFrom(scallop(0, 0, 0.6, 0.6, 40, 0, 2)), 0.05, '#fff6e0')); }); b.at(T(0, 6.6, -0.05), () => b.box(0.014, 10, 0.014, '#efe6da')); }); return b.geometry(); }
function moonGeo() { const b = new Batch(3000); const p = []; for (let i = 0; i <= 40; i++) { const a = lerp(-PI * 0.62, PI * 0.62, i / 40) + PI; p.push([Math.cos(a), Math.sin(a)]); } const e0 = p[p.length - 1], e1 = p[0]; const q = []; for (let i = 1; i < 32; i++) { const t = i / 32, y = lerp(e0[1], e1[1], t), x = lerp(e0[0], e1[0], t) - Math.sin(PI * t) * 0.62; q.push([x, y]); } b.set({ pat: 0 }, () => { b.set({ glow: 0.75 }, () => { b.slab(shapeFrom([...p, ...q]), 0.08, '#fdf0cc', { edge: '#fffaea' }); b.at(T(0.0, 0, 0.09), () => b.slab(shapeFrom([...p, ...q].map(([x, y]) => [x * 0.86 - 0.09, y * 0.86])), 0.06, '#fff7e2')); }); b.set({ glow: 1.2 }, () => b.at(T(0.42, -0.3, 0.05), () => b.slab(shapeFrom(star5(0.2, 0.085)), 0.05, '#fbe3a8'))); b.at(T(0.42, 0.3, 0.06), () => b.box(0.008, 0.95, 0.008, '#e6dbe4')); }); return b.geometry(); }
export const star5 = (R, r0, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = PI / 2 + (i / (n * 2)) * TAU, q = i % 2 ? r0 : R; p.push([Math.cos(a) * q, Math.sin(a) * q]); } return p; };
function balloonGeo() {
  const b = new Batch(6000), cs = ['#f2c3c6', '#fdf3e2', '#cbd9ec', '#fdf3e2', '#d9cbe8', '#fdf3e2', '#f6dfae', '#fdf3e2'], n = 16; b.set({ pat: 0, trans: 0.25 }, () => { for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU, da = TAU / n; b.surf(14, 4, (u, v) => { const t = u, rr = Math.sin(PI * Math.pow(t, 0.72)) * 1.0 * (t < 0.12 ? smooth(-0.05, 0.12, t) : 1) + 0.12 * (1 - t), k = 1 + 0.07 * Math.sin(PI * v), a = a0 + v * da; return [Math.cos(a) * rr * k, -1.05 + t * 2.3, -Math.sin(a) * rr * k, mix(cs[i % 8], '#fffdf8', 0.12 * Math.sin(PI * v))]; }); } });
  b.set({ pat: 0 }, () => { for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; b.at(M(RY(a), T(0, -0.12, 1.045), RX(0.1)), () => b.slab(shapeFrom([[-0.13, 0.06], [0.13, 0.06], [0.1, -0.07], [0, -0.13], [-0.1, -0.07]]), 0.012, i % 2 ? '#e9b9a9' : '#f7e4bd')); } for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; b.tube([[Math.cos(a) * 0.3, -0.98, Math.sin(a) * 0.3], [Math.cos(a) * 0.17, -1.52, Math.sin(a) * 0.17]], 0.008, '#c9ab90', 4); } });
  b.set({ pat: PAT.weave }, () => b.at(T(0, -1.86, 0), () => b.lathe([[0.001, 0], [0.16, 0], [0.2, 0.3], [0.215, 0.31], [0.215, 0.35], [0.18, 0.35]], 14, (t) => mix('#b8967a', '#dcbf9f', t)))); return b.geometry();
}
function rainbowMesh() { const cols = ['#eeb4b8', '#f6cfae', '#f8e6b4', '#c8dfc0', '#bcd6e8', '#cfc4e6'], b = new Batch(4000); b.set({ pat: 0, trans: 0.3 }, () => cols.forEach((c, i) => { const R0 = 13.4 - i * 0.72, R1 = R0 - 0.7; b.at(T(0, 0, i * 0.06), () => b.surf(1, 72, (u, v) => { const a = PI * v, R = lerp(R0, R1, u); return [Math.cos(a) * R, Math.sin(a) * R, 0, mix(c, '#fffaf4', u * 0.25)]; })); })); const m = mat().std.clone(); m.uniforms = { ...mat().std.uniforms, uOpacity: { value: 0 } }; m.transparent = true; m.depthWrite = false; const x = new THREE.Mesh(b.geometry(), m); return x; }

export function buildBackdrop(seed = 'far') {
  const r = rng(seed), g = new THREE.Group(), b = new Batch(60000), solo = {};
  const H1 = sag([[0.55, 3.1, 0.4], [0.3, 7.3, 1.2], [0.12, 15, 0.2]]), H2 = sag([[0.9, 2.3, 2.1], [0.42, 5.1, 0.3], [0.16, 12, 2]]), H3 = sag([[1.2, 2.7, 0.9], [0.5, 6.3, 2.2], [0.2, 13, 1]]), H4 = sag([[1.6, 3.3, 2.7], [0.8, 7.9, 0.6], [0.35, 17, 1.5]]);
  const h1 = (a) => 2.0 + H1(a), h2 = (a) => 3.7 + H2(a), h3 = (a) => 5.6 + H3(a), h4 = (a) => 8.2 + H4(a) + 0.5 * Math.abs(Math.sin(a * 11)), L = [[21, h1, '#c3d2ae', '#b1c6a2'], [27.5, h2, '#c3d6c2', '#a9c5b6'], [35, h3, '#d6dfe2', '#b4c8d0'], [43, h4, '#e9e0ea', '#c4c5de']];
  // 每座山前面再貼兩層較低的等高線紙片，像層層裁出來的地形
  const LL = []; L.forEach(([R, f, c0, c1], i) => { for (let k = i ? 2 : 0; k >= 0; k--) { const d = k * (0.62 + i * 0.2), am = 0.1 + i * 0.05; LL.push([R - k * 0.5, k ? (a) => f(a) - d - am * k * (Math.sin(a * (8 + i * 2 + k * 3) + i * 1.7 + k * 2.1) + 0.5 * Math.sin(a * (19 + k * 5) + i)) : f, mix(c0, '#fffaf2', k * 0.1), mix(c1, '#fffaf2', k * 0.17), k]); } });
  LL.forEach(([R, f, c0, c1, k], j) => hill(b, R, -0.6, f, c0, c1, { front: j ? LL[j - 1] : null, th: k ? 0.1 : 0.3, shade: k === 2 || !j ? 0.44 : 0.3, soft: k === 2 ? 0.55 : 0.26, edge: '#fffdf8' }));
  // 樹
  const put = (R, f, n, types, h0, h1b, cs, skip) => { for (let i = 0; i < n; i++) { const a = r.s(140 * D2R); if (skip && skip(a / D2R)) continue; place(b, R - 0.12, a, f(a) - 0.12, () => cutTree(b, r.pick(types), r.r(h0, h1b), vary(r.pick(cs), r, 0.06), r)); } };
  put(21, h1, 46, ['round', 'round', 'poplar', 'cypress'], 1.1, 2.1, ['#a3bb98', '#b5c79d', '#94b09a', '#e6c3c4', '#d8cbb0']);
  put(27.5, h2, 44, ['cypress', 'cypress', 'round', 'poplar'], 1.2, 2.3, ['#8fae9f', '#a2bfae', '#b9ccb4', '#d9bfca'], (d) => d > -40 && d < -21);
  put(35, h3, 36, ['poplar', 'round', 'cypress'], 1.2, 2.2, ['#a9c0c4', '#b9cbd0', '#c6cfdc'], (d) => d > 30 && d < 47);
  // 梯田般的花田色帶
  for (const [a0, a1, R, k, cs] of [[-78, -50, 21.0, 0.62, ['#d8c6e6', '#efc7cf', '#f3e0b0']], [44, 74, 21.0, 0.62, ['#f3d9b0', '#d3dfb4', '#e9c0c9']], [98, 128, 21, 0.6, ['#d8c6e6', '#f1d3cb', '#cfe0c6']], [-126, -100, 21, 0.6, ['#f3e0b0', '#efc7cf', '#cdd3ea']]]) cs.forEach((c, i) => b.set({ pat: 0 }, () => b.surf(1, 26, (u, v) => { const a = lerp(a0, a1, v) * D2R, h = h1(a), e = Math.sin(PI * v), y = h - 0.24 - (i + u * 0.8) * 0.36 * k * (0.35 + 0.65 * e) - 0.25 * (1 - e), [x, z] = polar(20.95 - (i + u) * 0.02, a); return [x, y, z, mix(c, '#fffaf2', 0.12 * u)]; })));
  // 城堡、風車、小鎮
  place(b, 27.2, -30 * D2R, h2(-30 * D2R) - 0.35, () => chateau(b, r), 1.15); place(b, 27.2, 33 * D2R, h2(33 * D2R) - 0.12, () => windmill(b), 1.25); place(b, 34.8, 38.5 * D2R, h3(38.5 * D2R) - 0.2, () => village(b, r), 1.15); place(b, 27.2, -101 * D2R, h2(-101 * D2R) - 0.2, () => village(b, r), 1.0); place(b, 27.2, 97 * D2R, h2(97 * D2R) - 0.1, () => windmill(b), 1.1);
  const far = mesh(b, 'big', { noCull: true, shadow: false, height: false }); g.add(far);
  { const sb = new Batch(800); sails(sb); const geo = sb.geometry(); solo.sails = [[33, h2, 1.25], [97, h2, 1.1]].map(([d, f, s]) => { const m = mesh(geo, 'std', { shadow: false, height: false }); const a = d * D2R; m.matrixAutoUpdate = false; m.userData.base = M(RY(-a), T(0, f(a) - 0.12, -27.2), S(s), T(0, 1.72, 0.52)); g.add(m); return m; }); }
  // 天空
  const dome = sky(); g.add(dome);
  // 吊線雲
  const geos = [cloudGeo('c1', 4.4, 1.7), cloudGeo('c2', 3.4, 1.35), cloudGeo('c3', 5.4, 1.9), cloudGeo('c4', 2.6, 1.1)], cord = cordGeo(), SIZE = [[4.4, 1.7], [3.4, 1.35], [5.4, 1.9], [2.6, 1.1]], clouds = [], cords = [], cm = paperMaterial({ grain: [1.6, 6.5] }); cm.uniforms.uGlow = { value: 0.26 }; // 雲自己的透光量，不跟著燈光變
  for (const [d, y, R, i, s] of [[-53, 8.5, 24, 0, 1], [-13, 10.6, 26, 2, 1.05], [30, 9.6, 24, 1, 0.9], [42, 10.3, 25, 0, 1.1], [62, 8.3, 23, 3, 1.2], [86, 9.9, 25, 2, 0.95], [112, 8.6, 23, 1, 1.1], [-84, 10.2, 25, 1, 1.25], [-106, 8.4, 23, 3, 1.3], [-122, 10.4, 26, 0, 1], [-36, 11.4, 30, 3, 1], [54, 12.0, 31, 1, 0.9], [130, 10.6, 26, 2, 1]]) { const m = mesh(geos[i], cm, { shadow: false, height: false, noCull: false }); const a = d * D2R; m.position.set(Math.sin(a) * R, y, -Math.cos(a) * R); m.rotation.y = -a; m.scale.setScalar(s); m.userData = { a, R, y, ph: r() * 9 }; clouds.push(m); g.add(m); for (const k of [-0.24, 0.27]) { const q = mesh(cord, cm, { shadow: false, height: false, noCull: true }); q.position.set(k * SIZE[i][0], SIZE[i][1] * 0.2, 0); cords.push(q); m.add(q); } }
  const sun = mesh(sunGeo(), 'std', { shadow: false, height: false }), moon = mesh(moonGeo(), 'std', { shadow: false, height: false }); g.add(sun, moon);
  // 吊線星星
  const sg = new Batch(600); sg.set({ pat: 0, glow: 1.5 }, () => sg.slab(shapeFrom(star5(0.24, 0.105)), 0.06, '#fdeebf', { edge: '#fffaf0' })); sg.set({ pat: 0 }, () => sg.at(T(0, 5.2, 0.03), () => sg.box(0.008, 10, 0.008, '#cfc7dd'))); const sgeo = sg.geometry(), stars = [];
  for (let i = 0; i < 26; i++) { const a = r.s(132 * D2R), R = r.r(17, 23), m = mesh(sgeo, 'std', { shadow: false, height: false }); m.userData = { a, R, y: r.r(6.6, 10.6), ph: r() * 9, s: r.r(0.6, 1.35) }; m.rotation.y = -a; stars.push(m); g.add(m); }
  const balloon = mesh(balloonGeo(), 'std', { shadow: false, height: false }); balloon.scale.setScalar(1.15); g.add(balloon); for (const [m, x, y] of [[moon, -0.1, 0.95], [balloon, 0, 1.2]]) { const q = mesh(cord, 'std', { shadow: false, height: false, noCull: true }); q.position.set(x, y, 0); cords.push(q); m.add(q); }
  const bow = rainbowMesh(); { const a = -24 * D2R; bow.position.set(Math.sin(a) * 33, 1.6, -Math.cos(a) * 33); bow.rotation.y = -a; } g.add(bow);
  const setA = (m, d, y, R) => { const a = d * D2R; m.position.set(Math.sin(a) * R, y, -Math.cos(a) * R); m.rotation.y = -a; };
  g.userData.update = (t, e, up = 0) => {
    const u = dome.material.uniforms; u.uTop.value.set(...e.top); u.uMid.value.set(...e.mid); u.uLow.value.set(...e.low); u.uStar.value = e.star * (1 - 0.62 * up); u.uSunC.value.set(...e.sun); u.uSunD.value.set(...e.dir).normalize();
    { const n = e.nite, w = 1 - 0.24 * smooth(0.5, 1, e.rain); cm.uniforms.uGlow.value = lerp(0.27, 0.62, smooth(0.15, 0.9, n)); const k = lerp(1, 0.62, smooth(0.15, 0.9, n)) * w; cm.uniforms.uTint.value.set(k * lerp(1, 0.92, n), k * lerp(1, 0.94, n), k * lerp(1, 1.18, n)); }
    for (const m of clouds) { const q = m.userData; m.position.y = q.y + Math.sin(t * 0.22 + q.ph) * 0.14; const a = q.a + Math.sin(t * 0.03 + q.ph) * 0.035; m.position.x = Math.sin(a) * q.R; m.position.z = -Math.cos(a) * q.R; m.rotation.z = Math.sin(t * 0.3 + q.ph) * 0.012; }
    for (const q of cords) { q.visible = up < 0.98; q.scale.x = q.scale.z = 1 - up; }
    const nt = smooth(0.3, 0.8, e.nite), hide = 1 - smooth(0.75, 1, e.cloud) * 0.9; setA(sun, 11.5, lerp(9.0, 20, nt) + (1 - hide) * 7, 21); sun.rotation.z = t * 0.02; sun.visible = sun.position.y < 17; setA(moon, -21, lerp(20, 9.1, nt * hide), 21); moon.visible = moon.position.y < 17; moon.rotation.z = Math.sin(t * 0.25) * 0.04 - 0.12;
    for (const m of stars) { const q = m.userData, k = clamp(e.star * 1.6 - 0.4); m.visible = k > 0.01 && up < 0.99; m.position.set(Math.sin(q.a) * q.R, q.y + (1 - k) * 7 + up * 16 + Math.sin(t * 0.4 + q.ph) * 0.05, -Math.cos(q.a) * q.R); m.scale.setScalar(q.s); m.rotation.y = -q.a + Math.sin(t * 0.5 + q.ph) * 0.5; }
    { const a = (-72 + Math.sin(t * 0.02) * 7) * D2R; balloon.position.set(Math.sin(a) * 19, 7.7 + Math.sin(t * 0.25) * 0.25, -Math.cos(a) * 19); balloon.rotation.y = t * 0.05; balloon.rotation.z = Math.sin(t * 0.3) * 0.03; }
    solo.sails.forEach((m, i) => { m.matrix.copy(m.userData.base).multiply(RZ(-t * (0.18 + i * 0.05) * (0.6 + e.wind * 0.5))); m.matrixWorldNeedsUpdate = true; });
    bow.material.uniforms.uOpacity.value = e.bow * 0.78; bow.visible = e.bow > 0.01;
  };
  return g;
}
