import { SPECIES, BY_ID } from '../src/flora/index.js';
import { Game, fresh } from '../src/game/game.js';
import * as R from '../src/game/rules.js';
import assert from 'node:assert/strict';
import test from 'node:test';

const H = R.HOUR, T0 = new Date(2026, 5, 10, 9, 0).getTime();
const empty = (o = {}) => { const g = new Game(null, T0, { rnd: () => 0.99, ...o }); g.s.cells.fill(null); g.s.wet.fill(0.3); g.s.pods = []; g.s.pairs = {}; g.s.found = {}; g.s.seeds = {}; g.s.coins = 100; g.s.sky = { phase: 'day', weather: 'cloudy' }; g.drain(); return g; };
const put = (g, i, id, p = 1, m = 1) => { g.s.cells[i] = { id, g: p, k: 'k' + i, at: g.s.last }; g.s.wet[i] = m; };
const care = (g, hours, f = () => {}) => { for (let k = 0; k < hours * 2; k++) { g.s.cells.forEach((c, i) => { if (c && g.s.wet[i] < 0.5) g.water(i); }); g.tick(g.s.last + H / 2); f(k / 2); } };

test('60 種花、四輯數量與欄位齊全', () => {
  assert.equal(SPECIES.length, 60); assert.deepEqual([1, 2, 3, 4].map((v) => SPECIES.filter((s) => s.vol === v).length), [15, 18, 13, 14]); assert.equal(new Set(SPECIES.map((s) => s.id)).size, 60); assert.equal(new Set(SPECIES.map((s) => s.zh)).size, 60);
  for (const s of SPECIES) { for (const k of ['zh', 'en', 'la', 'lang', 'desc', 'hours']) assert.ok(s[k], s.id + ' 缺 ' + k); assert.ok(s.hours >= 4, s.id + ' 長太快'); if (s.vol === 1) assert.ok(s.price > 0); if (s.vol === 2) { assert.equal(s.par.length, 2); s.par.forEach((p) => assert.ok(BY_ID[p])); assert.equal(R.crossOf(s.par[1], s.par[0]), s.id); } if (s.vol === 3) { assert.equal(R.omenOf(s.base), s.id); assert.ok(s.need >= 3); if (s.cond.decor) assert.ok(R.DECOR[s.cond.decor]); } if (s.vol === 4) { assert.ok(R.mutsOf(s.base).includes(s.id)); assert.ok(['sun', 'star', 'amber'].includes(s.clim.light) && [15, 22, 28].includes(s.clim.temp) && ['dry', 'moist', 'fog'].includes(s.clim.mist)); assert.ok(s.hours >= 8 && s.hours <= 12); } }
});
test('每一種花都有辦法從第一輯一路取得', () => {
  const have = new Set(SPECIES.filter((s) => s.vol === 1).map((s) => s.id)); for (let n = 0; n < 5; n++) for (const s of SPECIES) if (!have.has(s.id) && (s.par ? s.par.every((p) => have.has(p)) : have.has(s.base))) have.add(s.id); assert.equal(have.size, 60);
});
test('每一格的鄰居只在同一座花圃裡', () => { assert.equal(R.PAIRS.length, 4 * 10); for (const [a, b] of R.PAIRS) assert.equal(a >> 3, b >> 3); });
test('澆水不會直接長大；要放著一段時間', () => {
  const g = empty(); g.give('daisy', 1); assert.ok(g.plant(0, 'daisy')); for (let k = 0; k < 10; k++) g.water(0); assert.equal(g.s.cells[0].g, 0); assert.equal(g.s.wet[0], 1); g.tick(g.s.last + H); const a = g.s.cells[0].g; assert.ok(a > 0.2 && a < 0.3, String(a)); care(g, 2); assert.ok(g.s.cells[0].g < 1); care(g, 2); assert.equal(g.s.cells[0].g, 1); const e = g.drain().map((x) => x.type); assert.deepEqual(e.filter((x) => x === 'stage').length, 3); assert.ok(e.includes('bloom') && e.includes('found'));
});
test('防澆水：土還濕就不能再澆', () => { const g = empty(); put(g, 0, 'daisy', 0.1, 1); const r = g.water(0); assert.equal(r.ok, false); assert.ok(r.in > 1 && r.in < 6); g.tick(g.s.last + (r.in + 0.1) * H); assert.equal(g.water(0).ok, true); });
test('土乾了只會暫停，不會枯死', () => { const g = empty(); put(g, 0, 'iris', 0, 1); g.tick(g.s.last + 48 * H); const a = g.s.cells[0].g; assert.ok(a > 0.5 && a < 1.0, String(a)); g.tick(g.s.last + 48 * H); assert.equal(g.s.cells[0].g, a); assert.ok(g.status(0).thirsty); });
test('離線與在線的結果一致', () => { const mk = () => { const g = empty(); put(g, 0, 'rose', 0.1, 1); put(g, 34, 'tulip', 0.2, 0.9); return g; }; const a = mk(), b = mk(); a.tick(T0 + 4 * H); for (let k = 1; k <= 4 * 60; k++) b.tick(T0 + k * 60e3); assert.ok(Math.abs(a.s.cells[0].g - b.s.cells[0].g) < 0.01); assert.ok(Math.abs(a.s.wet[34] - b.s.wet[34]) < 0.01); });
test('離開太久最多補算七天；時鐘往回撥也不會壞', () => { const g = empty(); put(g, 0, 'rose', 0, 1); g.tick(T0 + 400 * 24 * H); assert.equal(g.s.last, T0 + 400 * 24 * H); g.tick(T0); assert.equal(g.s.last, T0 + 400 * 24 * H); });
test('第二輯：18 組親本相鄰盛開都會結出正確的種子', () => {
  for (const s of SPECIES.filter((x) => x.vol === 2)) { const g = empty(); put(g, 1, s.par[0]); put(g, 5, s.par[1]); assert.equal(g.links()[0][3], s.id); care(g, 2.5); assert.equal(g.s.pods.length, 1, s.id); assert.equal(g.s.pods[0].id, s.id); const r = g.pick(g.s.pods[0].key); assert.equal(r.id, s.id); assert.equal(g.s.seeds[s.id], 1); care(g, 1.5); assert.equal(g.s.pods.length, 0, '有冷卻時間'); care(g, 5); assert.equal(g.s.pods.length, 1, '之後還會再結'); }
});
test('配種：還沒盛開、不相鄰、不同花圃都不會結種子', () => { const g = empty(); put(g, 0, 'daisy', 0.4); put(g, 1, 'cornflower'); assert.equal(g.links().length, 1); assert.equal(g.links()[0][2], false); g.s.wet[0] = 0; g.tick(g.s.last + 3 * H); assert.equal(g.s.pods.length, 0); const h = empty(); put(h, 0, 'daisy'); put(h, 2, 'cornflower'); put(h, 7, 'daisy'); put(h, 8, 'cornflower'); care(h, 6); assert.equal(h.s.pods.length, 0); });
test('第三輯：13 種都要在對的條件下照料才會觸發', () => {
  for (const s of SPECIES.filter((x) => x.vol === 3)) {
    const set = (g, right) => { g.s.sky = { phase: s.cond.phase ? s.cond.phase[0] : 'day', weather: s.cond.weather ? s.cond.weather[0] : 'cloudy' }; if (s.cond.decor) { g.s.own[s.cond.decor] = 1; g.placeDecor(0, s.cond.decor); } if (!right) { if (s.cond.weather) g.s.sky.weather = 'cloudy'; else if (s.cond.phase) g.s.sky.phase = 'day'; else g.storeDecor(0); if (s.id === 'queennight') g.s.sky.weather = 'rain'; } };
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
test('買賣與造景', () => { const g = empty(); assert.equal(g.buySeed('peony'), false); assert.ok(g.buySeed('daisy', 2)); assert.equal(g.s.coins, 84); assert.ok(g.buyDecor('pinwheel')); assert.equal(g.buyDecor('pinwheel'), false); assert.equal(g.s.coins, 4); assert.ok(g.placeDecor(2, 'pinwheel')); assert.ok(g.hasDecor(1, 'pinwheel')); assert.ok(g.placeDecor(5, 'pinwheel')); assert.equal(g.s.decor[2], null); assert.equal(g.storeDecor(5), 'pinwheel'); assert.ok(!g.hasDecor(2, 'pinwheel')); });
test('存檔還原後一模一樣；壞掉的存檔會重新開始', () => { const g = new Game(null, T0); g.tick(T0 + 5 * H); const a = g.json(), b = new Game(JSON.parse(a), g.s.last); assert.equal(b.json(), a); assert.ok(new Game({ v: 99 }, T0).isNew); const c = JSON.parse(a); c.cells[0] = { id: '不存在', g: 1 }; delete c.pods; const d = new Game(c, T0); assert.equal(d.s.cells[0], null); assert.deepEqual(d.s.pods, []); d.tick(T0 + 9 * H); });
test('新花園一開始就看得到一組配種', () => { const g = new Game(null, T0); assert.ok(g.links().some((l) => l[2] && l[3] === 'scabiosa')); assert.equal(g.s.cells.filter(Boolean).length, 18); });
test('自動天空：各種天氣與時段都會出現', () => { const w = new Set(), p = new Set(); for (let k = 0; k < 2000; k++) { w.add(R.autoWeather(T0 + k * 3 * H)); p.add(R.autoPhase(T0 + k * H)); } assert.equal(w.size, 7); assert.equal(p.size, 4); });
test('只有親手照料才會更新 act；自然生長與每日禮物不會', () => {
  const g = new Game(null, T0); assert.equal(g.s.act, 0); g.daily('2026-06-10'); g.tick(T0 + 9 * H); assert.ok(g.daily('2026-06-11')); assert.equal(g.s.act, 0); const i = g.s.cells.findIndex((c, k) => c && k < 32 && g.status(k).canWater); assert.ok(g.water(i).ok); assert.equal(g.s.act, T0 + 9 * H);
  g.tick(T0 + 10 * H); assert.equal(g.s.act, T0 + 9 * H); g.setSky({ weather: 'rain' }); assert.equal(g.s.act, T0 + 10 * H); const old = JSON.parse(g.json()); delete old.act; assert.equal(new Game(old, T0 + 11 * H).s.act, 0);
});
