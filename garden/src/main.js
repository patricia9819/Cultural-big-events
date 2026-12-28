// 紙雕小花園：主程式（載入、時間、輸入、把遊戲狀態畫到花園裡）
import * as THREE from 'three';
import { Engine } from './core/engine.js';
import { U } from './core/paper.js';
import { World } from './world/world.js';
import { Picker } from './world/pick.js';
import { CELLS } from './world/plants.js';
import { STOPS } from './world/rig.js';
import { STAND } from './world/shelf.js';
import { BED_ANG, CELL_DA } from './world/beds.js';
import { FOUNTAIN } from './world/ground.js';
import { BY_ID, SPECIES } from './flora/index.js';
import { Game } from './game/game.js';
import * as R from './game/rules.js';
import { facing, fit } from './game/lawn.js';
import { UI, pic, dpic, cpic, gpic, nameOf } from './ui/ui.js';
import { GUESTS } from './game/guests.js';
import { stock, page as shelfPage } from './game/shelf.js';
import { orderOf, ready as readyOf, short } from './game/orders.js';
import { OUT_MAX, WRAP, RIBBON, bouquet, hasWrap, hasRibbon, nameOf as bqName, placed } from './game/bouquets.js';
import { bouquetDef } from './world/bouquet.js';
import { PAGE_N } from './ui/shelfbook.js';
import { SEAT } from './world/guests.js';
import { STARS, STAR_N, AZ, NAMES, ORDER as SKY_ORDER, ready, missing } from './game/stars.js';
import { Hand, TURN } from './ui/hand.js';
import { Sound } from './ui/sound.js';
import { Claude } from './ui/claude.js';
import { clamp, lerp } from './core/util.js';

const TAU = Math.PI * 2, POKE = { water: 'splash', animal: 'pod', house: 'grow', tea: 'bloom', sky: 'grow' };

const KEY = 'paper-garden-v1', KEY_DEMO = 'paper-garden-demo-v1', KEY_OPT = 'paper-garden-opt-v1', DEMO_SPEED = 240;
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch { /* 沒有儲存空間就算了 */ } } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), DEG = Math.PI / 180;
// 畫質：像素上限（百萬）、最高像素比、取樣、景深、柔光、陰影、植物細節、更新率 [操作中, 靜置, 放著]
const TIER = {
  high: { mp: 3.7, dpr: 2, msaa: 4, dof: true, bloom: true, shadow: 4096, near: 1.2, far: 0.75, fps: [60, 30, 20] },
  mid: { mp: 1.45, dpr: 1.35, msaa: 4, dof: true, bloom: true, shadow: 3072, near: 1, far: 0.6, fps: [60, 30, 15] },
  low: { mp: 0.85, dpr: 1, msaa: 2, dof: false, bloom: false, shadow: 2048, near: 0.75, far: 0.45, fps: [30, 20, 10] },
};
const ORDER = ['low', 'mid', 'high'], GUEST_R = 0.27; // 客人的座位占多大
// 站在喜歡的花旁邊、後排兩朵花之間的空隙，才不會被擋住
const GUEST_AT = (c) => { const m = BED_ANG[c.bed], d = c.a - m; return c.a - Math.sign(d || 1) * CELL_DA * 0.5; };

class App {
  constructor(root) {
    this.root = root; this.cv = root.querySelector('canvas'); this.win = window; this.mode = null; this.fresh = new Set(); this.news = 0; this.keys = false; this.shelfV = 0; this.shelfG = null;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.opt = { quality: 'auto', calm, badge: true, music: 0.6, amb: 0.6, tier: 'high', ...(store.get(KEY_OPT) || {}) }; this.snd = new Sound({ music: this.opt.music, amb: this.opt.amb }, this.opt.track); this.snd.onremote = () => this.toggleSound(); this.snd.onsong = (n) => { this.opt.track = n + 1; this._saveOpt(); this.ui.drawSet(); this.ui.drawSongs(); }; // 下次來花園，從下一首開始
    this.tick = this.tick.bind(this); this.lastInput = performance.now(); this.beat = 0; this.still = false; this.soilK = new Float32Array(CELLS.length).fill(-1); this.dewAt = new Float32Array(CELLS.length).fill(-99); this.claude = new Claude(this); this.hand = new Hand(this);
  }
  get level() { return this.world.rig.tr ? this.world.rig.tr.b : this.world.rig.level; }
  get busy() { return this.world.rig.busy; }
  // 現在看到的天色。抬頭看星空的時候，雲和雨都先讓開
  skyNow() { return this.level === 'sky' ? { phase: 'night', weather: 'sunny' } : this.game.sky(); }
  // 你真的在花園裡嗎：頁面看得到，二十分鐘內也有動過。補算離開的時間時不算在（客人會等你回來）
  present() { return !this.catching && !this.win.document.hidden && performance.now() - this.lastInput < 20 * 60e3; }
  _catch(now) { this.catching = true; this.game.tick(now); this.catching = false; }
  _back() { if (!this.game || !this.present()) return; const L = this.game.back(); if (L.length) { this.ui.toast(gpic(L[0]), `${GUESTS[L[0]].name}${L.length > 1 ? `等 ${L.length} 位客人` : ''}特地等你回來，在花架旁再待半小時`, 6500, ['order', L[0]]); this._gk = ''; this.wake(3); } }
  // 遊戲時間：試玩花園走得特別快
  now() { return this.demo ? this.demo.at + (Date.now() - this.demo.t0) * DEMO_SPEED : Date.now(); }

  // ---- 載入 ----
  async start(hot) {
    const bar = this.root.querySelector('.pgb i'), say = this.root.querySelector('.cover p'), cover = this.root.querySelector('.cover'); const step = async (k, t) => { bar.style.width = Math.round(k * 100) + '%'; if (t) say.textContent = t; await sleep(16); };
    try { await step(0.06, '裁紙中'); this.eng = new Engine(this.cv, { quality: this._quality() }); } catch (e) { console.error(e); say.innerHTML = '這個瀏覽器沒有開啟 3D 繪圖（WebGL 2）。<br>請用新版的 Chrome、Edge、Safari 或 Firefox，並確認硬體加速有打開。'; bar.parentNode.style.display = 'none'; return; }
    this.world = new World(this.eng, { lazy: true }); const T = ['折遠山與天空', '鋪草地與石板', '修剪樹籬', '釘上小路牌', '組裝玻璃花房', '種花', '放蝴蝶出來'], n = this.world.steps.length; for (let i = 0; i < n; i++) { await step(0.1 + (i / n) * 0.62, T[i]); this.world.buildStep(); }
    this.picker = new Picker(this.world); this.world.decor.onLand = (s) => this._landed(s); this.world.shelf.onTurned = () => { this._shelf(true); this.ui.draw(); }; this.world.rig.onArrive = (lv) => this._arrive(lv); const mid = this.world.rig.onMid; this.world.rig.onMid = (b, a) => { mid(b, a); this._detail(b); }; this.world.rig.calm = this.opt.calm;
    this._load(hot && hot.save); this.ui = new UI(this, this.root); this._resize(); this._sync(false); this.world.rig.jump('garden', 0); this._detail('garden'); await step(0.76, '替花瓣上色'); while (this.world.plants.queue.length) { for (let k = 0; k < 3 && this.world.plants.queue.length; k++) this.world.plants._step(); await step(0.76 + 0.12 * (1 - this.world.plants.queue.length / 52)); }
    await step(0.9, '等陽光進來'); this.world.focusFor('garden'); try { await this.eng.renderer.compileAsync(this.world.scene, this.world.cam); } catch { /* 直接畫也可以 */ } this.world.update(0.016); this.world.render(); await step(1);
    this._input(); this._life(); this.ui.draw(); this.last = performance.now(); this.t0 = this.last; this.win.requestAnimationFrame(this.tick); cover.classList.add('go'); setTimeout(() => cover.remove(), 1300); setTimeout(() => this._greet(), 900); setTimeout(() => this.world.fx.warm(this.game.s.skin), 2600);
    try { window.claude?.hot?.snapshot?.(() => (this.demo ? {} : { save: this.game.json() })); } catch { /* 不在那個環境裡 */ } this.claude.start();
  }
  _game(s, now) { return new Game(s, now, { here: () => this.present() }); }
  _load(raw) {
    let s = null; try { s = raw ? JSON.parse(raw) : store.get(KEY); } catch { s = null; } const now = Date.now(); this.game = this._game(s, now); this.demo = null; this.savedAt = s && s.at ? s.at : 0; this.fresh = new Set(this.game.s.tips.fresh || []); const from = this.game.s.last; this.awayMs = now - from; this._catch(now); this.awayEv = this.game.drain(); if (this.game.isNew) { this.awayMs = 0; this.awayEv = []; }
  }
  // 剛回到花園：先說說離開時發生的事
  _greet() {
    const day = new Date().toLocaleDateString('sv'), gift = this.demo ? null : this.game.daily(day), g = this.game, tip = g.s.tips, old = !g.isNew && !this.demo && !tip.v4; tip.v2 = tip.v3 = tip.v4 = 1; this.greeted = true; if (g.isNew && !tip.hello) { tip.hello = 1; this.ui.welcome(); this.save(); return; } const E = this.awayEv, L = [], cnt = (t) => E.filter((e) => e.type === t), zh = (id) => BY_ID[id].zh, list = (ids) => { const u = [...new Set(ids)]; return u.slice(0, 3).map(zh).join('、') + (u.length > 3 ? '等' : ''); };
    if (this.awayMs > 20 * 60e3) {
      const b = cnt('bloom'), p = cnt('pod').filter((e) => g.s.pods.some((q) => q.id === e.id)), m = [...cnt('omen'), ...cnt('mutate')]; if (b.length) L.push([pic(b[0].id), `${b.length} 朵花盛開了：${list(b.map((e) => e.id))}。`]); if (m.length) L.push([pic(m[0].id), `${list(m.map((e) => e.from))}悄悄變成了${list(m.map((e) => e.id))}。`]); if (p.length) L.push(['pod', `花圃裡結出 ${p.length} 個種子莢，走近看看吧。`]); const th = g.thirsty(); if (th) L.push(['drop', `有 ${th} 株花口渴了，正在休息等你。`]); const uni = (E) => [...new Set(E.map((e) => e.id))], who = (I) => I.slice(0, 2).map((id) => GUESTS[id].name).join('和') + (I.length > 2 ? `等 ${I.length} 位客人` : ''), here = uni(g.s.guest.cur.filter((c) => !c.hi)), card = cnt('guestgo').filter((e) => !e.hi), left = uni(card), n = card.reduce((a, e) => a + e.coins, 0), S = uni(cnt('star')).map((id) => STARS[id].name); if (here.length) L.push([gpic(here[0]), `${who(here)}來作客，正在花園裡等你。`]); if (left.length) L.push([here.length ? 'mail' : gpic(left[0]), `${who(left)}來過了，留下小卡片${n ? `和 ${n} 枚露水幣` : ''}。`]); if (S.length) L.push(['stars', `夜空的雲散開了，看得到${S.join('、')}了。`]); const wait = this.present() ? g.back() : [], late = uni(cnt('late')), hot = g.orders().filter((o) => o.w && !o.x && !o.z); if (wait.length) L.push([gpic(wait[0]), `${who(wait)}來拿花了，在花架旁等你，會再待半小時。`]); if (late.length) L.push([wait.length ? 'mail' : gpic(late[0]), `${who(late)}的花來不及湊齊，先回去了。愛心都還在。`]); if (hot.length) L.push(['clock', `${who(hot.map((o) => o.id))}快要來拿花了，還差 ${hot.reduce((a, o) => a + short(o), 0)} 朵。`]); const s = cnt('stage').length; if (s && L.length < 3) L.push(['leaf', `${s} 株花又長高了一點。`]);
    }
    if (gift) L.push(['dew', `今天的小禮物：${gift.coins} 枚露水幣，和一顆${zh(gift.id)}的種子。`]); const told = L.length && this.awayMs > 20 * 60e3; if (told) this.ui.away(this.awayMs, L); for (const e of E) if (e.type === 'found') this._found(e, E); else if (e.type === 'secret') this.ui.secret(e.id); this.awayEv = [];
    // 新鮮事排在最後一封：按「去看展示架」走過去以後，才不會又被別的信擋住
    if (old) this.ui.news(Object.values(g.s.shelf.sum).reduce((a, b) => a + b, 0)); if (gift && !told) this.snd.sfx('daily'), this.ui.toast('dew', `今天的小禮物：${gift.coins} 枚露水幣和一顆${zh(gift.id)}種子`); if (!tip.move && g.decors().length) { tip.move = 1; this.ui.toast('hold', `造景小物可以換位置了：${matchMedia('(pointer: coarse)').matches ? '長按再拖曳' : '直接拖曳'}，或點一下打開小吊牌`, 6800); } this.save();
  }
  _found(e, E) { const src = E.find((q) => q.id === e.id && ['omen', 'mutate', 'bloom'].includes(q.type)), how = src && src.type === 'omen' ? `${BY_ID[src.from].zh}的${BY_ID[e.id].vol === 6 ? '祕密' : '特殊綻放'}` : src && src.type === 'mutate' ? '微氣候變異' : BY_ID[e.id].vol === 6 ? '隱藏花朵' : '第一次盛開'; this.fresh.add(e.id); this.ui.found(e.id, e.coins, how); const t = this.game.s.tips; if (!t.full && this.game.count() === SPECIES.length) { t.full = 1; this.ui.full(); } }

  // ---- 畫面大小與畫質 ----
  _tier() { return this.opt.quality === 'auto' ? this.opt.tier || 'high' : this.opt.quality; }
  _quality() { const q = TIER[this._tier()] || TIER.high; return { msaa: q.msaa, dof: q.dof, bloom: q.bloom, shadow: q.shadow }; }
  _resize() {
    const r = this.root.getBoundingClientRect(), W = Math.max(200, Math.round(r.width)), H = Math.max(160, Math.round(r.height)), q = TIER[this._tier()] || TIER.high; let d = Math.min(this.win.devicePixelRatio || 1, q.dpr); d = Math.min(d, Math.sqrt((q.mp * 1e6) / (W * H))); this.W = W; this.H = H; this.eng.setSize(W, H, d); const c = this.world.cam; c.aspect = W / H; c.updateProjectionMatrix(); this.world.rig.low = H < 430; this.ui.size(W, H); this.wake(1);
  }
  _applyQuality() { if (this.eng.setQuality(this._quality())) this.world.dirty(0); this._resize(); this._detail(this.level); }
  // 跟不上時自動降一級；不自動升，免得忽快忽慢。cap 是這一格的更新率上限，靜置時的格子本來就比較長
  _measure(ms, cap) {
    if (this.opt.quality !== 'auto' || cap < 30 || this.win.document.hidden || performance.now() - this.t0 < 2000) return; if (ms > 400) { if ((this.msBig = (this.msBig || 0) + 1) < 3) return; } else this.msBig = 0; if (cap < 60) ms *= 0.72; ms = Math.min(ms, 500);
    this.ms = this.ms ? lerp(this.ms, ms, 0.08) : ms; this.msT = (this.msT || 0) + ms; this.msN = (this.msN || 0) + 1; const k = ORDER.indexOf(this._tier()); if (k < 1 || this.msN < 6 || this.msT < 2200 || this.ms < (k === 2 ? 25 : 38)) return; this.ms = this.msT = this.msN = this.msBig = 0; this.t0 = performance.now(); this.opt.tier = ORDER[k - 1]; this._saveOpt(); this._applyQuality();
  }
  _detail(lv) { const q = TIER[this._tier()] || TIER.high; this.world.shelf.detail(lv === 'shelf', this._tier() === 'low'); this.world.plants.setDetail((c, i) => (lv === 'house') === (c.zone !== 'out') ? (lv === 'beds' || lv === 'house' ? q.near : q.far) : Math.min(this.world.plants.detail[i], q.near)); }
  setOpt(k, v) { this.opt[k] = v; this._saveOpt(); if (k === 'quality') { if (v === 'auto') { this.opt.tier = 'high'; this.ms = this.msT = this.msN = this.msBig = 0; this.t0 = performance.now(); } this._applyQuality(); } if (k === 'calm') this.world.rig.calm = v; if (k === 'music' || k === 'amb') this.snd.setVol(k, v); this.ui.drawSet(); this._title(); }
  _saveOpt() { store.set(KEY_OPT, this.opt); }

  // ---- 每一格畫面 ----
  wake(sec = 3) { this.awake = Math.max(this.awake || 0, performance.now() + sec * 1000); }
  tick(now) {
    this.raf = this.win.requestAnimationFrame(this.tick); this.beat++; if (this.still) { this.still = false; this._hush(); } const q = TIER[this._tier()] || TIER.high, idle = now - this.lastInput, rig = this.world.rig, live = rig.moving || this.drag || this.hand.h || now < (this.awake || 0) || this.world.fx.cans.length, cap = live ? q.fps[0] : idle < 40000 ? q.fps[1] : q.fps[2], dt = (now - this.last) / 1000; if (cap < 60 && dt < 1 / cap - 0.004) return; this.last = now; if (this._cap === cap) this._measure(dt * 1000, cap); this._cap = cap; const d = Math.min(dt, 0.1); U.uTime.value += d;
    this.secT = (this.secT || 0) + d; if (this.secT > (this.demo ? 0.2 : 1)) { this.secT = 0; this._second(); } this._soil(d); const w = this.world; this._offset(d); this.hand.tick(d); w.update(d); w.render(); this.ui.frame(); if (rig.busy !== this._bz) { this._bz = rig.busy; this.ui.draw(); }
    if (rig.moving) { const k = this.stopIndex(this.level); if (k !== this._st) { this._st = k; this.ui.draw(); } }
  }
  // 面板打開時，把畫面中心移到沒被遮住的那一塊
  _offset(d) {
    const c = this.world.cam, u = this.ui, o = (this.off ||= [0, 0]), small = u.sz === 's', card = u.cardI !== null && u.card, up = this.level === 'sky' && u.sc, shelf = this.level === 'shelf' && !this.busy && (u.vc || u.oe), bench = this.level === 'table' && !this.busy && u.bn, to = bench ? (u.sheet ? [0, (this.H - bench.offsetTop) / 2] : [(this.W - bench.offsetLeft) / 2, 0]) : shelf ? this._beside(shelf, o) : up ? [0, Math.max(0, (u.sc.offsetHeight + 16 - (small ? 58 : 66)) / 2 - (this.H / c.fov) * 4.6)] : u.tagG && u.tag ? (u.tag.classList.contains('flat') ? [0, u.tag.offsetHeight * 0.42] : this.H < 430 && this.W >= 360 ? [Math.min(170, this.W * 0.25), -10] : [Math.min(150, this.W * 0.11), 0]) : card ? (small ? [0, (this.H - u.card.offsetTop) / 2] : [(this.W - u.card.offsetLeft) / 2, 0]) : u.climW ? [Math.min(128, this.W * 0.12), 0] : [0, 0], k = 1 - Math.exp(-d * 4); let on = false;
    for (let i = 0; i < 2; i++) { o[i] += (to[i] - o[i]) * k; if (Math.abs(o[i]) > 0.5 || to[i]) on = true; else o[i] = 0; } if (on) c.setViewOffset(this.W, this.H, o[0], o[1], this.W, this.H); else if (c.view && c.view.enabled) c.clearViewOffset();
  }
  // 花架前打開小卡時：旁邊放得下就不動，放不下就讓花架往左讓；卡片貼著下緣的時候往上讓
  _beside(c, o) { const u = this.ui, w = c.offsetWidth; if (this.H >= 430 && c.classList.contains('flat')) return [0, Math.min(this.H * 0.14, c.offsetHeight * 0.24)]; if (!u.shX || (c === u.oe && this.H >= 430)) return [0, 0]; const l = u.shX[0] + o[0], r = this.W - u.shX[1] - o[0]; return [clamp(w + (this.H < 430 ? 22 : 40) - r, 0, Math.max(0, l - 8)), 0]; }
  // 每秒整理一次：時間前進、事件、天氣
  _second() { if (this.greeted && this.game.s.order.some((o) => o.z)) this._back(); const g = this.game, now = this.now(), c = this.ui.tagG && g.s.guest.cur.find((q) => q.id === this.ui.tagG); if (c) c.until = Math.max(c.until, now + (this.demo ? DEMO_SPEED : 1) * 15e3); if (now - g.s.last > (this.demo ? DEMO_SPEED : 1) * 9e4) this._catch(now); else g.tick(now); this._listen(); this._events(g.drain()); this._sync(true); this.ui.draw(); this.snd.env({ ...this.skyNow(), lv: this.level, yaw: this.world.rig.yaw, mist: g.s.clim.mist }); this._title(); if (g.dirty && performance.now() - (this.saveT || 0) > 8000) this.save(); if (g.s.sky.weather === 'auto' || g.s.sky.phase === 'auto') this.ui.panel === 'sky' && this._skyKey !== JSON.stringify(g.sky()) && this.ui.drawSky(); this._skyKey = JSON.stringify(g.sky()); this.root.classList.toggle('zen', performance.now() - this.lastInput > 50000 && !this.ui.open && !this.mode); }
  // 配樂真的在播的時候，記下一共聽了多久
  _listen() { const t = performance.now(), d = (t - (this.songT || t)) / 1000; this.songT = t; if (this.snd.playing) this.game.listen(Math.min(d, 30)); }
  // 把遊戲狀態放進花園
  _sync(anim) {
    const g = this.game, s = g.s, w = this.world, sky = this.skyNow(); w.env.set(sky, !anim); w.setClimate(s.clim, !anim); s.cells.forEach((c, i) => { if (c) { const st = R.stageOf(c.g); w.plants.set(i, { id: c.id, stage: st, seed: c.k, prog: st === 4 ? 1 : (c.g - st * 0.25) * 4 }, anim); } else if (w.plants.slots[i].cur) w.plants.set(i, null, anim); w.fx.dew.want[i] = g.dewReady(i); });
    w.fx.setLinks(g.links()); w.fx.setPods(s.pods); this._lawn(anim); this._shelf(anim); this._bench(anim); this._guests(anim); w.sky.sync(s.star, anim);
    const out = Math.max({ rain: 0.75, fog: 0.6 }[sky.weather] || 0, sky.phase === 'dawn' ? 0.8 : 0), inn = { dry: 0, moist: 0.3, fog: 0.85 }[s.clim.mist]; for (let i = 0; i < CELLS.length; i++) w.fx.dew.wet[i] = Math.max(i < 32 ? out : inn, clamp((s.wet[i] - 0.82) / 0.14)); if (!anim) this.soilK.fill(-1);
  }
  // 草地上的造景和花束。正拿在手上的那一件先不動它
  _lawn(anim) { const D = this.world.decor, L = this.game.things(), hold = this.hand.id, keep = new Set(L.map((d) => d.id)); for (const d of L) { if (d.bq) this._model(d.bq); if (d.id !== hold) D.put(d.id, d.x, d.z, facing(d.x, d.z, d.turn), anim); } for (const id of [...D.items.keys()]) if (!keep.has(id) && id !== hold) { D.drop(id, anim); D.forget(id); } }
  // 花束擺到草地上之前，先登記它的模型
  _model(b) { this.world.decor.define(b.k, b.f.join() + b.w + b.r, () => bouquetDef(b)); }
  // 工作桌上擺著哪一束：站在桌前是正在包的，從花園看是還沒包完的那一束，或最近包好、還沒擺出去的
  _bench(anim) { const L = this.game.s.bqt.list; this.world.bench.show(this.ui.onBench(this.level === 'table') || [...L].reverse().find((b) => !b.p) || null, anim); }
  // 來作客的小動物：站在喜歡的那朵花後面，那裡擺了造景就往旁邊讓。造景搬動過才需要重新找位置
  _guests(anim) {
    const g = this.game, S = this.world.guests, W = this.stand, L = g.s.guest.cur.filter((c) => c.id !== W), key = L.map((c) => c.id + c.at).join() + '|' + W + '|' + JSON.stringify([g.s.decor, g.s.lawn, g.s.bqt.list.map((b) => b.p || 0)]); if (this._gk === key) return; this._gk = key; for (const id of [...S.items.keys()]) if (id !== W && !L.some((c) => c.id === id)) S.leave(id, anim);
    if (W && !(S.get(W) || {}).st) { const c = g.s.guest.cur.find((q) => q.id === W), n = S.come(W, STAND.x, STAND.z, STAND.rot, { anim: anim || !!S.get(W), hi: this.shelfG === W, gift: c && c.gift, bq: c && c.bq }); n.st = 1; }
    const O = this.hand.others(null); for (const c of L) { const s = S.get(c.id), me = s && !s.st && s.at === c.at ? [s.x, s.z, GUEST_R] : null; if (me && !O.some(([x, z, r]) => Math.hypot(x - me[0], z - me[1]) < r + GUEST_R - 0.05)) { O.push(me); continue; } const q = CELLS[c.i], a = GUEST_AT(q), p = fit(Math.sin(a) * 7.26, -Math.cos(a) * 7.26, 0, { cx: 0, cz: 0, hx: GUEST_R, hz: GUEST_R }, O); if (!p) continue; O.push([p.x, p.z, GUEST_R]); const n = S.come(c.id, p.x, p.z, facing(p.x, p.z), { anim: anim || !!s, hi: c.hi, gift: c.gift, bq: c.bq, see: q }); n.at = c.at; n.bed = p.bed; }
  }
  // 站在花架旁邊的客人：正在看牠的訂單，或是特地等你回來的那一位
  get stand() { const g = this.game, o = g.orders().find((q) => (q.z || q.x) && !g.s.guest.cur.some((c) => c.id === q.id)); return this.shelfG || (o ? o.id : null); }
  // 展示架上擺的花。走近時是翻到的那一面，從花園看永遠是精選。正在翻面就等它轉完
  _shelf(anim) {
    const g = this.game, S = this.world.shelf, v = this.level === 'shelf' ? this.shelfV : 0; if (S.flipping) return; const L = shelfPage(g.s, v).map((id) => ({ id, on: stock(g.s, id) > 0 })), key = v + L.map((e) => e.id + (e.on ? 1 : 0)).join(); if (key === this._shk) return;
    const dir = !anim || this._shv === v || this._shv === undefined ? 0 : this.flipD || (v > this._shv ? -1 : 1); this._shk = key; this._shv = v; this.flipD = 0; S.show(v, L, { dir, anim });
  }
  _soil(d) { const s = this.game.s.wet, k = 1 - Math.exp(-d * 1.5); for (let i = 0; i < CELLS.length; i++) { const a = this.soilK[i], b = s[i]; if (a === b) continue; const v = a < 0 || Math.abs(a - b) < 0.006 ? b : lerp(a, b, k); if (a < 0 || Math.abs(v - a) > 0.004 || v === b) { this.soilK[i] = v; this.world.soil(i, v); } } }
  refresh() { this.ui.ask = null; this._sync(true); if (this.ui.tag) this.ui._tg = ''; if (this.ui.card) this.ui._cd = ''; this.ui.draw(); }
  here(i) { return this.level === 'house' ? i >= 32 : this.level === 'beds' ? i < 32 : i < 32; }
  _events(E) {
    const w = this.world, big = E.filter((e) => ['bloom', 'omen', 'mutate'].includes(e.type)); for (const e of E) {
      const c = e.i !== undefined ? CELLS[e.i] : null, h = c ? w.plants.height(e.i) : 0, near = c && this.here(e.i) && !this.win.document.hidden;
      if (e.type === 'stage' && near) { w.fx.burst(c.x, c.y + h * 0.7 + 0.05, c.z, 'spark'); this.snd.sfx('grow'); } if (e.type === 'bloom') { if (near) w.fx.burst(c.x, c.y + h + 0.05, c.z, 'petal', [BY_ID[e.id].tone || '#f7c6cf', '#fbe3e4', '#fff3d6']); if (!e.first) this.ui.toast(pic(e.id), `${BY_ID[e.id].zh}盛開了`); this.snd.sfx('bloom'); }
      if (e.type === 'omen' || e.type === 'mutate') { if (near) w.fx.burst(c.x, c.y + 0.2, c.z, 'magic'); if (!e.first) this.ui.toast(pic(e.id), `${BY_ID[e.from].zh}變成了${BY_ID[e.id].zh}`); } if (e.type === 'found') this._found(e, E); if (e.type === 'secret') this.ui.secret(e.id);
      if (e.type === 'pod') { this.ui.toast('pod', e.comp ? `花叢旁冒出了${BY_ID[e.id].zh}的種子莢` : `${R.BED_NAME[e.a >> 3]}結出了新的種子莢`); this.snd.sfx('pod'); } if (e.type === 'nursery') this.ui.toast(pic(e.id), `育苗箱的${BY_ID[e.id].zh}長好了，可以移植了`); if (e.type === 'guest') { const t = this.game.s.tips; this.ui.toast(gpic(e.id), t.guest ? `${GUESTS[e.id].name}來花園作客了` : `有客人來了！點一點${GUESTS[e.id].name}，打聲招呼吧`, 6000, ['gfind', e.id]); t.guest = 1; this.snd.sfx('pod'); this.wake(4); } if (e.type === 'star') this.ui.toast('stars', `夜空的雲散開了一片，看得到${STARS[e.id].name}了`, 6000, ['star', e.id]); if (e.type === 'guestgo' && !e.hi) this.ui.toast(gpic(e.id), `${GUESTS[e.id].name}先回家了，留下一張小卡片${e.coins ? `和 ${e.coins} 枚露水幣` : ''}`, 5200);
      if (e.type === 'soon') { const o = orderOf(this.game, e.id); if (o) { this.ui.toast(gpic(e.id), `${GUESTS[e.id].name}快要來拿花了，還差 ${short(o)} 朵`, 6500, ['order', e.id]); this.snd.sfx('pod'); } } if (e.type === 'late') { this.ui.toast(gpic(e.id), `${GUESTS[e.id].name}先回去了，花來不及湊齊。愛心都還在，下次再來`, 6000); if (this.ui.oc && this.ui.oc.id === e.id) Object.assign(this.ui.oc, { end: {}, i: -1, words: GUESTS[e.id].late }); }
      if (['bloom', 'omen', 'mutate', 'pod', 'secret', 'guest', 'star', 'soon'].includes(e.type) && this.win.document.hidden) this.news++;
    } if (big.length || E.some((e) => e.type === 'pod')) this.wake(3);
  }
  _title() { const n = this.news, th = this.game.thirsty(); this.claude.badge(this.opt.badge && this.win.document.hidden ? n : 0); this.win.document.title = this.opt.badge && this.win.document.hidden && n ? `（${n} 個好消息）紙雕小花園` : this.opt.badge && this.win.document.hidden && th ? '（花口渴了）紙雕小花園' : '紙雕小花園'; }

  // ---- 存檔 ----
  save() { const g = this.game; g.s.tips.fresh = [...this.fresh]; this.saveT = performance.now(); this.savedAt = g.s.at = Date.now(); g.s.sid = this.sid ||= Math.random().toString(36).slice(2); g.dirty = false; const ok = store.set(this.demo ? KEY_DEMO : KEY, g.json()); if (!ok && !this.noStore) { this.noStore = true; setTimeout(() => { if (!this.claude.ready) this.ui.toast('help', '這個視窗不能自動存檔，記得到設定裡備份', 6000); }, this.claude.here ? 9000 : 0); } if (!this.demo) this.claude.later(this.win.document.hidden ? 0 : undefined); }
  // 給雲端同步用：最後一次親手照料的時間、自己的存檔、換成雲端上比較新的那份
  get act() { return (this.demo ? 0 : this.game.s.act) || 0; }
  mine() { return this.demo ? null : this.game.json(); }
  adopt(raw) { let s = null; try { s = JSON.parse(raw); } catch { return; } if (!s || !Array.isArray(s.cells) || !Array.isArray(s.wet)) return; if (this.demo) { store.set(KEY, raw); return; } this.ui.closePanel(); this._swap(s, Date.now()); this.save(); if (Date.now() - (this.adoptAt || 0) > 3e5) this.ui.toast('heart', '接上最新的花園進度了'); this.adoptAt = Date.now(); }
  exportSave() { return 'PG1:' + btoa(unescape(encodeURIComponent(this.game.json()))); }
  importSave(t) { try { const s = JSON.parse(decodeURIComponent(escape(atob(t.trim().replace(/^PG1:/, ''))))); if (!s || !Array.isArray(s.cells) || !s.wet) return false; this._swap(s); this.game.did(); this.save(); return true; } catch { return false; } }
  _swap(s, now = this.now()) { this.setMode(null); this.ui.closeTag(); if (this.ui.cardI !== null) this.ui.closeCard(); this.game = this._game(s, now); this.game.stay = this.demo ? 5 : 1; this._catch(now); this.game.drain(); this.shelfG = null; this._shk = ''; this.ui.resetBench(); this.world.rig.tside = 0; this.fresh = new Set(this.game.s.tips.fresh || []); this.ui.coinsShown = null; this._gk = ''; this._sync(true); this.ui.draw(); this._detail(this.level); }
  reset() { store.del(this.demo ? KEY_DEMO : KEY); this.ui.nextLetter(); this.ui.closePanel(); this._swap(null); this.game.s.tips.hello = 1; this.game.did(); this.save(); this.ui.toast('seed', '新的花園準備好了'); }
  // 試玩花園：時間快 240 倍，存檔分開放
  toggleDemo() {
    this.save(); this.ui.closePanel(); if (this.demo) { this.demo = null; this._swap(store.get(KEY), Date.now()); this.ui.toast('back', '回到自己的花園了'); return; } const s = store.get(KEY_DEMO); this.demo = { t0: Date.now(), at: s ? s.last : Date.now() }; this._swap(s); if (!s) { const g = this.game.s; g.coins = 3000; g.tips.hello = 1; for (const x of SPECIES) if (x.vol === 1) g.seeds[x.id] = 4; for (const id of ['ranunculus', 'delphinium', 'peony', 'iris', 'anemone', 'bluebell', 'dahlia', 'foxglove', 'camellia', 'gypsophila']) g.seeds[id] = 2; const D = ['daisy', 'tulip', 'lavender', 'rose', 'pansy', 'poppy', 'cornflower', 'daffodil', 'cosmos', 'lily', 'hydrangea', 'ranunculus', 'peony', 'anemone', 'gypsophila', 'camellia']; D.forEach((id, i) => { g.shelf.n[id] = g.shelf.sum[id] = 1 + (i % 4); }); }
    this.save(); this.ui.draw(); this.ui.toast('clock', '試玩花園：1 分鐘等於 4 小時', 5200);
  }

  // ---- 走動 ----
  stopIndex(lv) { const S = STOPS[lv], y = this.world.rig.tr ? this.world.rig.tr.yaw : this.world.rig.ty; let b = 0; S.forEach((s, i) => { if (Math.abs(s - y) < Math.abs(S[b] - y)) b = i; }); return b; }
  go(lv, yaw) { const rig = this.world.rig; if (rig.busy || lv === rig.level) return; this.ui.closeTag(); if (this.ui.cardI !== null) this.ui.closeCard(true); this.ui.closePanel(); this.ui.hover(null); if (this.hand.h) this.setMode(null); const up = lv === 'sky' || rig.level === 'sky', from = rig.level; if (!rig.go(lv, yaw)) return; if (from === 'shelf') { this.shelfV = 0; this.shelfG = null; rig.side = rig.tside = 0; this.ui.closeVase(); this.ui.closeOrder(); } if (from === 'table') this.ui.leaveBench(); if ([from, lv].some((k) => k === 'shelf' || k === 'table')) this._sync(true); if (up) { this.world.sky.sel = this.world.sky.band = null; this._sync(true); } this.snd.sfx(lv === 'house' || rig.level === 'house' ? 'door' : 'walk'); this.ui.draw(); }
  step(d) { if (this.busy) return; if (this.level === 'shelf') return this.flip(d); if (this.level === 'table') { this.world.bench.turn((d * TAU) / 8); this.snd.sfx('click'); return this.wake(1.5); } if (this.ui.cardI !== null) this.ui.closeCard(); this.ui.closeTag(); if (this.hand.h) this.hand.follow(); if (this.world.rig.step(d)) { this.snd.sfx('walk'); this.ui.draw(); } }
  _arrive(lv) { this._detail(lv); const t = this.game.s.tips, then = this.then; this.then = null; if (then) { then(); return this.ui.draw(); } if (lv === 'shelf' && !t.shelf) { t.shelf = 1; this.ui.toast('shelf', '採收的花都在這裡。點一瓶看看，左右翻面是其他輯的花', 6000); } if (lv === 'table' && !t.table) { t.table = 1; this.ui.toast('bouquet', '點花放進花束，挑一張紙和一條緞帶，就能包起來', 6000); } if (lv === 'beds' && !t.beds) { t.beds = 1; this.ui.toast('seed', '點一點泥土就能播種，點花兒看看它的近況', 5200); } if (lv === 'house' && !t.house) { t.house = 1; this.ui.toast('L_star', '側邊的面板可以調燈光、溫度和霧氣', 5200); } if (this.mode && this.mode.type === 'decor') { if (lv === 'beds') this.hand.lift(this.mode.id, 'carry'); else this.setMode(null); } this.ui.draw(); }
  unlook() { this.world.rig.look(null); this.wake(1.5); }
  plantPoint(i, k) { const c = CELLS[i]; return new THREE.Vector3(c.x, c.y + this.world.plants.height(i) * k, c.z); }
  // 造景在畫面上的樣子：x 中線、y 頂端、m 半高的地方、gap 半個寬度再多一點
  thingAt(id) { const s = this.world.decor.get(id); if (!s) return { x: this.W / 2, y: this.H / 2, m: this.H / 2, gap: 46 }; const c = Math.cos(s.rot), n = Math.sin(s.rot), f = s.foot, x = s.x + f.cx * c + f.cz * n, z = s.z - f.cx * n + f.cz * c, v = new THREE.Vector3(), a = this.project(v.set(x, s.y + s.h, z)), b = this.project(v.set(x, s.y + s.h * 0.5, z)), D = Math.hypot(x - this.world.cam.position.x, z - this.world.cam.position.z) || 1, r = ((Math.hypot(f.hx, f.hz) * 0.9) / D / Math.tan((this.world.cam.fov * DEG) / 2)) * (this.H / 2); return { x: a.x, y: a.y, m: b.y, gap: Math.min(this.W * 0.3, r) + 22 }; }
  // 客人在畫面上的樣子（和 thingAt 一樣）
  guestAt(id) { const s = this.world.guests.get(id); if (!s) return { x: this.W / 2, y: this.H / 2, m: this.H / 2, gap: 60 }; const v = new THREE.Vector3(), a = this.project(v.set(s.x, s.h, s.z)), b = this.project(v.set(s.x, SEAT + (s.h - SEAT) * 0.62, s.z)), c = this.world.cam.position, D = Math.hypot(s.x - c.x, s.h * 0.7 - c.y, s.z - c.z) || 1; return { x: a.x, y: a.y, m: b.y, gap: Math.min(this.W * 0.3, (s.r / D / Math.tan((this.world.cam.fov * DEG) / 2)) * (this.H / 2)) + 26 }; }
  tagAt() { const u = this.ui; if (u.tagG) return this.guestAt(u.tagG); if (u.tagD) return this.thingAt(u.tagD); const p = this.project(this.plantPoint(u.tagI, 1)); return { x: p.x, y: p.y, m: p.y, gap: 46 }; }
  project(v) { const p = v.clone().project(this.world.cam); return { x: (p.x * 0.5 + 0.5) * this.W, y: (0.5 - p.y * 0.5) * this.H }; }

  // ---- 照料 ----
  setMode(m) { this.hand.cancel(); this.mode = m; this.ui.closeTag(); if (m && this.ui.cardI !== null) this.ui.closeCard(); if (m) this.ui.closePanel(); if (m && m.type === 'plant' && ['garden', 'shelf', 'table'].includes(this.level)) this.go('beds', this._freeBed()); this.ui.modeBar(); this.ui.draw(); this.root.classList.toggle('watering', !!m && m.type === 'water'); }
  water(i, quiet) {
    const r = this.game.water(i), w = this.world; const skin = this.game.s.skin; if (!r.ok) { if (quiet) return false; w.fx.pour(i, true, skin); this.snd.sfx('no'); this.ui.toast('drop', r.in > 0.05 ? `土壤還很濕潤，大約 ${R.fmtHours(r.in)}後再來澆水吧` : '土壤還很濕潤，再等一下下'); return false; }
    r.cells.forEach((k, n) => setTimeout(() => w.fx.pour(k, false, skin), n * 110)); this.snd.sfx('water'); this.wake(3.5); if (r.om.length) setTimeout(() => { for (const o of r.om) { const c = CELLS[o.i]; w.fx.burst(c.x, c.y + w.plants.height(o.i), c.z, 'magic'); } const c0 = this.game.s.cells[r.om[0].i]; if (c0) this.ui.toast('star', `${BY_ID[c0.id].zh}${r.om[0].sp.vol === 6 ? '好像想起了什麼祕密' : '對現在的天色有了反應'}，再等等看`, 4600); }, 1500); this.refresh(); return true;
  }
  wipe(i) { const r = this.game.wipe(i); if (!r.ok) { this.snd.sfx('no'); this.ui.toast('wipe', r.why === 'shiny' ? `葉片還亮晶晶的，${R.fmtHours(r.in)}後再擦` : '還太小了，等長出葉子再擦'); return; } this.world.fx.wipe(i); this.snd.sfx('wipe'); this.wake(3); this.ui.toast('wipe', '葉片亮晶晶，接下來三小時會長得快一點'); this.refresh(); }
  cut(i) { const c = CELLS[i], id = this.game.s.cells[i].id, h = this.world.plants.height(i), r = this.game.cut(i); if (!r) return; this.world.fx.burst(c.x, c.y + h * 0.85, c.z, 'petal', [BY_ID[id].tone || '#f7c6cf', '#fbe3e4', '#fff3d6']); this.snd.sfx('cut'); this.snd.sfx('coin'); const o = this.game.orders().find((q) => q.want.some((w) => w[0] === id && w[2] < w[1])); this.ui.toast(o ? gpic(o.id) : pic(id), `採收了${BY_ID[id].zh}：${r.coins} 枚露水幣、${r.seeds} 顆種子。${o ? `${GUESTS[o.id].name}正在等這種花` : `架上有 ${r.stock} 朵了`}`, o ? 5200 : 0, o ? ['order', o.id] : undefined); if (r.press) this.ui.pressNews(id, r.press); this.wake(2); this.refresh(); }
  // 訂單裡的一種花：架上有就交給牠，沒有就去準備
  want(id, f) { if (stock(this.game.s, f)) this.serve(id, f); else { this.snd.sfx('tap'); this.way(f); } }
  remove(i) { const c = CELLS[i]; this.ui.ask = null; if (!this.game.remove(i)) return; this.world.fx.burst(c.x, c.y + 0.05, c.z, 'soil'); this.snd.sfx('dig'); this.ui.closeTag(); if (this.ui.cardI !== null) this.ui.closeCard(); this.refresh(); }
  dew(i) { const n = this.game.dew(i); if (!n) return; const p = this.world.fx.dew.cpos[i]; this.world.fx.burst(p.x, p.y, p.z, 'coin'); this.snd.sfx('coin'); this.world.fx.dew.want[i] = false; this.wake(1); this.ui.draw(); }
  pick(key) { const q = this.world.fx.pods.get(key), p = q && q.m.position.clone(), r = this.game.pick(key); if (!r) return; if (p) this.world.fx.burst(p.x, p.y + 0.08, p.z, 'magic'); this.snd.sfx('pod'); this.ui.toast(pic(r.id), r.first ? `得到新品種「${BY_ID[r.id].zh}」的種子，種下去看看吧` : `得到 1 顆${BY_ID[r.id].zh}種子`, r.first ? 5200 : 0); this.wake(2); this.refresh(); }
  _plant(i, id) { if (!this.game.plant(i, id)) return false; const c = CELLS[i]; this.world.fx.burst(c.x, c.y + 0.03, c.z, 'soil'); this.snd.sfx('plant'); this.wake(2); const s = this.game.status(i), zh = nameOf(this.game, id); this.ui.toast(zh === BY_ID[id].zh ? pic(id) : 'seed', s.thirsty ? `種下${zh}了，土有點乾，記得澆水` : `種下${zh}了，約 ${R.fmtHours(s.toBloom)}後盛開`); return true; }
  chooseSeed(id, target) { if (target !== null && target !== undefined) { this.ui.closePanel(); if (this._plant(target, id)) this.refresh(); return; } this.setMode({ type: 'plant', id }); }
  buySeed(id, target) { if (!this.game.buySeed(id)) { this.snd.sfx('no'); this.ui.toast('dew', '露水幣不夠。收集花上的金色露水，或採收盛開的花'); return; } this.snd.sfx('coin'); if (target !== null && target !== undefined) { this.ui.closePanel(); if (this._plant(target, id)) this.refresh(); return; } this.ui.toast(pic(id), `買了一包${BY_ID[id].zh}種子`); this.ui.drawSeeds(); this.ui.draw(); }
  buyDecor(id) { if (!this.game.buyDecor(id)) return; this.snd.sfx('coin'); if (this.game.lawnFull) { this.ui.toast(dpic(id), `買好${R.DECOR[id].name}了。草地已經擺滿 ${R.DECOR_N} 件，收起一件就能換它上場`, 5200); this.ui.drawDecor(); this.ui.draw(); return; } this.carryDecor(id); }
  // 造景或花束的名字和小圖
  thingName(id) { const b = bouquet(this.game, id); return b ? bqName(b) : R.DECOR[id].name; }
  thingPic(id) { const b = bouquet(this.game, id); return b ? this.world.photo(b) : dpic(id); }
  // 拿起一件造景或一束花。stay：留在原來的視角（從吊牌拿起來的時候），不然就走到花圃近景
  carryDecor(id, stay) {
    const g = this.game, lv = this.level, b = bouquet(g, id); if (!g.thing(id) && (b ? placed(g.s).length >= OUT_MAX : g.lawnFull)) { this.snd.sfx('no'); this.ui.toast(b ? 'bouquet' : 'decor', b ? `草地上已經擺了 ${OUT_MAX} 束花，先收回一束再擺吧` : `草地上已經擺了 ${R.DECOR_N} 件，先收起一件再擺吧`); return; } if (this.busy) return;
    if (b) this._model(b); this.setMode({ type: 'decor', id }); const yaw = this.hand.bedYaw(id), rig = this.world.rig; if (lv !== 'beds' && !(stay && lv === 'garden')) return this.go('beds', yaw); if (lv === 'beds' && yaw !== undefined && !stay) rig.ty = yaw; this.hand.lift(id, 'carry');
  }
  // 轉 45 度，原地輕輕跳一下
  turnDecor(id) { const g = this.game, d = g.thing(id); if (!d) return; const t = Math.atan2(Math.sin(d.turn + TURN), Math.cos(d.turn + TURN)), q = fit(d.x, d.z, t, this.world.decor.foot(id), this.hand.others(id)); if (!q || !g.putThing(id, q.x, q.z, t)) return; this.snd.sfx('click'); this.wake(2); this.refresh(); }
  storeDecor(id) { if (this.hand.id === id) this.setMode(null); if (!this.game.storeThing(id)) return; this.snd.sfx('paper'); this.wake(1); if (!this.ui.panel) this.ui.toast(this.thingPic(id), bouquet(this.game, id) ? `${this.thingName(id)}收回工作桌了，在「我的花束」裡隨時能再擺出來` : `${this.thingName(id)}收好了，在「造景小物」裡隨時能再擺出來`); this.ui.closeTag(); this._sync(true); this.ui.drawDecor(); this.ui.draw(); }
  // 造景落地：揚起幾片葉子
  _landed(s) { if (s.byHand) { this.world.fx.burst(s.x, 0.06, s.z, 'leaf'); this.world.fx.burst(s.x, Math.min(0.9, s.h * 0.6), s.z, 'spark'); this.snd.sfx('plant'); } this.wake(1.6); }
  // 換水壺的外觀：先把模型摺好，第一次澆水才不會頓
  _wear(id) { this.snd.sfx('found'); this.world.fx.warm(id); this.ui.toast(cpic(id), `換上${R.SKIN[id].name}了：${R.SKIN[id].desc}`, 4600); this.ui.drawDecor(); this.ui.draw(); }
  buySkin(id) { if (this.game.buySkin(id)) this._wear(id); }
  setSkin(id) { if (this.game.setSkin(id)) this._wear(id); }
  buyCan() { if (!this.game.buyCan()) return; this.snd.sfx('found'); this.ui.toast(this.ui.can, `換上${R.CAN[this.game.s.can].name}了：${R.CAN[this.game.s.can].desc}`); this.ui.drawDecor(); this.ui.draw(); }
  setSky(o) { this.game.setSky(o); this._sync(true); this.wake(3.5); this.ui.drawSky(); this.ui.draw(); }
  setClimate(o) { this.game.setClimate(o); this.world.setClimate(this.game.s.clim); this.snd.sfx(o.mist ? 'mist' : 'click'); this.wake(3); this.ui.draw(); this._sync(true); }
  toggleSound() { const on = this.snd.toggle(); this.ui.sound(on); this._second(); }
  // 從曲目裡點一首：聲音或配樂關著就順便打開
  pickSong(n) { if (this.opt.music <= 0) this.setOpt('music', 0.6); this.snd.pick(n); if (!this.snd.on) this.toggleSound(); }

  // ---- 客人 ----
  // 走到客人面前。第一次點是打招呼，再點一次會換一句話
  meet(id) {
    const S = this.world.guests, s = S.get(id), g = this.game, u = this.ui, c = g.s.guest.cur.find((q) => q.id === id); if (!s || this.busy) return; if (this.level === 'shelf' && u.oc && u.oc.id === id) { if (!u.oc.end) { u.oc.i++; S.say(id); this.snd.sfx('grow'); this.wake(2); u.drawOrder(); } return; } if (!c || this.level === 'shelf') return this.order(id); if (this.mode) this.setMode(null); const again = u.tagG === id, r = g.greet(id), o = g.ask(id), G = GUESTS[id]; u.openGuest(id, again ? u.sayI + 1 : g.s.guest.seen[id].v - 1, !again && o ? (o.want.some((q) => q[2]) ? G.part : G.ask) : undefined); S.face(id); S.say(id); if (!again) { const y = lerp(0.98, 1.16, clamp((s.h - 0.85) / 0.3)), far = lerp((s.h - 0.13) / 0.62, 1.5, 0.35); this.world.rig.visit([s.x, (s.h + 0.27) / 2, s.z], 0.4, y, far, this.world.clear(s, y, far)); } this.snd.sfx(r ? 'bloom' : 'grow'); this.wake(4); if (r) { S.greet(id); this._gift(id, r); } if (o) { this._shelf(true); this.ui.draw(); }
  }
  // 到花架看牠的訂單：牠會走過來，站在花架旁邊
  order(id) {
    if (this.busy) return; const rig = this.world.rig; if (!orderOf(this.game, id)) return; this.ui.closePanel(); if (this.mode) this.setMode(null); if (this.level === 'shelf') return this._order(id); this.shelfG = id; this.shelfV = 0; rig.side = rig.tside = 1; this.then = () => this._order(id); this.go('shelf');
  }
  _order(id) {
    const g = this.game, S = this.world.guests, o = orderOf(g, id), G = GUESTS[id], rig = this.world.rig; if (!o) { this.shelfG = null; rig.tside = 0; return; } const some = o.want.some((q) => q[2]), again = o.seen; o.seen = 1; if (this.shelfV) this.flip(0, 0); this.shelfG = id; rig.tz = 0; rig.tside = 1; this._sync(true); const s = S.get(id); if (s) s.hi = true; S.face(id); S.say(id); this.ui.openOrder(id, some ? G.part : again && !readyOf(g, o) ? G.wait : G.ask); this.snd.sfx('grow'); this.wake(4);
  }
  // 收起訂單卡，回到花架正面；客人走回原來的地方
  shelfAway() { this.shelfG = null; this.world.rig.tside = 0; this.world.guests.face(null); this._guests(true); this.wake(3); }
  // 從花架上拿花給牠。f 指定哪一種，不指定就把能給的都給牠
  serve(id, f) {
    const g = this.game, w = this.world, u = this.ui, G = GUESTS[id], r = g.serve(id, f); if (!r) return this.snd.sfx('no'); const petal = (q) => [BY_ID[q].tone || '#f7c6cf', '#fbe3e4', '#fff3d6'];
    if (this.level === 'shelf') for (const [q] of r.got) { const p = w.shelf.at(w.shelf.front.L.findIndex((e) => e && e.id === q), 0.9); if (p) w.fx.burst(p.x, p.y, p.z, 'petal', petal(q)); }
    w.guests.thank(id, r.got[r.got.length - 1][0]); w.guests.say(id); this.snd.sfx('cut'); this.snd.sfx(r.done ? 'bloom' : 'coin'); this.wake(5); if (u.oc && u.oc.id === id) { u.oc.i = -1; u.oc.words = r.done ? G.thanks : G.part; if (r.done) u.oc.end = r; } if (u.tagG === id) { u.words = r.done ? G.thanks : G.part; if (r.done) u.gEnd = { id, ...r }; }
    u.toast(r.done ? 'heart' : 'dew', r.done ? `${G.name}要的花湊齊了：＋${r.coins} 枚露水幣、＋${r.hearts} 顆心` : `${G.name}先收下了，回送 ${r.coins} 枚露水幣`, 4200); this.refresh(); this._gift(id, r);
  }
  // 想要更多這種花，現在能做什麼：採收開好的、看看快開的、播種、買種子，都不行就翻圖鑑
  wayTo(f, miss = 1) {
    const g = this.game, s = g.s, sp = BY_ID[f], at = s.cells.map((c, i) => [c, i]).filter(([c, i]) => c && c.id === f && R.zoneOf(i) !== 'nursery').map(([c, i]) => ({ i, on: c.g >= 1, ...g.status(i) })).sort((a, b) => a.toBloom - b.toBloom), zh = sp.zh, a = at[0]; if (a && a.on) return { k: 'see', i: a.i, icon: 'cut', text: `去採${zh}`, note: '花園裡開好了，採收就有' };
    const note = a ? (a.thirsty ? `種了 ${at.length} 株，土乾了在休息` : `種了 ${at.length} 株，約 ${R.fmtHours(a.toBloom)}後開`) : ''; if (at.length < miss || !a) { if (s.seeds[f]) return { k: 'plant', icon: 'seed', text: `去種${zh}`, note }; if (sp.vol === 1 && s.coins >= sp.price) return { k: 'buy', icon: 'dew', text: `買${zh}種子 ${sp.price}`, note }; }
    return a ? { k: 'see', i: a.i, icon: 'eye', text: `去看${zh}`, note } : { k: 'book', icon: 'book', text: '怎麼遇見', note: '' };
  }
  way(f) {
    const o = this.ui.oc && orderOf(this.game, this.ui.oc.id), q = o && o.want.find((w) => w[0] === f), w = this.wayTo(f, q ? q[1] - q[2] - stock(this.game.s, f) : 1); if (this.busy) return; if (w.k === 'book') return this.ui.openBook(f); this.ui.closePanel(); if (w.k === 'see') return this.visit(w.i); if (this._freeBed() === null) return this.ui.toast('bed', '花圃都種滿了，先空出一格泥土', 4200);
    if (w.k === 'buy') { if (!this.game.buySeed(f)) return; this.snd.sfx('coin'); } this.setMode({ type: 'plant', id: f });
  }
  // 還有空位的花圃在哪個方向，都種滿了就是 null
  _freeBed() { const C = this.game.s.cells, L = [1, 2, 0, 3].filter((b) => C.slice(b * 8, b * 8 + 8).some((c) => !c)); return L.length ? BED_ANG[L[0]] : null; }
  // 走到某一株花面前
  visit(i) {
    const lv = i < 32 ? 'beds' : 'house', rig = this.world.rig, yaw = i < 32 ? BED_ANG[i >> 3] : { table: 0, shelf: -90, basket: 90, nursery: 90 }[R.zoneOf(i)] * DEG, f = () => { rig.ty = yaw; if (this.ui.cardI !== i && this.ui.tagI !== i) this.tap({ type: 'cell', i }); }; this.ui.closePanel(); if (this.level === lv) return f(); this.then = f; this.go(lv, i < 32 ? yaw : undefined);
  }
  // 展示架翻面：d 往前或往後翻一面，to 直接翻到某一面
  flip(d, to) { const v = to ?? (this.shelfV + d + PAGE_N) % PAGE_N; if (this.busy || this.level !== 'shelf' || v === this.shelfV) return; if (this.ui.oc && v) this.ui.closeOrder(); this.flipD = d ? -d : v > this.shelfV ? -1 : 1; this.shelfV = v; this.world.rig.tz = 0; this.ui.closeVase(); this.ui.hover(null); this._shelf(true); this.snd.sfx('door'); this.wake(2); this.ui.draw(); }
  // 點一瓶花：正在看訂單時就把牠要的花交給牠，平常打開小卡
  vase(id) {
    const S = this.world.shelf, i = S.front.L.findIndex((e) => e && e.id === id), u = this.ui, g = this.game; if (i < 0) return; S.hop(i); this.wake(1); if (!u.oc) return u.openVase(id); const o = orderOf(g, u.oc.id); if (!o) return u.closeOrder(); const q = o.want.find((w) => w[0] === id); if (q && q[2] < q[1] && stock(g.s, id)) return this.serve(o.id, id); this.snd.sfx('no'); u.toast(gpic(o.id), q && q[2] < q[1] ? `${BY_ID[id].zh}現在沒有存貨` : `${GUESTS[o.id].name}這次想要的是${o.want.map((w) => BY_ID[w[0]].zh).join('和')}`, 3200);
  }
  // 釘在精選，或把圖釘拿掉
  pinVase(id) { const g = this.game, on = g.s.shelf.pin.includes(id); if (!g.pin(id)) return this.ui.toast('pin', '精選的 24 個位子都釘滿了，先拿掉一支圖釘', 4000); this.ui.toast('pin', on ? `${BY_ID[id].zh}的圖釘拿掉了` : `${BY_ID[id].zh}會一直擺在精選`); this.refresh(); }
  _gift(id, r) { if (r.seed) setTimeout(() => { this.ui.guestSeed(id, r.first); this.save(); }, 1500); this.ui.draw(); }
  // 去找牠：在花房裡就先走出來
  findGuest(id) { if (!this.world.guests.get(id) || this.busy) return; this.ui.closePanel(); if (this.level !== 'house') return this.meet(id); this.then = () => this.meet(id); this.go('garden'); }

  // ---- 花束 ----
  // 點工作桌上的東西：紙和緞帶直接換上，花束轉一圈，押花書翻開來看
  _desk(h) { const u = this.ui, B = this.world.bench; if (!h) return u.panel && u.closePanel(); if (h.type === 'paper') return u.act('bq-wrap', h.v); if (h.type === 'ribbon') return u.act('bq-rib', h.v); if (h.type === 'press') { B.hop(); this.wake(1); return u.act('press'); } B.twirl(); this.snd.sfx('grow'); this.wake(3); }
  // 從花架上挑一種花，走到工作桌前
  toBench(f) { if (this.busy) return; this.ui.closePanel(); this.ui.benchPick(f); if (this.level !== 'table') this.go('table'); }
  // 包起來
  wrap() {
    const u = this.ui, q = u.bq, B = this.world.bench, r = this.game.wrap(q.f, q.w, q.r); if (!r) { this.snd.sfx('no'); return this._sync(true); } const c = r.b.f.map((f) => BY_ID[f].tone || '#f7c6cf'); u.wrapped(r); this._sync(true); B.twirl();
    for (const [x, y, k] of [[-0.12, 0.35, 'petal'], [0.12, 0.42, 'petal'], [0, 0.5, r.b.name ? 'magic' : 'spark']]) { const p = B.at(x, 0.745 + y, 0.08); this.world.fx.burst(p.x, p.y, p.z, k, k === 'petal' ? [...c.slice(0, 2), '#fff3d6'] : undefined); } this.snd.sfx(r.b.name ? 'bloom' : 'paper'); this.snd.sfx('grow'); this.wake(4); this.refresh(); this.save(); if (r.first) setTimeout(() => u.named(r), 1100);
  }
  // 拆開：花都回到架上
  unwrap(k) { const b = this.game.unwrap(k); if (!b) return; this.snd.sfx('paper'); this.ui.toast('bouquet', `${bqName(b)}拆開了，${b.f.length} 朵花都回到架上`); this.wake(2); this.refresh(); }
  // 把花束送給正在花園裡的客人：先走到牠面前，再拿給牠
  bestow(k, id) {
    const g = this.game, u = this.ui, S = this.world.guests; if (this.busy || !bouquet(g, k) || !g.s.guest.cur.some((c) => c.id === id && !c.bq)) return; if (!['garden', 'beds'].includes(this.level)) { this.then = () => this.bestow(k, id); return this.go('garden'); } if (u.tagG !== id && S.get(id)) { this.meet(id); return setTimeout(() => { if (u.tagG === id) this.bestow(k, id); }, 1300); }
    const r = g.gift(k, id), G = GUESTS[id]; if (!r) return; S.thank(id, r.b.f[0], r.b); S.say(id); this.snd.sfx('cut'); this.snd.sfx('bloom'); this.wake(5); u.words = G.bq; u.gPick = false; u.gEnd = { id, coins: r.coins, hearts: 1, bq: 1 }; u.toast('heart', `${G.name}收下了${bqName(r.b)}：＋${r.coins} 枚露水幣、＋1 顆心`, 4600); this.refresh(); this._gift(id, r);
  }

  // ---- 星空 ----
  // 抬頭看星空。id 是想看的星座，沒有指定就看離現在最近、還沒連好的那一個。在花房裡就先走出來
  stargaze(id) {
    const g = this.game, rig = this.world.rig; if (this.busy) return; this.ui.closePanel(); if (!id) { const L = ready(g); id = L.length ? L.sort((a, b) => Math.abs(AZ[a] * DEG - rig.ty) - Math.abs(AZ[b] * DEG - rig.ty))[0] : null; } const yaw = id ? AZ[id] * DEG : rig.mem.sky;
    if (this.level === 'sky') { rig.ty = yaw; this.world.sky.sel = null; this.wake(2); return this.ui.draw(); } if (this.level === 'house') { this.then = () => this.stargaze(id); return this.go('garden'); } if (this.mode) this.setMode(null); this.go('sky', yaw);
  }
  // 把兩顆星星連起來，沒有這條線就回傳 false。drag：拉著線經過別的星星不算錯
  _link(id, a, b, drag) {
    const S = this.world.sky, r = this.game.link(id, a, b); if (!r) { if (!drag) { S.fall(id, a, b); this.snd.sfx('fall'); this.wake(1.5); } return false; } if (r.old) return true; S.join(id, r.k, a); this.snd.sfx('link' + Math.min(12, r.n - 1)); this.wake(4); this.ui.draw(); if (r.done) this._lit(id); return true;
  }
  _lit(id) { const S = this.world.sky; S.sel = S.band = null; setTimeout(() => { S.finish(id); this.snd.sfx('figure'); this.wake(7); }, 450); setTimeout(() => { this.ui.starSeed(id); if (this.ui.starN === STAR_N) { S.shower = 9; this.ui.allStars(); } this.save(); }, 3300); }
  // 點星星：先選一顆，再點下一顆。連不起來就換成選那一顆
  _star({ id, i }) { const S = this.world.sky, s = S.sel; this.world.rig.ty = AZ[id] * DEG; this.wake(2); if (s && s.id === id && s.i === i) { S.sel = null; return; } S.sel = { id, i }; if (!s || s.id !== id) return this.snd.sfx('coin'); this._link(id, s.i, i); if (this.game.s.star.done[id]) S.sel = null; }
  // 拉著線走：碰到能連的星星就連起來，從那裡繼續
  _pull(q, x, y) {
    const S = this.world.sky, h = this.picker.at(x, y, this.W, this.H, { touch: this.finger }), at = h && h.type === 'star' && h.id === q.id && h.i !== q.i ? h.i : null; if (at !== null && this._link(q.id, q.i, at, true)) { q.i = at; if (this.game.s.star.done[q.id]) { S.sel = S.band = null; return false; } } S.sel = { id: q.id, i: q.i }; S.hov = h && h.type === 'star' ? h : null; q.over = at; S.band = { a: S.star(q.id, q.i), b: at !== null && at !== q.i ? S.star(q.id, at) : S.spot(q.id, x, y, this.W, this.H) }; this.wake(1); return true;
  }
  _drop(q) { const S = this.world.sky; if (S.band && q.over !== q.i) { S.fall(q.id, q.i, S.band.b); if (q.over !== null && q.over !== undefined) this.snd.sfx('fall'); } S.sel = S.band = null; this.wake(1.5); }
  starHint() { const S = this.world.sky, id = SKY_ORDER[this.stopIndex('sky')], k = missing(this.game, id, S.sel && S.sel.id === id ? S.sel.i : -1); if (k === undefined) return; S.hint(id, k); this.snd.sfx('grow'); this.wake(5); }
  // 對流星許願
  _wish() { if (!this.world.sky.catch()) return; const r = this.game.wish(); this.snd.sfx('wish'); this.wake(4); this.ui.toast(r.seed ? pic(r.seed) : 'star', r.seed ? `願望收到了。流星掉下 1 顆${BY_ID[r.seed].zh}種子` : r.coins ? `願望收到了。流星留下 ${r.coins} 枚露水幣` : ['願望收到了，慢慢來，它會走到的', '流星聽見了，帶著願望飛遠了', '這個願望，夜空幫你收好了'][Math.floor(Math.random() * 3)], 4200); this.ui.draw(); }

  // 摸摸造景：動一動、冒出一點星光，旁邊出現小吊牌
  poke(id) { const s = this.world.decor.get(id), d = R.DECOR[id] || { cat: 'tea' }; if (!s) return; this.world.decor.poke(id); this.world.fx.burst(s.x, Math.min(1.3, s.h * 0.7), s.z, d.cat === 'animal' || d.cat === 'tea' ? 'heart' : d.cat === 'water' ? 'coin' : 'spark'); this.snd.sfx(POKE[d.cat]); this.wake(3.6); if (this.mode) return; if (this.ui.cardI !== null) this.ui.closeCard(); if (this.ui.tagD === id) this.ui.closeTag(); else this.ui.openThing(id); }

  // 點到東西時該做什麼
  tap(h) {
    const g = this.game, m = this.mode; if (h && h.type === 'guest') return this.meet(h.id); if (this.level === 'shelf') { const e = h && this.world.shelf.front.L[h.i]; if (e) return this.vase(e.id); if (this.ui.vc) return this.ui.closeVase(); if (h) this.ui.toast('shelf', '這一瓶還空著，採收的花會插在這裡'); return; } if (this.level === 'table') return this._desk(h); if (this.ui.tagG) return this.ui.closeTag(); if (this.level === 'sky' && (!h || h.type !== 'star')) this.world.sky.sel = null; if (!h) { if (this.ui.cardI !== null) this.ui.closeCard(); else if (this.ui.tagI !== null) this.ui.closeTag(); else if (this.ui.panel && this.ui.panel !== 'book') this.ui.closePanel(); return; }
    if (h.type === 'star') return this._star(h); if (h.type === 'meteor') return this._wish(); if (h.type === 'figure') { this.world.sky.poke(h.id); this.world.rig.ty = AZ[h.id] * DEG; this.snd.sfx('bloom'); this.wake(3); return this.ui.draw(); } if (h.type === 'veil') { this.world.rig.ty = AZ[h.id] * DEG; this.snd.sfx('paper'); this.wake(2); return this.ui.draw(); }
    if (h.type === 'cat') { this.world.critters.pet(); this.snd.sfx('purr'); this.wake(3); g.pet(); return; } if (h.type === 'decor') return this.poke(h.id); if (h.type === 'fountain') { this.snd.sfx('splash'); this.wake(2); for (let k = 0; k < 5; k++) this.world.fx.burst(FOUNTAIN[0] + (Math.random() - 0.5), 1.0 + Math.random() * 0.5, FOUNTAIN[2] + (Math.random() - 0.5), 'coin', 1); return; } if (h.type === 'door') return this.go('house'); if (h.type === 'shelf' || h.type === 'table') return this.go(h.type); if (h.type === 'sign') return this.go('beds', BED_ANG[1]); if (h.type === 'bed') return this.go('beds', BED_ANG[h.b]); if (h.type === 'dew') return this.dew(h.i); if (h.type === 'pod') return this.pick(h.key);
    const i = h.i, c = g.s.cells[i]; if (m && m.type === 'water') { this.water(i); return; }
    if (m && m.type === 'plant') { if (c) return this.ui.toast('seed', '這裡已經有花了，找一格空的泥土'); if (this._plant(i, m.id)) { if (!g.s.seeds[m.id]) this.setMode(null); else this.ui.modeBar(); this.refresh(); } return; }
    if (m && m.type === 'move') { if (c && i !== m.from) return this.ui.toast('move', '這裡已經有花了，找一格空的泥土'); if (g.move(m.from, i)) { const q = CELLS[i]; this.world.fx.burst(q.x, q.y + 0.04, q.z, 'soil'); this.snd.sfx('dig'); } this.setMode(null); this.refresh(); return; }
    if (!c) { this.ui.closeTag(); if (this.ui.cardI !== null) return this.ui.closeCard(); return this.ui.openSeeds(i); } if (c.g >= 1) { if (this.ui.cardI === i) return this.ui.closeCard(); this.ui.openCard(i); this.world.rig.look(i, this.world.plants.height(i)); this.wake(2); return; } if (this.ui.cardI !== null) this.ui.closeCard(); if (this.ui.tagI === i) this.ui.closeTag(); else this.ui.openTag(i);
  }
  // 游標旁的小字（空的泥土不提示，只換游標）
  hint(h) {
    if (!h) return null; const g = this.game; if (h.type === 'cell') { const c = g.s.cells[h.i]; if (this.mode && this.mode.type === 'water' && c) { const s = g.status(h.i); return `${nameOf(g, c.id)}・${s.thirsty ? '土乾了' : s.canWater ? '可以澆水' : '還很濕潤'}`; } return c ? `${nameOf(g, c.id)}・${R.STAGE_DESC[R.stageOf(c.g)]}` : null; } if (h.type === 'decor') return this.thingName(h.id) + (this.mode || g.s.tips.moved > 2 ? '' : '・拖曳可以換位置');
    if (h.type === 'vase') { const e = this.world.shelf.front.L[h.i]; return !e ? '空花瓶' : e.id === this.ui.vId ? null : `${nameOf(g, e.id)}・現有 ${stock(g.s, e.id)} 朵`; }
    if (h.type === 'star') return NAMES[h.id][h.i] || null; if (h.type === 'figure') return STARS[h.id].name;
    if (h.type === 'guest') return GUESTS[h.id].name + (g.s.guest.cur.some((c) => c.id === h.id && !c.hi) ? '・在跟你揮手' : '');
    if (h.type === 'pod') { const p = g.s.pods.find((q) => q.key === h.key); if (p && g.s.found[p.id]) return `${BY_ID[p.id].zh}的種子莢，點一下收下`; }
    if (h.type === 'paper') return hasWrap(g.s, h.v) ? WRAP[h.v].name : `${WRAP[h.v].name}・收集 ${WRAP[h.v].at} 枚押花書籤就能用`; if (h.type === 'ribbon') return hasRibbon(g.s, h.v) ? `${RIBBON[h.v].name}緞帶` : `${RIBBON[h.v].name}緞帶・包出 ${RIBBON[h.v].at} 種有名字的花束就能用`;
    return { shelf: '走近花朵展示架', table: '走近花束工作桌', press: '翻開押花書', bouquet: g.s.tips.spun ? null : '拖曳可以轉著看', door: '推門走進玻璃花房', sign: '走近花圃', bed: `走近${R.BED_NAME[h.b]}`, cat: '睡著的貓', pod: '種子莢，點一下收下', meteor: '流星，點一下許願', veil: '雲還沒散開', dew: null, fountain: null }[h.type] || null;
  }

  // ---- 輸入 ----
  _input() {
    const cv = this.cv, P = new Map(), hand = this.hand; let down = null, pinch = 0; const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, touch = () => { this.lastInput = performance.now(); this.root.classList.remove('zen'); }, how = (e) => ({ touch: e.pointerType !== 'mouse', ...this._how() });
    // 按住造景：滑鼠拖一下就拿起來，手指要按久一點（快速滑過還是轉動視角）
    const lift = (x, y) => { clearTimeout(down.wait); down.lifted = true; hand.lift(down.item, 'drag', x, y); };
    cv.addEventListener('pointerdown', (e) => {
      if (e.button) return; touch(); this.keys = false; const [x, y] = pos(e), finger = e.pointerType !== 'mouse'; P.set(e.pointerId, [x, y]); try { cv.setPointerCapture(e.pointerId); } catch { /* 觸控筆離開也沒關係 */ }
      if (P.size === 2) { if (down && (down.lifted || down.carry)) return; if (down) clearTimeout(down.wait); if (down && down.pull) { this.pulling = false; this.world.sky.sel = this.world.sky.band = null; } const [a, b] = [...P.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); down = null; this.drag = false; return; } if (this.busy) return;
      if (hand.carry) { down = { x, y, lx: x, h: null, v: 0, id: e.pointerId, finger, carry: !finger }; if (finger && this.picker.on(x, y, this.W, this.H, this.world.decor.get(hand.id), 0.12)) { hand.grip(x, y); down.carry = true; } return; }
      const h = this.picker.at(x, y, this.W, this.H, how(e)); down = { x, y, lx: x, t: performance.now(), h, v: 0, id: e.pointerId, finger, stroke: this.mode && this.mode.type === 'water' && h && h.type === 'cell', seen: new Set() }; if (down.stroke) { down.seen.add(h.i); this.water(h.i); }
      if (h && h.type === 'star') { down.star = { id: h.id, i: h.i, over: null }; return; } if (h && h.type === 'decor' && !this.mode) { down.item = h.id; if (finger) { const d = down; d.wait = setTimeout(() => { if (down !== d || this.drag || this.busy || this.mode) return; lift(...(P.get(d.id) || [x, y])); try { navigator.vibrate?.(12); } catch { /* 不會震動也沒關係 */ } }, 330); } }
    });
    cv.addEventListener('pointermove', (e) => {
      const [x, y] = pos(e), rig = this.world.rig; if (e.pointerType === 'mouse') { this._hover = [x, y]; if (!this.ui.open) rig.tp = [(x / this.W) * 2 - 1, (y / this.H) * 2 - 1]; } touch(); if (P.has(e.pointerId)) P.set(e.pointerId, [x, y]); if (down && (down.lifted || down.carry)) { if (down.lifted && e.pointerType === 'mouse' && !e.buttons) return up(e); /* 在視窗外放開了按鍵 */ if (hand.h && e.pointerId === down.id) hand.move(x, y); return; } if (P.size === 2) { const [a, b] = [...P.values()], q = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) rig.wheel((q - pinch) / 220, this.level === 'shelf' ? this.picker.pan((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, this.W, this.H) : undefined); pinch = q; return; }
      if (down && down.star) { if (!down.pull && Math.hypot(x - down.x, y - down.y) > (down.finger ? 9 : 6)) { down.pull = this.pulling = true; this.ui.hover(null); } if (down.pull && !down.over && !this._pull(down.star, x, y)) down.over = true; return; }
      if (down) { if (down.stroke) { const h = this.picker.at(x, y, this.W, this.H, { plain: true }); if (h && h.type === 'cell' && !down.seen.has(h.i)) { down.seen.add(h.i); if (this.game.s.cells[h.i]) this.water(h.i, true); } return; } if (!this.drag && Math.hypot(x - down.x, y - down.y) > (down.finger ? 10 : 7) && !this.busy) { if (down.item && !down.finger) { lift(down.x, down.y); hand.move(x, y); return; } clearTimeout(down.wait); this.drag = true; cv.classList.add('drag'); this.ui.hover(null); if (this.ui.cardI !== null) this.ui.closeCard(); this.ui.closeTag(); if (this.ui.panel && this.ui.panel !== 'book') this.ui.closePanel(); if (hand.h) hand.follow(); } if (this.drag && this.level === 'shelf') { const t = performance.now(), dx = x - down.lx; down.v = lerp(down.v, dx / Math.max(8, t - (down.lt || t - 16)), 0.4); down.lt = t; down.lx = x; if (down.zoom ??= rig.tz > 0.08) { const a = this.picker.pan(x, y, this.W, this.H), b = this.picker.pan(down.px ?? x, down.py ?? y, this.W, this.H); if (a && b) rig.slide(b[0] - a[0], b[1] - a[1]); down.px = x; down.py = y; } else this.world.shelf.nudge(clamp(((x - down.x) / this.W) * 1.5, -0.5, 0.5)); this.wake(1); return; } if (this.drag && this.level === 'table') { const t = performance.now(), dx = x - down.lx; down.v = lerp(down.v, dx / Math.max(8, t - (down.lt || t - 16)), 0.4); down.lt = t; down.lx = x; this.world.bench.turn(dx * 0.012); this.wake(1); return; } if (this.drag) { const k = (2 * Math.atan(Math.tan((this.world.cam.fov * DEG) / 2) * this.world.cam.aspect)) / this.W, dx = x - down.lx; rig.turn(-dx * k * 1.15); const t = performance.now(); down.v = lerp(down.v, (-dx * k) / Math.max(8, t - (down.lt || t - 16)), 0.4); down.lt = t; down.lx = x; } return; }
      if (e.pointerType === 'mouse' && hand.carry) hand.move(x, y);
    });
    const up = (e) => {
      P.delete(e.pointerId); if (P.size < 2) pinch = 0; const d = down, off = e.type === 'pointercancel'; if (d && e.pointerId !== d.id) return; down = null; if (!d) { this.drag = false; cv.classList.remove('drag'); return; } clearTimeout(d.wait); this.pulling = false; if (d.pull) { if (!d.over) this._drop(d.star); return; } if (d.lifted || d.carry) { if (!hand.h) return; if (!off) hand.put(); else if (d.lifted) hand.cancel(); else hand.h.grip = false; return; }
      if (this.drag) { this.drag = false; cv.classList.remove('drag'); if (this.level === 'shelf') { const go = e.clientX === undefined ? 0 : d.lx - d.x, fast = performance.now() - (d.lt || 0) < 90 && Math.abs(d.v) > 0.45 && d.v * go > 0; this.world.shelf.let(); this.wake(1); if (!d.zoom && !off && (Math.abs(go) > Math.max(48, this.W * 0.1) || (fast && Math.abs(go) > 22))) this.flip(go < 0 ? 1 : -1); return; } if (this.level === 'table') { if (performance.now() - (d.lt || 0) < 80) this.world.bench.turn(clamp(d.v * 1.6, -1.6, 1.6)); this.game.s.tips.spun = 1; this.wake(2); return; } if (performance.now() - (d.lt || 0) < 80) this.world.rig.turn(clamp(d.v * 190, -0.5, 0.5)); this.world.rig.snap(); this.ui.draw(); return; } if (d.stroke || off || this.busy) return; if (hand.carry) { hand.to(...pos(e)); hand.put(); return; } this.tap(d.h);
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', () => { this.world.rig.tp = [0, 0]; this._hover = null; this.ui.hover(null); hand.leave(); });
    cv.addEventListener('wheel', (e) => { e.preventDefault(); touch(); if (this.busy) return; if (hand.h) { hand.wheel(e.deltaY || e.deltaX); return; } if (this.level === 'shelf') { const t = performance.now(); if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return this.world.rig.wheel(clamp(-e.deltaY, -120, 120) * 0.0022, this.picker.pan(...pos(e), this.W, this.H)); if (t - (this._wt || 0) > 260) this._wx = 0; this._wt = t; this._wx = (this._wx || 0) + e.deltaX; if (Math.abs(this._wx) > 70 && t > (this._wn || 0)) { this._wn = t + 800; this.flip(Math.sign(this._wx)); this._wx = 0; } return; } if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { if (this.level === 'table') { this.world.bench.turn(clamp(e.deltaX, -60, 60) * 0.006); return this.wake(1); } if (this.ui.tagG) this.ui.closeTag(); this.world.rig.turn(clamp(e.deltaX, -60, 60) * 0.0012); return; } this.world.rig.wheel(clamp(-e.deltaY, -120, 120) * 0.0016); }, { passive: false }); cv.addEventListener('contextmenu', (e) => e.preventDefault());
    // 手指點畫面時，小卡可能剛好在手指底下打開；同一下的 click 不能再算到小卡的按鈕上
    this.root.addEventListener('click', (e) => { if (e.detail && this.from === cv && e.target !== cv) { e.preventDefault(); e.stopPropagation(); } }, true);
    this.root.addEventListener('pointerdown', (e) => { this.from = e.target; this.finger = e.pointerType !== 'mouse'; touch(); this.snd.poke(); }, true); this.root.addEventListener('pointermove', touch, true); setInterval(() => this._hoverTick(), 90); this._bind(window);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.win.cancelAnimationFrame(this.raf); this.save(); this.ui.letter({ html: '<div class="title">畫面先休息一下</div><p>顯示卡把畫面收走了，花園的進度都還在。重新整理頁面就能回來。</p>', btns: '<span></span>' }); });
  }
  _how() { const t = this.mode && this.mode.type; return { soil: t === 'plant' || t === 'move', shut: this.ui.open }; } // shut：開著卡片時點花房只會先收起卡片
  _hoverTick() { if (!this._hover || this.drag || this.pulling || this.busy || !this.world || this.hand.h) return; const [x, y] = this._hover, h = this.picker.at(x, y, this.W, this.H, this._how()); if (h && h.type === 'dew') { this.dew(h.i); return; } this.cv.classList.toggle('hot', !!h); const jar = h && h.type === 'vase' ? h.i : null; if (jar !== this._jar) { this._jar = jar; if (jar !== null) { this.world.shelf.hop(jar); this.wake(0.6); } } this.world.sky.hov = h && h.type === 'star' ? h : null; if (this.quiet && (!h || h.id !== this.quiet)) this.quiet = null; const same = h && (h.type === 'cell' ? h.i === this.ui.cardI || h.i === this.ui.tagI : h.type === 'decor' && h.id === this.ui.tagD), t = this.ui.panel || this.ui.lettering || this.ui.tagG || same || this.quiet ? null : this.hint(h); this.ui.hover(t, x, y); }
  _bind(win) {
    win.addEventListener('keydown', (e) => {
      if (e.target.closest && e.target.closest('textarea,input')) { if (e.key === 'Escape') this.ui.closeTop(); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; this.lastInput = performance.now(); this.root.classList.remove('zen'); this.keys = true; const k = e.key.toLowerCase();
      if (k === 'escape') { if (this.hand.drag) this.hand.cancel(); else if (this.mode) this.setMode(null); else if (this.ui.open) this.ui.closeTop(); else if (this.level !== 'garden') this.go('garden'); return; } if (this.ui.lettering) return; const own = { book: 'b', guests: 'g', press: 'p' }[this.ui.panel]; if (own) return k === own ? this.ui.closePanel() : undefined; const hand = this.hand, btn = e.target.closest && e.target.closest('button');
      if (k === 'r' && (hand.h || this.ui.tagD)) { if (hand.h) hand.turn(TURN); else this.turnDecor(this.ui.tagD); } else if (hand.h && (k === 'arrowup' || k === 'arrowdown')) hand.nudge(k === 'arrowup' ? -14 : 14); else if (hand.carry && (k === 'enter' || k === ' ') && !btn) hand.put(); else if (k === 'arrowleft' || k === 'a') this.step(-1); else if (k === 'arrowright' || k === 'd') this.step(1); else if (k === 'w') this.ui.act('water'); else if (k === 's') this.ui.act('seeds'); else if (k === 'b') this.ui.act('book'); else if (k === 'g') this.ui.act('guests'); else if (k === 'f') { if (this.level === 'shelf') this.go('garden'); else this.go('shelf'); } else if (k === 't') { if (this.level === 'table') this.go('garden'); else this.go('table'); } else if (k === 'p') this.ui.act('press'); else if (this.level === 'shelf' && /^[0-9]$/.test(k)) this.flip(0, +k); else if (k === 'n') this.ui.act('stars'); else if (k === 'arrowup' && this.level === 'garden') this.go(this.stopIndex('garden') === 1 ? 'house' : 'beds', this.stopIndex('garden') === 0 ? BED_ANG[0] : BED_ANG[3]); else if (k === 'arrowup' && this.level === 'beds') this.go('house'); else if (k === 'arrowdown' && this.level !== 'garden') this.go('garden'); else return; e.preventDefault();
    });
    win.addEventListener('resize', () => this._resize());
  }
  // 分頁切走、關閉、再回來
  _life() {
    const doc = document; doc.addEventListener('visibilitychange', () => { this._hush(); if (doc.hidden) { this.save(); this._title(); return; } this.news = 0; const s = this.demo ? null : store.get(KEY); if (s && s.sid !== this.sid && s.at > this.savedAt + 500) this._swap(s, Date.now()); this.last = performance.now(); this._second(); this.wake(1); }); window.addEventListener('pagehide', () => { this._hush(true); this.save(); }); window.addEventListener('pageshow', () => this._hush()); doc.addEventListener('freeze', () => this._hush(true)); doc.addEventListener('resume', () => this._hush()); new ResizeObserver(() => this._resize()).observe(this.root);
    setInterval(() => { if (doc.hidden && !this.pipWin) { const g = this.game; g.tick(this.now()); this._listen(); this._events(g.drain()); this._title(); if (g.dirty) this.save(); } }, 20000); let day = new Date().toLocaleDateString('sv'); setInterval(() => { const d = new Date().toLocaleDateString('sv'); if (d !== day) { day = d; const q = !this.demo && this.game.daily(d); if (q) this.ui.toast('dew', `今天的小禮物：${q.coins} 枚露水幣和一顆${BY_ID[q.id].zh}種子`); } }, 60000);
    // 有些 App 收起頁面時不會通知網頁：畫面停了三秒多沒有更新，就當作已經看不到了
    let seen = -1, miss = 0; setInterval(() => { if (this.beat !== seen) { seen = this.beat; miss = 0; } else if (++miss === 3) { this.still = true; this._hush(); } }, 1100);
    let top = false; try { top = window.top === window; } catch { top = false; } if (top && 'documentPictureInPicture' in window) this.ui.canPip();
  }
  // 看不到花園就安靜下來，回來再接著放。開著桌面小窗時，小窗還看得到，就照常播放
  _hush(gone) { this.snd.hush(!!gone || this.still || (document.hidden && !this.pipWin)); }
  // 桌面小窗：把整座花園搬到永遠在最上層的小視窗
  async pip() {
    if (this.claude.win) return this.claude.corner(); if (this.claude.install) return this.claude.get(); if (this.pipWin) { this.pipWin.close(); return; } let w; try { w = await window.documentPictureInPicture.requestWindow({ width: 440, height: 330 }); } catch { this.ui.toast('help', '這個瀏覽器沒有同意開小窗'); return; } this.pipWin = w; const d = w.document, base = d.createElement('base'); base.href = document.baseURI; d.head.append(base); for (const l of document.querySelectorAll('link[rel=stylesheet],style')) d.head.append(l.cloneNode(true)); d.documentElement.lang = 'zh-Hant'; d.title = '紙雕小花園'; const home = this.root.parentNode, note = document.createElement('div'); note.className = 'app away'; note.innerHTML = '<div class="cover"><div class="in"><h1>花園在小窗裡</h1><p>關掉小窗，花園就會回到這裡。</p></div></div>';
    window.cancelAnimationFrame(this.raf); this.root.replaceWith(note); d.body.append(this.root); this.win = w; this._bind(w); this._resize(); this.last = performance.now(); this.raf = w.requestAnimationFrame(this.tick); this._hush(); w.addEventListener('pagehide', () => { this.save(); this.win = window; this.pipWin = null; this._hush(); note.replaceWith(this.root); void home; this._resize(); this.last = performance.now(); this.raf = window.requestAnimationFrame(this.tick); this.ui.draw(); }); this.ui.draw();
  }
}

const app = new App(document.querySelector('.app')); window.paperGarden = app;
const hot = window.claude?.hot; if (hot?.ready) hot.ready((d) => app.start(d)); else app.start(hot?.data);
