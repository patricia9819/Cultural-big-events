// 聲音的開關規則：看不到花園就要完全安靜，回來從原處接著放
import test from 'node:test';
import assert from 'node:assert/strict';

let now = 0; const jobs = new Map(); let id = 0;
const tickTo = async (ms) => { const end = now + ms; for (;;) { const L = [...jobs].filter(([, j]) => j.at <= end).sort((a, b) => a[1].at - b[1].at)[0]; if (!L) break; const [k, j] = L; now = Math.max(now, j.at); if (j.every) j.at = now + j.every; else jobs.delete(k); j.f(); await Promise.resolve(); await Promise.resolve(); } now = end; };
globalThis.setTimeout = (f, ms = 0) => { jobs.set(++id, { f, at: now + ms }); return id; }; globalThis.setInterval = (f, ms) => { jobs.set(++id, { f, at: now + ms, every: ms }); return id; }; globalThis.clearTimeout = globalThis.clearInterval = (k) => { jobs.delete(k); };
Object.defineProperty(globalThis, 'performance', { value: { now: () => now }, configurable: true });

class Param { constructor() { this.value = 0; } cancelScheduledValues() {} setTargetAtTime(v) { this.value = v; } setValueAtTime() {} linearRampToValueAtTime() {} exponentialRampToValueAtTime() {} }
const made = { osc: 0, notes: [] };
class Ctx {
  constructor() { this.state = 'suspended'; this.sampleRate = 8000; this.currentTime = 0; this.destination = {}; }
  _n() { return { gain: new Param(), frequency: new Param(), Q: new Param(), threshold: new Param(), ratio: new Param(), pan: new Param(), playbackRate: new Param(), connect() {}, start() { made.osc++; if (this.buffer && this.buffer.duration) made.notes.push(this); }, stop() { this.cut = true; } }; }
  createGain() { return this._n(); } createDynamicsCompressor() { return this._n(); } createConvolver() { return this._n(); } createBufferSource() { return this._n(); } createBiquadFilter() { return this._n(); } createOscillator() { return this._n(); } createStereoPanner() { return this._n(); }
  createBuffer(c, n) { const d = [0, 1].map(() => new Float32Array(n)); return { getChannelData: (i) => d[i] }; } decodeAudioData(b, ok) { ok({ duration: 2, sampleRate: 8000, getChannelData: () => new Float32Array(16).fill(0.1) }); }
  async resume() { this.state = 'running'; } async suspend() { this.state = 'suspended'; }
}
class Au {
  constructor() { this.paused = true; this.volume = 1; this.currentTime = 0; this.h = {}; this.attr = {}; this.log = []; Au.last = this; }
  set src(v) { this.attr.src = v; this.currentTime = 0; } get src() { return this.attr.src || ''; } getAttribute(k) { return this.attr[k] || null; } removeAttribute(k) { delete this.attr[k]; } load() { this.paused = true; }
  addEventListener(k, f) { this.h[k] = f; } play() { this.paused = false; this.log.push(this.attr.src); this.h.playing?.(); return Promise.resolve(); } pause() { this.paused = true; } end() { this.paused = true; this.h.ended(); }
}
globalThis.window = globalThis; globalThis.AudioContext = Ctx; globalThis.Audio = Au; globalThis.location = { protocol: 'https:', href: 'https://x/' }; Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true }); globalThis.gardenNotes = Object.fromEntries(['h62', 'h69', 'h76', 'h83', 'h93', 'g84', 'g96'].map((k) => [k, btoa(k)]));
const { Sound } = await import('../src/ui/sound.js'), { SONGS, LICENSE } = await import('../src/ui/songs.js'), { TUNES, notes, fit } = await import('../src/ui/harp.js'); const { existsSync, readFileSync } = await import('node:fs');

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
test('從曲目裡點一首會換過去；播到一半也行', async () => { const s = new Sound(); s.toggle(); await tickTo(2000); const a = Au.last, n = SONGS.length - 1; s.skip(n); await tickTo(1500); assert.equal(s.n, n); assert.equal(a.src, SONGS[n].src); assert.equal(s.playing, true); s.skip(); await tickTo(1500); assert.equal(s.n, 0, '最後一首的下一首是第一首'); s.toggle(); await tickTo(1000); s.pick(n); assert.equal(s.playing, false, '聲音關著時只先換好'); s.toggle(); await tickTo(1500); assert.equal(a.src, SONGS[n].src); assert.equal(s.playing, true); });

// ---- 提示音要和配樂合得來 ----
const sym = 'ABCDEFGHIJKLabcdefghijkl', tones = (c) => { const n = sym.indexOf(c), r = n % 12; return [r, (r + (n < 12 ? 4 : 3)) % 12, (r + 7) % 12]; };
test('不管當下是哪個和弦，提示音的每個音都在和弦裡，而且離原本的高度不遠', () => { for (const c of sym) for (const k of Object.keys(TUNES)) notes(k, { harm: c.repeat(20) }, 1).forEach((n, i) => { assert.ok(tones(c).includes(n.m % 12), `${c} ${k} ${n.m}`); assert.ok(Math.abs(n.m - TUNES[k][i][2]) <= 5, `${c} ${k} ${TUNES[k][i][2]}→${n.m}`); assert.equal(n.off, 0); }); });
test('花開的琴音一路往上走，不會重複同一個音', () => { for (const c of sym) { const L = notes('bloom', { harm: c.repeat(20) }, 0).filter((n) => n.k === 'h').map((n) => n.m); for (let i = 1; i < L.length; i++) assert.ok(L[i] > L[i - 1], `${c} ${L}`); } });
test('琴音還在響、和弦卻換成會打架的，就把那根弦按住', () => { const [e, g] = notes('plant', { harm: 'AAAAAAFFFFFFFFFF' }, 2); assert.equal(e.m % 12, 4); assert.ok(Math.abs(e.off - 1) < 1e-9, 'E 碰到 F 大三和弦的 F，一秒後換和弦時就要停'); assert.equal(g.m % 12, 7); assert.equal(g.off, 0, 'G 不打架，繼續響'); });
test('沒有配樂的時候用 D 大調；有配樂就用那首的和弦與音準', async () => {
  const s = new Sound({ music: 0 }); s.toggle(); await tickTo(500); made.notes.length = 0; s.sfx('grow'); assert.deepEqual(notes('grow', null).map((n) => n.m % 12), [2, 9]); assert.equal(made.notes.length, 2);
  s.setVol('music', 0.6); await tickTo(1500); made.notes.length = 0; Au.last.currentTime = 40; s.sfx('grow'); const want = notes('grow', s.song, 40), base = [62, 69, 76, 83, 93]; made.notes.forEach((x, i) => { const b = base.reduce((p, m) => (Math.abs(m - want[i].m) < Math.abs(p - want[i].m) ? m : p)); assert.ok(Math.abs(x.playbackRate.value - 2 ** ((want[i].m - b + s.song.cents / 100) / 12)) < 1e-9); });
});
test('每首曲子的檔案、演奏者、來源、授權和和弦資料都齊全，總長超過 5 分鐘', () => { let sum = 0; const doc = readFileSync(new URL('../README.md', import.meta.url), 'utf8'); for (const s of SONGS) { assert.ok(doc.includes(s.page) && doc.includes(s.by.join('、')), 'README 要列出 ' + s.name); assert.ok(existsSync(new URL('../' + s.src, import.meta.url)), s.src); assert.ok(s.name && s.of && s.by.length && /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/.test(s.page), s.name); assert.ok(LICENSE[s.lic], s.lic); assert.ok(s.sec > 60 && Math.abs(s.harm.length / 2 - s.sec) < 2, `${s.name} ${s.harm.length}`); assert.match(s.harm, /^[A-La-l.]+$/); assert.ok(Math.abs(s.cents) <= 50); sum += s.sec; } assert.ok(sum >= 300); });
test('找最近的和弦音', () => { assert.equal(fit(66, 'C'), 66); assert.equal(fit(67, 'C'), 66); assert.equal(fit(67, 'C', 66), 69); assert.equal(fit(62, 'A'), 64); });
