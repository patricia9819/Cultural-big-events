/* 旅帖 TABI NOTE ── 估算兩個行程之間的交通時間
   1. 用 OpenStreetMap（Nominatim）找出地點的座標，存在行程裡，下次不用再找
   2. 走路、計程車：用 OSRM（routing.openstreetmap.de）算實際路線的時間
   3. 列車、巴士、飛機、船：沒有免費的時刻表服務，依距離估算
   全部免金鑰。 */
(function () {
  const NOMINATIM = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=zh-TW,zh,ja,en';
  const OSRM = { walk: 'https://routing.openstreetmap.de/routed-foot/route/v1/driving/', taxi: 'https://routing.openstreetmap.de/routed-car/route/v1/driving/' };

  // Nominatim 規定每秒最多查一次 → 排隊
  let lastGeo = 0, queue = Promise.resolve();
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function throttled(fn) {
    const p = queue.then(async () => { const gap = Date.now() - lastGeo; if (gap < 1100) await wait(1100 - gap); lastGeo = Date.now(); return fn(); });
    queue = p.catch(() => {});
    return p;
  }
  async function getJson(url, ms = 9000) {
    const ac = new AbortController(); const h = setTimeout(() => ac.abort(), ms);
    try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(h); }
  }
  const km = (a, b) => U.haversineKm(a, b);

  async function search(q, center, bounded) {
    let url = NOMINATIM + '&q=' + encodeURIComponent(q);
    if (center) url += `&viewbox=${center.lon - 0.8},${center.lat + 0.8},${center.lon + 0.8},${center.lat - 0.8}&bounded=${bounded ? 1 : 0}`;
    const j = await throttled(() => getJson(url));
    const x = j && j[0]; if (!x) return null;
    const p = { lat: +x.lat, lon: +x.lon };
    if (center && km(center, p) > 400) return null; // 同名的別處地點
    return p;
  }
  // 找行程地點的座標（會記在 it.geo，地點改了才重找）
  async function locate(it, center) {
    const q = String(it.place || it.title || '').trim();
    if (!q) return null;
    if (it.geo && it.geo.q === q) return it.geo.lat == null ? null : it.geo;
    const short = q.replace(/[（(【\[].*?[)）】\]]/g, ' ').split(/[・｜|／/]/)[0].trim();
    const tries = [[q, true], [q, false]];
    if (short && short !== q) tries.push([short, true], [short, false]);
    for (const [s, bounded] of tries) {
      if (!center && bounded) continue;
      const p = await search(s, center, bounded).catch(() => null);
      if (p) { it.geo = { q, lat: p.lat, lon: p.lon }; return it.geo; }
    }
    it.geo = { q }; // 記住找不到，避免一直重查
    return null;
  }

  // 沒有路線服務時，依直線距離估算（分鐘）
  function byDistance(mode, d) {
    switch (mode) {
      case 'walk': return d * 1.3 / 4.5 * 60;
      case 'taxi': return 4 + d * 1.35 / 28 * 60;
      case 'train': return 12 + d * 1.25 / (d <= 30 ? 32 : d <= 150 ? 65 : 170) * 60; // 含走到車站、等車
      case 'bus': return 8 + d * 1.35 / (d <= 30 ? 18 : 50) * 60;
      case 'plane': return 35 + d / 720 * 60; // 只算飛行加滑行
      case 'ship': return 15 + d * 1.2 / 28 * 60;
      default: return d * 1.3 / 25 * 60;
    }
  }
  const round = (m) => (m < 15 ? Math.max(1, Math.round(m)) : Math.round(m / 5) * 5);

  // ---- Google 地圖（Routes API）：有金鑰時優先用，地名用中文也找得到 ----
  const GMODE = { walk: 'WALK', taxi: 'DRIVE', train: 'TRANSIT', bus: 'TRANSIT' };
  const secs = (d) => parseFloat(String(d || '0').replace('s', '')) || 0;
  // 依時區猜旅行的國家，讓 Google 優先在這個國家找地名
  const TZ_REGION = { 'Asia/Tokyo': 'jp', 'Asia/Seoul': 'kr', 'Asia/Taipei': 'tw', 'Asia/Hong_Kong': 'hk', 'Asia/Macau': 'mo', 'Asia/Shanghai': 'cn', 'Asia/Bangkok': 'th', 'Asia/Singapore': 'sg', 'Asia/Kuala_Lumpur': 'my', 'Asia/Ho_Chi_Minh': 'vn', 'Asia/Manila': 'ph', 'Asia/Jakarta': 'id', 'Europe/London': 'gb', 'Europe/Paris': 'fr', 'Europe/Berlin': 'de', 'Europe/Rome': 'it', 'Europe/Madrid': 'es', 'Europe/Amsterdam': 'nl', 'Europe/Zurich': 'ch', 'Europe/Vienna': 'at', 'Europe/Prague': 'cz', 'America/New_York': 'us', 'America/Los_Angeles': 'us', 'America/Chicago': 'us', 'America/Vancouver': 'ca', 'America/Toronto': 'ca', 'Australia/Sydney': 'au', 'Australia/Melbourne': 'au', 'Pacific/Auckland': 'nz' };
  let region = '';
  // 同一段路、同一種方式、同一個出發時間，這次開啟期間只查一次（Google 條款不允許長期儲存路線內容，只放記憶體）
  const memo = new Map();
  async function googleRoute(key, origin, destination, travelMode, when) {
    const mk = [origin, destination, travelMode, when || '', region].join('|');
    if (memo.has(mk)) return memo.get(mk);
    if (window.GUsage && !GUsage.can('routes', true)) return null;
    const r = await googleRoute0(key, origin, destination, travelMode, when);
    memo.set(mk, r);
    return r;
  }
  async function googleRoute0(key, origin, destination, travelMode, when) {
    const body = { origin: { address: origin }, destination: { address: destination }, travelMode, languageCode: 'zh-TW', units: 'METRIC' };
    if (region) body.regionCode = region;
    if (travelMode === 'TRANSIT' && when) body.departureTime = when;
    let r;
    try {
      r = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'routes.duration,routes.distanceMeters' },
        body: JSON.stringify(body),
      });
    } catch (e) { throw Object.assign(new Error('連不上 Google 地圖，請確認網路'), { google: true }); }
    if (window.GUsage) GUsage.hit('routes');
    if (r.status === 400 || r.status === 403 || r.status === 401) {
      let msg = ''; try { const j = await r.json(); msg = (j.error && j.error.message) || ''; } catch (e) {}
      if (/API key|PERMISSION|referer|not authorized|disabled|billing/i.test(msg) || r.status !== 400) throw Object.assign(new Error('Google 地圖金鑰不能用：' + (msg.slice(0, 90) || r.status)), { google: true, key: true });
      return null; // 這種交通方式查不到路線（例如日本的大眾運輸）
    }
    if (r.status === 429) throw Object.assign(new Error('Google 地圖查詢太頻繁，請稍後再試'), { google: true });
    if (!r.ok) throw Object.assign(new Error('Google 地圖回應 ' + r.status), { google: true });
    const j = await r.json();
    const x = j.routes && j.routes[0];
    return x && x.duration ? { min: secs(x.duration) / 60, km: (x.distanceMeters || 0) / 1000 } : null;
  }
  // 地名後面補上城市，和行程卡片上的 Google 地圖連結一樣
  const withCity = (it, city) => { const p = String(it.place || it.title || '').trim(); return city && !p.includes(city) && !/(都|道|府|県|縣)\S*?(市|区|區|町|村)|市\S*?(区|區)|台灣|臺灣/.test(p) ? `${p} ${city}` : p; };
  // 出發時間：行程當天、上一站結束的時間（大眾運輸要用）；超過可查範圍就不給，讓 Google 用現在的班次
  function departAt(date, from, tz) {
    const t = from.endTime || from.time;
    if (!date || !t) return null;
    try {
      const ms = U.zonedToUtc ? U.zonedToUtc(date, t, tz) : Date.parse(`${date}T${t}:00`);
      const d = new Date(typeof ms === 'number' ? ms : ms.getTime());
      const days = (d - Date.now()) / 864e5;
      return days > -6 && days < 99 ? d.toISOString() : null;
    } catch (e) { return null; }
  }
  async function viaGoogle(key, from, to, mode, ctx) {
    region = TZ_REGION[ctx.tz] || '';
    const o = withCity(from, ctx.city), d = withCity(to, ctx.city);
    if (mode === 'train' || mode === 'bus') {
      const tr = await googleRoute(key, o, d, 'TRANSIT', departAt(ctx.date, from, ctx.tz));
      if (tr) return { min: Math.round(tr.min), km: tr.km, how: 'google' };
      // 查不到大眾運輸（Google 沒有開放日本的電車時刻給 API）→ 用開車路線的距離估算
      const car = await googleRoute(key, o, d, 'DRIVE');
      if (!car) return null;
      const min = mode === 'bus' ? 8 + car.min * 1.5 : byDistance('train', car.km / 1.25);
      return { min: round(min), km: car.km, how: 'google-est' };
    }
    if (!GMODE[mode]) return null; // 飛機、船：Google 沒有路線
    const r = await googleRoute(key, o, d, GMODE[mode]);
    if (!r) return null;
    return { min: round(mode === 'taxi' ? r.min + 3 : r.min), km: r.km, how: 'google' };
  }

  // 回傳 { min, km, how: 'google' | 'google-est' | 'route' | 'distance' }，或 { error }
  // ctx：{ center, city, date, tz }
  async function estimate(from, to, mode, ctx = {}) {
    if (ctx && ctx.lat != null) ctx = { center: ctx }; // 舊的呼叫方式
    const center = ctx.center;
    if (!from || !to) return { error: '這是當天第一個行程，沒有起點可以估算' };
    const key = Store.state.settings.gmapKey;
    if (key && GMODE[mode] && (!window.GUsage || GUsage.can('routes', true))) {
      const g = await viaGoogle(key, from, to, mode, ctx); // 金鑰錯誤會直接丟出錯誤，讓使用者知道
      if (g) return g;
    }
    const [a, b] = [await locate(from, center), await locate(to, center)];
    if (!a || !b) return { error: `找不到「${(!a ? from : to).place || (!a ? from : to).title}」的位置`, missing: !a ? from : to };
    const d = km(a, b);
    if (OSRM[mode]) {
      try {
        const j = await getJson(`${OSRM[mode]}${a.lon},${a.lat};${b.lon},${b.lat}?overview=false&alternatives=false&steps=false`);
        const r = j && j.routes && j.routes[0];
        if (r && r.duration > 0) {
          let m = r.duration / 60;
          if (mode === 'taxi') m = m * 1.2 + 3; // 路線時間沒算塞車和叫車
          return { min: round(m), km: r.distance / 1000, how: 'route' };
        }
      } catch (e) { /* 路線服務連不上 → 改用距離估算 */ }
    }
    return { min: round(byDistance(mode, d)), km: d, how: 'distance' };
  }

  // ---- 交通時間改了以後，調整這一站和之後所有行程的時間 ----
  const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
  const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const clamp = (m) => Math.max(0, Math.min(23 * 60 + 59, m));
  // oldTravel：改之前的交通分鐘；回傳 { shift, moved }
  function reflow(items, idx, oldTravel) {
    const it = items[idx], prev = items[idx - 1];
    const travel = it.travelMin || 0;
    const start = toMin(it.time);
    let newStart = null;
    const prevEnd = prev ? toMin(prev.endTime) : null;
    if (prevEnd != null && travel) newStart = prevEnd + travel; // 上一站結束 + 交通
    else if (start != null && oldTravel != null && travel) newStart = start + travel - oldTravel; // 只知道交通時間變多少
    if (newStart == null) return { shift: 0, moved: 0 };
    newStart = clamp(newStart);
    if (start == null) { it.time = toTime(newStart); return { shift: 0, moved: 1 }; }
    const shift = newStart - start;
    return { shift, moved: shiftFrom(items, idx, shift) };
  }
  // 從第 from 個行程開始，全部移 shift 分鐘；回傳移了幾個
  function shiftFrom(items, from, shift) {
    if (!shift) return 0;
    let moved = 0;
    for (let i = from; i < items.length; i++) {
      const x = items[i];
      ['time', 'endTime'].forEach((k) => { const v = toMin(x[k]); if (v != null) x[k] = toTime(clamp(v + shift)); });
      if (toMin(x.time) != null) moved++;
    }
    return moved;
  }
  // 這一站的時間改了（開始、停留、結束）→ 調整之後的行程
  // 下一站有交通時間：下一站開始 = 這一站結束 + 交通時間
  // 沒有交通時間：照這一站結束時間變了多少一起移；新加的行程只在撞到時間時往後推
  function reflowAfter(items, idx, oldEnd) {
    const it = items[idx], next = items[idx + 1];
    if (!next) return { shift: 0, moved: 0 };
    const end = toMin(it.endTime) != null ? toMin(it.endTime) : toMin(it.time);
    if (end == null) return { shift: 0, moved: 0 };
    const nextStart = toMin(next.time);
    let target = null;
    if (next.travelMin) target = end + next.travelMin;
    else if (toMin(oldEnd) != null && toMin(it.endTime) != null) target = nextStart == null ? null : nextStart + toMin(it.endTime) - toMin(oldEnd);
    else if (nextStart != null && end > nextStart) target = end;
    if (target == null) return { shift: 0, moved: 0 };
    target = clamp(target);
    if (nextStart == null) { next.time = toTime(target); return { shift: 0, moved: 1 }; }
    const shift = target - nextStart;
    return { shift, moved: shiftFrom(items, idx + 1, shift) };
  }

  window.RouteEst = { estimate, locate, reflow, reflowAfter, byDistance, toMin, toTime };
})();
