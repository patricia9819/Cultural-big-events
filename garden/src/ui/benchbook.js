// 花束工作桌的介面：做花束、花束譜、我的花束（混進 UI 類別裡使用）
import { BY_ID } from '../flora/index.js';
import * as R from '../game/rules.js';
import { stock, pressed } from '../game/shelf.js';
import { MIN, MAX, OUT_MAX, KEEP, RECIPE, RECIPE_IDS, WRAP, RIBBON, match, named, hasWrap, hasRibbon, nameOf as bqName, placed, fill, sample, bouquet } from '../game/bouquets.js';
import { GUESTS } from '../game/guests.js';
import { photoKey } from '../world/photo.js';
import { ICON } from './icons.js';
import { el, img, btn, pic, gpic } from './kit.js';

const count = (f) => f.reduce((o, id) => ((o[id] = (o[id] || 0) + 1), o), {});
// 用了哪些花：「雛菊 2、鈴蘭」
const parts = (f) => Object.entries(count(f)).map(([id, n]) => BY_ID[id].zh + (n > 1 ? ` ${n}` : '')).join('、');
const PARTS = [['f', '花'], ['w', '包裝紙'], ['r', '緞帶']];

export const BENCHBOOK = {
  // f 放進花束的花、w 包裝紙、r 緞帶；tab 哪一頁、part 小視窗裡正在看花、紙或緞帶、goal 想試的那一束、done 剛包好的、sel 正在看的
  resetBench() { this.bq = { f: [], w: 'kraft', r: 'cream', tab: 'make', part: 'f', goal: null, done: null, sel: null }; this._bt = this._bh = this._bf = null; },
  // 離開工作桌：沒包完的花留在桌上，剛包好的收進「我的花束」
  leaveBench() { Object.assign(this.bq, { done: null, sel: null, part: 'f', tab: 'make' }); },
  // 桌上要擺哪一束。near：正站在桌前
  onBench(near) {
    const q = this.bq, s = this.g.s; if (!near) return q.f.length ? { f: q.f, w: q.w, r: q.r } : null; if (q.tab === 'mine' && s.bqt.list.length) return bouquet(this.g, q.sel) || s.bqt.list[s.bqt.list.length - 1]; if (q.tab === 'recipe' && q.sel && s.bqt.seen[q.sel]) return sample(q.sel);
    return (q.tab === 'make' && bouquet(this.g, q.done)) || { f: q.f, w: q.w, r: q.r };
  },
  // 架上的花夠不夠：被客人拿走了，就從花束裡拿掉
  _benchFix() { const q = this.bq, c = {}; q.f = q.f.filter((id) => (c[id] = (c[id] || 0) + 1) <= stock(this.g.s, id)); if (!hasWrap(this.g.s, q.w)) q.w = 'kraft'; if (!hasRibbon(this.g.s, q.r)) q.r = 'cream'; if (q.done && !bouquet(this.g, q.done)) q.done = null; },
  // 從花架帶一種花過來
  benchPick(f) { const q = this.bq; Object.assign(q, { tab: 'make', part: 'f', done: null }); if (q.f.length < MAX && count(q.f)[f] === undefined && stock(this.g.s, f)) q.f = [...q.f, f]; },

  // ---- 站在工作桌前 ----
  drawBench(lv) {
    const p = this.app, near = lv === 'table'; this.root.classList.toggle('at-table', near); if (!near || p.busy) { if (this.bn) { this.bn.remove(); this.bn = null; } return; }
    if (!this.bn) { this.bn = el('<aside class="bench paper" aria-label="花束工作桌"><div class="tabs"></div><div class="bh"></div><div class="bb"></div><div class="bf"></div></aside>'); this.el.append(this.bn); this._bt = this._bh = this._bf = this._bk = null; }
    // 直的視窗放在下面；高度不夠時，花、紙、緞帶分成三頁
    const flat = this.sheet, C = this.bn.classList; C.toggle('flat', flat); C.toggle('tight', flat || this.h < 640); C.toggle('slim', this.h < 430);
    this._benchFix(); const q = this.bq, s = this.g.s, L = s.bqt.list, put = (k, sel, h) => { if (this[k] !== h) { this[k] = h; this.bn.querySelector(sel).innerHTML = h; } }, tab = (v, t) => `<button data-a="bq-tab" data-v="${v}" class="${q.tab === v ? 'on' : ''}" aria-pressed="${q.tab === v}">${t}</button>`;
    put('_bt', '.tabs', tab('make', '做花束') + tab('recipe', `花束譜<small>${named(s)}/${RECIPE_IDS.length}</small>`) + tab('mine', `我的花束<small>${L.length}</small>`)); this.bn.dataset.tab = q.tab; this.bn.dataset.part = q.part;
    const [h, b, f] = q.tab === 'make' ? (q.done ? this._doneView() : this._makeView()) : q.tab === 'recipe' ? this._recipeView() : this._mineView(); put('_bh', '.bh', h); put('_bf', '.bf', f);
    // 內容換一頁才捲回最上面；同一頁裡只換有變的那幾格，圖片才不會閃
    const box = this.bn.querySelector('.bb'), key = q.tab + (q.done ? 'done' : ''), P = [].concat(b); if (this._bk !== key) { this._bk = key; this._bp = []; box.innerHTML = '<section></section>'.repeat(P.length); box.scrollTop = 0; } P.forEach((t, i) => { if (this._bp[i] === t) return; this._bp[i] = t; const e = box.children[i], y = box.scrollTop, g = e.firstChild, y2 = g ? g.scrollTop : 0; e.innerHTML = t; box.scrollTop = y; if (y2) e.firstChild.scrollTop = y2; }); if (q.tab === 'make') { if (!q.done) this._benchMarks(box); } else { const cur = q.tab === 'mine' ? (bouquet(this.g, q.sel) || L[L.length - 1] || {}).k : q.sel || q.goal; for (const e of box.querySelectorAll('.rc, .mb')) e.classList.toggle('on', e.dataset.v === cur); } this._photos();
  },

  // ---- 做花束 ----
  _makeView() {
    const q = this.bq, s = this.g.s, n = q.f.length, m = match(q.f, s.bqt.seen), old = m && s.bqt.seen[m], left = MIN - n, G = q.goal && !s.bqt.seen[q.goal] ? RECIPE[q.goal] : null;
    const title = old ? RECIPE[m].name : m ? '好像有名字……' : n >= MIN ? bqName({ f: q.f }) : n ? `再放 ${left} 朵就能包` : '挑幾朵花', say = old ? RECIPE[m].line : m ? '這幾朵湊在一起很特別，包起來就知道了。' : G ? '' : n >= MIN ? '這樣也很漂亮。想找有名字的搭配，可以翻翻花束譜。' : `一束 ${MIN}～${MAX} 朵，從架上的花裡挑。`;
    const head = `<h3 class="${m ? 'star' : ''}">${m ? ICON.star : ''}${title}</h3>${say ? `<p>${say}</p>` : ''}${G && !m ? `<div class="note l goal"><span>${G.hint}</span><button data-a="bq-goal" data-v="" aria-label="不找這一束了">${ICON.close}</button></div>` : ''}<div class="slots">${[...Array(MAX)].map((_, i) => (q.f[i] ? `<button data-a="bq-off" data-v="${i}" data-s="none" title="拿掉${BY_ID[q.f[i]].zh}" aria-label="拿掉${BY_ID[q.f[i]].zh}">${img(pic(q.f[i]), BY_ID[q.f[i]].zh)}</button>` : `<i class="${i < MIN ? 'need' : ''}"></i>`)).join('')}</div>
      <div class="seg3">${PARTS.map(([v, t]) => `<button data-a="bq-part" data-v="${v}" class="${q.part === v ? 'on' : ''}" aria-pressed="${q.part === v}">${t}</button>`).join('')}</div>`;
    // 架上的花照現有的數量排，客人正在等的排在後面
    const want = new Set(s.order.flatMap((o) => o.want.filter((w) => w[2] < w[1]).map((w) => w[0]))), F = Object.keys(s.shelf.n).filter((id) => s.shelf.n[id] > 0).sort((a, b) => want.has(a) - want.has(b) || s.shelf.n[b] - s.shelf.n[a] || BY_ID[a].no - BY_ID[b].no); if (this._fo && this._fo.length === F.length && F.every((id) => this._fo.includes(id))) F.splice(0, F.length, ...this._fo); else this._fo = F.slice(); // 正在挑的時候不要換位置
    const body = [`${F.length ? `<div class="fgrid">${F.map((id) => `<button data-a="bq-add" data-v="${id}" data-s="none" title="${BY_ID[id].zh}${want.has(id) ? '（客人正在等）' : ''}" aria-label="${BY_ID[id].zh}">${img(pic(id), '')}<b class="n"></b>${want.has(id) ? `<b class="w">${ICON.heart}</b>` : ''}<span>${BY_ID[id].zh}</span></button>`).join('')}</div>` : `<div class="empty fgrid">架上還沒有花。採收盛開的花，就能拿來包花束。</div>`}`, `<div class="swt papers"><h4>包裝紙<span>${WRAP[q.w].name}</span></h4><div>${Object.entries(WRAP).map(([k, w]) => this._swatch('wrap', k, w, q.w, hasWrap(s, k), '枚書籤')).join('')}</div></div><div class="swt bows"><h4>緞帶<span>${RIBBON[q.r].name}</span></h4><div>${Object.entries(RIBBON).map(([k, w]) => this._swatch('rib', k, w, q.r, hasRibbon(s, k), '種花束')).join('')}</div></div>`];
    return [head, body, `${btn('bq-make', 'bouquet', '包起來', n >= MIN ? 'main' : 'off', 'data-s="none"')}${n ? btn('bq-clear', '', '清空', 'quiet') : ''}`];
  },
  _swatch(a, k, w, cur, ok, unit) { return `<button data-a="bq-${a}" data-v="${k}" data-s="none" class="${a} ${k} ${cur === k ? 'on' : ''} ${ok ? '' : 'lock'}" aria-pressed="${cur === k}" title="${w.name}${ok ? '' : `（${w.at} ${unit}）`}" aria-label="${w.name}">${ok ? '' : `<small>${w.at}</small>`}</button>`; },
  // 每種花還剩幾朵可以放
  _benchMarks(box) { const c = count(this.bq.f), full = this.bq.f.length >= MAX; for (const b of box.querySelectorAll('.fgrid button')) { const id = b.dataset.v, n = stock(this.g.s, id) - (c[id] || 0), t = b.querySelector('.n'); if (t.textContent !== String(n)) t.textContent = n; b.classList.toggle('in', !!c[id]); b.classList.toggle('out', n < 1 || full); } },
  _doneView() {
    const g = this.g, b = bouquet(g, this.bq.done), v = `data-v="${b.k}" data-s="none"`, G = this._takers();
    return [`<h3 class="${b.name ? 'star' : ''}">${b.name ? ICON.star : ''}${bqName(b)}</h3><p>${b.name ? RECIPE[b.name].line : '包好了。紙花不會枯，慢慢想要放在哪裡。'}</p>`, `<div class="ready"><p class="made">${parts(b.f)}<br>${WRAP[b.w].name}・${RIBBON[b.r].name}緞帶</p><div class="big">${btn('dput', 'decor', '擺到花園裡', '', v)}${G.map((id) => `<button class="btn" data-a="bq-give" data-v="${b.k}:${id}" data-s="none">${img(gpic(id))}<span>送給${GUESTS[id].name}</span></button>`).join('')}</div>${G.length ? '' : '<p class="tipp">有客人來作客時，可以把花束送給牠，多得一顆心。</p>'}<p class="tipp">擺在草地上的花束，會讓喜歡這些花的客人更常來。</p></div>`, `${btn('bq-new', 'bouquet', '再做一束', 'main')}${btn('bq-tab', '', '收好了', 'quiet', 'data-v="mine"')}`];
  },

  // 正在花園裡、這次來訪還沒收到花束的客人
  _takers() { return this.g.s.guest.cur.filter((c) => !c.bq).map((c) => c.id); },

  // ---- 花束譜 ----
  _recipeView() {
    const s = this.g.s, q = this.bq, n = named(s), next = Object.values(RIBBON).find((r) => r.at > n), row = (id) => { const r = RECIPE[id], had = s.bqt.seen[id]; return had ? `<button class="rc" data-a="bq-look" data-v="${id}">${this.shot(sample(id), r.name)}<span><b>${r.name}</b><small>${r.line}</small></span></button>` : `<button class="rc un" data-a="bq-goal" data-v="${id}">${ICON.bouquet}<span><b>？？？</b><small>${r.hint}</small></span></button>`; };
    const sel = q.sel && s.bqt.seen[q.sel] ? q.sel : null; return [`<p>湊齊對的花，花束就會有名字。${next ? `再找到 ${next.at - n} 種，會多一條${next.name}緞帶。` : '每一條緞帶都收齊了。'}</p>`, `<div class="rcs">${[...RECIPE_IDS.filter((id) => s.bqt.seen[id]), ...RECIPE_IDS.filter((id) => !s.bqt.seen[id])].map(row).join('')}</div>`, sel ? btn('bq-again', 'bouquet', `再做一束${RECIPE[sel].name}`, 'main', `data-v="${sel}"`) : '<small class="tipp">點一則提示，帶著它去挑花</small>'];
  },

  // ---- 我的花束 ----
  _mineView() {
    const g = this.g, L = [...g.s.bqt.list].reverse(), G = this._takers(), out = placed(g.s).length; if (!L.length) return ['', '<div class="empty">還沒有包好的花束。挑幾朵花，包一束試試看。</div>', btn('bq-tab', 'bouquet', '去做花束', 'main', 'data-v="make"')];
    const b = bouquet(g, this.bq.sel) || L[0], v = `data-v="${b.k}"`, at = b.p && g.thing(b.k);
    return [`<h3 class="${b.name ? 'star' : ''}">${b.name ? ICON.star : ''}${bqName(b)}</h3>${b.name ? `<p>${RECIPE[b.name].line}</p>` : ''}<p class="made">${parts(b.f)}・${WRAP[b.w].name}${at ? `<br>正擺在${R.BED_NAME[at.bed]}後方` : ''}</p>`, `<div class="mines">${L.map((e) => `<button class="mb" data-a="bq-sel" data-v="${e.k}">${e.p ? '<i class="out">擺出去了</i>' : ''}${this.shot(e, '')}<b>${bqName(e)}</b></button>`).join('')}</div>${L.length >= KEEP ? `<p class="tipp">最多收著 ${KEEP} 束，先送出去或拆開幾束吧。</p>` : ''}`,
      `${at ? btn('dget', '', '收回來', 'main', v) : btn('dput', 'decor', '擺到花園', out < OUT_MAX ? 'main' : 'off', v + ' data-s="none"')}${G.map((id) => btn('bq-give', '', `送給<b class="gn">${GUESTS[id].name}</b>`, '', `data-v="${b.k}:${id}" data-s="none" aria-label="送給${GUESTS[id].name}"`)).join('')}${btn('bq-undo', '', '拆開', 'quiet', v)}`];
  },

  // ---- 小照片 ----
  // 先留一個位置，照片一張一張慢慢拍，畫面才不會卡住
  shot(q, alt = '') { const k = photoKey(q); (this._sq ||= new Map()).set(k, { f: q.f, w: q.w, r: q.r, name: q.name }); return `<i class="shot" data-ph="${k}" role="img" aria-label="${alt}"></i>`; },
  // 把已經拍好的貼上去；take＝順便拍一張新的（一次只拍一張，回傳拍了幾張）
  _photos(take = false) {
    const W = this.app.world, L = [...this.el.querySelectorAll('.shot:not(.ok)')]; let n = 0; for (const e of L) { const k = e.dataset.ph, q = this._sq.get(k); if (!q) continue; const u = W.photo(q, !!take && !n && this._near(e)); if (!u) continue; if (take) n++; e.style.backgroundImage = `url(${u})`; e.classList.add('ok'); } this._shoot = L.some((e) => !e.classList.contains('ok')); return n;
  },
  // 捲到附近才拍
  _near(e) { const r = e.getBoundingClientRect(), b = this.root.getBoundingClientRect(); return r.bottom > b.top - 80 && r.top < b.bottom + 80 && r.width > 0; },

  // ---- 按鈕 ----
  benchAct(a, v) {
    const p = this.app, q = this.bq, s = this.g.s, sfx = (n) => p.snd.sfx(n), go = () => { p._bench(true); this.draw(); p.wake(1.5); }; switch (a) {
      case 'tab': q.tab = v; q.done = null; q.sel = null; return go();
      case 'part': q.part = v; return this.draw();
      case 'add': if (q.f.length >= MAX) { sfx('no'); return this.toast('bouquet', `一束最多 ${MAX} 朵`, 2600); } if (stock(s, v) <= (count(q.f)[v] || 0)) return sfx('no'); q.done = null; q.f = [...q.f, v]; sfx('lift'); return go();
      case 'off': q.f = q.f.filter((_, i) => i !== +v); sfx('paper'); return go();
      case 'clear': q.f = []; return go();
      case 'wrap': if (!hasWrap(s, v)) { sfx('no'); return this.toast('press', `${WRAP[v].name}：押花書收集 ${WRAP[v].at} 枚書籤就能用，現在有 ${pressed(s)} 枚`, 4200); } this._dress('w', v); sfx('paper'); return go();
      case 'rib': if (!hasRibbon(s, v)) { sfx('no'); return this.toast('bouquet', `${RIBBON[v].name}緞帶：包出 ${RIBBON[v].at} 種有名字的花束就能用，現在有 ${named(s)} 種`, 4200); } this._dress('r', v); sfx('click'); return go();
      case 'make': if (q.f.length < MIN) { sfx('no'); return this.toast('bouquet', `再放 ${MIN - q.f.length} 朵花就能包起來`, 2600); } if (s.bqt.list.length >= KEEP) { sfx('no'); return this.toast('bouquet', `已經收著 ${KEEP} 束了，先送出去或拆開幾束吧`, 4200); } return p.wrap();
      case 'new': q.done = null; q.f = []; return go();
      case 'goal': q.goal = v || null; if (v) { q.tab = 'make'; q.done = null; q.part = 'f'; } return go();
      case 'look': q.sel = q.sel === v ? null : v; return go();
      case 'again': { const r = fill(s, v), look = sample(v); Object.assign(q, { tab: 'make', part: 'f', done: null, sel: null, f: r.f }); if (hasWrap(s, look.w)) q.w = look.w; if (hasRibbon(s, look.r)) q.r = look.r; if (r.miss.length) this.toast('bouquet', `還缺${r.miss.map(([L, n]) => (L.length ? `${L.slice(0, 3).map((id) => (this.sec(BY_ID[id]) ? '？？？' : BY_ID[id].zh)).join('或')} ${n} 朵` : ` ${n} 種不一樣的花`)).join('、')}`, 5200); return go(); }
      case 'sel': q.sel = v; return go();
      case 'undo': return p.unwrap(v);
      case 'give': return p.bestow(...v.split(':'));
      case 'gift': if (!s.bqt.list.length) { this.closeTag(); this.toast('bouquet', '還沒有包好的花束，先挑幾朵花包一束吧', 4200); return p.go('table'); } this.gPick = !this.gPick; return this.drawGuest();
    }
  },
  // 換紙或緞帶。剛包好的那一束已經綁緊了，就當作要做新的一束
  _dress(k, v) { const q = this.bq; if (q.tab !== 'make' || q.done) Object.assign(q, { tab: 'make', done: null, sel: null }); q[k] = v; },
  // 包好了：把做好的那一束留在桌上看
  wrapped(r) { const q = this.bq; Object.assign(q, { f: [], done: r.b.k, sel: null }); if (r.b.name && r.b.name === q.goal) q.goal = null; },
  // 第一次包出有名字的花束
  named(r) { const b = r.b, c = RECIPE[b.name], n = named(this.g.s); this.letter({ sfx: 'found', html: `<div class="no">花束譜・第 ${n} 種</div><div class="title" style="margin-top:4px">${c.name}</div><div class="glow bq">${img(this.app.world.photo(b), c.name)}</div><div class="lang" style="margin-bottom:4px">${c.line}</div>${r.ribbon ? `<p class="gotr"><i class="rib ${r.ribbon}"></i>得到一條${RIBBON[r.ribbon].name}緞帶</p>` : ''}`, btns: btn('next-letter', '', '收進花束譜', 'main') }); },
};
