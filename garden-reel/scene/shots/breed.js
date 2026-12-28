// 六、傍晚配種：粉金色虛線、小愛心，開出一朵玻璃罩玫瑰，蝴蝶停在玻璃罩上。
// 鏡頭慢慢靠近，讓玻璃罩疊在遠處的玻璃花房前面；再緩緩升起，越過玻璃罩，滑進花房；門打開，補光燈亮起、薄霧流動
import { Butterfly } from '../butterfly.js';
import { Bits, PASTEL, GOLDS, HEARTS } from '../bits.js';
import { Moving } from '../parts.js';
import { U, THREE, V, C, PI, TAU, D2R, clamp, lerp, smooth, span, outBack, track, plant, patch, meadow, carpet, drift, fly, heartGeo, rng, mat, LAYER } from '../kit.js';
import { heroGeo, stemGeo } from '../hero.js';
import { garlands } from '../kit.js';
import { lush, cam, aisle } from './common.js';
import { glassMaterial } from '../../../garden/src/world/house.js';

const Z = 7.2, N = 17;
const arc = (u) => [lerp(-0.19, 0.19, u), 0.49 + 0.17 * Math.sin(PI * u) + 0.03 * u, Z + 0.06 + 0.05 * Math.sin(PI * u)];
// 鏡頭一鏡到底：位置、俯仰、偏轉、視角各走一條曲線，起步和停下都沒有頓挫，也不會來回。
// 俯仰從頭到尾只差幾度，所以花房一直穩穩待在畫面同一個高度，只是越來越近
const S5 = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
const GO = [17.1, 1.35, 0.35, 2.25]; // 往花房出發的時間；加速、等速、減速各幾秒
const gone = (t) => { const [t0, a, b, c] = GO, all = (a + c) / 2 + b, r = (x, T) => (x - (T / PI) * Math.sin((PI * x) / T)) / 2, x = clamp(t - t0, 0, a + b + c); return (x < a ? r(x, a) : x < a + b ? x - a / 2 : all - r(a + b + c - x, c)) / all; };
const CAM = (t) => {
  const slide = -0.1 * (1 - S5(13.2, 17.3, t)), x = slide - 0.12 * Math.exp(-(t - 13.41) / 0.22) + 0.3 * S5(19.2, 21.05, t), y = 0.7 - 0.2 * S5(13.2, 16.5, t) + 1.55 * S5(16.75, 18.75, t) - 0.31 * S5(18.6, 20, t), z = 8.68 - 0.2 * S5(13, 17.9, t) - 21.46 * gone(t);
  const pitch = (-7.8 + 4.3 * S5(16.7, 18.8, t) - 2.6 * S5(19.5, 21.05, t)) * D2R, yaw = -slide / 1.3 + 3.7 * D2R * S5(19.2, 21.05, t);
  return [x, y, z, x + Math.sin(yaw) * Math.cos(pitch), y + Math.sin(pitch), z - Math.cos(yaw) * Math.cos(pitch), 40.5 + 7 * S5(16.9, 19.7, t)];
};
const TOP = [0, 0.508, Z + 0.2], SIT = [15.95, 16.85]; // 玻璃罩頂端；蝴蝶停在上面的時間
const FLY = track([[13.3, -0.42, 0.62, 7.3], [13.65, -0.2, 0.6, 7.3], [14.2, 0.0, 0.745, 7.34], [14.65, 0.24, 0.66, 7.32], [15.05, 0.33, 0.7, 7.14], [15.45, 0.17, 0.75, 7.08], [SIT[0], ...TOP], [SIT[1], ...TOP], [17.3, 0.04, 0.86, 6.7], [17.8, -0.14, 1.5, 4.7], [18.1, 0.02, 1.78, 2.5], [18.45, 0.14, 1.95, -0.9], [18.8, 0.02, 1.98, -4.2], [19.3, -0.12, 1.92, -8.5], [19.7, -0.2, 1.95, -11.1], [20.1, -0.1, 1.95, -13.1], [20.5, 0.05, 1.87, -13.8], [20.95, 0.225, 1.82, -14.0], [21.4, 0.25, 1.86, -13.98], [21.65, 0.28, 1.9, -13.95]], { start: 'free', end: 'free', still: SIT });
const HEAD = track([[13.3, 1.25], [14.6, 1.3], [15.05, 2.5], [15.5, 4.1], [SIT[0], 4.85], [SIT[1], 4.85], [17.35, 3.3], [17.8, 3.0], [18.3, 3.3], [18.9, 3.1], [19.5, 3.3], [20.1, 2.7], [20.8, 0.7], [21.6, 0.62]], { still: SIT });
const HOUSE = ['queennight', 'galaxyrose', 'stainedglass', 'crescent', 'butterflyorchid', 'moonosmanthus', 'glasslily', 'lotus', 'saturn', 'peony', 'whale', 'teacup', 'melodybell', 'rainbowrose', 'swanpeony', 'lacefan', 'dreamcatcher', 'unicorn', 'birthdaycake', 'ballerina'];
const DOOR = 19.65; // 鏡頭穿過花房門的時間，花房裡的事都從這裡算起
// 陰影照顧的範圍：[中心, 半徑, 光源張角, 角落暗部]。跟著鏡頭從近景換到整座花園，再換到花房裡
const NEAR = [[0, 0.35, Z], 0.95, 0.025, 0.85], FAR = [[0, 0.6, -2.5], 17, 0.05], ROOM = [[0, 1.4, -13.0], 4.6, 0.025, 0.9], SW1 = [17.35, 17.75], SW2 = [DOOR - 0.65, DOOR - 0.35];
const STAR = [0.39, 1.62, -14.27]; // 花房裡在補光燈下打開的星河玫瑰
export const breed = {
  from: 13.41, dur: 7.85, tail: 0.3,
  setup(f) {
    const w = f.w; w.env.set({ phase: 'dusk', weather: 'sunny' }, true); lush(f, 0.6); aisle(f, { w: 0.95, z0: 4.4, z1: -4.3, n: 28, flare: 0.36 }); w.plants.setDetail(() => 1); for (let i = 32, k = 0; i < 52; i++, k++) if (i !== 34) w.plants.set(i, { id: HOUSE[k % HOUSE.length], stage: 4, seed: 'h' + i, prog: 1 }, false); if (w.plants.flush) w.plants.flush();
    meadow(f, 0, Z, 1.5, 1.05, { n: 380, m: 34, fs: 0.8, skip: (x, z) => z > Z + 0.62 || (Math.abs(x) < 0.17 && z > Z - 0.05 && z < Z + 0.45) }); patch(w.scene, 0, [['lavender', -0.46, Z + 0.12, 1.0, 0], ['ranunculus', -0.36, Z + 0.34, 0.85, 1], ['anemone', 0.38, Z + 0.32, 0.9, 2], ['daisy', 0.24, Z + 0.46, 0.75, 0], ['daisy', -0.22, Z + 0.5, 0.7, 1], ['hydrangea', -0.5, Z - 0.3, 1.1, 0], ['cosmos', 0.52, Z - 0.26, 1.15, 1], ['gypsophila', 0.02, Z - 0.34, 1.1, 1], ['delphinium', -0.66, Z - 0.5, 1.1, 0], ['foxglove', 0.7, Z - 0.5, 1.1, 0]], { q: 0.9 });
    for (const g of w.scene.children) for (const m of [...g.children]) if (m.isMesh && Math.hypot(m.position.x + 0.16, m.position.z - 7.8) < 0.02) g.remove(m); // 離鏡頭太近、只看得到側面的那朵拿掉
    meadow(f, 0, 5.72, 2.3, 0.52, { seed: 'strip', n: 420, m: 90, fs: 0.72, gs: 0.8 }); // 鏡頭會飛過這裡，不能空空的
    carpet(w.scene, 0, Z + 0.36, 0.72, 0.7, { n: 520, m: 320, under: ['#d6e8cf', 1.02], bare: (x, z) => Math.hypot(x, z - Z - 0.2) < 0.13 });
    const A = plant('bookrose', -0.225, 0, Z - 0.03, 1.12, { q: 1.6, rot: 0.1 }), B = plant('glasslily', 0.235, 0, Z - 0.03, 1.0, { q: 1.6, rot: -0.2 }); w.scene.add(A, B); const M = new Moving('clocherose', { q: 1.7 }); M.mesh.position.set(0, 0, Z + 0.2); M.mesh.rotation.y = -0.4; w.scene.add(M.mesh);
    { const m = mat().fine; M.mesh.material = new THREE.ShaderMaterial({ vertexShader: m.vertexShader, fragmentShader: m.fragmentShader, defines: { ...m.defines }, side: m.side, uniforms: { ...m.uniforms, uShadowOn: { value: 0 } } }); } // 主角逆著光：不讓花瓣和玻璃罩的影子落在自己身上，花瓣才會透出粉紅色的光
    // 虛線：一小段一小段的粉金紙條
    const cap = new THREE.CapsuleGeometry(0.0046, 0.0125, 4, 10); cap.rotateZ(PI / 2); { const n = cap.attributes.position.count, k = new Float32Array(n * 3), a = new Float32Array(n * 4), p = C('#f6b9a4'); for (let i = 0; i < n; i++) { k.set(p, i * 3); a.set([0, 0, 0.2, 0.5], i * 4); } cap.setAttribute('color', new THREE.BufferAttribute(k, 3)); cap.setAttribute('aux', new THREE.BufferAttribute(a, 4)); cap.setAttribute('puv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); }
    const dash = new THREE.InstancedMesh(cap, mat().fine, N); dash.frustumCulled = false; w.scene.add(dash); const hs = [0.12, 0.3, 0.5, 0.7, 0.88].map((u, i) => { const m = new THREE.Mesh(heartGeo(0.02 + 0.009 * Math.sin(PI * u), HEARTS[i % 4]), mat().fine); m.layers.enable(LAYER.shadow); w.scene.add(m); return { m, u, i }; });
    const r = rng('breed'), he = new Bits(w.scene, 'heart', 60), pe = new Bits(w.scene, 'petal', 120), gl = new Bits(w.scene, 'glint', 160, { face: 1 }), du = new Bits(w.scene, 'dust', 240), c = [0, 0.27, Z + 0.22];
    he.burst(14.42, c, 18, { up: 0.5, v: [0.35, 0.95], g: -0.25, k: 2.3, life: [0.9, 1.5], s: [0.014, 0.03], c: HEARTS, w: 3, spread: 0.08 }, r); pe.burst(14.42, c, 26, { up: 0.4, v: [0.35, 1.05], g: -0.3, k: 2.1, life: [1, 1.9], s: [0.013, 0.024], c: PASTEL, spread: 0.1 }, r); gl.burst(14.4, c, 22, { up: 0.3, v: [0.3, 1.1], g: 0, k: 2.6, life: [0.4, 0.95], s: [0.012, 0.03], c: GOLDS, w: 1, spread: 0.14, hold: 0.3 }, r); du.burst(14.4, c, 70, { up: 0.3, v: [0.2, 1.2], g: -0.05, k: 2.4, life: [0.6, 1.3], s: [0.0022, 0.005], c: GOLDS, spread: 0.16, hold: 0.4 }, r);
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; gl.burst(15.26, [Math.cos(a) * 0.15, 0.05, Z + 0.2 + Math.sin(a) * 0.15], 1, { up: 0.75, v: [0.12, 0.42], g: 0.02, k: 2.2, life: [0.45, 0.95], s: [0.01, 0.022], c: GOLDS, w: 1, spread: 0.06, hold: 0.3 }, r); }
    // 花房裡：桌上那朵星河玫瑰，屋頂垂下一串串紙花
    const S2 = new THREE.Mesh(undefined, mat().fine); S2.position.set(...STAR); S2.rotation.set(0.86, -0.06, 0, 'YXZ'); S2.layers.enable(LAYER.shadow); w.scene.add(S2); const ax = V(0, 1, 0).applyEuler(S2.rotation), bk = (d) => [STAR[0] - ax.x * d, STAR[1] - ax.y * d, STAR[2] - ax.z * d], S3 = new THREE.Mesh(stemGeo([[0.39, 1.2, -14.33], [0.4, 1.33, -14.335], [0.384, 1.46, -14.345], bk(0.085), bk(0.021)], 0.125, { g: ['#6f7fa0', '#a6b6cf'] }), mat().fine); S3.layers.enable(LAYER.shadow); w.scene.add(S3);
    // 花房後面種一排高高的花，從玻璃窗看出去是一片柔焦的花海
    { const L = [], ids = ['hollyhock', 'delphinium', 'foxglove', 'peony', 'lupin', 'hydrangea', 'cherry', 'rose', 'snapdragon', 'lily']; for (let i = 0; i < 34; i++) L.push([ids[(i * 3) % ids.length], lerp(-3.4, 3.4, ((i * 13) % 34) / 33) + r.s(0.08), -16.95 - (i % 3) * 0.45, r.r(1.9, 2.7), i * 2.1]); patch(w.scene, 0.35, L, { q: 0.4 }); patch(w.scene, 0.4, [['cherry', -2.5, -18.9, 6.4, 0.3], ['magnolia', -1.05, -19.5, 6.8, 1.9], ['cherry', 0.5, -19.0, 6.9, 2.6], ['wisteria', 1.95, -19.4, 6.2, 0.9], ['cherry', 3.15, -18.9, 6.2, 4.1]], { q: 0.45 }); } // 花房後面：一排花，再遠一點是幾棵開花的樹
    const gr = garlands(w.scene, [[-1.35, 3.3, -11.2, 0.9, 2.0], [1.3, 3.25, -11.5, 0.8, 2.0], [-0.72, 3.2, -12.5, 0.62, 1.8], [0.98, 3.1, -13.0, 0.5, 1.7], [-1.7, 3.0, -13.2, 0.7, 1.8], [-0.2, 3.35, -13.4, 0.55, 1.8], [1.75, 3.0, -13.5, 0.7, 1.8], [-0.52, 2.72, -13.8, 0.34, 1.6], [0.62, 2.75, -13.9, 0.3, 1.6]], { c: ['#f0b9c4', '#cdbbe4', '#fbe7bd', '#c9d8f2', '#f7d9dc'] });
    const c2 = [STAR[0], STAR[1] + 0.05, STAR[2] + 0.08]; gl.burst(DOOR + 0.95, c2, 30, { up: 0.3, v: [0.12, 0.6], g: 0.02, k: 1.7, life: [0.6, 1.3], s: [0.01, 0.026], c: ['#ffffff', '#e9e2ff', '#fff0c8'], r: 0.05, w: 0.8, spread: 0.4, hold: 0.35 }, r); du.burst(DOOR + 0.9, c2, 90, { up: 0.4, v: [0.08, 0.6], g: 0.03, k: 1.5, life: [0.8, 1.7], s: [0.002, 0.0046], c: ['#ffffff', '#e3dcff', '#fff0c8'], r: 0.04, spread: 0.5, hold: 0.4 }, r);
    for (let i = 0; i < 18; i++) { const a = r() * TAU, h = r.r(0.12, 0.5), R = 0.17 * Math.sqrt(1 - Math.pow(h / 0.62, 3)); gl.burst(r.r(15.55, 17.05), [Math.cos(a) * R, h, Z + 0.2 + Math.sin(a) * R], 1, { up: 0.2, v: [0.01, 0.05], g: 0, k: 1, life: [0.5, 0.9], s: [0.011, 0.022], c: ['#fffdf4', '#ffe9b8', '#ffd9e2'], w: 0.8, spread: 0.02, hold: 0.4 }, r); } // 玻璃罩上偶爾閃一下
    f.focus(...NEAR); f.live = true; return { S2, u2: -1, gr, A, B, M, dash, hs, he, pe, gl, du, bf: new Butterfly(w.scene, 0.115), dr: drift(w.scene, { n: 40, box: [0, 0.6, Z, 0.7, 0.55, 0.8], vel: [0.07, -0.07, 0.02], size: [0.007, 0.014] }), dr2: drift(w.scene, { n: 70, seed: 'far', box: [0, 1.8, -8, 1.8, 1.2, 5], vel: [0.05, -0.08, -0.35], size: [0.014, 0.028] }), at: 0 };
  },
  at(f, t) {
    const c = CAM(t), s = f.s, w = f.w, rack = smooth(16.85, 17.8, t), inn = smooth(DOOR - 0.53, DOOR + 0.57, t), rose = Math.max(0.3, c[2] - Z - lerp(0.02, 0.17, smooth(14.3, 15.1, t))); cam(f, c, { f: 1 / lerp(1 / rose, 1 / lerp(9, Math.max(1.2, c[2] - STAR[2] - 0.06), inn), rack), ap: lerp(0.6, lerp(0.12, 0.34, inn), rack) }); s.dr.userData.at(t); s.dr2.userData.at(t, [0, 1.8, c[2] - 3.4]); s.dr2.count = Math.round(70 * smooth(16.7, 18, t)); for (const b of [s.he, s.pe, s.gl, s.du]) b.at(t, w.cam);
    // 虛線往右長過去，合成的時候往中間收
    const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), X = V(1, 0, 0), head = span(t, 13.45, 14.12), out = smooth(14.26, 14.46, t); for (let i = 0; i < N; i++) { const u = ((((i + (t - 13.4) * 1.3) % N) + N) % N) / N, p = arc(u), q = arc(u + 0.01), d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize(), k = outBack(clamp((head * 1.12 - u) * 7), 2) * (1 - out) * Math.min(1, Math.min(u, 1 - u) * 16); s.dash.setMatrixAt(i, M4.compose(V(lerp(p[0], 0, out * 0.6), lerp(p[1], 0.36, out * 0.6), p[2] + out * 0.1), Q.setFromUnitVectors(X, d), V(1, 1, 1).multiplyScalar(Math.max(1e-4, k)))); } s.dash.instanceMatrix.needsUpdate = true; s.dash.visible = out < 1;
    for (const h of s.hs) { const x = t - (13.5 + h.u * 0.62), p = arc(h.u), k = x < 0 ? 0 : outBack(clamp(x / 0.3), 2.6), g = smooth(14.2, 14.46, t); h.m.visible = k > 0 && g < 1; h.m.position.set(lerp(p[0], 0, g), lerp(p[1] + 0.036 + 0.008 * Math.sin(t * 5 + h.i), 0.3, g), lerp(p[2] + 0.02, Z + 0.22, g)); h.m.rotation.set(0, 0.5 * Math.sin(t * 2.4 + h.i), 0.16 * Math.sin(t * 3 + h.i * 2)); h.m.scale.setScalar(Math.max(1e-4, k * (1 - g * 0.75))); }
    const sway = 0.03 * Math.sin((t - 13.4) * 9.86) * Math.exp(-Math.max(0, t - 13.4) * 0.7); s.A.scale.set(-1.12 * (1 - sway), 1.12 * (1 + sway), 1.12 * (1 - sway)); s.B.scale.set(1 + sway, 1 - sway, 1 + sway);
    // 新的花：先冒出來，再打開，玻璃罩在重拍上落下
    const g = clamp((t - 14.4) / 0.42), e = outBack(g, 1.8); s.M.mesh.visible = g > 0; s.M.mesh.scale.set(1.3 * lerp(0.3, 1, e), 1.3 * Math.max(0.01, e), 1.3 * lerp(0.3, 1, e)); if (g > 0 && t < 18.1) s.M.set([clamp((t - 14.5) / 0.7), (t - 14.62) / 0.66], t);
    if (t > DOOR - 1) { const v = Math.pow(clamp((t - DOOR - 0.32) / 1.25), 0.92); if (Math.abs(v - s.u2) > 1e-4) { s.u2 = v; if (s.S2.geometry) s.S2.geometry.dispose(); s.S2.geometry = heroGeo('galaxy', v, { R: 0.125, q: 1.6, seed: 'st', stem: false, glow: 0.12 }); } s.gr.userData.swing(t); }
    const mixing = [[SW1, NEAR, FAR], [SW2, FAR, ROOM]].find(([[a, b]]) => t > a && t < b); f.cross = mixing ? [mixing[1], mixing[2], smooth(...mixing[0], t)] : null; // 換範圍的時候前後兩種混著畫，亮度才不會跳
    if (t >= SW1[1] && s.at < 1) { s.at = 1; f.focus(...FAR); f.live = false; f.shadows(); } if (t >= SW2[1] && s.at < 2) { s.at = 2; f.focus(...ROOM); } if (t > DOOR + 0.32 && s.at < 3) { s.at = 3; w.setClimate({ light: 'star', mist: 'moist' }); } f.dirtyK = t > DOOR - 0.85; w.rig.door = smooth(DOOR - 1.5, DOOR - 0.33, t);
    s.bf.g.scale.setScalar(1 - 0.28 * (smooth(14.8, 15.7, t) - smooth(17.0, 18.2, t))); const sit = (q) => smooth(SIT[0] - 0.12, SIT[0] + 0.05, q) - smooth(SIT[1] - 0.05, SIT[1] + 0.12, q); fly(s.bf, FLY, t, { hz: 4.4, head: (q) => HEAD(q)[0], rest: sit, restFl: (q) => 0.86 + 0.26 * Math.sin((q - SIT[0]) * 7 - 1), roll: (q) => -0.3 * sit(q), pitch: (q) => 0.95 * smooth(DOOR + 0.57, DOOR + 1.27, q) - 0.2 * sit(q) });
  },
  after(f) { if (f.t > DOOR - 0.6) glassMaterial().uniforms.uInside.value = smooth(DOOR - 0.5, DOOR + 0.35, f.t); // 進門那一瞬間，玻璃的反光慢慢變淡，不要一格之內跳掉
    const z = f.cam.p[2], k = smooth(-9.5, -11.2, z), b = f.w.fx.beam, q = f.w.fx.puff; if (b.visible) b.material.uniforms.uK.value *= k; if (q.visible) q.material.uniforms.uK.value *= k;
    // 進花房以後，夕陽慢慢暗下來，補光燈的紫光才看得見；燈本身不要太亮
    const d = smooth(DOOR - 0.33, DOOR + 1.07, f.t), e = f.w.env.cur; if (f.t > DOOR - 0.85) { U.uSunCol.value.set(...e.sun).multiplyScalar(lerp(1, 0.5, d)); U.uSky.value.set(e.sky[0] * lerp(1, 0.72, d), e.sky[1] * lerp(1, 0.72, d), e.sky[2] * lerp(1, 0.9, d)); for (let i = 0; i < U.uLN.value; i++) U.uLC.value[i].multiplyScalar(lerp(1, 0.5, d)); } },
};
