// 渲染引擎：陰影圖、天空遮蔽圖、景深、柔光、調色
import * as THREE from 'three';
import { U, makeGrain, makeBlue, shadowMat, heightMat } from './paper.js';

export const LAYER = { main: 0, shadow: 1, height: 2 };

const FS_VERT = 'varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: frag, uniforms, defines, depthTest: false, depthWrite: false, blending: THREE.NoBlending });

const DEPTH = /* glsl */`
uniform highp sampler2D tDepth; uniform vec4 uCam; uniform vec4 uDof; // near, far ／ 對焦距離, 光圈, 最大半徑(佔畫面高), 前景倍率
float viewZ(vec2 uv){ float d = texture2D(tDepth, uv).r; return uCam.x * uCam.y / (uCam.y - d * (uCam.y - uCam.x)); }
float coc(float z){ float c = uDof.y * (1. - uDof.x / z); c = c < 0. ? -c * uDof.w : c; return clamp(c - .06, 0., 1.); }
`;

export class Engine {
  constructor(canvas, o = {}) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: !!o.alpha, powerPreference: 'default', stencil: false, depth: false, preserveDrawingBuffer: !!o.preserve });
    r.autoClear = false; r.setClearColor(0x000000, 0); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.info.autoReset = false;
    this.quality = { msaa: 4, dof: true, bloom: true, shadow: 4096, scale: 1 };
    Object.assign(this.quality, o.quality || {});
    U.uGrain.value = makeGrain(512); U.uBlue.value = makeBlue();
    this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
    this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.sunCam = new THREE.OrthographicCamera(); this.topCam = new THREE.OrthographicCamera();
    this.shadowRT = this._shadowTarget(this.quality.shadow); this.shadowLo = this._shadowTarget(1024);
    this.heightRT = new THREE.WebGLRenderTarget(1024, 1024, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: true });
    this.dof = { focus: 8, aperture: 0, max: 0.016, near: 1 };
    this.grade = { exposure: 1, shadow: new THREE.Vector3(1, 1, 1), high: new THREE.Vector3(1, 1, 1), vig: 0.22, sat: 1, bloom: 0.5, thr: 1.0, con: 0.3, piv: 0.5, fade: 0, fadeCol: new THREE.Vector3(0.95, 0.92, 0.88) };
    this._materials(); this.w = this.h = 0;
  }
  _shadowTarget(s) {
    const d = new THREE.DepthTexture(s, s, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter;
    return new THREE.WebGLRenderTarget(s, s, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthTexture: d, generateMipmaps: false });
  }
  _materials() {
    this.mDown = pass(DEPTH + /* glsl */`uniform sampler2D tCol; uniform vec2 uPx; varying vec2 vUv;
      void main(){ vec3 c = vec3(0.); float w = 0., cn = 0., cf = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 3 ? -.5 : .5, i < 2 ? -.5 : .5) * uPx; vec3 s = min(texture2D(tCol, vUv + o).rgb, vec3(6.)); float z = viewZ(vUv + o), k = coc(z); float q = .05 + k; c += s * q; w += q; if (z < uDof.x) cn = max(cn, k); else cf = max(cf, k); } gl_FragColor = vec4(c / w, cn > .04 ? -cn : cf); }`,
    { tCol: { value: null }, tDepth: { value: null }, uCam: { value: new THREE.Vector4() }, uDof: { value: new THREE.Vector4() }, uPx: { value: new THREE.Vector2() } });
    this.mBokeh = pass(/* glsl */`uniform sampler2D tCol; uniform vec2 uR; uniform float uRpx; varying vec2 vUv;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
      void main(){ vec4 c0 = texture2D(tCol, vUv); vec3 c = c0.rgb; float w = 1., ca = abs(c0.a); float a0 = ign(gl_FragCoord.xy) * 6.283, lod = clamp(log2(max(1., ca * uRpx * .42)), 0., 1.6);
        for (int i = 0; i < TAPS; i++) { float r = sqrt((float(i) + .5) / float(TAPS)), a = a0 + float(i) * 2.399963; vec4 s = textureLod(tCol, vUv + vec2(cos(a), sin(a)) * r * uR, lod); float k = smoothstep(r * uRpx - 1.2, r * uRpx + .8, min(abs(s.a), ca * 1.6 + .05) * uRpx); float lum = dot(s.rgb, vec3(.33)); k *= 1. + lum * .6; c += s.rgb * k; w += k; }
        gl_FragColor = vec4(c / w, c0.a); }`,
    { tCol: { value: null }, uR: { value: new THREE.Vector2() }, uRpx: { value: 8 } }, { TAPS: 26 });
    this.mBright = pass(/* glsl */`uniform sampler2D tCol; uniform vec2 uPx; uniform float uThr; varying vec2 vUv;
      void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 3 ? -1. : 1., i < 2 ? -1. : 1.) * uPx; c += min(texture2D(tCol, vUv + o).rgb, vec3(8.)); } c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(uThr * .82, uThr * 1.5, l), 1.); }`,
    { tCol: { value: null }, uPx: { value: new THREE.Vector2() }, uThr: { value: 1 } });
    this.mBlur = pass(/* glsl */`uniform sampler2D tCol; uniform vec2 uDir; varying vec2 vUv;
      void main(){ vec4 c = texture2D(tCol, vUv) * .2042; c += (texture2D(tCol, vUv + uDir * 1.4066) + texture2D(tCol, vUv - uDir * 1.4066)) * .3042; c += (texture2D(tCol, vUv + uDir * 3.2942) + texture2D(tCol, vUv - uDir * 3.2942)) * .0937; gl_FragColor = c; }`,
    { tCol: { value: null }, uDir: { value: new THREE.Vector2() } });
    this.mComp = pass(DEPTH + /* glsl */`uniform sampler2D tCol, tBlur, tB1, tB2; uniform vec3 uShCol, uHiCol, uFadeCol; uniform float uExp, uVig, uSat, uBloom, uUseDof, uAlpha, uAsp, uFade, uCon, uPiv; uniform vec2 uPx; varying vec2 vUv;
      float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
      vec3 shoulder(vec3 x){ return mix(x, .72 + .28 * (1. - exp(-(x - .72) / .28)), step(.72, x)); }
      vec3 oetf(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      void main(){ vec4 s = texture2D(tCol, vUv); vec3 c = s.rgb; float al = 1.;
        if (uAlpha > .5) { al = clamp(s.a, 0., 1.); c /= max(al, .001); }
        if (uUseDof > .5) { float z = viewZ(vUv), zn = min(min(viewZ(vUv + vec2(uPx.x, 0.)), viewZ(vUv - vec2(uPx.x, 0.))), min(viewZ(vUv + vec2(0., uPx.y)), viewZ(vUv - vec2(0., uPx.y)))), k = coc(z); if (zn < z * .97) k = mix(k, min(k, coc(zn)), .42); vec4 b = (texture2D(tBlur, vUv + uPx * vec2(1.7, .6)) + texture2D(tBlur, vUv + uPx * vec2(-.6, 1.7)) + texture2D(tBlur, vUv + uPx * vec2(-1.7, -.6)) + texture2D(tBlur, vUv + uPx * vec2(.6, -1.7))) * .25; c = mix(c, b.rgb, smoothstep(.03, .3, max(k, -b.a * .85))); }
        if (uBloom > .001) c += (texture2D(tB1, vUv).rgb * .6 + texture2D(tB2, vUv).rgb * .8) * uBloom;
        c *= uExp; float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, uSat); c *= mix(uShCol, uHiCol, smoothstep(.02, .75, l));
        vec2 q = (vUv - .5) * vec2(min(uAsp, 1.6) / 1.6 * 1.1, 1.); c *= 1. - uVig * smoothstep(.22, .85, dot(q, q) * 2.1);
        c = mix(c, uFadeCol, uFade);
        c = oetf(shoulder(max(c, 0.))); c += c * (1. - c) * (c - uPiv) * 2. * uCon; c += (ign(gl_FragCoord.xy) - .5) / 255.;
        gl_FragColor = uAlpha > .5 ? vec4(c * al, al) : vec4(c, 1.); }`,
    { tCol: { value: null }, tBlur: { value: null }, tB1: { value: null }, tB2: { value: null }, tDepth: { value: null }, uCam: { value: new THREE.Vector4() }, uDof: { value: new THREE.Vector4() }, uShCol: { value: new THREE.Vector3(1, 1, 1) }, uHiCol: { value: new THREE.Vector3(1, 1, 1) }, uFadeCol: { value: new THREE.Vector3() }, uExp: { value: 1 }, uVig: { value: 0.2 }, uSat: { value: 1 }, uBloom: { value: 0 }, uUseDof: { value: 0 }, uAlpha: { value: 0 }, uAsp: { value: 1 }, uFade: { value: 0 }, uCon: { value: 0 }, uPiv: { value: 0.5 }, uPx: { value: new THREE.Vector2() } });
  }
  _targets(w, h) {
    const mk = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(a)), Math.max(1, Math.round(b)), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...o });
    const t = { w, h };
    t.main = mk(w, h, { samples: this.quality.msaa, depthBuffer: true, depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) });
    t.half = mk(w / 2, h / 2, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); t.bokeh = mk(w / 2, h / 2);
    t.b1 = mk(w / 4, h / 4); t.b1b = mk(w / 4, h / 4); t.b2 = mk(w / 10, h / 10); t.b2b = mk(w / 10, h / 10);
    t.dispose = () => { for (const k of ['main', 'half', 'bokeh', 'b1', 'b1b', 'b2', 'b2b']) { if (t[k].depthTexture) t[k].depthTexture.dispose(); t[k].dispose(); } };
    return t;
  }
  setSize(cssW, cssH, dpr) {
    this.cssH = cssH;
    const w = Math.max(2, Math.round(cssW * dpr)), h = Math.max(2, Math.round(cssH * dpr));
    if (w === this.w && h === this.h) return;
    this.w = w; this.h = h; this.renderer.setPixelRatio(1); this.renderer.setSize(w, h, false);
    if (this.t) this.t.dispose(); this.t = this._targets(w, h);
  }
  setQuality(q) {
    const ms = this.quality.msaa, sh = this.quality.shadow; Object.assign(this.quality, q);
    if (this.quality.msaa !== ms && this.t) { this.t.dispose(); this.t = this._targets(this.w, this.h); }
    if (this.quality.shadow !== sh) { this.shadowRT.depthTexture.dispose(); this.shadowRT.dispose(); this.shadowRT = this._shadowTarget(this.quality.shadow); return true; }
  }
  // 陽光陰影圖：只在場景或日照改變時重畫
  renderShadow(scene, c, half, rt = this.shadowRT, angle = 0.07) {
    const r = this.renderer, cam = this.sunCam, d = U.uSunDir.value, dist = half + 14;
    cam.left = cam.bottom = -half; cam.right = cam.top = half; cam.near = 0.5; cam.far = dist + half + 10;
    cam.position.set(c.x + d.x * dist, c.y + d.y * dist, c.z + d.z * dist); cam.up.set(0, 1, 0); if (Math.abs(d.y) > 0.98) cam.up.set(0, 0, 1);
    cam.lookAt(c.x, c.y, c.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.set(LAYER.shadow);
    const old = scene.overrideMaterial; scene.overrideMaterial = shadowMat;
    r.setClearColor(0xffffff, 1); for (const q of [rt, this.shadowLo]) { r.setRenderTarget(q); r.clear(); r.render(scene, cam); } r.setClearColor(0x000000, 0);
    scene.overrideMaterial = old; r.setRenderTarget(null);
    U.uShadowM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
    U.uShadow.value = rt.depthTexture; U.uShadowL.value = this.shadowLo.depthTexture; U.uShadowD.value = rt.texture; U.uShadowP.value.set(1 / rt.width, half * 2, cam.far - cam.near, angle); U.uShadowOn.value = 1;
  }
  // 由上往下的高度圖：給角落與花叢底部的自然暗部
  renderHeight(scene, cx, cz, size, strength = 1) {
    const r = this.renderer, cam = this.topCam, h = size / 2;
    cam.left = -h; cam.right = h; cam.top = h; cam.bottom = -h; cam.near = 0.1; cam.far = 60; cam.position.set(cx, 40, cz); cam.up.set(0, 0, 1); cam.lookAt(cx, 0, cz);
    // 讓貼圖 u → +x、v → +z
    cam.left = h; cam.right = -h; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.set(LAYER.height);
    const old = scene.overrideMaterial; scene.overrideMaterial = heightMat;
    r.setRenderTarget(this.heightRT); r.clear(); r.render(scene, cam); scene.overrideMaterial = old; r.setRenderTarget(null);
    U.uAoH.value = this.heightRT.texture; U.uAoP.value.set(cx, cz, size, strength);
  }
  _run(mat, rt) { this.quad.material = mat; this.renderer.setRenderTarget(rt); this.renderer.render(this.qs, this.qc); }
  // 畫一張：scene → 景深 → 柔光 → 調色 → 目的地
  render(scene, camera, o = {}) {
    const r = this.renderer, t = o.targets || this.t, q = this.quality, g = this.grade, d = this.dof, out = o.out || null;
    r.info.reset(); r.setRenderTarget(t.main); r.setClearColor(0x000000, 0); r.clear(); r.render(scene, camera); this.lastInfo = { tris: r.info.render.triangles, calls: r.info.render.calls };
    const cam = [camera.near, camera.far, 0, 0], dof = [d.focus, d.aperture, d.max, d.near], useDof = q.dof && d.aperture > 0.001 && !o.alpha, useBloom = q.bloom && g.bloom > 0.001 && !o.alpha;
    if (useDof || useBloom) { const u = this.mDown.uniforms; u.tCol.value = t.main.texture; u.tDepth.value = t.main.depthTexture; u.uCam.value.fromArray(cam); u.uDof.value.fromArray(dof); if (!useDof) u.uDof.value.y = 0; u.uPx.value.set(1 / t.w, 1 / t.h); this._run(this.mDown, t.half); }
    if (useDof) { const u = this.mBokeh.uniforms; u.tCol.value = t.half.texture; u.uR.value.set(d.max * t.h / t.w, d.max); u.uRpx.value = d.max * t.h / 2; this._run(this.mBokeh, t.bokeh); }
    if (useBloom) {
      const u = this.mBright.uniforms, b = this.mBlur.uniforms; u.tCol.value = t.half.texture; u.uThr.value = g.thr; u.uPx.value.set(1 / t.half.width, 1 / t.half.height); this._run(this.mBright, t.b1);
      const bl = (a, c, w, h, k) => { b.tCol.value = a.texture; b.uDir.value.set(k / w, 0); this._run(this.mBlur, c); b.tCol.value = c.texture; b.uDir.value.set(0, k / h); this._run(this.mBlur, a); };
      bl(t.b1, t.b1b, t.b1.width, t.b1.height, 1); b.tCol.value = t.b1.texture; b.uDir.value.set(1 / t.b1.width, 0); this._run(this.mBlur, t.b2); bl(t.b2, t.b2b, t.b2.width, t.b2.height, 1); bl(t.b2, t.b2b, t.b2.width, t.b2.height, 2);
    }
    const u = this.mComp.uniforms; u.tCol.value = t.main.texture; u.tDepth.value = t.main.depthTexture; u.tBlur.value = t.bokeh.texture; u.tB1.value = t.b1.texture; u.tB2.value = t.b2.texture;
    u.uCam.value.fromArray(cam); u.uDof.value.fromArray(dof); u.uUseDof.value = useDof ? 1 : 0; u.uBloom.value = useBloom ? g.bloom : 0; u.uAlpha.value = o.alpha ? 1 : 0;
    u.uExp.value = o.exposure ?? g.exposure; u.uShCol.value.copy(g.shadow); u.uHiCol.value.copy(g.high); u.uVig.value = o.alpha ? 0 : g.vig; u.uSat.value = g.sat; u.uAsp.value = t.w / t.h; u.uPx.value.set(1 / t.w, 1 / t.h); u.uFade.value = o.alpha ? 0 : g.fade; u.uCon.value = g.con; u.uPiv.value = g.piv; u.uFadeCol.value.copy(g.fadeCol);
    this._run(this.mComp, out); r.setRenderTarget(null);
  }
}
