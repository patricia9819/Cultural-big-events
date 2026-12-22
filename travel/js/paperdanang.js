/* 旅帖 TABI NOTE ── 越南中部・峴港與會安 紙雕全景
   左：會安古城（秋盆河、日本來遠橋、燈籠船與水燈）、清河陶藝村、迦南島竹桶船，後方是美山聖地
   → 中：雲霧裡的巴拿山法國城、佛手金橋與纜車，稻田村落、粉紅大教堂與街上的機車
   → 右：五行山、美溪沙灘與碧藍海岸。
   共用 papercity.js 的紙雕工具（PaperKit）；燈籠輕晃、竹桶船打轉、陶輪轉動，傍晚燈籠一盞盞亮起。 */
(function () {
  if (!window.Illust || !window.PaperKit) return;
  const K = window.PaperKit;
  const { N, rng, R, RR, P, O, E, L, Q, G, at, rp, lit, edge, cloudBlob } = K;
  const W = 480, H = 300, PAN = 1100;
  const C = Object.assign({}, K.C, {
    skyT: '#A3BFD3', skyM: '#D5E0DD', skyL: '#F2E2C6', glow: '#F6E6CC',
    far: '#B9CAD5', far2: '#A9BDCB', far3: '#CAD6DD', dist: '#9DB7AE', dist2: '#8DAAA1', mist: '#EEF2EF',
    mustard: '#E2BE6E', mustard2: '#D6AE5C', mustard3: '#EACB86', wood: '#7E5D4B', wood2: '#69503F', woodL: '#A47E64',
    tile: '#8F8075', tile2: '#7B6D63', brick: '#B5705A', brick2: '#9E5E4B', brick3: '#C78670', clay: '#C98A68', clay2: '#B37555',
    sage: '#A9BBA0', sage2: '#91A78F', jungle: '#7E9886', jungle2: '#6E8A78', palm: '#8DAE88', palm2: '#76987A', nipa: '#9CB88A', trunk: '#A08872',
    castle: '#E7DFD3', castle2: '#D2C8BB', spire: '#8D9BB0', spire2: '#7A889E', gold: '#E2BD6E', gold2: '#C9A253',
    hand: '#B9B3A7', hand2: '#A39C90', moss: '#98AD87', karst: '#BCC0B4', karst2: '#A5AB9E', karst3: '#CCCFC4',
    pinkC: '#E9B6BA', pinkC2: '#D99FA6', bougain: '#E39BB2', bougain2: '#D2849E',
    river: '#A9CAC4', river2: '#87AFAE', sea: '#A8D2DC', sea2: '#7EAFC2', sea3: '#93C3D2',
    stone: '#D2CDC4', stone2: '#B9B3AA', glass: '#9DBBD3',
    sand: '#F1E3C7', sand2: '#E5D2AE', ground: '#E6D9C2', ground2: '#D9C9AE', street: '#CFC2B0', paddy: '#B8CB98', paddy2: '#A6BD86',
    straw: '#E3CD95', straw2: '#CDB57C', weave: '#B89A6C', weave2: '#9F8259', boat: '#5E7F98', boatR: '#C9705E',
    lp: '#EFA3AE', lo: '#F0B26C', ll: '#C4B2DE', lt: '#8DCABD', lr: '#D86E5E', ly: '#F2D27E',
  });
  const LANT = [C.lp, C.lo, C.ll, C.lt, C.lr, C.ly];
  const lc = (n) => LANT[(((n | 0) % 6) + 6) % 6];
  const X = (u, f) => 240 + u * PAN * f;
  function layer(f, inner, shadow = true) {
    const d = N(-PAN * f);
    return `<g class="p-mx" style="--k:${f}"><g class="p-pan" style="--d:${d}px">${shadow ? `<g class="p-sh" transform="translate(1.4 2)">${inner}</g>` : ''}${inner}</g></g>`;
  }
  const run = (x, y, inner, dx, dur, delay) => G(at(x, y, inner), '', 'p-runf', `--rx:${N(dx)}px;animation-duration:${dur}s;animation-delay:${delay}s`);
  const flip = (inner) => G(inner, 'scale(-1 1)');

  // ---------- 植物 ----------
  // 一片羽狀葉：從原點往 a 方向長 l，尾端往下垂
  function frond(a, l, col, droop = 0, wf = 0.18) {
    const ca = Math.cos(a), sa = Math.sin(a), tx = ca * l, ty = sa * l + droop, nx = -sa, ny = ca, mx = tx / 2, my = ty / 2 - droop * 0.3;
    return P(`M0 0Q${N(mx + nx * l * wf)} ${N(my + ny * l * wf)} ${N(tx)} ${N(ty)}Q${N(mx - nx * l * wf * 0.6)} ${N(my - ny * l * wf * 0.6)} 0 0Z`, col);
  }
  // 椰子樹：彎彎的樹幹、一圈垂下的葉子和椰子
  function palm(x, b, s = 1, lean = 1, seed = 1) {
    const h = 46, tx = 9 * lean, cx = tx * 0.15;
    let t = P(`M-2.2 0Q${N(cx - 2)} ${-h * 0.5} ${N(tx - 1.2)} ${-h}L${N(tx + 1.2)} ${-h}Q${N(cx + 2)} ${-h * 0.5} 2.2 0Z`, C.trunk);
    let rings = ''; for (let i = 1; i < 9; i++) { const k = i / 9, xx = 2 * (1 - k) * k * cx + k * k * tx, yy = -h * k; rings += rp(xx - 1.8 + k * 0.6, yy, 3.6 - k * 1.2, 0.5); }
    t += P(rings, C.wood2, ' opacity=".35"');
    const r = rng(seed); let crown = '';
    const angs = [-172, -146, -118, -92, -64, -36, -8, 160, 20];
    angs.forEach((d, i) => { crown += frond(d * Math.PI / 180, 17 + r() * 6, i % 2 ? C.palm : C.palm2, 4 + r() * 5); });
    crown += O(-1.4, 1.6, 1.8, C.wood) + O(1.6, 1.8, 1.8, C.woodL) + O(0, 3, 1.7, C.wood);
    return at(x, b, t + at(tx, -h, G(crown, '', 'p-tsway', `animation-delay:${-(seed % 5)}s`)), s);
  }
  // 水椰子：沒有樹幹，一叢長羽葉從水邊冒出來
  function nipa(x, b, s = 1, seed = 1) {
    const r = rng(seed); let g = '';
    for (let i = 0; i < 7; i++) g += frond((-150 + i * 20 + r() * 10) * Math.PI / 180, 20 + r() * 10, i % 2 ? C.nipa : C.palm2, 2 + r() * 4);
    return G(at(x, b, g, s), '', 'p-tsway', `animation-delay:${-(seed % 4)}s`);
  }
  const bush = (x, b, s = 1, col = C.jungle) => at(x, b, O(-5, -4, 5, col) + O(4, -5, 6, col) + O(0, -9, 5, col), s);
  const banana = (x, b, s = 1, seed = 1) => at(x, b, R(-1.2, -14, 2.4, 14, C.palm2) + G(frond(-2.5, 14, C.nipa, 4, 0.34) + frond(-0.6, 14, C.palm, 4, 0.34) + frond(-1.75, 13, C.palm2, 0, 0.3) + frond(-1.1, 12, C.nipa, 1, 0.3) + frond(-2.9, 11, C.palm, 5, 0.3), 'translate(0 -14)', 'p-tsway', `animation-delay:${-seed}s`), s);
  // 九重葛：一團團霧粉色的小花
  function bougain(x, y, w, h, seed = 1) {
    const r = rng(seed); let g = '', f1 = '', f2 = '';
    for (let i = 0; i < w * h / 14; i++) { const xx = x + r() * w, yy = y + r() * h; if (r() < 0.3) g += rp(xx, yy, 1.6, 1.4); else if (r() < 0.6) f1 += rp(xx, yy, 2, 1.8); else f2 += rp(xx, yy, 1.8, 1.8); }
    return P(g, C.sage2) + P(f1, C.bougain) + P(f2, C.bougain2);
  }
  const lotus = (x, y) => at(x, y, E(0, 0, 4, 1.2, C.palm) + P('M-2 -0.4 Q0 -4 2 -0.4 Z', C.pinkC) + P('M-3 0 Q-2.4 -2.6 -0.6 -0.6 Z M3 0 Q2.4 -2.6 0.6 -0.6 Z', C.pinkC2));

  // ---------- 人 ----------
  const person = (x, b, coat, opt = {}) => K.person(x, b, coat, opt);
  const hatPath = 'M-4.2 -14.6 L0 -18.6 L4.2 -14.6 Q0 -13.6 -4.2 -14.6 Z';
  const nonla = (x, b, s = 1) => at(x, b, P(hatPath, C.straw) + L(-3, -14.6, 3, -14.6, C.straw2, 0.4), s); // 越南斗笠（疊在 person 上面）
  // 穿奧黛的女子：長版上衣在腰下開衩、白色長褲
  function aodai(x, b, col, opt = {}) {
    let p = R(-1.6, -6, 1.3, 6, C.white) + R(0.3, -6, 1.3, 6, '#EFE9E0') + P('M-2.4 -12 L2.4 -12 L2.8 -7 L4.2 -1.6 L1 -1.6 L0 -6 L-1 -1.6 L-4.2 -1.6 L-2.8 -7 Z', col);
    p += O(0, -14, 2.2, C.skin) + P('M-2.3 -14.4 Q0 -17.2 2.3 -14.4 L2.3 -11 Q1 -12 0 -12.6 Z', C.hair);
    if (opt.hat) p += P(hatPath, C.straw);
    if (opt.lantern) p += L(2.4, -10, 5, -12, C.skin, 0.8) + at(5.4, -11, E(0, 2, 2, 2.4, opt.lantern) + lit(O(0, 2, 4, C.light, ' opacity=".25"'), -1));
    if (opt.fan) p += P('M2 -10 L6.6 -14 Q7.6 -11 6.6 -8.6 Z', opt.fan);
    if (opt.cam) p += R(2.2, -11, 3.2, 2.4, C.dark);
    let g = at(x, b, p, opt.s || 1);
    if (opt.walk) g = G(g, '', 'p-walk', `--wx:${opt.walk}px;animation-duration:${opt.dur || 9}s;animation-delay:${opt.delay || 0}s`);
    return g;
  }
  // 挑扁擔賣水果的小販
  function vendor(x, b, s = 1, walk = 0) {
    let p = person(0, 0, C.sage2, {}) + P(hatPath, C.straw) + L(-10, -10.6, 10, -10.6, C.woodL, 0.8);
    const basket = (bx, fr) => L(bx, -10.6, bx - 2.4, -4, C.dark, 0.3) + L(bx, -10.6, bx + 2.4, -4, C.dark, 0.3) + P(`M${bx - 3} -4 L${bx + 3} -4 L${bx + 2.2} 0 L${bx - 2.2} 0 Z`, C.weave) + O(bx - 1.2, -4.6, 1.2, fr) + O(bx + 1, -4.8, 1.2, fr) + O(bx, -5.6, 1.1, C.ly);
    p += basket(-9, C.lr) + basket(9, C.palm);
    let g = at(x, b, p, s);
    if (walk) g = G(g, '', 'p-walk', `--wx:${walk}px;animation-duration:14s`);
    return g;
  }

  // ---------- 燈籠 ----------
  function lantern(x, y, col, s = 1, d = 0) {
    const g = P('M0 -3.6V-2.4M-1.1 -2.5h2.2v.7h-2.2zM-1.1 2.8h2.2v.7h-2.2z', C.gold2, ` style="stroke:${C.dark};stroke-width:.3"`) + E(0, 0.4, 2.1, 2.6, col) + lit(O(0, 0.4, 4.6, C.light, ' opacity=".28"'), -d);
    return G(at(x, y, g, s), '', 'p-sway2', `animation-delay:${-d * 0.7}s`);
  }
  // 兩點之間拉一串燈籠（線會稍微垂下）
  function lanternString(x0, y0, x1, y1, n, seed = 1, s = 0.8) {
    const r = rng(seed), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 5; let g = Q(`M${N(x0)} ${N(y0)}Q${N(mx)} ${N(my + 4)} ${N(x1)} ${N(y1)}`, C.dark, 0.3);
    for (let i = 1; i <= n; i++) { const t = i / (n + 1), xx = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, yy = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (my + 4) + t * t * y1; g += lantern(xx, yy + 3.4 * s, LANT[(r() * LANT.length) | 0], s, (i + seed) % 5); }
    return g;
  }
  // 漂在河上的水燈
  const waterLamp = (x, y, col, d = 0) => G(G(at(x, y, P('M-2.4 0 L2.4 0 L1.8 1 L-1.8 1 Z', C.cream) + R(-1.6, -2.4, 3.2, 2.4, col) + lit(O(0, -1.4, 3.4, C.light, ' opacity=".35"') + E(0, 2.6, 2.6, 0.6, C.light, ' opacity=".5"'), -d)), '', 'p-bob', `animation-delay:${-d}s`), '', 'p-sail', `--sx:${18 + d * 4}px;animation-duration:${22 + d * 3}s;animation-delay:${-d * 5}s`);

  // ---------- 建築 ----------
  // 會安古厝：芥末黃牆、深棕木窗、灰褐瓦片屋頂、騎樓下掛燈籠
  function hoiHouse(x, b, w, h, opt = {}) {
    const wall = opt.col || C.mustard; let s = R(0, -h, w, h, wall);
    const g = h * 0.44; // 一樓高度
    s += R(1.6, -g, w - 3.2, g, C.wood2);
    let sl = ''; for (let xx = 3; xx < w - 3; xx += 3.4) sl += rp(xx, -g + 1.4, 1.6, g - 1.4); s += P(sl, C.wood);
    s += lit(R(w * 0.3, -g + 2, w * 0.4, g - 2, C.light, ' opacity=".55"'), -((x | 0) % 4));
    // 二樓木窗
    let win = ''; const nw = Math.max(1, Math.round((w - 6) / 9)); for (let i = 0; i < nw; i++) { const wx = 3 + i * ((w - 6) / nw) + 1; win += rp(wx, -h + 4, (w - 6) / nw - 2.4, h - g - 9); }
    s += P(win, C.wood) + lit(P(win, C.light, ' opacity=".35"'), -2);
    // 二樓陽台欄杆
    s += R(1, -g - 4.6, w - 2, 0.8, C.wood2) + P(Array.from({ length: Math.floor(w / 3) }, (_, i) => rp(1.6 + i * 3, -g - 4, 0.6, 3.4)).join(''), C.wood2);
    // 騎樓的小雨遮
    s += P(`M-2 ${N(-g)} L${w + 2} ${N(-g)} L${w} ${N(-g - 3.4)} L0 ${N(-g - 3.4)} Z`, C.tile2);
    // 屋頂
    const rh = opt.rh || 9;
    s += P(`M-3.4 ${-h} L${w + 3.4} ${-h} L${w - 2} ${-h - rh} L2 ${-h - rh} Z`, C.tile) + R(1.4, -h - rh - 1.4, w - 2.8, 1.6, C.tile2);
    let ts = ''; for (let xx = 0; xx < w; xx += 2.6) ts += rp(xx, -h - rh + 1, 0.5, rh - 1); s += P(ts, C.tile2, ' opacity=".5"');
    // 燈籠
    const nl = Math.max(2, Math.round(w / 9));
    for (let i = 0; i < nl; i++) s += lantern(2.5 + i * ((w - 5) / (nl - 1)), -g + 3.6, lc((x | 0) + i), 0.75, i);
    if (opt.flower) s += bougain(opt.flower > 0 ? w - 10 : -2, -h - 2, 12, h - g, (x | 0) + 3);
    if (opt.sign) s += R(w / 2 - 6, -g - 10.4, 12, 4.4, C.wood) + R(w / 2 - 4.6, -g - 9.4, 9.2, 2.4, C.gold, ' opacity=".8"');
    return at(x, b, s);
  }
  // 日本來遠橋：石拱橋墩、木造廊橋、中間的小廟
  function japBridge(x, b) {
    let s = P('M-36 0 L-36 -7 Q0 -15 36 -7 L36 0 L27 0 Q0 -8 -27 0 Z', C.stone) + Q('M-36 -7 Q0 -15 36 -7', C.stone2, 0.8);
    s += P('M-31 -8.6 Q0 -16 31 -8.6 L31 -21 L-31 -21 Z', '#9A6B56');
    let w = ''; for (let i = -26; i <= 22; i += 6) w += rp(i, -19, 3.4, 5); s += P(w, C.wood2) + lit(P(w, C.light, ' opacity=".6"'), -1);
    s += P('M-38 -21 Q-33 -22 -31 -26 L31 -26 Q33 -22 38 -21 L33 -19.6 L-33 -19.6 Z', C.tile) + R(-30, -27.4, 60, 1.6, C.tile2);
    s += R(-8, -34, 16, 8, '#9A6B56') + R(-3, -32, 6, 6, C.wood2) + P('M-13 -33 Q-9 -33.6 -8 -37 L8 -37 Q9 -33.6 13 -33 L9 -32 L-9 -32 Z', C.tile) + P('M-6 -37 L0 -41 L6 -37 Z', C.tile2) + O(0, -41.4, 0.9, C.gold);
    s += lantern(-22, -18.4, C.lr, 0.8, 1) + lantern(22, -18.4, C.ly, 0.8, 2) + lantern(-12, -18, C.lp, 0.75, 3) + lantern(12, -18, C.lt, 0.75, 4);
    s += at(-38, 0, R(-2, -5, 4, 5, C.stone2) + E(0, -6.6, 2.2, 1.8, C.stone)) + at(38, 0, R(-2, -5, 4, 5, C.stone2) + E(0, -6.6, 2.2, 1.8, C.stone));
    return at(x, b, s);
  }
  // 美山聖地：深紅褐色占婆磚塔，階梯式塔頂，爬著青苔藤蔓
  function chamTower(x, b, s = 1, seed = 1) {
    let t = R(-12, -4, 24, 4, C.brick2) + R(-9, -30, 18, 26, C.brick) + R(-9, -30, 2.4, 26, C.brick2) + R(6.6, -30, 2.4, 26, C.brick2) + R(-1.2, -30, 2.4, 26, C.brick3, ' opacity=".6"');
    t += P('M-3.4 -4 L-3.4 -15 Q0 -20 3.4 -15 L3.4 -4 Z', C.brick2) + P('M-2 -4 L-2 -13.6 Q0 -17 2 -13.6 L2 -4 Z', C.dark) + R(-10, -31.6, 20, 1.6, C.brick3);
    t += R(-7, -37, 14, 5.4, C.brick2) + R(-5.4, -42, 10.8, 5, C.brick) + R(-3.8, -46, 7.6, 4, C.brick2) + P('M-2.8 -46 L0 -52 L2.8 -46 Z', C.brick) + O(-6, -34, 0.9, C.brick3) + O(6, -34, 0.9, C.brick3);
    const r = rng(seed); let v = ''; for (let i = 0; i < 16; i++) v += rp(-10 + r() * 20, -44 + r() * 40, 1.6, 1.4); t += P(v, C.moss) + Q('M-9 -30 Q-12 -20 -9 -8 M9 -26 Q11 -16 8 -4', C.moss, 0.8);
    return at(x, b, t, s);
  }
  // 粉紅大教堂：細長尖塔、白色窗框、尖拱門、塔頂公雞風向標
  function cathedral(x, b) {
    let s = R(-26, -34, 52, 34, C.pinkC) + P('M-28 -34 L0 -46 L28 -34 Z', C.pinkC2) + R(-26, -35, 52, 1.6, C.white);
    for (const wx of [-20, -12, 12, 20]) s += P(`M${wx - 2.4} -10 L${wx - 2.4} -24 Q${wx} -28.6 ${wx + 2.4} -24 L${wx + 2.4} -10 Z`, C.white) + P(`M${wx - 1.4} -11 L${wx - 1.4} -23.6 Q${wx} -26.6 ${wx + 1.4} -23.6 L${wx + 1.4} -11 Z`, C.glass);
    s += lit(P('M-21.4 -11 h2.8 v-12 h-2.8z M-13.4 -11 h2.8 v-12 h-2.8z M10.6 -11 h2.8 v-12 h-2.8z M18.6 -11 h2.8 v-12 h-2.8z', C.light, ' opacity=".55"'), -1);
    // 中央鐘塔
    s += R(-8, -66, 16, 32, C.pinkC) + R(-8, -66, 1.6, 32, C.white) + R(6.4, -66, 1.6, 32, C.white) + R(-9, -67.4, 18, 1.6, C.white) + R(-9, -50, 18, 1.4, C.white);
    s += P('M-4 0 L-4 -14 Q0 -20 4 -14 L4 0 Z', C.white) + P('M-3 0 L-3 -13.4 Q0 -18 3 -13.4 L3 0 Z', C.wood2) + O(0, -27, 4, C.white) + O(0, -27, 2.8, C.glass) + lit(O(0, -27, 2.8, C.light, ' opacity=".5"'), -2);
    s += P('M-2 -54 L-2 -62 Q0 -65 2 -62 L2 -54 Z', C.dark) + O(0, -44, 2.2, C.white) + R(-0.3, -45.4, 0.6, 1.8, C.dark);
    s += P('M-8 -67 L0 -94 L8 -67 Z', C.pinkC2) + Q('M0 -94 L0 -99', C.dark, 0.5) + P('M-1.6 -99.6 Q0 -102 1.6 -100.4 L1.2 -99 Z', C.dark);
    // 兩側小尖塔
    s += P('M-29 -34 L-26.4 -44 L-23.8 -34 Z', C.pinkC2) + P('M23.8 -34 L26.4 -44 L29 -34 Z', C.pinkC2) + P('M-10 -67 L-8.8 -74 L-7.6 -67 Z M7.6 -67 L8.8 -74 L10 -67 Z', C.pinkC2);
    // 前方的小庭園
    s += R(-34, -1, 68, 1, C.white) + bush(-28, 0, 0.6, C.sage2) + bush(28, 0, 0.6, C.sage2) + P(rp(-34, -3, 0.6, 3) + rp(-24, -3, 0.6, 3) + rp(24, -3, 0.6, 3) + rp(33.4, -3, 0.6, 3), C.white) + O(-21, -1.6, 1.4, C.bougain) + O(21, -1.6, 1.4, C.ly);
    return at(x, b, s);
  }
  // 峴港街邊的窄長街屋
  function tubeHouse(x, b, w, h, col, seed) {
    const r = rng(seed); let s = R(0, -h, w, h, col) + R(-0.8, -h - 1.6, w + 1.6, 1.6, C.white);
    let win = ''; for (let y = -h + 4; y < -10; y += 8) win += rp(2, y, w - 4, 4.4); s += P(win, C.glass) + lit(P(win, C.light, ' opacity=".55"'), -((seed % 3) + 1));
    s += R(0, -8, w, 8, C.wood2) + lit(R(1.4, -7, w - 2.8, 6, C.light, ' opacity=".6"'), -1) + R(-1, -9, w + 2, 1.4, lc(seed));
    if (r() < 0.6) s += bougain(w - 6, -h + 2, 7, 10, seed);
    return at(x, b, s);
  }
  // 竹桶船：圓形竹編，船夫戴斗笠划槳，邊轉邊濺起水花
  function basketBoat(x, y, s = 1, d = 0, passenger) {
    let g = person(0, 3, C.sage2, {}) + P(hatPath, C.straw);
    if (passenger) g += person(-4.6, 3.6, passenger, { s: 0.85 });
    g += L(3, -8, 8, 4, C.woodL, 0.8) + E(8.4, 4.4, 1.2, 2, C.woodL);
    g += P('M-10 0 Q-10 6 0 6 Q10 6 10 0 Z', C.weave) + E(0, 0, 10, 2.2, C.weave2) + E(0, -0.2, 8.6, 1.4, C.weave, ' opacity=".7"');
    g += G(P(Array.from({ length: 8 }, (_, i) => `M${-9 + i * 2.6} 0.6 L${-7 + i * 2.6} 5.4`).join(''), 'none', ` style="stroke:${C.weave2};stroke-width:.5"`), '', 'p-turn');
    const spl = Array.from({ length: 4 }, (_, i) => G(O(-11 + i * 7.4, 1, 1, C.white, ' opacity=".8"'), '', 'p-steam', `animation-delay:${-i * 0.8 - d}s;animation-duration:2.2s`)).join('');
    return at(x, y, G(g, '', 'p-wob', `animation-delay:${-d}s`) + E(0, 6, 13, 1.4, C.white, ' opacity=".45"') + spl, s);
  }
  // 秋盆河上掛燈籠的木船
  function lanternBoat(x, y, s = 1, seed = 1) {
    let g = P('M-20 -2 Q0 4 20 -2 L18 2 Q0 6 -18 2 Z', C.wood2) + R(-19, -3.4, 38, 1.6, C.boatR) + O(-16, -1.6, 0.8, C.white) + O(-16, -1.6, 0.4, C.dark);
    g += P('M-10 -3 L-10 -9 Q0 -13 10 -9 L10 -3 Z', C.woodL) + P('M-11 -9 Q0 -14 11 -9 L10 -8 Q0 -12.6 -10 -8 Z', C.wood);
    g += lantern(-7, -9, LANT[seed % 6], 0.6, seed) + lantern(0, -11, LANT[(seed + 2) % 6], 0.6, seed + 1) + lantern(7, -9, LANT[(seed + 4) % 6], 0.6, seed + 2);
    g += person(15, -2.6, C.sage2, { s: 0.7 }) + at(15, -2.6, P(hatPath, C.straw), 0.7) + L(13, -9, 22, 2, C.woodL, 0.6);
    g += aodai(-3, -3, C.lp, { s: 0.6 }) + aodai(3, -3, C.sky, { s: 0.6 });
    return at(x, y, g + E(0, 3.6, 22, 1.4, C.white, ' opacity=".4"') + lit(E(0, 6, 14, 1.6, C.light, ' opacity=".35"'), -seed), s);
  }
  // 藍色漁船
  const fishBoat = (x, y, s = 1) => at(x, y, P('M-16 -2 Q0 4 16 -4 L14 1 Q0 5 -14 1 Z', C.boat) + R(-15, -3, 30, 1.2, C.boatR) + R(-4, -9, 9, 6, C.cream) + R(-2.6, -7.6, 2.4, 2, C.glass) + R(2, -7.6, 2.4, 2, C.glass) + L(8, -3, 8, -15, C.dark, 0.5) + P('M8 -15 L14 -6 L8 -6 Z', C.lr) + O(-12.6, -0.6, 0.8, C.white), s);

  // ---------- 遠山 ----------
  function farLayer() {
    const fw = W + PAN * 0.15; let s = '';
    const ridge = (y, amp, seed, col, f1, f2) => { let d = `M-4 ${H}L-4 ${y}`; for (let xx = 0; xx <= fw + 10; xx += 10) d += `L${xx} ${N(y - amp * Math.sin(xx / f1 + seed) - amp * 0.5 * Math.sin(xx / f2 + seed * 2) - (xx > fw * 0.6 ? 22 * Math.max(0, 1 - Math.abs(xx - fw * 0.82) / 70) : 0))}`; return P(d + `L${fw + 10} ${H}Z`, col); };
    s += ridge(138, 24, 1, C.far3, 64, 21) + G(R(-4, 150, fw + 8, 12, C.mist, ' opacity=".5"'), '', 'p-drift') + ridge(160, 18, 2, C.far, 46, 15) + G(R(-4, 172, fw + 8, 8, C.mist, ' opacity=".45"'), '', 'p-drift2') + ridge(182, 12, 3, C.far2, 31, 12);
    s += G(R(-4, 194, fw + 8, 6, C.mist, ' opacity=".5"'), '', 'p-drift2');
    return s;
  }
  function distLayer() {
    const f = 0.35, fw = W + PAN * f; let s = '';
    let d = `M-4 ${H}L-4 190`; for (let xx = 0; xx <= fw + 10; xx += 8) d += `L${xx} ${N(186 - 14 * Math.sin(xx / 48) - 6 * Math.sin(xx / 15 + 1) - 26 * Math.max(0, 1 - Math.abs(xx - X(0.5, f)) / 150))}`;
    s += P(d + `L${fw + 10} ${H}Z`, C.dist);
    const r = rng(19); let dots = '', dots2 = '';
    for (let i = 0; i < 260; i++) { const q = rp(r() * fw, 172 + r() * 34, 2.4, 2); if (r() < 0.3) dots2 += q; else dots += q; }
    s += P(dots, C.dist2) + P(dots2, '#A9C1B3');
    s += G(R(-4, 200, fw + 8, 5, C.mist, ' opacity=".55"'), '', 'p-drift');
    return s;
  }

  // ---------- 中景：美山聖地、巴拿山、五行山 ----------
  function frenchVillage(x, b) { // 巴拿山頂的法國城：城牆、灰藍尖塔、哥德式教堂
    const tower = (tx, h, w = 7) => R(tx - w / 2, -h, w, h, C.castle) + R(tx - w / 2, -h, 1.2, h, C.castle2) + P(`M${tx - w / 2 - 1} ${-h} L${tx} ${-h - w * 1.5} L${tx + w / 2 + 1} ${-h} Z`, C.spire) + P(`M${tx} ${-h} L${tx} ${-h - w * 1.5} L${tx + w / 2 + 1} ${-h} Z`, C.spire2) + lit(R(tx - 1, -h + 4, 2, 3, C.light), -1);
    let s = R(-36, -10, 72, 10, C.castle2) + P(Array.from({ length: 12 }, (_, i) => rp(-36 + i * 6, -12, 3.4, 2)).join(''), C.castle2);
    s += R(-30, -22, 22, 12, C.castle) + R(8, -20, 24, 10, C.mustard3) + R(-6, -18, 14, 8, '#E5C6B8');
    s += P('M-32 -22 L-19 -29 L-6 -22 Z M6 -20 L20 -27 L34 -20 Z M-8 -18 L1 -23 L10 -18 Z', C.spire2);
    let w = ''; for (const wx of [-27, -22, -17, -12, 11, 16, 21, 26]) w += rp(wx, -17, 2, 3); s += P(w, C.glass) + lit(P(w, C.light, ' opacity=".6"'), -2);
    s += tower(-34, 26) + tower(-8, 30, 6) + tower(33, 24) + tower(18, 18, 5);
    // 哥德式教堂
    s += R(-4, -26, 9, 16, C.castle) + P('M-5 -26 L0.5 -32 L6 -26 Z', C.spire) + R(-1.6, -44, 4.2, 14, C.castle) + P('M-2.4 -44 L0.5 -56 L3.4 -44 Z', C.spire) + O(0.5, -21, 1.6, C.glass) + P('M-1 -10 L-1 -15 Q0.5 -17 2 -15 L2 -10 Z', C.wood2);
    s += R(-30, -10, 60, 1, C.white, ' opacity=".5"') + O(-14, -1.6, 1.8, C.bougain) + O(-10, -1.6, 1.8, C.ly) + O(12, -1.6, 1.8, C.lp);
    return at(x, b, s);
  }
  function goldenBridge(x, y) { // 佛手金橋：兩隻長青苔的石手托起金色步道
    let s = P('M-38 -3 Q0 7 38 -3 L38 0.4 Q0 10.4 -38 0.4 Z', C.gold) + Q('M-38 -7 Q0 3 38 -7', C.gold2, 0.7);
    s += P(Array.from({ length: 16 }, (_, i) => { const t = i / 15, xx = -38 + t * 76, yy = -7 + 20 * t * (1 - t) * 0.5 * 2; return rp(xx - 0.2, yy, 0.5, 4); }).join(''), C.gold2);
    s += person(-14, 1.4, C.lp, { s: 0.55 }) + person(-9, 2.4, C.navy, { s: 0.55, walk: 8, dur: 12 }) + person(10, 2.2, C.ly, { s: 0.55 }) + aodai(16, 1.4, C.white, { s: 0.55 });
    const hand = (hx, flipX) => {
      let h = P('M-6 34 L-4.6 10 Q-6 6 -7 2 L-5 1 L-4 5 L-3.6 -1 L-1.6 -1 L-1.4 4 L0 -2 L2 -2 L1.8 4 L3.2 -1 L5 -0.4 L4 6 Q6 4 7.6 3 L8 5 Q4 9 4.6 12 L6 34 Z', C.hand);
      h += P('M-6 34 L-4.6 10 Q-5 8 -5.4 6 L-3 9 L-2 34 Z', C.hand2) + O(-3, 18, 1.6, C.moss) + O(2, 24, 2, C.moss) + O(-1, 9, 1.2, C.moss) + O(4, 14, 1, C.moss) + Q('M-3 5 L-3 8 M0.6 4 L0.6 7 M3 5 L3 7.6', C.hand2, 0.4);
      return at(hx, 3, flipX ? flip(h) : h);
    };
    s += hand(-15, false) + hand(14, true);
    return at(x, y, s);
  }
  function marble(x, b) { // 五行山：石灰岩山丘、佛塔、洞穴裡的佛像和光束
    const r = rng(8); let s = '';
    const hill = (hx, w, h, col) => P(`M${hx - w / 2} 0 Q${hx - w / 2 + 2} ${-h * 0.8} ${hx - w * 0.18} ${-h} Q${hx} ${-h - 4} ${hx + w * 0.2} ${-h + 2} Q${hx + w / 2 - 2} ${-h * 0.6} ${hx + w / 2} 0 Z`, col);
    s += hill(-46, 34, 30, C.karst2) + hill(46, 36, 34, C.karst2) + hill(-20, 40, 46, C.karst) + hill(22, 44, 58, C.karst) + hill(0, 30, 38, C.karst3);
    let v = '', v2 = ''; for (let i = 0; i < 70; i++) { const xx = -60 + r() * 120, yy = -50 + r() * 50; if (Math.abs(xx) < 62 && yy > -55 + Math.abs(xx) * 0.3) (r() < 0.5 ? (v += rp(xx, yy, 2.6, 2)) : (v2 += rp(xx, yy, 2.2, 2))); }
    s += P(v, C.jungle) + P(v2, C.sage);
    // 佛塔
    let pg = ''; for (let i = 0; i < 7; i++) { const w = 9 - i * 1, y = -i * 4.4; pg += R(-w / 2 + 1, y - 3.6, w - 2, 3.6, i % 2 ? C.cream : '#EFE3CE') + P(`M${-w / 2 - 1} ${y - 3.4} L${w / 2 + 1} ${y - 3.4} L${w / 2 - 1} ${y - 4.6} L${-w / 2 + 1} ${y - 4.6} Z`, C.brick); }
    s += at(24, -56, pg + P('M-1 -31 L0 -36 L1 -31 Z', C.gold)) + at(-18, -40, R(-7, -6, 14, 6, C.cream) + P('M-9.6 -6 Q-6 -6.6 -5 -9.6 L5 -9.6 Q6 -6.6 9.6 -6 Z', C.brick) + lit(R(-2, -5, 4, 4, C.light, ' opacity=".7"'), -1));
    s += Q('M-6 0 L-4 -8 L-10 -14 L-8 -22 L-14 -30 L-16 -40', C.cream, 1.2) + Q('M-6 0 L-4 -8 L-10 -14 L-8 -22 L-14 -30 L-16 -40', C.stone2, 0.3, ' stroke-dasharray="1.4 1.4"');
    // 岩洞
    s += P('M2 -6 Q4 -24 14 -26 Q24 -24 24 -6 Z', '#6E6A66') + G(P('M8 -25 L12 -25 L20 -6 L10 -6 Z', '#FFE9B0', ' opacity=".45"'), '', 'p-flick') + at(14, -7, E(0, -1, 3.6, 1.4, C.gold2) + P('M-2.6 -1.6 Q-2.8 -6 0 -7 Q2.8 -6 2.6 -1.6 Z', C.gold) + O(0, -8.4, 1.6, C.gold) + lit(O(0, -5, 5, C.light, ' opacity=".3"'), -1));
    return at(x, b, s);
  }
  function midLayer() {
    const f = 0.6, x = (u) => X(u, f), b = 204, fw = W + PAN * f; let s = '';
    const hill = (u0, u1, h, col) => P(`M${x(u0)} ${b} Q${N((x(u0) + x(u1)) / 2)} ${b - h * 2} ${x(u1)} ${b} Z`, col);
    // 美山聖地的叢林山谷
    s += hill(-0.4, 0.02, 26, C.sage2) + hill(-0.1, 0.3, 34, C.jungle) + hill(0.2, 0.42, 22, C.sage2) + hill(0.03, 0.21, 42, C.sage2);
    // 巴拿山：雲霧繚繞的高山，頂上是法國城
    const bx = x(0.5), BH = 82; let bn = `M${x(0.3)} ${b}`;
    for (let k = 0; k <= 40; k++) { const t = k / 40, xx = x(0.3) + t * (x(0.7) - x(0.3)), dd = Math.abs(xx - bx) / (x(0.7) - x(0.3)) * 2; bn += `L${N(xx)} ${N(b - (1 - dd * dd) * BH + (dd < 0.12 ? (0.12 - dd) * 30 : 0) - 4 * Math.sin(t * 19))}`; }
    s += P(bn + 'Z', C.jungle);
    const r = rng(23); let tr = '', tr2 = '';
    for (let i = 0; i < 300; i++) { const xx = x(0.3) + r() * (x(0.7) - x(0.3)), dd = Math.abs(xx - bx) / (x(0.7) - x(0.3)) * 2, top = b - (1 - dd * dd) * BH + 8, yy = top + r() * (b - top); if (yy < b - 2) (r() < 0.45 ? (tr += rp(xx, yy, 2.6, 2.2)) : (tr2 += rp(xx, yy, 2.4, 2))); }
    s += P(tr, C.jungle2) + P(tr2, C.sage2);
    // 纜車：從山腳一路爬到法國城
    const c0 = [x(0.33), b - 6], c1 = [bx - 18, b - BH + 4];
    s += L(c0[0], c0[1], c1[0], c1[1], C.dark, 0.4) + L(c0[0], c0[1] + 3, c1[0], c1[1] + 3, C.dark, 0.3);
    for (let i = 1; i < 4; i++) { const t = i / 4; s += R(c0[0] + (c1[0] - c0[0]) * t - 0.8, c0[1] + (c1[1] - c0[1]) * t, 1.6, 16, C.stone2); }
    s += R(c0[0] - 6, c0[1] - 2, 12, 8, C.cream) + P(`M${c0[0] - 8} ${c0[1] - 2} L${c0[0]} ${c0[1] - 7} L${c0[0] + 8} ${c0[1] - 2} Z`, C.tile);
    const cab = L(0, 0, 0, 3, C.dark, 0.5) + RR(-3.6, 3, 7.2, 6, 1.6, C.sky) + R(-2.6, 4.2, 5.2, 2.6, C.white, ' opacity=".6"') + lit(R(-2.6, 4.2, 5.2, 2.6, C.light2));
    for (let i = 0; i < 3; i++) s += G(at(c0[0], c0[1], cab), '', 'p-cab', `--dx:${N(c1[0] - c0[0])}px;--dy:${N(c1[1] - c0[1])}px;animation-duration:30s;animation-delay:${-i * 10}s`);
    s += frenchVillage(bx, b - BH + 4);
    s += goldenBridge(x(0.42), b - 44);
    // 山間雲霧
    s += G(cloudBlob(x(0.37), b - 54, 22, '#FFFFFF') + cloudBlob(x(0.6), b - 62, 26, '#FFFFFF'), '', 'p-drift', 'opacity:.85');
    s += G(cloudBlob(x(0.47), b - 30, 30, '#F6F7F4') + cloudBlob(x(0.56), b - 44, 18, '#FFFFFF'), '', 'p-drift2', 'opacity:.8');
    // 美山聖地
    s += chamTower(x(0.12), b - 40, 0.9, 1) + chamTower(x(0.148), b - 35, 0.62, 2) + chamTower(x(0.092), b - 35, 0.58, 3) + at(x(0.12), b - 40, R(-24, -1, 48, 3, C.brick2) + R(-20, 2, 40, 2, C.brick3));
    for (let i = 0; i < 9; i++) s += bush(x(0.07) + i * 7.4, b - 30 + Math.abs(i - 4) * 3.4, 0.55 + (i % 3) * 0.12, i % 2 ? C.jungle2 : C.jungle);
    for (let i = 0; i < 18; i++) { const u = -0.3 + i * 0.04; if (u > 0.05 && u < 0.2) continue; s += i % 3 ? bush(x(u), b - 2 - (i * 7) % 12, 0.8 + (i % 2) * 0.3, i % 2 ? C.jungle2 : C.sage2) : palm(x(u), b, 0.5, i % 2 ? 1 : -1, i); }
    s += palm(x(0.04), b - 18, 0.5, 1, 31) + palm(x(0.2), b - 14, 0.5, -1, 32) + banana(x(0.17), b - 10, 0.8, 2);
    // 五行山
    s += marble(x(0.8), b) + palm(x(0.71), b, 0.55, 1, 41) + palm(x(0.89), b, 0.55, -1, 42) + bush(x(0.74), b, 0.9) + bush(x(0.87), b, 0.8, C.sage2);
    s += P(edge(-4, fw + 4, b + 1, 1.4, 43, 6), C.sage);
    return s;
  }

  // ---------- 秋盆河、稻田村落、美溪的海 ----------
  function waterLayer(id) {
    const f = 0.8, x = (u) => X(u, f), w = W + PAN * f, y0 = 202, r = rng(61);
    let s = R(-4, y0, w + 8, H - y0, C.ground);
    // 稻田與村落
    const p0 = x(0.3), p1 = x(0.98);
    s += R(p0, y0, p1 - p0, 66, C.paddy);
    let st = ''; for (let yy = 226; yy < 268; yy += 6) st += rp(p0, yy, p1 - p0, 1.4); s += P(st, C.paddy2);
    let sp = ''; for (let i = 0; i < 160; i++) sp += rp(p0 + r() * (p1 - p0), 226 + r() * 40, 1, 1.6); s += P(sp, C.palm2, ' opacity=".7"');
    // 秋盆河
    const re = x(0.36);
    s += P(`M-4 224 L${N(re - 30)} 224 Q${N(re + 14)} 222 ${N(re + 34)} 206 L${N(re + 44)} 206 Q${N(re + 30)} 240 ${N(re + 6)} 268 L-4 268 Z`, `url(#dr${id})`);
    let rip = ''; for (let i = 0; i < 46; i++) rip += rp(r() * (re + 10), 228 + r() * 36, 5 + r() * 14, 0.7); s += G(P(rip, C.white, ' opacity=".5"'), '', 'p-shim');
    // 對岸：石砌河堤和一排古厝
    s += R(-4, y0, re - 22, 20, C.ground2) + R(-4, 221, re - 24, 3, C.stone) + P(Array.from({ length: Math.floor((re - 26) / 6) }, (_, i) => rp(i * 6 - 2, 221, 0.5, 3)).join(''), C.stone2);
    const houses = [[-0.38, 22, 22, C.mustard], [-0.33, 20, 26, C.mustard2], [-0.285, 24, 22, C.mustard3], [-0.235, 20, 24, C.mustard], [-0.19, 22, 20, '#E6C9A0'], [-0.145, 20, 26, C.mustard2], [-0.1, 24, 22, C.mustard], [0.11, 22, 24, C.mustard3], [0.155, 20, 22, C.mustard], [0.2, 24, 26, C.mustard2], [0.245, 18, 20, '#E6C9A0']];
    houses.forEach(([u, ww, hh, col], i) => { s += hoiHouse(x(u), 221, ww, hh, { col, rh: 6, flower: i % 3 === 0 ? 1 : i % 3 === 1 ? -1 : 0, sign: i % 2 === 0 }); });
    for (let i = 0; i < houses.length - 1; i++) { if (i === 6) continue; const [u1, w1, h1] = houses[i], [u2] = houses[i + 1]; s += lanternString(x(u1) + w1 - 2, 221 - h1 * 0.44 - 6, x(u2) + 2, 221 - h1 * 0.44 - 6, 2, i + 3, 0.6); }
    // 日本來遠橋：跨過支流的出口
    const jb = x(0.03);
    s += P(`M${N(jb - 30)} 224 L${N(jb - 30)} 214 Q${N(jb)} 208 ${N(jb + 30)} 214 L${N(jb + 30)} 224 Z`, `url(#dr${id})`) + japBridge(jb, 224);
    s += palm(jb - 46, 222, 0.6, -1, 5) + palm(jb + 50, 222, 0.62, 1, 6) + bougain(jb - 42, 208, 10, 10, 9);
    // 迦南島：水椰子林
    for (let i = 0; i < 11; i++) s += nipa(x(0.27) + i * 9, 222 + (i % 2) * 2, 0.7 + (i % 3) * 0.12, i + 4);
    // 河上的燈籠船、竹桶船、水燈、蓮花
    s += G(lanternBoat(x(-0.22), 246, 0.95, 1), '', 'p-sail', '--sx:46px;animation-duration:34s');
    s += G(lanternBoat(x(0.18), 238, 0.75, 3), '', 'p-sail', '--sx:-38px;animation-duration:30s;animation-delay:-12s');
    s += basketBoat(x(0.29), 248, 0.85, 0, C.lp) + basketBoat(x(0.335), 238, 0.65, 1.2) + basketBoat(x(0.25), 258, 0.95, 2.1, C.sky);
    for (let i = 0; i < 10; i++) s += waterLamp(x(-0.34) + i * 36 + r() * 12, 250 + r() * 14, LANT[i % 6], i % 5);
    s += lotus(x(-0.3), 262) + lotus(x(-0.27), 264) + lotus(x(0.08), 263);
    s += Q(`M${N(x(0.47))} 268 Q${N(x(0.47) + 60)} 240 ${N(x(0.47) + 120)} 226`, C.ground2, 2.4);
    s += person(x(0.52), 248, C.cream, { s: 0.7 }) + nonla(x(0.52), 248, 0.7) + person(x(0.6), 256, C.lav, { s: 0.75 }) + nonla(x(0.6), 256, 0.75) + person(x(0.73), 244, C.sage2, { s: 0.65 }) + nonla(x(0.73), 244, 0.65);
    s += at(x(0.66), 252, E(0, -4, 7, 3.4, '#8D8A86') + O(6.6, -5.6, 2.4, '#8D8A86') + P('M5.4 -8 Q4 -10.4 2.6 -9.6 M7.6 -8 Q9 -10.4 10.4 -9.6', 'none', ` style="stroke:#8D8A86;stroke-width:.9"`) + R(-5, -1, 1.4, 4, '#7D7A76') + R(3, -1, 1.4, 4, '#7D7A76') + E(0, 3.4, 9, 1, C.palm2, ' opacity=".5"'));
    s += egretish(x(0.57), 240) + egretish(x(0.69), 232);
    const village = [[0.45, 16, 12, C.mustard3], [0.5, 14, 10, '#E6C9A0'], [0.77, 16, 12, C.mustard], [0.83, 14, 11, '#E8D6BE']];
    village.forEach(([u, ww, hh, col]) => { s += at(x(u), 214, R(0, -hh, ww, hh, col) + P(`M-2 ${-hh} L${ww / 2} ${-hh - 6} L${ww + 2} ${-hh} Z`, C.tile) + R(ww / 2 - 2, -6, 4, 6, C.wood2) + lit(R(2, -hh + 3, 3, 3, C.light), -1)); });
    for (let i = 0; i < 12; i++) s += palm(x(0.43) + i * 46 + (i % 3) * 8, 216, 0.5 + (i % 2) * 0.1, i % 2 ? 1 : -1, 50 + i);
    // 美溪：沙岸與碧藍海水
    const sx = x(0.96);
    s += P(`M${N(sx - 60)} ${y0} L${N(w + 4)} ${y0} L${N(w + 4)} 268 L${N(sx - 30)} 268 Z`, C.sand);
    s += P(`M${N(sx - 26)} ${y0} L${N(w + 4)} ${y0} L${N(w + 4)} 268 L${N(sx + 40)} 268 Q${N(sx + 4)} 236 ${N(sx - 26)} ${y0} Z`, `url(#ds${id})`);
    let wv = ''; for (let i = 0; i < 40; i++) { const xx = sx + r() * (w - sx), yy = 206 + r() * 46; wv += `M${N(xx)} ${N(yy)}q3 -1.6 6 0q3 -1.6 6 0`; }
    s += G(Q(wv, C.white, 0.7, ' opacity=".7"'), '', 'p-shim');
    s += G(Q(`M${N(sx + 10)} 252 Q${N(sx + 40)} 249 ${N(sx + 80)} 254 T${N(w + 4)} 252`, C.white, 1.6, ' opacity=".85"') + Q(`M${N(sx + 30)} 262 Q${N(sx + 70)} 258 ${N(sx + 120)} 263 T${N(w + 4)} 261`, C.white, 2.2, ' opacity=".9"'), '', 'p-lap');
    s += G(fishBoat(x(1.04), 222, 0.8), '', 'p-sail', '--sx:30px;animation-duration:40s') + G(fishBoat(x(1.2), 214, 0.6), '', 'p-sail', '--sx:-24px;animation-duration:46s;animation-delay:-20s');
    s += G(at(x(1.12), 234, P('M0 0 L16 0 L18 -3 L-2 -3 Z', C.white) + P('M8 -4 L8 -24 L17 -5 Z', C.cream) + P('M7 -5 L7 -20 L-1 -5 Z', C.white) + L(8, -3, 8, -25, C.dark, 0.5)), '', 'p-sail', '--sx:40px;animation-duration:50s;animation-delay:-8s');
    s += basketBoat(x(1.0), 240, 0.6, 0.6) + basketBoat(x(1.08), 246, 0.55, 1.6);
    s += at(x(1.16), 250, G(R(-8, -1, 16, 2, C.lo) + person(0, -1, C.navy, { s: 0.7 }), '', 'p-bob'));
    s += K.gull(x(0.98), 178, 0.8, -0.4) + K.gull(x(1.1), 168, 0.7, -1.2) + K.gull(x(1.22), 184, 0.6, -2);
    return s;
  }
  // 白鷺
  function egretish(x, y) { return at(x, y, P('M-3 0 Q0 -2 3 -1 Q4 -4 3.4 -6 L4.4 -6.4 Q5 -3 4 0 Q1 2 -3 0 Z', C.white) + L(4.4, -6.4, 6.4, -6, C.lo, 0.5) + L(0, 0.6, 0, 3, C.dark, 0.3)); }

  // ---------- 街道：機車、黃色計程車、三輪車、腳踏車、觀光巴士 ----------
  const scooter = (col, hat, two) => O(0, -1.6, 1.6, C.dark) + O(9, -1.6, 1.6, C.dark) + P('M0 -2 L9 -2 L8 -5 L3 -5 L2 -3 Z', col) + L(8, -5, 7, -9, C.dark, 0.6) +
    (two ? person(1.6, -4, C.lp, { s: 0.58 }) : '') + person(4.4, -4, C.navy, { s: 0.6 }) + (hat ? at(4.4, -4, P(hatPath, C.straw), 0.6) : O(4.4, -12.2, 1.6, lc(col.length)));
  const cyclo = () => O(0, -2.6, 2.6, 'none', ` style="stroke:${C.dark};stroke-width:.6"`) + O(14, -2.6, 2.6, 'none', ` style="stroke:${C.dark};stroke-width:.6"`) + O(7, -2.6, 2.6, 'none', ` style="stroke:${C.dark};stroke-width:.6"`) +
    P('M10 -3 L18 -3 L18 -9 Q14 -11 11 -9 Z', C.lr) + P('M10 -9 Q14 -14 19 -10 L18 -9 Q14 -12 11 -9 Z', C.dark) + person(14, -5, C.lav, { s: 0.6 }) + Q('M7 -3 L4 -9 L10 -3 M4 -9 L2 -9', C.dark, 0.6) + person(3, -8, C.cream, { s: 0.65 }) + at(3, -8, P(hatPath, C.straw), 0.65);
  const bicycle = (col) => O(0, -3, 3, 'none', ` style="stroke:${C.dark};stroke-width:.7"`) + O(9, -3, 3, 'none', ` style="stroke:${C.dark};stroke-width:.7"`) + Q('M0 -3 L4 -8 L9 -3 M4 -8 L8 -8', C.dark, 0.7) + aodai(5, -6, col, { s: 0.7, hat: true });
  const tourBus = () => RR(0, -15, 50, 14, 3, C.cream) + R(0, -8, 50, 2.4, C.lt) + R(0, -5.4, 50, 1, C.lo) + O(9, -0.6, 2, C.dark) + O(41, -0.6, 2, C.dark) + lit(P(Array.from({ length: 6 }, (_, i) => rp(3 + i * 7, -13, 5, 4)).join(''), C.light2)) + R(46, -13, 3.6, 6, C.sky);
  function roadLayer() {
    const f = 0.9, x = (u) => X(u, f), y = 214, a = x(0.42), z = x(0.9); let s = '';
    s += at(x(0.53), y, R(-1, -1, 2, 1, C.white));
    // 街屋與粉紅大教堂
    const th = [[0.47, 14, 30, '#EAD9C6'], [0.495, 12, 36, C.mustard3], [0.515, 14, 28, '#DCE3DA'], [0.56, 12, 34, '#E9CFC6'], [0.58, 14, 26, C.mustard3], [0.74, 12, 32, '#DCE3DA'], [0.76, 14, 28, '#EAD9C6'], [0.785, 12, 36, '#E9CFC6'], [0.81, 14, 30, C.mustard3]];
    th.forEach(([u, ww, hh, col], i) => { s += tubeHouse(x(u), y, ww, hh, col, i + 2); });
    s += cathedral(x(0.66), y);
    s += palm(x(0.44), y, 0.75, -1, 61) + palm(x(0.6), y, 0.7, 1, 62) + palm(x(0.715), y, 0.72, -1, 63) + palm(x(0.84), y, 0.8, 1, 64) + palm(x(0.885), y, 0.7, -1, 65);
    // 馬路
    s += R(a, y, z - a, 8, '#BDB4AC') + R(a, y + 3.4, z - a, 0.6, C.cream) + R(a, y + 8, z - a, 1.6, C.sage2) + R(a, y - 1.2, z - a, 1.4, C.cream);
    for (let xx = a + 30; xx < z - 20; xx += 70) s += at(xx, y - 1, R(-0.5, -16, 1, 16, C.dark) + lit(O(0, -16, 1.6, C.light) + O(0, -16, 4, C.light, ' opacity=".25"'), -2));
    s += bush(a + 4, y + 8, 0.8, C.jungle2) + bush(z - 4, y + 8, 0.8, C.jungle2);
    const len = z - a;
    s += run(a, y + 7, scooter(C.mint, true), len, 18, -3) + run(a, y + 7, scooter(C.lp, false, true), len, 21, -12) + run(a, y + 7, scooter(C.ly, true, true), len, 24, -20);
    s += run(z, y + 4, flip(scooter(C.sky, false)), -len, 19, -7) + run(z, y + 4, flip(K.taxi('#EFCB6B')), -len, 22, -15) + run(z, y + 4, flip(scooter(C.lo, true)), -len, 17, -1);
    s += run(a, y + 7, cyclo(), len, 48, -24) + run(a, y + 7, bicycle(C.white), len, 52, -6) + run(z, y + 4, flip(tourBus()), -len, 34, -18) + run(a, y + 7, K.taxi('#EFCB6B'), len, 26, -9);
    return s;
  }

  // ---------- 近景 ----------
  function kiln(x, b) { // 清河陶藝村的紅磚陶窯
    let s = P('M-18 0 L-18 -10 Q-18 -26 0 -26 Q18 -26 18 -10 L18 0 Z', C.brick) + P('M-18 0 L-18 -10 Q-18 -26 0 -26 L0 0 Z', C.brick2, ' opacity=".35"');
    let bk = ''; for (let yy = -22; yy < 0; yy += 4) for (let xx = -16 + ((yy / 4) % 2) * 2; xx < 16; xx += 5) if (Math.hypot(xx, yy + 10) < 16) bk += rp(xx, yy, 3.2, 0.5); s += P(bk, C.brick3, ' opacity=".7"');
    s += P('M-6 0 L-6 -8 Q0 -14 6 -8 L6 0 Z', C.dark) + lit(P('M-4.6 0 L-4.6 -7.4 Q0 -12 4.6 -7.4 L4.6 0 Z', C.orange), -1) + G(P('M-3 0 Q-2 -5 0 -8 Q2 -5 3 0 Z', C.light), '', 'p-flame');
    s += R(8, -36, 6, 14, C.brick2) + R(7, -37, 8, 2, C.brick3);
    for (let i = 0; i < 3; i++) s += G(at(11 + i * 1.4, -40, E(0, 0, 3 + i, 3.4 + i, '#F4F1EC', ' opacity=".75"')), '', 'p-steam', `animation-delay:${-i * 1.2}s;animation-duration:${4 + i * 0.7}s`);
    return at(x, b, s);
  }
  const pot = (x, b, kind, col = C.clay) => {
    if (kind === 0) return at(x, b, P('M-3 0 Q-5 -4 -3 -7 L-1.6 -8.4 L1.6 -8.4 L3 -7 Q5 -4 3 0 Z', col) + R(-1.8, -9, 3.6, 0.8, C.clay2));
    if (kind === 1) return at(x, b, P('M-4 0 Q-6 -3 -3 -5.6 L3 -5.6 Q6 -3 4 0 Z', col) + R(-1, -6.6, 2, 1, C.clay2) + Q('M4 -4 L7 -6', col, 1) + Q('M-4 -4 Q-6.6 -3 -4 -1.6', col, 0.7));
    if (kind === 2) return at(x, b, P('M-1.6 0 Q-4 -5 -1.4 -10 L-1.4 -13 L1.4 -13 L1.4 -10 Q4 -5 1.6 0 Z', col) + R(-2, -13.6, 4, 0.8, C.clay2));
    return at(x, b, E(0, -2, 3.2, 2, col) + O(3, -3.6, 1.4, col) + R(-2.4, -1, 0.8, 1.6, C.clay2) + R(1.4, -1, 0.8, 1.6, C.clay2)); // 陶製小動物
  };
  function pottery(x, b) { // 清河陶藝村：瓦屋、陶輪、排排站的陶罐
    let s = R(-30, -26, 46, 26, C.brick3) + P('M-34 -26 L-7 -38 L20 -26 Z', C.tile) + R(-30, -14, 46, 1.2, C.brick2);
    s += P('M-22 0 L-22 -14 Q-17 -19 -12 -14 L-12 0 Z', C.wood2) + lit(R(2, -20, 8, 7, C.light, ' opacity=".7"'), -1) + R(2, -20, 8, 7, C.wood, ' opacity=".4"');
    s += R(-30, -10, 46, 1, C.woodL) + pot(-26, -10, 0) + pot(-19, -10, 2, C.clay2) + pot(-11, -10, 1) + pot(-4, -10, 0, C.brick3) + pot(4, -10, 2) + pot(11, -10, 3);
    // 陶輪與工匠
    s += at(32, 0, R(-8, -6, 16, 1.4, C.woodL) + R(-7, -6, 1.2, 6, C.wood2) + R(5.8, -6, 1.2, 6, C.wood2) + E(0, -7.2, 5, 1.2, C.wood) + P('M-2.6 -7.6 Q-3.6 -10 -2 -12.6 L2 -12.6 Q3.6 -10 2.6 -7.6 Z', C.clay) + G(R(-0.4, -12.4, 0.8, 4.6, C.brick3, ' opacity=".7"'), '', 'p-turn'));
    s += at(42, 0, R(-3, -6, 6, 6, C.woodL)) + person(42, -4, C.sage2, { s: 0.85 }) + nonla(42, -4, 0.85);
    s += aodai(22, 0, C.ly, { s: 0.85 }) + person(52, 0, C.lav, { s: 0.85, bag: true });
    // 地上的陶罐、茶壺、花瓶、小動物
    s += pot(-40, 0, 0) + pot(-34, 0, 2, C.clay2) + pot(-46, 0, 1) + pot(60, 0, 3, C.brick3) + pot(65, 0, 3) + pot(70, 0, 0, C.clay2) + pot(76, 0, 2);
    return at(x, b, s);
  }
  function lanternShop(x, b) { // 燈籠鋪：掛滿彩色絲綢燈籠，師傅在做燈籠
    let s = R(-14, -34, 1.6, 34, C.wood2) + R(12.4, -34, 1.6, 34, C.wood2) + R(-16, -36, 32, 3, C.wood) + P('M-18 -36 L0 -42 L18 -36 Z', C.tile);
    const r = rng(4); for (let row = 0; row < 3; row++) for (let i = 0; i < 5 - (row % 2); i++) s += lantern(-10 + i * 5 + (row % 2) * 2.5, -30 + row * 8, LANT[(r() * 6) | 0], 0.9, row + i);
    s += R(-12, -6, 24, 6, C.woodL) + person(20, 0, C.cream, { s: 0.9 }) + at(23, -8, E(0, 0, 2.4, 3, C.lo) + Q('M-2.4 0 L2.4 0 M0 -3 L0 3', C.gold2, 0.3));
    return at(x, b, s);
  }
  function coffee(x, b) { // 越南咖啡小攤：矮凳、滴漏杯
    let s = R(-12, -12, 24, 1.4, C.woodL) + R(-11, -12, 1.2, 12, C.wood2) + R(9.8, -12, 1.2, 12, C.wood2) + R(-9, -16, 6, 4, C.cream) + RR(-1, -17, 4, 5, 1, C.dark) + RR(5, -15.4, 3, 3.4, 0.8, C.white);
    s += G(E(1, -19, 1.6, 2, '#FFFFFF', ' opacity=".7"'), '', 'p-steam') + P('M-16 -20 Q0 -30 16 -20 Z', C.lr) + R(-0.4, -20, 0.8, 8, C.dark) + R(-6, -24, 12, 3, C.white) + R(-4.6, -23.4, 9.2, 1.4, C.lr, ' opacity=".7"');
    const stool = (sx, col) => R(sx - 2.4, -4, 4.8, 1.2, col) + R(sx - 2, -4, 0.8, 4, col) + R(sx + 1.2, -4, 0.8, 4, col);
    s += stool(-18, C.lp) + stool(18, C.lt) + stool(26, C.ly) + person(-18, -2.4, C.navy, { s: 0.8, cup: true }) + aodai(18, -2.4, C.ll, { s: 0.8 });
    return at(x, b, s);
  }
  function fruitCart(x, b) { // 水果攤：木推車、大陽傘
    let s = R(-14, -8, 28, 6, C.woodL) + O(-10, -0.6, 2, C.dark) + O(10, -0.6, 2, C.dark) + R(-14, -9, 28, 1.2, C.wood2);
    const fr = [C.lr, C.ly, C.palm, C.lo, C.pinkC2, C.ly]; let f = ''; for (let i = 0; i < 12; i++) f += O(-12 + i * 2.2, -10 - (i % 2) * 1.4, 1.4, fr[i % 6]); s += f;
    s += R(-0.4, -28, 0.8, 18, C.dark) + P('M-18 -26 Q0 -36 18 -26 Z', C.lt) + P('M-18 -26 Q-9 -32 -6 -26 Z M6 -26 Q9 -32 18 -26 Z', C.white, ' opacity=".5"');
    s += person(20, 0, C.cream, { s: 0.9 }) + nonla(20, 0, 0.9) + aodai(-22, 0, C.lp, { s: 0.9, fan: C.ly });
    return at(x, b, s);
  }
  function umbrella(x, b, s = 1) { // 藤編遮陽傘、沙灘躺椅
    return at(x, b, R(-0.6, -24, 1.2, 24, C.woodL) + P('M-14 -20 Q0 -30 14 -20 L10 -19 L6 -20 L2 -19 L-2 -20 L-6 -19 L-10 -20 Z', C.straw) + Q('M-14 -20 Q0 -30 14 -20', C.straw2, 0.6) + P('M-22 0 L-20 -3 L-8 -3 L-6 -7 L-5 -6.4 L-7 -2 L-7 0 Z', C.white) + R(-21, -3, 13, 0.8, C.lt) + P('M6 0 L8 -3 L20 -3 L22 -7 L23 -6.4 L21 -2 L21 0 Z', C.white) + R(7, -3, 13, 0.8, C.lp), s);
  }
  const surfboard = (x, b, col) => at(x, b, P('M-2 0 Q-3 -9 0 -18 Q3 -9 2 0 Z', col) + R(-0.3, -16, 0.6, 15, C.white, ' opacity=".6"'));
  function nearLayer() {
    const f = 1, x = (u) => X(u, f), w = W + PAN * f; let s = '';
    const bz = x(0.93);
    s += P(edge(-4, bz + 10, 266, 1.6, 71, 5), C.ground) + R(-4, 286, bz + 14, H - 286, C.street) + Q(`M-4 286 L${N(bz + 10)} 286`, C.wood, 0.5);
    let cob = ''; const r = rng(13); for (let i = 0; i < 260; i++) cob += rp(r() * (bz + 10), 288 + r() * 12, 2.4, 1); s += P(cob, C.ground2);
    // 美溪沙灘
    s += P(`M${N(bz - 10)} 268 L${N(w + 4)} 266 L${N(w + 4)} ${H + 2} L${N(bz - 40)} ${H + 2} Z`, C.sand);
    let sd = ''; for (let i = 0; i < 140; i++) sd += rp(bz + r() * (w - bz), 270 + r() * 28, 1.4, 0.7); s += P(sd, C.sand2);
    // ---- 清河陶藝村 ----
    s += kiln(x(-0.3), 272) + pottery(x(-0.21), 272) + banana(x(-0.35), 272, 1.1, 1) + palm(x(-0.255), 272, 1.0, -1, 71) + bush(x(-0.11), 272, 1, C.sage2);
    // ---- 秋盆河畔：燈籠鋪、賞燈的遊客 ----
    s += R(x(-0.08), 262, x(0.12) - x(-0.08), 1.2, C.wood2) + P(Array.from({ length: 22 }, (_, i) => rp(x(-0.08) + i * 10, 262, 1, 6)).join(''), C.wood2);
    s += lanternShop(x(-0.06), 272) + aodai(x(0.0), 278, C.lp, { lantern: C.lo }) + aodai(x(0.02), 278, C.sky, { cam: true }) + aodai(x(0.05), 278, C.cream, { walk: 16, dur: 11, fan: C.lp }) + person(x(0.075), 278, C.navy, { tripod: true }) + vendor(x(0.1), 280, 1, -18);
    s += at(x(0.035), 272, RR(-6, -6, 12, 6, 1, C.brick3)) + bougain(x(0.035) - 7, 256, 14, 10, 7);
    // ---- 古厝與咖啡攤 ----
    s += hoiHouse(x(0.13), 272, 30, 40, { col: C.mustard, flower: 1, sign: true }) + hoiHouse(x(0.162), 272, 26, 36, { col: C.mustard2, sign: true }) + hoiHouse(x(0.19), 272, 30, 42, { col: C.mustard3, flower: -1, sign: true });
    s += lanternString(x(0.13) + 2, 248, x(0.162) + 24, 250, 3, 5, 0.85) + lanternString(x(0.162) + 2, 250, x(0.19) + 28, 248, 3, 7, 0.85);
    s += coffee(x(0.245), 276) + aodai(x(0.22), 280, C.lt, { walk: -14, dur: 10, hat: true });
    // ---- 迦南島碼頭 ----
    s += nipa(x(0.3), 270, 1.2, 1) + nipa(x(0.34), 272, 1.0, 2) + nipa(x(0.39), 270, 1.3, 3) + at(x(0.36), 272, R(-10, -6, 1.4, 6, C.wood2) + R(8, -6, 1.4, 6, C.wood2) + R(-12, -7, 24, 2, C.woodL) + R(-0.6, -18, 1.2, 12, C.wood2) + R(-7, -20, 14, 5, C.woodL) + R(-5.6, -18.8, 11.2, 2.6, C.cream));
    s += at(x(0.325), 276, P('M-9 0 Q-9 -6 0 -6 Q9 -6 9 0 Z', C.weave) + E(0, -6, 9, 1.8, C.weave2)) + person(x(0.345), 280, C.lo, { case: C.lt }) + aodai(x(0.375), 280, C.pinkC);
    // ---- 街頭：水果攤、三輪車、奧黛 ----
    s += palm(x(0.43), 272, 1.1, -1, 72) + fruitCart(x(0.48), 276) + palm(x(0.53), 272, 1.05, 1, 73) + bougain(x(0.55), 248, 24, 22, 11) + R(x(0.55), 262, 24, 10, C.mustard3) + R(x(0.55) - 1, 260, 26, 2, C.white);
    s += at(x(0.6), 276, cyclo(), 1.1) + aodai(x(0.585), 280, C.white, { hat: true }) + aodai(x(0.635), 280, C.lp, { walk: 20, dur: 12 }) + aodai(x(0.66), 280, C.ll, { walk: 18, dur: 13, delay: -4 });
    s += K.bench(x(0.7), 274) + person(x(0.7), 272, C.sage2, { s: 0.85 }) + palm(x(0.73), 272, 1.1, -1, 74) + banana(x(0.76), 272, 1.1, 3) + at(x(0.8), 274, R(-0.6, -16, 1.2, 16, C.dark) + RR(-9, -24, 18, 8, 1, C.lt) + R(-7, -21.4, 14, 1, C.white, ' opacity=".8"'));
    s += vendor(x(0.84), 280, 1, 14) + palm(x(0.88), 272, 1.15, 1, 75) + bush(x(0.9), 272, 1.1, C.jungle2);
    // ---- 美溪沙灘 ----
    s += palm(x(0.95), 270, 1.25, 1, 76) + umbrella(x(0.99), 280) + umbrella(x(1.05), 282, 1.05) + palm(x(1.08), 270, 1.2, -1, 77) + umbrella(x(1.13), 280) + palm(x(1.19), 272, 1.25, 1, 78) + umbrella(x(1.22), 282, 0.95);
    s += surfboard(x(1.015), 284, C.lt) + surfboard(x(1.025), 284, C.lo) + surfboard(x(1.165), 284, C.lp);
    s += at(x(1.1), 290, P('M-6 0 L-4 -4 L4 -4 L6 0 Z', C.sand2) + R(-1.6, -7, 3.2, 3, C.sand2) + P('M-0.6 -7 L0 -9 L0.6 -7 Z', C.lr)) + person(x(1.11), 292, C.ly, { s: 0.7 });
    s += person(x(0.97), 292, C.lo, { walk: 24, dur: 14 }) + aodai(x(1.04), 294, C.white, { walk: -20, dur: 13 }) + person(x(1.15), 293, C.lt, { walk: 18, dur: 12, dog: true }) + person(x(1.2), 292, C.pinkC2, { s: 0.75 });
    s += at(x(1.06), 294, R(-7, -1, 14, 3, C.lp) + R(-7, 0.4, 14, 0.6, C.white, ' opacity=".7"'));
    // ---- 古城街上的機車 ----
    const len = x(0.86) - x(-0.36);
    s += run(x(-0.36), 296, scooter(C.ly, true, true), len, 40, -4) + run(x(-0.36), 296, scooter(C.lt, false), len, 36, -22) + run(x(0.86), 292, flip(scooter(C.lp, true)), -len, 38, -14) + run(x(0.86), 292, flip(bicycle(C.lp)), -len, 80, -30) + run(x(0.86), 292, flip(scooter(C.sky, false, true)), -len, 34, -30);
    return s;
  }

  function sky(id) {
    return `<defs><linearGradient id="dk${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.skyT}"/><stop offset=".5" stop-color="${C.skyM}"/><stop offset=".82" stop-color="${C.skyL}"/><stop offset="1" stop-color="${C.glow}"/></linearGradient>` +
      `<radialGradient id="dsun${id}"><stop offset="0" stop-color="#FCEBC8" stop-opacity=".9"/><stop offset="1" stop-color="#FCEBC8" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="dr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.river}"/><stop offset="1" stop-color="${C.river2}"/></linearGradient>` +
      `<linearGradient id="ds${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.sea3}"/><stop offset=".5" stop-color="${C.sea}"/><stop offset="1" stop-color="#BFE0E2"/></linearGradient></defs>` +
      R(0, 0, W, H, `url(#dk${id})`) +
      G(O(380, 146, 70, `url(#dsun${id})`) + O(380, 146, 16, '#F8E0B2'), '', 'p-sun') +
      G(cloudBlob(70, 56, 30, '#F6EEE2') + cloudBlob(290, 40, 24, '#F2ECE4'), '', 'p-drift') +
      G(cloudBlob(190, 88, 26, '#F6E8D4') + cloudBlob(440, 76, 22, '#F3E6D6'), '', 'p-drift2') +
      G(at(-30, 50, L(-70, 2, 0, 0, '#FFFFFF', 1.2, ' opacity=".5"') + P('M0 -1 L12 -1 L16 -3 L17 -2 L15 0 L17 2 L16 3 L12 1 L0 1 Q-2 0 0 -1 Z', C.white) + lit(O(3, 0, 0.7, C.red))), '', 'p-plane') +
      K.gull(120, 110, 0.7, 0) + K.gull(150, 100, 0.55, -1) +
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
      R(0, 0, W, H, '#7C6F9E', ' class="p-night p-n2"');
  }
  Illust.register('danang', '峴港・會安 古城山海', ['峴港', '岘港', '會安', '会安', 'da nang', 'danang', 'đà nẵng', 'hoi an', 'hoian', 'hội an', '巴拿山', 'ba na', '越南中部'], draw, { vb: `0 0 ${W} ${H}`, cls: 'paper' });
})();
