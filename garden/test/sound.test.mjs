// 聲音的開關規則：看不到花園就要完全安靜，回來從原處接著放
import test from 'node:test';
import assert from 'node:assert/strict';

let now = 0; const jobs = new Map(); let id = 0;
const tickTo = async (ms) => { const end = now + ms; for (;;) { const L = [...jobs].filter(([, j]) => j.at <= end).sort((a, b) => a[1].at - b[1].at)[0]; if (!L) break; const [k, j] = L; now = Math.max(now, j.at); if (j.every) j.at = now + j.every; else jobs.delete(k); j.f(); await Promise.resolve(); await Promise.resolve(); } now = end; };
globalThis.setTimeout = (f, ms = 0) => { jobs.set(++id, { f, at: now + ms }); return id; }; globalThis.setInterval = (f, ms) => { jobs.set(++id, { f, at: now + ms, every: ms }); return id; }; globalThis.clearTimeout = globalThis.clearInterval = (k) => { jobs.delete(k); };
Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true });

class Param { constructor() { this.value = 0; } cancelScheduledValues() {} setTargetAtTime(v) { this.value = v; } setValueAtTime() {} linearRampToValueAtTime() {} exponentialRampToValueAtTime() {} }
const made = { osc: 0 };
class Ctx {
  constructor() { this.state = 'suspended'; this.sampleRate = 8000; this.currentTime = 0; this.destination = {}; }
  _n() { return { gain: new Param(), frequency: new Param(), Q: new Param(), threshold: new Param(), ratio: new Param(), pan: new Param(), playbackRate: new Param(), connect() {}, start() { made.osc++; }, stop() {} }; }
  createGain() { return this._n(); } createDynamicsCompressor() { return this._n(); } createConvolver() { return this._n(); } createBufferSource() { return this._n(); } createBiquadFilter() { return this._n(); } createOscillator() { return this._n(); } createStereoPanner() { return this._n(); }
  createBuffer(c, n) { const d = [0, 1].map(() => new Float32Array(n)); return { getChannelData: (i) => d[i] }; } decodeAudioData(b, ok) { ok({ duration: 1 }); }
  async resume() { this.state = 'running'; } async suspend() { this.state = 'suspended'; }
}
class Au {
  constructor() { this.paused = true; this.volume = 1; this.currentTime = 0; this.h = {}; this.attr = {}; this.log = []; Au.last = this; }
  set src(v) { this.attr.src = v; this.currentTime = 0; } get src() { return this.attr.src || ''; } getAttribute(k) { return this.attr[k] || null; } removeAttribute(k) { delete this.attr[k]; } load() { this.paused = true; }
  addEventListener(k, f) { this.h[k] = f; } play() { this.paused = false; this.log.push(this.attr.src); this.h.playing?.(); return Promise.resolve(); } pause() { this.paused = true; } end() { this.paused = true; this.h.ended(); }
}
globalThis.window = globalThis; globalThis.AudioContext = Ctx; globalThis.Audio = Au; globalThis.location = { protocol: 'https:', href: 'https://x/' }; Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true }); globalThis.gardenSounds = { coin: btoa('x') };
const { Sound } = await import('../src/ui/sound.js'), { SONGS } = await import('../src/ui/songs.js');

test('打開聲音會播配樂；看不到花園時馬上停，回來從原處接著放', async () => {
  const s = new Sound(); s.toggle(); await tickTo(2000); const a = Au.last; assert.equal(s.playing, true); assert.equal(s.ctx.state, 'running'); assert.ok(Math.abs(a.volume - 0.6) < 0.01); a.currentTime = 73;
  s.hush(true); assert.equal(a.paused, true, '同一瞬間就要停，不能等淡出'); assert.equal(s.playing, false); await tickTo(1); assert.equal(s.ctx.state, 'suspended'); const n = made.osc; s.sfx('bloom'); s.sfx('water'); s.env({ weather: 'rain' }); await tickTo(60000); assert.equal(made.osc, n, '背景裡不能有鳥鳴或提示音'); assert.equal(a.paused, true);
  s.hush(false); await tickTo(1500); assert.equal(s.playing, true); assert.equal(s.ctx.state, 'running'); assert.equal(a.currentTime, 73); assert.ok(Math.abs(a.volume - 0.6) < 0.01); s.toggle(); await tickTo(1000); assert.equal(a.paused, true); assert.equal(s.ctx.state, 'suspended');
});
test('關著聲音時切走再回來，不會自己響起來', async () => { const s = new Sound(); s.hush(true); s.hush(false); await tickTo(500); assert.equal(s.on, false); assert.equal(s.ctx, null); s.toggle(); await tickTo(1000); s.toggle(); s.hush(true); s.hush(false); await tickTo(3000); assert.equal(s.playing, false); assert.equal(s.ctx.state, 'suspended'); });
test('剛按下關閉就切走，不會在背景留著半截音樂', async () => { const s = new Sound(); s.toggle(); await tickTo(2000); s.toggle(); await tickTo(80); s.hush(true); assert.equal(Au.last.paused, true); });
test('一首播完，隔幾秒換下一首；中間切走，回來才換', async () => {
  const s = new Sound(); const got = []; s.onsong = (n) => got.push(n); s.toggle(); await tickTo(1000); const a = Au.last, first = a.src; a.end(); assert.equal(s.playing, false); await tickTo(7000); assert.equal(s.playing, true); assert.equal(a.src, SONGS[1 % SONGS.length].src); if (SONGS.length > 1) assert.notEqual(a.src, first);
  a.end(); await tickTo(1000); s.hush(true); const n = a.log.length; await tickTo(30000); assert.equal(a.log.length, n, '看不到的時候不能開始下一首'); s.hush(false); await tickTo(3000); assert.equal(s.playing, true); assert.equal(a.src, SONGS[2 % SONGS.length].src); assert.deepEqual(got, [0, 1, 2].map((i) => i % SONGS.length));
});
test('配樂音量關掉就不算在播，也能再打開', async () => { const s = new Sound({ music: 0 }); s.toggle(); await tickTo(1000); assert.equal(s.playing, false); s.setVol('music', 0.35); await tickTo(1000); assert.equal(s.playing, true); s.setVol('music', 0); assert.equal(s.playing, false); s.poke(); assert.equal(s.playing, false); });
test('讀不到檔案時改用另一種讀法，再不行就換下一首，不會無限重試', async () => {
  let tries = 0; globalThis.fetch = async () => { tries++; return { ok: false, status: 404 }; }; const s = new Sound(); s.toggle(); await tickTo(100); Au.last.h.error(); await tickTo(20000); assert.ok(tries >= 1 && tries <= SONGS.length + 1, `試了 ${tries} 次`); assert.equal(s.on, true);
});
