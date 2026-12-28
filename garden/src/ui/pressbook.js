// 押花書：同一種花採過 1、5、10 朵，就有押花書籤、金邊小牌、以後長得快一點（混進 UI 類別裡使用）
import { SPECIES, BY_ID } from '../flora/index.js';
import * as R from '../game/rules.js';
import { PRESS, stock, sumOf, pressOf, pressed } from '../game/shelf.js';
import { WRAP } from '../game/bouquets.js';
import { ICON, FLOURISH } from './icons.js';
import { el, img, btn, tip, X, ppic } from './kit.js';

const STEP = [['press', '押花書籤', () => '壓一朵，做成書籤'], ['star', '金邊小牌', () => '展示架上的小牌鑲一圈金邊'], ['leaf', '長得快一點', (n) => `以後種${n}，時間少一成`]];

export const PRESSBOOK = {
  // 三個階段的小圖示，加上下一階段還差幾朵
  pmark(id) {
    const k = sumOf(this.g.s, id), lv = pressOf(k);
    return `<button class="pmark" data-a="press" data-v="${id}">${STEP.map((m, i) => `<i class="${i < lv ? 'on' : ''}">${ICON[m[0]]}</i>`).join('')}<span>${lv > 2 ? '押花書收齊了，長得快一點' : `再採 ${PRESS[lv] - k} 朵，${['就有押花書籤', '小牌換上金邊', '以後長得快一點'][lv]}`}</span></button>`;
  },
  // id：直接翻到那一種花；y：捲到哪裡
  openPress(id, y) {
    const B = (this.pb ||= { vol: 1, id: null, gy: null }), on = this.panel === 'press', hops = on ? this.hops : this.panel === 'book' && id && this.bk.id ? [...this.hops, this._bookPlace()] : [];
    if (!on) { this._panel('press', el(`<section class="book pbook paper" role="dialog" aria-label="押花書">${tip}${X}<div class="head"></div><div class="vols"></div><div class="body" style="display:contents"></div></section>`), !!id); this.vl = el('<div class="veil" data-a="close"></div>'); this.pn.before(this.vl); B.gy = null; if (this.card) this.card.classList.add('under'); } else if (!B.id && id) B.gy = this.pn.querySelector('.grid').scrollTop;
    B.id = id || null; if (id) B.vol = BY_ID[id].vol; this.hops = hops; this.drawPress(y || 0);
  },
  // 關掉現在這一頁：從哪裡翻過來的就回到哪裡
  leavePress() {
    const B = this.pb, h = this.hops.pop(), rest = this.hops, id = B.id; if (h) return h(rest, id); if (!id || B.gy === null) return this.closePanel();
    B.id = null; this.drawPress(B.gy); const q = this.pn.querySelector(`.bm[data-v="${id}"]`); if (q) { q.classList.add('was'); if (this.app.keys) q.focus({ preventScroll: true }); }
  },
  _pressPlace() { const { id, gy } = this.pb, y = this.pn.querySelector('.page').scrollTop; return Object.assign((rest) => { this.openPress(id, y); this.pb.gy = gy; this.hops = rest; this.drawPress(y); }, { label: '押花書' }); },
  pressVol(v, y) { Object.assign(this.pb, { vol: v, id: null, gy: null }); this.hops = []; this.drawPress(y); },

  drawPress(top) {
    if (this.panel !== 'press') return; const s = this.g.s, B = this.pb, q = (e) => this.pn.querySelector(e), n = pressed(s);
    q('.head').innerHTML = `<div class="title">押花書</div><div class="prog">${n} / ${SPECIES.length}</div>${FLOURISH}`;
    q('.vols').innerHTML = R.VOL.map((_, v) => v).slice(1).map((v) => `<button class="v${v} ${B.vol === v ? 'on' : ''}" data-a="pvol" data-v="${v}">${R.VOL[v].n}<small>${pressed(s, 1, v)}/${SPECIES.filter((x) => x.vol === v).length}</small></button>`).join(''); this._slide('.vols');
    const body = q('.body'); if (!B.id) {
      const w = Object.entries(WRAP).find(([, w]) => w.at > n);
      body.innerHTML = `<div class="vdesc"><span>每種花壓一朵留在這裡。採過 ${PRESS[0]} 朵有書籤，${PRESS[1]} 朵鑲金邊，${PRESS[2]} 朵以後長得快一點。</span>${w ? `<span class="nextw"><i class="wrap ${w[0]}"></i>再 ${w[1].at - n} 枚書籤，多一種包裝紙</span>` : ''}</div><div class="grid bms">${SPECIES.filter((x) => x.vol === B.vol).map((x) => this._bookmark(x)).join('')}</div>`;
    } else body.innerHTML = this._pressPage(BY_ID[B.id]);
    q('.grid,.page').scrollTop = top || 0;
  },
  // 一枚書籤
  _bookmark(x) {
    const k = sumOf(this.g.s, x.id), lv = pressOf(k), un = this.sec(x), name = un ? '？？？' : x.zh;
    return `<button class="bm t${lv}" data-a="press" data-v="${x.id}" style="--tone:${x.tone || '#f3dcd6'}" aria-label="${name}，採過 ${k} 朵">${lv ? '<i class="rb"></i>' : ''}${img(ppic(x.id))}${lv > 2 ? `<i class="seal">${ICON.leaf}</i>` : ''}<b>${name}</b><small>${lv > 2 ? `${k} 朵` : lv ? `${k} / ${PRESS[lv]}` : '還沒採過'}</small></button>`;
  },
  // 一種花的押花頁：左邊是標本，右邊是三個階段
  _pressPage(x) {
    const s = this.g.s, k = sumOf(s, x.id), lv = pressOf(k), un = this.sec(x), name = un ? '這種花' : x.zh, hop = this.hops[this.hops.length - 1], v = `data-v="${x.id}"`, way = un || lv > 2 ? null : this.app.wayTo(x.id), at = k >= 10 ? 1 : lv ? (lv - 1 + (k - PRESS[lv - 1]) / (PRESS[lv] - PRESS[lv - 1])) / 2 : 0;
    return `<div class="vdesc">${hop ? btn('close', 'back', `回到${hop.label}`, 'quiet') : btn('pvol', 'back', `回到${R.VOL[x.vol].t}`, 'quiet', `data-v="${x.vol}"`)}<span>${k ? `一共採過 ${k} 朵・架上有 ${stock(s, x.id)} 朵` : '還沒採過'}</span></div>
      <div class="page t${lv}" style="--tone:${x.tone || '#f3dcd6'}"><div class="herb">${img(ppic(x.id), un ? '' : x.zh)}<div class="tagl"><small>第 ${String(x.no).padStart(3, '0')} 號</small><b>${un ? '？？？' : x.zh}</b>${un ? '' : `<em>${x.la}</em>`}</div>${lv > 2 ? `<i class="seal">${ICON.leaf}</i>` : ''}</div>
      <div><h2 class="fname">${un ? '？？？' : x.zh}</h2>${un ? `<div class="riddle">${x.riddle}</div>` : `<div class="lang">${x.lang}</div>`}<div class="trk" style="--at:${(at * 100).toFixed(1)}%"><u></u>${PRESS.map((m, i) => `<i class="${i < lv ? 'on' : ''}" style="left:${i * 50}%">${m}</i>`).join('')}</div>
      <ul class="mile">${STEP.map(([ic, t, d], i) => `<li class="${i < lv ? 'on' : ''}">${ICON[ic]}<span><b>${t}</b><small>${d(name)}</small></span><em>${i < lv ? '有了' : `還差 ${PRESS[i] - k} 朵`}</em></li>`).join('')}</ul>
      <div class="acts">${way && way.k !== 'book' ? btn('way', way.icon, way.text, 'main', v) : ''}${stock(s, x.id) ? btn('pick', 'bouquet', '做花束', '', v) : ''}${btn('flower', 'book', '看圖鑑', '', v)}</div></div></div>`;
  },
  // 剛採下來的這一朵，讓押花書多了什麼
  pressNews(id, m) {
    const n = pressed(this.g.s), w = m === 1 && Object.values(WRAP).find((w) => w.at === n), zh = BY_ID[id].zh; this.toast(ppic(id), { 1: `${zh}壓成書籤了，夾在押花書裡`, 5: `採滿 5 朵${zh}，展示架上的小牌鑲了金邊`, 10: `採滿 10 朵${zh}，以後種它會長得快一點` }[m], 4600, ['press', id]); if (w) this.toast('bouquet', `押花書有 ${n} 枚書籤了，多了一種包裝紙：${w.name}`, 5200, ['table']);
  },
};
