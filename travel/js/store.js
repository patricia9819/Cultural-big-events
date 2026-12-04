/* 資料儲存與共用工具 */
(function () {
  const KEY = 'tabi-note-v1';

  // ---------- 小工具 ----------
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  const WEEK_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

  function parseDate(s) { // 'YYYY-MM-DD' → 本地時間 Date
    if (!s) return null;
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  function toDateStr(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function todayStr() { return toDateStr(new Date()); }
  function addDays(s, n) { const d = parseDate(s); d.setDate(d.getDate() + n); return toDateStr(d); }
  function diffDays(a, b) { return Math.round((parseDate(b) - parseDate(a)) / 86400000); }
  function dateRange(start, end) {
    const out = []; if (!start || !end) return out;
    let cur = start; let guard = 0;
    while (cur <= end && guard++ < 120) { out.push(cur); cur = addDays(cur, 1); }
    return out;
  }
  function fmtMD(s) { const d = parseDate(s); return d ? `${d.getMonth() + 1}/${d.getDate()}` : ''; }
  function fmtDots(s) { const d = parseDate(s); return d ? `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}` : ''; }
  function fmtFull(s) { const d = parseDate(s); return d ? `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日（${WEEK[d.getDay()]}）` : ''; }
  function weekday(s) { const d = parseDate(s); return d ? WEEK[d.getDay()] : ''; }
  function weekdayEn(s) { const d = parseDate(s); return d ? WEEK_EN[d.getDay()] : ''; }

  // 時區換算：把「某時區的當地日期時間」換成 UTC 毫秒
  const dtfCache = {};
  function tzOffsetMin(tz, utcMs) {
    try {
      const f = dtfCache[tz] || (dtfCache[tz] = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
      }));
      const p = {}; f.formatToParts(new Date(utcMs)).forEach((x) => { p[x.type] = x.value; });
      const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
      return Math.round((asUtc - utcMs) / 60000);
    } catch (e) { return 0; }
  }
  function zonedToUtc(dateStr, timeStr, tz) {
    if (!dateStr || !timeStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    const [h, mi] = timeStr.split(':').map(Number);
    const guess = Date.UTC(y, m - 1, d, h, mi);
    if (!tz) return guess;
    const off1 = tzOffsetMin(tz, guess);
    const off2 = tzOffsetMin(tz, guess - off1 * 60000);
    return guess - off2 * 60000;
  }

  function haversineKm(a, b) {
    if (!a || !b || a.lat == null || b.lat == null) return 0;
    const R = 6371, rad = Math.PI / 180;
    const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }
  function fmtDuration(min) {
    if (min == null || isNaN(min)) return '—';
    const h = Math.floor(min / 60), m = Math.round(min % 60);
    return h ? `${h}h ${pad(m)}m` : `${m}m`;
  }
  function fmtNum(n) { return Math.round(n || 0).toLocaleString('en-US'); }

  // ---------- 狀態 ----------
  let state = null;
  const listeners = [];

  function blankDay(date) { return { date, location: null, items: [] }; }

  function syncDays(trip) {
    // 依出發與回程日期重建每日分頁，保留原有行程
    const dates = dateRange(trip.start, trip.end);
    const map = {}; (trip.days || []).forEach((d) => { map[d.date] = d; });
    const days = dates.map((d) => map[d] || blankDay(d));
    // 超出日期範圍但還有行程的天，保留在最後避免資料遺失
    (trip.days || []).forEach((d) => { if (!dates.includes(d.date) && d.items.length) days.push(d); });
    days.sort((a, b) => (a.date < b.date ? -1 : 1));
    trip.days = days;
    return trip;
  }

  function seed() {
    const t = {
      id: uid(), title: '東京冬日散策', destination: '東京', theme: 'tokyo', color: 'blue',
      start: '2027-01-17', end: '2027-01-23',
      city: { name: '東京', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' },
      days: [], shopping: [], todos: [], createdAt: Date.now(),
    };
    syncDays(t);
    const f1 = { id: uid(), number: 'CI 104', airline: 'CI', date: '2027-01-17', from: 'TPE', to: 'NRT', depTime: '12:35', arrTime: '16:35', seat: '', cabin: '經濟艙', aircraft: '', tripId: t.id };
    const f2 = { id: uid(), number: 'CI 101', airline: 'CI', date: '2027-01-23', from: 'NRT', to: 'TPE', depTime: '14:35', arrTime: '17:45', seat: '', cabin: '經濟艙', aircraft: '', tripId: t.id };
    return { version: 1, trips: [t], flights: [f1, f2], airports: {}, settings: { theme: 'auto', apiKey: '', apiHost: 'aerodatabox.p.rapidapi.com', gmapKey: '' } };
  }

  // 舊版預設的範例行程（只刪範例本身，自己新增或匯入的不動）
  const DEMO = {
    items: ['16:35|抵達成田機場', '17:30|京成 Skyliner 前往上野', '19:00|飯店 Check-in', '20:00|阿美橫町晚餐', '09:00|淺草寺・雷門', '11:30|東京晴空塔', '14:30|合羽橋道具街', '18:00|SHIBUYA SKY 看夜景', '10:00|明治神宮', '12:30|表參道午餐'],
    shop: ['人形燒', '晴空塔限定小物', '合利他命 EX Plus'],
    todos: ['換日圓現金', '購買日本 eSIM 網卡', 'Visit Japan Web 填寫入境資料'],
  };
  function removeDemo(t) {
    if (!t.demo) return;
    t.days.forEach((d) => { d.items = (d.items || []).filter((x) => !DEMO.items.includes(`${x.time}|${x.title}`)); });
    t.shopping = t.shopping.filter((x) => !DEMO.shop.includes(x.name));
    t.todos = t.todos.filter((x) => !DEMO.todos.includes(x.text));
    delete t.demo;
  }

  function load() {
    try {
      // 唯讀分享檔：資料直接來自檔案裡打包的內容
      const raw = window.TABI_SNAPSHOT ? JSON.stringify(window.TABI_SNAPSHOT) : localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : seed();
    } catch (e) { state = seed(); }
    state.trips = state.trips || []; state.flights = state.flights || []; state.airports = state.airports || {}; state.deleted = state.deleted || {};
    state.settings = Object.assign({ theme: 'auto', apiKey: '', apiHost: 'aerodatabox.p.rapidapi.com', gmapKey: '' }, state.settings || {});
    state.trips.forEach((t) => { t.shopping = t.shopping || []; t.todos = t.todos || []; syncDays(t); });
    state.trips.forEach(removeDemo);
    // 舊版匯入把交通時間寫在備註第一行 →搬到 travelMin
    state.trips.forEach((t) => t.days.forEach((d) => (d.items || []).forEach((it) => {
      const m = (it.note || '').match(/^交通約 (?:(\d+) 小時 )?(\d+) 分鐘\n?/);
      if (m && !it.travelMin) { it.travelMin = (+m[1] || 0) * 60 + +m[2]; it.note = it.note.slice(m[0].length); }
    })));
    snapshot();
    write();
    return state;
  }
  function write() { if (window.TABI_READONLY) return; try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); } }

  // ---------- 雲端同步用：每趟旅程、每個航班記錄最後修改時間 t，刪除的記在 deleted ----------
  let snap = {};
  const recJson = (r) => { const { t, ...rest } = r; return JSON.stringify(rest); };
  function snapshot() { snap = {}; ['trips', 'flights'].forEach((k) => state[k].forEach((r) => (snap[r.id] = recJson(r)))); }
  function stamp() {
    const now = Date.now(), seen = new Set(); let changed = false;
    ['trips', 'flights'].forEach((k) => state[k].forEach((r) => {
      seen.add(r.id); const j = recJson(r);
      if (snap[r.id] !== j) { r.t = now; snap[r.id] = j; changed = true; }
    }));
    Object.keys(snap).forEach((id) => { if (!seen.has(id)) { state.deleted[id] = now; delete snap[id]; changed = true; } });
    return changed;
  }
  function save(silent) {
    const changed = stamp();
    write();
    if (!silent) listeners.forEach((fn) => fn());
    if (changed && window.Sync) window.Sync.changed();
  }
  // 要同步的內容（設定、API 金鑰只留在這台裝置）
  const payload = () => ({ trips: state.trips, flights: state.flights, airports: state.airports, deleted: state.deleted });
  function merge(local, remote, mode) {
    if (mode === 'replace') return { trips: remote.trips || [], flights: remote.flights || [], airports: Object.assign({}, local.airports, remote.airports), deleted: Object.assign({}, remote.deleted) };
    const deleted = Object.assign({}, remote.deleted);
    Object.entries(local.deleted || {}).forEach(([id, tm]) => { deleted[id] = Math.max(deleted[id] || 0, tm); });
    const pick = (a = [], b = []) => {
      const m = new Map();
      [...b, ...a].forEach((r) => { const o = m.get(r.id); if (!o || (r.t || 0) >= (o.t || 0)) m.set(r.id, r); }); // 同時間以這台為準
      return [...m.values()].filter((r) => !(deleted[r.id] >= (r.t || 0)));
    };
    return { trips: pick(local.trips, remote.trips), flights: pick(local.flights, remote.flights), airports: Object.assign({}, remote.airports, local.airports), deleted };
  }
  const byId = (a) => (a || []).slice().sort((x, y) => (x.id < y.id ? -1 : 1));
  const sortKeys = (o) => Object.keys(o || {}).sort().reduce((r, k) => ((r[k] = o[k]), r), {});
  const canon = (d) => JSON.stringify([byId(d.trips), byId(d.flights), sortKeys(d.deleted), sortKeys(d.airports)]);
  function applyMerged(m) {
    state.trips = JSON.parse(JSON.stringify(m.trips)); state.flights = JSON.parse(JSON.stringify(m.flights));
    state.airports = m.airports || {}; state.deleted = m.deleted || {};
    state.trips.forEach((t) => { t.shopping = t.shopping || []; t.todos = t.todos || []; syncDays(t); });
    snapshot(); write();
  }

  function airport(code) {
    if (!code) return null;
    code = code.toUpperCase();
    return (window.AIRPORTS && window.AIRPORTS[code]) || (state && state.airports[code]) || null;
  }

  window.Store = {
    get state() { return state; }, load, save, seed, syncDays, onChange: (fn) => listeners.push(fn),
    trip: (id) => state.trips.find((t) => t.id === id),
    airport,
    payload, merge, canon, applyMerged,
    // 還原備份：當成這台裝置剛改過，同步時會覆蓋雲端同一筆
    replaceAll(data) {
      const old = state ? [...state.trips, ...state.flights].map((r) => r.id) : [];
      localStorage.setItem(KEY, JSON.stringify(data)); load();
      const now = Date.now(), keep = new Set([...state.trips, ...state.flights].map((r) => r.id));
      [...state.trips, ...state.flights].forEach((r) => { r.t = now; delete state.deleted[r.id]; });
      old.forEach((id) => { if (!keep.has(id)) state.deleted[id] = now; });
      snapshot(); write(); listeners.forEach((fn) => fn()); if (window.Sync) window.Sync.changed();
    },
    reset() {
      const old = [...state.trips, ...state.flights].map((r) => r.id), now = Date.now();
      localStorage.removeItem(KEY); load();
      old.forEach((id) => { state.deleted[id] = now; });
      [...state.trips, ...state.flights].forEach((r) => { r.t = now; });
      snapshot(); write(); if (window.Sync) window.Sync.changed();
    },
  };
  window.U = { uid, esc, pad, parseDate, toDateStr, todayStr, addDays, diffDays, dateRange, fmtMD, fmtDots, fmtFull, weekday, weekdayEn, zonedToUtc, tzOffsetMin, haversineKm, fmtDuration, fmtNum, WEEK };
})();
