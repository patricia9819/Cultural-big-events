// 花束的小照片：把同一個立體花束拍成去背的圖，給「我的花束」、提示和信紙使用。光線固定是晴朗的白天，拍完就把花園的光還回去
import { THREE, LAYER, mat } from './craft.js';
import { U } from '../core/paper.js';
import { bouquetGeo } from './bouquet.js';

const W = 300, H = 360, SS = 2, DEG = Math.PI / 180, done = new Map();
const LIGHT = { uSunDir: [0.5, 0.73, 0.47], uSunCol: [0.72, 0.65, 0.55], uSky: [0.5, 0.52, 0.57], uGnd: [0.42, 0.37, 0.35], uFill: [0.08, 0.075, 0.075], uAoCol: [0.48, 0.4, 0.45], uFogCol: [0.9, 0.88, 0.85], uFog: [0, 1, 0, 0], uWind: [0, 0, 1] };
const NUM = { uGlow: 0.3, uSnow: 0, uWet: 0, uLN: 0 };
export const photoKey = (q) => [q.f.join(), q.w, q.r, q.name ? 1 : 0].join('|');
export const photoOf = (q) => done.get(photoKey(q)) || null;

export function photo(world, q) {
  const key = photoKey(q); if (done.has(key)) return done.get(key); const eng = world.eng, r = eng.renderer, w = W * SS, h = H * SS, keep = {}; for (const k in LIGHT) if (U[k]) { keep[k] = U[k].value.toArray(); U[k].value.fromArray(LIGHT[k]); } for (const k in NUM) if (U[k]) { keep[k] = U[k].value; U[k].value = NUM[k]; }
  const g = bouquetGeo(q, 72), m = new THREE.Mesh(g, mat().fine), scene = new THREE.Scene(), b = g.boundingBox, grade = { ...eng.grade, shadow: eng.grade.shadow.clone(), high: eng.grade.high.clone() }; m.layers.enable(LAYER.shadow); m.layers.enable(LAYER.height); m.rotation.y = 0.12; scene.add(m); scene.updateMatrixWorld(true);
  const F = Math.max((b.max.y - Math.min(0, b.min.y)) / 0.94, (Math.max(b.max.x, -b.min.x) * 2 * (H / W)) / 0.95), D = F / 2 / Math.tan(8.5 * DEG), cy = (b.max.y + b.min.y) / 2, cam = new THREE.PerspectiveCamera(17, W / H, D * 0.2, D * 4), p = 14 * DEG; cam.position.set(0, cy + Math.sin(p) * D, Math.cos(p) * D); cam.lookAt(0, cy, 0); cam.updateMatrixWorld();
  Object.assign(eng.grade, { sat: 1.1, con: 0.85, piv: 0.6 }); eng.grade.shadow.set(1, 0.99, 1.03); eng.grade.high.set(1.02, 1.005, 0.98); const t = eng._targets(w, h), out = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }), px = new Uint8Array(w * h * 4);
  eng.renderShadow(scene, new THREE.Vector3(0, F * 0.45, 0), F * 0.75, undefined, 0.05); eng.renderHeight(scene, 0, 0, F * 1.5, 0.75); eng.render(scene, cam, { alpha: true, exposure: 1.1, targets: t, out }); r.readRenderTargetPixels(out, 0, 0, w, h, px); r.setRenderTarget(null);
  const c = document.createElement('canvas'), x = c.getContext('2d'), I = x.createImageData((c.width = w), (c.height = h)); for (let y = 0; y < h; y++) I.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); // 顯示卡的圖是上下顛倒的
  for (let i = 0; i < I.data.length; i += 4) { const a = I.data[i + 3]; if (a && a < 255) for (let k = 0; k < 3; k++) I.data[i + k] = Math.min(255, (I.data[i + k] * 255) / a); } x.putImageData(I, 0, 0);
  const o = document.createElement('canvas'), z = o.getContext('2d'); o.width = W; o.height = H; z.imageSmoothingQuality = 'high'; z.drawImage(c, 0, 0, W, H); t.dispose(); out.dispose(); g.dispose(); for (const k in LIGHT) if (U[k]) U[k].value.fromArray(keep[k]); for (const k in NUM) if (U[k]) U[k].value = keep[k]; Object.assign(eng.grade, grade); world.dirty(0);
  const url = o.toDataURL('image/webp', 0.88); done.set(key, url); if (done.size > 60) done.delete(done.keys().next().value); return url;
}
