// 仰望星空的介面：小星圖、畫面下方的星座卡、星星寄來的信
import { BY_ID } from '../flora/index.js';
import * as R from '../game/rules.js';
import { ICON, FLOURISH } from './icons.js';
import { STARS, STAR_IDS, STAR_N, ORDER, isOpen, linksOf } from '../game/stars.js';
import { svgArt } from '../game/starart.js';
import { el, pic, strip, img, btn } from './kit.js';

const f = (n) => Math.round(n * 1000) / 10, spark = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5, q = i % 2 ? r * 0.46 : r; d += `${i ? 'L' : 'M'}${(x + Math.sin(a) * q).toFixed(1)} ${(y - Math.cos(a) * q).toFixed(1)}`; } return d + 'Z'; };
// 一小張星圖。L 是已經連好的線；全部連好（L 為 true）就畫出圖案
export function chart(id, L = []) {
  const S = STARS[id], all = L === true, on = (k) => all || (L && L.includes(k)), at = (i) => [f(S.s[i][0]), -f(S.s[i][1])];
  return `<svg class="chart" viewBox="-138 -122 276 244" aria-hidden="true">${all ? `<g>${svgArt(id, S.s)}</g>` : ''}${S.l.map(([a, b], k) => { const [x, y] = at(a), [u, v] = at(b); return `<path class="${on(k) ? 'on' : 'no'}" d="M${x} ${y}L${u} ${v}"/>`; }).join('')}${S.s.map(([, , m], i) => `<path class="st" d="${spark(...at(i), (all ? 7.5 : 12) - m * (all ? 0.7 : 1.1))}"/>`).join('')}</svg>`;
}
const cover = `<svg class="chart" viewBox="-138 -122 276 244" aria-hidden="true">${[[-70, -62, 5], [66, -74, 6], [96, 40, 5], [-96, 48, 6], [10, -92, 4]].map((q) => `<path class="st" d="${spark(...q)}"/>`).join('')}<g fill="#e9e4f1"><path d="M-104 34a30 30 0 0 1 28-41 44 44 0 0 1 80-14 34 34 0 0 1 52 18 27 27 0 0 1 14 52H-86a20 20 0 0 1-18-15z" opacity=".62"/><path d="M-72 62a24 24 0 0 1 20-34 38 38 0 0 1 70-10 28 28 0 0 1 44 14 23 23 0 0 1 10 44H-56a17 17 0 0 1-16-14z" fill="#fbf8fd"/></g></svg>`;

export const STARBOOK = {
  // 畫面下方的卡片：眼前這個星座的樣子和故事
  drawStars() {
    const p = this.app, rig = p.world.rig, on = (rig.tr ? rig.tr.b : rig.level) === 'sky' && !rig.busy && !this.panel; if (!on) { if (this.sc) { this.sc.remove(); this.sc = null; this._sc = ''; } return; }
    if (!this.sc) { this.sc = el('<aside class="skyc paper" aria-label="星座卡"></aside>'); this.el.append(this.sc); } const g = this.g, q = g.s.star, id = ORDER[p.stopIndex('sky')], S = STARS[id], open = isOpen(g, id), done = !!q.done[id], L = linksOf(g, id), sp = BY_ID[S.seed], left = q.next ? q.next - g.s.last : 0, next = STAR_IDS[q.open] === id;
    const h = !open ? `${cover}<div><h3>雲的後面</h3><p>${next && left > 0 ? `這片雲正在慢慢散開，大約還要 ${R.fmtHours(left / R.HOUR)}。` : '先把看得到的星座連起來，過幾個小時，雲就會再散開一片。'}</p></div>`
      : done ? `${chart(id, true)}<div><h3>${S.name}<small>${S.en}</small></h3><p>${S.story}</p><button class="mini" data-a="flower" data-v="${sp.id}">${img(pic(sp.id))}${sp.zh}</button></div>`
        : `${chart(id, L)}<div><h3>${S.name}<small>${S.en}</small></h3><p>${L.length ? S.hint : `${S.hint}照著左邊的小圖，點一顆星星，再點下一顆。`}</p><div class="row"><span class="bar"><i style="width:${(L.length / S.l.length) * 100}%"></i></span><b>${L.length}／${S.l.length}</b>${btn('hint', 'star', '提示', 'quiet', 'data-s="none"')}</div></div>`;
    if (this._sc !== h) { this._sc = h; this.sc.innerHTML = h; this.sc.classList.toggle('done', done); }
  },
  // 連好了：星星寄來一封信
  starSeed(id) { const S = STARS[id], sp = BY_ID[S.seed]; this.letter({ sfx: 'found', html: `<div class="face sky">${chart(id, true)}</div><div class="title">${S.name}寄來的信</div><div class="riddle">${S.letter}</div><div class="seedpic" style="background-image:url(${strip(sp.id)})"></div><p>得到 1 顆${sp.zh}的種子。</p>`, btns: btn('next-letter', '', '收進種子袋', 'main') }); },
  allStars() { this.letter({ sfx: 'found', html: `<div class="title">整片夜空都亮了</div>${FLOURISH}<p>${STAR_N} 個星座，你一條線一條線地連起來了。</p><p>今晚的流星會多一點。想許什麼願，慢慢想。</p>`, btns: btn('next-letter', '', '抬頭看看', 'main') }); },
  get starN() { return Object.keys(this.g.s.star.done).length; },
};
