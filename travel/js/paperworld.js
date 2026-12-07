/* 旅帖 TABI NOTE ── 環遊世界・Around the World｜夢想旅程（新增旅程與設定頁的主圖）
   左：日本、臺灣的亞洲風情；中：英國、法國、德國的歐洲古典城市；右：瑞士雪山與荷蘭花田。
   一條蜿蜒的鐵道串起各國，海上有郵輪和帆船，天空有沿著虛線航線飛行的白色客機與馬卡龍熱氣球。
   紙雕分層、莫蘭迪與馬卡龍色、沒有黑色描邊、沒有文字。畫面比例約 2.4:1（上方約 35% 是天空）。
   動態：滑鼠視差、飛機沿弧線飛行、熱氣球漂浮、雲飄、列車行駛、風車轉、纜車上下、帆船移動、櫻花飄落、樹葉擺動。 */
(function () {
  if (!window.Illust || !window.PaperKit) return;
  const K = window.PaperKit;
  const { N, rng, R, RR, P, O, E, L, Q, G, at, rp, cloudBlob } = K;
  const W = 480, H = 200, PAN = 16, M = 18; // M：左右多畫一點，視差移動時才不會露出邊緣
  const C = Object.assign({}, K.C, {
    skyT: '#B5CDE2', skyM: '#D8E5EE', skyL: '#F7E7D7', sun: '#F09C7E', sunH: '#F8CDB4',
    far: '#C9D3E3', far2: '#B6C2D7', far3: '#D5DCE7', snow: '#FBF8F4',
    hill: '#CBDBB9', hill2: '#B8CDA7', hill3: '#A5BF99', hill4: '#93AF8B', meadow: '#DAE6C7', meadow2: '#CFDEB9',
    pine: '#8EAB93', pine2: '#7B9986',
    sea: '#A6C9D9', sea2: '#94B8CB', sea3: '#C3DCE7', turq: '#8DCFC8', turq2: '#B2E0D9',
    tower: '#E39A7F', red: '#D9786B', red2: '#C4655C', rose: '#E9A9A4', cream: '#F5ECDD', white: '#FBF7F1',
    stone: '#DED4C4', stone2: '#CABFAC', stone3: '#B9AC98', slate: '#8F9CB4', slate2: '#7D89A2', roofT: '#857D8E',
    bronze: '#BBA38B', bronze2: '#A99079', teal: '#A5C5BC', teal2: '#8EB1A9', glass: '#C3DCDA',
    sakura: '#F3C6D0', sakura2: '#EAAFC0', petal: '#F6D3DB', lantern: '#DF6F5E', gold: '#E8C98E',
    wood: '#A88874', wood2: '#8F7262', brick: '#CF9B87', brick2: '#BD8573',
    lemon: '#F3E2A4', mint: '#BEE2D3', lav: '#D2C3E6', peach: '#F5CBB5', pink: '#F2BCC8', sky: '#B5D3E6', blue: '#8FA6C4',
    win: '#FFE3A6', dark: '#5A566A', navy: '#66708A',
  });
  function layer(f, inner, shadow = true) {
    const d = N(-PAN * f);
    return `<g class="p-mx" style="--k:${f}"><g class="p-pan" style="--d:${d}px">${shadow ? `<g class="p-sh" transform="translate(1.2 1.6)">${inner}</g>` : ''}${inner}</g></g>`;
  }
  const hillPath = (pts, base, col) => { let d = `M${pts[0][0]} ${base}`; for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; if (!i) d += ` L${x} ${y}`; else { const [px, py] = pts[i - 1]; d += ` Q${N((px + x) / 2)} ${N(Math.min(py, y) - 5)} ${x} ${y}`; } } return P(d + ` L${pts[pts.length - 1][0]} ${base} Z`, col); };
  const move = (x, y, inner, cls, st) => G(at(x, y, inner), '', cls, st);
  const glow = (x, y, r) => O(x, y, r, C.win, ' opacity=".35"');

  // ================= 天空 =================
  const ARC = 'M-60 60 Q240 -10 540 52'; // 航線：從左下劃一道弧線飛到右邊
  function airliner(id) { // 白色客機（側面，機頭朝右）：雙引擎、尾翼、窗戶、尾跡雲
    const B = C.blue;
    let s = R(-112, 5.6, 112, 1.5, `url(#wc${id})`) + R(-96, 0.4, 92, 1, `url(#wc${id})`, ' opacity=".7"');
    s += P('M2 -1 L-10 -9.6 L-6.6 -9.9 L9 -1.6 Z', '#D3D9E3'); // 遠側機翼
    s += P('M-20 -0.8 L-30.4 -4.8 L-27.6 -5 L-16 -1.4 Z', '#DCE1EA'); // 遠側水平尾翼
    s += P('M-31 -2.6 L-27 -4 L22 -4 Q30.5 -4 33.6 0.2 Q31.6 3.8 24 4 L-14 4 Q-24 3.6 -31 -1 Z', C.white); // 機身
    s += P('M-14 4 L24 4 Q31.6 3.8 33.6 0.2 L33 1.6 Q30 2.6 24 2.6 L-15 2.6 Q-24 2.2 -30.4 -0.6 L-31 -1 Q-24 3.6 -14 4 Z', '#E3E7EE'); // 機腹陰影
    s += P('M-27 0.3 L24 0.3 Q30 0.5 32.8 1.4 L32.4 2 Q29.6 1.3 24 1.3 L-26 1.3 Z', B); // 機身飾線
    let w = ''; for (let x = -21; x < 22; x += 2.3) if (x < -0.6 || x > 1.6) w += rp(x, -2, 1.1, 1.3);
    s += P(rp(-0.4, -3.2, 1.5, 4.4) + rp(24.4, -3.2, 1.5, 4.4) + rp(-19.6, -3, 1.4, 4), '#E4E8EF') + P(w, '#8192AD');
    s += P('M28.2 -2.8 L31.6 -1.6 L31.9 -0.6 L28.6 -1 Z', '#6F809C'); // 駕駛艙
    s += P('M-18 -4 L-27.6 -18 L-23 -18.2 L-11 -4 Z', B) + P('M-18 -4 L-27.6 -18 L-26 -18.1 L-15.4 -4 Z', '#A9BAD1'); // 垂直尾翼
    s += P('M-20 0.6 L-31.6 2.6 L-29 3.2 L-16.4 1.4 Z', '#EEF1F6'); // 近側水平尾翼
    s += P('M10 1.2 L-7 12.8 L-3 13 L16 2 Z', '#EEF1F6') + P('M-7 12.8 L-9.6 9.6 L-8.2 9.4 L-5.4 12.9 Z', B); // 近側機翼、翼尖小翼
    s += R(7.4, 3.4, 4, 1.8, '#DCE1EA') + RR(4.4, 4.6, 10.6, 4, 2, '#E8ECF2') + RR(4.4, 4.6, 3.2, 4, 1.6, '#CDD4DF') + E(14.8, 6.6, 0.9, 1.9, '#9EADC3'); // 引擎
    return s;
  }
  function balloon(x, y, a, b, s, d, dur) { // 馬卡龍條紋熱氣球
    const inner = P('M-10 0 Q-10 -15 0 -15 Q10 -15 10 0 Q9 7 2.4 11 L-2.4 11 Q-9 7 -10 0 Z', a) +
      P('M-3.6 -14.6 Q-5 0 -2.4 11 L2.4 11 Q5 0 3.6 -14.6 Q0 -15.3 -3.6 -14.6 Z', b) +
      P('M-9.3 -6 Q-9.6 3 -5.6 8.6 L-4.4 9.6 Q-7.6 1 -7.4 -11.8 Q-8.8 -9.4 -9.3 -6 Z M9.3 -6 Q9.6 3 5.6 8.6 L4.4 9.6 Q7.6 1 7.4 -11.8 Q8.8 -9.4 9.3 -6 Z', b) +
      E(-5, -7.6, 1.6, 3.6, '#FFFFFF', ' opacity=".35"') + R(-2.6, 10.4, 5.2, 1, C.wood2) +
      L(-2.2, 11, -2, 15.2, C.wood2, 0.4) + L(2.2, 11, 2, 15.2, C.wood2, 0.4) + RR(-2.6, 15, 5.2, 3.6, 0.8, C.wood) + R(-2.6, 15, 5.2, 1, C.wood2);
    return G(at(x, y, G(inner, '', 'p-bob', `animation-delay:${d}s`), s), '', 'p-glide', `animation-delay:${d}s;animation-duration:${dur}s`);
  }
  function sky(id) {
    return `<defs><linearGradient id="wk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.skyT}"/><stop offset=".55" stop-color="${C.skyM}"/><stop offset="1" stop-color="${C.skyL}"/></linearGradient>` +
      `<linearGradient id="wc${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient></defs>` +
      R(-M, -M, W + M * 2, H + M * 2, `url(#wk${id})`) +
      O(432, 38, 23, '#FBE1CC', ' opacity=".6"') + O(432, 38, 18.5, '#F8C7AC', ' opacity=".7"') + O(432, 38, 15, C.sun) + // 珊瑚橘色的太陽
      G(cloudBlob(62, 30, 24, C.white) + cloudBlob(304, 18, 18, C.white) + cloudBlob(206, 58, 14, '#FBF7F2'), '', 'p-drift') +
      G(cloudBlob(140, 74, 12, '#FBF7F2') + cloudBlob(372, 66, 16, C.white) + cloudBlob(466, 78, 13, '#FBF7F2'), '', 'p-drift2') +
      Q(ARC, '#FFFFFF', 0.8, ' stroke-dasharray="2.4 3.2" stroke-linecap="round" opacity=".8"') + // 虛線航線
      `<g><animateMotion dur="42s" repeatCount="indefinite" rotate="auto" path="${ARC}"/><g transform="scale(.95)">${airliner(id)}</g></g>` +
      balloon(156, 52, C.pink, C.mint, 0.9, 0, 11) + balloon(254, 58, C.lemon, C.lav, 0.65, -4, 14) + balloon(380, 50, C.peach, C.sky, 0.8, -7, 12) +
      K.gull(178, 76, 0.5, -1) + K.gull(194, 68, 0.4, -0.4) + K.gull(220, 80, 0.45, -2);
  }

  // ================= 地標 =================
  function fuji(x, b) {
    return at(x, b, P('M-74 0 L-16 -58 Q0 -66 16 -58 L74 0 Z', C.far) + P('M-74 0 L-16 -58 Q-6 -62 -2 -61 L-30 0 Z', C.far2) +
      P('M-25 -49 L-16 -58 Q0 -66 16 -58 L25 -49 L19 -45 L12 -51 L6 -44 L0 -50 L-6 -44 L-12 -51 L-19 -45 Z', C.snow));
  }
  function matterhorn(x, b) { // 馬特洪峰：歪向一邊的鉤狀尖頂
    const pk = (dx, w, h, col) => P(`M${dx - w} 0 L${dx} ${-h} L${dx + w} 0 Z`, col) + P(`M${N(dx - w * 0.3)} ${N(-h * 0.7)} L${dx} ${-h} L${N(dx + w * 0.3)} ${N(-h * 0.7)} L${N(dx + w * 0.12)} ${N(-h * 0.62)} L${dx} ${N(-h * 0.72)} L${N(dx - w * 0.14)} ${N(-h * 0.62)} Z`, C.snow);
    let s = pk(-56, 34, 34, C.far) + pk(54, 40, 40, C.far);
    s += P('M-44 0 L-20 -30 L-10 -44 L-5 -58 L-1 -66 L4 -64 L7 -57 L11 -50 L22 -34 L48 0 Z', C.far2);
    s += P('M-44 0 L-20 -30 L-10 -44 L-5 -58 L-1 -66 L-2 -40 L-10 -14 L-16 0 Z', C.far);
    s += P('M-13 -40 L-10 -44 L-5 -58 L-1 -66 L4 -64 L7 -57 L11 -50 L15 -44 L11 -42 L8 -46 L5 -40 L2 -46 L-2 -38 L-6 -44 L-9 -37 Z', C.snow);
    return at(x, b, s);
  }
  function pagoda(x, b, s = 1) { // 五重塔
    let g = R(-9, -2, 18, 2, C.stone);
    for (let i = 0; i < 5; i++) {
      const y0 = -2 - i * 7.2, w = 10 - i * 1.3;
      g += R(-w * 0.6, y0 - 5.4, w * 1.2, 5.4, C.red) + R(-w * 0.6, y0 - 5.4, w * 0.3, 5.4, C.red2) + R(-w * 0.25, y0 - 4.4, w * 0.5, 2.8, C.win);
      g += P(`M${N(-w - 2.4)} ${N(y0 - 4.6)} Q0 ${N(y0 - 6.6)} ${N(w + 2.4)} ${N(y0 - 4.6)} L${N(w - 0.6)} ${N(y0 - 7.4)} L${N(-w + 0.6)} ${N(y0 - 7.4)} Z`, C.slate2);
    }
    const top = -2 - 5 * 7.2;
    g += R(-0.5, top - 12, 1, 12, C.gold); for (let i = 0; i < 5; i++) g += R(-1.4, top - 2.4 - i * 2, 2.8, 0.7, C.gold);
    return at(x, b, g, s);
  }
  function tokyoTower(x, b, s = 1) {
    const hw = (y) => 9 - (8 * -y) / 68;
    const band = (y0, y1) => P(`M${N(-hw(y0))} ${y0} L${N(hw(y0))} ${y0} L${N(hw(y1))} ${y1} L${N(-hw(y1))} ${y1} Z`, C.white);
    let g = P('M-9 0 L-1.4 -62 L1.4 -62 L9 0 Z', C.tower) + P('M0 0 L9 0 L1.4 -62 L0 -62 Z', '#D98C72') + P('M-5.6 0 Q0 -20 5.6 0 Z', C.skyL);
    let lat = ''; for (let y = -16; y > -56; y -= 5) { const a = hw(y), c = hw(y - 5); lat += `M${N(-a)} ${y}L${N(c)} ${y - 5}M${N(a)} ${y}L${N(-c)} ${y - 5}`; }
    g += `<path d="${lat}" fill="none" style="stroke:${C.cream};stroke-width:.3" opacity=".7"/>`;
    g += band(-8, -13) + band(-26, -30) + band(-44, -47) + band(-56, -58) + R(-5.4, -36, 10.8, 4, C.cream) + R(-5.4, -35, 10.8, 1, C.win) + R(-2.6, -52, 5.2, 2.4, C.cream) + R(-0.3, -74, 0.6, 12, C.tower);
    return at(x, b, g, s);
  }
  function taipei101(x, b, s = 1) { // 臺北 101：一節一節像竹子
    let g = R(-9, -12, 18, 12, C.teal2) + R(-9, -12, 18, 1.4, C.glass) + R(-9, -9, 18, 0.8, C.win, ' opacity=".8"');
    g += P('M-6 -12 L6 -12 L5 -26 L-5 -26 Z', C.teal) + P('M0 -12 L6 -12 L5 -26 L0 -26 Z', C.teal2) + O(0, -19, 2.6, C.gold) + O(0, -19, 1.1, C.teal2);
    for (let i = 0; i < 8; i++) {
      const y = -26 - i * 6.6;
      g += P(`M-4.4 ${N(y)} L4.4 ${N(y)} L6.4 ${N(y - 6.6)} L-6.4 ${N(y - 6.6)} Z`, i % 2 ? C.glass : C.teal) + P(`M0 ${N(y)} L4.4 ${N(y)} L6.4 ${N(y - 6.6)} L0 ${N(y - 6.6)} Z`, C.teal2) + R(-6.8, y - 7.2, 13.6, 0.7, C.white, ' opacity=".8"');
    }
    const top = -26 - 8 * 6.6;
    g += R(-3.4, top - 5, 6.8, 5, C.teal) + R(0, top - 5, 3.4, 5, C.teal2) + R(-2.2, top - 9, 4.4, 4, C.teal2) + R(-0.4, top - 22, 0.8, 13, C.slate) + O(0, top - 22, 0.8, C.lantern);
    return at(x, b, g, s);
  }
  function sunMoonLake() { // 日月潭：青山環抱的湖、小島、遊湖小船
    let s = hillPath([[110, 140], [122, 124], [138, 128], [154, 117], [170, 126], [186, 140]], 146, C.hill3);
    s += hillPath([[118, 140], [132, 130], [146, 133], [160, 126], [178, 140]], 146, C.hill4);
    s += E(148, 136.6, 26, 3.6, C.turq) + E(150, 136, 20, 1.6, C.turq2, ' opacity=".7"') + E(140, 136.3, 2.2, 1, C.hill4);
    s += move(160, 137, P('M-3.4 0 L3.4 0 L4.4 -1.4 L-4.4 -1.4 Z', C.white) + R(-1.6, -3.2, 3.2, 1.8, C.red), 'p-sail', '--sx:-16px;animation-duration:13s');
    return s;
  }
  function bigBen(x, b, s = 1) { // 大笨鐘
    let g = R(-5.4, -58, 10.8, 58, C.stone) + R(-5.4, -58, 2.6, 58, C.stone2);
    let w = ''; for (let y = -54; y < -4; y += 6) w += rp(-2.6, y, 1, 4) + rp(1.6, y, 1, 4);
    g += P(w, C.stone3) + R(-7, -71, 14, 13, C.stone) + R(-7.6, -59, 15.2, 1.6, C.stone2) + R(-7.6, -72, 15.2, 1.6, C.stone2);
    g += O(0, -64.6, 4.8, C.gold) + O(0, -64.6, 3.9, C.white) + L(0, -64.6, 0, -67.4, C.dark, 0.5) + L(0, -64.6, 2, -64.6, C.dark, 0.5);
    g += R(-5.6, -79, 11.2, 7, C.stone) + P(rp(-4, -78, 2, 5) + rp(-1, -78, 2, 5) + rp(2, -78, 2, 5), C.stone3);
    g += P('M-6 -79 L0 -96 L6 -79 Z', C.slate2) + P('M0 -79 L6 -79 L0 -96 Z', C.slate) + P('M-6.6 -79 L-5.6 -85 L-4.6 -79 Z M4.6 -79 L5.6 -85 L6.6 -79 Z', C.slate) + R(-0.3, -102, 0.6, 6, C.gold);
    return at(x, b, g, s);
  }
  function westminster(x0, b) { // 西敏宮：長長的哥德式立面、尖塔、右端維多利亞塔
    let s = R(x0, b - 16, 46, 16, C.stone) + R(x0, b - 18, 46, 2, C.stone2);
    let pin = '', win = '';
    for (let x = x0 + 2; x < x0 + 38; x += 3.6) pin += `M${N(x - 0.8)} ${b - 18}L${N(x)} ${b - 22}L${N(x + 0.8)} ${b - 18}Z`;
    for (let x = x0 + 2; x < x0 + 37; x += 2.6) win += rp(x, b - 13, 1, 8);
    s += P(pin, C.stone2) + P(win, C.stone3) + R(x0 + 20, b - 26, 4, 10, C.stone) + P(`M${x0 + 19.6} ${b - 26} L${x0 + 22} ${b - 32} L${x0 + 24.4} ${b - 26} Z`, C.slate2);
    s += R(x0 + 37, b - 40, 10, 40, C.stone) + R(x0 + 44, b - 40, 3, 40, C.stone2) + P(rp(x0 + 39, b - 34, 1.2, 8) + rp(x0 + 42, b - 34, 1.2, 8) + rp(x0 + 39, b - 22, 1.2, 8) + rp(x0 + 42, b - 22, 1.2, 8), C.stone3);
    s += P(`M${x0 + 36.4} ${b - 40}L${x0 + 37.4} ${b - 45}L${x0 + 38.4} ${b - 40}ZM${x0 + 45.6} ${b - 40}L${x0 + 46.6} ${b - 45}L${x0 + 47.6} ${b - 40}Z`, C.stone2) + R(x0 + 41.8, b - 48, 0.4, 8, C.dark) + R(x0 + 42.2, b - 48, 3, 2, C.rose);
    return s + P(rp(x0 + 4, b - 6, 30, 1.6), C.win, ' opacity=".6"');
  }
  function eiffel(x, b, s = 1) { // 艾菲爾鐵塔：拱腳、三層平台、鏤空格線
    let g = P('M-18 0 Q-8 -22 -4.4 -38 L-2 -74 L2 -74 L4.4 -38 Q8 -22 18 0 L12.4 0 Q8 -12 0 -15 Q-8 -12 -12.4 0 Z', C.bronze);
    g += P('M0 -15 Q8 -12 12.4 0 L18 0 Q8 -22 4.4 -38 L2 -74 L0 -74 Z', C.bronze2);
    let lat = '';
    for (let y = -2; y > -24; y -= 5) { const a = 17 - (-y / 24) * 8, c = 17 - ((-y + 5) / 24) * 8; lat += `M${N(-a)} ${y}L${N(-c + 4)} ${y - 5}M${N(a)} ${y}L${N(c - 4)} ${y - 5}`; }
    for (let y = -27; y > -72; y -= 5) { const a = y > -40 ? 6.4 - ((-y - 27) / 13) * 2 : 4.4 - ((-y - 40) / 34) * 2.4, c = a - 0.5; lat += `M${N(-a)} ${y}L${N(c)} ${y - 5}M${N(a)} ${y}L${N(-c)} ${y - 5}`; }
    g += `<path d="${lat}" fill="none" style="stroke:${C.cream};stroke-width:.35" opacity=".85"/>`;
    g += R(-11.6, -26, 23.2, 2.8, C.bronze2) + R(-10.4, -27.4, 20.8, 1.4, C.bronze) + R(-6, -43, 12, 2.2, C.bronze2) + R(-2.6, -76, 5.2, 2.4, C.bronze2) + R(-0.5, -90, 1, 14, C.bronze) + O(0, -90, 0.8, C.gold);
    return at(x, b, g, s);
  }
  function parisHouse(x, b, w, h, col) { // 巴黎奧斯曼建築：奶油色立面、藍灰色斜屋頂、鐵欄杆
    let s = R(0, -h, w, h, col) + R(0, -h * 0.55, w, 0.7, C.slate2) + R(0, -h * 0.8, w, 0.6, C.slate2);
    let win = ''; for (let i = 0; i < Math.floor(w / 3.4); i++) { win += rp(1.2 + i * 3.4, -h + 2, 1.6, 3) + rp(1.2 + i * 3.4, -h * 0.5, 1.6, 3); }
    s += P(win, C.win) + P(`M-0.6 ${-h} L${w + 0.6} ${-h} L${w - 1.8} ${-h - 6} L1.8 ${-h - 6} Z`, C.slate) + P(rp(w * 0.3, -h - 4, 1.6, 2.4) + rp(w * 0.62, -h - 4, 1.6, 2.4), C.cream) + R(w * 0.75, -h - 9, 2, 4, C.brick);
    return at(x, b, s);
  }
  function neuschwanstein(x, b) { // 新天鵝堡：白牆、藍灰尖塔、高高低低的塔樓
    const turret = (dx, w, h, roofH) => R(dx - w / 2, -h, w, h, C.white) + R(dx - w / 2, -h, w * 0.3, h, '#ECE6DE') + P(`M${N(dx - w / 2 - 1)} ${-h} L${dx} ${-h - roofH} L${N(dx + w / 2 + 1)} ${-h} Z`, C.slate) + P(`M${dx} ${-h} L${N(dx + w / 2 + 1)} ${-h} L${dx} ${-h - roofH} Z`, C.slate2) + R(dx - 0.3, -h - roofH - 4, 0.6, 4, C.slate2);
    let s = R(-24, -24, 48, 24, C.white) + R(-24, -24, 12, 24, '#ECE6DE') + P('M-26 -24 L-16 -33 L14 -33 L24 -24 Z', C.slate);
    s += turret(-18, 7, 34, 12) + turret(-6, 5, 44, 11) + turret(5, 10, 52, 18) + turret(19, 7, 32, 12) + turret(12, 4.4, 40, 9);
    let w = ''; for (let i = -18; i < 22; i += 5) w += rp(i, -18, 1.8, 4); w += rp(3.4, -44, 2.6, 4) + rp(-19, -28, 1.8, 3) + rp(-7, -38, 1.6, 3);
    s += P(w, C.win) + R(-24, -3, 48, 3, C.stone2);
    return at(x, b, s);
  }
  function chalet(x, b) { // 瑞士木屋：大屋簷、陽台花箱、暖黃窗光
    let s = R(-9, -4, 18, 4, C.stone) + R(-8, -14, 16, 10, C.wood) + R(-9, -9, 18, 1.2, C.wood2);
    s += P('M-13 -12.6 L0 -22 L13 -12.6 L11 -12.6 L0 -19.6 L-11 -12.6 Z', '#8C6C5F') + P('M-11 -12.6 L0 -19.6 L11 -12.6 Z', C.wood);
    s += P(rp(-6, -12.4, 3, 2.6) + rp(3, -12.4, 3, 2.6) + rp(-1.4, -17, 2.8, 2.2) + rp(-5.4, -7, 2.4, 2.4) + rp(3, -7, 2.4, 2.4), C.win);
    s += O(-7, -9.6, 0.8, C.red) + O(-4.6, -9.6, 0.8, C.pink) + O(-2.2, -9.6, 0.8, C.red) + O(2.2, -9.6, 0.8, C.pink) + O(4.6, -9.6, 0.8, C.red) + O(7, -9.6, 0.8, C.pink);
    return at(x, b, s);
  }
  function pine(x, b, s = 1, col = C.pine) { return at(x, b, R(-0.6, -3, 1.2, 3, C.wood2) + P('M-5 -3 L0 -11 L5 -3 Z M-4 -7 L0 -14 L4 -7 Z M-3 -11 L0 -17 L3 -11 Z', col), s); }
  function tree(x, b, s = 1, col = C.hill3, d = 0) { return at(x, b, R(-0.8, -6, 1.6, 6, C.wood) + G(O(-3, -9, 4, col) + O(2.6, -10, 4.4, col) + O(0, -14, 4, col) + O(-1.4, -12, 2, '#FFFFFF', ' opacity=".18"'), '', 'p-tsway', `animation-delay:${d}s`), s); }

  // ================= 交通工具 =================
  function shinkansen() { // 白色車身、藍色線條、長長的車鼻
    let s = P('M0 0 L58 0 Q74 0 80 -4.6 Q72 -9.6 56 -10 L0 -10 Z', C.white) + R(0, -4.4, 70, 1.8, C.blue) + R(0, -2, 76, 0.8, C.blue) + P('M62 -8.6 Q68 -8.4 71 -6.4 L63 -6.4 Z', '#6F8098');
    s += R(-62, -10, 60, 10, C.white) + R(-62, -4.4, 60, 1.8, C.blue) + R(-62, -2, 60, 0.8, C.blue) + R(-2, -10, 2, 10, '#E4E8EF');
    let w = ''; for (let x = -58; x < 54; x += 4) if (x < -6 || x > 2) w += rp(x, -8, 2.4, 2);
    return s + P(w, '#8FA3BF');
  }
  function alishan() { let s = ''; for (let i = 0; i < 3; i++) s += RR(-i * 13, -7, 12, 7, 1.2, C.red) + R(-i * 13, -4, 12, 1.2, C.cream) + P(rp(-i * 13 + 1.6, -6, 3, 2) + rp(-i * 13 + 6.4, -6, 3, 2), C.win) + O(-i * 13 + 3, 0, 1, C.dark) + O(-i * 13 + 9, 0, 1, C.dark); return s + R(9, -9, 3, 2, C.red2); }
  function steamTrain() { // 歐洲蒸汽火車＋兩節車廂，煙囪冒白煙
    let s = RR(0, -9, 16, 6.4, 2.4, '#6E7A8F') + R(-6, -12, 7, 10, '#6E7A8F') + R(-7, -13.4, 9, 1.6, C.navy) + R(11.6, -13, 2.8, 4.4, C.navy) + R(5, -11, 2.4, 2, C.gold) + P('M16 -3 L20 0 L16 0 Z', C.red2) + R(-4.4, -10.6, 3.4, 2.8, C.win);
    s += O(1.6, -1.6, 2.4, C.red2) + O(7.6, -1.6, 2.4, C.red2) + O(13.4, -1.4, 1.6, C.red2) + L(1.6, -1.6, 13.4, -1.4, C.cream, 0.6);
    for (let i = 0; i < 2; i++) { const x = -26 - i * 21, col = i ? C.rose : C.teal2; s += RR(x, -11, 19, 10, 1.4, col) + R(x - 0.6, -12, 20.2, 1.4, C.navy) + P(rp(x + 2, -9, 3, 3) + rp(x + 6.4, -9, 3, 3) + rp(x + 10.8, -9, 3, 3) + rp(x + 15, -9, 2.4, 3), C.win) + O(x + 4, -0.4, 1.4, C.dark) + O(x + 15, -0.4, 1.4, C.dark); }
    for (let i = 0; i < 3; i++) s += G(O(13, -16, 2.2, C.white) + O(10.4, -20, 2.8, C.white) + O(6.6, -23, 3.4, C.white, ' opacity=".85"'), '', 'p-steam', `animation-delay:${-i * 1.2}s`);
    return s;
  }
  function glacierExpress() { // 冰河列車：紅色車身、大片全景車窗
    let s = P('M0 0 L14 0 Q20 0 21 -4 L20 -9 L0 -9 Z', C.red) + R(13, -8, 5.6, 3, C.sky) + R(0, -2.4, 21, 1.2, C.red2);
    for (let i = 1; i < 4; i++) { const x = -i * 20; s += RR(x, -9, 19, 9, 1.4, C.red) + RR(x + 1.4, -8.4, 16.2, 4.6, 1.2, C.sky) + R(x, -2.4, 19, 1.2, C.red2) + R(x + 1.4, -6, 16.2, 0.6, C.white, ' opacity=".6"'); }
    for (let i = -3; i < 1; i++) s += O(i * 20 + 4, 0.4, 1, C.dark) + O(i * 20 + 15, 0.4, 1, C.dark);
    return s + L(-46, -9, -40, -12.6, C.dark, 0.4) + L(-40, -12.6, -34, -9, C.dark, 0.4);
  }
  function cruise() { // 白色郵輪，船頭朝右
    let s = P('M-3 -1 L-28 -0.4 L-28 1.8 Z', C.white, ' opacity=".6" class="p-wake"') + P('M0 0 L56 0 L62 -7 L-3 -7 Z', C.white) + R(-2.4, -3, 61, 1.8, C.blue);
    s += R(3, -11, 50, 4, C.white) + R(8, -14.6, 40, 3.6, C.cream) + R(15, -17.6, 26, 3, C.white) + P('M30 -17.6 L36.4 -17.6 L37.4 -23 L31 -23 Z', C.red) + R(31, -23, 6.4, 1.2, C.navy);
    let w = ''; for (let i = 0; i < 13; i++) w += rp(5 + i * 3.6, -9.6, 1.6, 1.4) + (i < 10 ? rp(10 + i * 3.6, -13.4, 1.6, 1.4) : '');
    return s + P(w, C.win) + P(rp(9, -12.4, 4, 1.4) + rp(42, -12.4, 4, 1.4), C.peach) + L(56, -7, 58, -16, C.dark, 0.4);
  }
  const sail = () => P('M0 0 L16 0 L18 -3 L-2 -3 Z', C.white) + P('M8 -4 L8 -26 L18 -5 Z', C.cream) + P('M7 -5 L7 -22 L-1 -5 Z', C.white) + R(1, -1.6, 14, 0.8, C.blue) + L(8, -3, 8, -27, C.dark, 0.5) + P('M8 -27 L11 -26 L8 -25 Z', C.red);
  const riverBoat = () => P('M0 0 L22 0 L24 -2.6 L-1 -2.6 Z', C.navy) + RR(3, -6.6, 16, 4.2, 1, C.glass) + R(3, -6.6, 16, 0.8, C.white) + P(rp(5, -5.4, 2, 1.6) + rp(9, -5.4, 2, 1.6) + rp(13, -5.4, 2, 1.6), C.win);
  const bus = () => RR(0, -13, 22, 12, 1.6, C.red) + R(1.4, -11.6, 19, 3, C.cream) + R(1.4, -6.4, 15, 3, C.cream) + R(0, -7.6, 22, 0.8, C.red2) + O(4.6, -0.6, 1.8, C.dark) + O(17.4, -0.6, 1.8, C.dark);
  const cab = () => P('M0 -3 L3 -7.6 L12 -7.6 L15.4 -3 L18 -3 L18 0 L-2 0 L-2 -3 Z', '#5F6274') + R(4, -6.8, 3.4, 2.8, C.sky) + R(8.2, -6.8, 3.4, 2.8, C.sky) + R(6.6, -9, 2.4, 1.4, C.win) + O(2, 0, 1.6, '#3F3D4C') + O(14, 0, 1.6, '#3F3D4C') + R(16.6, -2.6, 1.4, 1, C.win);
  const camper = () => RR(0, -10.4, 22, 9.6, 2.4, C.mint) + P('M0 -6 L0 -8 Q0 -10.4 2.4 -10.4 L19.6 -10.4 Q22 -10.4 22 -8 L22 -6 Z', C.cream) + P(rp(2, -9.4, 4.4, 2.8) + rp(7.6, -9.4, 4.4, 2.8) + rp(13.2, -9.4, 4.4, 2.8), C.sky) + R(18, -9.4, 3.4, 3, C.sky) + R(3, -13, 12, 2.6, C.peach) + O(5, 0, 2, C.dark) + O(17, 0, 2, C.dark) + O(5, 0, 0.8, C.cream) + O(17, 0, 0.8, C.cream);
  function cyclist(col) { // 騎腳踏車的人
    const wheel = (x) => O(x, -3, 3, 'none', ` style="stroke:${C.dark};stroke-width:.7"`);
    return wheel(0) + wheel(10) + Q('M0 -3 L4 -8 L10 -3 L6 -3 L4 -8 M4 -8 L4 -9.2 M8.6 -8.4 L10 -3', C.slate2, 0.7) + R(2.6, -9.6, 3, 0.8, C.dark) + RR(9, -9.6, 3, 2, 0.6, C.lemon) +
      P('M3.6 -9 L6 -15.4 L8.6 -15 L7.4 -9 Z', col) + O(7.4, -17.4, 2, C.skin) + P('M5.4 -17.6 Q7.4 -20.4 9.4 -17.6 Z', C.hair) + L(7.4, -13, 9.6, -9.4, col, 1);
  }
  const suitcase = (x, b, col, s = 1) => at(x, b, RR(-4, -9, 8, 9, 1.4, col) + R(-4, -5, 8, 1, C.wood) + Q('M-1.6 -9 L-1.6 -11 L1.6 -11 L1.6 -9', C.dark, 0.7) + O(-2.4, 0, 0.8, C.dark) + O(2.4, 0, 0.8, C.dark), s);

  // ================= 近景建築與人物 =================
  function sakura(x, b, s = 1, seed = 1) {
    const r = rng(seed); let c = '';
    for (let i = 0; i < 7; i++) c += O(-8 + r() * 16, -18 - r() * 10, 4.4 + r() * 2.8, i % 3 ? C.sakura : C.sakura2);
    c += O(-3, -26, 2.4, '#FFFFFF', ' opacity=".3"');
    return at(x, b, P('M-1 0 L-0.6 -10 L-4 -16 L-3.2 -16.6 L-0.2 -12 L0.2 -18 L1.2 -18 L1 -12 L4 -16 L4.8 -15.4 L1.2 -10 L1.2 0 Z', C.wood) + G(c, '', 'p-tsway', `animation-delay:${-seed}s`), s);
  }
  function petals(list) { // 飄落的櫻花瓣
    return list.map(([x, y, d, dur]) => G(E(x, y, 1.1, 0.7, C.petal) + E(x + 0.6, y - 0.2, 0.5, 0.35, C.sakura2), '', 'p-petal', `animation-delay:${d}s;animation-duration:${dur}s`)).join('');
  }
  const torii = (x, b, s = 1) => at(x, b, R(-9, -20, 2.4, 20, C.red) + R(6.6, -20, 2.4, 20, C.red) + R(-12, -17.6, 24, 2, C.red) + P('M-15 -22 Q0 -20 15 -22 L14 -24.6 Q0 -22.6 -14 -24.6 Z', C.red2) + R(-1, -20, 2, 3, C.red) + R(-9.6, -1.4, 3.6, 1.4, C.dark) + R(6, -1.4, 3.6, 1.4, C.dark), s);
  function jiufen(x, b) { // 九份：依山而建的老街、石階、紅燈籠
    let s = P('M-4 0 L-4 -20 Q6 -30 18 -32 Q30 -30 36 -18 L36 0 Z', C.hill3);
    [[0, 0, 13, 10, C.cream], [18, 0, 13, 9, '#E9DCC8'], [1, -11, 12, 9, '#E6D3C0'], [18, -10, 12, 10, C.cream], [7, -21, 14, 8, '#E9DCC8']].forEach(([dx, dy, w, h, col]) => {
      s += R(dx, dy - h, w, h, col) + P(`M${dx - 1.6} ${dy - h} L${dx + w + 1.6} ${dy - h} L${dx + w - 1} ${dy - h - 3.4} L${dx + 1} ${dy - h - 3.4} Z`, C.roofT) + R(dx + 2, dy - h + 3, w - 4, 2.6, C.win) + R(dx + w * 0.4, dy - 3.6, 2.4, 3.6, C.wood2);
    });
    let st = ''; for (let i = 0; i < 9; i++) st += rp(13.2 + (i % 2) * 0.2, -i * 2.4 - 2.4, 4.4, 2.4);
    s += P(st, C.stone) + P(Array.from({ length: 9 }, (_, i) => rp(13.2, -i * 2.4 - 2.4, 4.4, 0.5)).join(''), C.stone3);
    const ls = [[3, -11], [8, -11], [21, -11], [26, -11], [4, -21], [10, -21], [22, -20.6], [27, -20.6], [12, -29.4], [17, -29.4]];
    let lan = '', hal = ''; ls.forEach(([lx, ly]) => { lan += E(lx, ly, 1.5, 1.9, C.lantern) + R(lx - 1, ly - 2.1, 2, 0.5, C.gold); hal += glow(lx, ly, 3.2); });
    return at(x, b, s + Q('M1 -12.4 Q5.5 -10.6 10 -12.4 M19 -12.4 Q23.5 -10.6 28 -12.4 M2 -22.4 Q7 -20.6 12 -22.4', C.wood2, 0.3) + G(hal, '', 'p-tw') + lan);
  }
  function temple(x, b) { // 燕尾脊的臺灣廟宇
    let s = R(-15, -2.4, 30, 2.4, C.stone) + R(-12, -12, 24, 9.6, C.cream);
    s += R(-11, -12, 1.6, 9.6, C.red) + R(-4.2, -12, 1.6, 9.6, C.red) + R(2.6, -12, 1.6, 9.6, C.red) + R(9.4, -12, 1.6, 9.6, C.red);
    s += R(-2.4, -9.2, 4.8, 6.8, C.red2) + R(-0.2, -9.2, 0.4, 6.8, C.gold) + O(-7, -8, 1.6, C.teal2) + O(7, -8, 1.6, C.teal2);
    s += P('M-17 -11.4 L17 -11.4 L13 -15.6 L-13 -15.6 Z', '#C98B6E') + R(-13, -15.6, 26, 0.8, C.gold);
    s += P('M-13.4 -15.4 Q0 -14.2 13.4 -15.4 Q16.4 -16.2 18.6 -20.8 L17.6 -21 Q15.8 -17.8 13.4 -17.4 Q0 -16.4 -13.4 -17.4 Q-15.8 -17.8 -17.6 -21 L-18.6 -20.8 Q-16.4 -16.2 -13.4 -15.4 Z', C.red);
    s += O(0, -18.6, 1.3, C.gold) + O(-6, -17.8, 0.7, C.teal) + O(6, -17.8, 0.7, C.teal) + O(-10, -17.8, 0.6, C.lemon) + O(10, -17.8, 0.6, C.lemon);
    s += glow(-6.6, -11, 3) + glow(6.6, -11, 3) + E(-6.6, -11, 1.3, 1.7, C.lantern) + E(6.6, -11, 1.3, 1.7, C.lantern);
    return at(x, b, s);
  }
  const signpost = (x, b) => at(x, b, R(-0.5, -17, 1, 17, C.wood2) + P('M0.5 -16 L8 -16 L10 -14.6 L8 -13.2 L0.5 -13.2 Z', C.pink) + P('M-0.5 -12 L-8 -12 L-10 -10.6 L-8 -9.2 L-0.5 -9.2 Z', C.mint) + P('M0.5 -8 L7 -8 L9 -6.6 L7 -5.2 L0.5 -5.2 Z', C.lemon));
  const telescope = (x, b) => at(x, b, R(-0.6, -8, 1.2, 8, C.slate2) + R(-2, -1, 4, 1, C.slate2) + G(RR(-3.4, -1.6, 9, 3.2, 1.4, C.slate) + R(4.6, -1.6, 1.4, 3.2, C.blue), 'translate(0 -10) rotate(-14)'));
  function towerBridge(x0, x1, b) { // 倫敦塔橋：兩座哥德式塔樓、上方步道、兩側吊索
    const t1 = x0 + (x1 - x0) * 0.28, t2 = x0 + (x1 - x0) * 0.72, deck = b - 12, top = b - 46;
    const tower = (tx) => R(tx - 5.4, top, 10.8, b - top, C.stone) + R(tx - 5.4, top, 2.6, b - top, C.stone2) + P(`M${N(tx - 6.4)} ${top} L${N(tx)} ${top - 10} L${N(tx + 6.4)} ${top} Z`, C.slate) +
      P(`M${N(tx - 7)} ${top + 1} L${N(tx - 5.4)} ${top - 5} L${N(tx - 3.8)} ${top + 1} Z M${N(tx + 3.8)} ${top + 1} L${N(tx + 5.4)} ${top - 5} L${N(tx + 7)} ${top + 1} Z`, C.slate2) +
      P(rp(tx - 1.6, top + 7, 3.2, 5) + rp(tx - 1.6, top + 18, 3.2, 5), C.win) + R(tx - 5.4, deck + 3, 10.8, b - deck - 3, C.stone2);
    let s = R(t1, top + 5, t2 - t1, 2.6, C.sky) + R(t1, top + 9.4, t2 - t1, 1.6, C.sky);
    s += Q(`M${x0} ${deck - 1} Q${N((x0 + t1) / 2)} ${deck - 3} ${N(t1)} ${top + 7}`, C.sky, 1.4) + Q(`M${x1} ${deck - 1} Q${N((x1 + t2) / 2)} ${deck - 3} ${N(t2)} ${top + 7}`, C.sky, 1.4);
    return s + R(x0, deck, x1 - x0, 3, C.slate) + R(x0, deck + 3, x1 - x0, 1, C.sky) + tower(t1) + tower(t2);
  }
  function townhouses(x, b) { // 英式排屋：彩色立面、白色凸窗、彩色大門、煙囪
    let s = ''; [[0, 7, 19, C.brick], [7, 7, 21, C.cream], [14, 7, 18, C.mint]].forEach(([dx, w, h, col], i) => {
      s += R(dx, -h, w, h, col) + R(dx, -h - 1.2, w, 1.2, C.white) + R(dx + w - 2.4, -h - 4, 1.8, 3, C.brick2) +
        RR(dx + 1, -h + 3, w - 2, 5, 0.6, C.white) + R(dx + 1.8, -h + 4, w - 3.6, 3, C.win) + R(dx + 1.4, -h + 10, w - 2.8, 3, C.white) + R(dx + 2, -h + 10.6, w - 4, 1.8, C.win) + R(dx + 2.2, -4.6, 2.6, 4.6, [C.navy, C.red, C.lemon][i]) + R(dx + 1.6, -5.2, 3.8, 0.6, C.white);
    });
    return at(x, b, s);
  }
  const phoneBox = (x, b) => at(x, b, RR(-2.4, -14, 4.8, 14, 0.8, C.red) + P('M-2.6 -14 Q0 -16 2.6 -14 Z', C.red2) + R(-2.6, -12.8, 5.2, 1, C.red2) + P(rp(-1.6, -11, 1.4, 1.6) + rp(0.2, -11, 1.4, 1.6) + rp(-1.6, -9, 1.4, 1.6) + rp(0.2, -9, 1.4, 1.6) + rp(-1.6, -7, 1.4, 1.6) + rp(0.2, -7, 1.4, 1.6), C.win));
  function cafe(x, b) { // 巴黎咖啡館：條紋遮陽篷、露天座位、街燈
    let s = R(0, -24, 24, 24, C.cream) + P('M-0.6 -24 L24.6 -24 L22.6 -29 L1.4 -29 Z', C.slate) + R(17, -32, 2, 3, C.brick) + P(rp(2.4, -21.6, 2, 3.4) + rp(7.4, -21.6, 2, 3.4) + rp(12.4, -21.6, 2, 3.4) + rp(17.4, -21.6, 2, 3.4), C.win) + R(0, -17, 24, 0.7, C.slate2);
    s += R(1.4, -9.6, 21, 9.6, C.wood2) + R(2.6, -8.6, 8, 7.4, C.win) + R(13.4, -8.6, 7.6, 7.4, C.win);
    let aw = ''; for (let i = 0; i < 8; i++) aw += P(`M${-1 + i * 3.25} -13.6 L${2.25 + i * 3.25} -13.6 L${2.25 + i * 3.25} -10.6 Q${0.6 + i * 3.25} -9.4 ${-1 + i * 3.25} -10.6 Z`, i % 2 ? C.cream : C.red);
    s += aw;
    const table = (tx) => R(tx - 2.4, 4.6, 4.8, 0.8, C.white) + R(tx - 0.3, 5.4, 0.6, 3.6, C.dark) + R(tx - 1.4, 8.6, 2.8, 0.4, C.dark);
    s += table(5) + table(17);
    s += K.person(1.6, 9, C.lav, { s: 0.6 }) + K.person(8.6, 9, C.peach, { s: 0.6, hairC: C.wood }) + K.person(20.6, 9, C.teal2, { s: 0.6 });
    s += P('M-2 -3 Q5 -9 12 -3 Z', C.pink) + R(4.7, -3, 0.6, 7.6, C.dark) + P('M12 -3 Q18 -9 24 -3 Z', C.mint) + R(17.7, -3, 0.6, 7.6, C.dark);
    return at(x, b - 9, s);
  }
  const parisLamp = (x, b) => at(x, b, R(-0.6, -20, 1.2, 20, C.slate2) + R(-2, -1, 4, 1, C.slate2) + P('M-2.4 -20 L2.4 -20 L1.6 -24 L-1.6 -24 Z', C.slate2) + G(glow(0, -22, 4.6) + R(-1.4, -23.4, 2.8, 2.8, C.win), '', 'p-flick'));
  function stoneBridge(x0, x1, top, b) { // 塞納河上的石拱橋（拱洞透出河水和遊船）
    const n = 2, span = (x1 - x0 - 3 * (n + 1)) / n;
    let d = `M${x0} ${top} h${x1 - x0} v${b - top} h${x0 - x1} z`;
    for (let i = 0; i < n; i++) { const ax = x0 + 3 + i * (span + 3); d += ` M${N(ax)} ${b} V${N(top + 9)} A${N(span / 2)} ${N(span / 2 * 0.8)} 0 0 1 ${N(ax + span)} ${N(top + 9)} V${b} Z`; }
    return P(d, C.stone, ' fill-rule="evenodd"') + R(x0 - 1, top - 1.4, x1 - x0 + 2, 1.6, C.stone2) + P(Array.from({ length: n + 1 }, (_, i) => rp(x0 + i * (span + 3), top + 6, 3, b - top - 6)).join(''), C.stone2);
  }
  function halfTimber(x, b, w, h, col, roof = C.red2) { // 羅騰堡的彩色半木構房屋
    let s = R(0, -h, w, h, col) + P(`M-1.4 ${-h} L${w / 2} ${N(-h - w * 0.8)} L${w + 1.4} ${-h} Z`, roof);
    const t = `M0 ${N(-h * 0.5)}h${w}M0 ${N(-h + 0.6)}h${w}M${N(w * 0.33)} ${-h}v${h}M${N(w * 0.66)} ${-h}v${h}M0 ${-h}L${N(w * 0.33)} ${N(-h * 0.5)}M${w} ${-h}L${N(w * 0.66)} ${N(-h * 0.5)}`;
    s += `<path d="${t}" fill="none" style="stroke:${C.wood};stroke-width:.8"/>` + P(rp(w * 0.08, -h * 0.42, w * 0.18, h * 0.2) + rp(w * 0.74, -h * 0.42, w * 0.18, h * 0.2) + rp(w * 0.41, -h * 0.9, w * 0.18, h * 0.18), C.win);
    return at(x, b, s);
  }
  function ploenlein(x, b) { // 羅騰堡「普雷恩萊」：岔路口的黃色木屋、後方的鐘塔與城門塔
    let s = R(-12, -42, 8, 42, C.stone) + R(-12, -42, 2.4, 42, C.stone2) + P('M-13 -42 L-8 -52 L-3 -42 Z', C.red2) + P(rp(-9.4, -36, 2, 3) + rp(-9.4, -26, 2, 3), C.win) + R(-8.3, -56, 0.6, 4, C.dark);
    s += R(7, -28, 8, 28, C.stone) + R(13, -28, 2, 28, C.stone2) + P('M6 -28 L11 -36 L16 -28 Z', C.red2) + RR(9, -8, 4, 8, 2, C.wood2);
    s += P('M-5 0 L-1 -6 L1 -6 L5 0 Z', C.walk);
    s += halfTimber(-5, 0, 10, 22, C.lemon, C.red2);
    return at(x, b, s);
  }
  function canalHouses(x, b) { // 荷蘭運河屋：細長、階梯山牆、白色窗格、吊貨橫樑
    let s = '';
    [[0, 7.4, 22, C.brick], [7.6, 7.4, 26, C.teal2], [15.2, 7.4, 20, C.cream], [22.8, 7.4, 24, C.brick2]].forEach(([dx, w, h, col], i) => {
      const g = i % 2 ? `M${dx} ${-h} L${dx} ${-h - 1.6} L${dx + 1.4} ${-h - 1.6} L${dx + 1.4} ${-h - 3.4} L${dx + 2.6} ${-h - 3.4} L${dx + 2.6} ${-h - 5.4} L${N(dx + w - 2.6)} ${-h - 5.4} L${N(dx + w - 2.6)} ${-h - 3.4} L${N(dx + w - 1.4)} ${-h - 3.4} L${N(dx + w - 1.4)} ${-h - 1.6} L${N(dx + w)} ${-h - 1.6} L${N(dx + w)} ${-h} Z`
        : `M${dx} ${-h} Q${N(dx + 1.4)} ${-h - 1} ${N(dx + 1.6)} ${-h - 3} Q${N(dx + w / 2)} ${-h - 7.4} ${N(dx + w - 1.6)} ${-h - 3} Q${N(dx + w - 1.4)} ${-h - 1} ${N(dx + w)} ${-h} Z`;
      let win = ''; for (let y = -h + 2; y < -5; y += 4.6) win += rp(dx + 1.2, y, 2, 2.8) + rp(dx + 4.2, y, 2, 2.8);
      s += R(dx, -h, w, h, col) + P(g, col) + P(win, C.white) + P(rp(dx + 1.6, -h + 2.6, 1.2, 1.4) + rp(dx + 4.6, -h + 7.2, 1.2, 1.4), C.win) + R(dx + 2.6, -4.6, 2.4, 4.6, C.navy) + R(dx + w / 2 - 0.3, -h - 4, 0.6, 1.6, C.dark);
    });
    return at(x, b, s);
  }
  function windmill(x, b) { // 荷蘭風車：扇葉會轉
    let s = P('M-6.4 0 L-4.4 -23 L4.4 -23 L6.4 0 Z', '#ABBBB1') + P('M0 0 L6.4 0 L4.4 -23 L0 -23 Z', '#96A89E') + R(-8, -10.4, 16, 1.4, C.wood2) + L(-7.6, -9, -7.6, -6, C.wood2, 0.5) + L(7.6, -9, 7.6, -6, C.wood2, 0.5);
    s += RR(-1.6, -5, 3.2, 5, 1.2, C.wood2) + R(-1, -17, 2, 2.6, C.win) + P('M-5.4 -23 Q0 -31 5.4 -23 Z', '#8C7B74');
    const blade = P('M1 2.4 L4.8 2.4 L4.8 21 L1 21 Z', C.cream) + `<path d="M1 6.4h3.8M1 10.6h3.8M1 14.8h3.8M1 19h3.8M2.9 2.4v18.6" fill="none" style="stroke:${C.wood};stroke-width:.35"/>` + R(-0.5, 0, 1, 22, C.wood2);
    let sails = ''; for (let a = 0; a < 360; a += 90) sails += G(blade, `rotate(${a})`);
    s += G(G(sails + O(0, 0, 1.8, C.wood2), '', 'p-mill'), 'translate(0 -26)');
    return at(x, b, s);
  }
  function tulips(x0, x1, y0, seed) { // 一排排的鬱金香花田
    const cols = [C.pink, C.red, C.lemon, C.lav, C.white, C.peach]; const r = rng(seed);
    let s = '', y = y0, k = 0;
    for (let h = 1.2; y < H + 2; h += 0.6, k++) { s += R(x0, y, x1 - x0, h, cols[k % cols.length], ' opacity=".85"') + R(x0, y + h, x1 - x0, h * 0.9, k % 2 ? C.hill2 : C.hill3); y += h * 1.9; }
    let dots = ''; for (let x = x0 + 1; x < x1; x += 2.2 + r() * 1.6) dots += rp(x, y0 - 2.4 - r(), 1.4, 1.8);
    return s + P(dots, C.red) + R(x0, y0 - 0.6, x1 - x0, 0.6, C.hill3);
  }

  // ================= 各層 =================
  function farLayer() {
    const w = W + PAN * 0.15 + M;
    return hillPath([[-M, 128], [60, 118], [150, 124], [240, 116], [330, 122], [w, 118]], H, C.far3) + fuji(64, 130) + matterhorn(420, 128) +
      hillPath([[-M, 134], [80, 128], [180, 132], [280, 127], [380, 132], [w, 128]], H, C.far) + R(-M, 136, w + M, H - 136, C.far);
  }
  function midLayer() {
    const w = W + PAN * 0.4 + M; let s = '';
    s += hillPath([[-M, 142], [40, 138], [90, 140], [130, 136], [180, 140], [230, 138], [270, 142], [312, 128], [340, 116], [366, 128], [400, 136], [440, 134], [w, 136]], H, C.hill);
    // 日本：五重塔、東京鐵塔
    s += pagoda(20, 142, 1) + tokyoTower(52, 142, 1.1) + tree(34, 142, 0.9, C.hill3, -1) + tree(72, 142, 0.8, C.hill2, -3);
    // 臺灣：臺北 101、日月潭
    s += sunMoonLake() + taipei101(98, 141, 0.86);
    // 英國：西敏宮與大笨鐘
    s += westminster(198, 140) + bigBen(201, 140, 0.84);
    // 法國：艾菲爾鐵塔與巴黎老房子
    s += parisHouse(254, 143, 18, 15, C.cream) + parisHouse(296, 143, 20, 14, '#EFE3CF') + eiffel(285, 145, 1.04);
    // 德國：山丘上的新天鵝堡
    s += neuschwanstein(340, 118) + tree(318, 128, 0.9, C.hill4, -2) + tree(326, 124, 1, C.hill3, -4) + tree(362, 126, 0.9, C.hill4, -1) + tree(354, 120, 0.8, C.hill3);
    // 瑞士：綠色山坡、木屋、碧綠湖泊、纜車
    s += P(`M404 ${H} L404 138 Q426 132 440 116 Q452 102 ${w} 92 L${w} ${H} Z`, C.hill2) + P('M430 126 Q446 112 458 100 L462 104 Q450 116 436 128 Z', C.meadow, ' opacity=".7"');
    s += E(404, 138.6, 18, 3, C.turq) + E(406, 138.2, 12, 1.3, C.turq2, ' opacity=".8"') + chalet(380, 136) + pine(392, 136, 0.8, C.pine2) + pine(424, 132, 0.9, C.pine2);
    s += L(418, 130, 470, 90, C.dark, 0.4) + R(414, 128, 7, 6, C.stone) + P('M413 128 L417.5 125 L422 128 Z', C.red2) + R(466, 86, 7, 6, C.stone) + P('M465 86 L469.5 83 L474 86 Z', C.red2);
    s += move(424, 125.4, L(0, -1, 0, 1.6, C.dark, 0.4) + RR(-2.6, 1.6, 5.2, 4.4, 1, C.red) + R(-1.8, 2.4, 3.6, 1.6, C.win), 'p-cab2', '--dx:38px;--dy:-29.2px');
    return s;
  }
  function railLayer() { // 串起各國的蜿蜒鐵道
    const w = W + PAN * 0.7 + M; let s = '';
    s += hillPath([[-M, 156], [60, 152], [130, 156], [200, 154], [262, 158], [320, 154], [352, 160], [360, 176], [440, 176], [450, 158], [w, 156]], H, C.hill2);
    // 鐵軌
    const track = 'M-18 141 L92 141 Q108 141 118 152.6 L188 152.6 Q204 152.6 212 155 L304 155 Q326 155 338 150.4 L452 150.4 L520 150.4';
    s += Q(track, C.wood2, 1.2) + Q(track, C.cream, 0.4, ' transform="translate(0 1)"');
    // 新幹線高架橋
    let piers = ''; for (let x = -12; x < 96; x += 16) piers += rp(x, 143, 2.6, 14);
    s += R(-M, 141.2, 110 + M, 2.2, C.stone) + P(piers, C.stone2);
    s += move(18, 141, G(shinkansen(), 'scale(.55)'), 'p-sail', '--sx:34px;animation-duration:15s');
    // 阿里山森林小火車
    let pf = ''; [118, 126, 186, 194].forEach((x, i) => { pf += pine(x, 154, 0.9 + (i % 2) * 0.2, i % 2 ? C.pine : C.pine2); });
    s += pf + move(150, 152.6, alishan(), 'p-sail', '--sx:20px;animation-duration:18s');
    s += pine(134, 156, 0.8, C.pine2) + pine(178, 157, 0.9, C.pine);
    // 歐洲蒸汽火車
    s += move(256, 155, steamTrain(), 'p-sail', '--sx:30px;animation-duration:22s;animation-delay:-6s');
    // 冰河列車與石造拱橋
    let arch = `M346 150.4 h104 v28 h-104 z`;
    for (let x = 350; x < 448; x += 12) arch += ` M${x} 179 V160 A4 5 0 0 1 ${x + 8} 160 V179 Z`;
    s += P(arch, C.stone, ' fill-rule="evenodd"') + R(345, 150, 106, 1.6, C.stone2) + P(Array.from({ length: 9 }, (_, i) => rp(346 + i * 12, 155, 4, 0.6)).join(''), C.stone2);
    s += move(444, 150.4, glacierExpress(), 'p-sail', '--sx:-46px;animation-duration:24s;animation-delay:-4s');
    return s;
  }
  function nearLayer() {
    const w = W + PAN + M; let s = '';
    // 海與泰晤士河
    s += R(124, 175, 128, H - 175, C.sea) + R(124, 175, 128, 1.6, C.sea3);
    s += G(Q('M132 186 q2 -1.4 4 0 q2 1.4 4 0 M150 196 q2 -1.4 4 0 q2 1.4 4 0 M206 192 q2 -1.4 4 0 q2 1.4 4 0 M226 183 q2 -1.4 4 0 q2 1.4 4 0 M186 199 q2 -1.4 4 0 q2 1.4 4 0', '#FFFFFF', 0.6), '', 'p-shim');
    s += move(196, 181, G(sail(), 'scale(.34)'), 'p-sail', '--sx:-14px;animation-duration:20s');
    s += move(140, 188.6, G(cruise(), 'scale(.82)'), 'p-sail', '--sx:16px;animation-duration:28s');
    s += move(166, 199, G(sail(), 'scale(.56)'), 'p-sail', '--sx:24px;animation-duration:17s;animation-delay:-5s');
    s += towerBridge(204, 246, 190) + move(206, 178, G(bus(), 'scale(.8)'), 'p-sail', '--sx:22px;animation-duration:11s');
    // 地面
    s += hillPath([[-M, 182], [40, 178], [90, 176], [124, 179], [130, 184]], H, C.meadow) + hillPath([[244, 184], [280, 181], [330, 182], [380, 178], [420, 181], [w, 181]], H, C.meadow);
    s += R(124, 179, 26, 2, C.wood) + P(rp(127, 181, 1.2, 8) + rp(146, 181, 1.2, 8), C.wood2); // 碼頭
    // 日本：櫻花、鳥居、和服旅人、飄落的花瓣
    s += sakura(20, 183, 1.3, 1) + torii(42, 182, 1.05) + K.person(56, 184, C.pink, { kimono: true, obi: C.gold, s: 0.85 }) + sakura(70, 180, 1.1, 2);
    s += petals([[24, 170, 0, 9], [36, 176, -2, 8], [14, 186, -4, 10], [62, 174, -1, 9], [74, 182, -5, 8], [48, 188, -3, 11], [30, 192, -6, 9], [82, 172, -7, 10], [56, 168, -8, 12]]);
    // 臺灣：九份老街、燕尾廟宇、背包客
    s += jiufen(72, 180) + temple(116, 181) + G(at(96, 186, RR(-4.8, -11.6, 2.8, 6, 0.8, C.wood), 0.85) + K.person(96, 186, C.teal2, { s: 0.85 }), '', 'p-walk', '--wx:-8px;animation-duration:10s');
    // 碼頭上的指標和望遠鏡
    s += telescope(139, 179) + signpost(149, 179);
    // 英國：排屋、紅色電話亭、黑色計程車
    s += townhouses(246, 185) + phoneBox(270, 185) + move(250, 191, G(cab(), 'scale(.8)'), 'p-sail', '--sx:10px;animation-duration:9s');
    // 法國：咖啡館露天座位、街燈、提行李的旅人、塞納河上的石拱橋和遊船
    s += cafe(274, 191) + parisLamp(299, 191) + K.person(294, 191, C.navy, { case: C.lemon, s: 0.8 });
    s += R(302, 184, 24, H - 184, C.sea) + move(296, 198, riverBoat(), 'p-sail', '--sx:24px;animation-duration:14s') + stoneBridge(302, 326, 182, H + 2);
    // 德國：羅騰堡木屋與普雷恩萊
    s += halfTimber(328, 186, 9, 15, C.peach) + ploenlein(349, 186) + halfTimber(366, 186, 9, 14, C.mint, C.slate);
    // 瑞士：露營車、攝影師
    s += R(372, 190, 60, 2.4, C.walk) + move(372, 190.6, G(camper(), 'scale(.8)'), 'p-sail', '--sx:24px;animation-duration:16s') + K.person(384, 184, C.navy, { tripod: true, s: 0.8 });
    // 荷蘭：鬱金香花田、風車、運河屋、腳踏車
    s += tulips(392, 432, 182, 4) + windmill(436, 180) + R(418, 192, w - 418, H - 192, C.sea) + G(Q('M424 196 q2 -1.2 4 0 q2 1.2 4 0 M446 198 q2 -1.2 4 0 q2 1.2 4 0', '#FFFFFF', 0.5), '', 'p-shim');
    s += tree(478, 192, 1.1, C.hill3, -2) + tree(490, 191, 0.9, C.hill4, -4) + canalHouses(444, 192) + move(424, 199, G(riverBoat(), 'scale(.6)'), 'p-sail', '--sx:18px;animation-duration:12s') + move(420, 190, G(cyclist(C.peach), 'scale(.8)'), 'p-walk', '--wx:-30px;animation-duration:13s');
    return s;
  }
  function draw(id) {
    return sky(id) + layer(0.15, farLayer(), false) + layer(0.4, midLayer()) + layer(0.7, railLayer()) + layer(1, nearLayer());
  }
  Illust.register('world', '環遊世界', [], draw, { vb: `0 0 ${W} ${H}`, cls: 'paper', hidden: true });
  // 設定頁用的方形插畫（也是主畫面圖示）；分享檔不在同一個網址，用 TABI_ASSET_BASE 指回 App 的位置
  const photo = () => `<rect class="n" width="1140" height="1024" fill="#FEFEFE"/><image href="${window.TABI_ASSET_BASE || ''}img/world.webp?v=1" width="1140" height="1024"/>`;
  Illust.register('worldimg', '環遊世界插畫', [], photo, { vb: '0 40 1140 970', cls: 'photo', hidden: true });
})();
