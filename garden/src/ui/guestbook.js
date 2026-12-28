// 客人簿，還有站在客人面前時旁邊的吊牌（混進 UI 類別裡使用）
import { BY_ID } from '../flora/index.js';
import * as R from '../game/rules.js';
import { GUESTS, GUEST_IDS, SEED, TELL } from '../game/guests.js';
import { orderOf } from '../game/orders.js';
import { canGift, nameOf as bqName } from '../game/bouquets.js';
import { ICON, FLOURISH } from './icons.js';
import { el, img, btn, tip, X, hearts, pic, strip, dpic, gpic } from './kit.js';


export const GUESTBOOK = {
  // ---- 站在客人面前 ----
  openGuest(id, i = 0, words) { if (this.tagG !== id) { this.gEnd = null; this.closeCard(true); this.closePanel(); this.closeTag(); this.tagG = id; this.tag = el('<div class="tag gst paper" role="dialog"></div>'); this.el.append(this.tag); this.root.classList.add('has-guest'); } this.sayI = i; this.words = words; this._tg = ''; this.drawGuest(); this.frame(); this.app.ui.hover(null); },
  drawGuest() {
    const id = this.tagG, g = this.g, G = GUESTS[id], c = g.s.guest.cur.find((q) => q.id === id), e = g.s.guest.seen[id]; if (!c) return this.closeTag(); const v = `data-v="${id}"`, o = orderOf(g, id), end = this.gEnd && this.gEnd.id === id && (!o || this.gEnd.bq) && this.gEnd, say = (this.words || G.say[this.sayI % G.say.length]).replace('{f}', BY_ID[c.f] ? BY_ID[c.f].zh : '花');
    const L = [...g.s.bqt.list].reverse(), can = canGift(g).includes(id), pick = can && this.gPick && L.length, bq = can && (L.length || !o || end); // 還在忙訂單、手邊又沒有花束的時候，先不提花束
    const h = `<h3>${G.name}${hearts(e.n)}</h3><p class="talk">「${say}」</p>${pick ? `<div class="gives">${L.map((b) => `<button data-a="bq-give" data-v="${b.k}:${id}" data-s="none" title="${bqName(b)}">${this.shot(b, '')}<small>${bqName(b)}</small></button>`).join('')}</div>` : o && !end ? this.wants(o, true) + this.dueLine(o) : end ? this.reward(end) : c.bq && c.bq.f ? `<div class="note">牠抱著你送的${bqName(c.bq)}。</div>` : c.gift ? `<div class="note">牠手上拿著你送的${BY_ID[c.gift].zh}。</div>` : ''}<div class="acts">${pick ? btn('bq-gift', '', '先不送', 'quiet') : `${o && !end ? this.orderActs(o) : ''}${bq ? btn('bq-gift', 'bouquet', '送花束', '', 'data-s="paper"') : ''}${o ? btn('order', '', '看花架', 'quiet', v) : btn('guest', '', '客人簿', 'quiet', v)}`}${btn('bye', '', '下次見', 'quiet')}</div>`; if (this._tg !== h) { this._tg = h; this.tag.innerHTML = h; } if (pick) this._photos();
  },
  // 花湊齊了，得到什麼
  reward(r) { return `<div class="reward"><span>${ICON.dew}＋${r.coins}</span><span>${ICON.heart}＋${r.hearts}</span></div>`; },
  // 好感滿四顆心：第一次附一封信，之後就悄悄放進種子袋
  guestSeed(id, first) { const G = GUESTS[id], sp = BY_ID[G.seed]; if (!first) return this.toast(pic(sp.id), `${G.name}又帶來 1 顆${sp.zh}種子`, 4200); this.letter({ sfx: 'found', html: `<div class="face">${img(gpic(id), G.name)}</div><div class="title">${G.name}的伴手禮</div><div class="riddle">${G.letter}</div><div class="seedpic" style="background-image:url(${strip(sp.id)})"></div><p>得到 1 顆${sp.zh}的種子。</p>`, btns: btn('next-letter', '', '收進種子袋', 'main') }); },

  // ---- 客人簿 ----
  openGuests(id, y) {
    const hop = this.panel === 'book' && id && this.bk.id ? [...(this.hops || []), this._bookPlace()] : this.panel === 'guests' ? this.hops : null; if (this.panel !== 'guests') { this._panel('guests', el(`<section class="book gbook paper" role="dialog" aria-label="客人簿">${tip}${X}<div class="head"></div><div class="body" style="display:contents"></div></section>`), !!id); this.vl = el('<div class="veil" data-a="close"></div>'); this.pn.before(this.vl); this.gy = null; if (this.card) this.card.classList.add('under'); } else if (!this.gk && id) this.gy = this.pn.querySelector('.grid').scrollTop;
    this.hops = hop || []; this.gk = id || null; this.drawGuests(y || 0);
  },
  leaveGuests() { const h = this.hops && this.hops.pop(), rest = this.hops; if (h) return h(rest); if (this.gk && this.gy !== null) { const id = this.gk; this.gk = null; this.drawGuests(this.gy); const q = this.pn.querySelector(`.fl-c[data-v="${id}"]`); if (q && this.app.keys) q.focus({ preventScroll: true }); return; } this.closePanel(); },
  _guestPlace() { const id = this.gk, y = this.pn.querySelector('.page').scrollTop, gy = this.gy; return Object.assign((rest, was) => { this.openGuests(id, y); this.gy = gy; this.hops = rest; this.drawGuests(y); this._mark(this.pn, was); }, { label: GUESTS[id].name }); },
  drawGuests(top) {
    if (this.panel !== 'guests') return; const g = this.g, Q = g.s.guest, met = (id) => Q.seen[id] && Q.seen[id].n > 0, here = (id) => Q.cur.some((c) => c.id === id), body = this.pn.querySelector('.body'), old = body.querySelector('.grid,.page'), y = top ?? (old ? old.scrollTop : 0); this.pn.querySelector('.head').innerHTML = `<div class="title">客人簿</div><div class="prog">${GUEST_IDS.filter(met).length} / ${GUEST_IDS.length}</div>${FLOURISH}`;
    if (!this.gk) body.innerHTML = `<div class="vdesc"><span>花開了，就會有小動物來作客。點一點牠打招呼，牠會說想要哪些花。把花湊齊了就多一顆心，集滿四顆心會收到伴手禮。</span></div><div class="grid">${GUEST_IDS.map((id) => { const G = GUESTS[id], ok = met(id); return `<button class="fl-c ${ok ? '' : 'un'}" data-a="guest" data-v="${id}" style="--tone:${BY_ID[G.seed].tone}">${orderOf(g, id) ? '<i class="badge now">在等花</i>' : here(id) ? '<i class="badge now">正在花園裡</i>' : ''}${img(gpic(id), ok ? G.name : '還沒見過面的客人')}<b>${ok ? G.name : '？？？'}</b>${ok ? hearts(Q.seen[id].n) : `<small>${G.hint.split('。')[0]}</small>`}</button>`; }).join('')}</div>`;
    else {
      const id = this.gk, G = GUESTS[id], ok = met(id), e = Q.seen[id] || { n: 0, v: 0 }, sp = BY_ID[G.seed], left = SEED - (e.n % SEED), got = !!g.s.got[sp.id], chip = (i, t) => `<span class="chip">${i}${t}</span>`, when = G.when.map((w) => [...(w.phase || []).map((k) => chip(ICON[k], R.PHASE_NAME[k])), ...(w.weather || []).map((k) => chip(ICON[k], R.WEATHER_NAME[k])), ...(w.decor ? [chip(img(dpic(w.decor)), R.DECOR[w.decor].name)] : [])].join('')).join('<span class="op">或</span>');
      const tell = TELL.map((n, i) => (e.n >= n ? `<p class="riddle">「${G.tell[i]}」</p>` : '')).join(''), more = TELL.find((n) => e.n < n);
      body.innerHTML = `<div class="vdesc">${this.hops.length ? btn('close', 'back', `回到${this.hops[this.hops.length - 1].label}`, 'quiet') : btn('guests-all', 'back', '所有客人', 'quiet')}<span>${ok ? `來過 ${e.v} 次・第一次見面是 ${new Date(e.t).toLocaleDateString('zh-TW')}` : e.v ? '來過了，只是你們還沒說到話' : '還沒見過面'}</span></div><div class="page ${ok ? '' : 'un'}" style="--tone:${sp.tone}"><div class="pic">${img(gpic(id), ok ? G.name : '')}</div><div><h2 class="fname">${ok ? G.name : '？？？'}</h2>${ok ? hearts(e.n) : ''}${here(id) || orderOf(g, id) ? `<div class="acts" style="margin:10px 0 2px">${here(id) ? btn('gfind', 'eye', '正在花園裡，去找牠', 'main', `data-v="${id}"`) : ''}${orderOf(g, id) ? btn('order', 'shelf', '看牠要的花', here(id) ? '' : 'main', `data-v="${id}"`) : ''}</div>` : ''}<p class="desc">${ok ? G.bio : G.hint}</p>
        <h4 class="sec">什麼時候會來</h4><div class="way">${when}</div>${ok ? `<p class="desc">${G.hint}</p>` : ''}<h4 class="sec">喜歡的花</h4><div class="way">${G.like.map((k) => this.mini(k, !g.s.found[k] && !this.bk.all)).join('')}</div>
        <h4 class="sec">伴手禮</h4><div class="way">${this.mini(sp.id, !got && !this.bk.all)}</div><p class="desc">${ok ? `再 ${left} 顆心，牠就會${got ? '再' : ''}帶來一顆種子。每次來訪打招呼有一顆，把牠要的花湊齊再一顆；要四朵以上時是兩顆。送牠花束，也多一顆。` : '先見到面，打聲招呼吧。'}</p>${ok ? `<h4 class="sec">悄悄話</h4>${tell}${more ? `<p class="desc">${tell ? '好像還有話想說。' : ''}累積 ${more} 顆心，牠就會告訴你一件事。</p>` : ''}` : ''}</div></div>`;
    } const now = body.querySelector('.grid,.page'); if (now) now.scrollTop = y;
  },
};
