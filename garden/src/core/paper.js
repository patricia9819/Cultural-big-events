// 紙材質：纖維紋理、壓紋、透光、柔和陰影、天空遮蔽、積雪……整個花園共用同一套光線
import * as THREE from 'three';
import { rng } from './util.js';
import { BLUE } from './bluenoise.js';

export const NL = 6; // 同時最多幾盞小燈
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export const U = {
  uTime: { value: 0 },
  uWind: { value: v3(0.02, 0.012, 1) },      // x,z 方向位移（公尺）、頻率
  uSunDir: { value: v3(0.6, 0.65, 0.45).normalize() },
  uSunCol: { value: v3(0.62, 0.57, 0.5) },
  uSky: { value: v3(0.42, 0.45, 0.52) },
  uGnd: { value: v3(0.3, 0.26, 0.26) },
  uFill: { value: v3(0.07, 0.065, 0.07) },
  uAoCol: { value: v3(0.46, 0.38, 0.43) },
  uFogCol: { value: v3(0.86, 0.88, 0.92) },
  uFog: { value: new THREE.Vector4(0.012, 0, 0, 0) }, // 密度、貼地霧高度、貼地霧濃度、未用
  uSnow: { value: 0 }, uWet: { value: 0 }, uGlow: { value: 0.3 },
  uGrain: { value: null }, uBlue: { value: null },
  uShadow: { value: null }, uShadowL: { value: null }, uShadowD: { value: null }, uShadowM: { value: new THREE.Matrix4() },
  uShadowP: { value: new THREE.Vector4(1 / 4096, 40, 60, 0.07) }, // texel, 寬度(m), 深度範圍(m), 光源張角
  uShadowOn: { value: 1 },
  uAoH: { value: null }, uAoP: { value: new THREE.Vector4(0, 0, 44, 1) }, // 中心 xz、寬度、強度
  uHouseA: { value: v3(-3.55, 0, -16.7) }, uHouseB: { value: v3(3.55, 6, -9.4) },
  uLP: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, 0, 0, 1)) },
  uLC: { value: Array.from({ length: NL }, () => v3(0, 0, 0)) },
  uLN: { value: 0 },
  uWaterC: { value: new THREE.Vector2(999, 999) }, uMist: { value: 0 }, uMistCol: { value: v3(0.95, 0.95, 0.97) },
};

export const LIGHT_GLSL = /* glsl */`
uniform float uTime, uSnow, uWet, uGlow, uShadowOn, uMist; uniform int uLN;
uniform vec3 uSunDir, uSunCol, uSky, uGnd, uFill, uAoCol, uFogCol, uHouseA, uHouseB, uMistCol;
uniform vec2 uWaterC; uniform vec4 uFog, uShadowP, uAoP, uLP[${NL}]; uniform vec3 uLC[${NL}];
uniform highp sampler2DShadow uShadow, uShadowL; uniform highp sampler2D uShadowD, uAoH; uniform sampler2D uGrain, uBlue; uniform mat4 uShadowM;
float blue(){ return texelFetch(uBlue, ivec2(gl_FragCoord.xy) & 63, 0).r; }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float hash12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
bool inHouse(vec3 w){ return all(greaterThan(w, uHouseA)) && all(lessThan(w, uHouseB)); }
// 陽光陰影：越遠離投影物越柔（像攝影棚的大型柔光箱）
float sunShadow(vec3 w, vec3 n){
  if (uShadowOn < .5) return 1.;
  vec3 p = (uShadowM * vec4(w + n * uShadowP.y * .00035 + uSunDir * uShadowP.y * .0006, 1.)).xyz;
  if (any(lessThan(p, vec3(0.002))) || any(greaterThan(p, vec3(.998)))) return 1.;
  float a0 = blue() * 6.2831853, bl = 0., bn = 0., nr = 1.;
  float rs = min(uShadowP.w * 2.2 / uShadowP.y, .02);
  for (int i = 0; i < 6; i++) { float r = sqrt((float(i) + .5) / 6.) * rs, a = a0 + float(i) * 2.399963; float d = texture2D(uShadowD, p.xy + vec2(cos(a), sin(a)) * r).r; if (d < p.z - .0006) { bl += d; bn += 1.; nr = min(nr, p.z - d); } }
  float pen = bn < .5 ? uShadowP.x * 1.5 : clamp((p.z - bl / bn) * uShadowP.z * uShadowP.w / uShadowP.y, uShadowP.x * 1.5, rs);
  float s = 0., bd = bn < .5 ? 0. : (p.z - bl / bn), dit = blue(); // 半影很寬時改用低解析度陰影圖，取樣覆蓋率高、不會有顆粒
  if (pen / uShadowP.x > 5. + dit * 4. && bd * uShadowP.z > .3 + dit * .25) { float zb = p.z - min(bd * .35, nr * .6); for (int i = 0; i < SHN; i++) { float r = sqrt((float(i) + .5) / float(SHN)) * pen, a = a0 + float(i) * 2.399963; s += texture(uShadowL, vec3(p.xy + vec2(cos(a), sin(a)) * r, zb)); } }
  else for (int i = 0; i < SHN; i++) { float r = sqrt((float(i) + .5) / float(SHN)) * pen, a = a0 + float(i) * 2.399963; s += texture(uShadow, vec3(p.xy + vec2(cos(a), sin(a)) * r, p.z)); }
  return s / float(SHN);
}
// 由上往下的高度圖推算天空遮蔽（角落、花叢底部自然變暗）
vec2 skyAO(vec3 w, vec3 n){
  vec2 uv = (w.xz - uAoP.xy) / uAoP.z + .5;
  if (uAoP.w < .01 || any(lessThan(uv, vec2(.01))) || any(greaterThan(uv, vec2(.99)))) return vec2(1., 0.);
  float tx = uAoP.z / 1024., o = 0.;
  const vec4 R = vec4(.1, .28, .75, 1.8); const vec4 Wt = vec4(.26, .26, .24, .2);
  for (int i = 0; i < 4; i++) { float r = R[i]; float H = textureLod(uAoH, uv + n.xz * r * .9 / uAoP.z, max(0., log2(r / tx))).r; o += clamp((H - w.y - .012) / r, 0., 1.) * Wt[i]; }
  o *= 1. - .72 * smoothstep(1.32, 1.05, distance(w.xz, uWaterC)) * smoothstep(.45, .6, w.y);
  float H0 = textureLod(uAoH, uv, 2.).r;
  return vec2(1. - o * uAoP.w, smoothstep(.12, .5, H0 - w.y));
}
vec3 pointLights(vec3 w, vec3 n, float tr){
  vec3 c = vec3(0.);
  for (int i = 0; i < ${NL}; i++) { if (i >= uLN) break; vec3 d = uLP[i].xyz - w; float q = dot(d, d), r = uLP[i].w; float a = max(0., 1. - q / (r * r)); a = a * a / (.35 + q); float nd = dot(n, d) / sqrt(q + .0001); c += uLC[i] * a * (max(nd, 0.) * .8 + .2 + tr * max(-nd, 0.) * .7); }
  return c;
}
vec3 applyFog(vec3 c, vec3 w){
  vec3 d = w - cameraPosition; float L = length(d);
  float f = 1. - exp(-pow(L * uFog.x, 1.6));
  if (uFog.z > .001) { float hh = exp(-max(w.y, 0.) / uFog.y); f = 1. - (1. - f) * exp(-L * uFog.z * hh); }
  c = mix(c, uFogCol, clamp(f, 0., 1.));
  if (uMist > .001 && inHouse(cameraPosition)) { float m = 1. - exp(-min(L, 8.) * uMist * (.6 + .6 * exp(-w.y * .9))); c = mix(c, uMistCol, m); }
  return c;
}
`;

const PATTERN_GLSL = /* glsl */`
vec2 gQ; // 以主要平面投影的座標（公尺），給葉叢花紋用
float lineAA(float x, float w){ float f = fwidth(x) + 1e-4; float d = abs(fract(x) - .5); return smoothstep(w + f, w - f * .2, .5 - d) * smoothstep(1.1, .35, f); }
// id 花紋；h = 高低（公尺）；alb = 顏色；gl = 發光
void paperPattern(int id, vec2 q, inout float h, inout vec3 alb, inout float gl, vec3 op){
  float v = q.x, t = q.y, av = abs(v);
  if (id == 1) { // 皺紋紙：沿花瓣長向的細紋
    float n = texture2D(uGrain, vec2(v * .35 + op.x * 3., t * .06)).g; float p = v * 34. + n * 14.; float k = smoothstep(2.4, .7, fwidth(p));
    h += sin(p) * .00016 * k; alb *= 1. + sin(p) * .035 * k + (n - .5) * .1;
  } else if (id == 2) { // 羽狀葉脈
    float s = t * 8. - av * 2.6; float k = lineAA(s, .07) * smoothstep(1., .75, av) * smoothstep(.98, .85, t); float m = exp(-pow(v / .055, 2.)) ;
    h += (k * .0003 + m * .0006); alb = mix(alb, alb * 1.28 + .025, clamp(k * .55 + m * .8, 0., 1.));
  } else if (id == 3) { // 平行葉脈
    float p = v * 15.; float k = smoothstep(2.4, .8, fwidth(p)); h += cos(p) * .00025 * k; alb *= 1. + cos(p) * .05 * k; alb = mix(alb, alb * 1.2 + .02, exp(-pow(v / .05, 2.)) * .6);
  } else if (id == 4) { // 貝母棋盤格
    vec2 c = vec2(v * 3.6 + sin(t * 9.) * .12, t * 8.5); vec2 f = smoothstep(.0, .16, abs(fract(c) - .5)) ; float ck = step(.5, fract((floor(c.x) + floor(c.y)) * .5 + .25));
    alb = mix(alb, alb * .3 + vec3(.62, .54, .58) * .72, ck * .72 * smoothstep(.02, .16, t));
  } else if (id == 5) { // 蕾絲鏤空
    float e = 1. - av; vec2 c = vec2(v * 3.2, t * 7.); c.x += mod(floor(c.y), 2.) * .5; vec2 f = fract(c) - .5; float d = length(f * vec2(1., 1.15));
    bool hole = d < .27 && av < .82 && t > .2 && t < .9; float rim = 1. - smoothstep(.27, .4, d);
    float e2 = length(vec2(fract(t * 15.) - .5, (av - .92) * 9.)); if (t > .12 && e2 < .3) hole = true;
    if (hole) discard; h += rim * .0004; alb = mix(alb, vec3(1.), rim * .25);
  } else if (id == 6) { // 放射深色脈（三色堇、波斯菊）
    float p = v * 5.2; float k = lineAA(p + .5, .09) * smoothstep(.95, .25, t + av * .25); alb = mix(alb, alb * .5, k * .7); h -= k * .0002;
    float p2 = v * 30.; alb *= 1. + sin(p2) * .025 * smoothstep(2., .7, fwidth(p2));
  } else if (id == 7) { // 雀斑
    vec2 c = vec2(v * 5., t * 11.); vec2 i = floor(c); vec2 f = fract(c) - .5; float r = hash12(i + 3.1); vec2 o = (vec2(r, hash12(i + 9.7)) - .5) * .5; float d = length(f - o);
    float k = smoothstep(.2 + r * .06, .13, d) * step(.35, r) * smoothstep(.78, .45, t) * smoothstep(.06, .16, t); alb = mix(alb, alb * vec3(.55, .34, .38), k * .85);
    float p2 = v * 30.; alb *= 1. + sin(p2) * .025 * smoothstep(2., .7, fwidth(p2));
  } else if (id == 8) { // 星點
    vec2 c = vec2(v * 7. + op.x * 9., t * 12. + op.z * 9.); vec2 i = floor(c); vec2 f = fract(c) - .5; float r = hash12(i + 1.7); vec2 o = (vec2(r, hash12(i + 5.3)) - .5) * .6; float d = length(f - o);
    float tw = .6 + .4 * sin(uTime * (1. + r * 2.) + r * 40.); float k = smoothstep(.13 * r + .03, .0, d) * step(.55, r); alb = mix(alb, vec3(1., .96, .86), k); gl += k * 2.4 * tw;
  } else if (id == 9) { // 魚鱗
    vec2 c = vec2(v * 4.5, t * 13.); c.x += mod(floor(c.y), 2.) * .5; vec2 f = fract(c) - vec2(.5, 0.); float d = length(f * vec2(1., .75)); float k = smoothstep(.56, .5, d);
    h += (1. - d) * .0005 * k; alb *= .9 + .22 * smoothstep(.1, .5, d); alb = mix(alb, vec3(.96, .95, 1.), smoothstep(.42, .5, d) * smoothstep(.56, .5, d) * .55);
  } else if (id == 10) { // 條紋
    float k = smoothstep(.35, .5, abs(fract(v * 1.5 + t * 2.) - .5)); alb = mix(alb, vec3(.97, .93, .92), k * .8);
  } else if (id == 11) { // 羽毛
    float s = t * 17. - av * 5.; float f = fract(s); float fw = fwidth(s); if (fw < .3 && av > .5 && f < .1 * smoothstep(.5, .95, av) * 2.) discard; float k = smoothstep(1.2, .4, fw); h += (f - .5) * .0004 * k; alb *= 1. + (f - .5) * .09 * k; float m = exp(-pow(v / .05, 2.)); alb = mix(alb, alb * 1.1, m); h += m * .0006;
  } else if (id == 12) { // 木紋紙
    float n = texture2D(uGrain, vec2(q.y * 1.7, q.x * .16) + op.z * .37).g; float p = q.y * 120. + n * 16.; float k = smoothstep(2.6, .8, fwidth(p)); alb *= 1. + (n - .5) * .34 + sin(p) * .045 * k; h += sin(p) * .0002 * k;
  } else if (id == 13) { // 石紋紙
    vec4 n = texture2D(uGrain, op.xz * .33 + op.y * .41); alb *= .9 + n.g * .2; h += (n.r - .5) * .0016;
  } else if (id == 14) { // 編織
    vec2 c = q * vec2(14., 14.); float k = step(.5, fract((floor(c.x) + floor(c.y)) * .5 + .25)); vec2 f = fract(c) - .5; float d = k > .5 ? f.y : f.x; alb *= .84 + .26 * (1. - d * d * 4.) ; h += (1. - d * d * 4.) * .0014;
  } else if (id == 15) { // 層層疊疊的小葉片（v = 葉片大小，公尺）
    vec2 c = gQ / max(v, .02), ic = floor(c); float best = -1., ed = 0., mid = 1., lt = 0., fw = fwidth(c.x) + fwidth(c.y);
    if (fw < 1.2) for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = ic + vec2(float(x), float(y)); float pr = hash12(g + 77.7); if (pr < best) continue; vec2 o = c - g - vec2(hash12(g + 3.3), hash12(g + 17.7)); float a = hash12(g + 41.1) * 6.2832, ca = cos(a), sa = sin(a); vec2 q2 = vec2(ca * o.x - sa * o.y, sa * o.x + ca * o.y); float ly = q2.y * .72 + .5; if (ly <= 0. || ly >= 1.) continue; float w = .5 * pow(max(sin(3.14159 * pow(ly, .78)), 0.), .85), d = w - abs(q2.x); if (d > 0.) { best = pr; ed = d; mid = abs(q2.x); lt = ly; } }
    float k = smoothstep(1.2, .5, fw); if (best < 0.) alb *= mix(.9, .6, k); else { alb *= mix(.9, (.74 + .42 * best) * (.82 + .18 * smoothstep(0., .12, ed)) * (.88 + .2 * lt), k); alb = mix(alb, alb * 1.2 + .015, smoothstep(.035, .0, mid) * .6 * k); h += (ed * .02 + best * .004) * v * k; }
  } else if (id == 16) { // 斑點喉部
    vec2 c = vec2(v * 3.6, t * 7.); vec2 i = floor(c); vec2 f = fract(c) - .5; float r = hash12(i + 2.3); float d = length(f - (r - .5) * .4); float k = smoothstep(.3, .22, d) * step(.4, r) * smoothstep(.15, .35, t); alb = mix(alb, vec3(.42, .2, .28), k * .62);
  } else if (id == 17) { // 泥土：耙過的淺溝、紙漿顆粒與碎屑
    float R = length(op.xz), fw = fwidth(R) + 1e-5, k1 = smoothstep(.02, .006, fw); float wob = texture2D(uGrain, op.xz * .9).g - .5; float fu = sin((R + wob * .03) * 104.); h += fu * .0011 * k1; alb *= 1. + fu * .055 * k1;
    for (int j = 0; j < 2; j++) { float sz = j == 0 ? .031 : .0125; vec2 c = op.xz / sz + float(j) * 13.7, i = floor(c), f = fract(c) - .5; float r = hash12(i + 4.1), r2 = hash12(i + 19.3); vec2 o = (vec2(r, r2) - .5) * .62; vec2 e = f - o; float an = r2 * 6.283; e = vec2(cos(an) * e.x - sin(an) * e.y, sin(an) * e.x + cos(an) * e.y) * vec2(1., 1.45); float d = length(e), rad = .1 + .17 * r2; float q = smoothstep(1.4, .5, (fw * 2.) / sz) * step(j == 0 ? .5 : .42, r); float m = smoothstep(rad, rad * .55, d) * q; alb = mix(alb, alb * (r2 > .45 ? 1.3 : .68), m * .8); h += m * (j == 0 ? .0024 : .0011); alb *= 1. - smoothstep(rad * 1.7, rad, d) * (1. - m) * .16 * q; }
  } else if (id == 18) { // 書頁：一行一行的小字
    float L = t * 17., row = floor(L), f = fract(L), x = (v * .5 + .5) * 24. + hash12(vec2(row, 3.7)) * 9.; float r = hash12(vec2(floor(x), row) + 5.1), g = hash12(vec2(floor(x * 3.), row) + 1.3); float k = smoothstep(.14, .24, f) * smoothstep(.72, .6, f) * step(.2, r) * smoothstep(.93, .84, av) * smoothstep(.05, .1, t) * (.45 + .55 * step(.3, g)) * smoothstep(1., .4, fwidth(L)); alb = mix(alb, alb * vec3(.5, .43, .42), k * .72); h -= k * .00012;
  } else if (id == 19) { // 蜂巢：六角格（v 不分方向，以公尺計）
    vec2 s = vec2(1., 1.7320508), p = gQ / .0068; vec4 hc = floor(vec4(p, p - vec2(.5, 1.)) / s.xyxy) + .5; vec4 hh = vec4(p - hc.xy * s, p - (hc.zw + .5) * s); vec2 e = abs(dot(hh.xy, hh.xy) < dot(hh.zw, hh.zw) ? hh.xy : hh.zw); float d = max(dot(e, s * .5), e.x), k = smoothstep(.36, .46, d) * smoothstep(1.2, .5, fwidth(p.x) + fwidth(p.y)); alb = mix(alb, alb * 1.18 + .06, k * .8); h += k * .0007; alb *= 1. - (1. - k) * .06;
  } else if (id == 20) { // 仙客來葉：銀色大理石環紋＋葉脈
    float n = texture2D(uGrain, vec2(v * .5 + op.x * 2., t * .45 + op.z * 2.)).g - .5, an = atan(v * .8, t - .42); float b = abs(length(vec2(v * .82, (t - .45) * 1.55)) - .47 - n * .3 - .045 * cos(an * 11.)); float k = smoothstep(.2, .08, b) * smoothstep(1., .9, av); alb = mix(alb, vec3(.70, .78, .70), k * .62);
    float s = t * 7. - av * 2.8, q2 = lineAA(s, .06) * smoothstep(.95, .7, av), m = exp(-pow(v / .05, 2.)); alb = mix(alb, alb * 1.22 + .02, clamp(q2 * .5 + m * .7, 0., 1.)); h += q2 * .0003 + m * .0005;
  } else if (id == 21) { // 只剩葉脈的紙網（酸漿的燈籠）
    vec2 c = vec2(v * 3.1, t * 11. - av * 2.2), f = abs(fract(c) - .5); float d = .5 - max(f.x, f.y), wob = texture2D(uGrain, vec2(v, t) * .8 + op.xz).g * .08; if (d > .075 + wob && av < .9 && t > .07 && t < .95) discard; h += .0004 * smoothstep(.1, .0, d); alb *= 1. + .12 * smoothstep(.06, .0, d);
  } else if (id == 22) { // 瓷器上的手繪小花
    vec2 c = vec2(v * 4., t * 2.6 + .2); c.x += mod(floor(c.y), 2.) * .5; vec2 i = floor(c), f = (fract(c) - .5) * vec2(1., 1.); float r = hash12(mod(i, 8.) + 2.7), d = length(f), a = atan(f.y, f.x) + r * 6.28; float fl = .17 + .045 * cos(a * 5.), aa = fwidth(d) * 1.2 + .004; float k = smoothstep(fl + aa, fl - aa, d);
    vec2 g1 = vec2(f.x * .8 + f.y * .6, f.y * .8 - f.x * .6), g2 = vec2(f.x * .8 - f.y * .6, f.y * .8 + f.x * .6); float lf = min(length((g1 - vec2(.27, 0.)) * vec2(1., 2.3)), length((g2 + vec2(.27, 0.)) * vec2(1., 2.3))); alb = mix(alb, vec3(.42, .56, .43), smoothstep(.1 + aa, .1 - aa, lf) * .8);
    alb = mix(alb, r > .62 ? vec3(.86, .5, .56) : r > .3 ? vec3(.5, .56, .8) : vec3(.88, .66, .38), k * .82); alb = mix(alb, vec3(.97, .88, .6), smoothstep(.055 + aa, .055 - aa, d)); alb *= 1. - .16 * smoothstep(.03, .0, abs(d - .1)) * k;
  } else if (id == 23) { // 格紋布
    vec2 c = gQ / .03, f = abs(fract(c) - .5), aa = fwidth(c) + .02; float a = smoothstep(.25 - aa.x, .25 + aa.x, f.x), b = smoothstep(.25 - aa.y, .25 + aa.y, f.y); alb = mix(alb, vec3(.97, .94, .91), (a + b) * .42); h += (sin(gQ.x * 2600.) + sin(gQ.y * 2600.)) * .00004 * smoothstep(.0016, .0006, fwidth(gQ.x));
  } else if (id == 24) { // 鬆餅格：斜斜的凸稜（v 繞一圈）
    vec2 c = vec2(v * 6. + t * 4.2, v * 6. - t * 4.2), f = abs(fract(c) - .5); float aa = fwidth(c.x) + fwidth(c.y), d = .5 - max(f.x, f.y), k = smoothstep(.13 + aa * .5, .05, d) * smoothstep(1.3, .5, aa); alb *= mix(.8, 1.18, k); h += k * .0009;
  } else if (id == 25) { // 網紗：細細的六角網眼，靠近邊緣留一道滾邊
    vec2 s = vec2(1., 1.7320508), p = vec2(v * 9., t * 16.); vec4 hc = floor(vec4(p, p - vec2(.5, 1.)) / s.xyxy) + .5; vec4 hh = vec4(p - hc.xy * s, p - (hc.zw + .5) * s); vec2 e = abs(dot(hh.xy, hh.xy) < dot(hh.zw, hh.zw) ? hh.xy : hh.zw); float d = max(dot(e, s * .5), e.x), fw = fwidth(p.x) + fwidth(p.y);
    if (fw < .9 && d < .36 && t < .95 && t > .03) discard; alb = mix(alb, vec3(1.), .12);
  } else if (id == 26) { // 圓點包裝紙
    vec2 c = vec2(v, t); c.x += mod(floor(c.y), 2.) * .5; vec2 f = fract(c) - .5; float d = length(f), aa = fwidth(t) * 1.2 + .01; alb = mix(alb, vec3(.99, .95, .93), smoothstep(.2 + aa, .2 - aa, d) * .92);
  } else if (id == 27) { // 大理石紋：細細的金線和淡淡的灰影
    float a = texture2D(uGrain, op.xy * 1.9 + op.z * 1.3).g, b = texture2D(uGrain, op.zy * 1.1 + op.x * .9 + .4).g, e = abs(a - b); alb = mix(alb, vec3(.72, .66, .68), smoothstep(.13, .0, abs(a + b - 1.02)) * .28); alb = mix(alb, vec3(.86, .66, .32), smoothstep(.016 + fwidth(e), .004, e) * .85);
  }
}
`;

const vert = /* glsl */`
attribute vec3 color; attribute vec2 puv; attribute vec4 aux;
centroid varying vec3 vCol; centroid varying vec2 vQ; centroid varying vec4 vAux; varying vec3 vW, vN, vO, vM;
uniform float uTime; uniform vec3 uWind;
void main(){
  mat4 m = modelMatrix; vec3 n = normal; vO = position; vM = normal; vCol = color;
  #ifdef USE_INSTANCING
    m = modelMatrix * instanceMatrix; mat3 im = mat3(m); n /= vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])); vO = position * 1. + instanceMatrix[3].xyz * 3.7;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vCol *= instanceColor;
  #endif
  vec4 w = m * vec4(position, 1.); vN = normalize(mat3(m) * n);
  float s = aux.y;
  if (s > 0.) { float ph = w.x * .7 + w.z * .9, tm = uTime * uWind.z; vec2 d = vec2(sin(tm * 1.25 + ph) + .45 * sin(tm * 2.7 + ph * 2.7 + w.y * 3.), cos(tm * 1.05 + ph * 1.3) + .4 * sin(tm * 2.3 + ph * 2.1 + w.y * 2.)) * uWind.xy * s; w.xz += d; w.y -= dot(d, d) * 1.5; }
  vW = w.xyz; vQ = puv; vAux = aux;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const frag = /* glsl */`
centroid varying vec3 vCol; centroid varying vec2 vQ; centroid varying vec4 vAux; varying vec3 vW, vN, vO, vM;
uniform float uOpacity; uniform vec2 uGS; uniform vec3 uTint; uniform float uGrainK;
${LIGHT_GLSL}
${PATTERN_GLSL}
void main(){
  vec3 N0 = dot(vN, vN) > 1e-6 ? normalize(vN) : vec3(0., 1., 0.); if (!gl_FrontFacing) N0 = -N0;
  vec3 alb = vCol * uTint, an = abs(vM); // 紙紋貼在物件自己的面上，轉了角度也不會拉長
  float tr = vAux.z, gl = max(vAux.w, 0.), foil = max(-vAux.w, 0.), h = 0.;
  vec2 gq = an.y > an.x && an.y > an.z ? vO.xz : (an.x > an.z ? vO.zy : vO.xy);
  vec4 g1 = texture2D(uGrain, gq * uGS.x), g2 = texture2D(uGrain, gq * uGS.y + .37);
  h += (g1.r - .5) * .0011 * uGrainK / uGS.x + (g2.r - .5) * .0011 * uGrainK / uGS.y;
  alb *= 1. + ((g1.g - .5) * .13 + (g2.g - .5) * .09) * uGrainK;
  gQ = gq; int id = int(vAux.x + .5); if (id > 0) paperPattern(id, vQ, h, alb, gl, vO);
  // 壓紋法線
  vec3 px = dFdx(vW), py = dFdy(vW); vec3 r1 = cross(py, N0), r2 = cross(N0, px); float det = dot(px, r1); vec3 gr = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2); vec3 N = normalize(abs(det) * N0 - gr + N0 * 1e-9);
  vec3 V = normalize(cameraPosition - vW);
  vec2 ao = skyAO(vW, N0); bool ins = inHouse(vW);
  if (uSnow > .001 && !ins) { float s = smoothstep(.3, .72, N0.y + (g1.r - .5) * .55 + (g2.r - .5) * .3) * uSnow * (1. - ao.y * .85); alb = mix(alb, vec3(.93, .94, .97), s); foil *= 1. - s; tr *= 1. - s * .6; }
  if (uWet > .001 && !ins) alb *= 1. - uWet * .16 * smoothstep(0., .8, N0.y) * (1. - ao.y);
  float ndl = dot(N, uSunDir), sh = sunShadow(vW, N0); { vec2 qd = step(.5, fract(gl_FragCoord.xy * .5)) * 2. - 1.; sh -= .5 * qd.x * dFdx(sh); sh = clamp(sh - .5 * qd.y * dFdy(sh), 0., 1.); } // 四格平均，去掉半影的顆粒
 
  float dif = max(ndl, 0.) * .86 + smoothstep(-.35, 1., ndl) * .14;
  vec3 aoC = mix(uAoCol, vec3(1.), ao.x);
  vec3 sat = alb / max(max(alb.r, max(alb.g, alb.b)), .05); // 透光時顏色較飽和
  vec3 L = uSunCol * sh * dif * mix(1., ao.x, .35);
  vec3 T = uSunCol * sh * max(-ndl + .1, 0.) * tr * .62 * mix(vec3(1.), sat, .6);
  vec3 A = (mix(uGnd, uSky, N.y * .5 + .5) + uFill * max(dot(N, V), 0.)) * aoC;
  if (uLN > 0) A += pointLights(vW, N, tr);
  vec3 c = alb * (L + T + A);
  if (foil > 0.) { // 金箔／珠光紙：用天空與地面當反射
    vec3 R = reflect(-V, N); float e = smoothstep(-.35, .75, R.y), fr = pow(1. - max(dot(N, V), 0.), 3.);
    vec3 env = mix(uGnd * 1.15, uSky * 2.05, e) * aoC + uSunCol * (pow(max(dot(R, uSunDir), 0.), 18.) * 1.6 + .35 * max(ndl, 0.)) * sh + pointLights(vW, normalize(R + N), 0.) * .7;
    c = mix(c, mix(alb * env * 1.3, env, fr * .4), foil * .8);
  }
  c += alb * gl * uGlow;
  gl_FragColor = vec4(applyFog(c, vW), uOpacity);
}`;

export const paperMats = [];
export function paperMaterial(o = {}) {
  const m = new THREE.ShaderMaterial({
    vertexShader: vert, fragmentShader: frag, defines: { SHN: o.taps ?? 16 }, side: o.side ?? THREE.DoubleSide,
    uniforms: { ...U, uOpacity: { value: o.opacity ?? 1 }, uGS: { value: new THREE.Vector2(...(o.grain || [1.6, 6.5])) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uGrainK: { value: o.grainK ?? 1 } },
    transparent: !!o.transparent, depthWrite: o.depthWrite ?? true,
  });
  paperMats.push(m); return m;
}
export function makeBlue() { const s = atob(BLUE), d = new Uint8Array(4096); for (let i = 0; i < 4096; i++) d[i] = s.charCodeAt(i); const t = new THREE.DataTexture(d, 64, 64, THREE.RedFormat); t.needsUpdate = true; return t; }

// 陰影圖與高度圖用的簡化材質（鏤空花紋也要透光）
const casterVert = /* glsl */`
attribute vec2 puv; attribute vec4 aux; varying vec2 vQ; varying float vId; varying float vY; varying float vD;
void main(){ mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
    m = modelMatrix * instanceMatrix;
  #endif
  vec4 w = m * vec4(position, 1.); vY = w.y; vQ = puv; vId = aux.x; gl_Position = projectionMatrix * viewMatrix * w; vD = gl_Position.z * .5 + .5; }`;
const cut = /* glsl */`
varying vec2 vQ; varying float vId; varying float vY; varying float vD;
void cutout(){ if (abs(vId - 5.) < .5) { float av = abs(vQ.x), t = vQ.y; vec2 c = vec2(vQ.x * 3.2, t * 7.); c.x += mod(floor(c.y), 2.) * .5; if (length((fract(c) - .5) * vec2(1., 1.15)) < .27 && av < .82 && t > .2 && t < .9) discard; } if (abs(vId - 21.) < .5) { float av = abs(vQ.x), t = vQ.y; vec2 f = abs(fract(vec2(vQ.x * 3.1, t * 11. - av * 2.2)) - .5); if (.5 - max(f.x, f.y) > .12 && av < .9 && t > .07 && t < .95) discard; } }`;
export const shadowMat = new THREE.ShaderMaterial({ vertexShader: casterVert, fragmentShader: cut + 'void main(){ cutout(); gl_FragColor = vec4(vD, 0., 0., 1.); }', side: THREE.DoubleSide });
export const heightMat = new THREE.ShaderMaterial({ vertexShader: casterVert, fragmentShader: cut + 'void main(){ cutout(); gl_FragColor = vec4(max(vY, 0.), 0., 0., 1.); }', side: THREE.DoubleSide });

// 紙纖維貼圖：R 高低、G 色澤
export function makeGrain(size = 512) {
  const r = rng(77), H = new Float32Array(size * size), K = new Float32Array(size * size);
  const noise = (out, cells, amp) => {
    const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = r();
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, fy = (y / size) * cells, x0 = fx | 0, y0 = fy | 0; let tx = fx - x0, ty = fy - y0; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty);
      const a = g[(y0 % cells) * cells + (x0 % cells)], b = g[(y0 % cells) * cells + ((x0 + 1) % cells)], c = g[((y0 + 1) % cells) * cells + (x0 % cells)], d = g[((y0 + 1) % cells) * cells + ((x0 + 1) % cells)];
      out[y * size + x] += (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty - 0.5) * amp;
    }
  };
  noise(H, 6, 0.25); noise(H, 24, 0.3); noise(H, 90, 0.42); noise(H, 200, 0.3);
  noise(K, 5, 0.5); noise(K, 16, 0.4); noise(K, 60, 0.3); noise(K, 180, 0.35);
  // 紙纖維
  for (let i = 0; i < 1500; i++) {
    let x = r() * size, y = r() * size, a = r() * Math.PI * 2; const n = 10 + r() * 46, k = r.r(0.16, 0.5) * (r() < 0.5 ? -0.6 : 1), kc = r.r(-0.35, 0.4), cv = r.s(0.09);
    for (let j = 0; j < n; j++) { const f = Math.sin((j / n) * Math.PI), q = (((y | 0) + size) % size) * size + (((x | 0) + size) % size); H[q] += k * f; K[q] += kc * f; x += Math.cos(a); y += Math.sin(a); a += cv; }
  }
  const d = new Uint8Array(size * size * 4), nz = (v) => Math.max(0, Math.min(255, (v + 0.5) * 255));
  for (let i = 0; i < size * size; i++) { d[i * 4] = nz(H[i]); d[i * 4 + 1] = nz(K[i]); d[i * 4 + 2] = 128; d[i * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  return t;
}
