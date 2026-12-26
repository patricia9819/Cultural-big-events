import { SPECIES, BY_ID } from '../src/flora/index.js';
import { Game, fresh } from '../src/game/game.js';
import * as R from '../src/game/rules.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import * as L from '../src/game/lawn.js';

const H = R.HOUR, T0 = new Date(2026, 5, 10, 9, 0).getTime();
const empty = (o = {}) => { const g = new Game(null, T0, { rnd: () => 0.99, ...o }); g.s.cells.fill(null); g.s.wet.fill(0.3); g.s.pods = []; g.s.pairs = {}; g.s.found = {}; g.s.seeds = {}; g.s.coins = 100; g.s.sky = { phase: 'day', weather: 'cloudy' }; g.drain(); return g; };
const put = (g, i, id, p = 1, m = 1) => { g.s.cells[i] = { id, g: p, k: 'k' + i, at: g.s.last }; g.s.wet[i] = m; };
// 擺在以前的固定位置（0～15）
const place = (g, i, id) => { g.s.own[id] = 1; return g.placeDecor(id, R.SPOTS[i].x, R.SPOTS[i].z); };
const care = (g, hours, f = () => {}) => { for (let k = 0; k < hours * 2; k++) { g.s.cells.forEach((c, i) => { if (c && g.s.wet[i] < 0.5) g.water(i); }); g.tick(g.s.last + H / 2); f(k / 2); } };

test('100 種花、六輯數量與欄位齊全', () => {
  assert.equal(SPECIES.length, 100); assert.deepEqual([1, 2, 3, 4, 5, 6].map((v) => SPECIES.filter((s) => s.vol === v).length), [15, 18, 13, 14, 20, 20]); assert.equal(new Set(SPECIES.map((s) => s.id)).size, 100); assert.equal(new Set(SPECIES.map((s) => s.zh)).size, 100); assert.deepEqual(SPECIES.map((s) => s.no), SPECIES.map((_, i) => i + 1));
  for (const s of SPECIES) { for (const k of ['zh', 'en', 'la', 'lang', 'desc', 'hours']) assert.ok(s[k], s.id + ' 缺 ' + k); assert.ok(s.hours >= 4, s.id + ' 長太快'); if (s.vol === 1) assert.ok(s.price > 0); if (s.vol === 2 || s.vol === 5) { assert.equal(s.par.length, 2); s.par.forEach((p) => assert.ok(BY_ID[p])); assert.equal(R.crossOf(s.par[1], s.par[0]), s.id); } if (s.vol === 3) { assert.ok(R.omensOf(s.base).includes(s.id)); assert.ok(s.need >= 3); if (s.cond.decor) assert.ok(R.DECOR[s.cond.decor]); } if (s.vol === 4) { assert.ok(R.mutsOf(s.base).includes(s.id)); assert.ok(['sun', 'star', 'amber'].includes(s.clim.light) && [15, 22, 28].includes(s.clim.temp) && ['dry', 'moist', 'fog'].includes(s.clim.mist)); assert.ok(s.hours >= 8 && s.hours <= 12); }
    if (s.vol === 6) { assert.ok(s.riddle && s.how, s.id + ' 缺謎語'); assert.ok(!s.riddle.includes(s.zh), s.id + ' 謎語直接講出名字'); if (s.secret) { assert.ok(s.letter); assert.ok(R.SECRETS.includes(s)); } else { assert.ok(R.omensOf(s.base).includes(s.id)); assert.ok(s.need >= 3); if (s.cond.decor) { assert.ok(R.DECOR[s.cond.decor], s.id); } } } }
});
test('每一種花都有辦法從第一輯一路取得', () => {
  const have = new Set(SPECIES.filter((s) => s.vol === 1).map((s) => s.id)); for (let n = 0; n < 5; n++) for (const s of SPECIES) if (!have.has(s.id) && (s.par ? s.par.every((p) => have.has(p)) : s.secret || have.has(s.base))) have.add(s.id); assert.equal(have.size, 100);
});
test('每一格的鄰居只在同一座花圃裡', () => { assert.equal(R.PAIRS.length, 4 * 10); for (const [a, b] of R.PAIRS) assert.equal(a >> 3, b >> 3); });
test('澆水不會直接長大；要放著一段時間', () => {
  const g = empty(); g.give('daisy', 1); assert.ok(g.plant(0, 'daisy')); for (let k = 0; k < 10; k++) g.water(0); assert.equal(g.s.cells[0].g, 0); assert.equal(g.s.wet[0], 1); g.tick(g.s.last + H); const a = g.s.cells[0].g; assert.ok(a > 0.2 && a < 0.3, String(a)); care(g, 2); assert.ok(g.s.cells[0].g < 1); care(g, 2); assert.equal(g.s.cells[0].g, 1); const e = g.drain().map((x) => x.type); assert.deepEqual(e.filter((x) => x === 'stage').length, 3); assert.ok(e.includes('bloom') && e.includes('found'));
});
test('防澆水：土還濕就不能再澆', () => { const g = empty(); put(g, 0, 'daisy', 0.1, 1); const r = g.water(0); assert.equal(r.ok, false); assert.ok(r.in > 1 && r.in < 6); g.tick(g.s.last + (r.in + 0.1) * H); assert.equal(g.water(0).ok, true); });
test('土乾了只會暫停，不會枯死', () => { const g = empty(); put(g, 0, 'iris', 0, 1); g.tick(g.s.last + 48 * H); const a = g.s.cells[0].g; assert.ok(a > 0.5 && a < 1.0, String(a)); g.tick(g.s.last + 48 * H); assert.equal(g.s.cells[0].g, a); assert.ok(g.status(0).thirsty); });
test('離線與在線的結果一致', () => { const mk = () => { const g = empty(); put(g, 0, 'rose', 0.1, 1); put(g, 34, 'tulip', 0.2, 0.9); return g; }; const a = mk(), b = mk(); a.tick(T0 + 4 * H); for (let k = 1; k <= 4 * 60; k++) b.tick(T0 + k * 60e3); assert.ok(Math.abs(a.s.cells[0].g - b.s.cells[0].g) < 0.01); assert.ok(Math.abs(a.s.wet[34] - b.s.wet[34]) < 0.01); });
test('離開太久最多補算七天；時鐘往回撥也不會壞', () => { const g = empty(); put(g, 0, 'rose', 0, 1); g.tick(T0 + 400 * 24 * H); assert.equal(g.s.last, T0 + 400 * 24 * H); g.tick(T0); assert.equal(g.s.last, T0 + 400 * 24 * H); });
test('第二、五輯：38 組親本相鄰盛開都會結出正確的種子', () => {
  const L = SPECIES.filter((x) => x.par); assert.equal(L.length, 38); assert.equal(new Set(L.map((s) => [...s.par].sort().join())).size, 38, '配方不能重複'); for (const s of L) { const g = empty(); put(g, 1, s.par[0]); put(g, 5, s.par[1]); assert.equal(g.links()[0][3], s.id); care(g, 2.5); assert.equal(g.s.pods.length, 1, s.id); assert.equal(g.s.pods[0].id, s.id); const r = g.pick(g.s.pods[0].key); assert.equal(r.id, s.id); assert.equal(g.s.seeds[s.id], 1); care(g, 1.5); assert.equal(g.s.pods.length, 0, '有冷卻時間'); care(g, 5); assert.equal(g.s.pods.length, 1, '之後還會再結'); }
});
test('配種：還沒盛開、不相鄰、不同花圃都不會結種子', () => { const g = empty(); put(g, 0, 'daisy', 0.4); put(g, 1, 'cornflower'); assert.equal(g.links().length, 1); assert.equal(g.links()[0][2], false); g.s.wet[0] = 0; g.tick(g.s.last + 3 * H); assert.equal(g.s.pods.length, 0); const h = empty(); put(h, 0, 'daisy'); put(h, 2, 'cornflower'); put(h, 7, 'daisy'); put(h, 8, 'cornflower'); care(h, 6); assert.equal(h.s.pods.length, 0); });
test('第三輯：13 種都要在對的條件下照料才會觸發', () => {
  for (const s of SPECIES.filter((x) => x.vol === 3)) {
    const set = (g, right) => { g.s.sky = { phase: s.cond.phase ? s.cond.phase[0] : 'day', weather: s.cond.weather ? s.cond.weather[0] : 'cloudy' }; if (s.cond.decor) place(g, 0, s.cond.decor); if (!right) { if (s.cond.weather) g.s.sky.weather = 'cloudy'; else if (s.cond.phase) g.s.sky.phase = 'day'; else g.storeDecor(s.cond.decor); if (s.id === 'queennight') g.s.sky.weather = 'rain'; } };
    const g = empty(); put(g, 0, s.base, 1, 0.4); set(g, true); if (g.s.sky.weather !== 'rain') { g.tick(g.s.last + 1 * H); assert.equal(g.s.cells[0].id, s.base, '沒照料不會觸發'); } g.s.wet[0] = 0.4; const w = g.water(0); assert.equal(w.om.length, 1, s.id); care(g, s.need + 3); if (s.companion) { assert.equal(g.s.pods[0].id, s.id); assert.equal(g.pick(g.s.pods[0].key).id, s.id); } else { assert.equal(g.s.cells[0].id, s.id, s.id); assert.ok(g.drain().some((e) => e.type === 'omen' && e.id === s.id)); assert.ok(g.s.found[s.id]); }
    const b = empty(); put(b, 0, s.base, 1, 0.4); set(b, false); b.water(0); care(b, 12); assert.equal(b.s.cells[0].id, s.base, s.id + ' 條件不對不該觸發'); assert.equal(b.s.pods.length, 0);
  }
});
test('第四輯：14 種都要三項參數全對，8～12 小時才變異', () => {
  for (const s of SPECIES.filter((x) => x.vol === 4)) {
    const g = empty(); put(g, 36, s.base); g.setClimate(s.clim); care(g, 7.5); assert.equal(g.s.cells[36].id, s.base, '不能太快'); care(g, 5.5); assert.equal(g.s.cells[36].id, s.id, s.id); const b = empty(); put(b, 36, s.base); b.setClimate({ ...s.clim, temp: s.clim.temp === 22 ? 15 : 22 }); care(b, 14); assert.notEqual(b.s.cells[36].id, s.id); const o = empty(); put(o, 0, s.base); o.setClimate(s.clim); care(o, 14); assert.equal(o.s.cells[0].id, s.base, '戶外種不出來');
  }
});
test('微氣候配方不會互相衝突', () => { const k = new Set(); for (const s of SPECIES.filter((x) => x.vol === 4)) { const q = s.base + JSON.stringify(s.clim); assert.ok(!k.has(q)); k.add(q); } });
test('育苗箱長得快，但長到 50% 就要移植', () => { const g = empty(); put(g, 46, 'daisy', 0); put(g, 0, 'daisy', 0); care(g, 1); assert.ok(g.s.cells[46].g > g.s.cells[0].g); care(g, 6); assert.equal(g.s.cells[46].g, 0.5); assert.ok(g.status(46).capped); assert.ok(g.move(46, 3)); care(g, 3); assert.equal(g.s.cells[3].g, 1); assert.equal(g.s.cells[46], null); });
test('下雨會替戶外澆水，花房不受影響', () => { const g = empty(); put(g, 0, 'daisy', 0.2, 0.1); put(g, 32, 'daisy', 0.2, 0.5); g.s.sky.weather = 'rain'; g.tick(g.s.last + H); assert.equal(g.s.wet[0], 1); assert.ok(g.s.wet[32] < 0.5); });
test('採收給種子與露水幣，並退回 50% 重新開花', () => { const g = empty(); put(g, 0, 'peony'); const c = g.s.coins, r = g.cut(0); assert.equal(r.seeds, 1); assert.ok(g.s.coins > c); assert.equal(g.s.cells[0].g, 0.5); assert.equal(g.s.seeds.peony, 1); assert.equal(g.cut(0), null); });
test('露水幣每隔一段時間才凝結一次', () => { const g = empty(); put(g, 0, 'daisy'); g.tick(g.s.last + 0.1 * H); assert.equal(g.dew(0), 0); g.tick(g.s.last + 1.2 * H); assert.equal(g.dew(0), 3); assert.equal(g.dew(0), 0); });
test('澆水壺升級後一次澆更多，但不會澆到還濕的花', () => { const g = empty(); for (let i = 0; i < 8; i++) put(g, i, 'daisy', 0.1, 0.2); g.s.wet[1] = 0.9; g.s.coins = 1000; assert.deepEqual(g.water(0).cells, [0]); g.buyCan(); assert.deepEqual(g.water(2).cells, [2, 3]); g.buyCan(); assert.deepEqual(g.water(4).cells, [4, 5, 6, 7]); assert.equal(g.buyCan(), false); });
test('擦葉只在花房、有冷卻', () => { const g = empty(); put(g, 0, 'daisy', 0.5); put(g, 36, 'daisy', 0.5); assert.equal(g.wipe(0).ok, false); assert.equal(g.wipe(36).ok, true); assert.equal(g.wipe(36).why, 'shiny'); g.tick(g.s.last + 3.1 * H); assert.equal(g.wipe(36).ok, true); });
test('買賣與造景', () => { const g = empty(); assert.equal(g.buySeed('peony'), false); assert.ok(g.buySeed('daisy', 2)); assert.equal(g.s.coins, 84); assert.ok(g.buyDecor('pinwheel')); assert.equal(g.buyDecor('pinwheel'), false); assert.equal(g.s.coins, 4); assert.equal(g.placeDecor('arch', 4, -7), false, '還沒買'); assert.ok(place(g, 2, 'pinwheel')); assert.ok(g.hasDecor(1, 'pinwheel')); assert.ok(place(g, 5, 'pinwheel')); assert.equal(g.s.decor[2], null); assert.ok(g.hasDecor(2, 'pinwheel')); assert.ok(g.storeDecor('pinwheel')); assert.ok(!g.hasDecor(2, 'pinwheel')); assert.equal(g.storeDecor('pinwheel'), false); });
test('存檔還原後一模一樣；壞掉的存檔會重新開始', () => { const g = new Game(null, T0); g.tick(T0 + 5 * H); const a = g.json(), b = new Game(JSON.parse(a), g.s.last); assert.equal(b.json(), a); assert.ok(new Game({ v: 99 }, T0).isNew); const c = JSON.parse(a); c.cells[0] = { id: '不存在', g: 1 }; delete c.pods; const d = new Game(c, T0); assert.equal(d.s.cells[0], null); assert.deepEqual(d.s.pods, []); d.tick(T0 + 9 * H); });
test('新花園一開始就看得到一組配種', () => { const g = new Game(null, T0); assert.ok(g.links().some((l) => l[2] && l[3] === 'scabiosa')); assert.equal(g.s.cells.filter(Boolean).length, 18); });
test('自動天空：各種天氣與時段都會出現', () => { const w = new Set(), p = new Set(); for (let k = 0; k < 2000; k++) { w.add(R.autoWeather(T0 + k * 3 * H)); p.add(R.autoPhase(T0 + k * H)); } assert.equal(w.size, 7); assert.equal(p.size, 4); });
test('只有親手照料才會更新 act；自然生長與每日禮物不會', () => {
  const g = new Game(null, T0); assert.equal(g.s.act, 0); g.daily('2026-06-10'); g.tick(T0 + 9 * H); assert.ok(g.daily('2026-06-11')); assert.equal(g.s.act, 0); const i = g.s.cells.findIndex((c, k) => c && k < 32 && g.status(k).canWater); assert.ok(g.water(i).ok); assert.equal(g.s.act, T0 + 9 * H);
  g.tick(T0 + 10 * H); assert.equal(g.s.act, T0 + 9 * H); g.setSky({ weather: 'rain' }); assert.equal(g.s.act, T0 + 10 * H); const old = JSON.parse(g.json()); delete old.act; assert.equal(new Game(old, T0 + 11 * H).s.act, 0);
});
test('第六輯：16 種在對的條件下照料才會觸發，條件不對就不會', () => {
  const L = SPECIES.filter((x) => x.vol === 6 && x.cond); assert.equal(L.length, 16);
  const set = (g, s, right) => { const c = s.cond; g.s.sky = { phase: c.phase ? c.phase[0] : 'day', weather: c.weather ? c.weather[0] : 'cloudy' }; if (c.decor && right) place(g, 8, c.decor); if (c.music) g.s.stat.song = right ? c.music : c.music - 1; if (c.days) g.s.days = right ? c.days : c.days - 1; if (!right && !c.decor) { if (c.weather) g.s.sky.weather = 'cloudy'; else if (c.phase) g.s.sky.phase = 'day'; } };
  const grow = (g, s, right) => { put(g, 0, s.base, 1, 0.4); if (s.cond.full) for (let k = 1; k < (right ? 8 : 7); k++) put(g, k, s.base, 1, 1); };
  for (const s of L) {
    const g = empty(); grow(g, s, true); set(g, s, true); const w = g.water(0); assert.ok(w.om.some((o) => o.id === s.id), s.id); for (let k = 0; k < 24 && g.s.cells[0].id !== s.id; k++) care(g, 0.5); assert.equal(g.s.cells[0].id, s.id, s.id); assert.ok(g.s.found[s.id]); assert.ok(g.drain().some((e) => e.type === 'omen' && e.id === s.id && e.first));
    const b = empty(); grow(b, s, false); set(b, s, false); b.water(0); care(b, 10); assert.notEqual(b.s.cells[0].id, s.id, s.id + ' 條件不對不該觸發');
  }
  const x = empty({}); x.s.last = new Date(2026, 11, 5, 9).getTime(); put(x, 0, 'hellebore', 1, 0.4); assert.equal(x.water(0).om[0].id, 'poinsettia'); care(x, 5); assert.equal(x.s.cells[0].id, 'poinsettia', '十二月不需要提燈和雪');
});
test('同一種花的多個徵兆各自累積；做過一次就成立的條件不會重複觸發', () => {
  const g = empty(); put(g, 0, 'rose', 1, 0.4); g.s.sky.weather = 'rainbow'; g.water(0); g.tick(g.s.last + 2 * H); const a = g.s.cells[0].o.rainbowrose[1]; assert.ok(a > 2 && a < 3); g.s.sky.weather = 'snow'; g.s.wet[0] = 0.4; assert.equal(g.water(0).om[0].id, 'hellebore'); g.tick(g.s.last + H); assert.equal(g.s.cells[0].o.rainbowrose[1], a, '換了天氣，原本的進度留著'); g.s.sky.weather = 'rainbow'; care(g, 2); assert.equal(g.s.cells[0].id, 'rainbowrose');
  const h = empty(); h.s.stat.song = 999; put(h, 0, 'lilyvalley', 1, 0.4); h.s.found.melodybell = { t: 1, n: 1 }; assert.equal(h.water(0).om.length, 0); care(h, 8); assert.equal(h.s.cells[0].id, 'lilyvalley');
});
test('第六輯：四封信各寄一次，信裡的種子不會弄丟', () => {
  const sec = (g) => g.drain().filter((e) => e.type === 'secret').map((e) => e.id); const g = empty(); for (let k = 0; k < 6; k++) g.pet(); assert.deepEqual(sec(g), []); g.pet(); assert.deepEqual(sec(g), ['pawflower']); g.pet(); assert.deepEqual(sec(g), []); assert.equal(g.s.seeds.pawflower, 1); assert.ok(!g.s.found.pawflower, '開花以後才算遇見');
  assert.ok(g.plant(0, 'pawflower')); g.remove(0); assert.equal(g.s.seeds.pawflower, 1, '還沒開過就挖掉會還回來'); g.plant(0, 'pawflower'); g.s.wet[0] = 1; care(g, BY_ID.pawflower.hours * 1.5); assert.ok(g.s.found.pawflower); delete g.s.seeds.pawflower; g.remove(0); assert.equal(g.s.seeds.pawflower, undefined);
  for (let k = 0; k < 12; k++) { put(g, 36, 'daisy', 0.5); g.wipe(36); } assert.deepEqual(sec(g), ['ghostpipe']); g.tick(g.s.last + 59 * H); assert.deepEqual(sec(g), []); g.tick(g.s.last + 61 * H); assert.deepEqual(sec(g), ['forgetmenot']);
  const f = empty(); SPECIES.filter((s) => s.vol < 5).slice(0, 44).forEach((s) => (f.s.found[s.id] = { t: 1, n: 1 })); const n = SPECIES.find((s) => !f.s.found[s.id] && s.vol === 1) || SPECIES.find((s) => !f.s.found[s.id]); put(f, 0, n.id, 0.99, 1); care(f, 2); assert.deepEqual(sec(f), ['bookrose']);
});
test('32 件造景：分類、價錢、效果都齊全，擺法和舊存檔相容', () => {
  const D = Object.entries(R.DECOR), KEY = ['grow', 'day', 'dark', 'dawn', 'clear', 'rain', 'mist', 'snow', 'wind', 'air', 'baby', 'bud', 'guard', 'dry', 'dew', 'dewt', 'cut', 'luck', 'bee', 'windbee', 'omen', 'mail']; assert.equal(D.length, 32); assert.equal(new Set(D.map(([, d]) => d.name)).size, 32); for (const [id, d] of D) { assert.ok(R.DECOR_CAT[d.cat], id); assert.ok(d.price > 0 && d.desc && d.eff, id); assert.ok(KEY.some((k) => d[k]), id + ' 沒有效果'); for (const k in d) assert.ok([...KEY, 'cat', 'name', 'price', 'desc', 'eff'].includes(k), id + ' 有不認得的鍵 ' + k); }
  assert.deepEqual([0, 1, 2, 3].flatMap(R.bedSpots).sort((a, b) => a - b), [...Array(16).keys()]); for (let b = 0; b < 4; b++) for (const i of R.bedSpots(b)) assert.equal(R.spotBed(i), b);
  const g = empty(); place(g, 13, 'pond'); assert.ok(g.hasDecor(2, 'pond') && !g.hasDecor(1, 'pond')); const old = JSON.parse(g.json()); old.decor = ['arch', null, null, 'pinwheel', null, null, '不存在', null]; delete old.days; delete old.skin; delete old.skins; old.stat = { water: 9 }; old.cells[0] = { id: 'rose', g: 1, k: 'a', oc: 1, om: 2.5 }; old.born = old.last - 5.5 * 24 * H; const n = new Game(old, g.s.last); assert.equal(n.s.decor.length, 16); assert.equal(n.s.decor[3], 'pinwheel'); assert.equal(n.s.decor[6], null); assert.equal(n.s.days, 6); assert.equal(n.s.skin, 'rose'); assert.deepEqual(n.s.stat, { water: 9, cut: 0, cross: 0, dew: 0, wipe: 0, pet: 0, song: 0 }); assert.deepEqual(n.s.cells[0].o, { hellebore: [1, 2.5] }); assert.equal(n.s.cells[0].oc, undefined);
});
test('造景換位置：照顧離它最近的花圃，效果跟著走', () => {
  const g = empty(), at = (R0, deg) => [R0 * Math.sin(deg * Math.PI / 180), -R0 * Math.cos(deg * Math.PI / 180)]; put(g, 0, 'rose', 0.6); put(g, 24, 'rose', 0.6); g.s.sky = { phase: 'day', weather: 'cloudy' }; const base = g.rates(0).grow; place(g, 0, 'carousel'); assert.ok(g.rates(0).grow > base && g.rates(24).grow === base);
  for (const [deg, bed] of [[-80, 0], [-46, 0], [-44, 1], [-10, 1], [10, 2], [44, 2], [46, 3], [84, 3]]) { assert.ok(g.placeDecor('carousel', ...at(8.3, deg), 0.5)); assert.deepEqual([0, 1, 2, 3].map((b) => g.hasDecor(b, 'carousel')), [0, 1, 2, 3].map((b) => b === bed), deg + ' 度'); }
  assert.ok(g.rates(24).grow > base && g.rates(0).grow === base); assert.equal(g.s.decor.filter(Boolean).length, 1); const d = g.decors()[0], n = new Game(JSON.parse(g.json()), g.s.last); assert.deepEqual(n.decors(), [d]); assert.equal(d.turn, 0.5);
  // 同一座花圃擺超過四件，效果都要算進去
  const m = empty(); m.s.cells = Array(48).fill(null); put(m, 0, 'rose', 0.6); ['pond', 'mailbox', 'teatable', 'wishwell', 'skep', 'musicbox'].forEach((id, k) => { m.s.own[id] = 1; assert.ok(m.placeDecor(id, ...at(8.3, -84 + k * 7), 0)); }); assert.equal(m.decorOf(0).length, 6); assert.equal(new Set(m.s.decor.filter(Boolean)).size, 6); assert.deepEqual(new Game(JSON.parse(m.json()), m.s.last).decorOf(0).sort(), m.decorOf(0).sort());
  // 收起來、沒有買過的、擺滿 16 件
  assert.ok(m.storeDecor('pond')); assert.equal(m.storeDecor('pond'), false); assert.equal(m.s.lawn.pond, undefined); assert.ok(m.s.own.pond); assert.equal(m.placeDecor('swan', ...at(8.3, 20)), false); const ids = Object.keys(R.DECOR); ids.forEach((id) => { m.s.own[id] = 1; }); ids.forEach((id) => m.storeDecor(id)); ids.slice(0, 16).forEach((id, i) => assert.ok(m.placeDecor(id, ...at(8.3, -80 + i * 2), 0))); assert.ok(m.lawnFull); assert.equal(m.placeDecor(ids[20], ...at(8.3, 60), 0), false); assert.ok(m.placeDecor(ids[3], ...at(8.3, 60), 0)); assert.ok(m.hasDecor(3, ids[3])); assert.equal(m.decors().length, 16);
});
test('造景換位置：舊存檔留在原位，壞掉的位置會修好', () => {
  const g = empty(), raw = () => JSON.parse(g.json()), load = (f) => { const s = raw(); f(s); return new Game(s, g.s.last); }; place(g, 13, 'pond'); g.placeDecor('pond', 3, -7.7, 1.2);
  // 以前的存檔沒有 lawn，也可能沒有 own
  const a = load((s) => { delete s.lawn; s.own = {}; }); assert.deepEqual(a.decors().map((d) => [d.id, d.x, d.z, d.turn, d.bed]), [['pond', R.SPOTS[a.s.decor.indexOf('pond')].x, R.SPOTS[a.s.decor.indexOf('pond')].z, 0, 2]]); assert.ok(a.placeDecor('pond', -3, -7.7)); assert.ok(a.hasDecor(1, 'pond'));
  // 在還沒更新的分頁把它換到別的名額：以那邊的位置為準
  const i = g.s.decor.indexOf('pond'), b = load((s) => { s.decor[i] = null; s.decor[0] = 'pond'; }); assert.deepEqual([b.decors()[0].x, b.decors()[0].z], [R.SPOTS[0].x, R.SPOTS[0].z]); assert.ok(b.hasDecor(0, 'pond'));
  for (const v of [[NaN, -7, 0, i], [3, null, 0, i], ['x', 'y', 0, i], [40, 40, 0, i], [0, 0, 0, i], null, 5, 'abc', []]) { const c = load((s) => { s.lawn.pond = v; }), d = c.decors(); assert.equal(d.length, 1, JSON.stringify(v)); assert.ok([d[0].x, d[0].z, d[0].turn].every(Number.isFinite), JSON.stringify(v)); assert.ok(c.placeDecor('pond', -3, -7.7)); }
  const e = load((s) => { s.decor[1] = s.decor[2] = 'pond'; s.lawn = 7; }); assert.equal(e.decors().length, 1); assert.ok(e.placeDecor('pond', -3, -7.7));
});
test('造景換位置：不會互相重疊，也不會壓到花圃、步道和噴泉', () => {
  // 真正的占地大小（中心偏移、半寬、半深）：最大的幾件、最長的、最小的、中心歪一邊的
  const F = [[0, 0, 0.732, 0.412], [0, 0, 0.729, 0.489], [0, 0, 0.688, 0.624], [0, 0, 0.666, 0.583], [0.024, 0.024, 0.637, 0.633], [-0.01, -0.011, 0.716, 0.248], [-0.03, 0, 0.701, 0.441], [0.013, -0.016, 0.61, 0.47], [0, 0, 0.639, 0.367], [-0.026, 0.068, 0.589, 0.548], [0.023, 0, 0.589, 0.46], [-0.066, -0.098, 0.424, 0.577], [0.005, 0.117, 0.519, 0.486], [0.15, 0, 0.301, 0.157], [0, 0.016, 0.216, 0.212], [0.026, -0.005, 0.57, 0.4]].map(([cx, cz, hx, hz]) => ({ cx, cz, hx, hz }));
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, P = F.map(() => null), disc = (k) => L.circles(P[k].x, P[k].z, L.facing(P[k].x, P[k].z, P[k].turn), F[k]), others = (k) => P.flatMap((p, j) => (p && j !== k ? disc(j) : []));
  for (let n = 0; n < 700; n++) {
    const k = n < 16 ? n : Math.floor(rnd() * 16), a = (rnd() * 2 - 1) * 1.45, q = 6 + rnd() * 5, x = Math.sin(a) * q, z = -Math.cos(a) * q, turn = Math.floor(rnd() * 24) * Math.PI / 12, O = others(k), r = L.fit(x, z, turn, F[k], O); assert.ok(r, '放得下'); assert.ok(L.clear(r.x, r.z, turn, F[k], O), '沒有壓到東西'); assert.equal(r.bed, L.bedAt(r.x, r.z)); assert.ok(Math.abs(Math.hypot(r.x, r.z) - 8.6) < 2.4); P[k] = { ...r, turn };
    for (const [cx, cz, cr] of disc(k)) { const R1 = Math.hypot(cx, cz); assert.ok(R1 - cr > 6.8 && R1 + cr < 10.4, '在草地上'); assert.ok(Math.abs(cx) - cr > 0.98, '讓出步道'); assert.ok(Math.hypot(cx - 8.5, cz) - cr > 1.95, '讓出噴泉'); }
  }
  // 原本就合法的地方，放下去不會自己跑掉；舊的 16 個位置最多只讓開一點點
  for (let k = 0; k < 16; k++) { const p = P[k], r = L.fit(p.x, p.z, p.turn, F[k], others(k)); assert.ok(Math.hypot(r.x - p.x, r.z - p.z) < 0.01); } for (const f of F) for (const s of L.SPOTS) { const r = L.fit(s.x, s.z, 0, f); assert.ok(Math.hypot(r.x - s.x, r.z - s.z) < 0.12); assert.equal(r.bed, L.bedAt(s.x, s.z)); }
});
test('造景的效果真的有作用，而且疊起來有上限', () => {
  const rate = (ids, sky, p = 0.6) => { const g = empty(); g.s.sky = sky; put(g, 0, 'rose', p); ids.forEach((d, k) => place(g, R.bedSpots(0)[k], d)); return g.rates(0); }, day = { phase: 'day', weather: 'cloudy' }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' ≠ ' + b), T = (id, sky, k, p) => near(rate([id], sky, p).grow / rate([], sky, p).grow, k);
  T('carousel', day, 1.15); T('birdcage', { phase: 'dawn', weather: 'cloudy' }, 1.25); T('birdcage', day, 1); T('streetlamp', { phase: 'night', weather: 'cloudy' }, 1.15); T('telescope', { phase: 'night', weather: 'sunny' }, 1.35); T('telescope', { phase: 'night', weather: 'cloudy' }, 1); T('frogprince', { phase: 'day', weather: 'rain' }, 1.35); T('mushhouse', { phase: 'day', weather: 'fog' }, 1.25); T('snowglobe', { phase: 'day', weather: 'snow' }, 1.4); T('windmill', { phase: 'day', weather: 'wind' }, 1.05 * 1.3); T('windmill', day, 1.05); T('airballoon', { phase: 'day', weather: 'rainbow' }, 1.3); T('swan', day, 1.25, 0.2); T('swan', day, 1, 0.6); T('deer', day, 1.3, 0.8); T('deer', day, 1, 0.6); T('angel', { phase: 'day', weather: 'snow' }, 1 / 0.75); T('angel', day, 1); T('gazebo', day, 1.1);
  near(rate(['pond'], day).dry / rate([], day).dry, 0.65); near(rate(['carousel', 'pinwheel', 'sundial', 'deer'], day, 0.8).grow, R.DECOR_CAP);
  const g = empty(); put(g, 0, 'daisy'); const base = R.CUT_COINS[1] + Math.round((BY_ID.daisy.price - 8) / 3); place(g, 0, 'teatable'); place(g, 1, 'wishwell'); place(g, 6, 'mailbox'); assert.equal(g.cut(0).coins, Math.round(base * 1.3)); put(g, 1, 'daisy'); g.s.cells[1].dw = g.s.last; g.dew(1); near((g.s.cells[1].dw - g.s.last) / H, 2.5 * 0.7); g.daily('a'); assert.equal(g.s.days, 1); assert.equal(g.daily('b').coins, 25); assert.equal(g.s.days, 2);
  const m = empty(); put(m, 0, 'pansy', 1, 0.4); place(m, 0, 'skep'); const a = m.omenInfo(0).left; place(m, 1, 'musicbox'); near(a / m.omenInfo(0).left, 1.4);
});
test('澆水壺外觀：免費的能直接換，其他要買；聽音樂的時間會累積', () => {
  const g = empty(); assert.ok(Object.keys(R.SKIN).length >= 5); assert.equal(g.s.skin, 'rose'); assert.ok(g.setSkin('mint')); assert.equal(g.setSkin('swan'), false); assert.equal(g.buySkin('mint'), false); g.s.coins = R.SKIN.swan.price; assert.ok(g.buySkin('swan')); assert.equal(g.s.coins, 0); assert.equal(g.s.skin, 'swan'); assert.equal(g.buySkin('swan'), false); assert.ok(g.setSkin('rose') && g.setSkin('swan')); assert.equal(g.buySkin('star'), false); const h = new Game(JSON.parse(g.json()), g.s.last); assert.equal(h.s.skin, 'swan'); assert.ok(h.hasSkin('swan')); assert.equal(new Game({ ...JSON.parse(g.json()), skin: '不存在' }, g.s.last).s.skin, 'rose');
  h.dirty = false; for (let k = 0; k < 29; k++) h.listen(1); assert.equal(h.dirty, false); h.listen(1); assert.equal(h.dirty, true); assert.equal(h.s.stat.song, 30);
});
