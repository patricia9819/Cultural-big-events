// 聲音：配樂是真人演奏的錄音（曲目在 songs.js），提示音是豎琴和鐵琴的取樣，音高跟著配樂的和弦走（harp.js）；風雨、鳥鳴等環境音由 Web Audio 即時合成
import { SONGS } from './songs.js';
import { notes } from './harp.js';
const rand = (a, b) => a + Math.random() * (b - a);
const REST = 6; // 兩首曲子之間，留幾秒只聽鳥鳴
const NOTES = 'music/notes.js';

export class Sound {
  // on：使用者打開了聲音；away：現在看不到花園（切走、收起、滑掉），所以先安靜
  constructor(vol = {}, n = 0) { this.on = false; this.away = false; this.ctx = null; this.vol = { music: 0.6, amb: 0.6, ...vol }; this.st = {}; this.smp = []; this.lvl = 0; this.n = ((Math.floor(n) || 0) % SONGS.length + SONGS.length) % SONGS.length; this.onremote = this.onsong = null; }
  get song() { return SONGS[this.n]; }
  get playing() { return this.on && !this.away && this.vol.music > 0 && !!this.au && !this.au.paused; }
  // 只能由點擊觸發（瀏覽器規定）
  toggle(force) { const on = force === undefined ? !this.on : force; if (on === this.on) return on; if (on) try { if (!this.ctx) this._init(); } catch { return false; } this.on = on; if (on) this._wake(1.6); else this._sleep(0.5); return on; }
  // 看不到花園的時候，音樂、鳥鳴和提示音全部停下；回來再從停下的地方接著放
  hush(away) { if (away === this.away) return; this.away = away; if (!this.ctx) return; if (away) this._sleep(0); else if (this.on) this._wake(1.2); }
  // 有些手機在切回來之後，要再碰一下畫面才准出聲：每次點擊都順便確認
  poke() { if (!this.on || this.away) return; if (this.ctx.state !== 'running') this._wake(0.8); else if (!this.playing && !this.due) this._play(0.8); }
  setVol(k, v) { this.vol[k] = v; if (k === 'music') { if (!this.on) return; if (v > 0 && (!this.au || this.au.paused)) this._play(0.6); else { this._level(); if (v <= 0 && this.au) { this.lvl = 0; this.au.pause(); } } return; } if (this.ctx) this.amb.gain.setTargetAtTime(v, this.ctx.currentTime, 0.2); }
  _master(v, k) { const t = this.ctx.currentTime, g = this.master.gain; g.cancelScheduledValues(0); g.setTargetAtTime(v, t, k); }
  _wake(sec) { clearTimeout(this.offT); const r = this.ctx.resume(); if (r) r.catch(() => {}); this._master(0.9, 0.5); clearInterval(this.timer); this.timer = setInterval(() => this._tick(), 400); this._tick(); this.env({}); this._play(sec); }
  // sec 是 0 就立刻停：切到背景之後計時器會變慢，來不及慢慢淡出
  _sleep(sec) { clearInterval(this.timer); clearTimeout(this.restT); clearTimeout(this.offT); const c = this.ctx, off = () => { if (this.on && !this.away) return; const r = c.suspend(); if (r) r.catch(() => {}); }; this._master(0, 0.12); if (sec) { this._fade(0, sec); this.offT = setTimeout(off, 900); return; } clearInterval(this.fT); this.lvl = 0; this._level(); if (this.au) this.au.pause(); off(); }

  // ---- 配樂 ----
  _song() {
    const a = this.au = new Audio(); a.preload = 'auto'; a.volume = 0.5; this.fixed = Math.abs(a.volume - 0.5) > 0.01; a.volume = 0; this.bad = 0;
    a.addEventListener('ended', () => { this.due = true; clearTimeout(this.restT); if (this.on && !this.away) this.restT = setTimeout(() => this._turn(), REST * 1000); }); a.addEventListener('playing', () => { this.bad = 0; });
    // 有些檢視環境不讓 <audio> 直接讀檔，改成先抓下來再放；真的放不了就換下一首
    a.addEventListener('error', () => { if (!a.getAttribute('src')) return; if (this.fetched) this._miss(); else { this.byFetch = true; this._load(); } });
    // iPhone 不讓網頁改音量，改由 Web Audio 控制
    if (this.fixed && location.protocol !== 'file:') try { this.mg = this.ctx.createGain(); this.mg.gain.value = 0; this.ctx.createMediaElementSource(a).connect(this.mg); this.mg.connect(this.ctx.destination); a.volume = 1; } catch { this.mg = null; }
    const ms = navigator.mediaSession; if (ms) try { ms.setActionHandler('play', () => { if (!this.away && !this.on && this.onremote) this.onremote(); }); ms.setActionHandler('pause', () => { if (this.on && this.onremote) this.onremote(); }); ms.setActionHandler('nexttrack', () => this.skip()); } catch { /* 不支援就算了 */ }
    this._load();
  }
  async _load() {
    const n = this.n, s = SONGS[n], a = this.au; this.due = false; this.fetched = !!this.byFetch; this._meta(s); if (this.onsong) this.onsong(n); if (!this.byFetch) { a.src = s.src; return; }
    a.removeAttribute('src'); a.load();
    try { const r = await fetch(s.src); if (!r.ok) throw new Error(r.status); const b = await r.blob(); if (this.n !== n) return; if (this.blob) URL.revokeObjectURL(this.blob); a.src = this.blob = URL.createObjectURL(b); this._play(1); } catch { if (this.n === n) this._miss(); }
  }
  _miss() { if (++this.bad < SONGS.length) this._turn(); } // 全部都放不了就算了，還有環境音
  _meta(s) { const ms = navigator.mediaSession; if (!ms || !window.MediaMetadata) return; try { ms.metadata = new MediaMetadata({ title: `${s.of}：${s.name}`, artist: s.by.join('、'), album: '紙雕小花園', artwork: /^http/.test(location.protocol) ? [{ src: new URL('img/icon-512.png', location.href).href, sizes: '512x512', type: 'image/png' }] : [] }); } catch { /* 不支援就算了 */ } }
  // 換一首；沒有指定就是下一首
  _turn(n = this.n + 1) { clearTimeout(this.restT); this.n = n % SONGS.length; this.lvl = 0; this._level(); this._load(); this._play(0.25); }
  skip(n) { if (!this.on || this.away || !this.au) return; if (this.au.paused) this._turn(n); else this._fade(0, 0.45, () => this._turn(n)); }
  // 指定放哪一首；聲音關著的時候先換好，等打開再放
  pick(n) { if (this.on && !this.away && this.au) return this.skip(n); this.n = n; this.due = false; if (this.au) this._load(); }
  _play(sec) { if (!this.on || this.away || this.vol.music <= 0) return; if (!this.au) this._song(); clearTimeout(this.restT); if (this.due) { this.restT = setTimeout(() => this._turn(), 1500); return; } if (!this.au.getAttribute('src')) return; const p = this.au.play(); if (p) p.catch(() => {}); this._fade(1, sec); }
  _level() { const v = Math.max(0, Math.min(1, this.lvl * this.vol.music)); if (this.mg) this.mg.gain.value = v; else if (this.au) this.au.volume = v; }
  _fade(to, sec, then) { clearInterval(this.fT); if (!this.au) return; const from = this.lvl, t0 = performance.now(); this.fT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / (sec * 1000 + 1)); this.lvl = from + (to - from) * k * k * (3 - 2 * k); this._level(); if (k < 1) return; clearInterval(this.fT); if (then) then(); else if (to === 0) this.au.pause(); }, 40); }

  // ---- 樂器提示音 ----
  _samples() {
    const go = () => { for (const [id, v] of Object.entries(window.gardenNotes || {})) { const b = Uint8Array.from(atob(v), (c) => c.charCodeAt(0)); this.ctx.decodeAudioData(b.buffer, (d) => { const x = d.getChannelData(0); let i = 0; while (i < x.length && Math.abs(x[i]) < 0.004) i++; this.smp.push({ k: id[0], m: +id.slice(1), d, at: Math.max(0, i / d.sampleRate - 0.002) }); }, () => {}); } };
    if (window.gardenNotes) return go(); const s = document.createElement('script'); s.src = NOTES; s.onload = go; document.head.append(s);
  }
  // 彈一段提示音：曲子正在播放就用當下的和弦與音準，沒有配樂就用 D 大調
  _ring(name, g = 1, wait = 0) { const s = this.playing ? this.song : null, cents = (s && s.cents) || 0; for (const n of notes(name, s, s ? this.au.currentTime + wait : 0)) this._note(n, g, wait, cents); }
  _note({ k, m, dt, v, off }, g, wait, cents) {
    const A = this.ctx, t = A.currentTime + 0.005 + wait + dt, L = this.smp.filter((x) => x.k === k); if (!L.length) return;
    const b = L.reduce((p, x) => (Math.abs(x.m - m) < Math.abs(p.m - m) ? x : p)), s = A.createBufferSource(), a = A.createGain(); s.buffer = b.d; s.playbackRate.value = 2 ** ((m - b.m + cents / 100) / 12); a.gain.value = v * g; s.connect(a); a.connect(this.inst); s.start(t, b.at);
    if (off) { const e = Math.max(t + 0.12, A.currentTime + wait + off); a.gain.setTargetAtTime(0, e, 0.09); s.stop(e + 0.7); }
  }

  _init() {
    const A = (this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback' })), g = (v, to) => { const n = A.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    const comp = A.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.connect(A.destination); this.master = g(0, comp);
    // 殘響：用衰減的雜訊當空間
    const L = Math.floor(A.sampleRate * 2.6), ir = A.createBuffer(2, L, A.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < L; i++) { const t = i / L, k = 0.5 - 0.42 * t; lp += (Math.random() * 2 - 1 - lp) * k; d[i] = lp * Math.pow(1 - t, 2.6); } } const rv = A.createConvolver(); rv.buffer = ir; const rg = g(0.55, this.master); rv.connect(rg);
    this.amb = g(this.vol.amb, this.master); this.far = g(0.36, rv); this.fx = g(0.7, this.master); this.fx.connect(g(0.35, rv)); this.inst = g(0.5, this.master); this.inst.connect(g(0.3, rv)); this._samples();
    // 粉紅噪音
    const M = A.sampleRate * 5, nb = (this.noise = A.createBuffer(2, M, A.sampleRate)); for (let c = 0; c < 2; c++) { const d = nb.getChannelData(c); let b0 = 0, b1 = 0, b2 = 0; for (let i = 0; i < M; i++) { const w = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099046; b1 = 0.963 * b1 + w * 0.2965164; b2 = 0.57 * b2 + w * 1.0526913; d[i] = (b0 + b1 + b2 + w * 0.1848) * 0.16; } for (let i = 0; i < 2000; i++) { const k = i / 2000; d[i] = d[i] * k + d[M - 2000 + i] * (1 - k); } }
    const bed = (...F) => { const s = A.createBufferSource(); s.buffer = nb; s.loop = true; s.loopEnd = (M - 2000) / A.sampleRate; let n = s; for (const [type, f, q] of F) { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q || 0.7; n.connect(b); n = b; } const o = g(0, this.amb); n.connect(o); s.start(0, rand(0, 4)); return o; };
    this.wind = bed(['bandpass', 380, 0.5]); this.rain = bed(['highpass', 700], ['lowpass', 6800]); this.rainIn = bed(['bandpass', 520, 0.5]); this.brook = bed(['bandpass', 1250, 0.9], ['highpass', 500]); this.hiss = bed(['highpass', 3800], ['lowpass', 9000]);
  }
  // 依天候、時段、鏡頭位置調整環境音
  env(s) {
    this.st = { ...this.st, ...s }; if (!this.ctx || !this.on || this.away) return; const q = this.st, t = this.ctx.currentTime, set = (n, v, k = 1.2) => n.gain.setTargetAtTime(v, t, k), inn = q.lv === 'house'; const gust = 0.75 + 0.5 * Math.random();
    set(this.wind, ({ wind: 0.55, snow: 0.2, fog: 0.12, rain: 0.18 }[q.weather] || 0.11) * gust * (inn ? 0.3 : 1), 2.2); set(this.rain, q.weather === 'rain' ? (inn ? 0.05 : 0.32) : 0); set(this.rainIn, q.weather === 'rain' && inn ? 0.5 : 0); set(this.brook, inn ? 0 : 0.05 + 0.24 * Math.max(0, Math.sin(q.yaw || 0)) ** 2 * (q.lv === 'beds' ? 0.8 : 1)); set(this.hiss, inn ? { dry: 0, moist: 0.025, fog: 0.075 }[q.mist] || 0 : 0);
  }
  _tick() {
    const now = this.ctx.currentTime, q = this.st, inn = q.lv === 'house';
    const wet = q.weather === 'rain' || q.weather === 'snow', night = q.phase === 'night'; if (this.vol.amb <= 0) return; if (!wet && !night && Math.random() < (q.phase === 'dawn' ? 0.13 : 0.06)) this._bird(now + rand(0, 0.4), inn ? 0.3 : 1); if (night && !wet && Math.random() < 0.3) this._cricket(now + rand(0, 0.3), inn ? 0.3 : 1); if (!inn && Math.random() < 0.55 * Math.max(0.12, Math.sin(q.yaw || 0))) this._plip(now + rand(0, 0.4)); if (q.weather === 'rain' && inn) for (let i = 0; i < 3; i++) this._plip(now + rand(0, 0.4), 0.5); if (Math.random() < 0.08) this.env({});
  }
  _osc(type, f, t, dur, g, to, a = 0.004) { const A = this.ctx, o = A.createOscillator(), v = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v); v.connect(to); o.start(t); o.stop(t + dur + 0.05); return o; }
  // ---- 花園裡的聲響 ----
  _pan(v) { const p = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain(); if (p.pan) p.pan.value = v; return p; }
  _bird(t, k) { const p = this._pan(rand(-0.8, 0.8)); p.connect(this.amb); p.connect(this.far); const f0 = rand(2300, 3900), n = 2 + Math.floor(Math.random() * 5), up = Math.random() < 0.5, g = rand(0.02, 0.05) * k; for (let i = 0; i < n; i++) { const s = t + i * rand(0.11, 0.17), o = this._osc('sine', f0 * (up ? 0.86 : 1.16), s, 0.1, g * (1 - i * 0.1), p, 0.012); o.frequency.exponentialRampToValueAtTime(f0 * (up ? rand(1.12, 1.3) : 0.84), s + 0.075); } }
  _cricket(t, k) { const p = this._pan(rand(-0.7, 0.7)); p.connect(this.amb); const f = rand(4100, 4600); for (let i = 0; i < 4; i++) this._osc('sine', f, t + i * 0.045, 0.036, 0.011 * k, p, 0.008); }
  _plip(t, k = 1) { const p = this._pan(rand(-0.5, 0.6)); p.connect(this.amb); const f = rand(620, 1500), o = this._osc('sine', f, t, 0.09, 0.028 * k, p, 0.004); o.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.07); }
  _shh(t, d, g, f0, f1, q = 0.8, type = 'bandpass') { const A = this.ctx, s = A.createBufferSource(), b = A.createBiquadFilter(), v = A.createGain(); s.buffer = this.noise; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + d); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + d * 0.25); v.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(v); v.connect(this.fx); s.start(t, rand(0, 4), d + 0.1); }
  sfx(name) {
    if (!this.on || this.away || !this.ctx || name === 'none') return; const t = this.ctx.currentTime + 0.01, F = this.fx;
    switch (name) {
      case 'tap': this._shh(t, 0.05, 0.45, 2600, 1500, 1.2); this._osc('sine', 880, t, 0.06, 0.06, F); break;
      case 'paper': this._shh(t, 0.24, 0.5, 1500, 4200, 0.7); break;
      case 'water': for (let i = 0; i < 16; i++) { const s = t + 0.55 + i * 0.075 + rand(0, 0.05), f = rand(500, 1300), o = this._osc('sine', f, s, 0.09, 0.12, F); o.frequency.exponentialRampToValueAtTime(f * 1.8, s + 0.06); } this._shh(t + 0.5, 1.35, 0.42, 2200, 1500, 0.6); break;
      case 'no': this._shh(t, 0.07, 1.1, 330, 240, 2.2); this._shh(t + 0.13, 0.09, 1, 270, 190, 2.2); break;
      case 'coin': case 'grow': case 'bloom': case 'found': case 'pod': case 'daily': case 'fall': case 'figure': case 'wish': this._ring(name); break;
      case 'plant': this._shh(t, 0.2, 0.5, 420, 200, 0.7, 'lowpass'); this._shh(t + 0.12, 0.16, 0.3, 700, 300, 0.7); this._ring('plant', 1, 0.05); break;
      case 'lift': this._shh(t, 0.16, 0.42, 900, 2300, 0.7); this._osc('sine', 520, t + 0.02, 0.1, 0.05, F).frequency.exponentialRampToValueAtTime(760, t + 0.1); break;
      case 'cut': this._shh(t, 0.05, 1.1, 3600, 5200, 2.5); this._shh(t + 0.09, 0.05, 1.3, 4200, 2600, 2.5); break;
      case 'dig': this._shh(t, 0.2, 0.6, 600, 240, 0.7, 'lowpass'); this._shh(t + 0.2, 0.22, 0.45, 480, 200, 0.7, 'lowpass'); break;
      case 'wipe': for (let i = 0; i < 4; i++) this._shh(t + 0.1 + i * 0.32, 0.26, 0.5, i % 2 ? 2600 : 1900, i % 2 ? 1900 : 2600, 1.4); this._ring('shine', 1, 1.25); break;
      case 'door': { const o = this._osc('sawtooth', 96, t + 0.15, 0.7, 0.012, F, 0.2); o.frequency.linearRampToValueAtTime(150, t + 0.75); this._shh(t, 0.9, 0.24, 500, 900, 0.6); this._ring('chime', 1, 0.35); break; }
      case 'walk': this._shh(t, 1.1, 0.34, 380, 1300, 0.5); break;
      case 'purr': for (let i = 0; i < 26; i++) this._osc('triangle', 52 + (i % 2) * 3, t + i * 0.045, 0.045, 0.2 * Math.sin((i / 26) * Math.PI) + 0.01, F, 0.012); break;
      case 'splash': for (let i = 0; i < 7; i++) this._plip(t + i * 0.05, 4); this._shh(t, 0.45, 0.5, 1800, 900, 0.7); break;
      case 'click': this._osc('square', 1300, t, 0.025, 0.035, F, 0.002); this._osc('sine', 640, t + 0.02, 0.07, 0.1, F); break;
      case 'mist': this._shh(t, 0.8, 0.42, 3200, 6200, 0.5); break;
      default: if (name.startsWith('link')) this._ring(name);
    }
  }
}
