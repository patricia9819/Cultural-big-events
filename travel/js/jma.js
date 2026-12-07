// 日本氣象廳（JMA）官方預報與 AMeDAS 實測：日本境內的天氣卡用這個，其他地方用 Open-Meteo
(function () {
  const BASE = 'https://www.jma.go.jp/bosai/';
  const CONST_KEY = 'tabi-jma-const', CONST_DAYS = 30;

  // 天氣代碼 → 中文說明（氣象廳的天氣電報碼）
  const TXT = {
    100: '晴', 101: '晴時多雲', 102: '晴短暫雨', 103: '晴時有雨', 104: '晴短暫雪', 105: '晴時有雪', 106: '晴短暫雨或雪', 107: '晴時有雨或雪', 108: '晴短暫雨或雷雨',
    110: '晴轉時多雲', 111: '晴轉陰', 112: '晴轉短暫雨', 113: '晴轉時有雨', 114: '晴轉雨', 115: '晴轉短暫雪', 116: '晴轉時有雪', 117: '晴轉雪', 118: '晴轉雨或雪', 119: '晴轉雨或雷雨',
    120: '晴早晚短暫雨', 121: '晴早上短暫雨', 122: '晴傍晚短暫雨', 123: '晴山區有雷雨', 124: '晴山區有雪', 125: '晴午後有雷雨', 126: '晴中午起雨', 127: '晴傍晚起雨', 128: '晴夜間有雨',
    130: '早上有霧後晴', 131: '晴清晨有霧', 132: '晴早晚多雲', 140: '晴時有雨伴有雷', 160: '晴短暫雪或雨', 170: '晴時有雪或雨', 181: '晴轉雪或雨',
    200: '陰', 201: '陰時晴', 202: '陰短暫雨', 203: '陰時有雨', 204: '陰短暫雪', 205: '陰時有雪', 206: '陰短暫雨或雪', 207: '陰時有雨或雪', 208: '陰短暫雨或雷雨', 209: '霧',
    210: '陰轉時晴', 211: '陰轉晴', 212: '陰轉短暫雨', 213: '陰轉時有雨', 214: '陰轉雨', 215: '陰轉短暫雪', 216: '陰轉時有雪', 217: '陰轉雪', 218: '陰轉雨或雪', 219: '陰轉雨或雷雨',
    220: '陰早晚短暫雨', 221: '陰早上短暫雨', 222: '陰傍晚短暫雨', 223: '陰白天時晴', 224: '陰中午起雨', 225: '陰傍晚起雨', 226: '陰夜間有雨', 228: '陰中午起雪', 229: '陰傍晚起雪', 230: '陰夜間有雪',
    231: '陰沿海有霧', 240: '陰時有雨伴有雷', 250: '陰時有雪伴有雷', 260: '陰短暫雪或雨', 270: '陰時有雪或雨', 281: '陰轉雪或雨',
    300: '雨', 301: '雨時晴', 302: '雨時停', 303: '雨時有雪', 304: '雨或雪', 306: '大雨', 308: '雨伴有暴風', 309: '雨短暫雪', 311: '雨轉晴', 313: '雨轉陰', 314: '雨轉時有雪', 315: '雨轉雪',
    316: '雨或雪轉晴', 317: '雨或雪轉陰', 320: '早上雨轉晴', 321: '早上雨轉陰', 322: '雨早晚短暫雪', 323: '雨中午起晴', 324: '雨傍晚起晴', 325: '雨夜間轉晴', 326: '雨傍晚起雪', 327: '雨夜間轉雪',
    328: '雨短暫強降', 329: '雨短暫雨夾雪', 340: '雪或雨', 350: '雷雨', 361: '雪或雨轉晴', 371: '雪或雨轉陰',
    400: '雪', 401: '雪時晴', 402: '雪時停', 403: '雪時有雨', 405: '大雪', 406: '強風雪', 407: '暴風雪', 409: '雪短暫雨', 411: '雪轉晴', 413: '雪轉陰', 414: '雪轉雨',
    420: '早上雪轉晴', 421: '早上雪轉陰', 422: '雪中午起雨', 423: '雪傍晚起雨', 425: '雪短暫強降', 426: '雪轉雨夾雪', 427: '雪短暫雨夾雪', 450: '雪伴有雷',
  };
  // 天氣代碼 → 圖示（主要天氣用第一碼：1 晴、2 陰、3 雨、4 雪）
  function iconOf(code) {
    const c = +code, t = TXT[c] || '', b = Math.floor(c / 100);
    if (/雷/.test(t)) return 'tstorms';
    if (b === 4) return c >= 405 && c <= 407 ? 'blizzard' : 'snow';
    if (b === 3) return c === 340 || /^雪/.test(t) ? 'snow' : 'rain';
    if (/霧/.test(t) && b !== 1) return 'fog';
    if (b === 2) return /雨/.test(t) ? 'rain' : /雪/.test(t) ? 'snow' : /晴/.test(t) ? 'partlycloudy' : 'cloudy';
    if (b === 1) return /雨/.test(t) ? 'showers' : /雪/.test(t) ? 'snow' : /陰|多雲|霧/.test(t) ? 'partlycloudy' : 'sunny';
    return 'thermo';
  }
  const label = (code) => TXT[+code] || '—';

  const km = (a, b) => { const r = Math.PI / 180, x = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r), y = (b.lat - a.lat) * r; return Math.sqrt(x * x + y * y) * 6371; };
  const deg = (v) => v[0] + v[1] / 60;
  const getJ = (p) => fetch(BASE + p, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('jma ' + r.status); return r.json(); });

  // 測站座標和「哪個預報區用哪個測站」：一個月更新一次，存在這台裝置
  let constP = null;
  function consts() {
    if (constP) return constP;
    try {
      const c = JSON.parse(localStorage.getItem(CONST_KEY) || 'null');
      if (c && Date.now() - c.at < CONST_DAYS * 864e5) return (constP = Promise.resolve(c));
    } catch (e) { /* 重新下載 */ }
    constP = Promise.all([getJ('forecast/const/forecast_area.json'), getJ('amedas/const/amedastable.json')]).then(([fa, at]) => {
      const st = {}; // 有量氣溫的測站：code → [lat, lon, 名稱]
      Object.entries(at).forEach(([code, s]) => { if (s.elems && s.elems[0] === '1') st[code] = [+deg(s.lat).toFixed(4), +deg(s.lon).toFixed(4), s.kjName]; });
      const fc = []; // 預報用的測站：[office, class10, code]
      Object.entries(fa).forEach(([office, list]) => list.forEach((x) => (x.amedas || []).forEach((code) => fc.push([office, x.class10, code]))));
      const c = { at: Date.now(), st, fc };
      try { localStorage.setItem(CONST_KEY, JSON.stringify(c)); } catch (e) { /* 空間不夠就不存 */ }
      return c;
    });
    constP.catch(() => (constP = null));
    return constP;
  }

  const memo = {};
  const cached = (k, ms, fn) => { const m = memo[k]; if (m && Date.now() - m.t < ms) return m.p; const p = fn(); memo[k] = { t: Date.now(), p }; p.catch(() => delete memo[k]); return p; };

  // 最新的 AMeDAS 實測（全國一個檔，10 分鐘更新）
  function latestObs() {
    return cached('obs', 5 * 60000, () => fetch(BASE + 'amedas/data/latest_time.txt', { cache: 'no-cache' }).then((r) => r.text()).then((t) => {
      const k = t.trim().replace(/[-:T]/g, '').slice(0, 14);
      return getJ(`amedas/data/map/${k}.json`).then((m) => ({ time: t.trim(), map: m }));
    }));
  }

  const dateOf = (s) => s.slice(0, 10);
  const num = (v) => (v === '' || v == null ? null : +v);
  // 同一個時間序列裡，挑離這個地點最近的測站
  const nearestArea = (areas, c, loc) => {
    let best = null, bd = Infinity;
    areas.forEach((a) => { const s = c.st[a.area.code]; if (!s) return; const d = km(loc, { lat: s[0], lon: s[1] }); if (d < bd) { bd = d; best = a; } });
    return best || areas[0];
  };

  async function forecast(lat, lon) {
    if (!(lat > 20 && lat < 46.5 && lon > 122 && lon < 154)) return null; // 不在日本附近
    const loc = { lat: +lat, lon: +lon };
    const c = await consts();
    // 最近的預報測站 → 它所屬的府縣預報區
    let pick = null, pd = Infinity;
    c.fc.forEach(([office, class10, code]) => { const s = c.st[code]; if (!s) return; const d = km(loc, { lat: s[0], lon: s[1] }); if (d < pd) { pd = d; pick = { office, class10, code }; } });
    if (!pick || pd > 120) return null; // 太遠（海外或外海）
    const [data, obs] = await Promise.all([
      cached('fc' + pick.office, 20 * 60000, () => getJ(`forecast/data/forecast/${pick.office}.json`)),
      latestObs().catch(() => null),
    ]);
    const days = {};
    const day = (d) => (days[d] = days[d] || { date: d, code: null, pop: null, min: null, max: null });
    const area10 = (areas) => areas.find((a) => a.area.code === pick.class10) || areas.find((a) => a.area.code === pick.office) || areas[0];
    const [short, week] = data;
    // 週間預報（明天起 7 天）
    if (week) {
      const [wx, tp] = week.timeSeries;
      if (wx) { const a = area10(wx.areas); wx.timeDefines.forEach((t, i) => { const d = day(dateOf(t)); if (a.weatherCodes) d.code = a.weatherCodes[i]; if (a.pops && num(a.pops[i]) != null) d.pop = num(a.pops[i]); }); }
      if (tp) { const a = nearestArea(tp.areas, c, loc); tp.timeDefines.forEach((t, i) => { const d = day(dateOf(t)); if (num(a.tempsMin[i]) != null) d.min = num(a.tempsMin[i]); if (num(a.tempsMax[i]) != null) d.max = num(a.tempsMax[i]); }); }
    }
    // 短期預報（今天、明天、後天）比較新，覆蓋上去
    if (short) {
      const [wx, pp, tp] = short.timeSeries;
      if (wx) { const a = area10(wx.areas); wx.timeDefines.forEach((t, i) => { if (a.weatherCodes) day(dateOf(t)).code = a.weatherCodes[i]; }); }
      if (pp) {
        const a = area10(pp.areas), mx = {};
        pp.timeDefines.forEach((t, i) => { const v = num(a.pops[i]); if (v != null) mx[dateOf(t)] = Math.max(mx[dateOf(t)] ?? 0, v); });
        Object.entries(mx).forEach(([d, v]) => (day(d).pop = v));
      }
      if (tp) {
        const a = nearestArea(tp.areas, c, loc);
        tp.timeDefines.forEach((t, i) => { const v = num(a.temps[i]); if (v == null) return; const d = day(dateOf(t)); if (t.slice(11, 13) === '00') d.min = v; else d.max = v; });
      }
    }
    // 現在：離這裡最近、有實測氣溫的 AMeDAS 測站
    let now = null;
    if (obs) {
      let best = null, bd = Infinity;
      Object.entries(c.st).forEach(([code, s]) => { const o = obs.map[code]; if (!o || !o.temp || o.temp[1] !== 0) return; const d = km(loc, { lat: s[0], lon: s[1] }); if (d < bd) { bd = d; best = { code, o, name: s[2] }; } });
      if (best && bd < 40) {
        const o = best.o, rain = o.precipitation1h && o.precipitation1h[1] === 0 ? o.precipitation1h[0] : null;
        now = { temp: o.temp[0], hum: o.humidity && o.humidity[1] === 0 ? o.humidity[0] : null, rain, station: best.name, time: obs.time };
      }
    }
    const list = Object.values(days).filter((d) => d.code || d.max != null || d.min != null).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!list.length) throw new Error('jma empty');
    return { office: pick.office, class10: pick.class10, now, days: list, link: `https://www.jma.go.jp/bosai/forecast/#area_type=offices&area_code=${pick.office}` };
  }

  window.JMA = { forecast, iconOf, label };
})();
