// 飛行護照分享圖：直式 9:16（1080×1920）點陣世界地圖＋儀表板
(function () {
  const W = 1080, H = 1920;
  const FONT = "'Huninn', 'PingFang TC', 'Noto Sans TC', 'Microsoft JhengHei', system-ui, sans-serif";
  const C = { ink: '#ffffff', sub: 'rgba(220,226,255,.72)', faint: 'rgba(220,226,255,.5)', panel: 'rgba(255,255,255,.07)', edge: 'rgba(255,255,255,.13)', track: 'rgba(255,255,255,.14)', pink: '#f0b7ae' };
  const EARTH = 40075, YEL = '#FCE395';

  // 時區 → 國家（畫國旗用）
  const TZ_CC = { 'Asia/Tokyo': 'JP', 'Asia/Shanghai': 'CN', 'Asia/Taipei': 'TW', 'Asia/Seoul': 'KR', 'Asia/Ho_Chi_Minh': 'VN', 'Asia/Bangkok': 'TH', 'Asia/Kuala_Lumpur': 'MY', 'Asia/Manila': 'PH', 'Asia/Kolkata': 'IN', 'Asia/Dubai': 'AE', 'Asia/Yangon': 'MM', 'Asia/Singapore': 'SG', 'Asia/Qatar': 'QA', 'Asia/Phnom_Penh': 'KH', 'Asia/Makassar': 'ID', 'Asia/Jakarta': 'ID', 'Asia/Macau': 'MO', 'Asia/Kathmandu': 'NP', 'Asia/Hong_Kong': 'HK', 'Asia/Colombo': 'LK', 'Asia/Vientiane': 'LA', 'Asia/Ulaanbaatar': 'MN', 'Asia/Doha': 'QA', 'Asia/Riyadh': 'SA', 'Asia/Jerusalem': 'IL', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD', 'Asia/Brunei': 'BN',
    'America/Los_Angeles': 'US', 'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Phoenix': 'US', 'America/Anchorage': 'US', 'Pacific/Honolulu': 'US', 'Pacific/Guam': 'GU', 'America/Vancouver': 'CA', 'America/Toronto': 'CA', 'America/Sao_Paulo': 'BR', 'America/Mexico_City': 'MX', 'America/Lima': 'PE', 'America/Bogota': 'CO', 'America/Santiago': 'CL', 'America/Argentina/Buenos_Aires': 'AR',
    'Europe/Rome': 'IT', 'Europe/Paris': 'FR', 'Europe/London': 'GB', 'Europe/Berlin': 'DE', 'Europe/Zurich': 'CH', 'Europe/Madrid': 'ES', 'Europe/Vienna': 'AT', 'Europe/Stockholm': 'SE', 'Europe/Prague': 'CZ', 'Europe/Oslo': 'NO', 'Europe/Lisbon': 'PT', 'Europe/Istanbul': 'TR', 'Europe/Helsinki': 'FI', 'Europe/Dublin': 'IE', 'Europe/Copenhagen': 'DK', 'Europe/Budapest': 'HU', 'Europe/Brussels': 'BE', 'Europe/Athens': 'GR', 'Europe/Amsterdam': 'NL', 'Europe/Warsaw': 'PL', 'Europe/Moscow': 'RU', 'Atlantic/Reykjavik': 'IS',
    'Australia/Brisbane': 'AU', 'Australia/Sydney': 'AU', 'Australia/Perth': 'AU', 'Australia/Melbourne': 'AU', 'Australia/Adelaide': 'AU', 'Australia/Darwin': 'AU', 'Pacific/Auckland': 'NZ', 'Pacific/Palau': 'PW', 'Indian/Maldives': 'MV', 'Africa/Cairo': 'EG', 'Africa/Johannesburg': 'ZA', 'Africa/Nairobi': 'KE', 'Africa/Casablanca': 'MA' };
  const portOf = (c) => (window.AIRPORTS && window.AIRPORTS[c]) || (window.Store && Store.state && Store.state.airports && Store.state.airports[c]) || null;
  const ccOf = (c) => { const a = portOf(c); return a && a.tz ? TZ_CC[a.tz] || null : null; };
  const flagEmoji = (cc) => String.fromCodePoint(...[...cc].map((ch) => 0x1f1e6 + ch.charCodeAt(0) - 65));
  let emojiOK = null;
  function canEmojiFlag() {
    if (emojiOK != null) return emojiOK;
    const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
    x.font = '28px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textBaseline = 'middle'; x.fillText(flagEmoji('JP'), 0, 16);
    const d = x.getImageData(0, 0, 32, 32).data; let red = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] > 150 && d[i + 1] < 90 && d[i + 2] < 110) red++;
    return (emojiOK = red > 4);
  }
  // 航空公司 logo：讀不到（或不允許跨網域）就畫成和 App 一樣的色塊
  const AL_COLOR = { CI: '#d98b9c', BR: '#7fa391', JX: '#b49a6c', IT: '#e3b25f', JL: '#d0766c', NH: '#6e88b5', MM: '#c98bb7', KE: '#7fa9c9', OZ: '#9b8f84', CX: '#5f9a91', SQ: '#b39b6e', TG: '#9a7fb5', '7C': '#e29a5f' };
  // 圓形國旗：flag-icons（MIT）的 1x1 SVG，同網域載入才不會污染 canvas
  function loadFlag(cc) {
    return new Promise((res) => {
      const im = new Image(); const t = setTimeout(() => res(null), 4000);
      im.onload = () => { clearTimeout(t); res(im); }; im.onerror = () => { clearTimeout(t); res(null); };
      im.src = (window.TABI_ASSET_BASE || '') + 'img/flags/' + cc.toLowerCase() + '.svg';
    });
  }
  // 自備圓形 logo 的航空公司（img/airlines/），其他再試 gstatic
  const LOCAL_LOGO = new Set(['BR', 'JX', 'CI', 'CX', 'BA', 'IT', 'JL', 'VJ', 'OZ', 'AM']);
  function loadLogo(code) {
    return new Promise((res) => {
      const img = new Image(); const local = LOCAL_LOGO.has(code); if (!local) img.crossOrigin = 'anonymous';
      const t = setTimeout(() => res(null), 4000);
      img.onload = () => { clearTimeout(t); res(img); }; img.onerror = () => { clearTimeout(t); res(null); };
      img.src = local ? `${window.TABI_ASSET_BASE || ''}img/airlines/${code}.png` : `https://www.gstatic.com/flights/airline_logos/70px/${code}.png`;
      img._full = local;
    });
  }
  // 小圓章堆疊：最多 max 個，超過的寫「+N」
  function stack(ctx, items, x, cy, r, max, drawOne) {
    const show = items.slice(0, max), stepX = r * 1.5;
    show.forEach((it, i) => {
      const cx = x + r + i * stepX;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r + 2.5, 0, Math.PI * 2); ctx.fillStyle = '#2b3a84'; ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); drawOne(it, cx, cy, r); ctx.restore();
    });
    if (items.length > max) text(ctx, `+${items.length - max}`, x + r * 2 + (show.length - 1) * stepX + 7, cy + 7, 18, C.sub);
  }

  function loadWorld() {
    if (window.WORLD_MAP) return Promise.resolve();
    return new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = (window.TABI_ASSET_BASE || '') + 'js/world.js' + (window.APP_VERSION ? '?v=' + window.APP_VERSION : '');
      sc.onload = res; sc.onerror = () => rej(new Error('無法載入世界地圖'));
      document.head.appendChild(sc);
    });
  }
  function polys() {
    const M = window.WORLD_MAP, k = M.s;
    return M.p.map((rings) => rings.map((r) => { const a = []; let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; a.push([x / k, y / k]); } return a; }));
  }

  // 地圖投影：經度 -20 → 340（歐洲在左、美洲在右，亞洲在中間），緯度 82 → -56
  const LON0 = -20, LAT_T = 82, LAT_B = -56;
  const normLon = (lon) => { let l = lon; while (l < LON0) l += 360; while (l >= LON0 + 360) l -= 360; return l; };

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function panel(ctx, x, y, w, h, r = 28) { rr(ctx, x, y, w, h, r); ctx.fillStyle = C.panel; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = C.edge; ctx.stroke(); }
  function text(ctx, s, x, y, size, color = C.ink, align = 'left', weight = '', spacing = 0) {
    ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
    ctx.fillText(s, x, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.font = `${weight} ${size}px ${FONT}`;
    return ctx.measureText(s).width + (spacing ? spacing * s.length : 0);
  }
  function fit(ctx, s, max, size) { ctx.font = `${size}px ${FONT}`; let t = s; while (t.length > 1 && ctx.measureText(t).width > max) t = t.slice(0, -1); return t === s ? s : t.slice(0, -1) + '…'; }
  const fmtNum = (n) => Math.round(n).toLocaleString('en-US');
  function fmtLong(min) { const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60; return d ? `${d}d ${h}h` : `${h}h ${m}m`; }

  // SVG 印章畫進 canvas
  function svgImg(svg, color) {
    return new Promise((res) => {
      const s = svg.replace(/currentColor/g, color).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
      const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    });
  }

  function drawMap(ctx, box, flights) {
    const { x, y, w, h } = box;
    const px = (lon) => x + (normLon(lon) - LON0) / 360 * w;
    const py = (lat) => y + (LAT_T - lat) / (LAT_T - LAT_B) * h;
    // 先把陸地畫在暫存畫布，再用格點取樣成點陣
    const off = document.createElement('canvas'); off.width = w; off.height = h;
    const o = off.getContext('2d'); o.fillStyle = '#000';
    polys().forEach((rings) => [0, 360, -360].forEach((sh) => {
      o.beginPath();
      rings.forEach((r) => {
        let prev = null;
        r.forEach(([lon, lat], i) => {
          let L = normLon(lon) + sh;
          if (prev != null) { while (L - prev > 180) L -= 360; while (L - prev < -180) L += 360; }
          prev = L;
          const X = (L - LON0) / 360 * w, Y = (LAT_T - lat) / (LAT_T - LAT_B) * h;
          i ? o.lineTo(X, Y) : o.moveTo(X, Y);
        });
        o.closePath();
      });
      o.fill('evenodd');
    }));
    const data = o.getImageData(0, 0, w, h).data;
    // 航線與機場
    const seen = new Map(), ports = new Map();
    flights.forEach((f) => {
      const i = Flights.info(f); if (!i.A || !i.B || i.A.lat == null || i.B.lat == null) return;
      [[f.from, i.A], [f.to, i.B]].forEach(([c, a]) => { if (!ports.has(c)) ports.set(c, { n: 0, a }); });
    });
    const hot = [...ports.values()].map((p) => [px(p.a.lon) - x, py(p.a.lat) - y]);
    // 點陣陸地：去過的城市附近亮成淡黃色
    const step = 11, rad = 3.1;
    for (let yy = step / 2; yy < h; yy += step) {
      for (let xx = step / 2; xx < w; xx += step) {
        if (data[((yy | 0) * w + (xx | 0)) * 4 + 3] <= 100) continue;
        const near = hot.some(([hx, hy]) => (hx - xx) ** 2 + (hy - yy) ** 2 < 17 * 17);
        ctx.fillStyle = near ? 'rgba(252,227,149,.95)' : 'rgba(255,255,255,.42)';
        ctx.beginPath(); ctx.arc(x + xx, y + yy, near ? rad + 0.6 : rad, 0, Math.PI * 2); ctx.fill();
      }
    }
    ports.clear();
    flights.forEach((f) => {
      const i = Flights.info(f); if (!i.A || !i.B || i.A.lat == null || i.B.lat == null) return;
      const k = [f.from, f.to].sort().join('-'); seen.set(k, (seen.get(k) || 0) + 1);
      [[f.from, i.A], [f.to, i.B]].forEach(([c, a]) => { const p = ports.get(c) || { n: 0, a }; p.n++; ports.set(c, p); });
    });
    ctx.lineCap = 'round';
    seen.forEach((n, k) => {
      const [a, b] = k.split('-').map((c) => ports.get(c).a);
      let x1 = px(a.lon), x2 = px(b.lon); const y1 = py(a.lat), y2 = py(b.lat);
      const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); if (d < 2) return;
      const lift = Math.min(160, d * 0.28);
      const cx = (x1 + x2) / 2 + dy / d * lift * (dx > 0 ? 1 : -1) * 0.25, cy = (y1 + y2) / 2 - lift;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2);
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.min(4.5, 1.8 + n * 0.35); ctx.stroke();
    });
    // 機場：亮點＋光暈，前幾名標上代碼
    const top = [...ports.entries()].sort((p, q) => q[1].n - p[1].n);
    top.forEach(([c, p], idx) => {
      const X = px(p.a.lon), Y = py(p.a.lat);
      const g = ctx.createRadialGradient(X, Y, 0, X, Y, 22); g.addColorStop(0, 'rgba(252,227,149,.5)'); g.addColorStop(1, 'rgba(252,227,149,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = YEL; ctx.beginPath(); ctx.arc(X, Y, idx < 5 ? 9 : 6.5, 0, Math.PI * 2); ctx.fill();
    });
    // 前 4 名：引線＋標籤（像資訊圖的註解）
    // 亞洲的機場：標籤排成一列放在太平洋上，依緯度由北到南，引線不交叉；其他地區找附近空位
    const LW = 120, LH = 64, dots = top.map(([, p]) => ({ X: px(p.a.lon), Y: py(p.a.lat) }));
    const placed = [];
    const free = (bx, by) => bx >= x && bx + LW <= x + w && by >= y && by + LH <= y + h
      && placed.every((q) => bx + LW < q.x || bx > q.x + LW || by + LH < q.y || by > q.y + LH)
      && dots.every((d) => d.X < bx - 12 || d.X > bx + LW + 12 || d.Y < by - 12 || d.Y > by + LH + 12);
    const label = (c, n, X, Y, bx, by, right) => {
      placed.push({ x: bx, y: by });
      const ax = right ? bx - 6 : bx + LW + 6, ay = by + 26;
      ctx.beginPath(); ctx.moveTo(X, Y); ctx.bezierCurveTo((X + ax) / 2, Y, (X + ax) / 2, ay, ax, ay);
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ax, ay, 4, 0, Math.PI * 2); ctx.fill();
      const tx = right ? bx + 6 : bx + LW - 6, al = right ? 'left' : 'right';
      text(ctx, c, tx, by + 36, 30, '#fff', al, '700', 2);
      text(ctx, `${n} 次`, tx, by + 64, 20, C.sub, al);
    };
    const four = top.slice(0, 4).map(([c, p]) => ({ c, n: p.n, X: px(p.a.lon), Y: py(p.a.lat) }));
    const asia = four.filter((q) => q.X > x + w * 0.28 && q.X < x + w * 0.56).sort((p1, p2) => p1.Y - p2.Y);
    const colX = x + w * 0.6, gapY = Math.min(84, (h - 40) / Math.max(1, asia.length));
    const y0 = Math.max(y + 20, Math.min(y + h - 20 - gapY * asia.length, asia.reduce((t, q) => t + q.Y, 0) / Math.max(1, asia.length) - gapY * asia.length / 2));
    asia.forEach((q, i) => label(q.c, q.n, q.X, q.Y, colX, y0 + i * gapY, true));
    four.filter((q) => !asia.includes(q)).forEach((q) => {
      const cand = [[70, 60], [-70 - LW, 60], [70, -60 - LH], [-70 - LW, -60 - LH], [110, 130], [-110 - LW, 130], [150, -20], [-150 - LW, -20], [200, 90], [-200 - LW, 90]];
      const hit = cand.find(([dx, dy]) => free(q.X + dx, q.Y + dy)); if (hit) label(q.c, q.n, q.X, q.Y, q.X + hit[0], q.Y + hit[1], hit[0] > 0);
    });
  }

  function ring(ctx, cx, cy, r, frac, lw, color, track) {
    ctx.lineCap = 'round'; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = track; ctx.stroke();
    if (frac > 0) { ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, frac)); ctx.strokeStyle = color; ctx.stroke(); }
  }
  function donut(ctx, cx, cy, r, segs, lw) {
    const tot = segs.reduce((a, s) => a + s.v, 0);
    ctx.lineWidth = lw; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.strokeStyle = C.track; ctx.stroke();
    if (!tot) return;
    let a0 = -Math.PI / 2; const gap = segs.filter((s) => s.v).length > 1 ? 0.05 : 0;
    segs.forEach((s) => { if (!s.v) return; const a1 = a0 + Math.PI * 2 * s.v / tot; ctx.beginPath(); ctx.arc(cx, cy, r, a0 + gap / 2, a1 - gap / 2); ctx.strokeStyle = s.c; ctx.stroke(); a0 = a1; });
  }

  async function render({ flights, year, range }) {
    // range = [起年, 迄年]：自選區間，圖表跟全部時間一樣按年份畫
    if (range && range[0] === range[1]) { year = String(range[0]); range = null; }
    const byYear = year === 'all' || !!range;
    await loadWorld();
    try { await Promise.all([document.fonts.load(`40px Huninn`, '飛行護照ABC0123'), document.fonts.ready]); } catch (e) {}
    const st = Flights.stats(flights);
    const flagList = [...new Set(Object.entries(st.airportCount).sort((a, b) => b[1] - a[1]).map(([c]) => ccOf(c)).filter(Boolean))];
    const alCodes = Object.entries(flights.reduce((o, f) => { if (f.airline) o[f.airline] = (o[f.airline] || 0) + 1; return o; }, {})).sort((a, b) => b[1] - a[1]).map(([c]) => c);
    const flagImgs = Object.fromEntries(await Promise.all(flagList.slice(0, 4).map(async (cc) => [cc, await loadFlag(cc)])));
    const alList = await Promise.all(alCodes.slice(0, 5).map(async (c) => [c, await loadLogo(c)])); alCodes.slice(5).forEach((c) => alList.push([c, null]));
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    // 背景：護照深藍
    const bg = ctx.createLinearGradient(0, 0, W * 0.4, H); bg.addColorStop(0, '#1d2257'); bg.addColorStop(0.55, '#252f78'); bg.addColorStop(1, '#3d58a0');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W, H, 0, W, H, W * 1.1); glow.addColorStop(0, 'rgba(95,121,180,.55)'); glow.addColorStop(1, 'rgba(95,121,180,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

    const M = 64; // 左右邊界
    // 標題
    text(ctx, 'TABI NOTE ・ FLIGHT PASSPORT', M, 118, 24, C.sub, 'left', '', 6);
    text(ctx, `${range ? `${range[0]}–${range[1]}` : year === 'all' ? 'ALL-TIME' : year} 飛行護照`, M, 196, 64, '#fff', 'left', '', 4);
    const years = flights.map((f) => f.date.slice(0, 4)).sort();
    const span = range ? `${range[0]} — ${range[1]}` : year === 'all' ? (years.length ? `${years[0]} — ${years[years.length - 1]}` : '') : `${year}.01 — ${year}.12`;
    text(ctx, `PASSPORT ・ 護照 ・ パスポート   ${span}`, M, 246, 24, C.faint, 'left', '', 3);
    if (window.Stamps) {
      const img = await svgImg(Stamps.circle({ code: st.topAirport ? st.topAirport[0] : '✈', date: range ? `${range[0]}–${range[1]}` : year === 'all' ? (years.length ? 'SINCE ' + years[0] : '') : 'YEAR ' + year }), '#ffffff');
      if (img) { ctx.save(); ctx.globalAlpha = 0.2; ctx.translate(W - 150, 150); ctx.rotate(0.24); ctx.drawImage(img, -105, -105, 210, 210); ctx.restore(); }
    }

    // 地圖
    drawMap(ctx, { x: 24, y: 268, w: W - 48, h: 368 }, flights);

    // 總距離：環形＋大數字
    const lp = st.distance / EARTH, done = Math.floor(lp);
    let Y = 652;
    panel(ctx, M, Y, W - M * 2, 196);
    ring(ctx, M + 112, Y + 98, 66, lp - done, 16, '#fff', C.track);
    text(ctx, lp.toFixed(1), M + 112, Y + 110, 40, '#fff', 'center');
    text(ctx, '圈', M + 112, Y + 140, 20, C.sub, 'center');
    text(ctx, 'DISTANCE 總距離', M + 222, Y + 58, 22, C.sub, 'left', '', 3);
    const kw = text(ctx, fmtNum(st.distance), M + 222, Y + 130, 70, '#fff');
    text(ctx, 'km', M + 232 + kw, Y + 130, 30, '#fff');
    text(ctx, `繞地球 ${lp.toFixed(2)} 圈 ・ 距第 ${done + 1} 圈還差 ${fmtNum((done + 1) * EARTH - st.distance)} km`, M + 222, Y + 170, 21, C.sub);

    // 四格數字
    Y += 216;
    const gw = (W - M * 2 - 20 * 3) / 4;
    [['FLIGHTS', '航班', String(st.count), `長程 ${st.longHaul}`], ['TIME', '飛行時間', fmtLong(st.minutes), st.count ? `平均 ${fmtLong(Math.round(st.minutes / st.count))}` : ''], ['AIRPORTS', '機場', String(st.airports.size), ''], ['AIRLINES', '航空公司', String(st.airlines.size), '']].forEach(([en, zh, v, s2], i) => {
      const x = M + i * (gw + 20);
      panel(ctx, x, Y, gw, 176, 24);
      text(ctx, en, x + 22, Y + 40, 18, C.sub, 'left', '', 3);
      text(ctx, zh, x + 22, Y + 66, 18, C.faint);
      text(ctx, v, x + 22, Y + 118, v.length > 5 ? 40 : 48, '#fff');
      if (s2) text(ctx, s2, x + 22, Y + 150, 18, C.sub);
      if (i === 2) stack(ctx, flagList, x + 20, Y + 144, 15, 4, (cc, cx, cy, r) => {
        const im = flagImgs[cc];
        if (im) { ctx.drawImage(im, cx - r, cy - r, r * 2, r * 2); ctx.beginPath(); ctx.arc(cx, cy, r - 0.6, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.2; ctx.stroke(); }
        else if (canEmojiFlag()) { ctx.fillStyle = '#fff'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.font = `${r * 2.6}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(flagEmoji(cc), cx, cy + r * 0.12); }
        else { ctx.fillStyle = '#e2eaf3'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); text(ctx, cc, cx, cy + 5, 12, '#2d3a4b', 'center', '700'); }
      });
      if (i === 3) stack(ctx, alList, x + 20, Y + 144, 15, 4, ([code, img], cx, cy, r) => {
        if (img && img._full) ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
        else if (img) { ctx.fillStyle = '#fff'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.drawImage(img, cx - r * 0.82, cy - r * 0.82, r * 1.64, r * 1.64); }
        else { ctx.fillStyle = AL_COLOR[code] || '#a9b8c9'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); text(ctx, code, cx, cy + 4.5, 11.5, '#fff', 'center', '700', -0.5); }
      });
    });

    // 每年／每月航班直條
    Y += 196;
    panel(ctx, M, Y, W - M * 2, 252);
    let rows;
    if (byYear) {
      const ys = flights.map((f) => +f.date.slice(0, 4)); const lo = range ? +range[0] : Math.min(...ys), hi = range ? +range[1] : Math.max(...ys); rows = [];
      if (ys.length) for (let yy = lo; yy <= hi; yy++) rows.push([`'${String(yy).slice(2)}`, flights.filter((f) => +f.date.slice(0, 4) === yy).length]);
    } else rows = Array.from({ length: 12 }, (_, i) => [String(i + 1), flights.filter((f) => +f.date.slice(5, 7) === i + 1).length]);
    text(ctx, byYear ? 'BY YEAR 每年航班' : 'BY MONTH 每月航班', M + 28, Y + 46, 20, C.sub, 'left', '', 3);
    text(ctx, `${flights.length} 班`, W - M - 28, Y + 46, 20, C.sub, 'right');
    const max = Math.max(1, ...rows.map((r) => r[1])), cw = (W - M * 2 - 56) / Math.max(1, rows.length), base = Y + 202, ch = 112;
    rows.forEach(([k, v], i) => {
      const cx = M + 28 + cw * i + cw / 2, bw = Math.min(40, cw * 0.62), bh = v ? Math.max(6, v / max * ch) : 3;
      rr(ctx, cx - bw / 2, base - bh, bw, bh, [8, 8, 0, 0]); ctx.fillStyle = v ? '#fff' : 'rgba(255,255,255,.2)'; ctx.fill();
      const fs = cw < 40 ? 16 : 18; // 年份很多時字縮小，太擠就隔一個標一次
      if (v) text(ctx, String(v), cx, base - bh - 9, cw < 40 ? 17 : 19, C.sub, 'center');
      if (cw >= 30 || i % 2 === (rows.length - 1) % 2) text(ctx, k, cx, base + 32, fs, C.faint, 'center');
    });
    ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(M + 28, base + 1, W - M * 2 - 56, 2);

    // 準點率＋延誤
    Y += 272;
    const hw = (W - M * 2 - 20) / 2, PH = 222;
    panel(ctx, M, Y, hw, PH);
    const otpN = st.early + st.onTime + st.delayed;
    text(ctx, 'ON-TIME 準點率', M + 28, Y + 46, 18, C.sub, 'left', '', 2);
    donut(ctx, M + 100, Y + 132, 54, [{ v: st.onTime, c: '#fff' }, { v: st.early, c: 'rgba(255,255,255,.5)' }, { v: st.delayed, c: C.pink }], 16);
    text(ctx, otpN ? Math.round((st.onTime + st.early) / otpN * 100) + '%' : '—', M + 100, Y + 143, 30, '#fff', 'center');
    [['準時', st.onTime, '#fff'], ['提早', st.early, 'rgba(255,255,255,.5)'], ['延誤', st.delayed, C.pink]].forEach(([l, v, c], i) => {
      const yy = Y + 98 + i * 44; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(M + 196, yy - 7, 7, 0, Math.PI * 2); ctx.fill();
      text(ctx, l, M + 212, yy, 21, C.sub); text(ctx, String(v), M + hw - 28, yy, 26, '#fff', 'right');
    });
    const dx = M + hw + 20;
    panel(ctx, dx, Y, hw, PH);
    text(ctx, 'DELAY 延誤', dx + 28, Y + 46, 18, C.sub, 'left', '', 2);
    const dh = st.lateMin >= 600 ? String(Math.round(st.lateMin / 60)) : String(+(st.lateMin / 60).toFixed(1));
    const dw = text(ctx, dh, dx + 28, Y + 128, 76, '#fff');
    text(ctx, '小時耗在延誤上', dx + 40 + dw, Y + 128, 22, '#fff');
    text(ctx, st.lateN ? `晚到 ${st.lateN} 班・累計 ${fmtLong(st.lateMin)}` : '還沒有延誤紀錄', dx + 28, Y + 178, 20, C.pink);

    // 紀錄榜：翻牌風格
    Y += PH + 20;
    const RH = 274;
    panel(ctx, M, Y, W - M * 2, RH);
    text(ctx, 'MY RECORDS', M + 28, Y + 46, 20, C.sub, 'left', '', 5);
    const recs = [
      ['常去機場', st.topAirport ? st.topAirport[0] : '', st.topAirport ? `${st.topAirport[1]} 次` : '—'],
      ['最長航程', st.longest ? `${st.longest.f.from}>${st.longest.f.to}` : '', st.longest ? `${fmtNum(st.longest.d)} km` : '—'],
      ['常飛航線', st.topRoute ? st.topRoute[0].replace(' → ', '>') : '', st.topRoute ? `${st.topRoute[1]} 次` : '—'],
      ['常搭機型', '', st.topAircraft ? `${st.topAircraft[0]}・${st.topAircraft[1]} 班` : '—'],
    ];
    recs.forEach(([l, code, v], i) => {
      const yy = Y + 66 + i * 50;
      if (i) { ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(M + 28, yy - 7, W - M * 2 - 56, 2); }
      text(ctx, l, M + 28, yy + 28, 21, C.sub);
      if (code) {
        [...code.toUpperCase().slice(0, 7)].forEach((c, j) => {
          const tx = M + 160 + j * 36;
          rr(ctx, tx, yy, 31, 38, 5); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(tx, yy + 18, 31, 1.5);
          text(ctx, c === '>' ? '→' : c, tx + 15.5, yy + 29, 23, '#fff', 'center', '700');
        });
        text(ctx, v, W - M - 28, yy + 28, 24, '#fff', 'right');
      } else text(ctx, fit(ctx, v, W - M * 2 - 220, 24), M + 160, yy + 28, 24, '#fff');
    });

    // 頁尾
    text(ctx, '旅帖 TABI NOTE', W - M, H - 44, 22, C.sub, 'right', '', 4);
    return cv;
  }

  window.Poster = { render };
})();
