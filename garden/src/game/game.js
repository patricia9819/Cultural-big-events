// 花園的時間：生長、澆水、配種、天候徵兆、微氣候變異、露水幣、存檔
import { SPECIES, BY_ID } from '../flora/index.js';
import * as R from './rules.js';
import * as G from './guests.js';
import * as K from './stars.js';
import * as S from './shelf.js';
import * as O from './orders.js';
import * as B from './bouquets.js';
const { HOUR, STEP, MAX_AWAY, CELL_N, zoneOf, bedOf, PAIRS, NEI, DECOR, DECOR_N, SPOTS, bedAt, bedSpots, spotBed, SKIN, stageOf, crossOf, omensOf, mutsOf, omenHolds, omenOnce, climMatch, WET_LIMIT, DRY_LIMIT } = R;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), r3 = (v) => Math.round(v * 1000) / 1000;
export const VERSION = 1;

export function fresh(now, rnd = Math.random) {
  const s = { v: VERSION, born: now, last: now, act: 0, coins: 60, seeds: {}, cells: Array(CELL_N).fill(null), wet: Array(CELL_N).fill(0.3), found: {}, got: {}, decor: Array(DECOR_N).fill(null), lawn: {}, own: {}, can: 1, skin: 'rose', skins: {}, days: 1, sky: { phase: 'auto', weather: 'auto' }, clim: { light: 'sun', temp: 22, mist: 'moist' }, pods: [], pairs: {}, daily: '', stat: { water: 0, cut: 0, cross: 0, dew: 0, wipe: 0, pet: 0, song: 0, guest: 0, star: 0, wish: 0, order: 0, late: 0, bqt: 0 }, guest: G.freshGuests(), star: K.freshStars(), shelf: S.freshShelf(), order: [], bqt: B.freshBqt(), tips: {} };
  // 開場就有幾株不同階段的花，還有一組正要配種的鄰居
  const P = (i, id, g, m) => { s.cells[i] = { id, g, k: Math.floor(rnd() * 1e6).toString(36), at: now, ...(g >= 1 ? { bl: now, dw: now + 0.02 * HOUR } : {}) }; s.wet[i] = m; s.got[id] = 1; if (g >= 1) s.found[id] = { t: now, n: 1 }; };
  P(17, 'daisy', 1, 0.62); P(18, 'cornflower', 1, 0.5); P(20, 'tulip', 0.8, 0.42); P(23, 'lavender', 0.55, 0.2); P(16, 'pansy', 0.3, 0.6);
  P(9, 'lilyvalley', 1, 0.45); P(10, 'rose', 0.78, 0.2); P(13, 'cosmos', 0.52, 0.35); P(14, 'calendula', 1, 0.5);
  P(1, 'hyacinth', 0.6, 0.3); P(4, 'poppy', 0.82, 0.5); P(26, 'hydrangea', 0.77, 0.34); P(29, 'daffodil', 0.4, 0.5);
  P(33, 'rose', 0.52, 0.5); P(37, 'sweetpea', 0.8, 0.4); P(39, 'tulip', 0.3, 0.6); P(43, 'pansy', 1, 0.6); P(47, 'lily', 0.1, 0.7);
  s.seeds = { daisy: 2, cornflower: 1, rose: 1, calendula: 1, hydrangea: 1 }; for (const id in s.seeds) s.got[id] = 1; return s;
}

export class Game {
  constructor(save, now = Date.now(), o = {}) {
    this.rnd = o.rnd || Math.random; this.here = o.here || (() => true); this.ev = []; this.dirty = false; const ok = save && save.v === VERSION && Array.isArray(save.cells); this.s = ok ? this._mend(save) : fresh(now, this.rnd); this.isNew = !ok; if (this.s.last > now) this.s.last = now;
  }
  // 補上舊存檔缺的欄位、丟掉不認得的花（展示架以前採收的花也在這裡算進去）
  _mend(s) {
    const d = fresh(s.last || Date.now(), () => 0.5); if (s.days === undefined) s.days = Math.max(1, Math.floor(((s.last || 0) - (s.born || s.last || 0)) / (24 * HOUR)) + 1); for (const k in d) if (s[k] === undefined || s[k] === null) s[k] = k === 'cells' ? Array(CELL_N).fill(null) : ['seeds', 'found', 'got', 'lawn', 'own', 'skins', 'pairs', 'tips'].includes(k) ? {} : k === 'pods' ? [] : d[k];
    s.cells = [...Array(CELL_N)].map((_, i) => { const c = s.cells[i]; if (!c || !BY_ID[c.id]) return null; const { om, oc, ...q } = c, old = om || oc ? omensOf(c.id).find((id) => BY_ID[id].vol === 3) : null; return { ...q, ...(old && !q.o ? { o: { [old]: [oc ? 1 : 0, +om || 0] } } : {}), g: clamp(+c.g || 0), k: String(c.k || i) }; }); s.wet = [...Array(CELL_N)].map((_, i) => clamp(+s.wet[i] || 0)); s.pods = s.pods.filter((p) => BY_ID[p.id]); s.decor = [...Array(DECOR_N)].map((_, i) => (DECOR[s.decor[i]] && s.decor.indexOf(s.decor[i]) === i ? s.decor[i] : null)); { const L = s.lawn; s.lawn = {}; s.decor.forEach((id, i) => { const p = id && L[id]; if (Array.isArray(p) && p[3] === i && p.every(Number.isFinite) && Math.abs(Math.hypot(p[0], p[1]) - 8.6) < 2.4) s.lawn[id] = p; if (id) s.own[id] ??= 1; }); } if (!SKIN[s.skin]) s.skin = d.skin; for (const k of ['seeds', 'found', 'got']) for (const id in s[k]) if (!BY_ID[id]) delete s[k][id]; s.stat = { ...d.stat, ...s.stat }; s.guest = G.mendGuests(s.guest); s.star = K.mendStars(s.star); s.shelf = S.mendShelf(s); s.order = O.mendOrders(s.order); s.bqt = B.mendBqt(s.bqt); s.coins = Math.max(0, Math.floor(+s.coins || 0)); return s;
  }
  json() { return JSON.stringify(this.s); }
  emit(type, o = {}) { this.ev.push({ type, ...o }); this.dirty = true; }
  drain() { const e = this.ev; this.ev = []; return e; }
  // 使用者親手做了一件事（自然生長、每日禮物不算）；雲端同步靠這個時間判斷哪一份比較新
  did() { this.dirty = true; this.s.act = this.s.last; }

  // ---- 天空、造景 ----
  sky(t = this.s.last) { const k = this.s.sky; return { phase: k.phase === 'auto' ? R.autoPhase(t) : k.phase, weather: k.weather === 'auto' ? R.autoWeather(t) : k.weather }; }
  setSky(o) { Object.assign(this.s.sky, o); this._soon(4); this.did(); }
  setClimate(o) { Object.assign(this.s.clim, o); this.did(); }
  // decor 是 16 個名額；lawn 記著自己搬過的位置 { id: [x, z, 轉向, 名額] }，沒搬過的站在那個名額原本的地方
  decorAt(i) { const id = this.s.decor[i], p = id && this.s.lawn[id]; return p && p[3] === i ? { id, x: p[0], z: p[1], turn: p[2], bed: bedAt(p[0], p[1]) } : { id, x: SPOTS[i].x, z: SPOTS[i].z, turn: 0, bed: spotBed(i) }; }
  decors() { const o = []; for (let i = 0; i < DECOR_N; i++) if (this.s.decor[i]) o.push(this.decorAt(i)); return o; }
  decorOf(bed) { return bed < 0 ? [] : this._beds ? this._beds[bed] : this.decors().filter((d) => d.bed === bed).map((d) => d.id); }
  hasDecor(bed, id) { return this.decorOf(bed).includes(id); }
  _deco(bed, k, d = 1) { for (const q of this.decorOf(bed)) if (DECOR[q][k]) d *= DECOR[q][k]; return d; }

  // 每小時乾多少、長多快
  rates(i, sky = this.sky(), g = this.s.cells[i] ? this.s.cells[i].g : 0) {
    const z = zoneOf(i), b = bedOf(i), k = this.s.clim; let dry = 0.155, grow = 1; if (z === 'out') { dry *= { sunny: 1.15, cloudy: 0.85, rain: 0, fog: 0.7, wind: 1.25, snow: 0.6, rainbow: 0.9 }[sky.weather] * (sky.phase === 'night' ? 0.8 : 1) * this._deco(b, 'dry'); const D = this.decorOf(b), slow = { rain: 0.8, fog: 0.95, snow: 0.75, rainbow: 1.1 }[sky.weather] || 1; grow *= (slow < 1 && D.some((q) => DECOR[q].guard) ? 1 : slow) * R.decoGrow(D, sky, g); }
    else { dry *= { 15: 0.8, 22: 1, 28: 1.3 }[k.temp] * { dry: 1.25, moist: 0.8, fog: 0.45 }[k.mist] * { table: 1, shelf: 0.8, basket: 1.1, nursery: 0.7 }[z]; grow *= { 15: 0.9, 22: 1, 28: 1.15 }[k.temp] * { table: 1, shelf: 1, basket: 1.1, nursery: 1.6 }[z]; }
    const c = this.s.cells[i]; if (c) grow *= S.pressGrow(this.s, c.id); return { dry, grow }; // 押花書收了十朵的花，長得快一點
  }

  // ---- 時間前進 ----
  tick(now) {
    const s = this.s; let dt = now - s.last; if (dt <= 0) return; const back = dt >= 20 * 60e3; if (back) s.guest.card = 0; if (!s.guest.next) s.guest.next = now + 75e3; if (dt >= HOUR) this._secret({ away: dt / HOUR }); if (dt > MAX_AWAY) { s.last = now - MAX_AWAY; dt = MAX_AWAY; } this._beds = [0, 1, 2, 3].map((b) => this.decorOf(b)); // 補算的時候造景不會動，先查好就好
    while (dt > 0) { const d = Math.min(dt, STEP); s.last += d; this._step(d / HOUR, s.last); dt -= d; } this._beds = null; if (back) this._soon(0.8);
  }
  // 花園裡沒有客人的時候，讓下一位在幾分鐘內就到（剛回到花園、換了天色）
  _soon(min) { const q = this.s.guest; if (!q.cur.length && q.next) q.next = Math.min(q.next, this.s.last + min * 60e3); }
  _step(h, t) {
    const s = this.s, sky = this.sky(t); for (let i = 0; i < CELL_N; i++) {
      const z = zoneOf(i), c = s.cells[i], r = this.rates(i, sky), was = s.wet[i]; let m = was; if (z === 'out' && sky.weather === 'rain') m = Math.min(1, m + h * 1.6); else m = Math.max(0, m - r.dry * h); s.wet[i] = m; if (!c) continue;
      const sp = BY_ID[c.id], moist = was > DRY_LIMIT; if (was > DRY_LIMIT && m <= DRY_LIMIT) this.emit('dry', { i });
      if (moist && c.g < 1) {
        const cap = z === 'nursery' ? 0.5 : 1, a = stageOf(c.g), shine = c.wp && t - c.wp < 3 * HOUR ? 1.12 : 1; c.g = Math.max(c.g, Math.min(cap, c.g + (h * r.grow * shine) / sp.hours)); const b = stageOf(c.g); if (b !== a) { if (b === 4) this._bloom(i, t); else this.emit('stage', { i, id: c.id, stage: b }); if (cap === 0.5 && c.g >= 0.5) this.emit('nursery', { i, id: c.id }); }
      }
      if (c.g >= 1) { if (!c.dw) c.dw = t + HOUR; if (z === 'out' && moist) this._omen(i, c, h, sky, t); }
      if (z !== 'out' && z !== 'nursery' && moist) this._climate(i, c, h, z, t);
    }
    for (const [a, b] of PAIRS) this._cross(a, b, sky, t); G.visit(this, sky, t); O.wait(this, t); K.drift(this, t);
  }
  _bloom(i, t) { const c = this.s.cells[i], first = !this.s.found[c.id]; c.g = 1; c.bl = t; c.dw = t + HOUR; this._find(c.id, t); this.emit('bloom', { i, id: c.id, first }); }
  _find(id, t) { const f = this.s.found[id]; if (f) f.n++; else { this.s.found[id] = { t, n: 1 }; const v = R.FIND_COINS[BY_ID[id].vol]; this.s.coins += v; this.emit('found', { id, coins: v }); } this.s.got[id] = 1; this._secret(); }
  // 第三、六輯：在對的天候、造景旁照料過，就開始累積。c.o = { 花種: [照料過了, 累積幾小時] }
  omens(i, sky = this.sky()) {
    const c = this.s.cells[i], b = bedOf(i), L = c && b >= 0 ? omensOf(c.id) : []; if (!L.length) return []; const s = this.s, D = this.decorOf(b), x = { has: (d) => D.includes(d), month: new Date(s.last).getMonth() + 1, song: s.stat.song, days: s.days, get full() { let n = 0; for (let k = b * 8; k < b * 8 + 8; k++) if (s.cells[k] && s.cells[k].id === c.id && s.cells[k].g >= 1) n++; return n; } };
    return L.map((id) => { const sp = BY_ID[id], o = (c.o && c.o[id]) || [0, 0], k = (sp.boost && (D.includes(sp.boost) || sky.weather === sp.boost) ? 1.6 : 1) * this._deco(b, 'omen'); return { id, sp, holds: !(omenOnce(sp) && s.found[id]) && omenHolds(sp, sky, x), on: !!o[0], k, left: Math.max(0, sp.need - o[1]) / k }; }).sort((p, q) => q.holds - p.holds || q.on - p.on || !!s.found[p.id] - !!s.found[q.id] || p.left - q.left);
  }
  omenInfo(i, sky) { return this.omens(i, sky)[0] || null; }
  _omen(i, c, h, sky, t) {
    if (!c.o) return; for (const q of this.omens(i, sky)) {
      if (!q.holds || !q.on) continue; const o = c.o[q.id]; o[1] += h * q.k; if (o[1] < q.sp.need) continue; delete c.o[q.id];
      if (q.sp.companion) { if (!this.s.pods.some((p) => p.key === 'c' + i)) { const n = NEI[i][0]; this.s.pods.push({ key: 'c' + i, a: Math.min(i, n), b: Math.max(i, n), id: q.id, at: t, comp: 1 }); this.emit('pod', { id: q.id, a: i, b: n, comp: 1 }); } continue; }
      this._turn(i, q.id, t, 'omen'); return;
    }
  }
  // 第六輯：做到某件事，花園會寄來一封信和一顆種子（每種只寄一次）
  _secret(x = {}) { const s = this.s; for (const sp of R.SECRETS) { const k = sp.secret; if (!s.got[sp.id] && (k.stat ? s.stat[k.stat] >= k.n : k.found ? this.count() >= k.found : k.away ? x.away >= k.away : false)) { this.give(sp.id, 1); this.emit('secret', { id: sp.id }); } } }
  // 第四輯：微氣候三項全中就累積
  climInfo(i) { const c = this.s.cells[i], z = zoneOf(i); if (!c || z === 'out' || z === 'nursery') return null; let best = null; for (const id of mutsOf(c.id)) { const sp = BY_ID[id], n = climMatch(sp, this.s.clim); if (!best || n > best.n) best = { id, sp, n, need: clamp(sp.hours, 8, 12), k: z === 'table' ? 1.25 : 1 }; } if (!best) return null; best.done = c.cid === best.id ? c.cl || 0 : 0; best.left = Math.max(0, best.need - best.done) / best.k; return best; }
  _climate(i, c, h, z, t) { const q = this.climInfo(i); if (!q || q.n < 3) return; if (c.cid !== q.id) { c.cid = q.id; c.cl = 0; } c.cl += h * q.k; if (c.cl >= q.need && c.g >= 1) this._turn(i, q.id, t, 'mutate'); }
  _turn(i, id, t, type) { const c = this.s.cells[i], from = c.id, first = !this.s.found[id]; Object.assign(c, { id, g: 1, bl: t, dw: t + HOUR, k: c.k + 'x' }); delete c.o; delete c.cl; delete c.cid; this._find(id, t); this.emit(type, { i, id, from, first }); }
  // 第二輯：相鄰兩株同時盛開
  links() { const o = []; for (const [a, b] of PAIRS) { const A = this.s.cells[a], B = this.s.cells[b]; if (!A || !B) continue; const id = crossOf(A.id, B.id); if (!id) continue; const hot = A.g >= 1 && B.g >= 1; if (hot && this.s.pods.some((p) => p.key === a + '-' + b)) continue; o.push([a, b, hot, id]); } return o; }
  _cross(a, b, sky, t) {
    const s = this.s, A = s.cells[a], B = s.cells[b], k = a + '-' + b, id = A && B && A.g >= 1 && B.g >= 1 ? crossOf(A.id, B.id) : null; if (!id) { if (s.pairs[k] && !(s.pairs[k].cd > t)) delete s.pairs[k]; return; } if (s.pods.some((p) => p.key === k)) return;
    const q = (s.pairs[k] ||= { n: 0, at: t + 20 * 60e3 }); if (q.cd > t || q.at > t) return; q.n++; q.at = t + 20 * 60e3; const p = 0.35 * this._deco(bedOf(a), 'bee') * (sky.weather === 'rainbow' ? 1.6 : sky.weather === 'wind' ? this._deco(bedOf(a), 'windbee') : 1); if (q.n >= 5 || this.rnd() < p) { q.n = 0; s.pods.push({ key: k, a, b, id, at: t }); this.emit('pod', { id, a, b, first: !s.found[id] && !s.got[id] }); }
  }
  crossInfo(i) { return this.links().filter((l) => l[0] === i || l[1] === i).map(([a, b, hot, id]) => ({ id, hot, other: a === i ? b : a, cd: Math.max(0, ((this.s.pairs[a + '-' + b] || {}).cd || 0) - this.s.last) / HOUR })); }

  // ---- 照料 ----
  status(i) {
    const c = this.s.cells[i], m = this.s.wet[i], r = this.rates(i), o = { m, dryIn: r.dry > 0 ? Math.max(0, m - DRY_LIMIT) / r.dry : Infinity, wetIn: r.dry > 0 ? Math.max(0, m - WET_LIMIT) / r.dry : Infinity, thirsty: m <= DRY_LIMIT, canWater: m <= WET_LIMIT }; if (!c) return o; const sp = BY_ID[c.id], st = stageOf(c.g), cap = zoneOf(i) === 'nursery' ? 0.5 : 1, sh = c.wp && this.s.last - c.wp < 3 * HOUR ? 1.12 : 1;
    return { ...o, c, sp, st, prog: st === 4 ? 1 : (c.g - st * 0.25) * 4, toNext: st === 4 ? 0 : (((st + 1) * 0.25 - c.g) * sp.hours) / r.grow / sh, toBloom: ((1 - c.g) * sp.hours) / r.grow / sh, capped: c.g >= cap && cap < 1, shiny: sh > 1, wipeIn: c.wp ? Math.max(0, 3 - (this.s.last - c.wp) / HOUR) : 0, dew: this.dewReady(i) };
  }
  thirsty(f = () => true) { let n = 0; this.s.cells.forEach((c, i) => { if (c && this.s.wet[i] <= DRY_LIMIT && f(i)) n++; }); return n; }
  water(i) {
    const st = this.status(i); if (!st.canWater) return { ok: false, why: 'wet', in: st.wetIn }; const sky = this.sky(), L = R.reach(i, this.s.can).filter((k) => k === i || (this.s.cells[k] && this.s.wet[k] <= WET_LIMIT)), om = []; for (const k of L) { this.s.wet[k] = 1; const c = this.s.cells[k]; if (!c) continue; this.s.stat.water++; c.w = (c.w || 0) + 1; if (c.g >= 1) for (const q of this.omens(k, sky)) { if (!q.holds) continue; if (!q.on) om.push({ i: k, ...q }); const o = ((c.o ||= {})[q.id] ||= [0, 0]); o[0] = 1; o[1] += 1 / 3; } } this.did(); return { ok: true, cells: L, om };
  }
  wipe(i) { const c = this.s.cells[i]; if (!c || zoneOf(i) === 'out') return { ok: false, why: 'none' }; if (stageOf(c.g) < 1) return { ok: false, why: 'young' }; const st = this.status(i); if (st.wipeIn > 0) return { ok: false, why: 'shiny', in: st.wipeIn }; c.wp = this.s.last; const q = this.climInfo(i); if (q && q.n === 3) { if (c.cid !== q.id) { c.cid = q.id; c.cl = 0; } c.cl += 0.5; } this.s.stat.wipe++; this._secret(); this.did(); return { ok: true }; }
  pet() { this.s.stat.pet++; this._secret(); this.did(); return this.s.stat.pet; }
  // 聽了幾秒配樂（每半分鐘存一次就好）
  listen(sec) { const a = this.s.stat.song, b = (this.s.stat.song = a + sec); if (Math.floor(a / 30) !== Math.floor(b / 30)) this.dirty = true; }
  dewReady(i) { const c = this.s.cells[i]; return !!c && c.g >= 1 && !!c.dw && this.s.last >= c.dw; }
  dew(i) { if (!this.dewReady(i)) return 0; const c = this.s.cells[i], n = Math.round(R.DEW_COINS[BY_ID[c.id].vol] * this._deco(bedOf(i), 'dew')); c.dw = this.s.last + 2.5 * HOUR * this._deco(bedOf(i), 'dewt'); this.s.coins += n; this.s.stat.dew++; this.did(); return n; }
  cut(i) {
    const c = this.s.cells[i]; if (!c || c.g < 1) return null; const sp = BY_ID[c.id]; let n = 1; const D = this.decorOf(bedOf(i)); if (this.rnd() < 0.3 + D.reduce((a, q) => a + (DECOR[q].luck || 0), 0)) n = 2; const coins = Math.round((R.CUT_COINS[sp.vol] + (sp.vol === 1 ? Math.round((sp.price - 8) / 3) : 0)) * this._deco(bedOf(i), 'cut')) + (this.dewReady(i) ? this.dew(i) : 0); this.s.coins += coins; this.give(c.id, n); this._snip(c); this.s.stat.cut++; S.put(this.s, c.id); const sum = (this.s.shelf.sum[c.id] = S.sumOf(this.s, c.id) + 1); this.did(); return { id: c.id, coins, seeds: n, stock: S.stock(this.s, c.id), press: S.PRESS.includes(sum) ? sum : 0 };
  }
  _snip(c) { c.g = 0.5; delete c.bl; delete c.dw; delete c.o; delete c.cl; delete c.cid; } // 剪下花以後退回 50%，會再開
  // 花園客人：打招呼、說想要哪些花、從展示架拿花給牠；你離開又回來時，等著的客人再多等一下
  greet(id) { return G.greet(this, id); }
  ask(id) { return O.ask(this, id); }
  serve(id, f) { return O.give(this, id, f); }
  back() { return O.back(this); }
  orders() { return [...this.s.order].sort((a, b) => !!b.z - !!a.z || a.due - b.due); }
  // 展示架的精選：釘住或放開一種花
  pin(id) { const P = this.s.shelf.pin, i = P.indexOf(id); if (i >= 0) P.splice(i, 1); else if (P.length >= S.FRONT) return false; else P.push(id); this.did(); return true; }
  // 花束
  wrap(f, w, r) { return B.make(this, f, w, r); }
  unwrap(k) { return B.undo(this, k); }
  gift(k, id) { return B.gift(this, k, id); }
  // 仰望星空：把星座 id 的星星 a、b 連起來；對流星許願
  link(id, a, b) { const r = K.join(this, id, a, b); if (r && r.done) this.s.stat.star++; return r; }
  wish() { this.s.stat.wish++; return K.wish(this); }
  pick(key) { const p = this.s.pods.find((q) => q.key === key); if (!p) return null; this.s.pods = this.s.pods.filter((q) => q !== p); const first = !this.s.got[p.id]; this.give(p.id, 1); this.s.stat.cross++; if (!p.comp) this.s.pairs[key] = { n: 0, at: this.s.last + 3 * HOUR, cd: this.s.last + 3 * HOUR }; this.did(); return { id: p.id, first }; }
  give(id, n = 1) { this.s.seeds[id] = (this.s.seeds[id] || 0) + n; this.s.got[id] = 1; }
  plant(i, id) { if (this.s.cells[i] || !(this.s.seeds[id] > 0)) return false; this.s.seeds[id]--; if (!this.s.seeds[id]) delete this.s.seeds[id]; this.s.cells[i] = { id, g: 0, k: Math.floor(this.rnd() * 1e9).toString(36), at: this.s.last }; this.did(); return true; }
  move(i, j) { const c = this.s.cells[i]; if (!c || this.s.cells[j] || i === j) return false; this.s.cells[j] = c; this.s.cells[i] = null; delete c.o; if (zoneOf(j) === 'out') { delete c.cl; delete c.cid; } this.s.wet[j] = Math.max(this.s.wet[j], Math.min(0.5, this.s.wet[i])); this.did(); return true; }
  remove(i) { const c = this.s.cells[i]; if (!c) return false; this.s.cells[i] = null; const sp = BY_ID[c.id]; if ((sp.secret || sp.guest || sp.star) && !this.s.found[c.id]) this.give(c.id, 1); this.did(); return true; } // 信裡、客人和星星給的種子很難得，還沒開過就挖掉的話要還回來

  // ---- 店舖 ----
  buySeed(id, n = 1) { const sp = BY_ID[id]; if (!sp || sp.vol !== 1 || this.s.coins < sp.price * n) return false; this.s.coins -= sp.price * n; this.give(id, n); this.did(); return true; }
  buyDecor(id) { const d = DECOR[id]; if (!d || this.s.own[id] !== undefined || this.s.decor.includes(id) || this.s.coins < d.price) return false; this.s.coins -= d.price; this.s.own[id] = 1; this.did(); return true; }
  // 擺到草地上，或換個位置。名額盡量排在所屬的花圃（還沒更新的分頁讀到這份存檔時，造景仍會在對的花圃後面）；16 件都擺滿就不行
  placeDecor(id, x, z, turn = 0) {
    const D = this.s.decor, old = D.indexOf(id), bed = bedAt(x, z); if (this.s.own[id] === undefined) return false; let i = old >= 0 && spotBed(old) === bed ? old : bedSpots(bed).find((k) => !D[k]) ?? (old >= 0 ? old : D.indexOf(null)); if (i < 0) return false;
    if (old >= 0) D[old] = null; D[i] = id; this.s.lawn[id] = [r3(x), r3(z), r3(turn), i]; this.did(); return true;
  }
  // 草地上的東西：造景和擺出來的花束（花束的編號是 b1、b2……），搬動、點選、讓位都用這一組
  things() { return [...this.decors(), ...B.placed(this.s).map((b) => ({ id: b.k, x: b.p[0], z: b.p[1], turn: b.p[2], bed: bedAt(b.p[0], b.p[1]), bq: b }))]; }
  thing(id) { return this.things().find((d) => d.id === id) || null; }
  putThing(id, x, z, turn = 0) { const b = B.bouquet(this, id); if (!b) return this.placeDecor(id, x, z, turn); if (!b.p && B.placed(this.s).length >= B.OUT_MAX) return false; b.p = [r3(x), r3(z), r3(turn)]; this.did(); return true; }
  storeThing(id) { const b = B.bouquet(this, id); if (!b) return this.storeDecor(id); if (!b.p) return false; delete b.p; this.did(); return true; }
  storeDecor(id) { const i = this.s.decor.indexOf(id); if (i < 0) return false; this.s.decor[i] = null; delete this.s.lawn[id]; this.did(); return true; }
  get lawnFull() { return this.s.decor.every(Boolean); }
  buyCan() { const n = R.CAN[this.s.can + 1]; if (!n || this.s.coins < n.price) return false; this.s.coins -= n.price; this.s.can++; this.did(); return true; }
  // 水壺外觀：買過就能隨時換
  hasSkin(id) { return !!SKIN[id] && (!SKIN[id].price || !!this.s.skins[id]); }
  buySkin(id) { if (!SKIN[id] || this.hasSkin(id) || this.s.coins < SKIN[id].price) return false; this.s.coins -= SKIN[id].price; this.s.skins[id] = 1; this.s.skin = id; this.did(); return true; }
  setSkin(id) { if (!this.hasSkin(id) || this.s.skin === id) return false; this.s.skin = id; this.did(); return true; }
  daily(day) { if (this.s.daily === day) return null; const had = this.s.daily; this.s.daily = day; this.dirty = true; if (!had) return null; this.s.days++; const L = SPECIES.filter((s) => s.vol === 1), id = L[Math.floor(this.rnd() * L.length)].id; const n = 15 + this.s.decor.reduce((a, q) => a + ((q && DECOR[q].mail) || 0), 0); this.s.coins += n; this.give(id, 1); return { coins: n, id }; }
  count(vol) { return SPECIES.filter((s) => (!vol || s.vol === vol) && this.s.found[s.id]).length; }
}
