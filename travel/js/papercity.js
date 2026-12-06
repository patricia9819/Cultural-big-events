/* 旅帖 TABI NOTE ── 東京・橫濱 冬日紙雕全景
   多層剪紙由遠到近疊起來，鏡頭慢慢從東京（左）移到橫濱（右），每層移動速度不同產生視差；
   天色從冬日夕陽慢慢變成藍調夜色，城市燈光陸續亮起。 */
(function () {
  if (!window.Illust) return;
  const W = 480, H = 300, PAN = 1020; // 畫面寬 480；最前景全長 1500，鏡頭移動 1020

  const C = {
    skyT: '#7A82AE', skyM: '#B4A6CA', skyL: '#EDC3B6', glow: '#F7DDB9',
    far: '#B7BCD4', far2: '#A8AECB', fuji: '#C4C7DD', fujiS: '#B3B7D0', snow: '#F7F3F1',
    dist: '#A4A7C5', dist2: '#989CBC', dist3: '#AFAACB',
    m1: '#C9B6C5', m2: '#B2BECB', m3: '#D6C7B6', m4: '#A9B8AF', m5: '#BEB3D1', m6: '#C3C9D6',
    water: '#9AAFC8', water2: '#B4C1D8', water3: '#8BA1BD', ref1: '#F1C7C6', ref2: '#F3DDAC', ref3: '#C9B9E2',
    brick: '#C8907D', brick2: '#B37D6D', slate: '#8D8B98', red: '#D7867A', red2: '#C46E66', vermil: '#D9785F',
    orange: '#E3A07F', white: '#F5EFE8', cream: '#EEE3D2', silver: '#DDE0EA', silver2: '#C6CADA',
    green: '#94B59B', green2: '#7F9F8B', pine: '#6E8B7B', forest: '#7C9784', gold: '#E6C68C',
    light: '#FFE6A0', light2: '#F7EBCB', pink: '#ECB7C5', mint: '#AADACB', lav: '#C7B6E0', lemon: '#F2E3A6', sky: '#A8C6DC',
    ink: '#5D576F', dark: '#4A4559', road: '#9A96A8', walk: '#CFC6BE', wood: '#A4826C', wood2: '#8C6E5E',
    skin: '#F0D5C2', hair: '#4E4757', navy: '#4D5470', ginkgo: '#E9CF86',
  };

  // ---------- 小工具 ----------
  const N = (v) => Math.round(v * 10) / 10;
  function rng(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
  const R = (x, y, w, h, f, ex = '') => `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" fill="${f}"${ex}/>`;
  const RR = (x, y, w, h, rx, f, ex = '') => `<rect x="${N(x)}" y="${N(y)}" width="${N(w)}" height="${N(h)}" rx="${rx}" fill="${f}"${ex}/>`;
  const P = (d, f, ex = '') => `<path d="${d}" fill="${f}"${ex}/>`;
  const O = (x, y, r, f, ex = '') => `<circle cx="${N(x)}" cy="${N(y)}" r="${N(r)}" fill="${f}"${ex}/>`;
  const E = (x, y, rx, ry, f, ex = '') => `<ellipse cx="${N(x)}" cy="${N(y)}" rx="${N(rx)}" ry="${N(ry)}" fill="${f}"${ex}/>`;
  const L = (x1, y1, x2, y2, col, w = 1, ex = '') => `<path d="M${N(x1)} ${N(y1)}L${N(x2)} ${N(y2)}" fill="none" style="stroke:${col};stroke-width:${w}"${ex}/>`;
  const Q = (d, col, w = 1, ex = '') => `<path d="${d}" fill="none" style="stroke:${col};stroke-width:${w}"${ex}/>`;
  const G = (inner, tr = '', cls = '', st = '') => `<g${tr ? ` transform="${tr}"` : ''}${cls ? ` class="${cls}"` : ''}${st ? ` style="${st}"` : ''}>${inner}</g>`;
  const at = (x, y, inner, s = 1) => G(inner, `translate(${N(x)} ${N(y)})${s !== 1 ? ` scale(${s})` : ''}`);
  const rp = (x, y, w, h) => `M${N(x)} ${N(y)}h${N(w)}v${N(h)}h${N(-w)}z`; // 很多小窗戶合成一條路徑，畫起來比較快
  const lit = (inner, d = 0) => G(inner, '', 'p-lit', d ? `animation-delay:${d}s` : '');
  // 手剪的紙邊：稍微不規則的稜線
  function edge(x0, x1, y, amp, seed, step = 6) {
    const r = rng(seed); let d = `M${x0} ${H + 2}L${x0} ${N(y + (r() - 0.5) * amp)}`;
    for (let x = x0 + step; x <= x1; x += step) d += `L${x} ${N(y + (r() - 0.5) * amp)}`;
    return d + `L${x1} ${H + 2}Z`;
  }
  // 一層紙：先畫一份往右下錯開的影子，再畫本體；p-pan 讓整層跟著鏡頭移動
  function layer(f, inner, shadow = true) {
    const d = N(-PAN * f);
    return `<g class="p-mx" style="--k:${f}"><g class="p-pan" style="--d:${d}px">${shadow ? `<g class="p-sh" transform="translate(1.4 2)">${inner}</g>` : ''}${inner}</g></g>`;
  }
  const X = (u, f) => 240 + u * PAN * f; // 鏡頭在 u（0 東京 → 1 橫濱）時，畫面中間在這層的位置

  // ---------- 人物、生活小物 ----------
  function person(x, b, coat, opt = {}) {
    const s = opt.s || 1; let p = '';
    if (opt.kimono) {
      p += P('M-3.2 -11 L3.2 -11 L4.4 0 L-4.4 0 Z', coat) + R(-3.3, -8.2, 6.6, 1.6, opt.obi || C.gold);
    } else {
      p += R(-1.8, -4.6, 1.4, 4.6, C.dark) + R(0.4, -4.6, 1.4, 4.6, C.dark) + P('M-2.8 -11 L2.8 -11 L3.4 -4 L-3.4 -4 Z', coat);
      if (opt.scarf) p += R(-2.4, -11.2, 4.8, 1.4, opt.scarf);
    }
    p += O(0, -13.2, 2.3, C.skin) + P('M-2.4 -13.6 Q0 -16.6 2.4 -13.6 Z', opt.hairC || C.hair);
    if (opt.bag) p += R(3.2, -6, 3, 2.2, C.dark);
    if (opt.case) p += RR(3.6, -6.4, 4.4, 6.4, 1, opt.case) + L(4.6, -6.4, 4.6, -8.4, C.dark, 0.6);
    if (opt.dog) p += at(7, 0, E(0, -2.2, 3, 1.6, C.wood) + O(2.8, -3.4, 1.2, C.wood) + L(-2.4, -2.4, -3.6, -3.6, C.wood, 0.8) + L(-3, -9, 2.4, -3.2, C.dark, 0.4));
    if (opt.tripod) p += L(5, 0, 6.4, -9, C.dark, 0.6) + L(8, 0, 6.4, -9, C.dark, 0.6) + L(6.4, 0, 6.4, -9, C.dark, 0.6) + R(4.8, -11.2, 3.4, 2.4, C.dark);
    if (opt.umb) p += P('M-6 -15 Q0 -22 6 -15 Z', opt.umb) + L(0, -15, 0, -9, C.dark, 0.5);
    let g = at(x, b, p, s);
    if (opt.walk) g = G(g, '', 'p-walk', `--wx:${opt.walk}px;animation-duration:${opt.dur || 9}s;animation-delay:${opt.delay || 0}s`);
    return g;
  }
  const lamp = (x, b, h = 22) => at(x, b, R(-0.7, -h, 1.4, h, C.dark) + R(-2.2, 0, 4.4, 1.2, C.dark) + P(`M-3 ${-h} L3 ${-h} L2 ${-h - 4} L-2 ${-h - 4} Z`, C.dark) + lit(R(-1.8, -h - 3.4, 3.6, 3, C.light) + O(0, -h - 2, 5, C.light, ' opacity=".25"'), -3));
  const mailbox = (x, b) => at(x, b, R(-1, -5, 2, 5, C.dark) + RR(-2.6, -11, 5.2, 7, 1.6, C.red) + R(-1.6, -9, 3.2, 0.8, C.dark));
  const vending = (x, b, col = C.sky) => at(x, b, R(-4, -15, 8, 15, col) + lit(R(-3, -13.6, 6, 5, C.light2)) + R(-3, -7.4, 6, 1.4, C.dark) + R(-1, -4, 2, 2.4, C.dark));
  const bench = (x, b) => at(x, b, R(-6, -4.4, 12, 1.4, C.wood) + R(-6, -7.4, 12, 1.2, C.wood) + R(-5, -3, 1, 3, C.dark) + R(4, -3, 1, 3, C.dark));
  const bollard = (x, b) => at(x, b, RR(-1.8, -5, 3.6, 5, 1.4, C.dark) + R(-2.4, -5.4, 4.8, 1.2, C.dark));
  const buoy = (x, b) => at(x, b, R(-0.8, -14, 1.6, 14, C.wood2) + O(0, -9, 3.4, C.red) + O(0, -9, 1.8, C.white) + R(-0.6, -12.4, 1.2, 1.6, C.white) + R(-0.6, -7.2, 1.2, 1.6, C.white));
  const scope = (x, b) => at(x, b, R(-0.8, -8, 1.6, 8, C.dark) + P('M-4 -10 L3 -12 L4 -9 L-3 -7.4 Z', C.navy) + R(-2.4, -1, 4.8, 1, C.dark));
  const signal = (x, b) => at(x, b, R(-0.6, -20, 1.2, 20, C.dark) + RR(-2, -26, 4, 8, 1, C.dark) + O(0, -24, 1.1, C.red, ' class="p-sig"') + O(0, -20.4, 1.1, C.mint, ' class="p-sig2"'));
  const reeds = (x, b, n = 6, seed = 1) => { const r = rng(seed); let s = ''; for (let i = 0; i < n; i++) { const xx = (i - n / 2) * 2 + r() * 1.4, h = 8 + r() * 7; s += Q(`M${N(xx)} 0 Q${N(xx + 1)} ${N(-h / 2)} ${N(xx + 2.4)} ${N(-h)}`, C.wood, 0.7) + E(xx + 2.4, -h, 0.8, 2, C.ginkgo); } return G(at(x, b, s), '', 'p-sway2'); };
  function bareTree(x, b, s = 1, col = C.wood2, blos) {
    let t = P('M-1.6 0 L-1 -16 L-5 -26 L-4 -27 L-0.4 -19 L0 -30 L1.4 -30 L1.2 -20 L5 -27 L6 -26 L1.6 -15 L1.8 0 Z', col);
    t += Q('M-0.6 -22 Q-6 -24 -9 -21 M0.6 -24 Q6 -28 9 -24 M-3 -24 Q-4 -30 -7 -31', col, 0.8);
    if (blos) { const r = rng(x | 0); for (let i = 0; i < 16; i++) t += O(-9 + r() * 18, -32 + r() * 13, 0.9 + r() * 0.8, blos, ' opacity=".85"'); }
    return at(x, b, t, s);
  }
  function lightTree(x, b, s = 1) { // 丸之內的香檳金行道樹燈
    let t = bareTree(0, 0, 1, C.wood2); const r = rng((x * 7) | 0); let dots = '';
    for (let i = 0; i < 22; i++) dots += O(-9 + r() * 18, -30 + r() * 16, 0.6, C.gold);
    return at(x, b, t + G(dots, '', 'p-tw', `animation-delay:${-(x % 3)}s`), s);
  }
  function pine(x, b, s = 1, col = C.pine) {
    return at(x, b, R(-1, -10, 2, 10, C.wood2) + E(-4, -12, 7, 3, col) + E(4, -16, 6, 2.6, col) + E(-1, -20, 5, 2.4, col) + E(1, -8, 5, 2, col), s);
  }
  const cloudBlob = (x, y, w, f) => at(x, y, E(0, 0, w, w * 0.22, f) + E(-w * 0.35, -w * 0.12, w * 0.4, w * 0.2, f) + E(w * 0.25, -w * 0.18, w * 0.42, w * 0.24, f));
  const gull = (x, y, s = 1, d = 0) => at(x, y, G(G(P('M-7 0 Q-3.5 -4 0 -0.6 Q3.5 -4 7 0 Q3.5 -2.2 0 0.9 Q-3.5 -2.2 -7 0 Z', C.white), '', 'p-flap', `animation-delay:${d}s`), '', 'p-glide', `animation-delay:${d * 3}s`), s);
  const duck = (x, y) => G(at(x, y, E(0, 0, 3.6, 1.8, C.wood) + O(3, -1.8, 1.4, C.green2) + P('M4.2 -1.8 L6 -1.4 L4.2 -1.1 Z', C.lemon)), '', 'p-bob');

  // ---------- 東京地標 ----------
  function skytree(x, b) {
    const hw = (y) => (y > -104 ? 10 - (6.8 * -y) / 104 : 3.2 - (0.8 * (-y - 104)) / 46);
    let lat = '';
    for (let y = 0; y > -100; y -= 13) lat += L(-hw(y), y, hw(y - 13), y - 13, C.silver2, 0.5) + L(hw(y), y, -hw(y - 13), y - 13, C.silver2, 0.5);
    return at(x, b,
      P('M-10 0 L-3.2 -104 L-2.4 -150 L2.4 -150 L3.2 -104 L10 0 Z', C.silver) + P('M-10 0 L-3.2 -104 L-1.2 -104 L-5 0 Z', C.silver2) + lat +
      R(-0.6, -174, 1.2, 25, C.silver) + RR(-7, -110, 14, 8, 2, C.silver) + RR(-5, -136, 10, 5, 2, C.silver) +
      lit(R(-6, -107.4, 12, 2, C.lav) + R(-4, -134.4, 8, 1.6, C.lav) + P('M-1.2 -150 L1.2 -150 L2 -104 L-2 -104 Z', C.lav, ' opacity=".75"') + O(0, -174, 1.6, C.pink), -2));
  }
  function tokyoTower(x, b) {
    const pts = [[0, 22], [-70, 6], [-110, 3], [-150, 1.1]];
    const hw = (y) => { for (let i = 1; i < pts.length; i++) if (y >= pts[i][0]) { const [y0, w0] = pts[i - 1], [y1, w1] = pts[i]; return w0 + ((w1 - w0) * (y - y0)) / (y1 - y0); } return 1; };
    const band = (y0, y1, f) => P(`M${N(-hw(y0))} ${y0} L${N(hw(y0))} ${y0} L${N(hw(y1))} ${y1} L${N(-hw(y1))} ${y1} Z`, f);
    return at(x, b,
      P('M-22 0 L-6 -70 L-3 -110 L-1.1 -150 L1.1 -150 L3 -110 L6 -70 L22 0 Z', C.orange) +
      band(-16, -26, C.white) + band(-46, -56, C.white) + band(-84, -92, C.white) + band(-118, -126, C.white) + band(-138, -143, C.white) +
      P('M-14 0 Q0 -46 14 0 Z', C.skyL) + L(-16, -30, 16, -30, C.orange, 0.8) +
      R(-9.5, -76, 19, 7, C.cream) + R(-5, -116, 10, 5, C.cream) + R(-0.4, -166, 0.8, 16, C.dark) +
      lit(R(-8, -74, 16, 2, C.light) + R(-4, -114.4, 8, 1.4, C.light) + Q('M-22 0 L-6 -70 L-3 -110 L0 -150 L3 -110 L6 -70 L22 0', C.gold, 1) + O(0, -166, 1.4, C.red), -1));
  }
  function pagoda(x, b) {
    let s = R(-0.6, -78, 1.2, 14, C.gold);
    for (let i = 0; i < 5; i++) {
      const y = -i * 13, bw = 16 - i * 1.6, rw = 30 - i * 3;
      s += R(-bw / 2, y - 9, bw, 9, C.red2) + lit(R(-bw / 2 + 2, y - 7, bw - 4, 2, C.light), -i) + P(`M${-rw / 2} ${y - 8} Q0 ${y - 13} ${rw / 2} ${y - 8} L${bw / 2} ${y - 12} L${-bw / 2} ${y - 12} Z`, C.dark);
    }
    return at(x, b, s);
  }
  function tokyoStation(x, b) {
    let s = R(-52, -22, 104, 22, C.brick) + R(-52, -12, 104, 1.6, C.cream) + R(-52, -20, 104, 1.2, C.cream);
    [[-46, 1], [46, 1]].forEach(([dx]) => { s += R(dx - 9, -32, 18, 32, C.brick) + P(`M${dx - 10} -32 Q${dx} -46 ${dx + 10} -32 Z`, C.slate) + R(dx - 0.5, -50, 1, 6, C.dark); });
    s += R(-8, -30, 16, 30, C.brick) + P('M-10 -30 L0 -38 L10 -30 Z', C.slate);
    let w = ''; for (let i = -48; i < 48; i += 5) w += rp(i, -18, 2, 3.4) + rp(i, -9, 2, 3.4);
    return at(x, b, s + lit(P(w, C.light), -2));
  }
  function torii(x, b, s = 1, col = C.wood) {
    return at(x, b, R(-13, -30, 3.4, 30, col) + R(9.6, -30, 3.4, 30, col) + R(-17, -27, 34, 2.6, col) + P('M-21 -33 Q0 -30 21 -33 L20 -36.4 Q0 -33.6 -20 -36.4 Z', col) + R(-1.4, -30, 2.8, 4, col), s);
  }
  function shibuyaBlock(x, b) {
    let s = R(-34, -54, 22, 54, C.m6) + R(-10, -42, 26, 42, C.m1) + R(18, -60, 20, 60, C.m2) + RR(-48, -46, 12, 46, 6, C.silver) + R(-47, -40, 10, 2, C.pink);
    const scr = (sx, sy, w, h, d) => G(R(sx, sy, w, h, C.pink) + R(sx, sy, w, h, C.mint, ' class="p-scr"') + R(sx, sy, w, h, C.lemon, ` class="p-scr2" style="animation-delay:${d}s"`), '', 'p-glow');
    s += scr(-32, -50, 18, 14, 0) + scr(-8, -38, 22, 13, -2) + scr(20, -56, 16, 20, -4);
    let w = ''; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) w += R(-31 + i * 4, -32 + j * 7, 2, 3, C.light) + R(21 + i * 4, -30 + j * 7, 2, 3, C.light);
    return at(x, b, s + lit(w, -1));
  }
  function rainbowBridge(x0, x1, b) {
    const t1 = x0 + (x1 - x0) * 0.3, t2 = x0 + (x1 - x0) * 0.7, top = b - 78, deck = b - 26;
    const tower = (tx) => R(tx - 5, top, 3, b - top, C.white) + R(tx + 2, top, 3, b - top, C.white) + R(tx - 5, top + 6, 10, 2.4, C.white) + R(tx - 5, top + 30, 10, 2.4, C.white) + lit(O(tx, top - 1, 1.4, C.red), -1);
    let s = '';
    const cab = `M${x0} ${deck - 4} Q${N((x0 + t1) / 2)} ${deck - 14} ${N(t1)} ${top + 2} Q${N((t1 + t2) / 2)} ${deck + 8} ${N(t2)} ${top + 2} Q${N((t2 + x1) / 2)} ${deck - 14} ${x1} ${deck - 4}`;
    for (let xx = x0 + 8; xx < x1; xx += 7) {
      const tt = xx < t1 ? (xx - x0) / (t1 - x0) : xx < t2 ? (xx - t1) / (t2 - t1) : (xx - t2) / (x1 - t2);
      const yy = xx < t1 || xx >= t2 ? (xx < t1 ? deck - 4 + (top + 2 - deck + 4) * tt * tt : top + 2 + (deck - 4 - top - 2) * (1 - (1 - tt) * (1 - tt))) : top + 2 + (deck + 8 - top - 2) * 4 * tt * (1 - tt) * 0.82;
      s += L(xx, yy, xx, deck, C.white, 0.4);
    }
    s += Q(cab, C.white, 1.2) + R(x0, deck, x1 - x0, 3, C.white) + R(x0, deck + 6, x1 - x0, 2, C.silver2) + tower(t1) + tower(t2);
    let dots = ''; const cols = [C.pink, C.lemon, C.mint, C.sky, C.lav];
    for (let xx = x0 + 4, i = 0; xx < x1; xx += 9, i++) dots += O(xx, deck + 1.4, 0.7, cols[i % 5]);
    s += lit(dots, -2);
    // 百合海鷗號在下層橋面來回
    s += G(at(x0 + 6, deck + 4, RR(0, -3, 20, 3.4, 1.4, C.white) + R(2, -2.4, 16, 1, C.sky) + P('M20 -3 Q24 -1.6 20 0.4 Z', C.white)), '', 'p-shuttle', `--sx:${N(x1 - x0 - 30)}px`);
    return s;
  }
  function fujiTV(x, b) {
    let s = R(-18, -46, 36, 46, C.m6) + R(-14, -42, 28, 6, C.m2) + R(-14, -26, 28, 6, C.m2) + R(-4, -36, 8, 10, C.skyL) + O(0, -31, 8, C.silver) + E(-2.4, -33.4, 3, 2, C.white, ' opacity=".7"');
    let w = ''; for (let i = 0; i < 6; i++) w += R(-14 + i * 5, -16, 2, 3, C.light) + R(-14 + i * 5, -8, 2, 3, C.light);
    return at(x, b, s + lit(w, -3));
  }
  function gundam(x, b) {
    return at(x, b,
      R(-6, -18, 4.4, 18, C.white) + R(1.6, -18, 4.4, 18, C.white) + R(-6.6, -3, 5.6, 3, C.red) + R(1, -3, 5.6, 3, C.red) +
      P('M-8 -32 L8 -32 L6 -18 L-6 -18 Z', C.white) + R(-4.4, -30, 8.8, 5, C.navy) + R(-2, -22, 4, 3, C.red) +
      R(-12, -32, 4, 13, C.white) + R(8, -32, 4, 13, C.white) + R(-13, -34, 6, 4, C.white) + R(7, -34, 6, 4, C.white) +
      RR(-3.4, -39, 6.8, 6.4, 1.4, C.white) + P('M0 -38 L-6 -46 L-0.6 -39.4 Z M0 -38 L6 -46 L0.6 -39.4 Z', C.gold) + R(-0.6, -43, 1.2, 5, C.gold) +
      lit(R(-2.4, -36.4, 4.8, 1, C.mint), -1));
  }
  // ---------- 橫濱地標 ----------
  function landmark(x, b) {
    let s = P('M-16 0 L-13 -120 L13 -120 L16 0 Z', C.m6) + P('M-13 -120 L-11 -128 L11 -128 L13 -120 Z', C.m2) + P('M-11 -128 L-9 -134 L9 -134 L11 -128 Z', C.m6) + R(-6, -140, 12, 6, C.m2) + R(-0.4, -150, 0.8, 10, C.dark);
    s += P('M-16 0 L-13 -120 L-8 -120 L-10 0 Z', C.silver2);
    const r = rng(77); let w = ''; for (let j = 0; j < 16; j++) for (let i = 0; i < 5; i++) if (r() < 0.6) w += rp(-11 + i * 5, -114 + j * 7, 2, 3);
    return at(x, b, s + lit(P(w, C.light), -2) + lit(O(0, -150, 1.4, C.red), -4));
  }
  function queens(x, b) {
    return at(x, b, P('M0 0 L0 -86 L18 -96 L18 0 Z', C.m2) + P('M20 0 L20 -74 L36 -82 L36 0 Z', C.m6) + P('M38 0 L38 -62 L52 -68 L52 0 Z', C.m5) + lit(R(3, -80, 2, 70, C.light2, ' opacity=".6"') + R(23, -68, 2, 58, C.light2, ' opacity=".6"') + R(41, -56, 2, 46, C.light2, ' opacity=".6"'), -3));
  }
  function sail(x, b) {
    let s = P('M-16 0 L-16 -64 Q20 -50 26 0 Z', C.white) + P('M-16 0 L-16 -64 Q-2 -58 4 0 Z', C.silver);
    for (let i = 1; i < 6; i++) s += Q(`M-16 ${-i * 11} Q${-2 + i} ${-i * 9} ${N(4 + i * 4)} ${-i * 4}`, C.silver2, 0.5);
    let w = ''; for (let j = 0; j < 7; j++) w += R(-12, -56 + j * 8, 14 - j * 0.6, 1.4, C.light);
    return at(x, b, s + lit(w, -1));
  }
  function wheel(x, b, r) {
    const cy = -r - 8; let spokes = '', gond = '', ring = '';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2, gx = Math.cos(a) * r, gy = Math.sin(a) * r;
      spokes += L(0, 0, gx, gy, C.silver2, 0.4);
      gond += at(gx, gy, G(RR(-2, -1, 4, 4.4, 1.4, i % 3 ? C.cream : C.pink), '', 'p-cspin'));
    }
    ring = O(0, 0, r, 'none', ` style="stroke:${C.silver};stroke-width:2"`) + O(0, 0, r - 3, 'none', ` style="stroke:${C.silver2};stroke-width:0.6"`);
    const glow = G(O(0, 0, r - 1, 'none', ` style="stroke:${C.pink};stroke-width:1.4"`) + O(0, 0, r - 3, 'none', ` class="p-scr" style="stroke:${C.mint};stroke-width:1.4"`), '', 'p-lit');
    return at(x, b,
      P(`M-14 0 L-1.6 ${cy} L1.6 ${cy} L14 0 L10 0 L0 ${cy + 6} L-10 0 Z`, C.silver2) +
      at(0, cy, G(ring + spokes + glow + gond, '', 'p-spin')) +
      at(0, cy, RR(-6, -3.4, 12, 6.8, 1.4, C.dark) + lit(R(-4.4, -1.6, 8.8, 3.2, C.mint), -1)));
  }
  function marineTower(x, b) {
    let s = P('M-7 0 L-2.6 -86 L2.6 -86 L7 0 Z', C.m6);
    for (let y = -6; y > -84; y -= 8) s += L(-7 + (-y / 86) * 4.4, y, 7 - (-y / 86) * 4.4, y, C.silver2, 0.5);
    s += RR(-6, -94, 12, 8, 2, C.silver) + R(-1, -104, 2, 10, C.silver) + P('M-7 0 L-2.6 -86 L-1 -86 L-4 0 Z', C.silver2);
    return at(x, b, s + lit(R(-5, -91, 10, 2, C.light) + O(0, -105, 1.6, C.red) + Q('M-7 0 L-2.6 -86 M7 0 L2.6 -86', C.pink, 0.8), -2));
  }
  function westernHouse(x, b, col, tower) {
    let s = R(-12, -16, 24, 16, col) + P('M-14 -16 L0 -26 L14 -16 Z', C.slate) + R(6, -28, 3, 6, C.brick2);
    if (tower) s += R(-17, -30, 9, 30, col) + P('M-18.4 -30 L-12.5 -40 L-6.6 -30 Z', C.slate) + R(-13, -44, 1, 5, C.dark) + lit(R(-15, -26, 5, 4, C.light) + R(-15, -18, 5, 4, C.light), -1);
    s += lit(R(-8, -12, 4, 5, C.light) + R(-1, -12, 4, 5, C.light) + R(6, -12, 4, 5, C.light), -2);
    return at(x, b, s);
  }
  function warehouse(x, b, w, h) {
    let s = R(0, -h, w, h, C.brick) + P(`M-3 ${-h} L${w / 2} ${-h - 12} L${w + 3} ${-h} Z`, C.slate) + R(0, -h + 2, w, 1.6, C.cream) + R(0, -h * 0.5, w, 1.4, C.cream) + R(w * 0.42, -h - 6, w * 0.16, 6, C.brick2);
    let win = '';
    for (let i = 6; i < w - 6; i += 9) for (const y of [-h + 8, -h * 0.5 + 6]) win += R(i, y, 4.4, 7, C.light) + O(i + 2.2, y, 2.2, C.light);
    s += lit(win, -1) + lit(P(`M${w * 0.2} 0 L${w * 0.05} ${-h - 4} L${w * 0.35} ${-h - 4} Z M${w * 0.8} 0 L${w * 0.65} ${-h - 4} L${w * 0.95} ${-h - 4} Z`, C.light, ' opacity=".18"'), -3);
    return at(x, b, s);
  }
  function chinaGate(x, b) {
    const roof = (y, w, f) => P(`M${-w / 2 - 4} ${y} Q0 ${y - 3} ${w / 2 + 4} ${y} L${w / 2} ${y - 5} L${-w / 2} ${y - 5} Z`, f) + R(-w / 2, y, w, 1.2, C.gold);
    return at(x, b,
      R(-15, -38, 3.6, 38, C.red) + R(11.4, -38, 3.6, 38, C.red) + R(-4, -32, 2.4, 32, C.red) + R(1.6, -32, 2.4, 32, C.red) +
      R(-17, -36, 34, 5, C.green2) + RR(-6, -46, 12, 6, 1, C.navy) + R(-4.4, -44.4, 8.8, 2.8, C.gold) +
      roof(-36, 32, C.mint) + roof(-48, 20, C.mint) + roof(-54, 10, C.green) +
      lit(O(-9, -28, 2, C.red, ' opacity=".9"') + O(9, -28, 2, C.red, ' opacity=".9"') + O(-9, -28, 3.2, C.light, ' opacity=".3"') + O(9, -28, 3.2, C.light, ' opacity=".3"'), -1));
  }
  function shop(x, b, w, h, col, norenCol, opt = {}) {
    let s = R(0, -h, w, h, col) + P(`M-2 ${-h} L${w / 2} ${-h - 6} L${w + 2} ${-h} Z`, opt.roof || C.dark);
    if (opt.awning) { for (let i = 0; i < w; i += 4) s += R(i, -h + 2, 2, 4, i % 8 ? C.white : opt.awning); s += R(0, -h + 2, w, 4, 'none'); }
    else { const n = Math.max(2, Math.floor(w / 5)); for (let i = 0; i < n; i++) s += R(1 + i * (w - 2) / n, -h + 2, (w - 2) / n - 0.6, 6, norenCol); }
    s += lit(R(2, -h + 10, w - 4, h - 12, C.light, ' opacity=".7"'), -(x % 4));
    if (opt.lantern) s += lit(E(w / 2, -h + 1, 1.8, 2.4, C.red), -1);
    return at(x, b, s);
  }
  const kaminarimon = (x, b) => at(x, b,
    R(-40, -48, 6, 48, C.red2) + R(34, -48, 6, 48, C.red2) + R(-26, -48, 5, 48, C.red2) + R(21, -48, 5, 48, C.red2) +
    R(-42, -54, 84, 8, C.red) + P('M-54 -54 Q0 -60 54 -54 L44 -68 L-44 -68 Z', C.dark) + P('M-48 -66 Q0 -72 48 -66 L38 -74 L-38 -74 Z', C.dark) +
    R(-30, -46, 10, 30, C.light2, ' opacity=".5"') + R(20, -46, 10, 30, C.light2, ' opacity=".5"') +
    G(at(0, -30, E(0, 0, 11, 14, C.red) + R(-8, -15, 16, 3, C.dark) + R(-8, 12, 16, 3, C.dark) + R(-4, -6, 8, 12, C.dark, ' opacity=".55"') + lit(E(0, 0, 9, 12, C.vermil, ' opacity=".6"'))), '', 'p-sway2'));
  function rickshaw(x, b) {
    return at(x, b, O(0, -6, 6, 'none', ` style="stroke:${C.dark};stroke-width:1.2"`) + L(0, -6, 0, -12, C.dark, 0.6) + P('M-6 -12 L6 -12 L6 -16 L-2 -22 L-6 -22 Z', C.red2) + L(6, -12, 18, -8, C.dark, 1) + person(-1, -13, C.navy, { s: 0.7 }) + person(19, 0, C.dark, { scarf: C.cream }));
  }
  const taxi = (col = C.dark) => P('M0 -3 L3 -7 L12 -7 L15 -3 L18 -3 L18 0 L-2 0 L-2 -3 Z', col) + R(4, -6.4, 3.6, 2.6, C.sky) + R(8.4, -6.4, 3.6, 2.6, C.sky) + R(6.6, -8.4, 2.4, 1.4, C.lemon) + O(2, 0, 1.6, C.dark) + O(14, 0, 1.6, C.dark) + lit(R(16.6, -2.6, 1.4, 1, C.light));
  const bike = () => O(0, -3, 3, 'none', ` style="stroke:${C.dark};stroke-width:.7"`) + O(9, -3, 3, 'none', ` style="stroke:${C.dark};stroke-width:.7"`) + Q('M0 -3 L4 -8 L9 -3 M4 -8 L8 -8', C.dark, 0.7) + person(5, -6, C.green, { s: 0.75 });
  function train(kind) {
    if (kind === 'shink') {
      return P('M0 0 L60 0 Q78 0 84 -5 Q76 -10 60 -10 L0 -10 Z', C.white) + R(0, -4, 72, 1.6, C.sky) + R(0, -2, 76, 0.8, C.sky) + lit(R(4, -8, 54, 2, C.light2)) + R(62, -9, 8, 2.6, C.navy) +
        P('M-84 0 L-2 0 L-2 -10 L-84 -10 Z', C.white) + R(-84, -4, 82, 1.6, C.sky) + lit(R(-80, -8, 74, 2, C.light2));
    }
    const col = kind === 'yamanote' ? '#A3C79A' : '#9CCBE0';
    let s = ''; for (let i = 0; i < 4; i++) s += RR(-i * 30, -10, 28, 10, 1.6, C.silver) + R(-i * 30, -5, 28, 2, col) + lit(R(-i * 30 + 3, -8.4, 22, 2.6, C.light2));
    return s;
  }
  function ship(kind) {
    const wake = (len) => P(`M0 0 L${-len} -1.2 L${-len} 1.8 Z`, C.white, ' opacity=".55" class="p-wake"');
    if (kind === 'yakata') return wake(18) + P('M0 0 L44 0 L48 -4 L-2 -4 Z', C.dark) + R(4, -11, 36, 7, C.cream) + P('M2 -11 L42 -11 L38 -14 L6 -14 Z', C.wood2) + lit(R(6, -9.4, 32, 3.4, C.light)) + lit(Array.from({ length: 8 }, (_, i) => O(6 + i * 4.4, -11.6, 1, C.red)).join(''), -1);
    if (kind === 'bus') return wake(20) + P('M0 0 L30 0 Q38 -2 36 -6 Q24 -14 8 -12 Q0 -8 0 0 Z', C.silver) + P('M8 -7 Q20 -12 32 -6 L30 -4 L8 -4 Z', C.navy) + lit(R(10, -6.6, 18, 1.2, C.mint));
    if (kind === 'cruise') {
      let s = wake(30) + P('M0 0 L112 0 L120 -12 L-4 -12 Z', C.white) + R(-2, -4, 118, 3, C.navy) + R(6, -18, 98, 6, C.white) + R(14, -23, 80, 5, C.white) + R(26, -27, 56, 4, C.cream) + R(66, -34, 8, 8, C.red2) + R(66, -36, 8, 2, C.dark);
      let w = ''; for (let i = 0; i < 26; i++) w += rp(4 + i * 4.2, -10, 1.8, 1.6) + (i < 22 ? rp(9 + i * 4.2, -16, 1.8, 1.6) : '') + (i < 18 ? rp(17 + i * 4.2, -21.4, 1.8, 1.4) : '');
      return s + lit(P(w, C.light), -2) + lit(O(118, -12, 1, C.mint) + O(-2, -12, 1, C.red));
    }
    if (kind === 'container') {
      let s = wake(26) + P('M0 0 L92 0 L98 -9 L-4 -9 Z', '#7E6E7C') + R(76, -22, 14, 13, C.white) + R(80, -26, 6, 4, C.dark);
      const cols = [C.pink, C.mint, C.lemon, C.sky, C.lav, C.orange]; const r = rng(5);
      for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) s += R(4 + i * 8, -14 - j * 5, 7.4, 4.6, cols[(r() * 6) | 0]);
      return s + lit(R(78, -19, 10, 2, C.light));
    }
    if (kind === 'tug') return wake(10) + P('M0 0 L18 0 L21 -5 L-1 -5 Z', C.red2) + R(4, -10, 9, 5, C.white) + R(8, -14, 3, 4, C.dark) + lit(R(5, -8.6, 7, 1.6, C.light));
    if (kind === 'sail') return P('M0 0 L16 0 L18 -3 L-2 -3 Z', C.white) + P('M8 -4 L8 -26 L18 -5 Z', C.cream) + P('M7 -5 L7 -22 L-1 -5 Z', C.white) + L(8, -3, 8, -27, C.dark, 0.5);
    if (kind === 'hikawa') {
      let s = P('M0 0 L80 0 L88 -11 L-6 -11 Z', '#3E394A') + R(-4, -3, 88, 2.4, '#A85E5A') + R(14, -17, 54, 6, C.white) + R(22, -22, 34, 5, C.cream) + R(34, -32, 9, 10, C.dark) + R(34, -29, 9, 3, C.red2) +
        L(8, -11, 8, -38, C.dark, 0.7) + L(72, -11, 72, -34, C.dark, 0.7) + Q('M8 -38 L40 -33 L72 -34', C.dark, 0.4);
      let w = ''; for (let i = 0; i < 12; i++) w += R(17 + i * 4.2, -15, 1.8, 1.6, C.light);
      return s + lit(w, -1) + lit(Q('M8 -38 L-6 -11 M8 -38 L40 -33 L72 -34 L88 -11', C.light, 0.5), -2);
    }
    return '';
  }
  const moving = (cls, x, y, inner, vars) => G(at(x, y, inner), '', cls, vars);

  // ================= 各層 =================
  function sky(id) {
    const r = rng(3); let stars = '';
    for (let i = 0; i < 26; i++) stars += O(r() * W, r() * 110, 0.5 + r() * 0.8, '#FFF8E6');
    return `<defs><linearGradient id="pk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.skyT}"/><stop offset=".45" stop-color="${C.skyM}"/><stop offset=".78" stop-color="${C.skyL}"/><stop offset="1" stop-color="${C.glow}"/></linearGradient>` +
      `<radialGradient id="ps${id}"><stop offset="0" stop-color="#FBE7C2" stop-opacity=".9"/><stop offset="1" stop-color="#FBE7C2" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="pw${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.water2}"/><stop offset="1" stop-color="${C.water3}"/></linearGradient></defs>` +
      R(0, 0, W, H, `url(#pk${id})`) + G(stars, '', 'p-stars') +
      G(O(300, 168, 64, `url(#ps${id})`) + O(300, 168, 17, '#F8D7A6'), '', 'p-sun') +
      G(cloudBlob(80, 70, 34, '#E9D3D8') + cloudBlob(380, 52, 26, '#E4D4E2'), '', 'p-drift') +
      G(cloudBlob(220, 96, 30, '#F1D9CF') + cloudBlob(440, 112, 22, '#EDD0CA'), '', 'p-drift2') +
      G(R(0, 0, W, H, '#5D5F98'), '', 'p-dusk') +
      G(at(-30, 46, L(-70, 2, 0, 0, '#FFFFFF', 1.2, ' opacity=".45"') + P('M0 -1 L12 -1 L16 -3 L17 -2 L15 0 L17 2 L16 3 L12 1 L0 1 Q-2 0 0 -1 Z', C.white) + lit(O(3, 0, 0.7, C.red))), '', 'p-plane');
  }
  function farLayer() {
    const x = X(0.5, 0.15);
    const fw = W + PAN * 0.15; let hills = `M-4 ${H}L-4 200`;
    for (let xx = 0; xx <= fw + 10; xx += 10) hills += `L${xx} ${N(198 - 10 * Math.sin(xx / 47) - 5 * Math.sin(xx / 13 + 1))}`;
    return P(hills + `L${fw + 10} ${H}Z`, C.far2) +
      at(x, 206, P('M-150 0 L-26 -104 Q0 -116 26 -104 L150 0 Z', C.fuji) + P('M-150 0 L-26 -104 Q-12 -110 -6 -108 L-60 0 Z', C.fujiS) +
        P('M-42 -82 L-26 -104 Q0 -116 26 -104 L42 -82 L34 -78 L26 -85 L17 -76 L8 -84 L-1 -75 L-10 -84 L-19 -76 L-28 -85 L-35 -78 Z', C.snow)) +
      P(edge(0, W + PAN * 0.15, 214, 4, 12, 8), C.far);
  }
  function distLayer() {
    const r = rng(21); let s = ''; const w = W + PAN * 0.35; let lights = '';
    for (let x = -4; x < w; ) {
      const bw = 10 + r() * 18, bh = 16 + r() * 42, col = [C.dist, C.dist2, C.dist3][(r() * 3) | 0];
      s += R(x, 206 - bh, bw, bh + 4, col);
      if (r() < 0.3) s += R(x + bw / 2 - 0.4, 206 - bh - 8, 0.8, 8, col);
      for (let j = 0; j < bh / 8; j++) if (r() < 0.5) lights += rp(x + 2 + r() * (bw - 4), 206 - bh + 4 + j * 8, 1.4, 1.6);
      x += bw + r() * 3;
    }
    return s + lit(P(lights, C.light), -1);
  }
  function midLayer() {
    const f = 0.6, x = (u) => X(u, f), b = 204; const r = rng(31); let s = '', lights = '';
    // 一般大樓
    for (let xx = -4; xx < W + PAN * f; ) {
      const bw = 12 + r() * 20, bh = 18 + r() * 40, col = [C.m1, C.m2, C.m3, C.m5, C.m6][(r() * 5) | 0];
      s += R(xx, b - bh, bw, bh, col);
      for (let j = 0; j < bh / 7 - 1; j++) for (let i = 0; i < bw / 5 - 1; i++) if (r() < 0.45) lights += rp(xx + 2.4 + i * 5, b - bh + 4 + j * 7, 1.8, 2.4);
      xx += bw + r() * 2;
    }
    s += lit(P(lights, C.light), -2);
    // 明治神宮的森林
    s += P(`M${x(0.4)} ${b} Q${x(0.41)} ${b - 30} ${x(0.44)} ${b - 26} Q${x(0.47)} ${b - 36} ${x(0.5)} ${b - 22} L${x(0.52)} ${b} Z`, C.forest);
    // 山手的山丘
    s += P(`M${x(0.86)} ${b} Q${x(0.9)} ${b - 40} ${x(0.96)} ${b - 44} Q${x(1.02)} ${b - 46} ${x(1.06)} ${b - 30} L${x(1.06)} ${b} Z`, C.m4);
    s += skytree(x(0.0), b) + pagoda(x(0.06), b) + tokyoStation(x(0.19), b) + tokyoTower(x(0.3), b) + shibuyaBlock(x(0.37), b) + torii(x(0.455), b, 1.1) +
      rainbowBridge(x(0.49), x(0.62), b) + fujiTV(x(0.645), b) + gundam(x(0.67), b) +
      landmark(x(0.73), b) + queens(x(0.75), b) + sail(x(0.81), b) + wheel(x(0.845), b, 30) + marineTower(x(0.905), b) +
      westernHouse(x(0.955), b - 42, '#D9E1E8', true) + westernHouse(x(0.99), b - 42, C.cream) + westernHouse(x(1.03), b - 34, '#E9D8D0');
    s += P(edge(-4, W + PAN * f + 4, b + 1, 1.4, 41, 6), '#A39EB6');
    return s;
  }
  function waterLayer(id) {
    const f = 0.8, x = (u) => X(u, f), w = W + PAN * f; const r = rng(51);
    let s = R(-4, 205, w + 8, H - 205, `url(#pw${id})`);
    let ripple = '';
    for (let i = 0; i < 70; i++) { const yy = 214 + r() * 50, xx = r() * w, ll = 8 + r() * 26; ripple += R(xx, yy, ll, 0.9, [C.white, C.ref1, C.ref2, C.ref3][(r() * 4) | 0], ' opacity=".55"'); }
    s += G(ripple, '', 'p-shim');
    // 地標倒影
    const refl = (u, col, wid, len) => R(x(u) - wid / 2, 214, wid, len, col, ' opacity=".4"');
    s += G(refl(0.0, C.lav, 6, 40) + refl(0.3, C.orange, 8, 40) + refl(0.37, C.pink, 10, 30) + refl(0.845, C.mint, 14, 36) + refl(0.905, C.pink, 5, 34) + refl(0.73, C.light, 8, 34), '', 'p-lit');
    // 台場彩色水舞
    let jets = ''; [C.pink, C.mint, C.lav, C.lemon, C.sky, C.pink, C.mint].forEach((c, i) => { jets += G(P(`M${(i - 3) * 4 - 1.4} 0 Q${(i - 3) * 4.6} -${18 + (i % 3) * 6} ${(i - 3) * 4 + 1.4} 0 Z`, c, ' opacity=".8"'), '', 'p-jet', `animation-delay:${-i * 0.6}s`); });
    s += at(x(0.57), 234, jets);
    // 船
    s += moving('p-sail', x(-0.14), 242, G(ship('yakata'), '', 'p-bob'), '--sx:40px;animation-duration:26s');
    s += moving('p-sail', x(0.16), 256, G(ship('bus'), '', 'p-bob'), '--sx:70px;animation-duration:22s;animation-delay:-6s');
    s += moving('p-sail', x(0.33), 248, G(ship('cruise'), '', 'p-bob'), '--sx:36px;animation-duration:40s');
    s += moving('p-sail', x(0.62), 236, G(ship('container'), '', 'p-bob'), '--sx:-46px;animation-duration:44s;animation-delay:-10s');
    s += moving('p-sail', x(0.68), 258, G(ship('tug'), '', 'p-bob'), '--sx:50px;animation-duration:18s');
    s += moving('p-sail', x(0.55), 262, G(ship('sail'), '', 'p-bob'), '--sx:40px;animation-duration:20s;animation-delay:-4s');
    s += moving('p-sail', x(0.78), 244, G(ship('sail'), '', 'p-bob'), '--sx:-30px;animation-duration:24s');
    s += at(x(0.88), 252, G(ship('hikawa'), '', 'p-bob'));
    s += moving('p-sail', x(0.96), 240, G(ship('bus'), '', 'p-bob'), '--sx:-40px;animation-duration:30s');
    s += duck(x(0.25), 258) + duck(x(0.26), 262) + duck(x(0.71), 264);
    // 海鷗
    s += gull(x(0.1), 168, 0.9, 0) + gull(x(0.42), 150, 1, -1.3) + gull(x(0.45), 160, 0.7, -0.6) + gull(x(0.7), 140, 1, -2) + gull(x(0.92), 156, 0.8, -0.9);
    return s;
  }
  function railLayer() {
    const f = 0.9, w = W + PAN * f, y = 210; let s = '';
    for (let xx = 14; xx < w; xx += 34) s += R(xx, y + 3, 2.4, 14, '#B3ADC2') + R(xx - 1.4, y + 16, 5.2, 1.4, '#B3ADC2') + R(xx, y + 18, 2.4, 6, '#B3ADC2', ' opacity=".35"');
    s += R(-4, y, w + 8, 4, '#C9C3D5') + R(-4, y + 3.4, w + 8, 1, '#9F99B0');
    for (let xx = 30; xx < w; xx += 60) s += R(xx, y - 13, 0.8, 13, C.dark) + L(xx - 5, y - 12, xx + 5, y - 12, C.dark, 0.5);
    s += L(-4, y - 11.4, w + 4, y - 11.4, C.dark, 0.3);
    s += G(at(0, y - 0.4, train('shink')), '', 'p-run', `--rx:${N(w + 200)}px;animation-duration:16s;animation-delay:-3s`);
    s += G(at(w, y - 0.4, G(train('yamanote'), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 200)}px;animation-duration:30s;animation-delay:-12s`);
    s += G(at(0, y - 0.4, train('keihin')), '', 'p-run', `--rx:${N(w + 200)}px;animation-duration:34s;animation-delay:-24s`);
    return s;
  }
  function nearLayer() {
    const f = 1, x = (u) => X(u, f), w = W + PAN * f; let s = '';
    // 地面、人行道、馬路
    s += P(edge(-4, w + 4, 266, 1.6, 61, 5), C.walk) + R(-4, 276, w + 8, H - 276, C.road) + R(-4, 275, w + 8, 1.6, C.cream);
    for (let xx = 0; xx < w; xx += 18) s += R(xx, 289, 8, 1, C.cream, ' opacity=".7"');
    // 澀谷十字路口斑馬線
    for (let i = 0; i < 10; i++) s += R(x(0.3) - 50 + i * 10, 278, 6, 20, C.white, ' opacity=".85"');
    for (let i = 0; i < 6; i++) s += R(x(0.15) - 20 + i * 8, 278, 5, 20, C.white, ' opacity=".7"');
    // ---- 淺草 ----
    s += pine(x(-0.2), 270, 1.4) + bareTree(x(-0.17), 270, 1.2, C.wood2, C.pink);
    s += shop(x(-0.16), 270, 22, 18, C.cream, C.navy, { lantern: true }) + shop(x(-0.13), 270, 20, 17, '#E6D6C3', C.red2, { lantern: true }) + shop(x(-0.1), 270, 22, 18, C.cream, C.green2, { lantern: true }) + shop(x(-0.07), 270, 18, 16, '#E6D6C3', C.navy);
    s += vending(x(-0.035), 270, C.sky) + vending(x(-0.025), 270, C.pink);
    s += kaminarimon(x(0.035), 270);
    s += at(x(0.08), 270, R(-6, -14, 12, 9, C.wood) + R(-7, -15, 14, 1.4, C.dark) + R(-1, -5, 2, 5, C.dark) + Array.from({ length: 6 }, (_, i) => R(-5 + (i % 3) * 3.6, -13.2 + ((i / 3) | 0) * 4, 2.8, 2.6, [C.cream, C.pink, C.lemon][i % 3])).join(''));
    s += rickshaw(x(0.11), 270);
    s += person(x(0.06), 272, C.pink, { kimono: true, obi: C.gold, walk: 14, dur: 10 }) + person(x(0.065), 272, C.navy, { kimono: true, obi: C.cream, walk: 14, dur: 10 }) + person(x(0.09), 273, C.lav, { kimono: true, obi: C.red, umb: C.red });
    s += person(x(-0.05), 273, C.m5, { case: C.mint, walk: -20, dur: 12 }) + person(x(0.01), 273, C.green2, { scarf: C.red });
    // ---- 丸之內、東京車站前 ----
    s += lightTree(x(0.14), 270, 1.2) + lightTree(x(0.18), 270, 1.2) + lightTree(x(0.22), 270, 1.2) + lamp(x(0.16), 270) + lamp(x(0.2), 270) + mailbox(x(0.17), 270);
    s += person(x(0.15), 273, C.dark, { bag: true, walk: 24, dur: 8 }) + person(x(0.19), 273, C.slate, { bag: true, walk: -18, dur: 9, delay: -3 }) + person(x(0.205), 273, C.brick, { scarf: C.cream, tripod: true });
    // ---- 澀谷 ----
    s += shop(x(0.255), 270, 26, 20, C.white, C.mint, { roof: C.slate, awning: C.mint }) + vending(x(0.285), 270, C.lemon) + signal(x(0.27), 276) + signal(x(0.35), 276);
    for (let i = 0; i < 9; i++) s += person(x(0.29) + i * 9 - 30, 284 + (i % 3) * 4, [C.navy, C.brick, C.m5, C.green2, C.dark, C.pink][i % 6], { walk: (i % 2 ? 1 : -1) * 26, dur: 8 + i % 4, delay: -i, scarf: i % 3 ? null : C.lemon });
    // ---- 明治神宮 ----
    s += pine(x(0.4), 270, 1.6, C.pine) + pine(x(0.43), 270, 1.3, C.green2) + at(x(0.415), 270, R(-6, -16, 12, 2, C.wood) + R(-5, -14, 10, 6, C.wood2) + Array.from({ length: 8 }, (_, i) => R(-4.6 + (i % 4) * 2.4, -13 + ((i / 4) | 0) * 3, 1.8, 2, C.cream)).join('') + R(-5, -8, 1, 8, C.wood2) + R(4, -8, 1, 8, C.wood2));
    s += person(x(0.405), 273, C.cream, { kimono: true, obi: C.red2 }) + person(x(0.395), 273, C.dark, {});
    // ---- 台場海濱步道（看得到海） ----
    for (let xx = x(0.46); xx < x(0.7); xx += 10) s += R(xx, 262, 1, 8, C.dark) ;
    s += R(x(0.46), 262, x(0.7) - x(0.46), 1.2, C.dark) + bollard(x(0.48), 270) + buoy(x(0.5), 270) + scope(x(0.53), 270) + bench(x(0.56), 270) + bollard(x(0.6), 270) + buoy(x(0.64), 270) + lamp(x(0.52), 270, 26) + lamp(x(0.6), 270, 26) + lamp(x(0.68), 270, 26);
    s += reeds(x(0.47), 270, 6, 3) + reeds(x(0.66), 270, 7, 4);
    s += person(x(0.545), 273, C.navy, { scarf: C.pink, walk: 20, dur: 14 }) + person(x(0.55), 273, C.m1, { scarf: C.cream, walk: 20, dur: 14 }) + person(x(0.58), 273, C.brick, { tripod: true, scarf: C.lemon }) + person(x(0.62), 273, C.green2, { dog: true, walk: -30, dur: 16 });
    s += at(x(0.505), 262, gull(0, 0, 0.6));
    // ---- 橫濱：港未來、空中纜車、汽車道 ----
    const c0 = [x(0.71), 150], c1 = [x(0.8), 196];
    s += R(c0[0] - 3, c0[1], 6, 270 - c0[1], C.silver2) + R(c0[0] - 8, c0[1] - 4, 16, 6, C.silver) + R(c1[0] - 3, c1[1], 6, 270 - c1[1], C.silver2) + R(c1[0] - 8, c1[1] - 4, 16, 6, C.silver);
    s += L(c0[0], c0[1] - 1, c1[0], c1[1] - 1, C.dark, 0.6) + L(c0[0], c0[1] + 1.4, c1[0], c1[1] + 1.4, C.dark, 0.4);
    const dx = N(c1[0] - c0[0]), dy = N(c1[1] - c0[1]);
    for (let i = 0; i < 3; i++) s += G(at(c0[0], c0[1], L(0, 0, 0, 4, C.dark, 0.6) + RR(-4, 4, 8, 8, 2.4, C.navy) + lit(R(-3, 6, 6, 3, C.light2))), '', 'p-cab', `--dx:${dx}px;--dy:${dy}px;animation-delay:${-i * 7}s`);
    s += at(x(0.75), 270, R(-26, -4, 52, 3, '#8C8FA3') + Q('M-26 -4 L-18 -14 L-10 -4 L-2 -14 L6 -4 L14 -14 L22 -4 M-18 -14 L22 -14', '#8C8FA3', 1.2));
    s += person(x(0.74), 266, C.m5, { case: C.pink, walk: 16, dur: 10, s: 0.9 }) + person(x(0.76), 266, C.navy, { s: 0.9, walk: -14, dur: 11 });
    // ---- 紅磚倉庫、大棧橋 ----
    s += warehouse(x(0.82), 270, 78, 56) + warehouse(x(0.905), 270, 62, 46);
    s += at(x(0.81), 270, RR(-6, -9, 12, 2, 1, C.pink) + R(-0.4, -7, 0.8, 7, C.dark) + bench(0, 0)) + at(x(0.89), 270, RR(-6, -9, 12, 2, 1, C.mint) + R(-0.4, -7, 0.8, 7, C.dark));
    s += P(`M${x(0.97)} 268 Q${x(0.985)} 258 ${x(1.0)} 266 Q${x(1.015)} 256 ${x(1.03)} 266 L${x(1.03)} 270 L${x(0.97)} 270 Z`, '#A9C0A2') + R(x(0.97), 268, x(1.03) - x(0.97), 3, C.wood);
    s += person(x(0.86), 273, C.lav, { scarf: C.cream, walk: 22, dur: 12 }) + person(x(0.865), 273, C.dark, { walk: 22, dur: 12 }) + person(x(0.94), 273, C.green, { case: C.lemon, walk: -26, dur: 13 }) + person(x(0.99), 266, C.pink, { s: 0.9 }) + person(x(1.0), 266, C.navy, { s: 0.9, dog: true });
    // ---- 中華街、元町 ----
    s += chinaGate(x(1.07), 270);
    s += shop(x(1.11), 270, 20, 30, '#E8D5D3', C.pink, { roof: C.slate, awning: C.pink }) + shop(x(1.135), 270, 18, 26, '#D8E2E3', C.mint, { roof: C.slate, awning: C.sky }) + shop(x(1.16), 270, 20, 28, '#EADFC6', C.lemon, { roof: C.slate, awning: C.lemon });
    s += lamp(x(1.105), 270, 24) + lamp(x(1.15), 270, 24) + mailbox(x(1.125), 270) + bareTree(x(1.19), 270, 1.2, C.wood2);
    s += person(x(1.12), 273, C.brick, { scarf: C.mint, walk: 18, dur: 11 }) + person(x(1.14), 273, C.m1, { kimono: true, obi: C.gold });
    // 路上的車
    s += G(at(-60, 284, taxi()), '', 'p-run', `--rx:${N(w + 120)}px;animation-duration:24s`) + G(at(-60, 284, taxi(C.navy)), '', 'p-run', `--rx:${N(w + 120)}px;animation-duration:24s;animation-delay:-13s`);
    s += G(at(w + 40, 294, G(taxi(C.dark), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 120)}px;animation-duration:28s;animation-delay:-6s`);
    s += G(at(-30, 274, bike()), '', 'p-run', `--rx:${N(w + 60)}px;animation-duration:60s;animation-delay:-20s`);
    // 地上的銀杏落葉
    const r = rng(9); let leaves = ''; for (let i = 0; i < 60; i++) leaves += E(r() * w, 268 + r() * 6, 1.2, 0.7, C.ginkgo, ' opacity=".9"');
    return s + leaves;
  }

  function draw(id) {
    return sky(id) +
      layer(0.15, farLayer(), false) +
      layer(0.35, distLayer(), false) +
      R(0, 0, W, H, '#5A5C96', ' class="p-night p-n1"') + // 遠景入夜比較暗，燈光比較顯眼
      layer(0.6, midLayer()) +
      layer(0.8, waterLayer(id), false) +
      layer(0.9, railLayer()) +
      layer(1, nearLayer()) +
      R(0, 0, W, H, '#6A6CA8', ' class="p-night p-n2"');
  }

  // 給其他紙雕全景（北海道…）共用的工具
  window.PaperKit = { C, N, rng, R, RR, P, O, E, L, Q, G, at, rp, lit, edge, person, lamp, bench, bollard, bareTree, lightTree, pine, cloudBlob, gull, taxi, signal, vending, mailbox, reeds, ship, moving };
  // 滑鼠移動 → 各層視差（手機沒有滑鼠就不動）
  if (!window.__pmx) {
    window.__pmx = 1; let raf = 0, mx = 0, my = 0;
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; const st = document.documentElement.style; st.setProperty('--mx', mx.toFixed(3)); st.setProperty('--my', my.toFixed(3)); });
    }, { passive: true });
  }

  Illust.register('tokyoyoko', '東京・橫濱 冬夜', ['東京', 'tokyo', '橫濱', '横浜', 'yokohama', '鎌倉'], draw, { vb: `0 0 ${W} ${H}`, cls: 'paper' });
})();
