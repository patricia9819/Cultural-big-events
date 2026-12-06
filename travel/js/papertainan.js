/* 旅帖 TABI NOTE ── 臺南・關子嶺 秋冬紙雕全景
   左：西拉雅的湖光山色與後壁湖濱雅聞玫瑰園 → 紅葉公園、寶泉橋 → 關子嶺溫泉老街、泥漿溫泉 → 右：火山碧雲寺、水火同源。
   共用 papercity.js 的紙雕工具（PaperKit）；楓葉一路飄落，溫泉冒煙，火焰在水面上跳動。 */
(function () {
  if (!window.Illust || !window.PaperKit) return;
  const K = window.PaperKit;
  const { N, rng, R, RR, P, O, E, L, Q, G, at, rp, lit, edge, cloudBlob } = K;
  const W = 480, H = 300, PAN = 1100;
  const C = Object.assign({}, K.C, {
    skyT: '#9AB1C6', skyM: '#D6D3C6', skyL: '#F1D4A8', glow: '#F6E3C2',
    far: '#BCCAD3', far2: '#AEBFCB', far3: '#C9D4DA', dist: '#9DB5AE', dist2: '#8EAAA3', mist: '#EDF0EC',
    maple: '#D9835E', maple2: '#E39B6A', maple3: '#C96F57', apricot: '#EEC27E', leafG: '#B9C79B',
    sage: '#A9BBA0', sage2: '#91A78F', forest: '#7E9886', forest2: '#6F8A79', bamboo: '#9DB58A',
    brown: '#9C7B66', brown2: '#85685A', cream: '#F3E9D6', stone: '#D2CDC4', stone2: '#B9B3AA', rock: '#A69C90', rock2: '#8E857A',
    mud: '#9E8C7A', mud2: '#8A7867', lake: '#A8CEC6', lake2: '#BCD9D1', lake3: '#86B0AD',
    tile: '#E7B566', tile2: '#D79A4E', pillar: '#C25E50', lantern: '#D8584A', glass: '#8FB3D6', rose: '#EDB3BC', rose2: '#F1DC9A', ground: '#E9DCC4', ground2: '#DCCDB2',
  });
  const X = (u, f) => 240 + u * PAN * f;
  function layer(f, inner, shadow = true) {
    const d = N(-PAN * f);
    return `<g class="p-mx" style="--k:${f}"><g class="p-pan" style="--d:${d}px">${shadow ? `<g class="p-sh" transform="translate(1.4 2)">${inner}</g>` : ''}${inner}</g></g>`;
  }
  const LEAF = [C.maple, C.maple2, C.apricot, C.maple3, C.leafG];

  // ---------- 樹 ----------
  // 楓樹：幾團圓圓的樹冠，顏色混著橘紅、金黃、淺綠
  function maple(x, b, s = 1, seed = 1, cols = LEAF) {
    const r = rng(seed); let crown = '';
    for (let i = 0; i < 7; i++) crown += O(-10 + r() * 20, -26 - r() * 14, 6 + r() * 4, cols[(r() * cols.length) | 0]);
    const trunk = P('M-1.6 0 L-1 -14 L-6 -22 L-5 -23 L-0.4 -17 L0 -26 L1.4 -26 L1.2 -17 L6 -24 L7 -23 L1.6 -13 L1.8 0 Z', C.brown2);
    return at(x, b, trunk + G(crown, '', 'p-tsway', `animation-delay:${-(seed % 5)}s`), s);
  }
  const bushy = (x, b, s = 1, col = C.forest) => at(x, b, R(-1, -8, 2, 8, C.brown2) + O(-5, -12, 6, col) + O(4, -14, 7, col) + O(0, -20, 6, col), s);
  const bamboo = (x, b, n = 5, seed = 2) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const xx = (i - n / 2) * 3 + r() * 2, h = 30 + r() * 16; s += R(xx, -h, 1.2, h, C.bamboo) + E(xx + 3, -h + 2, 4, 1.2, C.sage) + E(xx - 2, -h + 8, 3.6, 1.1, C.sage2); } return G(at(x, b, s), '', 'p-tsway'); };
  const fern = (x, b, s = 1) => at(x, b, Q('M0 0 Q-4 -6 -9 -7 M0 0 Q-1 -8 -3 -12 M0 0 Q3 -7 8 -9 M0 0 Q5 -3 10 -3', C.sage2, 1.2), s);

  // ---------- 人 ----------
  const person = (x, b, coat, opt = {}) => K.person(x, b, coat, opt);
  function kid(x, b, coat, opt = {}) { // 撿楓葉的小孩
    let p = R(-1.2, -3, 1, 3, C.dark) + R(0.2, -3, 1, 3, C.dark) + P('M-2 -8 L2 -8 L2.6 -3 L-2.6 -3 Z', coat) + O(0, -9.8, 1.8, C.skin) + P('M-1.9 -10 Q0 -12.6 1.9 -10 Z', C.hair);
    p += L(2, -6.6, 4.4, -9.4, coat, 0.9) + at(5, -10, P('M0 -2 L0.6 -0.6 L2 -0.8 L1 0.2 L1.6 1.6 L0 0.8 L-1.6 1.6 L-1 0.2 L-2 -0.8 L-0.6 -0.6 Z', C.maple));
    let g = at(x, b, p, opt.s || 1);
    if (opt.walk) g = G(g, '', 'p-walk', `--wx:${opt.walk}px;animation-duration:${opt.dur || 9}s`);
    return g;
  }
  const bather = (x, y, mud) => at(x, y, P('M-4 0 Q-4 -5 0 -5 Q4 -5 4 0 Z', mud ? C.mud2 : C.skin) + O(0, -7, 2.4, mud ? C.mud : C.skin) + P('M-2.4 -7.6 Q0 -10.2 2.4 -7.6 Z', C.hair) + (mud ? '' : R(-2.4, -9.6, 4.8, 1.2, C.white)));
  const prayer = (x, b, coat) => at(x, b, R(-1.6, -4, 1.4, 4, C.dark) + R(0.4, -4, 1.4, 4, C.dark) + P('M-2.8 -11 L2.8 -11 L3.4 -4 L-3.4 -4 Z', coat) + O(0.6, -12.8, 2.2, C.skin) + P('M-1.6 -13.6 Q0.6 -16.2 2.8 -13.6 Z', C.hair) + L(2.4, -9, 5, -11, C.skin, 1) + L(5, -11, 5.6, -16, C.brown2, 0.4) + lit(O(5.6, -16, 0.6, C.orange), -1) + G(O(5.6, -18, 0.9, C.white, ' opacity=".6"'), '', 'p-steam'));

  // ---------- 小物 ----------
  const bench = (x, b) => K.bench(x, b);
  const stoneLantern = (x, b) => at(x, b, R(-3, -2, 6, 2, C.stone2) + R(-1.2, -8, 2.4, 6, C.stone) + R(-3.4, -10, 6.8, 2, C.stone2) + R(-2.4, -15, 4.8, 5, C.stone) + P('M-4.4 -15 L0 -19 L4.4 -15 Z', C.stone2) + lit(R(-1.4, -14, 2.8, 2.6, C.light), -2));
  const redLantern = (x, y) => lit(L(x, y - 4, x, y - 2, C.dark, 0.4) + E(x, y + 1.6, 2.2, 3, C.lantern) + R(x - 1.4, y - 2, 2.8, 0.8, C.dark) + R(x - 1.4, y + 4.2, 2.8, 0.8, C.dark) + O(x, y + 1.6, 5, C.light, ' opacity=".18"'), -1);
  const sign = (x, b, col = C.brown) => at(x, b, R(-0.6, -14, 1.2, 14, C.brown2) + R(-7, -16, 14, 5, col) + R(-5, -14.4, 10, 1.4, C.cream));
  const hotSpringMark = (x, y, s = 1, col = C.lantern) => at(x, y, P('M-4 1 Q0 3.2 4 1 L4 2 Q0 4.6 -4 2 Z', col) + Q('M-2 0 Q-3 -2 -2 -4 Q-1 -6 -2 -8 M0 0 Q-1 -2 0 -4 Q1 -6 0 -8 M2 0 Q1 -2 2 -4 Q3 -6 2 -8', col, 0.7), s);
  const steam = (x, y, n = 3, s = 1) => { let g = ''; for (let i = 0; i < n; i++) g += G(at(x + (i - (n - 1) / 2) * 4 * s, y, E(0, 0, 3 * s, 4 * s, '#FFFFFF', ' opacity=".7"')), '', 'p-steam', `animation-delay:${-i * 1.1}s;animation-duration:${4 + i * 0.6}s`); return g; };
  const egret = (x, y, s = 1, d = 0) => at(x, y, G(G(P('M-8 0 Q-4 -4 0 -0.6 Q4 -4 8 0 Q4 -2 0 1 Q-4 -2 -8 0 Z', C.white) + P('M0 0 L6 1 L7 0.6 L6 1.6 Z', C.white) + L(-1, 1, -5, 2.4, C.apricot, 0.5), '', 'p-flap', `animation-delay:${d}s`), '', 'p-glide', `animation-delay:${d * 3}s`), s);
  const butterfly = (x, y, col, d = 0) => G(at(x, y, G(E(-1.6, 0, 1.8, 1.2, col) + E(1.6, 0, 1.8, 1.2, col) + R(-0.2, -1, 0.4, 2, C.dark), '', 'p-flap', `animation-delay:${d}s`)), '', 'p-glide', `animation-delay:${d * 2}s`);
  const roses = (x0, x1, y, seed) => { const r = rng(seed); let g = '', f = ''; for (let x = x0; x < x1; x += 5) { g += O(x, y - 3, 4, C.sage2); f += rp(x - 2 + r() * 4, y - 6 + r() * 3, 1.8, 1.8); } return g + P(f, r() > 0.5 ? C.rose : C.rose2); };

  // ---------- 遠山與薄霧 ----------
  function farLayer() {
    const fw = W + PAN * 0.15; let s = '';
    const ridge = (y, amp, seed, col, f1, f2) => { let d = `M-4 ${H}L-4 ${y}`; for (let xx = 0; xx <= fw + 10; xx += 10) d += `L${xx} ${N(y - amp * Math.sin(xx / f1 + seed) - amp * 0.5 * Math.sin(xx / f2 + seed * 2))}`; return P(d + `L${fw + 10} ${H}Z`, col); };
    s += ridge(140, 26, 1, C.far3, 70, 23) + G(R(-4, 150, fw + 8, 12, C.mist, ' opacity=".45"'), '', 'p-drift') + ridge(162, 20, 2, C.far, 48, 17) + G(R(-4, 172, fw + 8, 8, C.mist, ' opacity=".4"'), '', 'p-drift2') + ridge(182, 14, 3, C.far2, 33, 13);
    s += G(R(-4, 196, fw + 8, 6, C.mist, ' opacity=".5"'), '', 'p-drift2');
    return s;
  }
  function distLayer() {
    const f = 0.35, fw = W + PAN * f; let s = '';
    let d = `M-4 ${H}L-4 192`; for (let xx = 0; xx <= fw + 10; xx += 8) d += `L${xx} ${N(188 - 16 * Math.sin(xx / 52) - 6 * Math.sin(xx / 17 + 1) - (xx > X(0.8, f) - 60 ? 18 * Math.max(0, 1 - Math.abs(xx - X(0.95, f)) / 160) : 0))}`;
    s += P(d + `L${fw + 10} ${H}Z`, C.dist);
    // 樹林的點點質感，夾著幾片紅葉
    const r = rng(17); let dots = '', red = '';
    for (let i = 0; i < 240; i++) { const xx = r() * fw, yy = 176 + r() * 30; const q = rp(xx, yy, 2.4, 2); if (r() < 0.2) red += q; else dots += q; }
    s += P(dots, C.dist2) + P(red, '#CDA083');
    s += G(R(-4, 204, fw + 8, 5, C.mist, ' opacity=".55"'), '', 'p-drift');
    return s;
  }

  // ---------- 中景：山坡、溫泉旅館、碧雲寺 ----------
  function temple(x, b) { // 火山碧雲寺：橘黃琉璃瓦、燕尾翹脊、紅柱
    const roof = (cx, y, w, h, col) => P(`M${N(cx - w / 2 - 6)} ${N(y - h - 4)} Q${N(cx - w / 2 + 2)} ${N(y - h + 1)} ${N(cx - w / 2 + 6)} ${N(y - h)} L${N(cx + w / 2 - 6)} ${N(y - h)} Q${N(cx + w / 2 - 2)} ${N(y - h + 1)} ${N(cx + w / 2 + 6)} ${N(y - h - 4)} L${N(cx + w / 2)} ${y} L${N(cx - w / 2)} ${y} Z`, col) +
      R(cx - w / 2 + 6, y - h - 1.6, w - 12, 1.6, C.tile2) + O(cx - w / 2 - 6, y - h - 4.4, 1, C.tile2) + O(cx + w / 2 + 6, y - h - 4.4, 1, C.tile2);
    let s = R(-44, -4, 88, 4, C.stone2) + R(-40, -6, 80, 2, C.stone);
    // 兩側廂房
    s += R(-42, -18, 22, 12, C.cream) + R(20, -18, 22, 12, C.cream) + roof(-31, -18, 24, 6, C.tile) + roof(31, -18, 24, 6, C.tile);
    // 正殿
    s += R(-18, -26, 36, 20, C.cream) + R(-16, -24, 32, 18, '#E9D5B8');
    for (let i = -14; i <= 14; i += 7) s += R(i - 1, -24, 2, 18, C.pillar);
    s += roof(0, -26, 40, 9, C.tile) + roof(0, -35, 26, 6, C.tile2);
    // 屋脊上的剪黏龍、寶塔
    s += Q('M-12 -42 Q-8 -46 -4 -43 Q-2 -41 0 -43', C.mint, 1) + Q('M12 -42 Q8 -46 4 -43 Q2 -41 0 -43', C.mint, 1) + O(0, -44, 1.6, C.gold) + R(-0.5, -48, 1, 4, C.gold);
    s += O(-12, -42, 0.9, C.pink) + O(12, -42, 0.9, C.pink);
    // 石階
    for (let i = 0; i < 4; i++) s += R(-8 + i, 0 + i * 2, 16 - i * 2, 2, C.stone2);
    s += lit(R(-10, -20, 20, 10, C.light, ' opacity=".55"'), -1) + redLantern(-12, -24) + redLantern(12, -24) + redLantern(-31, -16) + redLantern(31, -16);
    return at(x, b, s);
  }
  function hotel(x, b, w, h, col, seed) { // 依山而建的溫泉旅館
    const r = rng(seed); let s = R(0, -h, w, h, col) + P(`M-2 ${-h} L${w / 2} ${-h - 6} L${w + 2} ${-h} Z`, C.brown2) + R(-1, -h, w + 2, 1.4, C.brown);
    let win = ''; for (let j = 0; j < h / 8 - 1; j++) for (let i = 0; i < w / 6 - 1; i++) if (r() < 0.65) win += rp(3 + i * 6, -h + 4 + j * 8, 3, 3.6);
    s += lit(P(win, C.light), -2) + hotSpringMark(w / 2, -h + 2, 0.6) + redLantern(2, -h + 6) + redLantern(w - 2, -h + 6);
    return at(x, b, s);
  }
  function midLayer() {
    const f = 0.6, x = (u) => X(u, f), b = 204; let s = '';
    // 一路起伏的山坡，右邊（碧雲寺）最高
    const hill = (u0, u1, h, col) => P(`M${x(u0)} ${b} Q${N((x(u0) + x(u1)) / 2)} ${b - h * 2} ${x(u1)} ${b} Z`, col);
    s += hill(-0.32, 0.12, 30, C.sage2) + hill(0.08, 0.5, 44, C.forest) + hill(0.42, 0.86, 52, C.sage2) + hill(0.74, 1.3, 70, C.forest);
    // 山路
    s += Q(`M${x(0.1)} ${b - 4} Q${x(0.25)} ${b - 30} ${x(0.36)} ${b - 22} T${x(0.6)} ${b - 34} T${x(0.86)} ${b - 46}`, C.cream, 2.2) + Q(`M${x(0.1)} ${b - 4} Q${x(0.25)} ${b - 30} ${x(0.36)} ${b - 22} T${x(0.6)} ${b - 34} T${x(0.86)} ${b - 46}`, C.stone2, 0.4, ' stroke-dasharray="3 3"');
    // 樹林：楓紅、綠樹、竹林混在一起
    const r = rng(33);
    for (let xx = x(-0.3); xx < x(1.28); xx += 9 + r() * 8) {
      const u = (xx - 240) / (PAN * f); if (u > 0.5 && u < 0.7) continue; // 溫泉街
      const yy = b - r() * 10; const k = r();
      if (k < 0.4) s += maple(xx, yy, 0.6 + r() * 0.25, (xx | 0), LEAF);
      else if (k < 0.75) s += bushy(xx, yy, 0.7 + r() * 0.4, k < 0.6 ? C.forest2 : C.sage2);
      else s += bamboo(xx, yy, 4, xx | 0);
    }
    // 關子嶺溫泉街：旅館沿山坡一層層往上
    s += hotel(x(0.5), b - 18, 26, 30, C.cream, 1) + hotel(x(0.53), b - 6, 30, 26, '#E8DCCB', 2) + hotel(x(0.575), b - 26, 24, 34, '#DCE2DA', 3) + hotel(x(0.61), b - 10, 28, 28, C.cream, 4) + hotel(x(0.65), b - 20, 22, 26, '#EAD9CF', 5) + hotel(x(0.68), b - 4, 26, 22, '#E8DCCB', 6);
    // 火山碧雲寺：在右邊的山頂上，前面有觀景平台
    const tx = x(1.0), ty = b - 70;
    s += R(tx - 46, ty, 92, 26, C.stone2) + P(rp(tx - 44, ty + 6, 88, 0.6) + rp(tx - 44, ty + 13, 88, 0.6) + rp(tx - 44, ty + 20, 88, 0.6), C.stone) + temple(tx, ty) + R(tx + 46, ty - 2, 30, 2, C.stone2) + R(tx + 46, ty, 30, 24, C.stone2) + Array.from({ length: 5 }, (_, i) => R(tx + 47 + i * 7, ty - 8, 0.8, 6, C.pillar)).join('') + R(tx + 46, ty - 8, 30, 0.8, C.pillar);
    s += maple(tx - 54, ty + 22, 0.9, 7) + maple(tx + 84, ty + 26, 0.9, 9) + bamboo(tx - 66, ty + 30, 5, 3);
    s += P(edge(-4, W + PAN * f + 4, b + 1, 1.4, 41, 6), C.sage);
    return s;
  }

  // ---------- 湖、溪、紅葉公園 ----------
  function waterLayer(id) {
    const f = 0.8, x = (u) => X(u, f), w = W + PAN * f, y0 = 205; const r = rng(51);
    let s = R(-4, y0, w + 8, H - y0, C.ground) ;
    // 西拉雅的湖：藍綠色湖面、山的倒影
    const l1 = x(0.16);
    s += P(`M-4 ${y0} L${N(l1)} ${y0} Q${N(l1 - 20)} 236 ${N(l1 + 6)} 266 L-4 266 Z`, `url(#tl${id})`);
    s += P(`M-4 ${y0} L${N(l1 - 4)} ${y0} L${N(l1 - 60)} 224 Q${N(l1 - 140)} 230 ${N(l1 - 220)} 222 L-4 226 Z`, C.lake3, ' opacity=".35"');
    let rip = ''; for (let i = 0; i < 36; i++) { const xx = r() * (l1 - 20), yy = 214 + r() * 48; rip += rp(xx, yy, 6 + r() * 18, 0.8); }
    s += G(P(rip, C.white, ' opacity=".55"'), '', 'p-shim');
    s += egret(x(-0.1), 170, 0.9, 0) + egret(x(0.02), 182, 0.7, -1.4) + egret(x(0.1), 164, 0.8, -2.2);
    // 小步道沿湖
    s += Q(`M${N(l1 + 4)} 266 Q${N(l1 - 10)} 236 ${N(l1 + 14)} ${y0 + 2}`, C.cream, 2);
    // 寶泉橋下的溪：從山裡流出來，越近越寬
    const sc = x(0.34);
    s += P(`M${N(sc - 8)} ${y0} L${N(sc + 8)} ${y0} Q${N(sc + 20)} 236 ${N(sc + 38)} 266 L${N(sc - 34)} 266 Q${N(sc - 18)} 236 ${N(sc - 8)} ${y0} Z`, `url(#tl${id})`);
    let flow = ''; for (let i = 0; i < 18; i++) { const t = r(), yy = y0 + 4 + t * 58, hw = 8 + t * 28; flow += rp(sc - hw * 0.8 + r() * hw * 1.4, yy, 4 + t * 8, 0.7); }
    s += G(P(flow, C.white, ' opacity=".7"'), '', 'p-flow');
    // 溪邊石頭
    s += E(sc - 30, 262, 6, 3, C.rock) + E(sc + 34, 262, 7, 3.4, C.rock2) + E(sc - 14, 228, 3, 1.6, C.rock) + E(sc + 16, 236, 4, 2, C.rock2);
    // 寶泉橋：灰白石拱、朱紅欄杆
    const by = 230;
    s += P(`M${N(sc - 46)} ${by + 14} L${N(sc - 46)} ${by} L${N(sc + 46)} ${by} L${N(sc + 46)} ${by + 14} L${N(sc + 30)} ${by + 14} Q${N(sc)} ${by + 2} ${N(sc - 30)} ${by + 14} Z`, C.stone);
    s += R(sc - 46, by - 1.6, 92, 2, C.stone2);
    for (let xx = sc - 44; xx <= sc + 44; xx += 6) s += R(xx - 0.6, by - 8, 1.2, 7, C.pillar);
    s += R(sc - 46, by - 9, 92, 1.6, C.pillar) + R(sc - 46, by - 5, 92, 0.8, C.pillar);
    s += K.person(sc - 14, by - 1, C.brick, { scarf: C.cream, tripod: true, s: 0.75 }) + K.person(sc + 8, by - 1, C.navy, { scarf: C.apricot, s: 0.75 }) + K.person(sc + 14, by - 1, C.m1, { s: 0.75 });
    // 紅葉公園：楓樹、木造涼亭、石階、落葉步道
    const p0 = x(0.18), p1 = x(0.3);
    let lv = ''; for (let i = 0; i < 70; i++) lv += rp(p0 + r() * (p1 - p0 + 60), 236 + r() * 26, 1.4, 1);
    s += P(lv, C.maple2) + Q(`M${N(p0)} 262 Q${N((p0 + p1) / 2)} 236 ${N(p1 + 20)} 250`, C.ground2, 3);
    s += at(x(0.24), 244, R(-14, -2, 28, 2, C.brown) + R(-12, -16, 1.6, 14, C.brown2) + R(10.4, -16, 1.6, 14, C.brown2) + P('M-18 -16 Q0 -28 18 -16 L14 -14 L-14 -14 Z', C.brown) + R(-0.5, -30, 1, 4, C.brown2) + bench(0, 0));
    for (let i = 0; i < 4; i++) s += R(x(0.205) + i * 4, 250 - i * 3, 8, 3, C.stone);
    s += maple(x(0.185), 244, 0.9, 11) + maple(x(0.215), 238, 0.75, 12) + maple(x(0.27), 240, 0.85, 13) + maple(x(0.295), 246, 0.95, 14) + maple(x(0.4), 238, 0.8, 15) + maple(x(0.43), 246, 0.9, 16);
    s += K.person(x(0.255), 252, C.green2, { scarf: C.maple, walk: 14, dur: 12, s: 0.8 }) + kid(x(0.23), 256, C.pink, { s: 0.9 }) + K.person(x(0.28), 254, C.lav, { scarf: C.cream, s: 0.8 });
    // 溫泉街到碧雲寺之間的草坡、上山石階
    s += P(`M${N(x(0.44))} ${y0} L${N(w + 4)} ${y0} L${N(w + 4)} 266 L${N(x(0.44) - 10)} 266 Z`, '#D6D9BE') + P(edge(x(0.44), w + 4, y0 + 22, 3, 71, 8).replace(/Z$/, 'Z'), '#CDD2B2');
    let tuft = ''; for (let i = 0; i < 60; i++) tuft += rp(x(0.44) + r() * (w - x(0.44)), 214 + r() * 50, 2.2, 1.2); s += P(tuft, C.sage);
    for (let i = 0; i < 9; i++) s += R(x(0.98) - 30 + i * 3.6, 262 - i * 6.4, 10, 2.4, C.stone);
    for (let i = 0; i < 14; i++) { const uu = 0.5 + i * 0.055, yy = 222 + ((i * 37) % 30); s += i % 3 === 1 ? bushy(x(uu), yy, 0.8 + (i % 2) * 0.3, C.forest2) : i % 3 === 2 ? bamboo(x(uu), yy, 4, 30 + i) : maple(x(uu), yy, 0.75 + (i % 2) * 0.2, 40 + i); }
    s += K.person(x(0.97), 240, C.navy, { scarf: C.cream, s: 0.7, walk: 10, dur: 12 }) + K.person(x(1.0), 228, C.maple3, { s: 0.65 });
    // 溫泉街前的坡道、遠處的觀光區
    s += maple(x(0.47), 240, 0.8, 17) + bushy(x(0.5), 246, 0.8) + bamboo(x(0.53), 244, 5, 4) + maple(x(0.72), 240, 0.85, 18) + bamboo(x(0.75), 246, 6, 5) + maple(x(0.8), 244, 0.9, 19) + bushy(x(0.84), 240, 0.9, C.forest2) + maple(x(0.88), 246, 0.85, 20);
    s += butterfly(x(0.22), 220, C.lemon, 0) + butterfly(x(0.45), 226, C.pink, -1) + butterfly(x(0.78), 222, C.mint, -2);
    // 山間鳥
    s += K.gull(x(0.5), 160, 0.7, -0.8) + K.gull(x(0.62), 148, 0.6, -1.6);
    return s;
  }
  // ---------- 山路：遊覽車、汽車、機車、自行車 ----------
  function roadLayer() {
    const f = 0.9, w = W + PAN * f, y = 212; let s = '';
    s += R(-4, y, w + 8, 6, '#B8B2AE') + R(-4, y + 2.6, w + 8, 0.6, C.cream) + R(-4, y + 6, w + 8, 2, C.sage2);
    // 護欄
    let rail = ''; for (let xx = 0; xx < w; xx += 10) rail += rp(xx, y - 5, 1, 5);
    s += P(rail, '#C9CCD2') + R(-4, y - 5, w + 8, 1.4, '#D9DCE2') + R(-4, y - 2.6, w + 8, 0.8, '#C9CCD2');
    // 指標
    for (let xx = 60; xx < w; xx += 260) s += at(xx, y, R(-0.6, -18, 1.2, 18, C.dark) + RR(-9, -24, 18, 7, 1, C.green2) + R(-7, -21.4, 14, 1, C.white, ' opacity=".8"'));
    const tourBus = () => RR(0, -15, 54, 14, 3, C.cream) + R(0, -8, 54, 2.4, C.maple) + R(0, -5.4, 54, 1, C.apricot) + O(10, -0.6, 2, C.dark) + O(44, -0.6, 2, C.dark) + lit(P(Array.from({ length: 7 }, (_, i) => rp(3 + i * 7, -13, 5, 4)).join(''), C.light2)) + R(50, -13, 3.6, 6, C.sky);
    const car = (col) => P('M0 -3 L4 -7 L13 -7 L17 -3 L20 -3 L20 0 L-2 0 L-2 -3 Z', col) + R(5, -6.4, 3.4, 2.6, C.sky) + R(9.4, -6.4, 3.4, 2.6, C.sky) + O(2.4, 0, 1.6, C.dark) + O(15, 0, 1.6, C.dark) + lit(R(18.6, -2.6, 1.4, 1, C.light));
    const scooter = (col) => O(0, -1.6, 1.6, C.dark) + O(9, -1.6, 1.6, C.dark) + P('M0 -2 L9 -2 L8 -5 L3 -5 L2 -3 Z', col) + L(8, -5, 7, -9, C.dark, 0.6) + K.person(4, -4, C.navy, { s: 0.6 }) + O(4, -12.4, 1.6, C.white);
    const bike = () => O(0, -3, 3, 'none', ` style="stroke:${C.dark};stroke-width:.7"`) + O(9, -3, 3, 'none', ` style="stroke:${C.dark};stroke-width:.7"`) + Q('M0 -3 L4 -8 L9 -3 M4 -8 L8 -8', C.dark, 0.7) + K.person(5, -6, C.maple, { s: 0.75 });
    s += G(at(-80, y + 1, tourBus()), '', 'p-run', `--rx:${N(w + 200)}px;animation-duration:40s;animation-delay:-6s`);
    s += G(at(w + 60, y + 4, G(tourBus(), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 200)}px;animation-duration:46s;animation-delay:-28s`);
    s += G(at(-40, y + 4, car(C.sky)), '', 'p-run', `--rx:${N(w + 100)}px;animation-duration:26s;animation-delay:-12s`) + G(at(w + 40, y + 5, G(car(C.rose), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 100)}px;animation-duration:30s;animation-delay:-3s`);
    s += G(at(-30, y + 5, scooter(C.mint)), '', 'p-run', `--rx:${N(w + 80)}px;animation-duration:22s;animation-delay:-17s`) + G(at(-30, y + 4, bike()), '', 'p-run', `--rx:${N(w + 80)}px;animation-duration:64s;animation-delay:-30s`);
    // 停車場
    s += at(X(0.5, f), y - 6, R(-20, -1, 40, 1, C.cream) + Array.from({ length: 4 }, (_, i) => R(-18 + i * 10, -6, 0.6, 5, C.cream)).join('') + RR(-26, -16, 7, 7, 1, C.sky) + R(-23, -13.6, 1.2, 3, C.white));
    return s;
  }

  // ---------- 近景 ----------
  function arwin(x, b) { // 後壁湖濱雅聞：白色歐式建築、藍玻璃窗、玫瑰花園
    let s = R(-34, -40, 68, 40, '#F7F4EF') + R(-36, -42, 72, 2.4, C.white) + R(-12, -54, 24, 14, '#F7F4EF') + P('M-14 -54 L0 -62 L14 -54 Z', C.white) + R(-36, -42.6, 72, 0.8, C.stone2);
    let win = ''; for (let i = -28; i < 28; i += 9) win += rp(i, -34, 5, 10) + rp(i, -18, 5, 12);
    s += P(win, C.glass) + lit(P(win, C.light, ' opacity=".5"'), -2) + R(-6, -52, 12, 8, C.glass);
    s += RR(-16, -48, 32, 6, 1, C.white) + `<text x="0" y="-43.6" text-anchor="middle" font-size="5" font-family="Georgia, serif" letter-spacing="1.2" fill="${C.ink}">ARWIN</text>`;
    // 花架
    s += at(44, 0, R(-10, -22, 1.4, 22, C.white) + R(8.6, -22, 1.4, 22, C.white) + Q('M-10 -22 Q0 -32 10 -22', C.white, 1.4) + O(-6, -24, 3, C.rose) + O(5, -26, 3, C.rose) + O(0, -29, 3, C.rose2) + O(-9, -16, 2.6, C.sage2) + O(9, -14, 2.6, C.sage2));
    return at(x, b, s);
  }
  function mudPool(x, b) { // 泥漿溫泉：岩石圍的露天池、木棚、木桶、毛巾
    let s = '';
    s += at(0, 0, R(-26, -34, 2, 34, C.brown2) + R(24, -34, 2, 34, C.brown2) + P('M-32 -34 L0 -44 L32 -34 L28 -32 L-28 -32 Z', C.brown) + R(-30, -33, 60, 1.4, C.brown2));
    s += E(0, -4, 30, 7, C.mud2) + E(0, -5, 26, 5, C.mud) + G(E(-6, -5, 8, 1.2, '#B5A493', ' opacity=".7"') + E(10, -4, 6, 1, '#B5A493', ' opacity=".7"'), '', 'p-shim');
    const r = rng(4); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; s += E(Math.cos(a) * 29, -4 + Math.sin(a) * 6.4, 4 + r() * 2, 2.6, i % 2 ? C.rock : C.rock2); }
    s += bather(-8, -4, true) + bather(6, -4, false) + bather(14, -3, true);
    s += steam(-6, -14, 3) + steam(10, -12, 2);
    // 木桶、竹勺、毛巾
    s += at(-38, 0, R(-4, -8, 8, 8, C.brown) + R(-4, -6, 8, 0.8, C.dark) + R(-4, -2.6, 8, 0.8, C.dark) + L(3, -8, 8, -14, C.bamboo, 0.8) + E(8.6, -14.6, 1.6, 1, C.bamboo));
    s += at(36, 0, R(-6, -10, 12, 1, C.brown2) + R(-5, -10, 3, 6, C.white) + R(-1, -10, 3, 5, C.cream) + R(3, -10, 3, 6, C.white) + R(-6, -10, 1, 10, C.brown2) + R(5, -10, 1, 10, C.brown2));
    return at(x, b, s);
  }
  function shopHouse(x, b, w, h, col, opt = {}) { // 溫泉老街的復古街屋
    let s = R(0, -h, w, h, col) + R(-1.4, -h - 2, w + 2.8, 2.4, C.brown2) + R(0, -h * 0.55, w, 1.6, C.brown);
    s += lit(R(2, -h + 4, w - 4, h * 0.4 - 4, C.light, ' opacity=".7"') + R(2, -h * 0.5, w - 4, h * 0.5 - 2, C.light, ' opacity=".8"'), -((x | 0) % 4));
    s += R(w / 2 - 8, -h - 8, 16, 6, C.brown) + R(w / 2 - 6, -h - 6.6, 12, 3, C.cream, ' opacity=".9"');
    if (opt.mark) s += hotSpringMark(w / 2, -h - 3.6, 0.45, C.lantern);
    s += redLantern(2, -h * 0.55 + 2) + redLantern(w - 2, -h * 0.55 + 2);
    if (opt.goods) s += P(rp(4, -5, 3, 3) + rp(9, -5, 3, 3) + rp(14, -5, 3, 3), opt.goods);
    s += O(-2, -2, 2.6, C.sage2) + R(-3.4, -1.4, 2.8, 1.4, C.brick);
    return at(x, b, s);
  }
  function waterFire(x, b) { // 水火同源：岩壁圍著的小池，火在水面上燒
    let s = P('M-34 0 L-30 -22 L-20 -34 L-6 -30 L4 -38 L18 -32 L30 -20 L34 0 Z', C.rock2) + P('M-26 0 L-24 -16 L-14 -24 L0 -22 L14 -26 L26 -14 L28 0 Z', C.rock);
    s += O(-24, -18, 2.4, C.sage2) + O(20, -24, 2, C.sage2) + O(28, -10, 2.4, C.sage);
    s += E(0, -6, 20, 4.6, C.lake3) + G(E(-6, -6, 6, 0.9, C.white, ' opacity=".6"') + E(8, -5, 5, 0.8, C.white, ' opacity=".6"'), '', 'p-shim');
    const flame = (fx, h, d) => G(at(fx, -6, P(`M-3 0 Q-4 ${-h * 0.5} 0 ${-h} Q4 ${-h * 0.5} 3 0 Z`, C.orange) + P(`M-1.6 0 Q-2 ${-h * 0.4} 0 ${-h * 0.7} Q2 ${-h * 0.4} 1.6 0 Z`, '#F7D27A')), '', 'p-flame', `animation-delay:${d}s`);
    s += flame(-4, 14, 0) + flame(2, 18, -0.4) + flame(7, 11, -0.8) + O(1, -10, 12, C.light, ' opacity=".2"');
    s += fern(-30, 0, 0.9) + fern(32, 0, 1) + fern(-18, 0, 0.7);
    for (let i = 0; i < 4; i++) s += R(36 + i * 5, -i * 3 - 2, 8, 2, C.stone);
    return at(x, b, s);
  }
  function nearLayer() {
    const f = 1, x = (u) => X(u, f), w = W + PAN * f; let s = '';
    s += P(edge(-4, w + 4, 266, 1.6, 61, 5), C.ground) + R(-4, 284, w + 8, H - 284, C.ground2) + Q(`M-4 284 L${w + 4} 284`, C.brown, 0.6);
    // 落葉
    const r = rng(9); let lv1 = '', lv2 = '', lv3 = '';
    for (let i = 0; i < 160; i++) { const q = rp(r() * w, 268 + r() * 30, 1.6, 1.1); const k = r(); if (k < 0.4) lv1 += q; else if (k < 0.75) lv2 += q; else lv3 += q; }
    s += P(lv1, C.maple) + P(lv2, C.apricot) + P(lv3, C.maple3);
    // ---- 後壁湖濱雅聞 ----
    s += arwin(x(-0.12), 270) + roses(x(-0.2), x(-0.15), 272, 1) + roses(x(-0.08), x(-0.02), 272, 2) + R(x(-0.05), 268, 1, 1, C.cream);
    s += at(x(0.0), 270, RR(-4, -6, 8, 6, 1, C.brick) + O(-2, -8, 2.4, C.rose) + O(2, -9, 2.4, C.rose2) + O(0, -11, 2, C.rose)) + at(x(0.02), 270, RR(-3, -5, 6, 5, 1, C.brick) + O(0, -7, 2.6, C.rose));
    s += K.person(x(-0.03), 273, C.cream, { scarf: C.rose, tripod: true }) + K.person(x(-0.17), 273, C.green2, { bag: true, walk: 14, dur: 10 });
    // ---- 紅葉公園入口 ----
    s += maple(x(0.08), 270, 1.5, 21) + maple(x(0.14), 272, 1.3, 22) + sign(x(0.11), 272, C.green2) + bench(x(0.17), 272) + stoneLantern(x(0.19), 272);
    s += kid(x(0.125), 276, C.lemon) + K.person(x(0.135), 276, C.maple3, { scarf: C.cream, walk: -12, dur: 10 }) + K.person(x(0.2), 276, C.navy, { scarf: C.apricot, tripod: true });
    // ---- 關子嶺溫泉老街 ----
    s += shopHouse(x(0.26), 270, 28, 34, C.cream, { mark: true }) + shopHouse(x(0.3), 270, 24, 30, '#E8D8C8', { goods: C.maple }) + shopHouse(x(0.335), 270, 30, 36, '#DDD5C5', { mark: true }) + shopHouse(x(0.375), 270, 24, 30, '#EADCCF', { goods: C.apricot });
    for (let i = 0; i < 5; i++) s += R(x(0.41) + i * 5, 272 - i * 2, 9, 2, C.stone);
    s += K.person(x(0.28), 276, C.brick, { shop: C.lemon, walk: 18, dur: 11 }) + K.person(x(0.32), 276, C.sage2, { scarf: C.maple, walk: -16, dur: 9 }) + K.person(x(0.36), 276, C.dark, {}) + K.person(x(0.39), 276, C.lav, { case: C.mint, walk: 20, dur: 13 });
    // ---- 泥漿溫泉 ----
    s += mudPool(x(0.48), 274) + bamboo(x(0.54), 272, 6, 8) + maple(x(0.43), 272, 1.1, 23);
    // ---- 火山碧雲寺山門前 ----
    const tx = x(0.64);
    s += at(tx, 270, R(-30, -36, 3.6, 36, C.pillar) + R(26.4, -36, 3.6, 36, C.pillar) + R(-30, -36, 60, 4, C.pillar) + P('M-40 -40 Q-30 -36 -24 -40 L24 -40 Q30 -36 40 -40 L32 -48 L-32 -48 Z', C.tile) + R(-12, -46, 24, 5, C.brown) + R(-9, -44.6, 18, 2, C.cream) + R(-24, -40, 48, 1.2, C.tile2));
    s += redLantern(tx - 20, 238) + redLantern(tx + 20, 238);
    s += at(tx + 50, 272, R(-7, -3, 14, 3, C.stone2) + P('M-8 -12 Q0 -16 8 -12 L6 -3 L-6 -3 Z', C.brown2) + R(-9, -13, 18, 1.6, C.brown) + steam(0, -16, 2, 0.7));
    s += prayer(tx + 36, 276, C.navy) + prayer(tx + 62, 276, C.maple3) + K.person(tx - 10, 276, C.green2, { scarf: C.cream, walk: 16, dur: 10 });
    s += stoneLantern(tx - 40, 272) + stoneLantern(tx + 40, 272);
    // ---- 水火同源 ----
    s += waterFire(x(0.83), 272) + maple(x(0.76), 272, 1.3, 24) + bamboo(x(0.9), 272, 7, 9) + sign(x(0.88), 274, C.brown);
    s += K.person(x(0.8), 278, C.lav, { scarf: C.rose, tripod: true }) + kid(x(0.87), 280, C.mint);
    s += shopHouse(x(0.56), 270, 26, 32, '#E8D8C8', { mark: true }) + K.person(x(0.585), 276, C.cream, { cup: true, scarf: C.maple });
    s += maple(x(0.96), 272, 1.4, 25) + bench(x(1.0), 274) + K.person(x(1.02), 278, C.brick, { shop: C.apricot, walk: -18, dur: 11 }) + maple(x(1.08), 272, 1.2, 26) + stoneLantern(x(1.12), 274);
    return s;
  }
  // ---------- 飄落的楓葉 ----------
  function leaves() {
    const band = (seed, n, sz, cls, dur) => {
      const r = rng(seed); const ds = LEAF.slice(0, 4).map(() => '');
      for (let i = 0; i < n; i++) { const xx = r() * W, yy = r() * H, k = (r() * 4) | 0, s2 = sz * (0.7 + r() * 0.6), a = r() * 3;
        for (const dy of [0, H]) ds[k] += `M${N(xx)} ${N(yy + dy - s2)}l${N(s2 * 0.35)} ${N(s2 * 0.7)} ${N(s2 * 0.65)} ${N(-s2 * 0.15 + a * 0.1)} ${N(-s2 * 0.4)} ${N(s2 * 0.6)} ${N(s2 * 0.2)} ${N(s2 * 0.6)} ${N(-s2 * 0.8)} ${N(-s2 * 0.25)} ${N(-s2 * 0.8)} ${N(s2 * 0.25)} ${N(s2 * 0.2)} ${N(-s2 * 0.6)} ${N(-s2 * 0.4)} ${N(-s2 * 0.6)} ${N(s2 * 0.65)} ${N(s2 * 0.15)}z`; }
      return G(G(ds.map((d, k) => (d ? P(d, LEAF[k]) : '')).join(''), '', 'p-lsway'), '', cls, `animation-duration:${dur}s`);
    };
    return band(3, 10, 2.4, 'p-snow', 26) + band(7, 7, 3.2, 'p-snow', 18) + band(11, 4, 4, 'p-snow', 12);
  }
  function sky(id) {
    return `<defs><linearGradient id="tk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.skyT}"/><stop offset=".5" stop-color="${C.skyM}"/><stop offset=".82" stop-color="${C.skyL}"/><stop offset="1" stop-color="${C.glow}"/></linearGradient>` +
      `<radialGradient id="ts${id}"><stop offset="0" stop-color="#FCE8C4" stop-opacity=".9"/><stop offset="1" stop-color="#FCE8C4" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="tl${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.lake2}"/><stop offset="1" stop-color="${C.lake3}"/></linearGradient></defs>` +
      R(0, 0, W, H, `url(#tk${id})`) +
      G(O(360, 150, 70, `url(#ts${id})`) + O(360, 150, 16, '#F8DDAE'), '', 'p-sun') +
      G(cloudBlob(90, 60, 30, '#F2E6D6') + cloudBlob(300, 44, 24, '#EEE3D8'), '', 'p-drift') +
      G(cloudBlob(200, 92, 26, '#F4E2CC') + cloudBlob(430, 80, 22, '#F0DECB'), '', 'p-drift2') +
      G(R(0, 0, W, H, '#7D6F92'), '', 'p-dusk');
  }
  function draw(id) {
    return sky(id) +
      layer(0.15, farLayer(), false) +
      layer(0.35, distLayer(), false) +
      R(0, 0, W, H, '#6F6894', ' class="p-night p-n1"') +
      layer(0.6, midLayer()) +
      layer(0.8, waterLayer(id), false) +
      layer(0.9, roadLayer()) +
      layer(1, nearLayer()) +
      R(0, 0, W, H, '#7C6F9E', ' class="p-night p-n2"') +
      leaves();
  }
  Illust.register('tainan', '臺南・關子嶺 秋冬', ['台南', '臺南', '關子嶺', '关子岭', 'tainan', '白河', '西拉雅', '後壁'], draw, { vb: `0 0 ${W} ${H}`, cls: 'paper' });
})();
