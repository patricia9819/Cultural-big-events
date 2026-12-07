/* 旅帖 TABI NOTE ── 行程地圖
   電腦版的「每日行程」右邊固定一張地圖（手機版按「地圖」開啟）：
   1. 依順序標出當天每個行程（編號圖釘，顏色代表類別），可切換成「全部天數」
   2. 依交通方式畫出點和點之間的連線：走路、計程車、單車沿實際道路；電車、巴士有 Google 路線就沿路線，沒有就畫直線；飛機畫弧線
   3. 搜尋景點（有 Google 地圖金鑰時用 Google，沒有或不能用時改用 OpenStreetMap），一鍵加入行程
   4. 找不到位置的行程可以在地圖上點一下放位置；圖釘也可以拖曳微調
   座標記在行程的 it.geo（和交通時間估算共用），道路路線另外快取在這台裝置。 */
(function () {
  if (!window.L) return;
  const H = {}; // app.js 提供：esc, icon, itemCat, TRANSPORT, toast, fmtTravel, gmapSearch, focusItem, editItem, addPlace
  const NOMI = 'https://nominatim.openstreetmap.org';
  const OSRM = { walk: 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/', car: 'https://routing.openstreetmap.de/routed-car/route/v1/driving/', bike: 'https://routing.openstreetmap.de/routed-bike/route/v1/driving/' };
  const key = () => (Store.state.settings || {}).gmapKey || '';
  const ro = () => !!window.TABI_READONLY;

  // ---------- 小工具 ----------
  async function getJson(url, opt = {}, ms = 10000) {
    const ac = new AbortController(); const h = setTimeout(() => ac.abort(), ms);
    try { const r = await fetch(url, Object.assign({ signal: ac.signal }, opt)); const j = await r.json().catch(() => null); if (!r.ok) throw Object.assign(new Error((j && j.error && j.error.message) || 'HTTP ' + r.status), { status: r.status }); return j; } finally { clearTimeout(h); }
  }
  let lastNomi = 0, nomiQ = Promise.resolve();
  function nomi(fn) { // Nominatim 規定每秒最多一次
    const p = nomiQ.then(async () => { const gap = Date.now() - lastNomi; if (gap < 1100) await new Promise((r) => setTimeout(r, 1100 - gap)); lastNomi = Date.now(); return fn(); });
    nomiQ = p.catch(() => {}); return p;
  }
  function decode(str) { // Google／OSRM 的 encoded polyline（精度 5）
    const pts = []; let i = 0, lat = 0, lng = 0;
    while (i < str.length) {
      for (const k of [0, 1]) {
        let b, s = 0, r = 0;
        do { b = str.charCodeAt(i++) - 63; r |= (b & 31) << s; s += 5; } while (b >= 32);
        const d = r & 1 ? ~(r >> 1) : r >> 1;
        if (k) lng += d; else lat += d;
      }
      pts.push([lat / 1e5, lng / 1e5]);
    }
    return pts;
  }
  const qOf = (it) => String(it.place || it.title || '').trim();
  const has = (g) => g && g.lat != null && g.lon != null;
  const geoOf = (it) => (it.geo && it.geo.q === qOf(it) && has(it.geo) && !(it.geo.g && it.geo.at && Date.now() - it.geo.at > 30 * 864e5) ? it.geo : null);
  const TZ_REGION = { 'Asia/Tokyo': 'JP', 'Asia/Seoul': 'KR', 'Asia/Taipei': 'TW', 'Asia/Hong_Kong': 'HK', 'Asia/Bangkok': 'TH', 'Asia/Singapore': 'SG', 'Europe/London': 'GB', 'Europe/Paris': 'FR', 'Europe/Berlin': 'DE', 'Europe/Zurich': 'CH', 'Europe/Amsterdam': 'NL', 'Europe/Rome': 'IT', 'Europe/Madrid': 'ES', 'America/New_York': 'US', 'America/Los_Angeles': 'US' };

  // ---------- Google Places（新版）：只請求必要欄位 ----------
  // 費用最省的組合：
  //  搜尋：Autocomplete（帶 session token）→ 點選結果才查 Place Details（只要 location／地址＝Essentials）
  //  行程定位：Text Search 只要 places.id（IDs Only，免費）→ Place Details 只要 location（Essentials）
  //  評分、營業時間（Enterprise）只在按「查看評分與營業時間」時才查，不存起來
  // 依 Google 條款：place ID 可以長期保存；座標最多保存 30 天，到期用 place ID 重新查
  const GEO_TTL = 30 * 864e5;
  let gBroken = ''; // 金鑰不能用 Places 時記下原因，這次開啟期間改用 OpenStreetMap
  const gOk = (sku, essential) => key() && !gBroken && (!window.GUsage || GUsage.can(sku, essential));
  const gHit = (sku) => { if (window.GUsage) GUsage.hit(sku); };
  async function gFetch(url, opt, mask, sku) {
    const headers = Object.assign({ 'X-Goog-Api-Key': key(), 'X-Goog-FieldMask': mask }, opt.body ? { 'Content-Type': 'application/json' } : {});
    try { return await getJson(url, Object.assign({}, opt, { headers })); } catch (e) {
      if (e.status === 403 || e.status === 401 || (e.status === 400 && /API key|PERMISSION|not been used|disabled|billing/i.test(e.message))) gBroken = e.message;
      throw e;
    } finally { gHit(sku); } // 送出就算一次（保守計算）
  }
  const bias = (c, r = 30000) => (c ? { circle: { center: { latitude: c.lat, longitude: c.lon }, radius: r } } : undefined);
  const newToken = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  let session = newToken();
  const acMemo = new Map(); // 同一個關鍵字、同一區域，這次開啟期間不重查
  async function gAutocomplete(q, c) {
    const mk = `${q}|${c ? c.lat.toFixed(2) + ',' + c.lon.toFixed(2) : ''}`;
    if (acMemo.has(mk)) return acMemo.get(mk);
    const body = { input: q, sessionToken: session, languageCode: 'zh-TW', locationBias: bias(c) };
    if (c && TZ_REGION[c.tz]) body.regionCode = TZ_REGION[c.tz];
    const j = await gFetch('https://places.googleapis.com/v1/places:autocomplete', { method: 'POST', body: JSON.stringify(body) }, 'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat', 'autocomplete');
    const list = ((j && j.suggestions) || []).map((x) => x.placePrediction).filter(Boolean).map((p) => ({
      id: p.placeId, name: (p.structuredFormat && p.structuredFormat.mainText && p.structuredFormat.mainText.text) || '', addr: (p.structuredFormat && p.structuredFormat.secondaryText && p.structuredFormat.secondaryText.text) || '', src: 'g',
    })).filter((p) => p.id && p.name);
    acMemo.set(mk, list);
    return list;
  }
  const detMemo = new Map(); // place ID → 座標（記憶體）
  async function gLocation(id, essential, withSession) {
    if (detMemo.has(id)) return detMemo.get(id);
    if (!gOk('details', essential)) return null;
    const j = await gFetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=zh-TW${withSession ? '&sessionToken=' + encodeURIComponent(session) : ''}`, {}, 'location,shortFormattedAddress', 'details');
    if (withSession) session = newToken(); // Place Details 結束這次搜尋工作階段
    const r = j && j.location ? { lat: j.location.latitude, lon: j.location.longitude, addr: j.shortFormattedAddress || '' } : null;
    detMemo.set(id, r);
    return r;
  }
  const plusMemo = new Map();
  async function gPlus(id) { // 按了才查：評分、營業時間（Enterprise），只顯示不儲存
    if (plusMemo.has(id)) return plusMemo.get(id);
    if (!gOk('detailsPlus', true)) return null;
    const j = await gFetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(id)}?languageCode=zh-TW`, {}, 'rating,userRatingCount,regularOpeningHours.weekdayDescriptions', 'detailsPlus');
    const r = { rating: j && j.rating, n: j && j.userRatingCount, hours: (j && j.regularOpeningHours && j.regularOpeningHours.weekdayDescriptions) || [] };
    plusMemo.set(id, r);
    return r;
  }
  async function gFindId(q, c) { // Text Search（IDs Only）：免費
    if (!gOk('textId', false)) return null;
    const body = { textQuery: q, languageCode: 'zh-TW', pageSize: 1, locationBias: bias(c, 50000) };
    if (c && TZ_REGION[c.tz]) body.regionCode = TZ_REGION[c.tz];
    const j = await gFetch('https://places.googleapis.com/v1/places:searchText', { method: 'POST', body: JSON.stringify(body) }, 'places.id', 'textId');
    return (j && j.places && j.places[0] && j.places[0].id) || '';
  }
  async function oSearch(q, center, max = 8) { // OpenStreetMap：只在按 Enter 時查（Nominatim 不允許邊打邊查）
    let url = `${NOMI}/search?format=jsonv2&limit=${max}&accept-language=zh-TW,zh,ja,en&q=${encodeURIComponent(q)}`;
    if (center) url += `&viewbox=${center.lon - 0.6},${center.lat + 0.6},${center.lon + 0.6},${center.lat - 0.6}&bounded=0`;
    const j = await nomi(() => getJson(url));
    return (j || []).map((x) => ({ name: x.name || String(x.display_name).split(',')[0], addr: String(x.display_name).split(',').slice(0, 4).join(','), full: x.display_name, lat: +x.lat, lon: +x.lon, type: x.type, src: 'o' }));
  }
  async function reverse(lat, lon) {
    try {
      const j = await nomi(() => getJson(`${NOMI}/reverse?format=jsonv2&zoom=18&accept-language=zh-TW,zh,ja,en&lat=${lat}&lon=${lon}`));
      if (!j) return null;
      return { name: j.name || String(j.display_name || '').split(',')[0] || '地圖上的位置', addr: String(j.display_name || '').split(',').slice(0, 4).join(','), full: j.display_name || '', lat, lon, src: 'o' };
    } catch (e) { return null; }
  }

  // ---------- 行程座標 ----------
  const expired = (g) => g && g.g && (!g.at || Date.now() - g.at > GEO_TTL);
  const tried = new Set(); // 這次開啟期間已經查過（含失敗）的地點，不重試
  // 要不要（再）找這個地點的位置：
  //  沒有座標 → 找；以前只用 OpenStreetMap 找過的座標（常常不準，尤其中文地名）→ Google 能用時升級一次
  function needsLocate(it) {
    const q = qOf(it); if (!q || tried.has(it.id + '|' + q)) return false;
    const gAvail = !!key() && !gBroken;
    const g = geoOf(it);
    if (g) return gAvail && !g.g && !g.manual && !g.gtry;
    const o = it.geo && it.geo.q === q ? it.geo : null;
    if (o && o.nf && !o.pid && (o.g || !gAvail)) return false; // 以前找過、找不到
    return true;
  }
  async function locate(it, center) {
    if (!needsLocate(it)) return geoOf(it);
    const q = qOf(it);
    tried.add(it.id + '|' + q);
    const g0 = geoOf(it);
    const old = it.geo && it.geo.q === q ? it.geo : null;
    let pid = (old && old.pid) || null, gTried = false;
    try {
      if (!pid && gOk('textId', false)) { pid = await gFindId(q, center); gTried = true; }
      if (pid) {
        const loc = await gLocation(pid, false); // 額度用完會回傳 null
        if (loc && (!center || U.haversineKm(center, loc) < 400)) { it.geo = { q, pid, lat: loc.lat, lon: loc.lon, g: 1, at: Date.now() }; return it.geo; }
        if (loc) pid = null; // 找到的是別處的同名地點
      }
    } catch (e) { gTried = false; /* 失敗不重試，改用 OpenStreetMap */ }
    if (g0) { if (gTried) g0.gtry = 1; return g0; } // Google 找不到：保留原本的座標
    if (!window.RouteEst) return null;
    delete it.geo;
    const r = await RouteEst.locate(it, center).catch(() => null);
    if (it.geo) { if (pid) it.geo.pid = pid; if (!r) { it.geo.nf = 1; if (gTried) it.geo.g = 1; } }
    return r;
  }
  // 依 Google 條款：超過 30 天的 Google 座標刪掉（保留 place ID，之後要用再查）
  function purgeExpired() {
    let n = 0;
    (Store.state.trips || []).forEach((t) => t.days.forEach((d) => d.items.forEach((it) => { if (expired(it.geo) && has(it.geo)) { delete it.geo.lat; delete it.geo.lon; n++; } })));
    if (n) Store.saveQuiet();
    return n;
  }

  // ---------- 交通路線 ----------
  // 走路、開車、單車：用免費的 OpenStreetMap 路線（OSRM），快取在這台裝置
  // 電車、巴士：預設畫直線；點那段線按「顯示實際路線」才向 Google 查（結果只放記憶體）
  const PKEY = 'tabi-leg-paths';
  let paths = {}; try { paths = JSON.parse(localStorage.getItem(PKEY) || '{}'); } catch (e) { paths = {}; }
  const savePaths = () => { const ks = Object.keys(paths); if (ks.length > 600) ks.slice(0, ks.length - 600).forEach((k) => delete paths[k]); try { localStorage.setItem(PKEY, JSON.stringify(paths)); } catch (e) {} };
  const gPaths = new Map();
  const KIND = { walk: 'walk', taxi: 'car', car: 'car', bike: 'bike', train: 'transit', subway: 'transit', bus: 'transit', transit: 'transit', shinkansen: 'transit', plane: 'plane', ship: 'ship' };
  const LIMIT = { walk: 12, bike: 40, car: 400 };
  const pathKey = (kind, a, b) => `${kind}|${a.lat.toFixed(5)},${a.lon.toFixed(5)}|${b.lat.toFixed(5)},${b.lon.toFixed(5)}`;
  const osrmFailed = new Set();
  function cachedPath(kind, a, b) { const k = pathKey(kind, a, b); if (gPaths.get(k)) return gPaths.get(k); return paths[k] ? decode(paths[k]) : null; }
  async function osrmPath(kind, a, b) {
    const k = pathKey(kind, a, b);
    if (k in paths || osrmFailed.has(k)) return;
    const d = U.haversineKm(a, b);
    if (!OSRM[kind] || d > LIMIT[kind] || d < 0.05) return;
    try {
      const j = await getJson(`${OSRM[kind]}${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=polyline`);
      paths[k] = (j && j.routes && j.routes[0] && j.routes[0].geometry) || ''; savePaths();
    } catch (e) { osrmFailed.add(k); } // 失敗不重試
  }
  async function googleTransit(a, b) { // 使用者按了才查
    const k = pathKey('transit', a, b);
    if (gPaths.has(k)) return gPaths.get(k);
    if (!key()) throw new Error('要先在「設定」填 Google 地圖金鑰');
    if (window.GUsage && !GUsage.can('routes', true)) throw new Error('本月 Google 路線查詢已達你設定的上限');
    let j;
    try {
      j = await getJson('https://routes.googleapis.com/directions/v2:computeRoutes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key(), 'X-Goog-FieldMask': 'routes.polyline.encodedPolyline' },
        body: JSON.stringify({ origin: { location: { latLng: { latitude: a.lat, longitude: a.lon } } }, destination: { location: { latLng: { latitude: b.lat, longitude: b.lon } } }, travelMode: 'TRANSIT', languageCode: 'zh-TW' }),
      });
    } finally { gHit('routes'); }
    const enc = j && j.routes && j.routes[0] && j.routes[0].polyline && j.routes[0].polyline.encodedPolyline;
    const pts = enc ? decode(enc) : null;
    gPaths.set(k, pts);
    return pts;
  }

  // ---------- 外觀 ----------
  const STYLE = {
    walk: { color: '#6E9C82', weight: 4, dashArray: '1 8', lineCap: 'round' },
    car: { color: '#D58A76', weight: 4 },
    bike: { color: '#8BB0A0', weight: 4, dashArray: '8 6' },
    transit: { color: '#7489B5', weight: 4.5 },
    plane: { color: '#9C8BC4', weight: 3, dashArray: '6 8' },
    ship: { color: '#5FA7BC', weight: 3.5, dashArray: '10 7' },
    none: { color: '#B3ABA3', weight: 2.5, dashArray: '2 7', lineCap: 'round' },
  };
  const DAY_COL = ['#D9786B', '#7489B5', '#6E9C82', '#C9A35E', '#9C8BC4', '#5FA7BC', '#D58AA7', '#8C7B74', '#A3B45E', '#E0956A'];
  const CAT_COL = { c_hotel: '#9C8BC4', c_food: '#D58A76', c_cafe: '#B08D74', plane: '#7489B5', m_train: '#7489B5', bag: '#D58AA7', c_shrine: '#D9786B', c_temple: '#C9A35E', c_garden: '#6E9C82' };
  const pinIcon = (label, col, extra = '') => L.divIcon({ className: 'tm-pin-wrap', html: `<div class="tm-pin ${extra}" style="--pc:${col}"><b>${label}</b></div>`, iconSize: [30, 38], iconAnchor: [15, 36], popupAnchor: [0, -32] });

  // ---------- 地圖本體 ----------
  // 每個容器只建立一次地圖；畫面重繪時用 attach() 把同一張地圖搬過去，不重新初始化
  function mount(el, t, idx, opts = {}) {
    if (el._tm) { el._tm.update(t, idx); return el._tm; }
    const dark = document.documentElement.dataset.theme === 'dark';
    const useG = () => key() && !gBroken && (!window.GUsage || GUsage.can('autocomplete', true));
    el.classList.add('tm-host');
    el.innerHTML = `<div class="tm-map"></div>
      ${ro() ? '' : `<div class="tm-search"><div class="tm-sbox">${H.icon('search')}<input type="search" placeholder="搜尋景點、餐廳、地址…" enterkeyhint="search" autocomplete="off"><button type="button" class="tm-x" aria-label="清除">${H.icon('close')}</button></div><div class="tm-results"></div></div>`}
      <div class="tm-bar"><div class="tm-seg"><button type="button" data-tm="day" class="on">當天</button><button type="button" data-tm="all">全部天數</button></div><button type="button" class="tm-miss" hidden></button></div>
      <div class="tm-legend"></div>
      <div class="tm-busy" hidden></div><div class="tm-panel" hidden></div><div class="tm-note" hidden><p></p><button type="button" aria-label="關閉">${H.icon('close')}</button></div>`;
    const map = L.map(el.querySelector('.tm-map'), { zoomControl: false, attributionControl: true, scrollWheelZoom: true });
    L.control.zoom({ position: 'bottomright' }).addTo(map);
    map.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(map);
    const layers = { legs: L.layerGroup().addTo(map), pins: L.layerGroup().addTo(map), found: L.layerGroup().addTo(map) };
    const st = { t, idx, all: false, markers: {}, placing: null, token: 0, sig: '', missing: [], found: [] };
    const busy = el.querySelector('.tm-busy'), missBtn = el.querySelector('.tm-miss');
    const legLines = {};

    const days = () => (st.all ? st.t.days.map((d, i) => [d, i]) : [[st.t.days[st.idx], st.idx]].filter((x) => x[0]));
    function center() { const d = st.t.days[st.idx]; const loc = d && d.location && d.location.lat != null ? d.location : st.t.city; return loc && loc.lat != null ? loc : null; }
    // 只有地點、位置、交通方式（或顯示範圍）改變時才重畫、重查
    const sigOf = () => (st.all ? 'A' : st.idx) + '#' + days().map(([d]) => d.items.map((it) => [it.id, qOf(it), it.title, it.time, it.transport, it.travelMin, it.mustGo ? 1 : 0, it.geo && it.geo.lat, it.geo && it.geo.lon].join('~')).join('|')).join('/');

    async function draw(refit, force) {
      const sig = sigOf();
      if (!force && sig === st.sig) return;
      const dayChanged = st.sig.split('#')[0] !== sig.split('#')[0];
      st.sig = sig;
      const my = ++st.token;
      render(refit || dayChanged);
      const c = center();
      const need = [];
      days().forEach(([d]) => d.items.forEach((it) => { if (needsLocate(it)) need.push(it); }));
      if (need.length) {
        busy.hidden = false; let changed = false;
        for (let k = 0; k < need.length; k++) {
          if (my !== st.token) { busy.hidden = true; return; }
          busy.textContent = `正在找地點位置…（${k + 1}/${need.length}）`;
          if (await locate(need[k], c)) changed = true;
        }
        busy.hidden = true;
        if (my !== st.token) return;
        if (changed && !ro()) Store.saveQuiet();
        st.sig = sigOf();
        render(true);
      }
      // 走路、開車、單車：補上免費的道路路線
      for (const [d, di] of days()) {
        for (let i = 1; i < d.items.length; i++) {
          const a = geoOf(d.items[i - 1]), b = geoOf(d.items[i]), kind = KIND[d.items[i].transport];
          if (!a || !b || !OSRM[kind] || pathKey(kind, a, b) in paths) continue;
          await osrmPath(kind, a, b);
          if (my !== st.token) return;
          drawLeg(d, di, i);
        }
      }
    }
    function drawLeg(d, di, i) {
      const prev = d.items[i - 1], it = d.items[i], a = geoOf(prev), b = geoOf(it);
      if (legLines[it.id]) legLines[it.id].forEach((x) => layers.legs.removeLayer(x));
      delete legLines[it.id];
      if (!a || !b) return;
      const kind = KIND[it.transport] || 'none';
      let pts = kind === 'plane' && window.Flights ? Flights.arcPoints(a, b) : cachedPath(kind, a, b);
      const real = !!pts && kind !== 'plane';
      if (!pts) pts = [[a.lat, a.lon], [b.lat, b.lon]];
      const s = Object.assign({}, STYLE[kind]); if (st.all) { s.color = DAY_COL[di % DAY_COL.length]; s.weight = Math.min(s.weight, 3.5); }
      const halo = L.polyline(pts, { color: '#fff', weight: s.weight + 4, opacity: 0.85, lineCap: 'round', lineJoin: 'round', interactive: false });
      const line = L.polyline(pts, Object.assign({ opacity: 0.95, lineJoin: 'round' }, s));
      const tr = H.TRANSPORT[it.transport];
      const info = `${tr ? tr[1] : '交通方式未設定'}${it.travelMin ? '・' + H.fmtTravel(it.travelMin) : ''}`;
      line.bindPopup(`<div class="tm-pop-in"><small>${H.esc(prev.title)} → ${H.esc(it.title)}</small><b>${info}</b>
        ${kind === 'transit' && !real && !ro() ? `<p>目前畫的是直線。</p><div class="tm-pop-act"><button type="button" class="pri" data-tm-transit="${it.id}" data-day="${di}">用 Google 顯示實際路線</button></div>` : ''}
        ${kind === 'transit' && real ? '<p>Google 大眾運輸路線</p>' : ''}${!real && (kind === 'walk' || kind === 'car' || kind === 'bike') ? '<p>道路路線查不到，先畫直線。</p>' : ''}</div>`, { className: 'tm-pop', maxWidth: 260 });
      const out = [halo, line];
      if (!st.all && (tr || it.travelMin)) {
        const mid = pts[Math.floor(pts.length / 2)];
        out.push(L.marker(mid, { interactive: false, keyboard: false, icon: L.divIcon({ className: 'tm-leg-wrap', html: `<span class="tm-leg" style="--lc:${s.color}">${tr ? H.icon('m_' + it.transport) : ''}${it.travelMin ? `<i>${H.fmtTravel(it.travelMin)}</i>` : ''}</span>`, iconSize: null }) }));
      }
      out.forEach((x) => x.addTo(layers.legs)); legLines[it.id] = out;
    }
    function render(refit) {
      layers.legs.clearLayers(); layers.pins.clearLayers(); st.markers = {};
      Object.keys(legLines).forEach((k) => delete legLines[k]);
      const ds = days(); const bounds = []; const missing = [];
      ds.forEach(([d, di]) => {
        d.items.forEach((it, i) => {
          const g = geoOf(it);
          if (i) drawLeg(d, di, i);
          if (!g) { if (qOf(it)) missing.push([it, d, di]); return; }
          const col = st.all ? DAY_COL[di % DAY_COL.length] : (CAT_COL[H.itemCat(it)] || '#8A7F96');
          const m = L.marker([g.lat, g.lon], { icon: pinIcon(st.all ? `${di + 1}-${i + 1}` : `${i + 1}`, col, `${st.all ? 'wide' : ''} ${it.mustGo ? 'must' : ''}`), draggable: !ro() && !opts.sheet, riseOnHover: true, title: it.title });
          m.bindPopup(() => popupHtml(it, di, i), { className: 'tm-pop', maxWidth: 260 });
          m.on('click', () => { if (H.focusItem && !opts.sheet && di === st.idx) H.focusItem(it.id); });
          m.on('dragend', () => { const p = m.getLatLng(); it.geo = { q: qOf(it), lat: +p.lat.toFixed(6), lon: +p.lng.toFixed(6), manual: 1 }; Store.save(true); H.toast('已更新「' + it.title + '」的位置'); draw(false); });
          m.addTo(layers.pins); st.markers[it.id] = m;
          bounds.push([g.lat, g.lon]);
        });
      });
      st.missing = missing;
      missBtn.hidden = !missing.length || ro(); if (!missing.length) panel.hidden = true;
      showNote();
      missBtn.textContent = `${missing.length} 個地點還沒定位`;
      const kinds = new Set(); ds.forEach(([d]) => d.items.forEach((it, i) => { if (i) kinds.add(KIND[it.transport] || 'none'); }));
      const NAME = { walk: '走路', car: '開車／計程車', bike: '單車', transit: '電車／巴士', plane: '飛機', ship: '船', none: '未設定' };
      el.querySelector('.tm-legend').innerHTML = st.all ? ds.filter(([d]) => d.items.length).map(([, di]) => `<span><i style="background:${DAY_COL[di % DAY_COL.length]}"></i>DAY ${di + 1}</span>`).join('')
        : [...kinds].map((k) => `<span><i class="lg-${k}" style="--lc:${STYLE[k].color}"></i>${NAME[k]}</span>`).join('');
      if (refit) {
        if (bounds.length > 1) map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
        else if (bounds.length) map.setView(bounds[0], 15);
        else { const c = center(); map.setView(c ? [c.lat, c.lon] : [35.68, 139.76], c ? 12 : 4); }
      }
    }
    const note = el.querySelector('.tm-note'); let noteShown = '';
    note.querySelector('button').onclick = () => { note.hidden = true; };
    L.DomEvent.disableClickPropagation(note);
    function showNote() { // Google 地點服務出錯時說明原因
      if (!gBroken || noteShown === gBroken || ro()) return;
      noteShown = gBroken; note.hidden = false;
      note.querySelector('p').textContent = `Google 地點服務不能用，先改用 OpenStreetMap（中文地名常找不到）。Google 回應：「${gBroken.slice(0, 160)}」。請到 Google Cloud 為這把金鑰啟用「Places API (New)」，金鑰的 API 限制也要勾選它；改好後按「N 個地點還沒定位」→「重新尋找位置」。`;
    }
    function popupHtml(it, di, i) {
      return `<div class="tm-pop-in"><small>DAY ${di + 1}・第 ${i + 1} 站${it.time ? '・' + H.esc(it.time) : ''}${it.endTime ? '–' + H.esc(it.endTime) : ''}</small><b>${H.esc(it.title || '未命名行程')}</b>${it.place && it.place !== it.title ? `<p>${H.esc(it.place)}</p>` : ''}
        <div class="tm-pop-act"><a href="${H.gmapSearch(qOf(it), st.t)}" target="_blank" rel="noopener" data-safari>Google 地圖 ${H.icon('ext')}</a>${ro() ? '' : `<button type="button" data-tm-edit="${it.id}" data-day="${di}">編輯</button>`}</div></div>`;
    }
    function foundHtml(p, i) {
      const plus = p.plus;
      return `<div class="tm-pop-in"><b>${H.esc(p.name)}</b>${p.addr ? `<p>${H.esc(p.addr)}</p>` : ''}
        ${plus ? `${plus.rating ? `<small>★ ${plus.rating}${plus.n ? `（${plus.n} 則評論）` : ''}</small>` : ''}${plus.hours.length ? `<ul class="tm-hours">${plus.hours.map((h) => `<li>${H.esc(h)}</li>`).join('')}</ul>` : '<small>Google 沒有營業時間資料</small>'}`
          : p.src === 'g' ? `<button type="button" class="tm-more" data-tm-plus="${i}">查看評分與營業時間</button>` : ''}
        <div class="tm-pop-act"><button type="button" class="pri" data-tm-add="${i}">${H.icon('plus')}加入行程</button><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' ' + (p.addr || ''))}${p.id ? '&query_place_id=' + encodeURIComponent(p.id) : ''}" target="_blank" rel="noopener" data-safari>Google 地圖 ${H.icon('ext')}</a></div></div>`;
    }
    function showFound(p, i) { // 在地圖上標出一個搜尋結果並打開說明
      layers.found.clearLayers();
      const m = L.marker([p.lat, p.lon], { icon: L.divIcon({ className: 'tm-pin-wrap', html: '<div class="tm-found"></div>', iconSize: [22, 22], iconAnchor: [11, 11], popupAnchor: [0, -10] }), zIndexOffset: 500 });
      m.bindPopup(() => foundHtml(p, i), { className: 'tm-pop', maxWidth: 270 }); m.addTo(layers.found); p._m = m;
      map.setView([p.lat, p.lon], Math.max(map.getZoom(), 15)); m.openPopup();
    }

    el.addEventListener('click', async (e) => {
      const ed = e.target.closest('[data-tm-edit]'); if (ed) { map.closePopup(); H.editItem(st.t, +ed.dataset.day, ed.dataset.tmEdit); return; }
      const seg = e.target.closest('[data-tm]');
      if (seg) { st.all = seg.dataset.tm === 'all'; el.querySelectorAll('[data-tm]').forEach((b) => b.classList.toggle('on', b === seg)); draw(true); return; }
      const add = e.target.closest('[data-tm-add]'); if (add) { const p = st.found[+add.dataset.tmAdd]; if (p) { if (p.lat == null && !(await resolve(p))) return; map.closePopup(); addPlace(p); } return; }
      const plus = e.target.closest('[data-tm-plus]');
      if (plus) {
        const i = +plus.dataset.tmPlus, p = st.found[i]; if (!p) return;
        plus.disabled = true; plus.textContent = '查詢中…';
        try { p.plus = await gPlus(p.id); } catch (err) { p.plus = null; }
        if (!p.plus) { plus.textContent = '現在查不到（可能已達本月上限）'; return; }
        if (p._m) p._m.setPopupContent(foundHtml(p, i));
        return;
      }
      const tr = e.target.closest('[data-tm-transit]');
      if (tr) {
        const d = st.t.days[+tr.dataset.day], i = d.items.findIndex((x) => x.id === tr.dataset.tmTransit);
        const a = geoOf(d.items[i - 1]), b = geoOf(d.items[i]); if (!a || !b) return;
        tr.disabled = true; tr.textContent = '查詢中…';
        try {
          const pts = await googleTransit(a, b);
          map.closePopup();
          if (pts) drawLeg(d, +tr.dataset.day, i); else H.toast('Google 查不到這段的大眾運輸路線（日本的電車、巴士 Google 沒有開放）');
        } catch (err) { tr.textContent = err.message || '現在查不到'; }
        return;
      }
      const pk = e.target.closest('[data-tm-place]'); if (pk) startPlacing(pk.dataset.tmPlace);
      if (e.target.closest('[data-tm-retry]')) { // 修好金鑰設定後重查（失敗的不會自動重試）
        map.closePopup(); panel.hidden = true; gBroken = ''; noteShown = ''; note.hidden = true;
        st.missing.forEach(([it]) => { tried.delete(it.id + '|' + qOf(it)); if (it.geo && !has(it.geo)) delete it.geo; });
        draw(true, true);
      }
    });

    // ---------- 找不到位置：在地圖上點一下放位置 ----------
    const panel = el.querySelector('.tm-panel');
    missBtn.onclick = () => {
      if (!panel.hidden) { panel.hidden = true; return; }
      panel.innerHTML = `<div class="tm-pop-in"><b>還沒定位的地點</b><p>點一個地點，再到地圖上點一下要放的位置；或按「重新尋找位置」再查一次。</p><button type="button" class="tm-retry" data-tm-retry>重新尋找位置</button><ul class="tm-misslist">${st.missing.map(([it, , di]) => `<li><button type="button" data-tm-place="${it.id}">${st.all ? `DAY ${di + 1}・` : ''}${H.esc(it.title || qOf(it))}</button></li>`).join('')}</ul></div>`;
      panel.hidden = false;
    };
    L.DomEvent.disableClickPropagation(panel); L.DomEvent.disableScrollPropagation(panel);
    function startPlacing(id) {
      const hit = st.missing.find(([it]) => it.id === id); if (!hit) return;
      map.closePopup(); panel.hidden = true; st.placing = hit[0]; el.classList.add('placing');
      H.toast(`在地圖上點一下「${hit[0].title}」的位置`);
    }
    map.on('click', async (e) => {
      if (st.placing) {
        const it = st.placing; st.placing = null; el.classList.remove('placing');
        it.geo = { q: qOf(it), lat: +e.latlng.lat.toFixed(6), lon: +e.latlng.lng.toFixed(6), manual: 1 };
        Store.save(true); H.toast('已放好「' + it.title + '」的位置'); draw(false); return;
      }
      if (ro() || opts.sheet) return;
      // 點空白處：用免費的 OpenStreetMap 查地名，可以加入行程
      const pop = L.popup({ className: 'tm-pop', maxWidth: 260 }).setLatLng(e.latlng).setContent('<div class="tm-pop-in"><p>正在查這個位置…</p></div>').openOn(map);
      const r = await reverse(+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6));
      if (!map.hasLayer(pop)) return;
      if (!r) { pop.setContent('<div class="tm-pop-in"><p>查不到這裡的地名</p></div>'); return; }
      st.found = [r]; pop.setContent(foundHtml(r, 0));
    });

    // ---------- 搜尋：停止輸入 500 毫秒才查；Google 用 Autocomplete，點選結果才查座標 ----------
    const box = el.querySelector('.tm-search');
    let inp, res;
    async function resolve(p) { // Google 搜尋建議 → 點選時才查座標（Place Details Essentials，結束搜尋工作階段）
      try { const loc = await gLocation(p.id, true, true); if (!loc) { H.toast('現在查不到這個地點的位置（可能已達本月上限）'); return false; } p.lat = loc.lat; p.lon = loc.lon; p.addr = p.addr || loc.addr; return true; } catch (e) { H.toast('現在查不到這個地點的位置'); return false; }
    }
    if (box) {
      inp = box.querySelector('input'); res = box.querySelector('.tm-results');
      let timer = 0, my = 0, last = '';
      const clear = () => { clearTimeout(timer); my++; last = ''; inp.value = ''; res.innerHTML = ''; layers.found.clearLayers(); st.found = []; box.classList.remove('has'); };
      box.querySelector('.tm-x').onclick = clear;
      const where = () => { const c = map.getCenter(); return { lat: c.lat, lon: c.lng, tz: (center() || {}).tz }; };
      const list = (r, note) => {
        st.found = r;
        res.innerHTML = (note ? `<p class="tm-msg warn">${H.esc(note)}</p>` : '') + (r.length ? `<ul>${r.map((p, i) => `<li><button type="button" data-tm-res="${i}"><b>${H.esc(p.name)}</b><small>${H.esc([p.type, p.addr].filter(Boolean).join('・'))}</small></button><button type="button" class="tm-add" data-tm-add="${i}" aria-label="加入行程">${H.icon('plus')}</button></li>`).join('')}</ul>` : '<p class="tm-msg">找不到符合的地點，換個關鍵字試試</p>');
      };
      async function run(enter) {
        const q = inp.value.trim();
        if (q.length < 2) { if (!q) clear(); return; }
        const g = useG();
        if (!g && !enter) { res.innerHTML = '<p class="tm-msg">按 Enter 搜尋</p>'; box.classList.add('has'); return; }
        if (q === last && st.found.length) return; // 同一個關鍵字不重查
        last = q;
        const tok = ++my; res.innerHTML = '<p class="tm-msg">搜尋中…</p>'; box.classList.add('has');
        try {
          if (g) { const r = await gAutocomplete(q, where()); if (tok === my) list(r); return; }
        } catch (e) { if (!gBroken) { if (tok === my) res.innerHTML = '<p class="tm-msg">現在無法搜尋，請確認網路</p>'; last = ''; return; } }
        try {
          const r = await oSearch(q, where());
          if (tok !== my) return;
          list(r, gBroken ? 'Google 景點搜尋不能用（請在 Google Cloud 為這把金鑰啟用「Places API (New)」），先用 OpenStreetMap 的結果。' : key() ? '' : '');
        } catch (e) { if (tok === my) { res.innerHTML = '<p class="tm-msg">現在無法搜尋，請確認網路</p>'; last = ''; } }
      }
      inp.addEventListener('focus', () => box.classList.remove('fold'));
      inp.addEventListener('input', () => { box.classList.remove('fold');  clearTimeout(timer); timer = setTimeout(() => run(false), 500); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); clearTimeout(timer); run(true); } if (e.key === 'Escape') clear(); });
      inp.addEventListener('search', () => { if (!inp.value) clear(); });
      res.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-tm-res]'); if (!b) return;
        const i = +b.dataset.tmRes, p = st.found[i]; if (!p) return;
        if (p.lat == null && !(await resolve(p))) return;
        box.classList.add('fold'); // 收起清單，避免擋住說明；點搜尋框會再展開
        showFound(p, i);
      });
      L.DomEvent.disableClickPropagation(box); L.DomEvent.disableScrollPropagation(box);
    }
    L.DomEvent.disableClickPropagation(el.querySelector('.tm-bar'));

    function addPlace(p) {
      H.addPlace(st.t, st.idx, p, (di) => {
        layers.found.clearLayers(); st.found = [];
        if (box) { inp.value = ''; res.innerHTML = ''; box.classList.remove('has'); }
        if (!st.all) st.idx = di;
        draw(true, true);
      });
    }

    const api = {
      el, map,
      update(t2, idx2) { st.t = t2; st.idx = idx2; draw(false); },
      pulse(id) { const m = st.markers[id]; const n = m && m.getElement(); if (!n) return; n.classList.remove('tm-pulse'); void n.offsetWidth; n.classList.add('tm-pulse'); },
      resize() { map.invalidateSize(); },
      destroy() { st.token++; map.remove(); el._tm = null; el.innerHTML = ''; },
    };
    el._tm = api;
    setTimeout(() => { map.invalidateSize(); draw(true); }, 60);
    return api;
  }
  // 電腦版行程頁：整個 App 只建立一張地圖，換頁、換天、重繪時搬到新的位置
  let desk = null;
  function attach(slot, t, idx) {
    if (!slot) return null;
    if (!desk) { const host = document.createElement('div'); host.className = 'tm-root'; slot.appendChild(host); desk = mount(host, t, idx); return desk; }
    if (desk.el.parentNode !== slot) { slot.appendChild(desk.el); setTimeout(() => desk.resize(), 30); }
    desk.update(t, idx);
    return desk;
  }

  window.TripMap = { init: (h) => Object.assign(H, h), mount, attach, purgeExpired, get desk() { return desk; } };
})();
