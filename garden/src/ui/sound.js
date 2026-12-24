// 聲音：音樂盒旋律、環境音與小音效，全部用 Web Audio 即時合成（沒有任何音檔）
const N = (m) => 440 * Math.pow(2, (m - 69) / 12);
const rand = (a, b) => a + Math.random() * (b - a), pick = (L) => L[Math.floor(Math.random() * L.length)];
// 八小節一段：每小節一個和弦（根音、和弦音）。G 大調，三拍子
const PROG = [
  [[43, [59, 62, 66, 71]], [40, [59, 64, 67, 71]], [48, [60, 64, 67, 71]], [50, [62, 66, 69, 74]], [43, [59, 62, 67, 71]], [47, [62, 66, 69, 74]], [48, [60, 64, 67, 72]], [50, [62, 67, 69, 74]]],
  [[48, [60, 64, 67, 71]], [50, [62, 66, 69, 72]], [47, [59, 62, 66, 69]], [40, [59, 64, 67, 71]], [45, [60, 64, 67, 72]], [50, [62, 66, 69, 74]], [43, [59, 62, 66, 71]], [43, [59, 62, 67, 71]]],
];
const SCALE = [67, 69, 71, 74, 76, 79, 81, 83, 86]; // 旋律只走五聲音階，怎麼走都好聽
const RHY = [[2, 1], [1, 1, 1], [3], [1.5, 0.5, 1], [1, 2], [1, 0.5, 0.5, 1]];

export class Sound {
  constructor(vol = {}) { this.on = false; this.ctx = null; this.vol = { music: 0.6, amb: 0.6, ...vol }; this.st = {}; this.bar = 0; }
  // 只能由點擊觸發（瀏覽器規定）
  toggle(force) {
    const on = force === undefined ? !this.on : force; if (on === this.on) return on; this.on = on; if (on) { try { if (!this.ctx) this._init(); this.ctx.resume(); } catch { this.on = false; return false; } this.master.gain.cancelScheduledValues(0); this.master.gain.setTargetAtTime(0.9, this.ctx.currentTime, 0.5); this.next = Math.max(this.next || 0, this.ctx.currentTime + 0.6); this.timer = setInterval(() => this._tick(), 400); this._tick(); this.env(this.st); }
    else { clearInterval(this.timer); if (this.ctx) { this.master.gain.cancelScheduledValues(0); this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12); const c = this.ctx; setTimeout(() => { if (!this.on) c.suspend(); }, 900); } } return on;
  }
  setVol(k, v) { this.vol[k] = v; if (!this.ctx) return; (k === 'music' ? this.music : this.amb).gain.setTargetAtTime(v, this.ctx.currentTime, 0.2); }
  _init() {
    const A = (this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' })), g = (v, to) => { const n = A.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    const comp = A.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(A.destination); this.master = g(0, comp);
    // 殘響：用衰減的雜訊當空間
    const L = Math.floor(A.sampleRate * 2.6), ir = A.createBuffer(2, L, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L, k = 0.5 - 0.42 * t; lp += (Math.random() * 2 - 1 - lp) * k; d[i] = lp * Math.pow(1 - t, 2.6); } } const rv = A.createConvolver(); rv.buffer = ir; const rg = g(0.55, this.master); rv.connect(rg);
    this.music = g(this.vol.music, this.master); this.mSend = g(0.6, rv); this.music.connect(this.mSend); this.amb = g(this.vol.amb, this.master); this.fx = g(0.7, this.master); this.fx.connect(g(0.35, rv));
    // 粉紅噪音
    const M = A.sampleRate * 5, nb = (this.noise = A.createBuffer(2, M, A.sampleRate)); for (let c = 0; c < 2; c++) { const d = nb.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < M; i++) { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16; } for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[M - 2000 + i] * (1 - k); } }
    const bed = (...F) => { const s = A.createBufferSource(); s.buffer = nb; s.loop = true; s.loopEnd = (M - 2000) / A.sampleRate; let n = s; for (const [type, f, q] of F) { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 0.7; n.connect(b); n = b; } const o = g(0, this.amb); n.connect(o); s.start(0, rand(0, 4)); return o; };
    this.wind = bed(['bandpass', 380, 0.5]); this.rain = bed(['highpass', 700], ['lowpass', 6800]); this.rainIn = bed(['bandpass', 520, 0.5]); this.brook = bed(['bandpass', 1250, 0.9], ['highpass', 500]); this.hiss = bed(['highpass', 3800], ['lowpass', 9000]);
  }
  // 依天候、時段、鏡頭位置調整環境音
  env(s) {
    this.st = { ...this.st, ...s }; if (!this.ctx || !this.on) return; const q = this.st, t = this.ctx.currentTime, set = (n, v, k = 1.2) => n.gain.setTargetAtTime(v, t, k), inn = q.lv === 'house'; const gust = 0.75 + 0.5 * Math.random();
    set(this.wind, ({ wind: 0.55, snow: 0.2, fog: 0.12, rain: 0.18 }[q.weather] || 0.11) * gust * (inn ? 0.3 : 1), 2.2); set(this.rain, q.weather === 'rain' ? (inn ? 0.05 : 0.32) : 0); set(this.rainIn, q.weather === 'rain' && inn ? 0.5 : 0); set(this.brook, inn ? 0 : 0.05 + 0.24 * Math.max(0, Math.sin(q.yaw || 0)) ** 2 * (q.lv === 'beds' ? 0.8 : 1)); set(this.hiss, inn ? { dry: 0, moist: 0.025, fog: 0.075 }[q.mist] || 0 : 0);
  }
  _tick() {
    const A = this.ctx, now = A.currentTime, q = this.st, inn = q.lv === 'house'; if (this.vol.music > 0) while (this.next < now + 2.6) { this._bar(this.next); this.next += this.beat * 3; } else this.next = now + 0.5;
    const wet = q.weather === 'rain' || q.weather === 'snow', night = q.phase === 'night'; if (this.vol.amb <= 0) return; if (!wet && !night && Math.random() < (q.phase === 'dawn' ? 0.13 : 0.06)) this._bird(now + rand(0, 0.4), inn ? 0.3 : 1); if (night && !wet && Math.random() < 0.3) this._cricket(now + rand(0, 0.3), inn ? 0.3 : 1); if (!inn && Math.random() < 0.55 * Math.max(0.12, Math.sin(q.yaw || 0))) this._plip(now + rand(0, 0.4)); if (q.weather === 'rain' && inn) for (let i = 0; i < 3; i++) this._plip(now + rand(0, 0.4), 0.5); if (Math.random() < 0.08) this.env({});
  }
  // ---- 音樂盒 ----
  _bar(t) {
    const b = this.bar++ % 40, night = this.st.phase === 'night' || this.st.phase === 'dusk'; this.beat = night ? 0.78 : 0.68; const P = PROG[(b >> 3) % 5 === 2 || (b >> 3) % 5 === 4 ? 1 : 0], [root, ch] = P[b % 8], B = this.beat, rest = b >= 36, soft = night ? 0.8 : 1; if (b % 8 === 0) this.motif = [0, 1].map(() => this._motif());
    this._bell(N(root), t, 0.17, 3.4); this._bell(N(ch[0]), t + B * rand(0.99, 1.01), 0.085, 2.4); this._bell(N(ch[1]), t + B * rand(1.99, 2.02), 0.08, 2.4); if (b % 2 === 0) this._pad(ch, t, B * 6.4, night ? 0.05 : 0.034); if (rest) return;
    const m = this.motif[[0, 1, 0, 1, 0, 1, 0, 0][b % 8]]; let at = 0; m.forEach(([d, st], k) => { if (b % 8 === 7 && k) return; let i = Math.max(0, Math.min(SCALE.length - 1, this.pos + st)); if (k === 0) { let best = i, e = 99; SCALE.forEach((n, j) => { const c = ch.some((x) => (x - n) % 12 === 0) ? 0 : 3; const s = Math.abs(j - i) + c; if (s < e) { e = s; best = j; } }); i = best; } this.pos = i; const f = N(SCALE[i] + (night ? 0 : b % 16 > 11 ? 12 : 0)); if (Math.random() > (night ? 0.28 : 0.1)) this._bell(f, t + at * B + rand(-0.012, 0.018), rand(0.12, 0.19) * soft, 2.6); at += d; });
  }
  _motif() { if (this.pos === undefined) this.pos = 4; return pick(RHY).map((d) => [d, pick([-2, -1, -1, 0, 1, 1, 2, 3, -3])]); }
  _osc(type, f, t, dur, g, to, a = 0.004) { const A = this.ctx, o = A.createOscillator(), v = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v); v.connect(to); o.start(t); o.stop(t + dur + 0.05); return o; }
  _bell(f, t, g, d = 2.4, to = this.music) { t = Math.max(t, this.ctx.currentTime); this._osc('sine', f, t, d, g, to); this._osc('sine', f * 2.003, t, d * 0.55, g * 0.26, to); this._osc('sine', f * 3.01, t, d * 0.3, g * 0.17, to); this._osc('sine', f * 5.43, t, 0.22, g * 0.09, to, 0.002); }
  _pad(ch, t, d, g) { const A = this.ctx, lp = A.createBiquadFilter(), v = A.createGain(); lp.type = 'lowpass'; lp.frequency.value = 620; v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + d * 0.4); v.gain.linearRampToValueAtTime(0.0001, t + d); lp.connect(v); v.connect(this.music); for (const n of ch.slice(0, 3)) for (const k of [-3, 3]) { const o = A.createOscillator(); o.type = 'triangle'; o.frequency.value = N(n - 12); o.detune.value = k; o.connect(lp); o.start(t); o.stop(t + d + 0.1); } }
  // ---- 花園裡的聲響 ----
  _pan(v) { const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain(); if (p.pan) p.pan.value = v; return p; }
  _bird(t, k) { const p = this._pan(rand(-0.8, 0.8)); p.connect(this.amb); p.connect(this.mSend); const f0 = rand(2300, 3900), n = 2 + Math.floor(Math.random() * 5), up = Math.random() < 0.5, g = rand(0.02, 0.05) * k; for (let i = 0; i < n; i++) { const s = t + i * rand(0.11, 0.17), o = this._osc('sine', f0 * (up ? 0.86 : 1.16), s, 0.1, g * (1 - i * 0.1), p, 0.012); o.frequency.exponentialRampToValueAtTime(f0 * (up ? rand(1.12, 1.3) : 0.84), s + 0.075); } }
  _cricket(t, k) { const p = this._pan(rand(-0.7, 0.7)); p.connect(this.amb); const f = rand(4100, 4600); for (let i = 0; i < 4; i++) this._osc('sine', f, t + i * 0.045, 0.036, 0.011 * k, p, 0.008); }
  _plip(t, k = 1) { const p = this._pan(rand(-0.5, 0.6)); p.connect(this.amb); const f = rand(620, 1500), o = this._osc('sine', f, t, 0.09, 0.028 * k, p, 0.004); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.07); }
  _shh(t, d, g, f0, f1, q = 0.8, type = 'bandpass') { const A = this.ctx, s = A.createBufferSource(), b = A.createBiquadFilter(), v = A.createGain(); s.buffer = this.noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + d * 0.25); v.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(v); v.connect(this.fx); s.start(t, rand(0, 4), d + 0.1); }
  sfx(name) {
    if (!this.on || !this.ctx || name === 'none') return; const t = this.ctx.currentTime + 0.01, F = this.fx, up = (L, dt, g = 0.16, d = 1.8) => L.forEach((m, i) => this._bell(N(m), t + i * dt, g, d, F));
    switch (name) {
      case 'tap': this._shh(t, 0.05, 0.45, 2600, 1500, 1.2); this._osc('sine', 880, t, 0.06, 0.06, F); break;
      case 'paper': this._shh(t, 0.24, 0.5, 1500, 4200, 0.7); break;
      case 'water': for (let i = 0; i < 16; i++) { const s = t + 0.55 + i * 0.075 + rand(0, 0.05), f = rand(500, 1300), o = this._osc('sine', f, s, 0.09, 0.12, F); o.frequency.exponentialRampToValueAtTime(f * 1.8, s + 0.06); } this._shh(t + 0.5, 1.35, 0.42, 2200, 1500, 0.6); break;
      case 'no': this._osc('triangle', 210, t, 0.12, 0.14, F); this._osc('triangle', 176, t + 0.13, 0.16, 0.12, F); break;
      case 'coin': up([83, 88], 0.07, 0.11, 1.1); break;
      case 'plant': this._shh(t, 0.2, 0.5, 420, 200, 0.7, 'lowpass'); this._shh(t + 0.12, 0.16, 0.3, 700, 300, 0.7); up([67, 74], 0.12, 0.09, 1.2); break;
      case 'grow': up([74, 79], 0.1, 0.08, 1.3); break;
      case 'bloom': up([67, 71, 74, 79, 83], 0.09, 0.12, 2.2); break;
      case 'found': up([67, 71, 74, 78, 79, 83, 86], 0.1, 0.14, 2.8); this._pad([67, 71, 74], t, 2.8, 0.09); break;
      case 'pod': up([79, 83, 86, 91], 0.06, 0.09, 1.4); break;
      case 'cut': this._shh(t, 0.05, 1.1, 3600, 5200, 2.5); this._shh(t + 0.09, 0.05, 1.3, 4200, 2600, 2.5); break;
      case 'dig': this._shh(t, 0.2, 0.6, 600, 240, 0.7, 'lowpass'); this._shh(t + 0.2, 0.22, 0.45, 480, 200, 0.7, 'lowpass'); break;
      case 'wipe': for (let i = 0; i < 4; i++) this._shh(t + 0.1 + i * 0.32, 0.26, 0.5, i % 2 ? 2600 : 1900, i % 2 ? 1900 : 2600, 1.4); up([86], 0, 0.05, 1); break;
      case 'door': { const o = this._osc('sawtooth', 96, t + 0.15, 0.7, 0.012, F, 0.2); o.frequency.linearRampToValueAtTime(150, t + 0.75); this._shh(t, 0.9, 0.24, 500, 900, 0.6); up([86, 90, 93], 0.09, 0.05, 2); break; }
      case 'walk': this._shh(t, 1.1, 0.34, 380, 1300, 0.5); break;
      case 'purr': for (let i = 0; i < 26; i++) this._osc('triangle', 52 + (i % 2) * 3, t + i * 0.045, 0.045, 0.2 * Math.sin((i / 26) * Math.PI) + 0.01, F, 0.012); break;
      case 'splash': for (let i = 0; i < 7; i++) this._plip(t + i * 0.05, 4); this._shh(t, 0.45, 0.5, 1800, 900, 0.7); break;
      case 'click': this._osc('square', 1300, t, 0.025, 0.035, F, 0.002); this._osc('sine', 640, t + 0.02, 0.07, 0.1, F); break;
      case 'mist': this._shh(t, 0.8, 0.42, 3200, 6200, 0.5); break;
    }
  }
}
