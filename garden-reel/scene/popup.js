// 立體書效果：讓整座花園先摺平在地上，再像翻開立體書一樣，一圈一圈站起來。
// 做法是在紙材質的頂點著色器裡多加一段：依照離中心多遠決定什麼時候站起來，站起來時稍微晃過頭再停好。
import * as THREE from 'three';
import { paperMats, shadowMat, heightMat } from '../../garden/src/core/paper.js';

export const POP = {
  uPop: { value: new THREE.Vector4(99, 0, 0, 0) }, // x 目前時間（秒）、y 開關、z 中心 x、w 中心 z
  uPopK: { value: new THREE.Vector4(0.12, 3.6, 5.2, 9.0) }, // x 每公尺晚多少秒、y 從離中心多遠開始、z 阻尼、w 晃動速度
  uPopH: { value: new THREE.Vector4(0.05, 0.02, 0.16, 5.0) }, // x 每高一公尺再晚多少秒、y 地面高度、z 隨機差、w 這條線以南的東西不摺（前景的花）
};
const GLSL = /* glsl */`
uniform vec4 uPop, uPopK, uPopH;
float popHash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float popE(float x){ x = max(x, 0.); return 1. - exp(-uPopK.z * x) * cos(uPopK.w * x); }
void popUp(inout vec3 p, inout vec3 n){
  if (uPop.y < .5 || p.z > uPopH.w) return;
  vec2 q = p.xz - uPop.zw; float r = length(q); vec2 dir = r > 1e-3 ? q / r : vec2(0., -1.);
  float h = max(p.y - uPopH.y, 0.), d = max(r - uPopK.y, 0.) * uPopK.x + h * uPopH.x + (popHash(floor(q * .7)) - .5) * uPopH.z;
  float e = popE(uPop.x - d), th = e * 1.5708, s = sin(th), c = cos(th);
  p.xz += dir * h * c; p.y = min(p.y, uPopH.y) + h * s - .08 * (1. - smoothstep(0., .1, e)) * smoothstep(.0, .03, h);
  n = vec3(n.xz * s, n.y - c * dot(n.xz, dir)).xzy;
}
`;
const done = new WeakSet();
function patch(m) {
  if (done.has(m) || !m.vertexShader) return false; let v = m.vertexShader; if (v.includes('void popUp(')) { Object.assign(m.uniforms, POP); done.add(m); return true; } // 從改過的材質複製出來的，已經有了
  if (v.includes('vec4 w = m * vec4(position, 1.);')) v = v.replace(/void main\(\)\s*\{/, (s) => GLSL + s).replace('vec4 w = m * vec4(position, 1.);', v.includes('vN = normalize(mat3(m) * n);') ? 'vec4 w = m * vec4(position, 1.); n = normalize(mat3(m) * n); popUp(w.xyz, n);' : 'vec4 w = m * vec4(position, 1.); { vec3 pn = vec3(0., 1., 0.); popUp(w.xyz, pn); }').replace('vN = normalize(mat3(m) * n);', 'vN = normalize(n);');
  else if (v.includes('vec4 w = modelMatrix * vec4(position, 1.);')) v = v.replace(/void main\(\)\s*\{/, (s) => GLSL + s).replace('vec4 w = modelMatrix * vec4(position, 1.);', 'vec4 w = modelMatrix * vec4(position, 1.); vec3 pn = normalize(mat3(modelMatrix) * normal); popUp(w.xyz, pn);').replace('vN = normalize(mat3(modelMatrix) * normal);', 'vN = normalize(pn);');
  else return false;
  m.vertexShader = v; Object.assign(m.uniforms, POP); m.needsUpdate = true; done.add(m); return true;
}
// 把效果裝到場景裡的紙和玻璃上（陰影、高度圖也要一起，不然影子會留在原地）
export function installPop(scene) {
  let n = 0; for (const m of paperMats) if (patch(m)) n++; for (const m of [shadowMat, heightMat]) if (patch(m)) n++;
  scene.traverse((o) => { if (o.isMesh && o.material && patch(o.material)) n++; }); return n;
}
