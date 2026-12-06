/* 旅帖 TABI NOTE ── 環遊世界・夢想旅程（預設主圖）
   日本 → 臺灣 → 英國 → 法國 → 德國 → 瑞士，用藍天、山丘、海洋串成一幅橫向微縮旅行景觀。
   畫面比例約 2.4:1；各層隨滑鼠產生視差，也會很慢地左右飄移。飛機飛、熱氣球漂、列車行駛、白雲飄動。 */
(function () {
  if (!window.Illust || !window.PaperKit) return;
  const K = window.PaperKit;
  const { N, rng, R, RR, P, O, E, L, Q, G, at, rp, cloudBlob } = K;
  const W = 480, H = 200, PAN = 36;
  const C = Object.assign({}, K.C, {
    skyT: '#BCD2E4', skyM: '#DCE7EE', skyL: '#F5ECDF',
    far: '#C9D3E2', far2: '#BAC6D9', snow: '#FBF8F4',
    hill: '#C7D7B8', hill2: '#B4C9A6', hill3: '#A3BC98', meadow: '#D6E2C4',
    sea: '#A9CADA', sea2: '#94B9CC',
    tower: '#E39A7F', red: '#D8786C', red2: '#C4655C', cream: '#F4EBDC', stone: '#DCD2C2', stone2: '#C8BCA9', slate: '#8E9AB2', slate2: '#7D88A0',
    bronze: '#B9A28C', teal: '#A3C1BA', teal2: '#8FB0AA', sakura: '#F2C4CF', sakura2: '#E9AFBF', lantern: '#DD6E5E', wood: '#A88874',
    lemon: '#F2E3A6', mint: '#B9DDD0', lav: '#CDBFE2', peach: '#F4C9B4',
  });
  function layer(f, inner, shadow = true) {
    const d = N(-PAN * f);
    return `<g class="p-mx" style="--k:${f}"><g class="p-pan" style="--d:${d}px">${shadow ? `<g class="p-sh" transform="translate(1.2 1.6)">${inner}</g>` : ''}${inner}</g></g>`;
  }
  const hillPath = (pts, base, col) => { let d = `M${pts[0][0]} ${base}`; for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; if (!i) d += ` L${x} ${y}`; else { const [px, py] = pts[i - 1]; d += ` Q${N((px + x) / 2)} ${N(Math.min(py, y) - 6)} ${x} ${y}`; } } return P(d + ` L${pts[pts.length - 1][0]} ${base} Z`, col); };

  // ---------- 地標 ----------
  const fuji = (x, b) => at(x, b, P('M-70 0 L-14 -58 Q0 -66 14 -58 L70 0 Z', C.far) + P('M-70 0 L-14 -58 Q-6 -62 -2 -61 L-30 0 Z', C.far2) + P('M-23 -48 L-14 -58 Q0 -66 14 -58 L23 -48 L17 -45 L11 -50 L5 -44 L0 -49 L-6 -44 L-11 -50 L-17 -45 Z', C.snow));
  function alps(x, b) {
    const pk = (dx, w, h, col) => P(`M${dx - w} 0 L${dx} ${-h} L${dx + w} 0 Z`, col) + P(`M${N(dx - w * 0.32)} ${N(-h * 0.68)} L${dx} ${-h} L${N(dx + w * 0.32)} ${N(-h * 0.68)} L${N(dx + w * 0.14)} ${N(-h * 0.6)} L${dx} ${N(-h * 0.7)} L${N(dx - w * 0.16)} ${N(-h * 0.6)} Z`, C.snow);
    return at(x, b, pk(-40, 40, 52, C.far) + pk(10, 46, 74, C.far2) + pk(58, 36, 56, C.far) + pk(96, 30, 40, C.far2));
  }
  function tokyoTower(x, b) {
    const hw = (y) => 9 - (8 * -y) / 68;
    const band = (y0, y1) => P(`M${N(-hw(y0))} ${y0} L${N(hw(y0))} ${y0} L${N(hw(y1))} ${y1} L${N(-hw(y1))} ${y1} Z`, C.white);
    return at(x, b, P('M-9 0 L-1.4 -62 L1.4 -62 L9 0 Z', C.tower) + P('M-5.6 0 Q0 -20 5.6 0 Z', C.skyL) + band(-8, -13) + band(-26, -30) + band(-44, -47) + band(-56, -58) + R(-5, -36, 10, 4, C.cream) + R(-2.6, -52, 5.2, 2.4, C.cream) + R(-0.3, -74, 0.6, 12, C.tower));
  }
  const torii = (x, b, s = 1) => at(x, b, R(-9, -20, 2.4, 20, C.red) + R(6.6, -20, 2.4, 20, C.red) + R(-12, -17.6, 24, 2, C.red) + P('M-15 -22 Q0 -20 15 -22 L14 -24.6 Q0 -22.6 -14 -24.6 Z', C.red2) + R(-1, -20, 2, 3, C.red), s);
  function sakura(x, b, s = 1, seed = 1) {
    const r = rng(seed); let c = '';
    for (let i = 0; i < 6; i++) c += O(-7 + r() * 14, -18 - r() * 9, 4.4 + r() * 2.6, i % 3 ? C.sakura : C.sakura2);
    return at(x, b, P('M-1 0 L-0.6 -10 L-4 -16 L-3.2 -16.6 L-0.2 -12 L0.2 -18 L1.2 -18 L1 -12 L4 -16 L4.8 -15.4 L1.2 -10 L1.2 0 Z', C.wood) + G(c, '', 'p-tsway', `animation-delay:${-seed}s`), s);
  }
  function taipei101(x, b) {
    let s = R(-7, -14, 14, 14, C.teal2) + R(-6, -16, 12, 2, C.teal);
    for (let i = 0; i < 8; i++) { const y = -16 - i * 8.4; s += P(`M-5 ${y} L5 ${y} L7 ${y - 8} L-7 ${y - 8} Z`, i % 2 ? C.teal : C.teal2) + R(-6.6, y - 8.4, 13.2, 0.8, C.white, ' opacity=".7"'); }
    const top = -16 - 8 * 8.4;
    s += R(-3.6, top - 6, 7.2, 6, C.teal2) + R(-2.4, top - 10, 4.8, 4, C.teal) + R(-0.4, top - 26, 0.8, 16, C.slate) + O(0, -24, 2.2, C.lemon);
    return at(x, b, s);
  }
  function bigBen(x, b) {
    let s = R(-6, -64, 12, 64, C.stone) + R(-6, -64, 3, 64, C.stone2) + R(-7.4, -66, 14.8, 3, C.stone2) + R(-6.6, -78, 13.2, 12, C.stone);
    s += O(0, -72, 4.4, C.cream) + O(0, -72, 3.6, C.white) + L(0, -72, 0, -74.6, C.dark, 0.5) + L(0, -72, 1.8, -72, C.dark, 0.5);
    s += P('M-6.6 -78 L0 -96 L6.6 -78 Z', C.slate2) + R(-0.4, -102, 0.8, 7, C.slate2) + R(-5, -84, 2, 4, C.lemon) + R(3, -84, 2, 4, C.lemon);
    let w = ''; for (let y = -58; y < -4; y += 8) w += rp(-3, y, 1.4, 4) + rp(1.6, y, 1.4, 4);
    return at(x, b, s + P(w, C.stone2));
  }
  function towerBridge(x0, x1, b) {
    const t1 = x0 + (x1 - x0) * 0.28, t2 = x0 + (x1 - x0) * 0.72, deck = b - 10, top = b - 52;
    const tower = (tx) => R(tx - 6, top, 12, b - top, C.stone) + R(tx - 6, top, 3, b - top, C.stone2) + P(`M${tx - 7} ${top} L${tx} ${top - 12} L${tx + 7} ${top} Z`, C.slate) +
      P(`M${tx - 8} ${top + 1} L${tx - 6} ${top - 6} L${tx - 4} ${top + 1} Z M${tx + 4} ${top + 1} L${tx + 6} ${top - 6} L${tx + 8} ${top + 1} Z`, C.slate2) + R(tx - 2, top + 8, 4, 6, C.slate) + R(tx - 2, top + 22, 4, 6, C.slate);
    let s = R(t1, top + 6, t2 - t1, 3, C.sky) + R(t1, top + 11, t2 - t1, 2, C.sky);
    s += Q(`M${x0} ${deck - 2} Q${N((x0 + t1) / 2)} ${deck - 4} ${N(t1)} ${top + 8}`, C.sky, 1.6) + Q(`M${x1} ${deck - 2} Q${N((x1 + t2) / 2)} ${deck - 4} ${N(t2)} ${top + 8}`, C.sky, 1.6);
    s += R(x0, deck, x1 - x0, 3, C.slate) + R(x0, deck + 3, x1 - x0, 1.2, C.sky) + tower(t1) + tower(t2);
    return s;
  }
  const bus = () => RR(0, -13, 22, 12, 1.6, C.red) + R(1.4, -11.6, 19, 3, C.cream) + R(1.4, -6.4, 15, 3, C.cream) + R(0, -7.6, 22, 0.8, C.red2) + O(4.6, -0.6, 1.8, C.dark) + O(17.4, -0.6, 1.8, C.dark);
  function eiffel(x, b) {
    let s = P('M-17 0 Q-7 -24 -4 -40 L-2 -76 L2 -76 L4 -40 Q7 -24 17 0 L11 0 Q6 -16 0 -18 Q-6 -16 -11 0 Z', C.bronze);
    s += R(-9, -26, 18, 2.4, C.bronze) + R(-5.4, -46, 10.8, 2, C.bronze) + R(-0.5, -92, 1, 16, C.bronze);
    for (let y = -6; y > -72; y -= 7) { const hw = y > -26 ? 14 - (-y / 26) * 7 : y > -46 ? 6 - ((-y - 26) / 20) * 2.2 : 3.6 - ((-y - 46) / 30) * 1.6; s += L(-hw, y, hw, y - 7, C.cream, 0.35) + L(hw, y, -hw, y - 7, C.cream, 0.35); }
    return at(x, b, s);
  }
  function castle(x, b) { // 新天鵝堡：白牆、藍灰尖塔，蓋在山丘上
    const turret = (dx, w, h, roofH) => R(dx - w / 2, -h, w, h, C.white) + R(dx - w / 2, -h, w * 0.3, h, '#ECE6DE') + P(`M${dx - w / 2 - 1} ${-h} L${dx} ${-h - roofH} L${dx + w / 2 + 1} ${-h} Z`, C.slate) + R(dx - 0.3, -h - roofH - 4, 0.6, 4, C.slate2);
    let s = R(-22, -26, 44, 26, C.white) + R(-22, -26, 12, 26, '#ECE6DE') + P('M-24 -26 L-14 -36 L14 -36 L24 -26 Z', C.slate);
    s += turret(-16, 8, 38, 14) + turret(4, 10, 50, 18) + turret(18, 7, 32, 12) + turret(-4, 5, 42, 10);
    let w = ''; for (let i = -16; i < 20; i += 6) w += rp(i, -18, 2, 4); w += rp(2.6, -40, 2.6, 4) + rp(-17, -30, 2, 3);
    return at(x, b, s + P(w, C.slate2));
  }
  function halfTimber(x, b, w, h, col, roof = C.red2) { // 羅騰堡的彩色半木構房屋
    let s = R(0, -h, w, h, col) + P(`M-1.4 ${-h} L${w / 2} ${-h - w * 0.75} L${w + 1.4} ${-h} Z`, roof);
    let t = `M0 ${-h * 0.5}h${w}` + `M0 ${-h + 0.6}h${w}` + `M${w * 0.33} ${-h}v${h}M${w * 0.66} ${-h}v${h}` + `M0 ${-h}L${w * 0.33} ${-h * 0.5}M${w} ${-h}L${w * 0.66} ${-h * 0.5}`;
    s += `<path d="${t}" fill="none" style="stroke:${C.wood};stroke-width:.8"/>` + P(rp(w * 0.1, -h * 0.42, w * 0.16, h * 0.22) + rp(w * 0.74, -h * 0.42, w * 0.16, h * 0.22) + rp(w * 0.42, -h * 0.9, w * 0.16, h * 0.2), C.lemon);
    return at(x, b, s);
  }
  function jiufen(x, b) { // 九份：依山的老屋、紅燈籠
    let s = '';
    [[-18, 0, 16, 12, C.cream], [-4, -8, 16, 12, '#E9DDCB'], [10, -16, 14, 12, C.cream], [-12, -22, 12, 10, '#E3D6C4']].forEach(([dx, dy, w, h, col]) => {
      s += R(dx, dy - h, w, h, col) + P(`M${dx - 2} ${dy - h} L${dx + w / 2} ${dy - h - 4} L${dx + w + 2} ${dy - h} Z`, C.slate2) + R(dx + 2, dy - h + 3, w - 4, 3, C.lemon);
    });
    let lan = ''; [[-14, -6], [-6, -6], [2, -14], [10, -14], [16, -22], [-8, -28]].forEach(([lx, ly]) => { lan += E(lx, ly, 1.6, 2, C.lantern); });
    return at(x, b, s + G(lan, '', 'p-tw') + Q('M-16 -6 Q-10 -4 -4 -6 M0 -14 Q6 -12 12 -14', C.dark, 0.3));
  }
  // 列車
  const alishan = () => { let s = ''; for (let i = 0; i < 3; i++) s += RR(-i * 13, -7, 12, 7, 1.2, C.red) + R(-i * 13, -4, 12, 1.2, C.cream) + rp(-i * 13 + 2, -6, 3, 2) + O(-i * 13 + 3, 0, 1, C.dark) + O(-i * 13 + 9, 0, 1, C.dark); return s + R(0, -9, 4, 2, C.dark); };
  const swiss = () => { let s = P('M0 0 L18 0 Q24 0 25 -4 L24 -8 L0 -8 Z', C.red) + R(17, -7, 5, 2.6, C.sky); for (let i = 1; i < 4; i++) s += RR(-i * 19, -8, 18, 8, 1.2, C.red) + R(-i * 19 + 2, -6.6, 14, 2.4, C.sky); for (let i = -3; i < 1; i++) s += O(i * 19 + 4, 0.4, 1, C.dark) + O(i * 19 + 14, 0.4, 1, C.dark); return s + L(-60, -8, -50, -12, C.dark, 0.4) + L(-50, -12, -40, -8, C.dark, 0.4); };
  const suitcase = (x, b, col, s = 1) => at(x, b, RR(-4, -9, 8, 9, 1.4, col) + R(-4, -5, 8, 1, C.wood) + Q('M-1.6 -9 L-1.6 -11 L1.6 -11 L1.6 -9', C.dark, 0.7) + O(-2.4, 0, 0.8, C.dark) + O(2.4, 0, 0.8, C.dark), s);
  const flowers = (x0, x1, y, seed) => { const r = rng(seed); const cols = [C.sakura, C.lemon, C.lav, C.peach, C.white]; const ds = cols.map(() => ''); let st = ''; for (let x = x0; x < x1; x += 3 + r() * 4) { const k = (r() * cols.length) | 0, yy = y - r() * 3; ds[k] += rp(x - 0.9, yy - 3, 1.8, 1.8); st += rp(x - 0.2, yy - 1.4, 0.4, 2); } return P(st, C.hill3) + ds.map((d, k) => (d ? P(d, cols[k]) : '')).join(''); };
  const tree = (x, b, s = 1, col = C.hill3) => at(x, b, R(-0.8, -6, 1.6, 6, C.wood) + O(-3, -9, 4, col) + O(2.6, -10, 4.4, col) + O(0, -14, 4, col), s);
  const balloon = (x, y, a, bcol, d = 0) => G(at(x, y, G(P('M-9 0 Q-9 -14 0 -14 Q9 -14 9 0 Q8 6 2 10 L-2 10 Q-8 6 -9 0 Z', a) + P('M-3 -13.6 Q-4 0 -2 10 L2 10 Q4 0 3 -13.6 Q0 -14.2 -3 -13.6 Z', bcol) + L(-2, 10, -2, 14, C.dark, 0.4) + L(2, 10, 2, 14, C.dark, 0.4) + RR(-2.8, 14, 5.6, 3.6, 0.8, C.wood), '', 'p-bob')), '', 'p-glide', `animation-delay:${d}s;animation-duration:12s`);

  // ---------- 各層 ----------
  function sky(id) {
    return `<defs><linearGradient id="wk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.skyT}"/><stop offset=".6" stop-color="${C.skyM}"/><stop offset="1" stop-color="${C.skyL}"/></linearGradient></defs>` +
      R(0, 0, W, H, `url(#wk${id})`) + O(410, 34, 18, '#F8E2BE', ' opacity=".55"') + O(410, 34, 12, '#F6D3A6') +
      G(cloudBlob(70, 34, 26, C.white) + cloudBlob(300, 24, 20, C.white), '', 'p-drift') + G(cloudBlob(190, 50, 18, '#FBF7F2') + cloudBlob(460, 66, 16, '#FBF7F2'), '', 'p-drift2') +
      G(at(-40, 30, L(-80, 2, 0, 0, '#FFFFFF', 1.2, ' opacity=".6"') + P('M0 -1.4 L14 -1.4 L19 -3.6 L20.4 -2.6 L18 0 L20.4 2.6 L19 3.6 L14 1.4 L0 1.4 Q-2.6 0 0 -1.4 Z', C.white) + P('M7 -1.4 L10 -7 L12 -7 L11 -1.4 Z M7 1.4 L10 6 L12 6 L11 1.4 Z', C.sky)), '', 'p-plane') +
      balloon(112, 44, C.peach, C.lemon, 0) + balloon(334, 34, C.mint, C.lav, -5) + K.gull(250, 44, 0.5, -1) + K.gull(262, 52, 0.4, -0.4);
  }
  const farLayer = () => {
    const w = W + PAN * 0.2;
    return fuji(58, 150) + alps(430, 150) + hillPath([[-4, 146], [90, 136], [170, 132], [260, 140], [340, 134], [w + 4, 140]], H, C.far) + R(-4, 146, w + 8, H - 146, C.far);
  };
  function midLayer() {
    const w = W + PAN * 0.5, b = 158; let s = '';
    s += hillPath([[-4, 150], [60, 142], [140, 138], [200, 146], [300, 144], [360, 128], [420, 140], [w + 4, 136]], H, C.hill);
    s += tokyoTower(84, b - 10) + taipei101(140, b - 14) + bigBen(214, b - 10) + eiffel(296, b - 10) + castle(366, b - 30);
    s += tree(56, b - 10, 1, C.hill3) + tree(112, b - 14, 0.9, C.hill2) + tree(326, b - 12, 1, C.hill3) + tree(400, b - 16, 0.9, C.hill2) + tree(250, b - 10, 0.8, C.hill2);
    return s;
  }
  function railLayer() { // 穿梭山丘的鐵道：左邊阿里山小火車、右邊瑞士紅色列車
    const w = W + PAN * 0.75, y = 168; let s = '';
    s += hillPath([[-4, 166], [70, 160], [160, 164], [230, 170], [330, 164], [410, 158], [w + 4, 162]], H, C.hill2);
    s += Q(`M-4 ${y} Q120 ${y - 8} 200 ${y - 2} T420 ${y - 6} T${w + 4} ${y - 4}`, C.wood, 1.2) + Q(`M-4 ${y + 1.4} Q120 ${y - 6.6} 200 ${y - 0.6} T420 ${y - 4.6} T${w + 4} ${y - 2.6}`, C.cream, 0.5);
    s += G(at(96, y - 6, alishan()), '', 'p-sail', '--sx:60px;animation-duration:22s');
    s += G(at(470, y - 6, swiss()), '', 'p-sail', '--sx:-40px;animation-duration:26s;animation-delay:-8s');
    return s;
  }
  function nearLayer() {
    const w = W + PAN, b = 192; let s = '';
    // 中間的海、倫敦塔橋、帆船
    s += R(170, 172, 100, H - 172, C.sea) + G(P(rp(180, 182, 14, 0.7) + rp(208, 188, 18, 0.7) + rp(240, 180, 12, 0.7) + rp(196, 194, 10, 0.7), C.white, ' opacity=".7"'), '', 'p-shim');
    s += G(at(186, 188, G(K.ship('sail'), 'scale(.7)')), '', 'p-sail', '--sx:50px;animation-duration:24s');
    s += towerBridge(176, 266, 182) + G(at(178, 172, bus()), '', 'p-sail', '--sx:62px;animation-duration:14s');
    // 地面：左右兩塊草地夾著海
    s += hillPath([[-4, 182], [60, 176], [120, 178], [172, 184]], H, C.meadow) + hillPath([[268, 184], [330, 178], [400, 180], [w + 4, 176]], H, C.meadow);
    // 日本
    s += sakura(14, 186, 1.1, 1) + torii(40, 184, 1) + sakura(66, 182, 0.9, 2) + flowers(0, 80, 190, 1);
    // 臺灣：九份
    s += jiufen(130, 184) + tree(158, 186, 1, C.hill3);
    // 德國：羅騰堡
    s += halfTimber(330, 182, 14, 14, C.peach) + halfTimber(345, 182, 12, 16, C.mint, C.slate) + halfTimber(358, 182, 14, 13, C.lemon) + halfTimber(373, 182, 12, 15, C.lav, C.red2);
    s += tree(392, 184, 1.1, C.hill3) + flowers(286, 330, 190, 2) + flowers(396, w, 190, 3);
    // 微縮旅人和行李箱
    s += K.person(96, 186, C.navy, { case: C.lemon, walk: 14, dur: 12, s: 0.8 }) + K.person(300, 186, C.red, { scarf: C.cream, s: 0.8 }) + K.person(308, 186, C.teal2, { case: C.peach, s: 0.8 }) + suitcase(440, 190, C.lemon, 1.3) + suitcase(452, 190, C.sky, 1);
    return s;
  }
  function draw(id) {
    return sky(id) + layer(0.2, farLayer(), false) + layer(0.5, midLayer()) + layer(0.75, railLayer()) + layer(1, nearLayer());
  }
  Illust.register('world', '環遊世界', [], draw, { vb: `0 0 ${W} ${H}`, cls: 'paper', hidden: true });
})();
