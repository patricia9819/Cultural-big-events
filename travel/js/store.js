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
      days: [], shopping: [], todos: [], createdAt: Date.now(), demo: true,
    };
    syncDays(t);
    const it = (o) => Object.assign({ id: uid(), time: '', endTime: '', title: '', place: '', transport: '', mustGo: false, costs: [], note: '', desc: '', booking: { need: false, date: '', url: '', done: false } }, o);
    t.days[0].items = [
      it({ time: '16:35', title: '抵達成田機場', place: '成田國際機場 第2航廈', transport: 'plane', note: 'CI 104 · 領行李後先去 B1 買 Skyliner 票' }),
      it({ time: '17:30', title: '京成 Skyliner 前往上野', place: '京成上野駅', transport: 'train', costs: [{ label: '車票', amount: 2580, currency: 'JPY' }], note: '約 41 分鐘，可用 Suica 進站' }),
      it({ time: '19:00', title: '飯店 Check-in', place: '上野 御徒町 飯店', transport: 'walk' }),
      it({ time: '20:00', title: '阿美橫町晚餐', place: 'アメ横商店街', transport: 'walk', note: '海鮮丼、烤串，現金比較方便' }),
    ];
    const asakusa = it({ time: '09:00', title: '淺草寺・雷門', place: '浅草寺', transport: 'subway', mustGo: true, note: '早點去人比較少，仲見世通買人形燒',
      desc: '淺草寺是東京最古老的寺院，創建於西元 628 年。雷門上巨大的紅燈籠高約 3.9 公尺，是東京最具代表性的拍照點。穿過雷門後的仲見世通長約 250 公尺，兩側約有 90 家老店，販售人形燒、仙貝、和風雜貨。本堂供奉觀世音菩薩，可以抽籤（100 日圓），抽到凶籤綁在籤架上即可。' });
    const skytree = it({ time: '11:30', title: '東京晴空塔', place: '東京スカイツリー', transport: 'walk', mustGo: true,
      costs: [{ label: '天望甲板門票', amount: 2400, currency: 'JPY' }, { label: '天望迴廊加購', amount: 1000, currency: 'JPY' }],
      booking: { need: true, date: '2027-01-10', url: 'https://www.tokyo-skytree.jp/', done: false },
      desc: '高 634 公尺，是世界最高的自立式電波塔。350 公尺的天望甲板可以 360 度眺望東京，天氣好時能看到富士山；450 公尺的天望迴廊是螺旋坡道玻璃走廊。下方的東京晴空街道有超過 300 間店鋪，以及墨田水族館。' });
    t.days[1].items = [
      asakusa, skytree,
      it({ time: '14:30', title: '合羽橋道具街', place: 'かっぱ橋道具街', transport: 'bus', note: '逛廚具、食物模型' }),
      it({ time: '18:00', title: 'SHIBUYA SKY 看夜景', place: 'SHIBUYA SKY', transport: 'subway', mustGo: true,
        costs: [{ label: '門票（網路預購）', amount: 2700, currency: 'JPY' }],
        booking: { need: true, date: '2027-01-14', url: 'https://www.shibuya-scramble-square.com/sky/', done: false } }),
    ];
    t.days[2].items = [
      it({ time: '10:00', title: '明治神宮', place: '明治神宮', transport: 'train', note: '從原宿站走過去' }),
      it({ time: '12:30', title: '表參道午餐', place: '表参道', transport: 'walk', costs: [{ label: '午餐', amount: 2000, currency: 'JPY' }] }),
    ];
    t.shopping = [
      { id: uid(), name: '人形燒', qty: '2 盒', price: '¥800', note: '木村家本舖', done: false, link: { date: '2027-01-18', itemId: asakusa.id } },
      { id: uid(), name: '晴空塔限定小物', qty: '1', price: '', note: '', done: false, link: { date: '2027-01-18', itemId: skytree.id } },
      { id: uid(), name: '合利他命 EX Plus', qty: '2', price: '', note: '藥妝店比價', done: false, link: null },
    ];
    t.todos = [
      { id: uid(), text: '換日圓現金', done: false },
      { id: uid(), text: '購買日本 eSIM 網卡', done: false },
      { id: uid(), text: 'Visit Japan Web 填寫入境資料', done: false },
    ];
    const f1 = { id: uid(), number: 'CI 104', airline: 'CI', date: '2027-01-17', from: 'TPE', to: 'NRT', depTime: '12:35', arrTime: '16:35', seat: '', cabin: '經濟艙', aircraft: '', tripId: t.id };
    const f2 = { id: uid(), number: 'CI 101', airline: 'CI', date: '2027-01-23', from: 'NRT', to: 'TPE', depTime: '14:35', arrTime: '17:45', seat: '', cabin: '經濟艙', aircraft: '', tripId: t.id };
    return { version: 1, trips: [t], flights: [f1, f2], airports: {}, settings: { theme: 'auto', apiKey: '', apiHost: 'aerodatabox.p.rapidapi.com' } };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : seed();
    } catch (e) { state = seed(); }
    state.trips = state.trips || []; state.flights = state.flights || []; state.airports = state.airports || {};
    state.settings = Object.assign({ theme: 'auto', apiKey: '', apiHost: 'aerodatabox.p.rapidapi.com' }, state.settings || {});
    state.trips.forEach((t) => { t.shopping = t.shopping || []; t.todos = t.todos || []; syncDays(t); });
    save(true);
    return state;
  }
  function save(silent) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { console.warn('save failed', e); }
    if (!silent) listeners.forEach((fn) => fn());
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
    replaceAll(data) { localStorage.setItem(KEY, JSON.stringify(data)); load(); save(); },
    reset() { localStorage.removeItem(KEY); load(); save(); },
  };
  window.U = { uid, esc, pad, parseDate, toDateStr, todayStr, addDays, diffDays, dateRange, fmtMD, fmtDots, fmtFull, weekday, weekdayEn, zonedToUtc, tzOffsetMin, haversineKm, fmtDuration, fmtNum, WEEK };
})();
