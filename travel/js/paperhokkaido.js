/* 旅帖 TABI NOTE ── 北海道 冬日紙雕全景
   左：小樽運河與煤氣燈的港町 → 中：札幌雪都（電視塔、時計台、紅磚廳舍、薄野）→ 右：函館山夜景、金森紅磚倉庫與港灣。
   共用 papercity.js 的紙雕工具（PaperKit）；鏡頭慢慢從小樽移到函館，細雪一直飄。 */
(function () {
  if (!window.Illust || !window.PaperKit) return;
  const K = window.PaperKit;
  const { N, rng, R, RR, P, O, E, L, Q, G, at, rp, lit, edge, bareTree, cloudBlob, gull, signal, moving } = K;
  const W = 480, H = 300, PAN = 1100;
  const C = Object.assign({}, K.C, {
    skyT: '#7C88AA', skyM: '#B9B2CD', skyL: '#EEC3B3', glow: '#F6D9C0',
    snow: '#F7F6F4', snow2: '#E9ECF2', snowS: '#D3DAE6', snowB: '#C4CDDD',
    mtn: '#B8C1D6', mtn2: '#A9B3CA', mtn3: '#C7CDDD',
    fog: '#A9B6CB', fog2: '#9DABC2', gp: '#B5ABC2', gp2: '#A79DB6', sage: '#A7B9A6', sage2: '#91A694',
    stone: '#CFC6B8', stone2: '#BCB2A4', roof: '#6F6A7C', copper: '#8FB8A6',
    brick: '#C4836F', brick2: '#AA6D5F', tv: '#D07A62', water: '#93A9C4', water2: '#B1C0D6', water3: '#8299B7',
    cream: '#EFE5D4', yellow: '#EAD39A', plow: '#E8C46A', tramG: '#8FB79A', tramR: '#C9776A',
  });
  const X = (u, f) => 240 + u * PAN * f;
  function layer(f, inner, shadow = true) {
    const d = N(-PAN * f);
    return `<g class="p-mx" style="--k:${f}"><g class="p-pan" style="--d:${d}px">${shadow ? `<g class="p-sh" transform="translate(1.4 2)">${inner}</g>` : ''}${inner}</g></g>`;
  }
  // 屋頂積雪
  const cap = (x, y, w) => RR(x - 0.8, y - 1.8, w + 1.6, 2.8, 1.3, C.snow);
  const capD = (x, y, w) => rp(x - 0.8, y - 1.8, w + 1.6, 2.6); // 合成一條路徑用
  const gable = (x, y, w, h, col = C.roof) => P(`M${N(x - 2)} ${N(y)} L${N(x + w / 2)} ${N(y - h)} L${N(x + w + 2)} ${N(y)} Z`, col) + P(`M${N(x - 1)} ${N(y - 1)} L${N(x + w / 2)} ${N(y - h - 1.4)} L${N(x + w + 1)} ${N(y - 1)} L${N(x + w / 2)} ${N(y - h + 2.4)} Z`, C.snow);

  // ---------- 冬天的人 ----------
  function person(x, b, coat, opt = {}) {
    const s = opt.s || 1; let p = '';
    p += R(-1.8, -3.6, 1.4, 3.6, C.dark) + R(0.4, -3.6, 1.4, 3.6, C.dark); // 靴子
    p += P('M-2.6 -11.4 L2.6 -11.4 L3.6 -3 L-3.6 -3 Z', coat) + L(-3.2, -6.4, 3.2, -6.4, '#00000022', 0.5) + L(-3.4, -8.8, 3.4, -8.8, '#00000022', 0.5); // 長版羽絨外套
    if (opt.scarf) p += R(-2.6, -11.6, 5.2, 1.6, opt.scarf) + R(1, -10.4, 1.4, 3.4, opt.scarf);
    p += O(0, -13.4, 2.3, C.skin);
    p += P('M-2.6 -13.6 Q-2.4 -17.4 0 -17.4 Q2.4 -17.4 2.6 -13.6 Z', opt.hat || C.hair) + (opt.hat ? O(0, -17.6, 0.9, opt.hat) : '');
    p += O(-3.2, -6.4, 0.9, opt.glove || C.dark) + O(3.2, -6.4, 0.9, opt.glove || C.dark);
    if (opt.bag) p += R(3.2, -6.6, 3, 2.4, C.dark);
    if (opt.shop) p += R(3.4, -7, 3.6, 4.4, opt.shop) + Q('M4 -7 Q5.2 -8.8 6.4 -7', C.dark, 0.4);
    if (opt.case) p += RR(3.6, -6.4, 4.4, 6.4, 1, opt.case) + L(4.6, -6.4, 4.6, -8.4, C.dark, 0.6);
    if (opt.cam) p += R(-1.6, -14.6, 3.2, 2.2, C.dark);
    if (opt.tripod) p += L(5, 0, 6.4, -9, C.dark, 0.6) + L(8, 0, 6.4, -9, C.dark, 0.6) + L(6.4, 0, 6.4, -9, C.dark, 0.6) + R(4.8, -11.2, 3.4, 2.4, C.dark);
    if (opt.cup) p += R(-4.6, -8, 1.8, 2.4, C.cream) + G(O(-3.7, -10, 0.9, C.white, ' opacity=".7"'), '', 'p-steam');
    if (opt.kid) p += at(-6, 0, R(-1.2, -2.6, 1, 2.6, C.dark) + R(0.2, -2.6, 1, 2.6, C.dark) + P('M-1.8 -7 L1.8 -7 L2.4 -2.4 L-2.4 -2.4 Z', opt.kid) + O(0, -8.6, 1.6, C.skin) + P('M-1.8 -8.8 Q0 -11.6 1.8 -8.8 Z', C.red));
    let g = at(x, b, p, s);
    if (opt.walk) g = G(g, '', 'p-walk', `--wx:${opt.walk}px;animation-duration:${opt.dur || 9}s;animation-delay:${opt.delay || 0}s`);
    return g;
  }
  const footprints = (x0, x1, y, seed) => { const r = rng(seed); let d = ''; for (let x = x0; x < x1; x += 3 + r() * 2) d += rp(x, y + (r() - 0.5) * 2 + ((x | 0) % 2 ? 0.8 : -0.8), 1.2, 0.6); return P(d, C.snowB, ' opacity=".8"'); };

  // ---------- 生活小物 ----------
  const gasLamp = (x, b, h = 24) => at(x, b,
    R(-2.6, -1.4, 5.2, 1.4, C.dark) + R(-0.8, -h, 1.6, h, C.dark) + L(-0.8, -h + 6, -4, -h + 4, C.dark, 0.6) + L(0.8, -h + 6, 4, -h + 4, C.dark, 0.6) +
    P(`M-2.6 ${-h} L2.6 ${-h} L2 ${-h - 5} L-2 ${-h - 5} Z`, C.dark) + R(-2.8, -h - 6.4, 5.6, 1.4, C.dark) + cap(-2.6, -h - 6.4, 5.2) +
    lit(R(-1.8, -h - 4.6, 3.6, 4.2, C.light) + O(0, -h - 2.4, 7, C.light, ' opacity=".22"') + E(0, 0.6, 7, 1.4, C.light, ' opacity=".35"'), -2));
  const snowCandle = (x, b, d = 0) => at(x, b, P('M-3 0 Q-3.4 -5 0 -5.6 Q3.4 -5 3 0 Z', C.snow) + R(-1.2, -3.4, 2.4, 2.2, '#D8C9B8') + G(O(0, -2.6, 1, C.orange) + O(0, -2.6, 2.8, C.light, ' opacity=".35"'), '', 'p-flick', `animation-delay:${d}s`));
  const snowman = (x, b, s = 1) => at(x, b, O(0, -4, 4.4, C.snow) + O(0, -10.6, 3, C.snow) + R(-2.4, -14.4, 4.8, 1.2, C.dark) + R(-1.6, -17, 3.2, 2.8, C.dark) + P('M0 -10.6 L3 -10 L0 -9.8 Z', C.orange) + R(-3, -8.4, 6, 1.4, C.red), s);
  const snowBank = (x0, x1, y, seed, col = C.snow) => { const r = rng(seed); let d = `M${N(x0)} ${y}`; for (let x = x0; x < x1; x += 8) d += ` Q${N(x + 4)} ${N(y - 3 - r() * 3)} ${N(Math.min(x1, x + 8))} ${y}`; return P(d + 'Z', col); };
  const snowTree = (x, b, s = 1, col = C.pine) => at(x, b,
    R(-1, -8, 2, 8, C.wood2) + P('M0 -34 L9 -16 L5 -16 L12 -6 L-12 -6 L-5 -16 L-9 -16 Z', col) +
    P('M0 -34 L5 -24 L2 -25 L0 -22 L-2 -25 L-5 -24 Z M-9 -16 L-4 -18 L0 -16 L4 -18 L9 -16 L5 -15 L0 -14 L-5 -15 Z M-12 -6 L-6 -8.4 L0 -6.6 L6 -8.4 L12 -6 L6 -5 L0 -5.6 L-6 -5 Z', C.snow), s);
  function illumTree(x, b, s = 1, col = C.gold) { // 大通公園的冬季點燈
    const r = rng((x * 13) | 0); let d1 = '', d2 = '';
    for (let i = 0; i < 26; i++) { const q = rp(-10 + r() * 20, -32 + r() * 18, 1.2, 1.2); if (i % 4) d1 += q; else d2 += q; }
    return at(x, b, bareTree(0, 0, 1, C.wood2) + Q('M-9 -21 Q-6 -23 -3 -22 M3 -26 Q6 -28 9 -24', C.snow, 0.9) + G(P(d1, col) + P(d2, C.pink), '', 'p-tw', `animation-delay:${-(x % 3)}s`), s);
  }
  const busStop = (x, b) => at(x, b, R(-0.6, -18, 1.2, 18, C.dark) + O(0, -19, 3, C.sky) + O(0, -19, 1.6, C.white) + R(-2, -12, 4, 6, C.cream));
  const kiosk = (x, b) => at(x, b, R(-8, -16, 16, 16, C.sky) + P('M-10 -16 L10 -16 L8 -20 L-8 -20 Z', C.navy) + cap(-10, -20, 20) + lit(R(-6, -13, 12, 6, C.light2), -1) + R(-7, -6, 14, 1.2, C.wood));

  // ---------- 遠山 ----------
  function farLayer() {
    const fw = W + PAN * 0.15;
    const peak = (x, w, h, col, seed) => {
      const r = rng(seed); let cap2 = `M${N(x - w * 0.22)} ${N(-h * 0.78)}`;
      for (let i = 1; i <= 8; i++) { const t = i / 8; cap2 += ` L${N(x - w * 0.22 + w * 0.44 * t)} ${N(-h * (0.72 + r() * 0.12))}`; }
      return P(`M${N(x - w)} 0 Q${N(x - w * 0.3)} ${N(-h * 0.7)} ${N(x)} ${N(-h)} Q${N(x + w * 0.3)} ${N(-h * 0.7)} ${N(x + w)} 0 Z`, col) +
        P(`M${N(x - w * 0.22)} ${N(-h * 0.78)} Q${N(x - w * 0.1)} ${N(-h * 0.96)} ${N(x)} ${N(-h)} Q${N(x + w * 0.1)} ${N(-h * 0.96)} ${N(x + w * 0.22)} ${N(-h * 0.78)} ` + cap2.replace(/^M/, 'L') + 'Z', C.snow, ' opacity=".9"');
    };
    let s = '';
    s += at(0, 212, peak(60, 110, 70, C.mtn3, 1) + peak(250, 140, 92, C.mtn, 2) + peak(420, 120, 66, C.mtn3, 3) + peak(560, 150, 84, C.mtn, 4) + peak(700, 120, 60, C.mtn3, 5));
    s += P(edge(0, fw, 206, 5, 12, 8), C.mtn2) + P(edge(0, fw, 212, 3, 13, 6), '#B4BDD2');
    return s;
  }
  // ---------- 遠方市街（含函館山下扇形夜景） ----------
  function distLayer() {
    const f = 0.35, r = rng(23); let s = '', lights = '', caps = ''; const w = W + PAN * f;
    for (let x = -4; x < w; ) {
      const bw = 10 + r() * 16, bh = 10 + r() * 30, col = [C.fog, C.fog2, C.gp][(r() * 3) | 0];
      s += R(x, 208 - bh, bw, bh + 4, col); caps += capD(x, 208 - bh, bw);
      for (let j = 0; j < bh / 8; j++) if (r() < 0.5) lights += rp(x + 2 + r() * (bw - 4), 208 - bh + 4 + j * 8, 1.4, 1.6);
      x += bw + r() * 4;
    }
    // 函館山俯瞰的扇形夜景：兩邊是海、中間細細的市街
    const hx = X(0.93, f);
    let fan = P(`M${N(hx - 80)} 210 Q${N(hx)} 186 ${N(hx + 80)} 210 Z`, C.fog2);
    const r2 = rng(5); let dots = '';
    for (let i = 0; i < 160; i++) { const a = r2() * Math.PI, rr = 18 + r2() * 64; const xx = hx + Math.cos(a) * rr, yy = 209 - Math.sin(a) * rr * 0.26; dots += rp(xx, yy, 1, 1); }
    return s + P(caps, C.snow) + fan + lit(P(lights, C.light), -1) + lit(P(dots, '#FFE29A'), -2);
  }

  // ---------- 中景地標 ----------
  function otaruWarehouse(x, b, w, h) { // 小樽運河旁的石造倉庫
    let s = R(0, -h, w, h, C.stone) + R(0, -h, 3, h, C.stone2) + gable(0, -h, w, 9, C.roof);
    s += at(1, -h - 1, P('M0 0 L-2 -3 L1 -2 Z', C.dark)) + at(w - 1, -h - 1, P('M0 0 L2 -3 L-1 -2 Z', C.dark)); // 屋脊上的鯱
    let win = ''; for (let i = 6; i < w - 4; i += 9) win += rp(i, -h + 6, 4, 6) + rp(i, -h * 0.5 + 2, 4, 6);
    s += lit(P(win, C.light), -1) + lit(O(4, -h * 0.55, 1.2, C.light) + O(w - 4, -h * 0.55, 1.2, C.light) + P(`M${N(w * 0.3)} 0 L${N(w * 0.2)} ${-h} L${N(w * 0.5)} ${-h} Z`, C.light, ' opacity=".14"'), -3);
    return at(x, b, s);
  }
  function bank(x, b) { // 小樽歐風老銀行
    let s = R(-18, -30, 36, 30, C.stone) + R(-20, -32, 40, 3, C.stone2) + cap(-20, -32, 40);
    for (let i = -14; i <= 14; i += 7) s += R(i - 1.2, -28, 2.4, 26, C.cream);
    s += R(-6, -40, 12, 8, C.stone) + P('M-7 -40 Q0 -50 7 -40 Z', C.copper) + P('M-6 -41 Q0 -49 6 -41 Q0 -46 -6 -41 Z', C.snow) + R(-0.4, -54, 0.8, 6, C.dark);
    return at(x, b, s + lit(P(rp(-11, -24, 3, 8) + rp(-4, -24, 3, 8) + rp(3, -24, 3, 8) + rp(10, -24, 3, 8), C.light), -2));
  }
  function jrTower(x, b) {
    let s = R(-44, -28, 88, 28, C.fog) + cap(-44, -28, 88) + R(-12, -118, 24, 118, '#B8C2D4') + R(-12, -118, 6, 118, '#A7B2C7') + R(-14, -122, 28, 4, C.silver2) + R(-0.4, -132, 0.8, 10, C.dark);
    const r = rng(41); let w = ''; for (let j = 0; j < 15; j++) for (let i = 0; i < 4; i++) if (r() < 0.55) w += rp(-9 + i * 5, -112 + j * 7, 2.4, 3);
    for (let i = -40; i < 40; i += 6) w += rp(i, -20, 3, 4);
    return at(x, b, s + lit(P(w, C.light), -2) + lit(O(0, -132, 1.4, C.red), -4));
  }
  function tvTower(x, b) { // 札幌電視塔：紅橘色鐵塔、展望台下面有電子時鐘
    let s = P('M-16 0 L-4 -96 L4 -96 L16 0 L11 0 L1.6 -78 L-1.6 -78 L-11 0 Z', C.tv);
    for (let y = -10; y > -90; y -= 10) { const hw = 16 - (12 * -y) / 96; s += L(-hw, y, hw - 1.2, y - 10, C.tv, 0.6) + L(hw, y, -hw + 1.2, y - 10, C.tv, 0.6); }
    s += R(-8, -106, 16, 10, C.tv) + R(-9, -107.4, 18, 2, C.white) + cap(-9, -107.4, 18) + R(-1, -146, 2, 40, C.tv) + R(-2.4, -126, 4.8, 2, C.white) + R(-2.4, -116, 4.8, 2, C.white);
    s += R(-7, -72, 14, 6, C.dark);
    const dig = rp(-5.6, -71, 1.4, 4) + rp(-3.6, -71, 1.4, 4) + rp(-0.6, -70.4, 0.6, 0.6) + rp(-0.6, -68.4, 0.6, 0.6) + rp(1, -71, 1.4, 4) + rp(3, -71, 1.4, 4) + rp(-5.6, -71, 3.4, 0.7) + rp(1, -71, 3.4, 0.7) + rp(1, -67.7, 3.4, 0.7);
    return at(x, b, s + lit(P(dig, '#9FE3C8') + R(-6, -104, 12, 3, C.light) + Q('M-16 0 L-4 -96 L-1 -146 M16 0 L4 -96', C.gold, 0.9) + O(0, -146, 1.4, C.red), -2));
  }
  function akarenga(x, b) { // 北海道廳舊本廳舍（紅磚、八角塔）
    let s = R(-42, -24, 84, 24, C.brick) + P('M-44 -24 L-38 -31 L38 -31 L44 -24 Z', C.roof) + P('M-42 -25 L-37.6 -30.4 L37.6 -30.4 L42 -25 L36 -27 L-36 -27 Z', C.snow);
    s += R(-12, -34, 24, 34, C.brick) + P('M-14 -34 L0 -42 L14 -34 Z', C.roof) + P('M-12 -35 L0 -41.6 L12 -35 L0 -38.6 Z', C.snow);
    s += R(-6, -52, 12, 14, C.brick2) + R(-7, -53.4, 14, 2, C.cream) + P('M-6 -53 Q0 -64 6 -53 Z', C.roof) + P('M-5 -54 Q0 -63 5 -54 Q0 -58 -5 -54 Z', C.snow) + R(-0.4, -70, 0.8, 10, C.dark) + P('M0.4 -70 L5 -68 L0.4 -66 Z', C.red);
    let w = ''; for (let i = -38; i < 38; i += 6) if (Math.abs(i) > 12) w += rp(i, -20, 2.4, 4) + rp(i, -11, 2.4, 4);
    for (let i = -9; i < 9; i += 5) w += rp(i, -28, 2.4, 4) + rp(i, -18, 2.4, 4);
    s += P(w.replace(/h2\.4/g, 'h2.4'), C.cream);
    return at(x, b, s + lit(P(w, C.light), -1));
  }
  function beerHall(x, b) { // 紅磚啤酒館與高煙囪
    let s = R(-26, -26, 52, 26, C.brick) + gable(-26, -26, 52, 10, C.roof) + R(14, -60, 7, 34, C.brick2) + R(13, -62, 9, 2, C.brick) + cap(13, -62, 9);
    s += at(17.5, -48, P('M0 -4 L1 -1.2 L4 -1.2 L1.6 0.6 L2.4 3.6 L0 1.8 L-2.4 3.6 L-1.6 0.6 L-4 -1.2 L-1 -1.2 Z', C.red));
    let w = ''; for (let i = -22; i < 10; i += 6) w += rp(i, -18, 3, 6);
    return at(x, b, s + lit(P(w, C.light), -2) + lit(O(17.5, -48, 6, C.light, ' opacity=".2"'), -3));
  }
  function susukino(x, b) { // 薄野的霓虹
    let s = R(-30, -64, 20, 64, C.gp2) + R(-8, -50, 22, 50, C.fog2) + R(16, -72, 18, 72, C.gp) + cap(-30, -64, 20) + cap(-8, -50, 22) + cap(16, -72, 18);
    const scr = (sx, sy, w, h, d, a, b2) => G(R(sx, sy, w, h, a) + R(sx, sy, w, h, b2, ` class="p-scr" style="animation-delay:${d}s"`), '', 'p-lit');
    s += scr(-28, -58, 16, 22, 0, C.pink, C.lemon) + scr(-6, -44, 18, 10, -2, C.mint, C.pink) + scr(18, -66, 14, 30, -4, C.lav, C.mint);
    s += lit(R(-28, -30, 16, 1.4, C.pink) + R(-6, -30, 18, 1.4, C.lemon) + R(18, -30, 14, 1.4, C.mint) + R(-28, -24, 16, 1.4, C.mint) + R(18, -24, 14, 1.4, C.pink), -1);
    return at(x, b, s);
  }
  function goryokaku(x, b) { // 五稜郭塔＋星形護城河
    let star = '', star2 = '';
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 16 : 36; star += `${i ? 'L' : 'M'}${N(Math.cos(a) * rr)} ${N(Math.sin(a) * rr * 0.2)}`; const r2 = i % 2 ? 11 : 28; star2 += `${i ? 'L' : 'M'}${N(Math.cos(a) * r2)} ${N(Math.sin(a) * r2 * 0.2)}`; }
    let s = at(-22, -3, P(star + 'Z', C.water) + P(star2 + 'Z', C.snow) + lit(P(star2 + 'Z', 'none', ` style="stroke:${C.light};stroke-width:.6"`), -2));
    s += R(-2.6, -92, 5.2, 92, C.silver) + R(-2.6, -92, 1.6, 92, C.silver2) + P('M-12 -96 L12 -96 L9 -88 L-9 -88 Z', C.silver) + P('M-10 -104 L10 -104 L12 -96 L-12 -96 Z', '#C9D0DE') + P('M-9 -104 L0 -110 L9 -104 Z', C.silver2) + cap(-9, -105, 18) + R(-0.4, -120, 0.8, 12, C.dark);
    return at(x, b, s + lit(R(-10, -100, 20, 2.2, C.light) + R(-8, -93, 16, 1.4, C.light2) + O(0, -120, 1.3, C.red), -2));
  }
  function church(x, b) { // 函館的東正教會：白牆綠色洋蔥頂
    const dome = (dx, dy, s2) => at(dx, dy, P('M-4 0 Q-5 -4 0 -9 Q5 -4 4 0 Z', C.copper) + P('M-3 -2 Q-3.6 -5 0 -8.6 Q3.6 -5 3 -2 Q0 -5 -3 -2 Z', C.snow, ' opacity=".9"') + R(-0.3, -13, 0.6, 4, C.gold) + R(-1.4, -12, 2.8, 0.5, C.gold), s2);
    let s = R(-16, -16, 32, 16, C.white) + gable(-16, -16, 32, 6, C.copper) + R(-6, -36, 12, 20, C.white) + R(-7, -37, 14, 1.6, C.cream);
    s += dome(0, -37, 1.1) + dome(-11, -20, 0.7) + dome(11, -20, 0.7);
    return at(x, b, s + lit(P(rp(-12, -12, 2, 5) + rp(-6, -12, 2, 5) + rp(4, -12, 2, 5) + rp(10, -12, 2, 5) + rp(-1.4, -30, 2.8, 5), C.light), -1));
  }
  function spire(x, b) { // 天主教堂尖塔
    let s = R(-12, -18, 24, 18, C.stone) + gable(-12, -18, 24, 7, C.roof) + R(-5, -40, 10, 40, C.stone2) + P('M-6 -40 L0 -62 L6 -40 Z', C.roof) + P('M-3 -46 L0 -60 L3 -46 Z', C.snow, ' opacity=".7"') + R(-0.4, -68, 0.8, 7, C.dark) + R(-2, -66, 4, 0.7, C.dark);
    return at(x, b, s + lit(O(0, -32, 2.4, C.light) + rp(-8, -12, 2, 6) + rp(6, -12, 2, 6), -1));
  }
  function publicHall(x, b) { // 舊函館區公會堂：藍灰牆、黃色飾條
    let s = R(-24, -26, 48, 26, '#A9BDD1') + R(-24, -14, 48, 2, C.yellow) + R(-24, -26, 48, 2, C.yellow) + R(-26, -28, 52, 2, C.roof) + cap(-26, -28.4, 52);
    s += R(-8, -34, 16, 8, '#A9BDD1') + P('M-10 -34 L0 -40 L10 -34 Z', C.roof) + P('M-8.6 -34.6 L0 -39.4 L8.6 -34.6 L0 -37 Z', C.snow);
    for (let i = -20; i <= 20; i += 8) s += R(i - 0.7, -12, 1.4, 12, C.yellow);
    return at(x, b, s + lit(P(rp(-20, -23, 3, 6) + rp(-12, -23, 3, 6) + rp(9, -23, 3, 6) + rp(17, -23, 3, 6) + rp(-2, -31, 4, 4), C.light), -2));
  }
  function midLayer() {
    const f = 0.6, x = (u) => X(u, f), b = 204; const r = rng(31); let s = '', lights = '', caps = '';
    // 天狗山（小樽）與函館山
    s += P(`M${x(-0.24)} ${b} Q${x(-0.16)} ${b - 64} ${x(-0.04)} ${b - 58} Q${x(0.04)} ${b - 52} ${x(0.12)} ${b} Z`, C.sage2) + P(`M${x(-0.16)} ${b - 44} Q${x(-0.1)} ${b - 60} ${x(-0.04)} ${b - 58} L${x(-0.06)} ${b - 50} L${x(-0.1)} ${b - 54} L${x(-0.13)} ${b - 46} Z`, C.snow, ' opacity=".85"');
    const hk0 = x(0.83), hk1 = x(1.24), hp = x(1.02);
    s += P(`M${hk0} ${b} Q${N(hk0 + 30)} ${b - 40} ${N(hp - 40)} ${b - 76} Q${hp} ${b - 96} ${N(hp + 50)} ${b - 70} Q${N(hk1 - 30)} ${b - 40} ${hk1} ${b} Z`, C.sage2);
    s += P(`M${N(hp - 30)} ${b - 80} Q${hp} ${b - 96} ${N(hp + 34)} ${b - 78} L${N(hp + 20)} ${b - 74} L${N(hp + 6)} ${b - 82} L${N(hp - 8)} ${b - 76} L${N(hp - 20)} ${b - 80} Z`, C.snow, ' opacity=".85"');
    let hl = ''; const r3 = rng(8); for (let i = 0; i < 150; i++) { const xx = hk0 + 16 + r3() * (hk1 - hk0 - 32), top = b - 74 * Math.max(0, 1 - Math.abs(xx - hp) / ((hk1 - hk0) / 2)); const yy = top + 8 + Math.pow(r3(), 0.6) * (b - top - 8); hl += rp(xx, yy, 1.4, 1.2); }
    s += lit(P(hl, '#FFE29A'), -2);
    // 函館山纜車
    const c0 = [hp - 70, b - 18], c1 = [hp - 4, b - 80];
    s += L(c0[0], c0[1], c1[0], c1[1], C.dark, 0.5) + R(hp - 12, b - 88, 18, 8, C.silver) + cap(hp - 12, b - 88, 18) + lit(R(hp - 10, b - 85, 14, 3, C.light), -2);
    s += G(at(c0[0], c0[1], L(0, 0, 0, 3, C.dark, 0.5) + RR(-3.4, 3, 6.8, 6, 1.6, C.red2) + lit(R(-2.4, 4.4, 4.8, 2, C.light2))), '', 'p-cab', `--dx:${N(c1[0] - c0[0])}px;--dy:${N(c1[1] - c0[1])}px;animation-duration:26s`);
    // 一般建築
    const blocks = [[-0.3, 0.2, 0.55], [0.22, 0.68, 0.75], [0.68, 0.86, 0.5]];
    blocks.forEach(([u0, u1, dens]) => {
      for (let xx = x(u0); xx < x(u1); ) {
        const bw = 10 + r() * 18, bh = 12 + r() * 34 * dens * 1.4, col = [C.m1, C.m2, C.m3, C.m5, C.m6, C.gp][(r() * 6) | 0];
        if (r() < 0.35) { s += R(xx, b - bh, bw, bh, col) + gable(xx, b - bh, bw, 6, C.roof); } else { s += R(xx, b - bh, bw, bh, col); caps += capD(xx, b - bh, bw); }
        for (let j = 0; j < bh / 7 - 1; j++) for (let i = 0; i < bw / 5 - 1; i++) if (r() < 0.42) lights += rp(xx + 2.4 + i * 5, b - bh + 4 + j * 7, 1.8, 2.4);
        xx += bw + r() * 3;
      }
    });
    s += P(caps, C.snow) + lit(P(lights, C.light), -2);
    // 八幡坂：從山腳筆直通往港口的坡道，兩旁行道樹
    const sx0 = x(0.885), sy0 = b - 46, sx1 = x(0.845);
    s += P(`M${N(sx0 - 3)} ${sy0} L${N(sx0 + 3)} ${sy0} L${N(sx1 + 8)} ${b} L${N(sx1 - 8)} ${b} Z`, C.snow) + L(sx0, sy0, sx1, b, C.snowB, 0.5);
    let st = ''; for (let i = 0; i <= 6; i++) { const t = i / 6, cx = sx0 + (sx1 - sx0) * t, cy = sy0 + (b - sy0) * t, sp = 4 + t * 11; st += O(cx - sp, cy - 2 - t * 3, 1.6 + t * 1.6, C.pine) + O(cx + sp, cy - 2 - t * 3, 1.6 + t * 1.6, C.pine) + O(cx - sp, cy - 3 - t * 3.6, 0.9 + t, C.snow) + O(cx + sp, cy - 3 - t * 3.6, 0.9 + t, C.snow); }
    s += st + lit(Array.from({ length: 6 }, (_, i) => { const t = (i + 0.5) / 6; return O(sx0 + (sx1 - sx0) * t - 3 - t * 6, sy0 + (b - sy0) * t - 1, 0.8, C.light) + O(sx0 + (sx1 - sx0) * t + 3 + t * 6, sy0 + (b - sy0) * t - 1, 0.8, C.light); }).join(''), -1);
    // 地標
    s += bank(x(-0.17), b) + otaruWarehouse(x(-0.12), b, 40, 26) + otaruWarehouse(x(-0.04), b, 46, 24) + otaruWarehouse(x(0.05), b, 38, 28) + otaruWarehouse(x(0.13), b, 44, 24) + bank(x(0.21), b);
    s += jrTower(x(0.32), b) + akarenga(x(0.41), b) + tvTower(x(0.49), b) + beerHall(x(0.565), b) + susukino(x(0.63), b);
    s += goryokaku(x(0.74), b) + church(x(0.91), b - 30) + spire(x(0.95), b - 34) + publicHall(x(0.985), b - 44);
    s += P(edge(-4, W + PAN * f + 4, b + 1, 1.4, 41, 6), C.snowB);
    return s;
  }

  // ---------- 運河、雪地公園、港灣 ----------
  function canalBoat() { return P('M0 0 L26 0 L29 -3 L-2 -3 Z', C.navy) + R(3, -8, 20, 5, C.cream) + P('M1 -8 L25 -8 L23 -10.4 L3 -10.4 Z', C.white) + lit(R(4.4, -7, 17, 2.4, C.light)) + P('M0 0 L-12 -0.8 L-12 1.4 Z', C.white, ' opacity=".5" class="p-wake"'); }
  function squidBoat() { // 漁火：成串的集魚燈
    let s = P('M0 0 L34 0 L38 -5 L-2 -5 Z', C.white) + R(-2, -2.4, 40, 1.4, C.red2) + R(22, -12, 8, 7, C.white) + L(6, -5, 6, -16, C.dark, 0.5) + L(34, -5, 34, -14, C.dark, 0.5) + Q('M6 -16 L20 -10 L34 -14', C.dark, 0.4);
    let bulbs = ''; for (let i = 0; i < 7; i++) bulbs += O(8 + i * 4, -12 + Math.abs(i - 3) * 0.6, 1.1, '#FFF2B8') + O(8 + i * 4, -12 + Math.abs(i - 3) * 0.6, 3, C.light, ' opacity=".25"');
    return s + lit(bulbs, -1) + lit(O(-1, -5, 0.9, C.red) + O(37, -5, 0.9, C.mint));
  }
  function ferry() {
    let s = P('M0 0 L90 0 L98 -10 L-4 -10 Z', C.white) + R(-2, -4, 96, 2.6, C.navy) + R(8, -16, 74, 6, C.white) + R(18, -21, 50, 5, C.cream) + R(52, -29, 8, 8, C.sky) + R(52, -31, 8, 2, C.dark) + cap(18, -21, 50);
    let w = ''; for (let i = 0; i < 20; i++) w += rp(4 + i * 4.3, -8.6, 1.8, 1.6) + (i < 17 ? rp(10 + i * 4.2, -14.4, 1.8, 1.6) : '');
    return P('M0 0 L-26 -1.2 L-26 1.8 Z', C.white, ' opacity=".5" class="p-wake"') + s + lit(P(w, C.light), -2) + lit(O(96, -10, 1, C.mint, ' class="p-sig"') + O(-2, -10, 1, C.red, ' class="p-sig2"'));
  }
  function waterLayer(id) {
    const f = 0.8, x = (u) => X(u, f), w = W + PAN * f, y0 = 205; const r = rng(51);
    const a0 = x(0.275), a1 = x(0.7); // 中間是札幌的雪地
    let s = R(-4, y0, a0 + 10, H - y0, `url(#hw${id})`) + R(a1 - 10, y0, w - a1 + 14, H - y0, `url(#hw${id})`);
    let ripple = '';
    for (let i = 0; i < 70; i++) { const xx = r() * w; if (xx > a0 - 8 && xx < a1 + 8) continue; const yy = 214 + r() * 48, ll = 8 + r() * 24; ripple += R(xx, yy, ll, 0.9, [C.white, C.ref1, C.ref2, C.ref3][(r() * 4) | 0], ' opacity=".55"'); }
    s += G(ripple, '', 'p-shim');
    // 小樽運河：對岸的雪堤、整排煤氣燈與暖黃倒影
    s += snowBank(-4, a0, y0 + 3, 7, C.snow);
    for (let xx = x(-0.24); xx < x(0.24); xx += 26) s += gasLamp(xx, y0 + 4, 16) + lit(R(xx - 1.6, 216, 3.2, 26, C.light, ' opacity=".35"'), -2);
    s += G(R(x(-0.12) + 6, 216, 26, 18, C.light, ' opacity=".14"') + R(x(0.05) + 6, 216, 26, 18, C.light, ' opacity=".14"'), '', 'p-lit');
    // 札幌：雪地上的大通公園（點燈、雪像、雪人）與時計台
    s += P(`M${N(a0 - 10)} ${y0} L${N(a1 + 10)} ${y0} L${N(a1 + 10)} ${H} L${N(a0 - 10)} ${H} Z`, C.snow2) + snowBank(a0 - 14, a0 + 8, y0 + 50, 3, C.snow) + snowBank(a1 - 8, a1 + 14, y0 + 50, 4, C.snow);
    for (let xx = a0 + 20; xx < a1 - 10; xx += 14) s += R(xx, y0 + 30, 8, 0.8, C.snowB, ' opacity=".8"');
    for (let i = 0; i < 7; i++) s += illumTree(a0 + 30 + i * ((a1 - a0 - 60) / 6), y0 + 26, 0.8, i % 2 ? C.gold : '#F4D9A8');
    // 時計台
    const ct = x(0.43);
    s += at(ct, y0 + 22, R(-16, -14, 32, 14, C.white) + gable(-16, -14, 32, 7, C.red2) + R(-5, -30, 10, 14, C.white) + P('M-6 -30 L0 -38 L6 -30 Z', C.red2) + cap(-6, -30.6, 12) + O(0, -24, 3.4, C.cream) + O(0, -24, 2.8, C.white) + L(0, -24, 0, -26.4, C.dark, 0.5) + L(0, -24, 1.6, -24, C.dark, 0.5) + R(-0.4, -46, 0.8, 8, C.dark) +
      lit(P(rp(-12, -10, 2.4, 5) + rp(-6, -10, 2.4, 5) + rp(4, -10, 2.4, 5) + rp(10, -10, 2.4, 5), C.light) + O(0, -24, 5, C.light, ' opacity=".25"'), -1));
    // 雪像（小城堡）
    s += at(x(0.53), y0 + 22, R(-14, -14, 28, 14, C.snow) + R(-14, -22, 8, 8, C.snow) + R(6, -22, 8, 8, C.snow) + R(-4, -26, 8, 12, C.snow) + P('M-5 -26 L0 -32 L5 -26 Z', C.snow) + R(-2, -8, 4, 8, C.snowS) + lit(R(-14, -14, 28, 14, C.lav, ' opacity=".25"') + R(-4, -26, 8, 12, C.pink, ' opacity=".25"'), -2));
    s += snowman(x(0.36), y0 + 24, 1) + snowman(x(0.6), y0 + 26, 0.8);
    // 札幌市電：雪地上來回
    s += L(a0 + 10, y0 + 44, a1 - 10, y0 + 44, C.snowB, 0.6) + L(a0 + 10, y0 + 31, a1 - 10, y0 + 31, C.dark, 0.3);
    s += moving('p-sail', a0 + 20, y0 + 44, tram('sapporo'), `--sx:${N(a1 - a0 - 110)}px;animation-duration:34s`);
    s += person(x(0.4), y0 + 40, C.pink, { hat: C.cream, scarf: C.cream, walk: 18, dur: 12, s: 0.8 }) + person(x(0.405), y0 + 40, C.navy, { hat: C.dark, scarf: C.red, walk: 18, dur: 12, s: 0.8 }) + person(x(0.5), y0 + 40, C.sage2, { hat: C.lemon, kid: C.pink, s: 0.8 });
    // 函館港：金森倉庫的倒影、船隻
    s += G(R(x(0.86), 214, 46, 30, C.brick, ' opacity=".18"') + R(x(0.96), 214, 40, 30, C.brick, ' opacity=".18"') + R(x(0.9), 216, 4, 30, C.light, ' opacity=".35"') + R(x(1.0), 216, 4, 30, C.light, ' opacity=".35"'), '', 'p-lit');
    s += moving('p-sail', x(-0.16), 238, G(canalBoat(), '', 'p-bob'), '--sx:60px;animation-duration:28s');
    s += moving('p-sail', x(0.1), 250, G(G(canalBoat(), 'scale(-1 1)'), '', 'p-bob'), '--sx:-50px;animation-duration:32s;animation-delay:-8s');
    s += moving('p-sail', x(0.76), 236, G(squidBoat(), '', 'p-bob'), '--sx:40px;animation-duration:30s');
    s += moving('p-sail', x(0.84), 252, G(ferry(), '', 'p-bob'), '--sx:30px;animation-duration:46s;animation-delay:-12s');
    s += moving('p-sail', x(0.98), 232, G(K.ship('container'), '', 'p-bob'), '--sx:-40px;animation-duration:50s');
    s += moving('p-sail', x(1.06), 258, G(K.ship('tug'), '', 'p-bob'), '--sx:-36px;animation-duration:20s');
    s += moving('p-sail', x(1.12), 244, G(squidBoat(), '', 'p-bob'), '--sx:-30px;animation-duration:26s;animation-delay:-5s');
    s += gull(x(-0.05), 170, 0.9, 0) + gull(x(0.15), 160, 0.7, -1.2) + gull(x(0.8), 150, 1, -0.6) + gull(x(0.95), 166, 0.8, -1.8) + gull(x(1.1), 146, 0.9, -2.4);
    return s;
  }
  // ---------- 鐵道：雪原上的 JR ----------
  function railLayer() {
    const f = 0.9, w = W + PAN * f, y = 210; let s = '';
    for (let xx = 14; xx < w; xx += 36) s += R(xx, y + 3, 2.4, 13, '#B6B2C6') + R(xx - 1.4, y + 15, 5.2, 1.4, '#B6B2C6');
    s += R(-4, y, w + 8, 4, '#C9C5D6') + R(-4, y + 3.4, w + 8, 1, '#A19CB2') + snowBank(-4, w + 4, y + 0.4, 17, C.snow);
    for (let xx = 30; xx < w; xx += 64) s += R(xx, y - 14, 0.8, 14, C.dark) + L(xx - 5, y - 13, xx + 5, y - 13, C.dark, 0.5) + cap(xx - 1, y - 14, 2.8);
    s += L(-4, y - 12.4, w + 4, y - 12.4, C.dark, 0.3);
    const exp = () => { // 特急：白色車身、紫綠飾帶、斜面車頭
      let t = P('M0 0 L56 0 Q72 0 78 -6 Q70 -11 56 -11 L0 -11 Z', C.white) + R(0, -4.6, 70, 1.4, C.lav) + R(0, -3, 74, 0.8, C.green) + R(60, -9.6, 9, 3, C.navy) + lit(R(4, -9, 50, 2.2, C.light2));
      for (let i = 1; i < 4; i++) t += R(-i * 58, -11, 56, 11, C.white) + R(-i * 58, -4.6, 56, 1.4, C.lav) + R(-i * 58, -3, 56, 0.8, C.green) + lit(R(-i * 58 + 3, -9, 50, 2.2, C.light2));
      return t + P('M-174 -11 L-174 -13 L-150 -13 L-150 -11 Z', C.snow);
    };
    const local = () => { let t = ''; for (let i = 0; i < 3; i++) t += RR(-i * 30, -10, 28, 10, 1.6, C.silver) + R(-i * 30, -5, 28, 1.8, C.tramG) + R(-i * 30, -11, 28, 1.6, C.snow) + lit(R(-i * 30 + 3, -8.4, 22, 2.6, C.light2)); return t; };
    s += G(at(0, y - 0.4, exp()), '', 'p-run', `--rx:${N(w + 260)}px;animation-duration:22s;animation-delay:-4s`);
    s += G(at(w, y - 0.4, G(local(), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 160)}px;animation-duration:36s;animation-delay:-16s`);
    // 車輪捲起的雪煙
    return s;
  }

  // ---------- 近景：街道與人 ----------
  function tram(kind) {
    const body = kind === 'sapporo' ? C.white : C.cream, band = kind === 'sapporo' ? C.tramG : C.tramR;
    let s = RR(0, -14, 44, 13, 2.4, body) + R(0, -6, 44, 3, band) + R(0, -15.4, 44, 2, C.snow) + O(8, -0.6, 1.6, C.dark) + O(36, -0.6, 1.6, C.dark);
    s += Q('M16 -15 L22 -21 L28 -15 M18 -21 L26 -21', C.dark, 0.6);
    let w = ''; for (let i = 0; i < 6; i++) w += rp(3 + i * 6.6, -12, 4.6, 4.2);
    s += lit(P(w, C.light2), -1) + lit(R(42.6, -4, 1.4, 1.4, C.light) + R(0, -4, 1.4, 1.4, C.red));
    if (kind !== 'sapporo') s += R(0, -12.4, 44, 0.6, band);
    return s;
  }
  const car = (col) => P('M0 -3 L4 -7.4 L13 -7.4 L17 -3 L20 -3 L20 0 L-2 0 L-2 -3 Z', col) + R(5, -6.8, 3.6, 2.8, C.sky) + R(9.6, -6.8, 3.6, 2.8, C.sky) + RR(4, -9, 10, 1.8, 0.8, C.snow) + O(2.4, 0, 1.7, C.dark) + O(15, 0, 1.7, C.dark) + lit(R(18.6, -2.6, 1.4, 1, C.light));
  const blackTaxi = () => car(C.dark) + R(7.6, -9.6, 2.6, 1.4, C.lemon);
  const bus = (col, band) => RR(0, -16, 50, 15, 2, col) + R(0, -8, 50, 2.4, band) + R(0, -17, 50, 1.8, C.snow) + O(9, -0.6, 2, C.dark) + O(40, -0.6, 2, C.dark) + lit(P(Array.from({ length: 6 }, (_, i) => rp(3 + i * 7.4, -13.6, 5.4, 4)).join(''), C.light2), -1) + lit(R(48.6, -4, 1.4, 1.6, C.light));
  const plow = () => R(0, -14, 22, 10, C.plow) + R(16, -18, 10, 14, C.plow) + R(18, -16.6, 6, 4.6, C.sky) + P('M26 -2 L34 -10 L34 0 Z', '#9A9AA8') + O(6, -1.6, 2.6, C.dark) + O(20, -1.6, 2.6, C.dark) + R(20, -20, 3, 2, C.orange, ' class="p-sig"') +
    G(O(36, -8, 2, C.snow) + O(38, -12, 1.4, C.snow) + O(40, -6, 1.2, C.snow), '', 'p-steam');
  function shopFront(x, b, w, h, col, opt = {}) {
    let s = R(0, -h, w, h, col) + (opt.flat ? R(-1, -h - 2, w + 2, 2, opt.roof || C.roof) + cap(-1, -h - 2, w + 2) : gable(0, -h, w, 7, opt.roof || C.roof));
    if (opt.awning) { for (let i = 0; i < w; i += 4) s += R(i, -h + 3, 2, 4, i % 8 ? C.white : opt.awning); }
    if (opt.noren) { const n = Math.max(2, Math.floor(w / 5)); for (let i = 0; i < n; i++) s += R(1 + i * (w - 2) / n, -h + 3, (w - 2) / n - 0.6, 6, opt.noren); }
    s += lit(R(2, -h + 10, w - 4, h - 12, C.light, ' opacity=".7"'), -((x | 0) % 4));
    if (opt.glass) { const r = rng(x | 0); let g2 = ''; for (let i = 0; i < 8; i++) g2 += O(4 + r() * (w - 8), -h + 12 + r() * (h - 16), 1.2 + r() * 1.2, [C.sky, C.mint, C.pink, C.lav][i % 4]); s += lit(g2, -1); }
    if (opt.box) s += lit(RR(w / 2 - 4, -8, 8, 5, 1, C.wood) + R(w / 2 - 3, -9.4, 6, 1.4, C.gold), -2);
    if (opt.lantern) s += lit(E(w - 3, -h + 2, 2.2, 2.8, C.red), -1);
    if (opt.steam) s += G(O(w / 2, -h + 1, 1.6, C.white, ' opacity=".7"'), '', 'p-steam') + G(O(w / 2 + 3, -h + 2, 1.2, C.white, ' opacity=".6"'), '', 'p-steam', 'animation-delay:-1.4s');
    return at(x, b, s);
  }
  function steamClock(x, b) { // 小樽的蒸氣時鐘
    let s = R(-5, -6, 10, 6, '#7A6858') + R(-3, -30, 6, 24, '#8E7B6A') + R(-4, -32, 8, 2, '#6E5D50') + O(0, -24, 2.8, C.cream) + L(0, -24, 0, -26, C.dark, 0.4) + L(0, -24, 1.4, -24, C.dark, 0.4);
    s += R(-2.6, -42, 5.2, 10, '#8E7B6A') + R(-1, -48, 2, 6, '#6E5D50') + R(-3.4, -36, 1.2, 4, C.gold) + R(2.2, -36, 1.2, 4, C.gold) + cap(-3, -43, 6);
    let steam = ''; for (let i = 0; i < 4; i++) steam += G(O((i % 2 ? 1.6 : -1.6), -50, 2.2, C.white, ' opacity=".8"'), '', 'p-steam', `animation-delay:${-i * 0.9}s`);
    return at(x, b, s + steam + lit(O(0, -24, 5, C.light, ' opacity=".25"'), -1));
  }
  function musicBoxHall(x, b) { // 音樂盒堂：紅磚建築＋銅綠塔頂
    let s = R(-24, -40, 48, 40, C.brick) + R(-26, -42, 52, 2.4, C.cream) + cap(-26, -42.4, 52) + R(-7, -56, 14, 16, C.brick2) + P('M-8 -56 Q0 -68 8 -56 Z', C.copper) + P('M-7 -57 Q0 -66 7 -57 Q0 -61 -7 -57 Z', C.snow) + R(-0.4, -72, 0.8, 7, C.dark);
    let w = ''; for (let i = -20; i < 20; i += 7) w += `M${i} -14v-8a1.8 1.8 0 0 1 3.6 0v8z` + `M${i} -28v-8a1.8 1.8 0 0 1 3.6 0v8z`;
    return at(x, b, s + lit(P(w, C.light), -1) + lit(O(0, -49, 3, C.light), -2) + RR(-6, -10, 12, 10, 1, C.wood2));
  }
  function redWarehouse(x, b, w, h) { // 函館金森紅磚倉庫
    let s = R(0, -h, w, h, C.brick) + R(0, -h, w, 1.6, C.brick2) + gable(0, -h, w, 10, C.roof);
    let win = ''; for (let i = 5; i < w - 5; i += 10) win += `M${i} ${-h + 16}v-7a2.4 2.4 0 0 1 4.8 0v7z` + `M${i} -3v-9a2.4 2.4 0 0 1 4.8 0v9z`;
    s += lit(P(win, C.light), -1) + lit(O(4, -h + 6, 1.2, C.light) + O(w - 4, -h + 6, 1.2, C.light), -2);
    return at(x, b, s);
  }
  function marketStall(x, b, col) { // 函館朝市
    let s = R(-14, -8, 28, 8, C.wood) + R(-13, -7, 26, 1, C.cream);
    for (let i = -16; i < 16; i += 4) s += P(`M${i} -18 L${i + 4} -18 L${i + 4} -15 Q${i + 2} -13 ${i} -15 Z`, (i / 4) % 2 ? C.white : col);
    s += R(-15, -19, 30, 1.6, col) + cap(-15, -19.6, 30) + R(-14, -18, 1, 10, C.dark) + R(13, -18, 1, 10, C.dark);
    for (let i = 0; i < 3; i++) s += at(-8 + i * 8, -9, E(0, 0, 3, 1.6, C.red) + L(-3, 0, -5, 1.6, C.red, 0.6) + L(3, 0, 5, 1.6, C.red, 0.6) + L(-2, 0.6, -4, 2, C.red, 0.5) + L(2, 0.6, 4, 2, C.red, 0.5));
    return at(x, b, s + lit(O(0, -15, 1.4, C.light), -1));
  }
  function konbini(x, b) {
    return at(x, b, R(0, -22, 34, 22, C.white) + R(-1, -24, 36, 3, C.roof) + cap(-1, -24.4, 36) + R(0, -19, 34, 1.6, C.green) + R(0, -17.4, 34, 1.6, C.sky) + R(0, -15.8, 34, 1.6, C.orange) + lit(R(2, -13, 30, 12, '#FFF6DA'), -1) + R(12, -12, 10, 12, C.silver2));
  }
  function subway(x, b) {
    return at(x, b, R(-10, -14, 20, 14, C.silver, ' opacity=".9"') + R(-11, -15.4, 22, 1.6, C.dark) + cap(-11, -15.8, 22) + R(-7, -12, 14, 12, C.dark) + Q('M-6 -2 h3 v-3 h3 v-3 h3 v-3', C.silver2, 0.8) + R(-0.6, -26, 1.2, 11, C.dark) + O(0, -27, 3.4, C.white) + O(0, -27, 2.4, C.green) + lit(O(0, -27, 1, C.white), -1));
  }
  function arcade(x0, x1, b) { // 狸小路：長長的拱頂商店街
    let s = '';
    const r = rng(19); for (let xx = x0; xx < x1; xx += 20) s += shopFront(xx, b, 18, 22 + r() * 6, [C.cream, '#E8D8D5', '#D9E2E3', '#EADFC6'][(r() * 4) | 0], { flat: true, awning: [C.pink, C.mint, C.lemon, C.sky][(r() * 4) | 0] });
    s += P(`M${N(x0 - 4)} ${b - 30} Q${N((x0 + x1) / 2)} ${b - 46} ${N(x1 + 4)} ${b - 30} L${N(x1 + 4)} ${b - 28} Q${N((x0 + x1) / 2)} ${b - 43} ${N(x0 - 4)} ${b - 28} Z`, C.silver2) + R(x0 - 4, b - 30, 2, 30, C.dark) + R(x1 + 2, b - 30, 2, 30, C.dark);
    s += R(x0 - 8, b - 40, 26, 8, C.navy) + lit(R(x0 - 6, b - 38.4, 22, 4.8, C.lemon) + R(x0 - 4, b - 37, 18, 2, C.red2), -1);
    let bulbs = ''; for (let xx = x0; xx < x1; xx += 6) { const t = (xx - x0) / (x1 - x0); bulbs += O(xx, b - 29 - 14 * 4 * t * (1 - t) * 0.95, 0.8, C.light); }
    return s + G(bulbs, '', 'p-tw');
  }
  function nearLayer() {
    const f = 1, x = (u) => X(u, f), w = W + PAN * f; let s = '';
    // 雪地人行道、道路、路邊雪堆、軌道
    s += P(edge(-4, w + 4, 266, 1.6, 61, 5), C.snow) + R(-4, 268, w + 8, 1.4, C.snowS, ' opacity=".7"');
    s += R(-4, 276, w + 8, H - 276, '#A6A8BA') + snowBank(-4, w + 4, 277, 23, C.snow) + R(-4, 296, w + 8, 4, C.snow2);
    s += L(-4, 286.6, w + 4, 286.6, '#8E90A4', 0.7) + L(-4, 289.4, w + 4, 289.4, '#8E90A4', 0.7);
    for (let xx = 0; xx < w; xx += 16) s += R(xx, 293, 9, 0.8, C.snow2, ' opacity=".7"');
    s += L(-4, 258, w + 4, 258, C.dark, 0.35); // 路面電車架空線
    s += footprints(10, w - 10, 271, 4);
    // ---- 小樽：運河沿岸與堺町通 ----
    for (let xx = x(-0.24); xx < x(0.22); xx += 15) s += snowCandle(xx, 268, -(xx % 2));
    s += gasLamp(x(-0.2), 268, 28) + gasLamp(x(-0.1), 268, 28) + gasLamp(x(0.0), 268, 28) + gasLamp(x(0.1), 268, 28) + gasLamp(x(0.2), 268, 28);
    s += shopFront(x(-0.185), 268, 24, 26, C.stone, { glass: true, roof: C.roof }) + shopFront(x(-0.155), 268, 22, 24, '#D8C6B6', { awning: C.pink }) + shopFront(x(-0.125), 268, 26, 30, C.stone2, { glass: true, lantern: true });
    s += musicBoxHall(x(0.035), 268) + steamClock(x(0.075), 268) + shopFront(x(0.1), 268, 22, 24, '#E9D8D0', { awning: C.lav, box: true }) + shopFront(x(0.13), 268, 22, 26, C.stone, { glass: true }) + shopFront(x(0.16), 268, 20, 22, '#E6DAC6', { awning: C.mint });
    s += person(x(-0.06), 271, C.pink, { hat: C.cream, scarf: C.cream, cam: true }) + person(x(-0.05), 271, C.navy, { hat: C.dark, scarf: C.red }) + person(x(-0.14), 272, C.lav, { hat: C.lemon, case: C.mint, walk: 24, dur: 12 }) + person(x(0.055), 272, C.sage2, { hat: C.pink, shop: C.pink, walk: -16, dur: 10 }) + person(x(0.12), 273, C.brick, { hat: C.white, tripod: true }) + person(x(-0.02), 272, C.m5, { hat: C.mint, cup: true, walk: 14, dur: 9 });
    // ---- 札幌：狸小路、拉麵店、便利商店、地下街入口 ----
    s += snowTree(x(0.25), 268, 1) + illumTree(x(0.285), 268, 1.1) + illumTree(x(0.33), 268, 1.1) + gasLamp(x(0.31), 268, 26);
    s += arcade(x(0.35), x(0.45), 268) + shopFront(x(0.465), 268, 22, 22, C.cream, { noren: C.red2, lantern: true, steam: true }) + konbini(x(0.5), 268) + subway(x(0.555), 268) + busStop(x(0.575), 268) + shopFront(x(0.59), 268, 22, 26, '#D9D2E2', { flat: true, awning: C.pink }) + illumTree(x(0.635), 268, 1.1) + snowTree(x(0.66), 268, 1.1);
    for (let i = 0; i < 7; i++) s += person(x(0.37) + i * 14, 272 + (i % 2) * 2, [C.navy, C.brick, C.m5, C.sage2, C.dark, C.pink, C.lav][i], { hat: [C.cream, C.red, C.dark, C.lemon, C.white, C.mint, C.pink][i], scarf: i % 2 ? C.cream : null, shop: i % 3 ? null : C.lemon, walk: (i % 2 ? 1 : -1) * 20, dur: 9 + (i % 3), delay: -i });
    s += person(x(0.52), 272, C.dark, { hat: C.dark, bag: true, walk: -26, dur: 10 }) + person(x(0.6), 272, C.slate, { bag: true, scarf: C.sky, walk: 22, dur: 11, delay: -4 });
    // ---- 函館：金森紅磚倉庫、朝市、港邊木棧道 ----
    s += marketStall(x(0.71), 268, C.sky) + marketStall(x(0.745), 268, C.pink) + kiosk(x(0.775), 268);
    s += redWarehouse(x(0.8), 268, 70, 40) + redWarehouse(x(0.885), 268, 56, 36) + redWarehouse(x(0.955), 268, 64, 42);
    s += R(x(1.02), 264, x(1.2) - x(1.02), 4, C.wood) + Array.from({ length: 14 }, (_, i) => R(x(1.02) + i * 12, 264, 0.6, 4, C.wood2)).join('');
    s += K.bollard(x(1.04), 268) + K.bench(x(1.08), 268) + K.bollard(x(1.12), 268) + gasLamp(x(1.06), 268, 26) + gasLamp(x(1.14), 268, 26) + snowTree(x(1.17), 268, 1.2);
    s += person(x(0.73), 272, C.navy, { hat: C.white, cup: true }) + person(x(0.76), 272, C.pink, { hat: C.cream, shop: C.sky, walk: 16, dur: 10 });
    s += person(x(0.86), 273, C.sage2, { hat: C.red, scarf: C.cream, kid: C.sky, walk: 20, dur: 14 }) + person(x(0.87), 273, C.brick, { hat: C.dark, walk: 20, dur: 14 }) + person(x(0.94), 273, C.lav, { case: C.lemon, hat: C.pink, walk: -24, dur: 12 });
    s += person(x(1.05), 266, C.dark, { hat: C.dark, tripod: true }) + person(x(1.1), 266, C.m1, { hat: C.white, scarf: C.pink, cam: true });
    // ---- 路上的車 ----
    s += G(at(-60, 288, tram('sapporo')), '', 'p-run', `--rx:${N(w + 140)}px;animation-duration:44s;animation-delay:-8s`);
    s += G(at(w + 50, 288, G(tram('hakodate'), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 140)}px;animation-duration:52s;animation-delay:-30s`);
    s += G(at(-60, 284, blackTaxi()), '', 'p-run', `--rx:${N(w + 120)}px;animation-duration:26s`) + G(at(-60, 284, car(C.sky)), '', 'p-run', `--rx:${N(w + 120)}px;animation-duration:26s;animation-delay:-11s`);
    s += G(at(w + 40, 296, G(blackTaxi(), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 120)}px;animation-duration:30s;animation-delay:-6s`) + G(at(w + 40, 296, G(car(C.pink), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 120)}px;animation-duration:30s;animation-delay:-19s`);
    s += G(at(-80, 296, bus(C.white, C.sky)), '', 'p-run', `--rx:${N(w + 160)}px;animation-duration:38s;animation-delay:-22s`); // 機場巴士
    s += G(at(w + 60, 284, G(bus(C.cream, C.green2), 'scale(-1 1)')), '', 'p-run', `--rx:${N(-w - 160)}px;animation-duration:40s;animation-delay:-2s`);
    s += G(at(-60, 296, plow()), '', 'p-run', `--rx:${N(w + 120)}px;animation-duration:70s;animation-delay:-40s`);
    return s;
  }
  // ---------- 細雪 ----------
  function snowfall() {
    const band = (seed, n, rmin, rmax, cls, op) => {
      const r = rng(seed); let d = '';
      for (let i = 0; i < n; i++) { const xx = r() * W, yy = r() * H, rr = rmin + r() * (rmax - rmin); d += `M${N(xx - rr)} ${N(yy)}a${N(rr)} ${N(rr)} 0 1 0 ${N(rr * 2)} 0a${N(rr)} ${N(rr)} 0 1 0 ${N(-rr * 2)} 0` + `M${N(xx - rr)} ${N(yy + H)}a${N(rr)} ${N(rr)} 0 1 0 ${N(rr * 2)} 0a${N(rr)} ${N(rr)} 0 1 0 ${N(-rr * 2)} 0`; }
      return G(P(d, '#FFFFFF', ` opacity="${op}"`), '', cls);
    };
    return band(3, 60, 0.4, 0.8, 'p-snow2', 0.6) + band(5, 40, 0.7, 1.2, 'p-snow', 0.85) + band(9, 14, 1.2, 1.8, 'p-snow3', 0.9);
  }
  function sky(id) {
    const r = rng(3); let stars = '';
    for (let i = 0; i < 24; i++) stars += O(r() * W, r() * 100, 0.5 + r() * 0.7, '#FFF8E6');
    return `<defs><linearGradient id="hk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.skyT}"/><stop offset=".45" stop-color="${C.skyM}"/><stop offset=".8" stop-color="${C.skyL}"/><stop offset="1" stop-color="${C.glow}"/></linearGradient>` +
      `<radialGradient id="hs${id}"><stop offset="0" stop-color="#FBE3C6" stop-opacity=".85"/><stop offset="1" stop-color="#FBE3C6" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="hw${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.water2}"/><stop offset="1" stop-color="${C.water3}"/></linearGradient></defs>` +
      R(0, 0, W, H, `url(#hk${id})`) + G(stars, '', 'p-stars') +
      G(O(150, 172, 60, `url(#hs${id})`) + O(150, 172, 15, '#F6D3B0'), '', 'p-sun') +
      G(cloudBlob(70, 64, 34, '#E3D5DE') + cloudBlob(360, 48, 28, '#DED6E4'), '', 'p-drift') +
      G(cloudBlob(240, 90, 30, '#EED8D2') + cloudBlob(450, 104, 22, '#E9D2CF'), '', 'p-drift2') +
      G(R(0, 0, W, H, '#56608F'), '', 'p-dusk') +
      G(at(-30, 40, L(-90, 3, 0, 0, '#FFFFFF', 1.4, ' opacity=".4"') + P('M0 -1 L12 -1 L16 -3 L17 -2 L15 0 L17 2 L16 3 L12 1 L0 1 Q-2 0 0 -1 Z', C.white) + lit(O(3, 0, 0.7, C.red, ' class="p-sig"'))), '', 'p-plane');
  }
  function draw(id) {
    return sky(id) +
      layer(0.15, farLayer(), false) +
      layer(0.35, distLayer(), false) +
      R(0, 0, W, H, '#55609A', ' class="p-night p-n1"') +
      layer(0.6, midLayer()) +
      layer(0.8, waterLayer(id), false) +
      layer(0.9, railLayer()) +
      layer(1, nearLayer()) +
      R(0, 0, W, H, '#6A70A8', ' class="p-night p-n2"') +
      snowfall();
  }
  Illust.register('hokkaidopaper', '北海道 雪夜', ['北海道', '札幌', '函館', '小樽', 'hokkaido', 'sapporo', 'hakodate', 'otaru'], draw, { vb: `0 0 ${W} ${H}`, cls: 'paper' });
})();
