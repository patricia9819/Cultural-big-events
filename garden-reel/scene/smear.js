// 動態模糊：攝影機快門打開的那一瞬間，畫面上每個點往哪裡移動了多少，就沿著那個方向抹開。
// 每個點的移動量由深度和前後兩個時刻的鏡頭位置算出來（蝴蝶自己會飛，另外算），
// 再用 McGuire 等人 2012 年的重建濾鏡：前景糊開來會蓋到背景上，清楚的前景不會被背景的拖影沾到。
import { THREE } from './kit.js';

const VS = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const COMMON = /* glsl */`precision highp float; varying vec2 vUv; uniform highp sampler2D tDepth; uniform mat4 uInv, uV0, uV1; uniform vec4 uCam, uB; uniform vec3 uBV; uniform vec2 uRes; uniform float uK, uMax;
float lin(float d){ return uCam.x * uCam.y / (uCam.y - d * (uCam.y - uCam.x)); }
// 半個快門時間裡移動多少像素
vec2 vel(vec2 uv, float d){
  vec4 p = uInv * vec4(uv * 2. - 1., d * 2. - 1., 1.); vec3 w = p.xyz / p.w, o = distance(w, uB.xyz) < uB.w ? uBV : vec3(0.);
  vec4 a = uV0 * vec4(w - o, 1.), b = uV1 * vec4(w, 1.); if (a.w < .01 || b.w < .01) return vec2(0.);
  vec2 v = (b.xy / b.w - a.xy / a.w) * .25 * uRes * uK; float l = length(v); return l > uMax ? v * uMax / l : v;
}`;
const mk = (frag, extra) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: COMMON + frag, depthTest: false, depthWrite: false, blending: THREE.NoBlending, uniforms: { tDepth: { value: null }, uInv: { value: new THREE.Matrix4() }, uV0: { value: new THREE.Matrix4() }, uV1: { value: new THREE.Matrix4() }, uCam: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4(0, -99, 0, 0) }, uBV: { value: new THREE.Vector3() }, uRes: { value: new THREE.Vector2() }, uK: { value: 1 }, uMax: { value: 46 }, ...extra } });

export class Smear {
  constructor(eng) {
    this.eng = eng; this.w = 0;
    this.tile = mk(/* glsl */`uniform vec2 uT; void main(){ vec2 o = floor(vUv * uT) / uT, m = vec2(0.); float b = -1.; for (int y = 0; y < 8; y++) for (int x = 0; x < 8; x++) { vec2 u = o + (vec2(float(x), float(y)) + .5) / 8. / uT, v = vel(u, texture2D(tDepth, u).r); float l = dot(v, v); if (l > b) { b = l; m = v; } } gl_FragColor = vec4(m, 0., 1.); }`, { uT: { value: new THREE.Vector2() } });
    this.near = mk(/* glsl */`uniform vec2 uT; uniform sampler2D tTile; void main(){ vec2 m = vec2(0.); float b = -1.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 v = texture2D(tTile, vUv + vec2(float(x), float(y)) / uT).rg; float l = dot(v, v); if (l > b) { b = l; m = v; } } gl_FragColor = vec4(m, 0., 1.); }`, { uT: { value: new THREE.Vector2() }, tTile: { value: null } });
    this.main = mk(/* glsl */`uniform vec2 uT; uniform sampler2D tTile, tCol;
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float cone(float d, float l){ return clamp(1. - d / l, 0., 1.); }
float cyl(float d, float l){ return 1. - smoothstep(.95 * l, 1.05 * l, d); }
vec3 toL(vec3 c){ return pow(max(c, 0.), vec3(2.2)); }
void main(){
  float j = ign(gl_FragCoord.xy), j2 = ign(gl_FragCoord.yx + 17.3); vec4 c0 = texture2D(tCol, vUv); vec2 vn = texture2D(tTile, vUv + (vec2(j, j2) - .5) * .5 / uT).rg; float ln = length(vn);
  if (ln < .4) { gl_FragColor = vec4(c0.rgb, 1.); return; }
  float d0 = texture2D(tDepth, vUv).r, z0 = lin(d0), l0 = max(length(vel(vUv, d0)), .5), ext = .04 * z0 + .01, w = 1. / l0, stp = 2. * ln / 22., lod = clamp(log2(max(stp, 1.)) - .4, 0., 2.5); vec3 s = toL(c0.rgb) * w;
  for (int i = 0; i < 22; i++) {
    float t = (float(i) + j) / 11. - 1.; vec2 u = vUv + vn * t / uRes; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) continue;
    float d = texture2D(tDepth, u).r, z = lin(d), T = abs(t) * ln, l = max(length(vel(u, d)), .5), f = clamp(1. - (z - z0) / ext, 0., 1.), b = clamp(1. - (z0 - z) / ext, 0., 1.);
    float a = f * cone(T, l) + b * cone(T, l0) + cyl(T, l) * cyl(T, l0) * 2.; s += toL(textureLod(tCol, u, lod).rgb) * a; w += a;
  }
  gl_FragColor = vec4(pow(s / w, vec3(1. / 2.2)) + (j2 - .5) / 255., 1.); // 抹開之後補回一點點顆粒，天空的漸層才不會出現一條一條的色帶
}`, { uT: { value: new THREE.Vector2() }, tTile: { value: null }, tCol: { value: null } });
  }
  size(W, H) {
    if (this.w === W && this.h === H) return; for (const k of ['col', 'a', 'b']) if (this[k]) this[k].dispose(); this.w = W; this.h = H; this.tx = Math.max(4, Math.round(W / 47)); this.ty = Math.max(4, Math.round(H / 47)); const o = { type: THREE.HalfFloatType, depthBuffer: false };
    this.col = new THREE.WebGLRenderTarget(W, H, { ...o, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); this.a = new THREE.WebGLRenderTarget(this.tx, this.ty, { ...o, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.b = this.a.clone();
  }
  // v0、v1：快門前後的 投影×視角 矩陣；k：把這兩個時刻的間隔換算成快門時間；bf：蝴蝶 [位置, 半徑, 位移]
  render(scene, cam, v0, v1, k, bf) {
    const e = this.eng, t = e.t; this.size(t.w, t.h); e.render(scene, cam, { out: this.col });
    for (const m of [this.tile, this.near, this.main]) { const u = m.uniforms; u.tDepth.value = t.main.depthTexture; u.uV0.value.copy(v0); u.uV1.value.copy(v1); u.uInv.value.copy(v1).invert(); u.uCam.value.set(cam.near, cam.far, 0, 0); u.uRes.value.set(t.w, t.h); u.uK.value = k; u.uMax.value = (46 * t.w) / 1080 + 0.5; u.uT.value.set(this.tx, this.ty); if (bf) { u.uB.value.set(...bf[0], bf[1]); u.uBV.value.set(...bf[2]); } else u.uB.value.set(0, -99, 0, 0); }
    e._run(this.tile, this.a); this.near.uniforms.tTile.value = this.a.texture; e._run(this.near, this.b); this.main.uniforms.tTile.value = this.b.texture; this.main.uniforms.tCol.value = this.col.texture; e._run(this.main, null); e.renderer.setRenderTarget(null);
  }
}
