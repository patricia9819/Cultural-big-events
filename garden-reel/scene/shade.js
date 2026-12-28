// 影片專用的紙材質微調（遊戲的程式不動，只在拍片時換掉幾段）：
// 一、陽光陰影：遊戲為了跑得順，每個點只取少少幾個樣本，放大看會有細細的雜點。逐格算圖不趕時間，所以多取一些，
//     並且沿著紙面的斜度去比深度，斜斜的花瓣才不會把影子投在自己身上。
// 二、壓紋：皺紋紙、平行葉脈、羽毛的凹凸細紋，細到只剩幾個像素寬的時候會變成鋸齒狀的雜點，所以早一點淡掉，近看才出現。
import { paperMats } from '../../garden/src/core/paper.js';

export const TAPS = { find: 12, soft: 24 };
const GLSL = () => /* glsl */`float sunShadow(vec3 w, vec3 n){
  if (uShadowOn < .5) return 1.;
  vec3 p = (uShadowM * vec4(w + n * uShadowP.y * .00035 + uSunDir * uShadowP.y * .0006, 1.)).xyz;
  if (any(lessThan(p, vec3(0.002))) || any(greaterThan(p, vec3(.998)))) return 1.;
  // 紙面在陰影圖裡的斜度：往旁邊移一點，深度應該差多少
  vec3 g = cross(dFdx(w), dFdy(w)); if (dot(g, g) < 1e-18) g = n; vec2 S2 = vec2(uShadowP.y, uShadowP.z); S2 *= S2;
  vec3 m = (mat3(uShadowM) * normalize(g)) * S2.xxy; vec2 dz = -m.xy / (abs(m.z) < 1e-5 ? 1e-5 : m.z); float gm = 3.5 * uShadowP.y / uShadowP.z, gl = length(dz); if (gl > gm) dz *= gm / gl;
  float a0 = blue() * 6.2831853, bl = 0., bn = 0., nr = 1., rs = min(uShadowP.w * 2.2 / uShadowP.y, .02);
  for (int i = 0; i < ${TAPS.find}; i++) { float r = sqrt((float(i) + .5) / ${TAPS.find}.) * rs, a = a0 + float(i) * 2.399963; vec2 o = vec2(cos(a), sin(a)) * r; float d = texture2D(uShadowD, p.xy + o).r - dot(o, dz); if (d < p.z - .0004) { bl += d; bn += 1.; nr = min(nr, p.z - d); } }
  float bd = bn < .5 ? 0. : p.z - bl / bn, pen = bn < .5 ? uShadowP.x * 1.5 : clamp(bd * uShadowP.z * uShadowP.w / uShadowP.y, uShadowP.x * 1.5, rs), s = 0., dit = blue();
  if (pen / uShadowP.x > 9. + dit * 6. && bd * uShadowP.z > .3 + dit * .25) { float zb = p.z - min(bd * .35, nr * .6); for (int i = 0; i < 16; i++) { float r = sqrt((float(i) + .5) / 16.) * pen, a = a0 + float(i) * 2.399963; vec2 o = vec2(cos(a), sin(a)) * r; s += texture(uShadowL, vec3(p.xy + o, zb + dot(o, dz))); } return s / 16.; }
  for (int i = 0; i < ${TAPS.soft}; i++) { float r = sqrt((float(i) + .5) / ${TAPS.soft}.) * pen, a = a0 + float(i) * 2.399963; vec2 o = vec2(cos(a), sin(a)) * r; s += texture(uShadow, vec3(p.xy + o, p.z + dot(o, dz))); }
  return s / ${TAPS.soft}.;
}
`;
const FADE = [
  ['float k = smoothstep(2.4, .7, fwidth(p));\n    h += sin(p) * .00016 * k;', 'float fp = fwidth(p), k = smoothstep(1.9, .6, fp);\n    h += sin(p) * .00016 * smoothstep(1.1, .3, fp);'],
  ['float k = smoothstep(2.4, .8, fwidth(p)); h += cos(p) * .00025 * k;', 'float fp = fwidth(p), k = smoothstep(1.9, .6, fp); h += cos(p) * .00025 * smoothstep(1.1, .3, fp);'],
  ['float k = smoothstep(1.2, .4, fw); h += (f - .5) * .0004 * k;', 'float k = smoothstep(.8, .25, fw); h += (f - .5) * .0004 * smoothstep(.36, .1, fw);'],
  ['h += sin(p) * .0002 * k;', 'h += sin(p) * .0002 * smoothstep(1.1, .3, fwidth(p));'],
];
const done = new WeakSet();
function patch(m) {
  if (done.has(m) || !m.fragmentShader || !m.fragmentShader.includes('float sunShadow(vec3 w, vec3 n){')) return false; const f = m.fragmentShader, i = f.indexOf('float sunShadow(vec3 w, vec3 n){'), j = f.indexOf('\n}\n', i); if (j < 0) return false;
  if (!f.includes('dot(o, dz)')) { let g = f.slice(0, i) + GLSL() + f.slice(j + 3); for (const [a, b] of FADE) if (g.includes('void paperPattern(')) { if (!g.includes(a)) throw new Error('紙紋的程式改過了，shade.js 要跟著改：' + a.slice(0, 40)); g = g.replace(a, b); } m.fragmentShader = g; m.needsUpdate = true; } done.add(m); return true;
}
export function installShade(scene) { let n = 0; for (const m of paperMats) if (patch(m)) n++; scene.traverse((o) => { if (o.isMesh && o.material && patch(o.material)) n++; }); return n; }
