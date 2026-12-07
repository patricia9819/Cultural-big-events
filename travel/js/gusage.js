/* 旅帖 TABI NOTE ── Google Maps Platform 用量控管
   每一次呼叫 Google 前都先問 GUsage.can()，成功送出後 GUsage.hit() 記一筆。
   依計費項目（SKU）按月統計，超過自訂上限就停止呼叫（改用免費的 OpenStreetMap 或直線）。
   背景類請求（地圖自動定位）在上限的 90% 就先停，留額度給你主動操作的請求。
   統計和上限只存在這台裝置（localStorage），不會同步到雲端。 */
(function () {
  const KEY = 'tabi-gusage';
  // 計費項目：名稱、預設每月上限（遠低於 Google 每月免費額度）
  const SKU = {
    autocomplete: ['景點搜尋建議（Autocomplete）', 1500],
    details: ['地點座標（Place Details Essentials）', 2000],
    detailsPlus: ['評分與營業時間（Place Details Enterprise）', 200],
    textId: ['地點比對（Text Search IDs Only，免費）', 3000],
    routes: ['路線與交通時間（Routes API）', 1000],
  };
  const month = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
  let data;
  function load() {
    try { data = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { data = null; }
    if (!data || data.month !== month()) data = { month: month(), counts: {}, limits: (data && data.limits) || {}, history: (data && data.history) || {} };
  }
  function write() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  load();
  const roll = () => { if (data.month !== month()) { data.history[data.month] = data.counts; const ks = Object.keys(data.history).sort(); while (ks.length > 6) delete data.history[ks.shift()]; data.month = month(); data.counts = {}; write(); } };
  const limit = (s) => (data.limits[s] != null ? data.limits[s] : SKU[s][1]);
  const warned = {};
  const api = {
    SKU,
    // essential：使用者主動按下的操作；背景請求在 90% 就停
    can(s, essential) {
      roll();
      const n = data.counts[s] || 0, lim = limit(s);
      const ok = n < (essential ? lim : Math.floor(lim * 0.9));
      if (!ok && !warned[s] && window.TABI_TOAST) { warned[s] = 1; window.TABI_TOAST(`本月「${SKU[s][0]}」已達你設定的上限，先改用免費服務`); }
      return ok;
    },
    hit(s) { roll(); data.counts[s] = (data.counts[s] || 0) + 1; write(); },
    count: (s) => { roll(); return data.counts[s] || 0; },
    limit,
    setLimit(s, v) { if (v === '' || v == null || isNaN(+v)) delete data.limits[s]; else data.limits[s] = Math.max(0, Math.floor(+v)); delete warned[s]; write(); },
    stats() { roll(); return Object.keys(SKU).map((s) => ({ sku: s, name: SKU[s][0], count: data.counts[s] || 0, limit: limit(s) })); },
    month: () => data.month,
  };
  window.GUsage = api;
})();
