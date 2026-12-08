/* 航班：線上查詢（AeroDataBox）、計算距離/飛行時間/延誤、統計、航線地圖 */
(function () {
  const LONG_HAUL_MIN = 6 * 60; // 6 小時以上算長程

  // ---------- 計算 ----------
  function info(f) {
    const A = Store.airport(f.from), B = Store.airport(f.to);
    const depUtc = U.zonedToUtc(f.date, f.depTime, A && A.tz);
    let arrDate = f.arrDate || f.date;
    let arrUtc = U.zonedToUtc(arrDate, f.arrTime, B && B.tz);
    if (depUtc && arrUtc && arrUtc < depUtc && !f.arrDate) { arrDate = U.addDays(f.date, 1); arrUtc = U.zonedToUtc(arrDate, f.arrTime, B && B.tz); }
    const distance = f.distanceKm || U.haversineKm(A, B);
    let duration = f.durationMin || (depUtc && arrUtc ? Math.round((arrUtc - depUtc) / 60000) : null);
    if (!duration && distance) duration = Math.round(distance / 800 * 60 + 30); // 沒有時間就用距離估算
    // 延誤：優先手動輸入，其次用實際抵達時間計算
    let delay = f.delayMin != null && f.delayMin !== '' ? +f.delayMin : null;
    if (delay == null && f.actualArr && f.arrTime) {
      const act = U.zonedToUtc(arrDate, f.actualArr, B && B.tz);
      if (act && arrUtc) { let d = Math.round((act - arrUtc) / 60000); if (d < -720) d += 1440; if (d > 720) d -= 1440; delay = d; }
    }
    const end = arrUtc || depUtc || U.parseDate(f.date).getTime() + 86400000;
    const past = end < Date.now();
    const daysLeft = U.diffDays(U.todayStr(), f.date);
    return { A, B, depUtc, arrUtc, arrDate, distance, duration, delay, past, daysLeft, longHaul: duration >= LONG_HAUL_MIN };
  }

  function stats(flights) {
    const s = { count: 0, longHaul: 0, distance: 0, minutes: 0, airports: new Set(), airlines: new Set(), delayed: 0, delayMin: 0, lateN: 0, lateMin: 0, early: 0, onTime: 0, aircraft: {}, airportCount: {}, routes: {}, longest: null, countries: new Set() };
    flights.forEach((f) => {
      const x = info(f); s.count++;
      if (x.longHaul) s.longHaul++;
      s.distance += x.distance || 0; s.minutes += x.duration || 0;
      [f.from, f.to].forEach((c) => { if (c) { s.airports.add(c); s.airportCount[c] = (s.airportCount[c] || 0) + 1; } });
      if (f.airline) s.airlines.add(f.airline);
      if (x.delay > 0) { s.lateN++; s.lateMin += x.delay; }
      if (x.delay != null) { if (x.delay > 15) { s.delayed++; s.delayMin += x.delay; } else if (x.delay < 0) s.early++; else s.onTime++; }
      if (f.aircraft) s.aircraft[f.aircraft] = (s.aircraft[f.aircraft] || 0) + 1;
      const r = [f.from, f.to].join(' → '); s.routes[r] = (s.routes[r] || 0) + 1;
      if (!s.longest || x.distance > s.longest.d) s.longest = { f, d: x.distance };
    });
    const top = (o) => Object.entries(o).sort((a, b) => b[1] - a[1])[0] || null;
    s.topAircraft = top(s.aircraft); s.topAirport = top(s.airportCount); s.topRoute = top(s.routes);
    s.avgDelay = s.delayed ? Math.round(s.delayMin / s.delayed) : 0;
    return s;
  }

  // ---------- 線上查詢 ----------
  function pickTime(t) {
    // 支援 AeroDataBox 新舊兩種格式：{local:'2027-01-17 12:35+08:00'} 或 '2027-01-17 12:35+08:00'
    if (!t) return null; const v = typeof t === 'string' ? t : t.local || t.utc || '';
    const m = v.match(/(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2})/); return m ? { date: m[1], time: m[2] } : null;
  }
  function cacheAirport(a) {
    if (!a || !a.iata || window.AIRPORTS[a.iata]) return;
    const loc = a.location || {};
    Store.state.airports[a.iata] = { iata: a.iata, name: a.name || a.shortName || a.iata, city: a.municipalityName || a.shortName || a.iata, lat: loc.lat, lon: loc.lon, tz: a.timeZone };
  }
  // AeroDataBox 只能查「今天前後一年內」的航班
  const LOOKUP_RANGE = 360;
  async function fetchFlight(num, date) {
    const st = Store.state.settings;
    const host = st.apiHost || 'aerodatabox.p.rapidapi.com';
    const url = `https://${host}/flights/number/${encodeURIComponent(num)}/${date}?withAircraftImage=false&withLocation=false`;
    const headers = host.includes('rapidapi') ? { 'X-RapidAPI-Key': st.apiKey, 'X-RapidAPI-Host': host } : { 'x-api-market-key': st.apiKey };
    const res = await fetch(url, { headers });
    if (res.status === 204 || res.status === 404) return null;
    if (res.status === 401 || res.status === 403) throw new Error('金鑰無效或未訂閱 AeroDataBox');
    if (res.status === 429) throw Object.assign(new Error('查詢次數已達上限，請稍後再試'), { code: 'quota' });
    if (res.status === 400) {
      // 把 API 說明的原因也顯示出來
      let why = ''; try { const j = await res.json(); why = j.message || j.error || ''; } catch (e) {}
      throw new Error('查詢條件有誤（400）' + (why ? '：' + String(why).slice(0, 80) : ''));
    }
    if (!res.ok) throw new Error('查詢失敗（' + res.status + '）');
    const list = await res.json();
    return (Array.isArray(list) ? list[0] : list) || null;
  }
  // 超過一年的舊航班：改查同一班「最近一年、同一個星期幾、差不多季節」的時刻表
  function refDates(date) {
    const today = U.todayStr();
    let ref = date, guard = 0;
    const age = (d) => U.diffDays(d, today); // 正數 = 過去
    while (age(ref) > LOOKUP_RANGE && guard++ < 60) ref = U.addDays(ref, 364);
    while (age(ref) < -LOOKUP_RANGE && guard++ < 60) ref = U.addDays(ref, -364);
    return [0, -7, 7].map((n) => U.addDays(ref, n)).filter((d) => Math.abs(age(d)) <= LOOKUP_RANGE);
  }
  async function lookup(number, date) {
    const st = Store.state.settings;
    const num = number.replace(/\s+/g, '').toUpperCase();
    if (!st.apiKey) throw Object.assign(new Error('尚未設定航班查詢金鑰'), { code: 'nokey' });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) throw new Error('日期格式不對，請用「2027-01-17」這種格式');
    if (!num) throw new Error('請先填航班編號');
    const outOfRange = Math.abs(U.diffDays(date, U.todayStr())) > LOOKUP_RANGE;
    let r = null, refDate = '';
    if (!outOfRange) r = await fetchFlight(num, date);
    else {
      for (const d of refDates(date)) { r = await fetchFlight(num, d); if (r) { refDate = d; break; } }
    }
    if (!r) throw new Error(outOfRange ? '這班超過一年，也找不到最近的時刻表（航班可能已停飛或改編號）' : '查無此航班（可能那天沒有飛）');
    const dep = r.departure || {}, arr = r.arrival || {};
    cacheAirport(dep.airport); cacheAirport(arr.airport);
    const sd = pickTime(dep.scheduledTime || dep.scheduledTimeLocal), sa = pickTime(arr.scheduledTime || arr.scheduledTimeLocal);
    const ad = pickTime(dep.revisedTime || dep.actualTimeLocal || dep.runwayTime), aa = pickTime(arr.revisedTime || arr.actualTimeLocal || arr.runwayTime);
    const overnight = sa && sd && sa.date !== sd.date ? U.diffDays(sd.date, sa.date) : 0;
    const out = {
      number: (r.number || number).replace(/^([A-Z0-9]{2})\s*/, '$1 '),
      airline: (r.airline && r.airline.iata) || num.slice(0, 2),
      airlineName: r.airline && r.airline.name,
      date: refDate ? date : sd ? sd.date : date,
      from: dep.airport && dep.airport.iata, to: arr.airport && arr.airport.iata,
      depTime: sd && sd.time, arrTime: sa && sa.time,
      arrDate: overnight ? (refDate ? U.addDays(date, overnight) : sa.date) : '',
      depTerminal: dep.terminal || '', arrTerminal: arr.terminal || '',
      aircraft: (r.aircraft && r.aircraft.model) || '',
      distanceKm: r.greatCircleDistance && r.greatCircleDistance.km ? Math.round(r.greatCircleDistance.km) : null,
    };
    if (refDate) {
      // 用的是別天的時刻表：只帶入時刻、航廈、機型，不帶入那天的實際起降、登機門和飛機
      out.refDate = refDate;
    } else {
      Object.assign(out, { gate: dep.gate || '', reg: (r.aircraft && r.aircraft.reg) || '', status: r.status || '' });
      if (aa && aa.time && /arrived|landed/i.test(r.status || '')) out.actualArr = aa.time;
      if (ad && ad.time && /depart|arrived|landed|enroute|en route/i.test(r.status || '')) out.actualDep = ad.time;
    }
    Store.save(true);
    return out;
  }

  const links = (f) => {
    const n = (f.number || '').replace(/\s+/g, '');
    return {
      fr24: `https://www.flightradar24.com/data/flights/${n.toLowerCase()}`,
      fa: `https://www.flightaware.com/live/flight/${n}`,
      google: `https://www.google.com/search?q=${encodeURIComponent(n + ' ' + (f.date || '') + ' flight')}`,
    };
  };

  // ---------- 航線地圖 (Leaflet) ----------
  function arcPoints(a, b, n = 64) {
    const rad = Math.PI / 180, deg = 180 / Math.PI;
    const p1 = [a.lat * rad, a.lon * rad], p2 = [b.lat * rad, b.lon * rad];
    const d = 2 * Math.asin(Math.sqrt(Math.sin((p2[0] - p1[0]) / 2) ** 2 + Math.cos(p1[0]) * Math.cos(p2[0]) * Math.sin((p2[1] - p1[1]) / 2) ** 2));
    if (!d) return [[a.lat, a.lon], [b.lat, b.lon]];
    const pts = []; let prevLon = null;
    for (let i = 0; i <= n; i++) {
      const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
      const x = A * Math.cos(p1[0]) * Math.cos(p1[1]) + B * Math.cos(p2[0]) * Math.cos(p2[1]);
      const y = A * Math.cos(p1[0]) * Math.sin(p1[1]) + B * Math.cos(p2[0]) * Math.sin(p2[1]);
      const z = A * Math.sin(p1[0]) + B * Math.sin(p2[0]);
      let lon = Math.atan2(y, x) * deg; const lat = Math.atan2(z, Math.sqrt(x * x + y * y)) * deg;
      if (prevLon != null) { while (lon - prevLon > 180) lon -= 360; while (lon - prevLon < -180) lon += 360; }
      prevLon = lon; pts.push([lat, lon]);
    }
    return pts;
  }
  // 世界地圖底圖：內建在 App 裡（js/world.js），不需要地圖服務的金鑰，也不怕服務停掉
  let worldLoad = null, worldPolys = null;
  function loadWorld() {
    if (window.WORLD_MAP) return Promise.resolve();
    if (!worldLoad) {
      worldLoad = new Promise((res, rej) => {
        const sc = document.createElement('script');
        sc.src = 'js/world.js' + (window.APP_VERSION ? '?v=' + window.APP_VERSION : '');
        sc.onload = res; sc.onerror = () => { worldLoad = null; rej(new Error('無法載入世界地圖')); };
        document.head.appendChild(sc);
      });
    }
    return worldLoad;
  }
  function decodeWorld() {
    if (worldPolys) return worldPolys;
    const W = window.WORLD_MAP, k = W.s;
    worldPolys = W.p.map((rings) => rings.map((r) => {
      const a = []; let x = 0, y = 0;
      for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; a.push([y / k, x / k]); }
      return a;
    }));
    return worldPolys;
  }
  const MAP_COLORS = {
    light: { sea: '#bccbdc', land: '#f7f8fb', border: '#c5d0de' },
    dark: { sea: '#1d2024', land: '#34333a', border: '#47454d' },
  };
  function addWorld(map, el, dark) {
    const c = MAP_COLORS[dark ? 'dark' : 'light'];
    el.style.background = c.sea;
    loadWorld().then(() => {
      if (el._map !== map) return; // 地圖已經換掉了
      if (!map.getPane('land')) map.createPane('land').style.zIndex = 250;
      const renderer = L.canvas({ pane: 'land', padding: 0.5 });
      const polys = decodeWorld();
      // 左右各多畫一份，跨太平洋的航線也看得到陸地
      [-360, 0, 360].forEach((off) => {
        const ll = off ? polys.map((rings) => rings.map((r) => r.map(([la, lo]) => [la, lo + off]))) : polys;
        L.polygon(ll, { renderer, pane: 'land', interactive: false, color: c.border, weight: 0.7, fillColor: c.land, fillOpacity: 1, smoothFactor: 1.2 }).addTo(map);
      });
    }).catch(() => {});
  }
  function drawMap(el, flights, opts = {}) {
    if (!window.L || !el) return null;
    if (el._map) { el._map.remove(); el._map = null; }
    const dark = document.documentElement.dataset.theme === 'dark';
    const map = L.map(el, { zoomControl: false, attributionControl: true, worldCopyJump: true, scrollWheelZoom: !!opts.scroll, minZoom: 1, maxZoom: 8 });
    el._map = map;
    map.attributionControl.setPrefix(false);
    map.attributionControl.addAttribution('地圖 © Natural Earth');
    addWorld(map, el, dark);
    const bounds = []; const seen = {};
    flights.forEach((f) => {
      const A = Store.airport(f.from), B = Store.airport(f.to);
      if (!A || !B || A.lat == null || B.lat == null) return;
      const pts = arcPoints(A, B);
      const up = !info(f).past;
      L.polyline(pts, { color: up ? (dark ? '#e7a293' : '#d9897a') : (dark ? '#93a6cc' : '#46598a'), weight: opts.single ? 4 : 2.4, opacity: 0.95, dashArray: up ? '6 8' : null }).addTo(map);
      [[A, pts[0]], [B, pts[pts.length - 1]]].forEach(([ap, p]) => {
        const k = ap.iata + p[1].toFixed(0);
        if (seen[k]) return; seen[k] = 1;
        L.circleMarker(p, { radius: opts.single ? 7 : 4.5, color: '#fff', weight: 2, fillColor: dark ? '#93a6cc' : '#2f3e6b', fillOpacity: 1 }).addTo(map)
          .bindTooltip(ap.iata, { permanent: !!opts.single || flights.length < 4, direction: 'top', className: 'ap-tip' });
      });
      bounds.push(...pts);
    });
    if (bounds.length) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 6 }); else map.setView([25, 121], 3);
    setTimeout(() => map.invalidateSize(), 250);
    return map;
  }

  window.Flights = { info, stats, lookup, links, drawMap, arcPoints, LONG_HAUL_MIN };
})();
