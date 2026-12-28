// 花朵展示架的介面：下方的分輯標籤、瓶子下的數量小牌、花朵小卡、客人的訂單卡（混進 UI 類別裡使用）
import { SPECIES, BY_ID } from '../flora/index.js';
import * as R from '../game/rules.js';
import { PRESS, stock, sumOf, inStock, pressOf } from '../game/shelf.js';
import { SOON, orderOf, ready, short, left } from '../game/orders.js';
import { GUESTS, GUEST_IDS } from '../game/guests.js';
import { ICON } from './icons.js';
import { el, img, btn, X, pic, gpic, hearts } from './kit.js';

// 展示架的每一面：0 是精選，1～9 是九輯
export const PAGES = R.VOL.map((v) => (v ? v.t : '精選')), PAGE_N = PAGES.length;
const VOL_N = R.VOL.map((_, v) => SPECIES.filter((x) => x.vol === v).length);
const flowers = (s) => Object.values(s.shelf.n).reduce((a, b) => a + b, 0);
// 要的花說成「2 朵」
const need = (o, f) => { const q = o.want.find((w) => w[0] === f); return q ? q[1] - q[2] : 0; };

// 期限說成「今天傍晚」「明天早上」
const PART = [[5, '半夜'], [8, '清晨'], [11, '早上'], [13, '中午'], [17, '下午'], [19, '傍晚'], [23, '晚上'], [24, '半夜']];
export function whenOf(t, now) {
  const d = new Date(t), n = new Date(now), late = d.getHours() < 5, day = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(n).setHours(0, 0, 0, 0)) / 864e5) - (late ? 1 : 0);
  return (day > 1 ? `${day} 天後的` : day === 1 ? '明天' : '') + PART.find(([h]) => d.getHours() < h)[1];
}

export const SHELFBOOK = {
  // ---- 站在展示架前 ----
  drawShelf(lv) {
    const p = this.app, near = lv === 'shelf', on = near && !p.busy, cl = this.root.classList; cl.toggle('at-shelf', near); cl.toggle('has-order', !!this.oc); if (!on) { if (this.sh) { this.sh.remove(); this.sh = null; } return; }
    if (!this.sh) { this.sh = el('<div class="shelf"><div class="labs"></div><nav class="vtabs paper" aria-label="展示架的每一面"></nav><div class="heads"></div></div>'); this.el.append(this.sh); this._vt = this._lk = this._hd = this._lx = ''; }
    const g = this.g, s = g.s, v = p.shelfV, tabs = PAGES.map((t, i) => `<button data-a="page" data-v="${i}" class="${i === v ? 'on' : ''}" aria-pressed="${i === v}">${t}${i ? `<small>${inStock(s, i)}/${VOL_N[i]}</small>` : ''}</button>`).join('');
    if (this._vt !== tabs) { const nav = this.sh.querySelector('.vtabs'), x = nav.scrollLeft; this._vt = tabs; nav.innerHTML = tabs; nav.scrollLeft = x; if (this._vv !== v || !x) { this._vv = v; const o = nav.querySelector('.on'); nav.scrollTo({ left: o.offsetLeft - (nav.clientWidth - o.offsetWidth) / 2, behavior: x ? 'smooth' : 'auto' }); } }
    // 其他客人的訂單：右邊一排小頭像
    const O = g.orders().filter((o) => !this.oc || o.id !== this.oc.id), heads = O.map((o) => { const n = short(o), k = ready(g, o), hot = o.x || o.due - s.last < SOON * (g.stay || 1); return `<button class="head ${k === n ? 'ok' : ''} ${hot ? 'hot' : ''}" data-a="order" data-v="${o.id}" title="${GUESTS[o.id].name}的訂單" aria-label="${GUESTS[o.id].name}的訂單，還差 ${n} 朵">${img(gpic(o.id))}<i class="badge">${n}</i></button>`; }).join('');
    if (this._hd !== heads) { this._hd = heads; this.sh.querySelector('.heads').innerHTML = heads; }
    this._drawLabs(); if (this.vId) this.drawVase(); if (this.oc) this.drawOrder();
  },
  // 瓶子下的小牌：現在有幾朵。金邊是累計採過五朵以上，愛心是客人正在要的，圖釘是自己釘在精選的
  _drawLabs() {
    const S = this.app.world.shelf, s = this.g.s, box = this.sh.querySelector('.labs'); box.classList.toggle('flip', S.flipping); if (S.flipping) return; const want = new Set(s.order.flatMap((o) => o.want.filter((w) => w[2] < w[1]).map((w) => w[0])));
    const h = S.front.L.map((e, i) => { if (!e) return ''; const n = stock(s, e.id), k = pressOf(sumOf(s, e.id)), nm = this.sec(BY_ID[e.id]) ? '？？？' : BY_ID[e.id].zh; return `<button class="lab ${n ? '' : 'z'} ${k > 1 ? 'gold' : ''} ${e.id === this.vId ? 'on' : ''}" data-a="vase" data-v="${e.id}" data-i="${i}" aria-label="${nm}，現有 ${n} 朵">${n}${want.has(e.id) ? `<b class="w">${ICON.heart}</b>` : ''}${s.shelf.pin.includes(e.id) ? `<b class="p">${ICON.pin}</b>` : ''}</button>`; }).join('');
    if (this._lk !== h) { this._lk = h; this._lx = ''; box.innerHTML = h; }
  },
  // 每格畫面：小牌跟著瓶子走，左右箭頭待在花架兩旁
  _placeShelf() {
    const p = this.app, S = p.world.shelf, L = this.sh.querySelector('.labs').children, E = S.edges(), l = p.project(E[0]).x, r = p.project(E[1]).x, key = [l, r, p.project(E[2]).y].map((n) => n.toFixed(1)).join(); if (key === this._lx) return; this._lx = key; this.shX = [l, r];
    this.root.style.setProperty('--sl', l.toFixed(0) + 'px'); this.root.style.setProperty('--sr', (this.w - r).toFixed(0) + 'px'); this.root.classList.toggle('tight', Math.min(l, this.w - r) < 206); if (S.flipping) return;
    let a = 0; for (const b of L) { const i = +b.dataset.i, q = p.project(S.at(i, 0, true)); b.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) translate(-50%, -58%)`; if (i === 1) this._gap = q.x - a; a = q.x; } this.sh.querySelector('.labs').classList.toggle('sm', this._gap > 0 && this._gap < 37);
  },
  shelfTitle() { const s = this.g.s, v = this.app.shelfV; return v ? `${R.VOL[v].t}・${R.VOL[v].n}　${inStock(s, v)} / ${VOL_N[v]} 種` : `${this.oc ? '' : '精選・'}現有 ${flowers(s)} 朵・${inStock(s, 0)} 種`; },

  // ---- 一瓶花的小卡 ----
  openVase(id) { if (this.vId === id) return this.closeVase(); const old = !!this.vc; this.closeTag(); this.closePanel(); if (!old) { this.vc = el('<aside class="vcard paper" role="dialog"></aside>'); this.el.append(this.vc); } this.vId = id; this._vc = ''; this.drawVase(); this._drawLabs(); this.app.snd.sfx('paper'); this.app.wake(1); },
  closeVase() { if (!this.vc) return; this.vc.remove(); this.vc = null; this.vId = null; if (this.sh) this._drawLabs(); this.app.wake(1); },
  drawVase() {
    const id = this.vId, g = this.g, s = g.s, sp = BY_ID[id], n = stock(s, id), k = sumOf(s, id), lv = pressOf(k), sec = this.sec(sp), v = `data-v="${id}"`; this.vc.setAttribute('aria-label', sec ? '？？？' : sp.zh);
    const want = g.orders().filter((o) => need(o, id) > 0), love = GUEST_IDS.filter((q) => GUESTS[q].like.includes(id) && (s.guest.seen[q] || {}).n > 0), pin = s.shelf.pin.includes(id), way = n || sec ? null : this.app.wayTo(id);
    const press = `<button class="pmark" data-a="press" ${v}>${PRESS.map((m, i) => `<i class="${i < lv ? 'on' : ''}">${ICON[['press', 'star', 'leaf'][i]]}</i>`).join('')}<span>${lv > 2 ? '押花書收齊了，長得快一點' : `再採 ${PRESS[lv] - k} 朵，${['就有押花書籤', '小牌換上金邊', '以後長得快一點'][lv]}`}</span></button>`;
    const h = `${X}<h3>${sec ? '？？？' : sp.zh}<span class="vol v${sp.vol}">${R.VOL[sp.vol].t}</span></h3>${sec ? `<p class="say">${sp.riddle}</p>` : `<p class="say">${sp.lang}</p><div class="nums"><div class="${n ? '' : 'z'}"><b>${n}</b><small>架上現有</small></div><div><b>${k}</b><small>一共採過</small></div></div>${want.map((o) => `<button class="note by" data-a="order" data-v="${o.id}">${img(gpic(o.id))}<span>${GUESTS[o.id].name}想要 ${need(o, id)} 朵</span></button>`).join('')}${press}`}
      ${love.length && !sec ? `<div class="love"><small>喜歡它的客人</small>${love.map((q) => `<button data-a="guest" data-v="${q}" title="${GUESTS[q].name}">${img(gpic(q), GUESTS[q].name)}</button>`).join('')}</div>` : ''}
      <div class="acts">${n ? btn('pick', 'bouquet', '做花束', 'main', v) : way ? btn('way', way.icon, way.text, 'main', v) : ''}${n || pin ? btn('spin', 'pin', pin ? '已釘選' : '釘選', pin ? 'on' : '', `${v} data-s="click" aria-pressed="${pin}" title="${pin ? '拿掉圖釘' : '一直擺在精選'}"`) : ''}${way && way.k === 'book' ? '' : btn('flower', 'book', '圖鑑', '', v)}</div>`; if (this._vc !== h) { this._vc = h; this.vc.innerHTML = h; }
  },
  // 花架右邊放得下就擺在右邊，放不下時鏡頭會讓出位置（見 App._offset）；直立的小視窗貼著下緣
  _placeVase() { const c = this.vc, w = c.offsetWidth, h = c.offsetHeight, flat = this.sheet; c.classList.toggle('flat', flat); if (flat) { c.style.transform = `translate(${((this.w - w) / 2).toFixed(1)}px, ${(this.h - h - 8).toFixed(1)}px)`; return; } const r = this.shX ? this.shX[1] : this.w / 2, x = Math.min(this.w - w - 18, r + 26), low = this.h < 430; c.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(low ? 52 : 76, Math.min(this.h - h - 14, (this.h - (low ? 0 : 60)) * 0.5 - h / 2)).toFixed(1)}px)`; },
  // 直立的視窗：花架旁邊沒有空位，卡片都貼著下緣
  get sheet() { return this.w / this.h < 1.12; },

  // ---- 客人的訂單 ----
  // 訂單裡的每一種花：花架上夠不夠、還差幾朵。short 是花園吊牌上比較短的寫法
  wants(o, brief) {
    const g = this.g; return `<div class="wants">${o.want.map(([f, n, k]) => { const have = stock(g.s, f), miss = Math.max(0, n - k - have), full = k >= n, way = !full && miss && !brief ? this.app.wayTo(f) : null, ok = !full && !miss; return `<button class="want ${full ? 'full' : ok ? 'ok' : 'no2'}" data-a="want" data-v="${o.id}:${f}" data-s="none" ${full ? 'disabled' : ''}>${img(pic(f), '')}<span>${BY_ID[f].zh}${GUESTS[o.id].like.includes(f) ? '' : '<i class="try">想試試看</i>'}<small>${full ? '交給牠了' : have ? `花架上有 ${have} 朵${miss ? `，還差 ${miss} 朵` : ''}` : `花架上沒有，還差 ${miss} 朵`}</small>${way && way.note ? `<small class="nt">${way.note}</small>` : ''}</span><b>${Math.min(n, k + have)} / ${n}</b></button>`; }).join('')}</div>`;
  },
  // 期限：什麼時候來拿、還有多久
  dueLine(o) { const g = this.g, l = left(g, o), all = Math.max(1, o.due - o.at), h = l / R.HOUR; return `<div class="tm ${o.x || h < 1 ? 'hot' : ''}"><span>${o.z || o.x ? '牠特地等你回來' : h < 1 ? '快要來拿花了' : `${whenOf(o.due, g.s.last)}會回來拿`}</span><span>${o.z ? '不急，慢慢來' : `還有 ${R.fmtHours(h)}`}</span></div><div class="bar"><i style="width:${o.x ? Math.round(Math.min(1, l / (R.HOUR / 2 * (g.stay || 1))) * 100) : Math.round(Math.min(1, l / all) * 100)}%"></i></div>`; },
  // 訂單下方的按鈕：先交架上有的，再去種還缺的
  orderActs(o) {
    const g = this.g, n = short(o), k = ready(g, o), can = o.want.filter(([f, a, b]) => b < a && stock(g.s, f) > 0), miss = o.want.find(([f, a, b]) => a - b > stock(g.s, f)), way = miss && this.app.wayTo(miss[0]), v = `data-v="${o.id}" data-s="none"`;
    return `${k ? btn('serve', 'give', k === n ? '交給牠' : `先交${can.length > 1 ? `這 ${k} 朵` : BY_ID[can[0][0]].zh}`, 'main', v) : ''}${way ? btn('way', way.icon, way.text, k ? '' : 'main', `data-v="${miss[0]}"`) : ''}`;
  },
  openOrder(id, words) { this.closeTag(); this.closeVase(); this.closePanel(); if (!this.oc) { this.oe = el('<aside class="ord paper" role="dialog"></aside>'); this.el.append(this.oe); } this.oc = { id, words, i: -1 }; this._oc = ''; this.app.ui.hover(null); this.draw(); },
  closeOrder() { if (!this.oc) return; this.oc = null; this.oe.remove(); this.oe = null; this.app.shelfAway(); this.draw(); },
  drawOrder() {
    const c = this.oc, g = this.g, id = c.id, G = GUESTS[id], o = orderOf(g, id), n = (g.s.guest.seen[id] || { n: 0 }).n, some = o && o.want.some((q) => q[2]); if (!o && !c.end) return this.closeOrder(); this.oe.setAttribute('aria-label', `${G.name}的訂單`);
    const say = c.i >= 0 ? G.say[c.i % G.say.length].replace('{f}', '花') : c.words || (some ? G.part : G.ask), end = c.end;
    const h = `${X}${img(gpic(id), '')}<div class="ob"><h3>${G.name}${hearts(n)}</h3><p class="talk">「${say}」</p>${o ? `${this.wants(o)}${this.dueLine(o)}<div class="acts">${this.orderActs(o)}</div>` : `${end.done ? this.reward(end) : `<div class="note">這一次的花來不及了。愛心都還在，牠下次還會再來。</div>`}<div class="acts">${btn('close', '', end.done ? '下次見' : '下次再來', 'main')}</div>`}</div>`; if (this._oc !== h) { this._oc = h; this.oe.innerHTML = h; }
  },
  // 訂單卡指著站在花架旁的客人；看不到客人的直立視窗就貼著下緣，旁邊放牠的照片
  _placeOrder() {
    const c = this.oe, w = c.offsetWidth, h = c.offsetHeight, W = this.w, H = this.h, flat = this.sheet; c.classList.toggle('flat', flat); if (flat) { c.style.transform = `translate(${((W - w) / 2).toFixed(1)}px, ${(H - h - 8).toFixed(1)}px)`; return; }
    if (H < 430) { c.classList.remove('side'); c.classList.add('flat'); c.style.transform = `translate(${W - w - 9}px, ${Math.max(8, (H - h) / 2 + 8).toFixed(1)}px)`; return; } const q = this.app.guestAt(this.oc.id), side = q.y - h - 16 < 8 && W - q.x - q.gap > w + 26, low = H < 430, rim = this.sh && this.sh.querySelector('.head') ? 84 : 18; c.classList.toggle('side', side); const x = side ? q.x + q.gap : Math.max(10, Math.min(W - w - rim, q.x - 43)), y = side ? Math.max(low ? 8 : 70, Math.min(H - h - 10, q.m - h * 0.42)) : Math.max(8, q.y - h - 16); c.style.setProperty('--ax', Math.max(20, Math.min(w - 40, q.x - x - 9)).toFixed(0) + 'px'); c.style.setProperty('--py', Math.max(22, Math.min(h - 34, q.m - y)).toFixed(0) + 'px'); c.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  },
};
