/* 旅帖 TABI NOTE ── 主程式：畫面、互動、編輯器 */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = U.esc;
  const S = () => Store.state;

  // ---------- 圖示 ----------
  const ICONS = {
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', note: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7M9 7h4"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', chev: '<path d="M9 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
    more: '<circle class="f" cx="5" cy="12" r="1.7"/><circle class="f" cx="12" cy="12" r="1.7"/><circle class="f" cx="19" cy="12" r="1.7"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/>',
    pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
    route: '<circle cx="6" cy="18" r="2.2"/><circle cx="18" cy="6" r="2.2"/><path d="M8 18h6a3 3 0 000-6h-4a3 3 0 010-6h6"/>',
    plane: '<path class="f" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>',
    passport: '<rect x="5" y="3" width="14" height="18" rx="2.5"/><circle cx="12" cy="10" r="3"/><path d="M9 16.5h6"/>',
    suitcase: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M8 11v5M16 11v5"/>',
    settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
    upload: '<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>', download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3"/>', check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>', list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17"/>',
    ticket: '<path d="M3 7h18v3a2 2 0 000 4v3H3v-3a2 2 0 000-4V7z"/><path d="M14 7.5v9" stroke-dasharray="1.5 2.5"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7"/>', search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    cal: '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', grip: '<circle class="f" cx="9" cy="6" r="1.4"/><circle class="f" cx="15" cy="6" r="1.4"/><circle class="f" cx="9" cy="12" r="1.4"/><circle class="f" cx="15" cy="12" r="1.4"/><circle class="f" cx="9" cy="18" r="1.4"/><circle class="f" cx="15" cy="18" r="1.4"/>',
    up: '<path d="M7 17L17 7M9 7h8v8"/>', down: '<path d="M7 7l10 10M17 9v8H9"/>', chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>', star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
  };
  // 交通方式圖示（線條風格，一眼就能分辨）
  Object.assign(ICONS, {
    m_walk: '<circle class="f" cx="13.5" cy="4.2" r="2"/><path d="M12.5 8.5l-2.7 5.7 3.4 2.6V21.5M12.5 8.5l2.6 3.4 3.4 1.2M9.8 14.2L7.2 21.5M12.5 8.5L8.6 10.4 7 13.6"/>',
    m_transit: '<rect x="5" y="3" width="14" height="14.5" rx="3"/><path d="M5 11h14M8.5 6.3h7M8 17.5v3M16 17.5v3"/><circle class="f" cx="8.6" cy="14.2" r="1.1"/><circle class="f" cx="15.4" cy="14.2" r="1.1"/>',
    m_bus: '<rect x="5" y="3" width="14" height="14.5" rx="3"/><path d="M5 11h14M8.5 6.3h7M8 17.5v3M16 17.5v3"/><circle class="f" cx="8.6" cy="14.2" r="1.1"/><circle class="f" cx="15.4" cy="14.2" r="1.1"/>',
    m_train: '<rect x="6" y="2.8" width="12" height="14.2" rx="3.6"/><path d="M6 9.8h12M9.5 2.8v7M14.5 2.8v7M8.6 17l-2.4 4.2M15.4 17l2.4 4.2M7.4 19.2h9.2"/><circle class="f" cx="9.3" cy="13.4" r="1.1"/><circle class="f" cx="14.7" cy="13.4" r="1.1"/>',
    m_subway: '<rect x="6" y="2.8" width="12" height="14.2" rx="3.6"/><path d="M6 9.8h12M8.6 17l-2.4 4.2M15.4 17l2.4 4.2M7.4 19.2h9.2M9.5 6.3h5"/><circle class="f" cx="9.3" cy="13.4" r="1.1"/><circle class="f" cx="14.7" cy="13.4" r="1.1"/>',
    m_shinkansen: '<path d="M2.5 16.5c0-5 4.5-9 11.5-9h3.2a4.3 4.3 0 014.3 4.3v4.7z"/><path d="M13 7.5v4.3h8.5M2.5 16.5h19M5 20.5h14"/><circle class="f" cx="7.5" cy="13.5" r="1"/>',
    m_taxi: '<path d="M5.2 16.8H3.5v-4.2l2.1-4.8A2 2 0 017.4 6.6h9.2a2 2 0 011.8 1.2l2.1 4.8v4.2h-1.7"/><path d="M3.5 12.4h17M9.3 16.8h5.4M10 3.3h4v3.3h-4z"/><circle cx="7.3" cy="16.8" r="2"/><circle cx="16.7" cy="16.8" r="2"/>',
    m_car: '<path d="M5.2 16.8H3.5v-4.2l2.1-4.8A2 2 0 017.4 6.6h9.2a2 2 0 011.8 1.2l2.1 4.8v4.2h-1.7"/><path d="M3.5 12.4h17M9.3 16.8h5.4"/><circle cx="7.3" cy="16.8" r="2"/><circle cx="16.7" cy="16.8" r="2"/>',
    m_ship: '<path d="M3 14.5l2.2 5.5h13.6l2.2-5.5z"/><path d="M6.5 14.5V9h11v5.5M12 9V3.5M12 4.5h4l-1 2h-3"/>',
    m_bike: '<circle cx="5.8" cy="16" r="3.6"/><circle cx="18.2" cy="16" r="3.6"/><path d="M5.8 16l3.8-7h6.3l2.3 7M9.6 9l3.6 7H5.8M14 5.8h3.2"/>',
    m_plane: '<path class="f" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>',
  });
  // 行程類別圖示（沒有其他資訊的卡片右邊會顯示）
  Object.assign(ICONS, {
    c_hotel: '<path d="M3 19V6M3 15h18v4M21 15v-2.5a3 3 0 00-3-3h-7V15"/><circle cx="7" cy="11.5" r="2"/>',
    c_shop: '<path d="M5 11v9h14v-9"/><path d="M3.5 10L5 5h14l1.5 5a2.3 2.3 0 01-4.2 1.3 2.4 2.4 0 01-4.3 0 2.4 2.4 0 01-4.3 0A2.3 2.3 0 013.5 10z"/><path d="M10 20v-4.5h4V20"/>',
    c_street: '<path d="M3 20h18M4.5 20V9.5l3.5-3 3.5 3V20M12.5 20V7l3.5-3 3.5 3v13"/><path d="M7 12h2M7 15.5h2M15 10h2M15 13.5h2"/>',
    c_shrine: '<path d="M3 5.2c3.5 1 14.5 1 18 0M5 9.2h14M7 6.4V21M17 6.4V21M12 6.2v3"/>',
    c_temple: '<path d="M3.5 9.5L12 4l8.5 5.5M5.5 9.5h13M7 9.5V14M17 9.5V14M3 14h18M6 14v6M18 14v6M10 20v-3.5h4V20"/>',
    c_food: '<path d="M3 11h18a9 9 0 01-18 0z"/><path d="M8 20.5h8M13.5 3l-2.5 7M18.5 3.5L14.5 10"/>',
    c_cafe: '<path d="M4 9h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5V9z"/><path d="M16 10h1.5a2.5 2.5 0 010 5H16M8 3.5v3M12 3.5v3"/>',
    c_tower: '<path d="M12 2v3M8.5 21L11 5h2l2.5 16M6.5 21h11M9.8 11h4.4M9.2 15.5h5.6"/>',
    c_light: '<path d="M9 21l1-12h4l1 12M7.5 21h9M9.5 9h5l-.5-3h-4zM12 6V4M5 6.5l2 .8M19 6.5l-2 .8"/>',
    c_garden: '<path d="M12 21v-5.5"/><path d="M12 15.5a5.5 5.5 0 01-5.5-5.5c0-3 2.5-6 5.5-7 3 1 5.5 4 5.5 7a5.5 5.5 0 01-5.5 5.5z"/><path d="M7 21h10"/>',
    c_bridge: '<path d="M2.5 14.5h19M3 14.5c3-6.5 15-6.5 18 0M7 14.5V20M17 14.5V20M12 10v4.5M2.5 20h19"/>',
    c_sea: '<path d="M3 15c2 0 2-2 4.5-2S9.5 15 12 15s2-2 4.5-2 2.5 2 4.5 2M3 19.5c2 0 2-2 4.5-2s2 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2"/><circle cx="16.5" cy="7" r="3"/>',
    c_house: '<path d="M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5"/>',
    c_kimono: '<path d="M8 3l4 5 4-5 4.5 3.5-2 4-2.5-1.2V21H8V9.3l-2.5 1.2-2-4z"/><path d="M8 13.5h8"/>',
    leaf: '<path d="M5.5 18.5C2.5 10.5 9 4 20 4c.4 11-6 17.5-14.5 14.5z"/><path d="M3.5 21c2.5-5.5 6.5-9 11-11"/>',
    c_toy: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M10 8.5h.01"/>',
  });
  const CATS = [
    ['c_hotel', /飯店|酒店|旅館|民宿|hotel|inn\b|ホテル|旅店|伍德/i],
    ['c_food', /料理|餐|拉麵|ラーメン|壽司|寿司|麵|食堂|燒肉|焼肉|Tantan|たんたん|Table|AFURI|Green Asia|Injoy|Monyeo|咲弥|咬彌|ナタラジ|娜塔拉吉|restaurant|レストラン/i],
    ['c_cafe', /咖啡|星巴克|スターバックス|cafe|coffee|starbucks|カフェ|喫茶/i],
    ['c_toy', /C-?Pla|扭蛋|ガチャ/i],
    ['plane', /機場|空港|航廈|airport|terminal/i],
    ['m_train', /站|駅|station/i],
    ['c_kimono', /和服|着物|浴衣|kimono/i],
    ['bag', /PARCO|LOFT|百貨|AQUA\s*CiTY台場$|DECKS|購物|mall|outlet|109|ロフト|アクアシティお台場 東京/i],
    ['c_street', /商店街|街道|通り|夢通|小町通|商店|ストリート/],
    ['c_shrine', /神社|八幡宮|鳥居|神宮/],
    ['c_temple', /寺|雷門/],
    ['c_light', /燈塔|灯台|シーキャンドル/],
    ['c_tower', /(塔|タワー|SKY|スカイツリー|觀景台|展望|鐘)(?!城)/i],
    ['c_garden', /花園|公園|苑|庭園|garden|park/i],
    ['c_bridge', /橋/],
    ['m_ship', /船|CRUISE|碼頭|乗船|水上バス|冰川|氷川丸|日本丸/i],
    ['c_sea', /淵|海灘|海岸|ビーチ|beach/i],
    ['c_house', /館|之家|の家|博物|美術|倉庫|museum/i],
    ['c_shop', /店|shop|store/i],
  ];
  const itemCat = (it) => { const s = `${it.title || ''} ${it.place || ''}`; const c = CATS.find(([, re]) => re.test(s)); return c ? c[0] : 'pin'; };
  const icon = (n, c = '') => `<svg class="ico ${c}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  const TRANSPORT = {
    walk: ['🚶', '走路', 'walking'], transit: ['🚏', '大眾運輸', 'transit'], train: ['🚃', '列車', 'transit'], subway: ['🚇', '地鐵', 'transit'], bus: ['🚌', '巴士', 'transit'],
    shinkansen: ['🚄', '新幹線/高鐵', 'transit'], taxi: ['🚕', '計程車', 'driving'], car: ['🚗', '開車', 'driving'], ship: ['⛴️', '船', ''],
    bike: ['🚲', '單車', 'bicycling'], plane: ['✈️', '飛機', ''],
  };
  // 卡片之間可以選的交通方式（舊資料裡的其他方式仍照樣顯示）
  const LEG_MODES = ['walk', 'train', 'bus', 'taxi', 'plane', 'ship'];
  const CUR = { JPY: '¥', TWD: 'NT$', KRW: '₩', USD: 'US$', EUR: '€', HKD: 'HK$', THB: '฿', SGD: 'S$', GBP: '£', MYR: 'RM', VND: '₫', CNY: 'CN¥', AUD: 'A$' };
  // 時間欄的停留時間：1h30m、45m
  const stayText = (it) => {
    if (!it.time || !it.endTime) return '';
    const [a, b] = [it.time, it.endTime].map((s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; });
    const m = b - a; if (!(m > 0)) return '';
    return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? `${m % 60}m` : ''}` : `${m}m`;
  };
  // 預約時間的說法：kind = 'by'（這個時間前要完成）、'from'（這個時間起開放預約）、''（只記日期）
  const bookWhen = (b, full) => {
    if (!b.date && !b.time) return '';
    const when = `${b.date ? (full ? `${U.fmtMD(b.date)}（${U.weekday(b.date)}）` : U.fmtMD(b.date)) : ''}${b.time ? ' ' + esc(b.time) : ''}`.trim();
    if (b.done) return when;
    return b.kind === 'from' ? `${when} 起開放預約` : b.kind === 'by' ? `${when} 前要完成` : `預約／開賣 ${when}`;
  };
  const fmtTravel = (m) => (m >= 60 ? `${Math.floor(m / 60)} 小時${m % 60 ? ` ${m % 60} 分` : ''}` : `${m} 分鐘`);
  const money = (c) => `${CUR[c.currency] || c.currency + ' '}${Number(c.amount).toLocaleString('en-US')}`;

  const ui = { homeTab: 'up', tripTab: 'plan', dayIdx: {}, ppYear: 'all', lastRoute: '' };

  // ---------- 小元件：提示、底部表單 ----------
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2600);
  }
  // 視窗打開時把背景固定住：內容不用捲動時，滑動也不會帶動後面的行程表
  let lockY = null;
  function lockScroll() {
    if (lockY !== null) return;
    lockY = window.scrollY;
    document.body.style.top = `-${lockY}px`;
    document.body.classList.add('no-scroll');
  }
  function unlockScroll() {
    if (lockY === null) return;
    const y = lockY; lockY = null;
    document.body.classList.remove('no-scroll'); document.body.style.top = '';
    window.scrollTo(0, y);
  }
  function openSheet({ title, body, foot = '', cls = '', onMount, onClose }) {
    const root = $('#sheets');
    const wrap = document.createElement('div');
    wrap.className = 'sheet-wrap';
    wrap.innerHTML = `<div class="sheet-backdrop"></div><section class="sheet ${cls}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="sheet-grab"></div>
      <header class="sheet-head"><h3>${esc(title)}</h3><button class="icon-btn" data-close aria-label="關閉">${icon('close')}</button></header>
      <div class="sheet-body">${body}</div>${foot ? `<footer class="sheet-foot">${foot}</footer>` : ''}</section>`;
    root.appendChild(wrap);
    lockScroll();
    requestAnimationFrame(() => wrap.classList.add('open'));
    const close = () => {
      wrap.classList.remove('open'); wrap.classList.add('closing');
      setTimeout(() => { wrap.remove(); if (!$('#sheets').children.length) { unlockScroll(); if (window.Sync) Sync.flush(); } onClose && onClose(); }, 280);
    };
    wrap.querySelector('.sheet-backdrop').onclick = close;
    wrap.querySelector('[data-close]').onclick = close;
    // 手機上往下拉關閉
    const grab = wrap.querySelector('.sheet-grab'), sheet = wrap.querySelector('.sheet');
    let sy = null;
    grab.addEventListener('pointerdown', (e) => { sy = e.clientY; grab.setPointerCapture(e.pointerId); });
    grab.addEventListener('pointermove', (e) => { if (sy != null) sheet.style.transform = `translateY(${Math.max(0, e.clientY - sy)}px)`; });
    grab.addEventListener('pointerup', (e) => { const d = e.clientY - sy; sy = null; sheet.style.transform = ''; if (d > 90) close(); });
    onMount && onMount(wrap.querySelector('.sheet'), close);
    return close;
  }
  // 飲食小卡：全螢幕顯示給店家看（深色模式也維持白底）。開 App 時先載好，沒網路時也打得開
  const DIET_SRC = 'img/diet-card.webp';
  let dietImg = null;
  function preloadDiet() { if (!dietImg) { dietImg = new Image(); dietImg.onerror = () => { dietImg = null; }; dietImg.src = DIET_SRC; } }
  function showDietCard() {
    const root = $('#sheets'); if (root.querySelector('.diet-view')) return;
    preloadDiet();
    const wrap = document.createElement('div');
    wrap.className = 'diet-view'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-modal', 'true'); wrap.setAttribute('aria-label', '飲食小卡');
    wrap.innerHTML = `<img src="${DIET_SRC}" alt="日文飲食小卡：我們是台灣的素食者，可以吃蛋和乳製品，不吃肉、海鮮、柴魚高湯和蔥蒜韭菜洋蔥等"><button class="icon-btn" aria-label="關閉">${icon('close')}</button>`;
    wrap.querySelector('img').onerror = () => { close(); toast('小卡載入失敗，請確認網路後再試一次'); };
    root.appendChild(wrap); lockScroll();
    requestAnimationFrame(() => wrap.classList.add('open'));
    let closed = false;
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    function close() {
      if (closed) return; closed = true;
      document.removeEventListener('keydown', onKey); wrap.classList.remove('open');
      setTimeout(() => { wrap.remove(); if (!root.children.length) { unlockScroll(); if (window.Sync) Sync.flush(); } }, 240);
    }
    document.addEventListener('keydown', onKey);
    wrap.onclick = close; wrap.querySelector('button').focus({ preventScroll: true });
  }
  function confirmBox(msg, okText = '刪除') {
    return new Promise((res) => {
      let done = false;
      const close = openSheet({
        title: '確認', cls: 'sheet-sm', body: `<p class="confirm-msg">${esc(msg)}</p>`,
        foot: `<button class="btn ghost" data-no>取消</button><button class="btn danger" data-yes>${esc(okText)}</button>`,
        onMount: (el, c) => {
          el.querySelector('[data-no]').onclick = () => { done = true; res(false); c(); };
          el.querySelector('[data-yes]').onclick = () => { done = true; res(true); c(); };
        },
        onClose: () => { if (!done) res(false); },
      });
      return close;
    });
  }
  const jelly = (name, on, label) => `<label class="jelly-row"><span>${label}</span><span class="jelly"><input type="checkbox" name="${name}" ${on ? 'checked' : ''}><i></i></span></label>`;

  // ---------- 天氣（Open-Meteo，免金鑰） ----------
  // 天氣代碼 → [圖示 SVG, 說明]；雷雨但降雨機率低時用「可能有雷雨」
  const WX = (c, prob, night) => {
    const r = WxIcon.code(c, night);
    return c === 95 && prob != null && prob < 50 ? [WxIcon.svg('tstorms'), '可能有雷雨'] : r;
  };
  // Open-Meteo 每日的 weather_code 是「當天最糟的一小時」（只下一小時毛毛雨整天就算雨），
  // 跟手機天氣 App 的「代表天氣」差很多。改用白天 7–20 點的逐時資料自己判斷
  function dayWx(w, i) {
    const date = w.daily.time[i], h = w.hourly || {};
    const fallback = { code: w.daily.weather_code[i], prob: w.daily.precipitation_probability_max[i] };
    if (!h.time) return fallback;
    const idx = [];
    h.time.forEach((t, k) => { if (t.startsWith(date)) { const hr = +t.slice(11, 13); if (hr >= 7 && hr <= 20) idx.push(k); } });
    if (idx.length < 6 || idx.some((k) => h.weather_code[k] == null)) return fallback;
    const wet = idx.filter((k) => (h.precipitation[k] || 0) >= 0.2 && h.weather_code[k] >= 51);
    const sum = idx.reduce((a, k) => a + (h.precipitation[k] || 0), 0);
    const probs = idx.map((k) => h.precipitation_probability[k]).filter((v) => v != null);
    const prob = probs.length ? Math.max(...probs) : fallback.prob;
    let code;
    if (wet.length >= 2 || sum >= 1) {
      if (idx.some((k) => h.weather_code[k] >= 95)) code = Math.max(...idx.map((k) => h.weather_code[k]));
      else { const cnt = {}; wet.forEach((k) => (cnt[h.weather_code[k]] = (cnt[h.weather_code[k]] || 0) + 1)); code = +Object.keys(cnt).sort((x, y) => cnt[y] - cnt[x] || y - x)[0] || fallback.code; }
    } else if (idx.filter((k) => h.weather_code[k] === 45 || h.weather_code[k] === 48).length >= 4) code = 45;
    else {
      const cc = idx.reduce((a, k) => a + (h.cloud_cover[k] || 0), 0) / idx.length;
      code = cc < 20 ? 0 : cc < 45 ? 1 : cc < 75 ? 2 : 3;
    }
    return { code, prob };
  }
  // 綜合多個預報模式：溫度、雨量、雲量、濕度取平均（商業天氣服務也是混合多個模式），
  // 天氣代碼、白天/夜晚、降雨機率用 Open-Meteo 預設模式（best_match）的
  const WX_MODELS = ['best_match', 'ecmwf_ifs025', 'gfs_seamless', 'icon_seamless', 'jma_seamless'];
  const WX_PICK = ['weather_code', 'is_day', 'precipitation_probability', 'precipitation_probability_max'];
  function blendModels(j, models) {
    ['current', 'hourly', 'daily'].forEach((sec) => {
      const o = j[sec]; if (!o) return;
      const names = new Set();
      Object.keys(o).forEach((k) => models.forEach((m) => { if (k.endsWith('_' + m)) names.add(k.slice(0, -m.length - 1)); }));
      names.forEach((name) => {
        if (name in o) return;
        const vals = models.map((m) => o[name + '_' + m]).filter((v) => v !== undefined);
        const order = WX_PICK.includes(name) ? vals : null; // best_match 排第一
        const one = (arr) => { if (order) return arr.find((v) => v != null) ?? null; const nums = arr.filter((v) => typeof v === 'number'); return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null; };
        const arr = vals.find(Array.isArray);
        o[name] = arr ? arr.map((_, i) => one(vals.map((v) => (Array.isArray(v) ? v[i] : null)))) : one(vals);
      });
    });
    if (!j.daily || !j.daily.temperature_2m_max || j.daily.temperature_2m_max[0] == null) throw new Error('weather');
    return j;
  }
  const wxCache = {};
  function getWeather(lat, lon) {
    const k = `${(+lat).toFixed(2)},${(+lon).toFixed(2)}`;
    const c = wxCache[k];
    if (c && Date.now() - c.t < 30 * 60000) return c.p;
    const base = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,is_day&hourly=weather_code,precipitation,precipitation_probability,cloud_cover&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16`;
    const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error('weather'); return r.json(); });
    // JMA 只涵蓋日本附近；其他地方不用
    const inJapan = lat > 20 && lat < 50 && lon > 118 && lon < 150;
    const models = WX_MODELS.filter((m) => inJapan || m !== 'jma_seamless');
    const p = get(base + '&models=' + models.join(',')).then((j) => blendModels(j, models)).catch(() => get(base));
    wxCache[k] = { t: Date.now(), p }; p.then((v) => { if (wxCache[k]) wxCache[k].v = v; }).catch(() => delete wxCache[k]);
    return p;
  }
  function weatherNow(lat, lon) {
    const c = wxCache[`${(+lat).toFixed(2)},${(+lon).toFixed(2)}`];
    return c && c.v && Date.now() - c.t < 30 * 60000 ? c.v : null;
  }
  async function geocode(q) {
    q = q.trim(); if (!q) return [];
    let res = [];
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=zh&format=json`);
      const j = await r.json();
      res = (j.results || []).map((x) => ({ name: x.name, sub: [x.admin1, x.country].filter(Boolean).join('・'), lat: x.latitude, lon: x.longitude, tz: x.timezone }));
    } catch (e) { /* 離線時改用內建城市 */ }
    const local = Object.values(window.AIRPORTS).filter((a) => a.city === q || a.city.includes(q) || q.includes(a.city));
    const seen = new Set(res.map((r) => r.name));
    local.forEach((a) => { if (!seen.has(a.city)) { seen.add(a.city); res.push({ name: a.city, sub: '內建城市', lat: a.lat, lon: a.lon, tz: a.tz }); } });
    return res;
  }
  // iPhone 主畫面打開的 App 裡，一般外部連結會在 App 內的小瀏覽器開；標了 data-safari 的連結改用 Safari 開新頁
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[data-safari]');
    if (!a || !navigator.standalone || !/^https?:/.test(a.href)) return;
    e.preventDefault();
    location.href = 'x-safari-' + a.href; // 直接交給 Safari，App 這邊不再開
  });
  function weatherLink(loc) { return `https://weather.com/zh-TW/weather/tenday/l/${(+loc.lat).toFixed(3)},${(+loc.lon).toFixed(3)}`; }

  async function fillWeather(el, loc, date) {
    if (!el) return;
    if (!loc || loc.lat == null) {
      el.innerHTML = `<button class="wx-empty" data-act="day-loc">${icon('pin')}設定這天的所在地，顯示當地天氣</button>`; return;
    }
    const hit = weatherNow(loc.lat, loc.lon);
    if (!hit) el.innerHTML = `<div class="wx skeleton"><span></span><span></span></div>`;
    // 日本境內：用日本氣象廳的官方預報和 AMeDAS 實測；取不到才用 Open-Meteo
    if (window.JMA) {
      let j = null;
      try { j = await JMA.forecast(loc.lat, loc.lon); } catch (e) { j = null; }
      if (j) { await renderJma(el, loc, date, j); return; }
    }
    try {
      const w = hit || await getWeather(loc.lat, loc.lon);
      const [ci, ct] = WX(w.current.weather_code, null, w.current.is_day === 0);
      const di = w.daily.time.indexOf(date);
      const dw = w.daily.time.map((_, i) => dayWx(w, i));
      const dayHtml = di >= 0
        ? `<div class="wx-day"><small>${U.fmtMD(date)} 預報</small><b>${Math.round(w.daily.temperature_2m_max[di])}° <em>/ ${Math.round(w.daily.temperature_2m_min[di])}°</em></b><small><span class="nw">${WX(dw[di].code, dw[di].prob).join(' ')}</span> <span class="nw">降雨 ${dw[di].prob ?? '–'}%</span></small></div>`
        : `<div class="wx-day"><small>${U.fmtMD(date)} 預報</small><b class="wx-na">${date < w.daily.time[0] ? '已過' : '尚未開放'}</b><small>${date < w.daily.time[0] ? '' : `出發前 16 天可看`}</small></div>`;
      const strip = w.daily.time.slice(0, 7).map((d, i) => `<div class="wx-mini ${d === date ? 'on' : ''}"><small>${i === 0 ? '今天' : '週' + U.weekday(d)}</small><span>${WX(dw[i].code, dw[i].prob)[0]}</span><b>${Math.round(w.daily.temperature_2m_max[i])}°</b><small>${Math.round(w.daily.temperature_2m_min[i])}°</small></div>`).join('');
      el.innerHTML = `<div class="wx">
        <div class="wx-main">
          <div class="wx-now"><span class="wx-ico">${ci}</span><div><p class="wx-loc">${icon('pin')}${esc(loc.name || '')}・現在</p><b class="wx-temp">${Math.round(w.current.temperature_2m)}°</b><small>${ct}・體感 ${Math.round(w.current.apparent_temperature)}°・濕度 ${w.current.relative_humidity_2m}%</small></div></div>
          ${dayHtml}
        </div>
        <div class="wx-strip">${strip}</div>
        <div class="wx-foot"><button class="link-btn" data-act="day-loc">${icon('pin')}更換地點</button><a href="${weatherLink(loc)}" target="_blank" rel="noopener" data-safari>完整天氣預報 ${icon('ext')}</a></div>
      </div>`;
    } catch (e) {
      el.innerHTML = `<div class="wx wx-err">天氣資料暫時無法取得 <a href="${weatherLink(loc)}" target="_blank" rel="noopener" data-safari>開啟天氣網站 ${icon('ext')}</a></div>`;
    }
  }

  const jmaIcon = (code, night) => { let k = JMA.iconOf(code); if (night) k = k === 'sunny' ? 'moon' : k === 'partlycloudy' ? 'mooncloud' : k; return WxIcon.svg(k); };
  const deg = (v) => (v == null ? '–' : Math.round(v));
  async function renderJma(el, loc, date, j) {
    const today = j.days[0], now = j.now;
    // 傍晚以後氣象廳就不再發布今天的高低溫：用 Open-Meteo 補
    if (today.max == null || today.min == null) {
      const w = await getWeather(loc.lat, loc.lon).catch(() => null);
      const i = w ? w.daily.time.indexOf(today.date) : -1;
      if (i >= 0) { if (today.max == null) today.max = w.daily.temperature_2m_max[i]; if (today.min == null) today.min = w.daily.temperature_2m_min[i]; }
    }
    const hr = now ? +now.time.slice(11, 13) : new Date().getHours(), night = hr >= 18 || hr < 6;
    let nowIco, nowTxt;
    if (now && now.rain >= 0.5) { const snow = now.temp <= 1; nowIco = WxIcon.svg(snow ? 'snow' : 'rain'); nowTxt = snow ? '下雪中' : '下雨中'; }
    else { nowIco = jmaIcon(today.code, night); nowTxt = JMA.label(today.code); }
    const nowSub = [nowTxt, now && now.hum != null ? `濕度 ${now.hum}%` : '', now && now.rain > 0 ? `時雨量 ${now.rain}mm` : ''].filter(Boolean).map((x) => `<span class="nw">${x}</span>`).join('・');
    const d = j.days.find((x) => x.date === date);
    let dayHtml;
    if (d) {
      dayHtml = `<div class="wx-day"><small>${U.fmtMD(date)} 預報</small><b>${deg(d.max)}° <em>/ ${deg(d.min)}°</em></b><small><span class="nw">${jmaIcon(d.code)} ${JMA.label(d.code)}</span> <span class="nw">降雨 ${d.pop ?? '–'}%</span></small></div>`;
    } else if (date < today.date) {
      dayHtml = `<div class="wx-day"><small>${U.fmtMD(date)} 預報</small><b class="wx-na">已過</b><small></small></div>`;
    } else {
      // 氣象廳只預報一週；8–16 天後用 Open-Meteo 補
      const w = await getWeather(loc.lat, loc.lon).catch(() => null);
      const di = w ? w.daily.time.indexOf(date) : -1;
      if (di >= 0) {
        const dw = dayWx(w, di);
        dayHtml = `<div class="wx-day"><small>${U.fmtMD(date)} 預報・參考</small><b>${Math.round(w.daily.temperature_2m_max[di])}° <em>/ ${Math.round(w.daily.temperature_2m_min[di])}°</em></b><small><span class="nw">${WX(dw.code, dw.prob).join(' ')}</span> <span class="nw">降雨 ${dw.prob ?? '–'}%</span></small></div>`;
      } else dayHtml = `<div class="wx-day"><small>${U.fmtMD(date)} 預報</small><b class="wx-na">尚未開放</b><small>出發前 16 天可看</small></div>`;
    }
    const strip = j.days.slice(0, 7).map((x, i) => `<div class="wx-mini ${x.date === date ? 'on' : ''}"><small>${i === 0 ? '今天' : '週' + U.weekday(x.date)}</small><span>${jmaIcon(x.code)}</span><b>${deg(x.max)}°</b><small>${deg(x.min)}°</small></div>`).join('');
    el.innerHTML = `<div class="wx">
      <div class="wx-main">
        <div class="wx-now"><span class="wx-ico">${nowIco}</span><div><p class="wx-loc">${icon('pin')}${esc(loc.name || '')}・現在</p><b class="wx-temp">${now ? Math.round(now.temp) : deg(today.max)}°</b><small>${nowSub}</small></div></div>
        ${dayHtml}
      </div>
      <div class="wx-strip">${strip}</div>
      <div class="wx-foot"><button class="link-btn" data-act="day-loc">${icon('pin')}更換地點</button><a href="${j.link}" target="_blank" rel="noopener" data-safari>日本氣象廳預報 ${icon('ext')}</a></div>
    </div>`;
  }

  // ---------- 旅程狀態 ----------
  function tripStatus(t) {
    const today = U.todayStr();
    if (today < t.start) { const n = U.diffDays(today, t.start); return { kind: 'up', n, label: n === 1 ? '明天出發' : `${n} 天後出發`, big: n, unit: 'DAYS' }; }
    if (today <= t.end) { const n = U.diffDays(t.start, today) + 1; return { kind: 'now', n, label: `旅行中・第 ${n} 天`, big: n, unit: 'DAY' }; }
    const n = U.diffDays(t.end, today); return { kind: 'past', n, label: `${n} 天前回來`, big: n, unit: 'DAYS AGO' };
  }
  const tripFlights = (t) => S().flights.filter((f) => f.tripId === t.id).sort((a, b) => (a.date + (a.depTime || '') < b.date + (b.depTime || '') ? -1 : 1));
  const tripLoc = (t, day) => (day && day.location && day.location.lat != null ? day.location : t.city);
  function findItem(t, id) {
    for (const d of t.days) { const i = d.items.findIndex((x) => x.id === id); if (i >= 0) return { day: d, item: d.items[i], idx: i }; }
    return null;
  }
  const hasAddr = (p) => /(都|道|府|県|縣)\S*?(市|区|區|町|村)|市\S*?(区|區)|台灣|臺灣/.test(p);
  function gmapSearch(place, t) { return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place + (t && t.city && t.city.name && !place.includes(t.city.name) && !hasAddr(place) ? ' ' + t.city.name : ''))}`; }
  function gmapDir(from, to, mode, t) {
    const city = t && t.city && t.city.name ? ' ' + t.city.name : '';
    const q = (p) => encodeURIComponent(p + (p.includes(city.trim()) || hasAddr(p) ? '' : city));
    const m = mode && TRANSPORT[mode] ? TRANSPORT[mode][2] : '';
    return `https://www.google.com/maps/dir/?api=1${from ? `&origin=${q(from)}` : ''}&destination=${q(to)}${m ? `&travelmode=${m}` : ''}`;
  }

  // ============ 首頁 ============
  function renderHome() {
    if (!window.TABI_READONLY || window.TABI_VIEW) preloadDiet();
    const trips = S().trips;
    const today = U.todayStr();
    const up = trips.filter((t) => t.end >= today).sort((a, b) => (a.start < b.start ? -1 : 1));
    const past = trips.filter((t) => t.end < today).sort((a, b) => (a.start > b.start ? -1 : 1));
    const list = ui.homeTab === 'up' ? up : past;
    const next = up[0];
    $('#view').innerHTML = `
      <header class="page-head">
        <div><p class="eyebrow">TABI NOTE · 旅の手帖</p><h1>我的旅程</h1></div>
        <div class="head-actions">${window.TABI_READONLY && !window.TABI_VIEW ? '' : `<button class="icon-btn" data-act="diet-card" aria-label="飲食小卡" title="飲食小卡">${icon('leaf')}</button>`}${themeBtn()}<button class="icon-btn solid" data-act="new-trip" aria-label="新增旅程">${icon('plus')}</button></div>
      </header>
      ${next ? `<p class="home-lede">${tripStatus(next).kind === 'now' ? `正在<b>${esc(next.destination || next.title)}</b>旅行中，好好享受！` : `距離<b>${esc(next.destination || next.title)}</b>還有 <b class="num">${tripStatus(next).n}</b> 天`}</p>` : ''}
      <div class="seg" role="tablist">
        <button class="${ui.homeTab === 'up' ? 'on' : ''}" data-act="home-tab" data-v="up">即將來臨<span>${up.length}</span></button>
        <button class="${ui.homeTab === 'past' ? 'on' : ''}" data-act="home-tab" data-v="past">已過去的旅程<span>${past.length}</span></button>
      </div>
      <section class="trip-grid">
        ${list.map(tripCard).join('')}
        ${ui.homeTab === 'up' ? `<button class="trip-card add-card" data-act="new-trip"><span class="add-plus">${icon('plus')}</span><b>新增旅程</b><small>建立卡片、匯入行程檔</small></button>` : ''}
        ${!list.length && ui.homeTab === 'past' ? `<div class="empty">${Illust.render('generic', 'empty-ill')}<p>還沒有已結束的旅程</p></div>` : ''}
      </section>`;
  }
  function tripCard(t) {
    const st = tripStatus(t); const days = U.diffDays(t.start, t.end) + 1;
    const fl = tripFlights(t)[0];
    return `<a class="trip-card ${st.kind}" href="#/trip/${t.id}">
      <div class="tc-ill">${Illust.render(t.theme || Illust.detect(t.destination + t.title))}</div>
      <div class="tc-body">
        <div class="tc-text">
          <p class="eyebrow">${U.fmtDots(t.start)} — ${U.fmtMD(t.end)}・${days} 天</p>
          <h3>${esc(t.title)}</h3>
          <p class="tc-meta">${icon('pin')}${esc(t.destination || '未設定目的地')}${fl ? `<span class="dot-sep"></span>${icon('plane')}${esc(fl.number)}` : ''}</p>
        </div>
        <div class="tc-count"><b>${st.big}</b><small>${st.kind === 'up' ? '天後出發' : st.kind === 'now' ? '旅行第幾天' : '天前'}</small></div>
      </div>
    </a>`;
  }

  // ============ 旅程頁 ============
  function renderTrip(id) {
    const t = Store.trip(id);
    if (!t) { location.hash = '#/'; return; }
    if (ui.dayIdx[t.id] == null) {
      const i = t.days.findIndex((d) => d.date === U.todayStr()); ui.dayIdx[t.id] = i >= 0 ? i : 0;
    }
    ui.dayIdx[t.id] = Math.min(ui.dayIdx[t.id], t.days.length - 1);
    const st = tripStatus(t);
    const fls = tripFlights(t);
    $('#view').innerHTML = `
      <div class="trip-hero">
        ${Illust.render(t.theme || Illust.detect(t.destination + t.title), 'hero-ill')}
        ${Illust.render(t.theme || Illust.detect(t.destination + t.title), 'hero-full').replace(/viewBox="([\d.-]+) ([\d.-]+) ([\d.]+) ([\d.]+)"/, (m, x, y, w, h) => `viewBox="${x} ${+y + h / 4} ${w} ${h * 3 / 4}" style="aspect-ratio:${w}/${h * 3 / 4}"`)}
        <div class="hero-bar">
          <a class="icon-btn glass hero-back" href="#/" aria-label="返回">${icon('back')}</a>
          <div class="hero-actions">
            <button class="icon-btn glass" data-act="import" aria-label="匯入行程">${icon('upload')}</button>
            <button class="icon-btn glass" data-act="trip-menu" aria-label="更多">${icon('more')}</button>
          </div>
        </div>
      </div>
      <div class="trip-sheet">
        <div class="trip-title">
          <div>
            <p class="eyebrow">${U.fmtDots(t.start)} — ${U.fmtDots(t.end)}・${t.days.length} DAYS</p>
            <h1>${esc(t.title)}</h1>
            <p class="tc-meta">${icon('pin')}${esc(t.destination || '')}</p>
          </div>
          <div class="count-badge ${st.kind}"><b>${st.big}</b><small>${st.kind === 'up' ? '天後出發' : st.kind === 'now' ? `第 ${st.n} 天` : '天前回來'}</small></div>
        </div>
        <div class="fl-pair">
          ${fls.map((f, i) => flightMini(f, fls.length === 1 ? '航班' : i === 0 ? '去程' : i === fls.length - 1 ? '回程' : '轉機')).join('')}
          ${fls.length < 2 ? `<button class="fl-add" data-act="add-flight-trip">${icon('plus')}<span>${fls.length ? '新增回程航班' : '新增來回航班'}</span><small>輸入航班編號即可帶入</small></button>` : ''}
        </div>
        ${fls.length >= 2 ? `<button class="link-btn fl-more" data-act="add-flight-trip">${icon('plus')}新增航班</button>` : ''}
        <nav class="tabs" role="tablist">
          ${[['plan', '每日行程', 'cal'], ['shop', '必買清單', 'bag'], ['todo', '待辦清單', 'list'], ['ledger', '帳本', 'ticket']].map(([k, l, ic]) => `<button class="${ui.tripTab === k ? 'on' : ''}" data-act="trip-tab" data-v="${k}">${icon(ic)}${l}${k === 'shop' ? `<span class="pill-n">${t.shopping.filter((x) => !x.done && !x.avoid).length || ''}</span>` : ''}${k === 'todo' ? `<span class="pill-n">${todoCount(t) || ''}</span>` : ''}</button>`).join('')}
        </nav>
        <div id="tab-body"></div>
      </div>`;
    renderTripTab(t);
  }
  function flightMini(f, tag) {
    const x = Flights.info(f);
    return `<button class="fl-mini" data-act="flight-detail" data-id="${f.id}">
      <div class="flm-top"><span class="fl-tag">${tag}</span><b>${esc(f.number)}</b><small>${U.fmtMD(f.date)}（${U.weekday(f.date)}）</small></div>
      <div class="flm-route">
        <div><b>${esc(f.from || '—')}</b><span>${esc(f.depTime || '--:--')}</span></div>
        <div class="flm-line"><i></i>${icon('plane')}<i></i><small>${x.duration ? U.fmtDuration(x.duration) : ''}</small></div>
        <div class="r"><b>${esc(f.to || '—')}</b><span>${esc(f.arrTime || '--:--')}${x.arrDate !== f.date ? '<sup>+1</sup>' : ''}</span></div>
      </div>
    </button>`;
  }
  const todoCount = (t) => t.todos.filter((x) => !x.done).length + t.days.reduce((n, d) => n + d.items.filter((i) => i.booking && i.booking.need && !i.booking.done).length, 0);

  function renderTripTab(t) {
    const body = $('#tab-body'); if (!body) return;
    if (ui.tripTab === 'plan') renderPlan(t, body);
    else if (ui.tripTab === 'shop') renderShop(t, body);
    else if (ui.tripTab === 'ledger') renderLedger(t, body);
    else renderTodo(t, body);
  }

  // ----- 每日行程 -----
  function renderPlan(t, body) {
    const idx = ui.dayIdx[t.id];
    body.innerHTML = `<div class="plan-wrap"><div class="plan-main">
      <div class="date-strip" id="date-strip">
        ${t.days.map((d, i) => { const dt = U.parseDate(d.date); return `<button class="date-pill ${i === idx ? 'on' : ''}" data-act="day" data-i="${i}">
          <span class="dp-d">DAY ${i + 1}</span><b>${dt.getDate()}</b><span class="dp-w">${dt.getMonth() + 1}月・${U.weekday(d.date)}</span>${d.items.some((x) => x.mustGo) ? '<i class="dp-dot"></i>' : ''}</button>`; }).join('')}
      </div>
      <div class="day-viewport" id="day-viewport"><div class="day-panel" id="day-panel"></div></div></div>
      <aside class="plan-map" id="plan-map" aria-label="行程地圖"></aside></div>`;
    fillDay(t, idx);
    centerPill(false);
    bindSwipe(t);
    setStickyTop();
  }
  // 日期列滑到頂時固定在「行程／必買／待辦」下面：要知道上面那排有多高
  function setStickyTop() {
    const tabs = $('.tabs'); if (!tabs) return;
    document.documentElement.style.setProperty('--tabs-h', tabs.offsetHeight + 'px');
  }
  window.addEventListener('resize', () => setStickyTop());
  function centerPill(smooth = true) {
    const strip = $('#date-strip'); const on = strip && strip.querySelector('.on'); if (!on) return;
    strip.scrollTo({ left: on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2, behavior: smooth ? 'smooth' : 'auto' });
  }
  function fillDay(t, idx) {
    const panel = $('#day-panel'); const d = t.days[idx]; if (!d || !panel) return;
    const loc = tripLoc(t, d);
    const totals = {}; d.items.forEach((it) => (it.costs || []).forEach((c) => { totals[c.currency] = (totals[c.currency] || 0) + (+c.amount || 0); }));
    const mustN = d.items.filter((x) => x.mustGo).length;
    panel.dataset.date = d.date;
    panel.innerHTML = `
      <div class="day-head">
        <div><p class="eyebrow">DAY ${idx + 1} · ${U.weekdayEn(d.date)}<span class="day-count"> ・ ${d.items.length} 個行程${mustN ? ` ・ <span class="must-mini">必去 ${mustN}</span>` : ''}</span></p><h2>${U.fmtFull(d.date)}</h2></div>
        ${d.items.length ? `<button type="button" class="map-btn" data-act="day-map">${icon('map')}地圖</button>` : ''}
      </div>
      <div class="wx-box" id="wx-box"></div>
      ${Object.keys(totals).length ? `<div class="day-cost">${icon('ticket')}<span>今日預算</span>${Object.entries(totals).map(([c, a]) => `<b>${money({ currency: c, amount: a })}</b>`).join('')}</div>` : ''}
      <ol class="timeline" id="timeline">${d.items.map((it, i) => itemRow(t, d, it, i)).join('')}</ol>
      ${!d.items.length ? `<div class="empty small">${Illust.render(t.theme || 'generic', 'empty-ill')}<p>這天還沒有行程，新增一個或匯入檔案吧</p></div>` : ''}
      <div class="day-actions">
        <button class="btn primary" data-act="add-item">${icon('plus')}新增行程</button>
        <button class="btn ghost" data-act="import">${icon('upload')}匯入檔案</button>
        ${d.items.length > 1 ? `<button class="btn ghost" data-act="sort-time">依時間排序</button>` : ''}
      </div>`;
    fillWeather($('#wx-box'), loc, d.date);
    initSortable(t, d);
    syncMap(t, idx);
  }
  // ----- 行程地圖：電腦版固定在右邊；手機版按「地圖」開啟 -----
  const deskMQ = window.matchMedia('(min-width: 1100px)');
  function syncMap(t, idx) {
    const slot = $('#plan-map');
    if (!window.TripMap || !slot || !deskMQ.matches) return; // 手機版不建立地圖，也不會呼叫任何地圖 API
    TripMap.attach(slot, t, idx);
  }
  deskMQ.addEventListener('change', () => { const t = curTrip(); if (t && ui.tripTab === 'plan') syncMap(t, ui.dayIdx[t.id]); });
  let hoverId = '';
  document.addEventListener('mouseover', (e) => {
    if (!window.TripMap || !TripMap.desk || !deskMQ.matches) return;
    const li = e.target.closest && e.target.closest('#timeline .tl-item'); const id = li ? li.dataset.id : '';
    if (id && id !== hoverId) TripMap.desk.pulse(id);
    hoverId = id;
  });
  function mapSheet(t, idx) {
    let m = null;
    openSheet({
      title: `DAY ${idx + 1} 地圖`, cls: 'sheet-map', body: '<div class="tm-sheet"></div>',
      onMount: (el) => { m = TripMap.mount(el.querySelector('.tm-sheet'), t, idx, { sheet: true }); },
      onClose: () => { if (m) m.destroy(); },
    });
  }
  // 從地圖搜尋結果加入行程：選哪一天、放在哪裡、幾點
  function addPlaceSheet(t, idx, p, done) {
    const opts = (d) => [`<option value="end">放在最後</option>`, `<option value="0">放在最前面</option>`, ...d.items.map((it, i) => `<option value="${i + 1}">放在「${esc(it.title || '未命名行程')}」之後</option>`)].join('');
    openSheet({
      title: '加入行程', cls: 'sheet-sm',
      body: `<form class="form" id="addp-form"><p class="addp-name"><b>${esc(p.name)}</b>${p.addr ? `<small>${esc(p.addr)}</small>` : ''}</p>
        <label class="field"><span>哪一天</span><select name="day">${t.days.map((d, i) => `<option value="${i}" ${i === idx ? 'selected' : ''}>DAY ${i + 1}・${U.fmtMD(d.date)}（${U.weekday(d.date)}）</option>`).join('')}</select></label>
        <label class="field"><span>放在哪裡</span><select name="pos">${opts(t.days[idx])}</select></label>
        <label class="field"><span>開始時間（可不填）</span><input type="time" name="time"></label></form>`,
      foot: `<button class="btn primary" data-save>加入</button>`,
      onMount: (el, close) => {
        const f = el.querySelector('#addp-form');
        f.day.onchange = () => { f.pos.innerHTML = opts(t.days[+f.day.value]); };
        el.querySelector('[data-save]').onclick = () => {
          const di = +f.day.value, d = t.days[di];
          const place = [p.name, p.addr].filter(Boolean).join(' ').slice(0, 160);
          const it = { id: U.uid(), time: f.time.value || '', endTime: '', title: p.name, place, transport: '', mustGo: false, costs: [], note: '', desc: '', booking: { need: false, date: '', url: '', done: false },
            geo: Object.assign({ q: place, lat: p.lat, lon: p.lon }, p.src === 'g' ? { g: 1, pid: p.id, at: Date.now() } : {}) };
          const pos = f.pos.value === 'end' ? d.items.length : +f.pos.value;
          d.items.splice(pos, 0, it);
          Store.save(true); close();
          if (di !== ui.dayIdx[t.id]) goDay(t, di); else fillDay(t, di);
          toast(`已加入 DAY ${di + 1}`);
          done && done(di);
        };
      },
    });
  }
  if (window.TripMap) {
    TripMap.init({
      esc, icon, itemCat, TRANSPORT, toast, fmtTravel, gmapSearch,
      focusItem: (id) => { const li = $(`#timeline .tl-item[data-id="${id}"]`); if (!li) return; li.scrollIntoView({ block: 'center', behavior: 'smooth' }); li.classList.remove('map-hl'); void li.offsetWidth; li.classList.add('map-hl'); },
      editItem: (t, di, id) => { const d = t.days[di]; const it = d && d.items.find((x) => x.id === id); if (it) itemEditor(t, d, it); },
      addPlace: addPlaceSheet,
    });
  }
  window.TABI_TOAST = (m) => toast(m);
  function itemRow(t, d, it, i) {
    const prev = d.items[i - 1];
    const tr = TRANSPORT[it.transport];
    const shops = t.shopping.filter((s) => s.link && s.link.itemId === it.id);
    const place = it.place || it.title;
    const b = it.booking || {};
    const leg = (prev || tr || it.travelMin) ? `<div class="tl-leg ${tr ? '' : 'none'}" data-act="pick-leg" data-id="${it.id}" role="button" tabindex="0" aria-label="選擇交通方式">
        <span></span>
        <span class="leg-badge ${tr ? 't-' + it.transport : ''}" title="${tr ? tr[1] : '交通方式未設定'}">${icon(tr ? 'm_' + it.transport : 'route')}</span>
        <div class="leg-info">
          <b>${tr ? tr[1] : '選擇交通方式'}</b>${it.travelMin ? `<span>${fmtTravel(it.travelMin)}</span>` : ''}<i class="leg-edit" aria-hidden="true">${icon('edit')}</i>
          <a class="leg-map" href="${gmapDir(prev ? prev.place || prev.title : '', place, it.transport, t)}" target="_blank" rel="noopener" title="Google 地圖路線${prev ? '：從 ' + esc(prev.title) : ''}">${icon('route')}路線</a>
        </div>
      </div>` : '';
    const longNote = it.note && (it.note.length > 52 || it.note.split('\n').length > 2);
    // 沒有備註、介紹、費用、預約、必買的卡片：名稱上下置中，右邊放類別圖示
    const bare = !it.note && !it.desc && !(it.costs || []).length && !b.need && !shops.length;
    return `<li class="tl-item ${it.mustGo ? 'must' : ''} ${leg ? 'has-leg' : ''}" data-id="${it.id}">
      ${leg}
      <div class="tl-time">${it.time ? `<b>${esc(it.time)}</b>` : '<b class="muted">--:--</b>'}${it.endTime ? `<small>${esc(it.endTime)}</small>` : ''}${stayText(it) ? `<small class="tl-stay">${icon('clock')}${stayText(it)}</small>` : ''}</div>
      <div class="tl-rail"><span class="tl-dot"></span></div>
      <div class="tl-card ${bare ? 'bare' : ''}" data-act="edit-item" data-id="${it.id}">
        <div class="tl-head">
          <h4>${esc(it.title || '未命名行程')}</h4>
          ${it.mustGo ? `<span class="must-badge">${icon('star')}必去</span>` : ''}
          ${bare ? `<span class="tl-cat" aria-hidden="true">${icon(itemCat(it))}</span>` : ''}
          <span class="grip" aria-hidden="true">${icon('grip')}</span>
        </div>
        ${(it.costs || []).length ? `<div class="costs">${it.costs.map((c) => `<span class="cost"><em>${esc(c.label || '費用')}</em>${money(c)}</span>`).join('')}</div>` : ''}
        ${b.need ? `<div class="book-badge ${b.done ? 'done' : ''}">${icon(b.done ? 'check' : 'ticket')}${b.done ? '已完成預約' : '需提前預約／訂票'}${b.date || b.time ? `<span>・${bookWhen(b)}</span>` : ''}${b.note ? `<p class="book-note">${esc(b.note).replace(/\n/g, '<br>')}</p>` : ''}${b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener" data-safari>預約連結 ${icon('ext')}</a>` : ''}</div>` : ''}
        ${it.note ? `<div class="tl-note ${longNote ? 'clamp' : ''}"><p>${esc(it.note).replace(/\n/g, '<br>')}</p>${longNote ? '<button type="button" class="more-btn" data-act="toggle-note">展開全文</button>' : ''}</div>` : ''}
        ${it.desc ? `<details class="tl-desc"><summary>景點介紹</summary><div>${esc(it.desc).replace(/\n/g, '<br>')}</div></details>` : ''}
        ${shops.length ? `<div class="tl-shop">${icon('bag')}${shops.map((s) => `<span class="${s.done ? 'done' : ''}">${esc(s.name)}</span>`).join('')}</div>` : ''}
      </div>
    </li>`;
  }

  function legPicker(t, d, it) {
    const i = d.items.indexOf(it), prev = d.items[i - 1];
    let mode = it.transport;
    openSheet({
      title: '怎麼到這裡？', cls: 'sheet-sm',
      body: `<p class="leg-route">${prev ? `<span>${esc(prev.title)}</span>${icon('chev')}` : ''}<b>${esc(it.title)}</b></p>
        <div class="mode-grid">${LEG_MODES.map((k) => `<button type="button" class="mode-btn ${mode === k ? 'on' : ''}" data-mode="${k}"><span class="leg-badge t-${k}">${icon('m_' + k)}</span>${TRANSPORT[k][1]}</button>`).join('')}</div>
        <label class="inline-num">交通時間 <input type="number" name="min" min="0" max="1440" inputmode="numeric" value="${it.travelMin || ''}" placeholder="—"> 分鐘</label>
        <p class="leg-est" id="leg-est">${prev ? '選了交通方式，會自動估算時間。' : '這是當天第一個行程。'}</p>
        ${prev ? `<a class="iv-link leg-gmap" id="leg-gmap" target="_blank" rel="noopener" href="${gmapDir(prev.place || prev.title, it.place || it.title, mode, t)}">${icon('map')}在 Google 地圖看路線和時間</a>` : ''}
        <label class="mini-check leg-reflow"><input type="checkbox" name="reflow" checked> 同時調整這一站和之後所有行程的時間</label>`,
      foot: `<button class="btn ghost" data-clear>清除</button><button class="btn primary" data-save>儲存</button>`,
      onMount: (el, close) => {
        const minIn = el.querySelector('[name=min]'), est = el.querySelector('#leg-est');
        let typed = false, token = 0;
        minIn.oninput = () => { typed = true; };
        const MODE_NOTE = { walk: '步行路線', taxi: '開車路線', train: '大眾運輸', bus: '大眾運輸' };
        const gl = el.querySelector('#leg-gmap');
        const loc = tripLoc(t, d) || {};
        // 只有這天設定了所在地才在地名後面加城市（沒設定時用旅程的城市可能會錯，例如橫濱的景點加上「東京」）
        const ctx = { center: loc.lat != null ? loc : null, city: (d.location && d.location.name) || '', date: d.date, tz: loc.tz };
        const estimate = async () => {
          if (!mode || !prev) return;
          const my = ++token; typed = false;
          est.className = 'leg-est busy'; est.textContent = `正在估算${TRANSPORT[mode][1]}的時間…`;
          let r;
          try { r = await RouteEst.estimate(prev, it, mode, ctx); } catch (e) { r = { error: e.google ? e.message : '現在無法估算，請確認網路', key: e.key }; }
          if (my !== token || !el.isConnected) return;
          if (r.error) {
            est.className = 'leg-est err';
            est.textContent = r.missing ? `${r.error}。可以在行程裡填「地點／地址」（例如當地名稱或地址），或按下面的連結到 Google 地圖看時間，再填進來。` : r.key ? `${r.error.replace(/[。.\s]+$/, '')}。請到「設定 → Google 地圖」檢查金鑰。` : r.error;
            return;
          }
          if (!typed) minIn.value = r.min;
          const dist = r.km < 1 ? `${Math.round(r.km * 1000)} 公尺` : `${r.km.toFixed(r.km < 10 ? 1 : 0)} 公里`;
          est.className = 'leg-est ok';
          est.textContent = r.how === 'google' ? `Google 地圖：${MODE_NOTE[mode] || ''}約 ${dist}，約 ${fmtTravel(r.min)}`
            : r.how === 'google-est' ? `Google 地圖查不到這裡的電車／巴士班次，依路程 ${dist} 估計約 ${fmtTravel(r.min)}（可以按下面的連結看實際時間）`
            : r.how === 'route' ? `${MODE_NOTE[mode]}約 ${dist}，約 ${fmtTravel(r.min)}`
            : `直線距離約 ${dist}，估計約 ${fmtTravel(r.min)}${/train|bus|ship|plane/.test(mode) ? '（實際依班次而定）' : ''}`;
        };
        el.querySelector('.mode-grid').onclick = (e) => {
          const b = e.target.closest('[data-mode]'); if (!b) return;
          mode = mode === b.dataset.mode ? '' : b.dataset.mode;
          el.querySelectorAll('.mode-btn').forEach((x) => x.classList.toggle('on', x.dataset.mode === mode));
          if (gl) gl.href = gmapDir(prev.place || prev.title, it.place || it.title, mode, t);
          if (mode) estimate(); else { token++; est.className = 'leg-est'; est.textContent = ''; }
        };
        const top0 = itemTop(it.id);
        const done = (msg) => { Store.save(true); close(); fillDay(t, ui.dayIdx[t.id]); holdItem(it.id, top0); if (msg) toast(msg); };
        el.querySelector('[data-save]').onclick = () => {
          const oldTravel = it.travelMin || null;
          it.transport = mode || '';
          const m = parseInt(minIn.value, 10); if (m > 0) it.travelMin = m; else delete it.travelMin;
          let msg = '';
          if (el.querySelector('[name=reflow]').checked && it.travelMin) {
            const r = RouteEst.reflow(d.items, i, oldTravel);
            if (r.shift) msg = `已把 ${r.moved} 個行程${r.shift > 0 ? '往後' : '往前'}移 ${fmtTravel(Math.abs(r.shift))}`;
            else if (r.moved) msg = `已排上抵達時間 ${it.time}`;
          }
          done(msg);
        };
        el.querySelector('[data-clear]').onclick = () => { it.transport = ''; delete it.travelMin; done(); };
      },
    });
  }

  let dragging = false;
  function initSortable(t, d) {
    const el = $('#timeline'); if (!el || !window.Sortable || window.TABI_READONLY) return;
    Sortable.create(el, {
      animation: 280, easing: 'cubic-bezier(.34,1.36,.64,1)',
      delay: 220, delayOnTouchOnly: true, touchStartThreshold: 6,
      forceFallback: true, fallbackOnBody: true, fallbackTolerance: 4,
      filter: 'a, summary, .tl-desc div, .more-btn, .tl-leg', preventOnFilter: false,
      fallbackClass: 'drag-lift', ghostClass: 'drag-ghost', chosenClass: 'drag-chosen',
      onStart: () => { dragging = true; if (navigator.vibrate) navigator.vibrate(12); },
      onEnd: () => {
        setTimeout(() => { dragging = false; }, 50);
        const order = $$('.tl-item', el).map((li) => li.dataset.id);
        d.items.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
        Store.save(true);
        // 重新整理交通連結（前後順序改變）
        $$('.tl-item', el).forEach((li, i) => { const nl = document.createElement('div'); nl.innerHTML = itemRow(t, d, d.items[i], i); li.replaceWith(nl.firstElementChild); });
      },
    });
  }

  function goDay(t, idx, dir) {
    if (idx < 0 || idx >= t.days.length || idx === ui.dayIdx[t.id]) return;
    dir = dir || (idx > ui.dayIdx[t.id] ? 1 : -1);
    ui.dayIdx[t.id] = idx;
    $$('.date-pill').forEach((p, i) => p.classList.toggle('on', i === idx));
    const on = $('.date-pill.on'); if (on) { on.classList.remove('pop'); void on.offsetWidth; on.classList.add('pop'); }
    centerPill(true);
    const panel = $('#day-panel');
    panel.style.transition = 'transform .16s ease-in, opacity .16s';
    panel.style.transform = `translateX(${-dir * 40}%)`; panel.style.opacity = '0';
    setTimeout(() => {
      panel.style.transition = 'none'; panel.style.transform = ''; panel.style.opacity = '';
      fillDay(t, idx);
      // 日期列已經固定在上面時，換天後從新的那天最上面開始看
      const strip = $('#date-strip'), vp = $('#day-viewport');
      if (strip && vp) {
        const stuckAt = strip.getBoundingClientRect().bottom, vpTop = vp.getBoundingClientRect().top;
        const stuck = strip.getBoundingClientRect().top <= (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tabs-h')) || 0) + 1;
        if (stuck && vpTop < stuckAt - 1) window.scrollTo(0, window.scrollY + vpTop - stuckAt);
      }
      panel.classList.remove('in-l', 'in-r'); void panel.offsetWidth;
      panel.classList.add(dir > 0 ? 'in-r' : 'in-l');
    }, 160);
  }

  function bindSwipe(t) {
    const vp = $('#day-viewport'); if (!vp) return;
    let sx = 0, sy = 0, dx = 0, active = false, horiz = false, st = 0;
    vp.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      sx = e.clientX; sy = e.clientY; dx = 0; active = true; horiz = false; st = Date.now();
    });
    vp.addEventListener('pointermove', (e) => {
      if (!active || dragging) return;
      const mx = e.clientX - sx, my = e.clientY - sy;
      if (!horiz) { if (Math.abs(mx) > 12 && Math.abs(mx) > Math.abs(my) * 1.3) horiz = true; else if (Math.abs(my) > 12) { active = false; return; } else return; }
      dx = mx; const i = ui.dayIdx[t.id];
      const edge = (i === 0 && dx > 0) || (i === t.days.length - 1 && dx < 0);
      const panel = $('#day-panel'); panel.style.transition = 'none';
      panel.style.transform = `translateX(${edge ? dx * 0.25 : dx * 0.9}px) rotate(${dx * 0.004}deg)`;
    });
    const end = () => {
      if (!active) return; active = false;
      const panel = $('#day-panel'); if (!horiz || dragging) { panel.style.transform = ''; return; }
      const v = Math.abs(dx) / Math.max(1, Date.now() - st);
      const i = ui.dayIdx[t.id];
      if ((Math.abs(dx) > 70 || v > 0.5) && ((dx < 0 && i < t.days.length - 1) || (dx > 0 && i > 0))) goDay(t, dx < 0 ? i + 1 : i - 1, dx < 0 ? 1 : -1);
      else { panel.style.transition = 'transform .45s cubic-bezier(.34,1.56,.64,1)'; panel.style.transform = ''; }
    };
    vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
  }

  // ----- 必買清單 -----
  function shopLinkLabel(t, link) {
    if (!link) return '';
    const di = t.days.findIndex((d) => d.date === link.date); if (di < 0) return '';
    const it = link.itemId ? t.days[di].items.find((x) => x.id === link.itemId) : null;
    return `D${di + 1} ${U.fmtMD(link.date)}${it ? '・' + it.title : ''}`;
  }
  // 必買可以標城市（area）：依行程走到的順序分組，日期從每日行程找。avoid 的項目放在另一頁「避開」，不算進已買進度。
  // 標示 tag：ok 配料相符、check 現場確認、avoid 避開；tagText 是補充說明
  const SHOP_TAG = { ok: '配料相符', check: '現場確認', avoid: '避開' };
  function areaStops(t, area) {
    // 只在飯店進出不算到那個城市；areaKey 可以指定要找的地名（例如 東京 → 地址裡的「東京都」）
    const hit = (key, w) => { const out = []; t.days.forEach((d, di) => d.items.forEach((it, ii) => { if ((it[key] || '').includes(w)) out.push([di, ii]); })); const v = out.filter(([di, ii]) => itemCat(t.days[di].items[ii]) !== 'c_hotel'); return v.length ? v : out; };
    const kw = (t.areaKey || {})[area]; if (kw) return hit('place', kw);
    const h = hit('title', area); return h.length ? h : hit('place', area);
  }
  const shopTag = (s) => { const g = SHOP_TAG[s.tag]; return g ? `<span class="veg-tag ${s.tag}">${g}${s.tagText ? `・${esc(s.tagText)}` : ''}</span>` : ''; };
  // 哪裡買（where）：一行一家，「店名｜地址｜補充」；ask 表示該店有沒有賣這款還沒核實
  const shopWhere = (s) => (s.where || '').split('\n').map((l) => l.split('｜').map((x) => x.trim())).filter((x) => x[0]).map(([name, addr = '', ...n]) => ({ name, addr, note: n.join('｜') }));
  const whereMap = (s, w) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([w.name, w.addr, s.area].filter(Boolean).join(' '))}`;
  // 照片：'k:代號' 從 shop-img.json 拿；data: 或 img/ 直接用
  const picOf = (s) => { const v = s.img || ''; return v.startsWith('k:') ? (window.Sync && Sync.img(v.slice(2))) || '' : /^(data:image\/|img\/)/.test(v) ? v : ''; };
  function shopRow(t, s) {
    const pic = picOf(s);
    return `<li class="${s.done && !s.avoid ? 'done' : ''} ${pic ? 'has-pic' : ''}">
          ${s.avoid ? '' : `<button class="chk ${s.done ? 'on' : ''}" data-act="shop-toggle" data-id="${s.id}" aria-label="已買">${icon('check')}</button>`}
          ${pic ? `<img class="shop-pic" src="${esc(pic)}" alt="" data-act="shop-view" data-id="${s.id}">` : ''}
          <div class="cl-main" data-act="shop-view" data-id="${s.id}">
            ${s.brand || s.star ? `<span class="shop-brand">${s.star ? `<i class="shop-star">${icon('star')}優先</i>` : ''}${esc([s.avoid && s.area, s.brand].filter(Boolean).join('・'))}</span>` : ''}
            <b>${esc(s.name)}</b>
            <small>${[s.qty && '數量 ' + s.qty, s.price, s.note].filter(Boolean).map(esc).join('・')}</small>
            ${shopTag(s)}
            ${shopWhere(s).length ? `<span class="shop-where">${icon('c_shop')}<span>${shopWhere(s).map((w) => esc(w.name)).join('、')}${s.ask ? '<em>先問門市</em>' : ''}</span></span>` : ''}
            ${s.link ? `<button class="link-chip" data-act="goto-item" data-date="${s.link.date}" data-id="${s.link.itemId || ''}">${icon('pin')}${esc(shopLinkLabel(t, s.link))}</button>` : ''}
          </div>
          ${pic ? '' : `<button class="icon-btn sm" data-act="shop-del" data-id="${s.id}" aria-label="刪除">${icon('trash')}</button>`}
        </li>`;
  }
  function renderShop(t, body) {
    const avoid = t.shopping.filter((s) => s.avoid), buy = t.shopping.filter((s) => !s.avoid);
    const tab = avoid.length && ui.shopTab === 'avoid' ? 'avoid' : 'buy';
    const done = buy.filter((s) => s.done).length;
    const groups = new Map();
    buy.forEach((s) => {
      const linked = s.link && t.days.some((d) => d.date === s.link.date);
      const k = s.area ? 'a:' + s.area : linked ? s.link.date : '_';
      if (!groups.has(k)) {
        const g = { k, items: [], pos: [999, 0], label: '未指定地點', sub: '' };
        if (s.area) {
          const st = areaStops(t, s.area); if (st.length) g.pos = st[0]; else g.pos = [998, 0];
          g.label = icon('pin') + esc(s.area);
          g.sub = [...new Set(st.map(([di]) => di))].map((di) => U.fmtMD(t.days[di].date)).join('、');
        } else if (linked) {
          const di = t.days.findIndex((d) => d.date === k); g.pos = [di, -1];
          g.label = `${icon('pin')}DAY ${di + 1}・${U.fmtMD(k)}（${U.weekday(k)}）`;
        } else if (buy.some((x) => x.area)) g.pos = [-1, 0]; // 有城市分組時，剛輸入的放最上面才看得到
        groups.set(k, g);
      }
      groups.get(k).items.push(s);
    });
    const list = [...groups.values()].sort((a, b) => a.pos[0] - b.pos[0] || a.pos[1] - b.pos[1]);
    const note = (t.shopNote || {})[tab];
    const cities = tab === 'buy' ? list.filter((g) => g.k.startsWith('a:')) : [];
    body.innerHTML = `
      <div class="list-head">
        <div><p class="eyebrow">SHOPPING LIST</p><h2>必買清單</h2></div>
        <div class="progress"><span style="--p:${buy.length ? done / buy.length * 100 : 0}%"></span><small>已買 ${done}/${buy.length}</small></div>
      </div>
      ${avoid.length ? `<div class="seg three shop-seg">
        <button class="${tab === 'buy' ? 'on' : ''}" data-act="shop-tab" data-v="buy">想買<span>${buy.length}</span></button>
        <button class="${tab === 'avoid' ? 'on' : ''}" data-act="shop-tab" data-v="avoid">要避開<span>${avoid.length}</span></button></div>` : ''}
      ${tab === 'buy' ? `<form class="quick-add" data-form="shop-add"><input name="name" placeholder="想買什麼？例如：合利他命、抹茶" autocomplete="off"><button class="btn primary" aria-label="新增">${icon('plus')}</button></form>` : ''}
      ${note ? `<p class="hint shop-note">${esc(note).replace(/\n/g, '<br>')}</p>` : ''}
      ${cities.length > 1 ? `<nav class="city-nav" id="city-nav" aria-label="跳到城市">${cities.map((g) => `<button type="button" class="chip" data-act="shop-city" data-v="${esc(g.k.slice(2))}">${esc(g.k.slice(2))}<span>${g.items.length}</span></button>`).join('')}</nav>` : ''}
      ${tab === 'buy' ? list.map((g) => `<section class="group ${g.k.startsWith('a:') ? 'city' : ''}"${g.k.startsWith('a:') ? ` data-city="${esc(g.k.slice(2))}"` : ''}>
        <h5>${g.label}${g.sub ? `<span class="grp-sub">${g.sub}</span>` : ''}${g.k.startsWith('a:') ? `<span class="grp-n">${g.items.filter((s) => s.done).length}/${g.items.length}</span>` : ''}</h5>
        ${g.k.startsWith('a:') && (t.areaNote || {})[g.k.slice(2)] ? `<p class="hint area-note">${esc(t.areaNote[g.k.slice(2)]).replace(/\n/g, '<br>')}</p>` : ''}
        <ul class="check-list">${g.items.sort((a, b) => a.done - b.done).map((s) => shopRow(t, s)).join('')}</ul></section>`).join('')
      : `<section class="group"><ul class="check-list">${avoid.map((s) => shopRow(t, s)).join('')}</ul></section>
        ${(t.shopWords || []).length ? `<section class="group"><h5>日文配料速查</h5><dl class="word-list">${t.shopWords.map(([a, b]) => `<div><dt lang="ja">${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>` : ''}`}
      ${!t.shopping.length ? `<div class="empty small"><p>還沒有必買的東西，輸入名稱就能新增，也可以連結到某天的景點</p></div>` : ''}`;
    setStickyTop(); markCity();
  }
  // 城市按鈕：點了捲到那個城市；往下看時固定在分頁列下面，並標出目前看到哪個城市
  let cityLock = null; // 剛點的城市（最後一個城市可能捲不到頂，手動捲動前都以點的為準）
  function markCity() {
    const nav = $('#city-nav'); if (!nav) return;
    const line = nav.getBoundingClientRect().bottom + 40;
    let cur = cityLock;
    if (!cur) document.querySelectorAll('.group.city').forEach((g) => { if (g.getBoundingClientRect().top <= line) cur = g.dataset.city; });
    nav.querySelectorAll('button').forEach((b) => {
      const on = b.dataset.v === cur; if (on === b.classList.contains('on')) return;
      b.classList.toggle('on', on); if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      if (on) nav.scrollTo({ left: b.offsetLeft - nav.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' });
    });
  }
  function goCity(city) {
    const g = [...document.querySelectorAll('.group.city')].find((x) => x.dataset.city === city); if (!g) return;
    cityLock = city; markCity();
    g.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  window.addEventListener('scroll', () => { if ($('#city-nav')) requestAnimationFrame(markCity); }, { passive: true });
  ['touchmove', 'wheel', 'keydown'].forEach((e) => window.addEventListener(e, () => { cityLock = null; }, { passive: true }));
  // 必買檢視卡：大圖＋資訊（手機上下排、電腦左右排），再從這裡進編輯
  function shopViewer(t, s) {
    if (!s) return;
    const pic = picOf(s);
    const peers = t.shopping.filter((x) => (s.avoid ? x.avoid : !x.avoid && (x.area || '') === (s.area || '')));
    const [shop, ...rest] = (s.brand || '').split('｜');
    const days = s.area ? [...new Set(areaStops(t, s.area).map(([di]) => di))].map((di) => U.fmtMD(t.days[di].date)).join('、') : '';
    const cell = (ic, a, b, cls = '') => `<li class="${cls}"><span class="sv-ico">${icon(ic)}</span><b>${esc(a)}</b>${b ? `<small>${esc(b)}</small>` : ''}</li>`;
    const cells = [];
    if (s.tag && SHOP_TAG[s.tag]) cells.push(cell('leaf', SHOP_TAG[s.tag], s.tagText, s.tag));
    if (shop) cells.push(cell('c_shop', shop, rest.join('｜')));
    if (s.area) cells.push(cell('pin', s.area, days));
    if (s.qty || s.price) cells.push(cell('bag', s.qty ? `數量 ${s.qty}` : s.price, s.qty ? s.price : ''));
    const where = shopWhere(s), ro = window.TABI_READONLY;
    openSheet({
      title: s.name, cls: `shop-view ${pic ? '' : 'no-pic'}`,
      body: `${pic ? `<div class="sv-pic"><img src="${esc(pic)}" alt="${esc(s.name)}"></div>` : ''}
        <div class="sv-info">
          <p class="sv-no"><span class="num">${String(peers.indexOf(s) + 1).padStart(2, '0')}</span>${s.star ? `<span class="must-badge">${icon('star')}優先</span>` : ''}${s.done && !s.avoid ? `<span class="sv-done">${icon('check')}已買</span>` : ''}</p>
          <h2>${esc(s.name)}</h2>
          ${s.note ? `<p class="sv-note">${esc(s.note).replace(/\n/g, '<br>')}</p>` : ''}
          ${s.link ? `<p class="sv-note">${icon('pin')}${esc(shopLinkLabel(t, s.link))}</p>` : ''}
          ${cells.length ? `<ul class="sv-cells">${cells.join('')}</ul>` : ''}
          ${where.length ? `<section class="sv-where"><h4>哪裡買${s.ask ? '<em>先問門市</em>' : ''}</h4>${where.map((w) => `<a href="${esc(whereMap(s, w))}" target="_blank" rel="noopener"><span><b>${esc(w.name)}</b>${w.addr || w.note ? `<small>${[w.addr, w.note].filter(Boolean).map(esc).join('・')}</small>` : ''}</span><i>${icon('map')}地圖</i></a>`).join('')}</section>` : ''}
        </div>`,
      foot: ro ? '' : `<button class="btn ghost" data-edit>${icon('edit')}編輯</button>${s.avoid ? '' : `<button class="btn primary" data-buy>${icon('check')}${s.done ? '改回還沒買' : '買到了'}</button>`}`,
      onMount: (el, close) => {
        // 白底商品照完整顯示（不裁切），一般照片才鋪滿
        const im = el.querySelector('.sv-pic img');
        if (im) im.decode().then(() => {
          const c = document.createElement('canvas'); c.width = c.height = 20; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 20, 20);
          if ([[0, 0], [19, 0], [0, 19], [19, 19]].every(([a, b]) => Math.min(...x.getImageData(a, b, 1, 1).data) > 244)) im.classList.add('on-white');
        }).catch(() => {});
        if (ro) return;
        el.querySelector('[data-edit]').onclick = () => { close(); setTimeout(() => shopEditor(t, s), 300); };
        const buy = el.querySelector('[data-buy]');
        if (buy) buy.onclick = () => { s.done = !s.done; Store.save(true); close(); refreshTrip(t); };
      },
    });
  }
  function shopEditor(t, s) {
    const isNew = !s; s = s || { id: U.uid(), name: '', qty: '', price: '', note: '', done: false, link: null };
    const val = s.link ? `${s.link.date}|${s.link.itemId || ''}` : '';
    const opts = t.days.map((d, i) => `<optgroup label="DAY ${i + 1}・${U.fmtMD(d.date)}（${U.weekday(d.date)}）"><option value="${d.date}|" ${val === d.date + '|' ? 'selected' : ''}>DAY ${i + 1} 整天</option>${d.items.map((it) => `<option value="${d.date}|${it.id}" ${val === d.date + '|' + it.id ? 'selected' : ''}>${esc((it.time ? it.time + ' ' : '') + it.title)}</option>`).join('')}</optgroup>`).join('');
    openSheet({
      title: isNew ? '新增必買' : '編輯必買',
      body: `<form class="form" id="shop-form">
        <label class="field"><span>品名</span><input name="name" required value="${esc(s.name)}" placeholder="例如：東京香蕉"></label>
        <div class="row2"><label class="field"><span>數量</span><input name="qty" value="${esc(s.qty)}" placeholder="2 盒"></label><label class="field"><span>預估價格</span><input name="price" value="${esc(s.price)}" placeholder="¥1,200"></label></div>
        <div class="row2"><label class="field"><span>城市</span><input name="area" list="shop-areas" value="${esc(s.area || '')}" placeholder="例如：小樽" autocomplete="off"><datalist id="shop-areas">${[...new Set(t.shopping.map((x) => x.area).filter(Boolean))].map((a) => `<option value="${esc(a)}">`).join('')}</datalist></label>
        <label class="field"><span>素食標示</span><select name="tag"><option value="">不標示</option>${Object.entries(SHOP_TAG).map(([k, v]) => `<option value="${k}" ${s.tag === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
        <label class="mini-check"><input type="checkbox" name="avoid" ${s.avoid ? 'checked' : ''}> 放到「要避開」清單</label>
        <label class="field"><span>連結到行程地點</span><select name="link"><option value="">不指定</option>${opts}</select></label>
        <label class="field"><span>哪裡買（一行一家：店名｜地址｜補充）</span><textarea name="where" rows="2" placeholder="LeTAO 本店｜堺町 7-16">${esc(s.where || '')}</textarea></label>
        <label class="mini-check"><input type="checkbox" name="ask" ${s.ask ? 'checked' : ''}> 先問門市（還沒核實有沒有賣）</label>
        <label class="field"><span>備註</span><textarea name="note" rows="2" placeholder="幫朋友代購、哪間店比較便宜…">${esc(s.note)}</textarea></label>
      </form>`,
      foot: `${isNew ? '' : '<button class="btn ghost danger-text" data-del>刪除</button>'}<button class="btn primary" data-save>儲存</button>`,
      onMount: (el, close) => {
        const f = el.querySelector('form');
        const save = () => {
          if (!f.name.value.trim()) { f.name.focus(); return; }
          s.name = f.name.value.trim(); s.qty = f.qty.value.trim(); s.price = f.price.value.trim(); s.note = f.note.value.trim();
          const [date, itemId] = f.link.value ? f.link.value.split('|') : [];
          s.link = date ? { date, itemId: itemId || null } : null;
          const setOr = (k, v) => { if (v) s[k] = v; else delete s[k]; };
          if (f.tag.value !== (s.tag || '')) delete s.tagText;
          setOr('area', f.area.value.trim()); setOr('tag', f.tag.value); setOr('avoid', f.avoid.checked); setOr('where', f.where.value.trim()); setOr('ask', f.ask.checked);
          if (isNew) t.shopping.push(s);
          Store.save(true); close(); refreshTrip(t);
        };
        el.querySelector('[data-save]').onclick = save; f.onsubmit = (e) => { e.preventDefault(); save(); };
        const del = el.querySelector('[data-del]'); if (del) del.onclick = () => { t.shopping = t.shopping.filter((x) => x.id !== s.id); Store.save(true); close(); refreshTrip(t); };
      },
    });
  }

  // ----- 待辦清單 -----
  // ----- 帳本：紙旅帳本同步過來的旅行帳（唯讀）-----
  const LG_COLORS = ['#7896B2', '#A2B6CE', '#83AEAE', '#B2AEC9', '#D4A9B6', '#A5BBA8', '#C9B79C', '#9AA7B8'];
  const ntd = (n) => (Math.round(n) < 0 ? '-' : '') + 'NT$' + Math.abs(Math.round(n)).toLocaleString('en-US');
  function ledgerTripFor(t, L) {
    if (!L || !L.trips) return null;
    if (t.ledgerTrip === 'none') return null;
    if (t.ledgerTrip) return L.trips.find((x) => x.id === t.ledgerTrip) || null;
    const end = t.days.length ? t.days[t.days.length - 1].date : t.start;
    const ts = L.trips.filter(ledgerHasMates);
    return ts.find((x) => x.name && x.name.trim() === (t.title || '').trim())
      || ts.find((x) => x.start && x.end && x.start <= end && x.end >= t.start) || null;
  }
  // 只顯示和旅伴分帳的項目（別人付的、有分給別人的、朋友還款）；只有自己的消費不顯示
  function ledgerShared(x) {
    if (!x) return false;
    if (x.type === 'income') return !!(x.repay && x.repay.from && x.repay.from !== 'me');
    const sp = x.split; return !!(sp && ((sp.payer && sp.payer !== 'me') || (sp.among || []).some((i) => i !== 'me')));
  }
  const ledgerHasMates = (lt) => (lt.members || []).some((m) => m.id !== 'me');
  // 分帳用的台幣金額：帳本同步時算好帶過來（外幣＝當地幣 × 消費當天匯率 × 1.015）；舊資料沒有就用紀錄的台幣
  const ledgerTwd = (x) => Number(x.splitTwd != null ? x.splitTwd : x.twd) || 0;
  // 最少轉帳次數：和紙旅帳本的 minTransfers 同一套算法，兩邊要一起改（bal 是整數元，14 人以內為最佳解）
  function minTransfers(bal) {
    const ids = Object.keys(bal).filter((k) => bal[k] !== 0), n = ids.length, v = ids.map((k) => bal[k]);
    const settleGroup = (idx) => {
      const g = idx.map((i) => ({ id: ids[i], v: v[i] })), out = [];
      for (;;) {
        g.sort((a, b) => a.v - b.v); const d = g[0], c = g[g.length - 1]; if (!d || d.v >= 0 || c.v <= 0) break;
        const amt = Math.min(-d.v, c.v); out.push({ from: d.id, to: c.id, v: amt }); d.v += amt; c.v -= amt;
      }
      return out;
    };
    if (!n) return [];
    if (n > 14) return settleGroup(ids.map((_, i) => i));
    const N = 1 << n, sum = new Array(N).fill(0), dp = new Array(N).fill(0);
    for (let m = 1; m < N; m++) {
      const low = m & -m; sum[m] = sum[m ^ low] + v[31 - Math.clz32(low)];
      let best = -1; for (let j = 0; j < n; j++) if (m & (1 << j)) best = Math.max(best, dp[m ^ (1 << j)]);
      dp[m] = best + (sum[m] === 0 ? 1 : 0);
    }
    const groups = []; let m = N - 1, cur = [];
    while (m) {
      let bj = -1, bv = -1; for (let j = 0; j < n; j++) if ((m & (1 << j)) && dp[m ^ (1 << j)] > bv) { bv = dp[m ^ (1 << j)]; bj = j; }
      cur.push(bj); m ^= 1 << bj; if (sum[m] === 0) { groups.push(cur); cur = []; }
    }
    return groups.flatMap(settleGroup);
  }
  // 和紙旅帳本的 settle 同一套算法：每一筆除以人數後無條件進位到整數元，零頭由先付的人少負擔
  function ledgerCalc(lt, L) {
    const meName = L.me || '我', fix = (m) => (m.id === 'me' ? { ...m, name: meName } : m);
    const ms = (lt.members && lt.members.length ? lt.members : [{ id: 'me' }]).map(fix);
    const members = ms.some((m) => m.id === 'me') ? ms : [fix({ id: 'me' }), ...ms];
    const name = (id) => (members.find((m) => m.id === id) || {}).name || meName;
    const tx = L.tx.filter((x) => x.tripId === lt.id && ledgerShared(x));
    const ids = members.map((m) => m.id), bal = {}, paid = {}, share = {}, back = {}; // 都以「分」計算
    ids.forEach((id) => { paid[id] = 0; share[id] = 0; back[id] = 0; });
    let total = 0; const cats = {};
    tx.forEach((x) => {
      if (x.type === 'income') { // 朋友還款：還錢的人差額加回、收錢的人差額扣掉
        const from = x.repay.from, to = x.repay.to || 'me', c = Math.round((Number(x.twd) || 0) * 100);
        if (ids.includes(from) && ids.includes(to) && from !== to) { back[from] += c; back[to] -= c; }
        return;
      }
      const v = ledgerTwd(x), cents = Math.round(v * 100);
      total += v; cats[x.category || '其他'] = (cats[x.category || '其他'] || 0) + v;
      const sp = x.split || {}, payer = ids.includes(sp.payer) ? sp.payer : 'me';
      let among = (sp.among || []).filter((id) => ids.includes(id)); if (!among.length) among = [payer];
      const each = Math.ceil(cents / (100 * among.length)) * 100;
      paid[payer] += cents; share[payer] += cents;
      among.forEach((id) => { if (id !== payer) { share[id] += each; share[payer] -= each; } });
    });
    let drift = 0; ids.forEach((id) => { bal[id] = Math.round((paid[id] - share[id] + back[id]) / 100); drift += bal[id]; });
    if (drift) { const k = ids.reduce((p, q) => (Math.abs(bal[p]) >= Math.abs(bal[q]) ? p : q)); bal[k] -= drift; } // 差額加總一定是 0
    ids.forEach((id) => { paid[id] /= 100; share[id] /= 100; });
    const transfers = minTransfers(bal);
    const stale = tx.some((x) => x.type !== 'income' && x.currency && x.currency !== 'TWD' && x.splitTwd == null);
    return { members, name, meName, tx, total, cats: Object.entries(cats).filter((c) => c[1] > 0).sort((a, b) => b[1] - a[1]), paid, share, bal, transfers, stale };
  }
  // 紙旅帳本按「同步到旅帖」會複製一段資料；這裡讀剪貼簿（不行就讓使用者貼進框裡）存回私人專案
  function parseLedger(txt) {
    try { const d = JSON.parse(String(txt || '').trim()); if (d && d.app === 'paper-ledger' && Array.isArray(d.trips) && Array.isArray(d.tx)) return d; } catch (e) {}
    return null;
  }
  async function pasteLedger(done) {
    const save = async (d) => {
      try { const L = await Sync.saveLedger(d); toast(`帳本已更新：${L.trips.length} 趟旅行・${L.tx.length} 筆分帳項目`); done(L); return true; }
      catch (e) { toast(`更新失敗：${e.message}`); return false; }
    };
    let txt = ''; try { txt = await navigator.clipboard.readText(); } catch (e) {}
    const d = parseLedger(txt); if (d) return save(d);
    openSheet({
      title: '貼上帳本資料', cls: 'sheet-sm',
      body: `<p class="lg-note" style="margin:0 0 10px">${txt ? '剪貼簿裡不是紙旅帳本的資料。' : ''}先在紙旅帳本的「旅行計畫」按「同步到旅帖」，再長按下面的框選「貼上」。</p><textarea class="lg-paste" rows="6" placeholder="在這裡貼上"></textarea>`,
      foot: `<button class="btn ghost" data-close-x>取消</button><button class="btn primary" data-ok>更新帳本</button>`,
      onMount: (el, close) => {
        const ta = el.querySelector('textarea');
        el.querySelector('[data-close-x]').onclick = close;
        el.querySelector('[data-ok]').onclick = async () => { const p = parseLedger(ta.value); if (!p) { toast('看不懂這段資料，請重新從紙旅帳本複製'); return; } if (await save(p)) close(); };
      },
    });
  }
  // 分帳結算下面的說明（lg-note「金額為新台幣…」）是使用者定稿的文字：改算法或同步紙旅帳本時都不要改它，也不要加回進位、零頭的說明
  async function renderLedger(t, body) {
    const pasteBtn = `<button class="btn ghost lg-paste-btn" data-lg-paste>${icon('ticket')}貼上更新（從紙旅帳本）</button>`;
    const draw = (L) => {
      if (ui.tripTab !== 'ledger' || !body.isConnected) return;
      if (!Sync.enabled) { body.innerHTML = `<div class="empty small">${icon('ticket', 'big')}<p>帳本資料放在雲端同步的私人專案裡。<br>先到「設定 → 雲端同步」貼上同步密碼，就能讀到紙旅帳本的旅行帳。</p></div>`; return; }
      if (!L) { body.innerHTML = `<div class="empty small">${icon('ticket', 'big')}<p>還沒有紙旅帳本的資料。<br>在紙旅帳本的旅行計畫按「同步到旅帖」，再回來按下面的按鈕。</p></div><div class="lg-wrap">${pasteBtn}</div>`; return; }
      const lt = ledgerTripFor(t, L);
      const pick = `<label class="lg-pick"><span>對應帳本旅行</span><select data-lg-pick><option value="">自動配對</option>${L.trips.filter(ledgerHasMates).map((x) => `<option value="${esc(x.id)}" ${t.ledgerTrip === x.id ? 'selected' : ''}>${esc(x.name)}（${U.fmtDots(x.start)}–${U.fmtDots(x.end).slice(5)}）</option>`).join('')}<option value="none" ${t.ledgerTrip === 'none' ? 'selected' : ''}>不顯示帳本</option></select></label>`;
      const foot = `${pasteBtn}<p class="lg-foot">資料來自紙旅帳本・${L.exported ? '同步於 ' + esc(L.exported.slice(0, 16).replace('T', ' ')) : ''}</p>`;
      if (!lt) { body.innerHTML = `<div class="lg-wrap"><div class="empty small"><p>${t.ledgerTrip === 'none' ? '這趟旅程設定為不顯示帳本。' : '這趟旅程在帳本裡沒有和旅伴分帳的項目。帳本只會帶過來和旅伴分帳的花費；如果配對錯了，可以在下面手動指定。'}</p></div>${pick}${foot}</div>`; return; }
      const c = ledgerCalc(lt, L), shared = c.members.length > 1;
      if (!c.tx.length) { body.innerHTML = `<div class="lg-wrap"><div class="empty small"><p>「${esc(lt.name)}」沒有和旅伴分帳的項目，只有自己的消費不會顯示在這裡。</p></div>${pick}${foot}</div>`; return; }
      const days = Math.max(1, U.diffDays(lt.start, lt.end) + 1);
      const catMax = c.cats.length ? c.cats[0][1] : 1;
      const byDate = {}; c.tx.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).forEach((x) => (byDate[x.date] = byDate[x.date] || []).push(x));
      const amt = (x) => x.currency && x.currency !== 'TWD' ? `${CUR[x.currency] || x.currency + ' '}${Number(x.amount).toLocaleString('en-US')}` : ntd(x.amount);
      const splitTxt = (x) => { if (x.type === 'income') return x.repay && x.repay.from ? `${c.name(x.repay.from)}還款` : '退款'; if (!shared || !x.split || !x.split.payer) return ''; const n = (x.split.among || []).length; return `${c.name(x.split.payer)}付・${n === c.members.length ? '大家' : n + ' 人'}分`; };
      body.innerHTML = `<div class="lg-wrap">
        <section class="lg-card lg-hero">
          <div><small>分帳總花費</small><b>${ntd(c.total)}</b><em>${esc(lt.name)}・${c.tx.length} 筆・平均每天 ${ntd(c.total / days)}</em></div>
        </section>
        ${c.cats.length ? `<section class="lg-card"><h5>分類</h5><div class="lg-cats">${c.cats.map(([k, v], i) => `<div><span class="lg-cn"><i style="background:${LG_COLORS[i % LG_COLORS.length]}"></i>${esc(k)}</span><span class="lg-bar"><i style="width:${Math.max(4, v / catMax * 100)}%;background:${LG_COLORS[i % LG_COLORS.length]}"></i></span><b>${ntd(v)}</b><em>${Math.round(v / c.total * 100)}%</em></div>`).join('')}</div></section>` : ''}
        ${shared ? `<section class="lg-card"><h5>分帳結算</h5>
          <div class="lg-tbl"><div class="lg-th"><span>成員</span><span>已付</span><span>應分攤</span><span>差額</span></div>${c.members.map((m) => { const d = c.bal[m.id] || 0, n = (v) => Math.round(v).toLocaleString('en-US'); return `<div><span>${esc(m.name)}</span><span>${n(c.paid[m.id] || 0)}</span><span>${n(c.share[m.id] || 0)}</span><span class="${d < -0.5 ? 'neg' : d > 0.5 ? 'pos' : ''}">${d > 0.5 ? '+' : ''}${n(d)}</span></div>`; }).join('')}</div>
          ${c.transfers.length ? c.transfers.map((x) => `<div class="lg-tr"><b>${esc(c.name(x.from))}</b>${icon('chev')}<b>${esc(c.name(x.to))}</b><span>${ntd(x.v)}</span></div>`).join('') : '<p class="lg-ok">已經結清，沒有人需要再轉帳</p>'}
          <p class="lg-note">金額為新台幣，外幣以消費當天匯率加 1.5% 海外手續費換算。差額已扣掉帳本裡記錄的還款，正數是要收回、負數是要付出。</p>${c.stale ? '<p class="lg-note">這份資料是舊格式，外幣還沒加上手續費。請到紙旅帳本重新按「同步到旅帖」，再回來「貼上更新」。</p>' : ''}</section>` : ''}
        <section class="lg-card"><h5>明細</h5>${Object.entries(byDate).map(([d, xs]) => `<h6 class="lg-day">${U.fmtMD(d)}（${U.weekday(d)}）<span>${ntd(xs.reduce((a, x) => a + (x.type === 'income' ? 0 : ledgerTwd(x)), 0))}</span></h6>${xs.map((x) => `<div class="lg-row"><span class="lg-m"><b>${esc(x.merchant || x.category || '')}</b><small>${[x.category, x.pay, splitTxt(x), x.note].filter(Boolean).map(esc).join('・')}</small></span><span class="lg-a ${x.type === 'income' ? 'inc' : ''}"><b>${x.type === 'income' ? '+' : ''}${amt(x)}</b>${x.currency && x.currency !== 'TWD' ? `<small>約 ${ntd(ledgerTwd(x))}</small>` : ''}</span></div>`).join('')}`).join('')}</section>
        ${pick}${foot}
      </div>`;
    };
    body.onclick = (e) => { if (e.target.closest('[data-lg-paste]')) pasteLedger((L) => draw(L)); };
    body.onchange = (e) => { const s = e.target.closest('[data-lg-pick]'); if (!s) return; t.ledgerTrip = s.value || undefined; if (!s.value) delete t.ledgerTrip; Store.save(true); draw(Sync.ledgerCached()); };
    draw(Sync.ledgerCached());
    const fresh = await Sync.ledger(); draw(fresh);
  }

  function renderTodo(t, body) {
    const books = [];
    t.days.forEach((d, di) => d.items.forEach((it) => { if (it.booking && it.booking.need) books.push({ d, di, it }); }));
    books.sort((a, b) => ((a.it.booking.date || a.d.date) + (a.it.booking.time || '') < (b.it.booking.date || b.d.date) + (b.it.booking.time || '') ? -1 : 1));
    const today = U.todayStr();
    body.innerHTML = `
      <div class="list-head"><div><p class="eyebrow">TO DO</p><h2>待辦清單</h2></div><div class="progress"><span style="--p:${(() => { const all = books.length + t.todos.length; const dn = books.filter((b) => b.it.booking.done).length + t.todos.filter((x) => x.done).length; return all ? dn / all * 100 : 0; })()}%"></span><small>剩 ${todoCount(t)} 項</small></div></div>
      <section class="group">
        <h5>${icon('ticket')}需要提前預約／訂票</h5>
        ${books.length ? `<ul class="check-list">${books.map(({ d, di, it }) => {
          const b = it.booking; const left = b.date ? U.diffDays(today, b.date) : null;
          return `<li class="${b.done ? 'done' : ''}">
            <button class="chk ${b.done ? 'on' : ''}" data-act="book-toggle" data-id="${it.id}" aria-label="完成預約">${icon('check')}</button>
            <div class="cl-main" data-act="book-edit" data-id="${it.id}" role="button" tabindex="0" aria-label="編輯${esc(it.title)}">
              <b>${esc(it.title)}</b>
              <small>DAY ${di + 1}・${U.fmtMD(d.date)} ${esc(it.time || '')}${b.date || b.time ? `・${bookWhen(b)}` : ''}</small>${b.note ? `<small class="book-note">${esc(b.note)}</small>` : ''}
              ${!b.done && left != null ? `${b.kind === 'from' ? `<span class="due ${left <= 0 ? 'soon' : left <= 7 ? 'soon' : ''}">${left < 0 ? '已開放，可以預約' : left === 0 ? '今天開放預約' : `${left} 天後開放`}</span>` : `<span class="due ${left < 0 ? 'over' : left <= 7 ? 'soon' : ''}">${left < 0 ? `已過 ${-left} 天` : left === 0 ? '今天要預約' : `還有 ${left} 天`}</span>`}` : ''}
            </div>
            ${b.url ? `<a class="icon-btn sm" href="${esc(b.url)}" target="_blank" rel="noopener" data-safari aria-label="預約網址">${icon('ext')}</a>` : ''}
            <button class="icon-btn sm" data-act="goto-item" data-date="${d.date}" data-id="${it.id}" aria-label="在行程中查看" title="在行程中查看">${icon('cal')}</button>
          </li>`; }).join('')}</ul>` : `<p class="hint">在行程裡打開「需要提前預約／訂票」開關，就會自動出現在這裡。</p>`}
      </section>
      <section class="group">
        <h5>${icon('list')}行前待辦</h5>
        <form class="quick-add" data-form="todo-add"><input name="text" placeholder="例如：換日圓、買網卡、填入境資料" autocomplete="off"><button class="btn primary" aria-label="新增">${icon('plus')}</button></form>
        <ul class="check-list">${t.todos.slice().sort((a, b) => a.done - b.done).map((x) => `<li class="${x.done ? 'done' : ''}">
          <button class="chk ${x.done ? 'on' : ''}" data-act="todo-toggle" data-id="${x.id}" aria-label="完成">${icon('check')}</button>
          <div class="cl-main" data-act="todo-edit" data-id="${x.id}"><b>${esc(x.text)}</b>${x.due ? `<small>${U.fmtMD(x.due)} 前</small>` : ''}</div>
          <button class="icon-btn sm" data-act="todo-del" data-id="${x.id}" aria-label="刪除">${icon('trash')}</button>
        </li>`).join('')}</ul>
      </section>`;
  }
  // 待辦檢視：先看內容，按「編輯」才改
  function todoViewer(t, x) {
    const left = x.due ? U.diffDays(U.todayStr(), x.due) : null;
    const row = (ic, label, html) => `<div class="iv-row"><span class="iv-ico">${icon(ic)}</span><div class="iv-body"><small>${label}</small>${html}</div></div>`;
    const rows = [row('list', '內容', `<p class="iv-text">${esc(x.text)}</p>`)];
    if (x.due) rows.push(row('cal', '期限', `<b>${U.fmtMD(x.due)}（${U.weekday(x.due)}）前</b>${!x.done ? `<em>${left < 0 ? `已過 ${-left} 天` : left === 0 ? '就是今天' : `還有 ${left} 天`}</em>` : ''}`));
    rows.push(row('check', '狀態', `<b class="${x.done ? 'iv-done' : ''}">${x.done ? '已完成' : '還沒完成'}</b>`));
    openSheet({
      title: '待辦事項', cls: 'sheet-sm item-view',
      body: `<div class="iv">${rows.join('')}</div>`,
      foot: `<button class="btn ghost danger-text" data-del>${icon('trash')}刪除</button><button class="btn primary" data-edit>${icon('edit')}編輯</button>`,
      onMount: (el, close) => {
        el.querySelector('[data-edit]').onclick = () => { close(); setTimeout(() => todoEditor(t, x), 300); };
        el.querySelector('[data-del]').onclick = async () => {
          if (!(await confirmBox(`刪除「${x.text}」？`))) return;
          t.todos = t.todos.filter((y) => y.id !== x.id); Store.save(true); close(); refreshTrip(t);
        };
      },
    });
  }
  function todoEditor(t, x) {
    openSheet({
      title: '編輯待辦',
      body: `<form class="form"><label class="field"><span>內容</span><input name="text" value="${esc(x.text)}" required></label><label class="field"><span>期限（選填）</span><input type="date" name="due" value="${esc(x.due || '')}"></label></form>`,
      foot: `<button class="btn ghost danger-text" data-del>刪除</button><button class="btn primary" data-save>儲存</button>`,
      onMount: (el, close) => {
        const f = el.querySelector('form');
        const save = () => { x.text = f.text.value.trim() || x.text; x.due = f.due.value; Store.save(true); close(); refreshTrip(t); };
        el.querySelector('[data-save]').onclick = save; f.onsubmit = (e) => { e.preventDefault(); save(); };
        el.querySelector('[data-del]').onclick = () => { t.todos = t.todos.filter((y) => y.id !== x.id); Store.save(true); close(); refreshTrip(t); };
      },
    });
  }

  function refreshTrip(t) {
    // 只更新頁籤數字與目前頁籤內容
    const y = window.scrollY;
    renderTrip(t.id);
    window.scrollTo(0, y);
  }

  // ----- 行程點編輯 -----
  function itemEditor(t, day, it) {
    const isNew = !it;
    const top0 = isNew ? null : itemTop(it.id); // 點進來前，這個行程在畫面上的位置
    it = it ? JSON.parse(JSON.stringify(it)) : { id: U.uid(), time: '', endTime: '', title: '', place: '', transport: '', mustGo: false, costs: [], note: '', desc: '', booking: { need: false, date: '', url: '', done: false } };
    it.booking = Object.assign({ need: false, date: '', time: '', kind: '', url: '', note: '', done: false }, it.booking || {});
    const { toMin, toTime } = RouteEst;
    const stay0 = toMin(it.time) != null && toMin(it.endTime) != null && toMin(it.endTime) >= toMin(it.time) ? toMin(it.endTime) - toMin(it.time) : '';
    const costRow = (c = { label: '', amount: '', currency: 'JPY' }) => `<div class="cost-row"><input name="clabel" placeholder="項目（門票）" value="${esc(c.label)}"><input name="camount" inputmode="decimal" placeholder="金額" value="${esc(c.amount)}"><select name="ccur">${Object.keys(CUR).map((k) => `<option value="${k}" ${c.currency === k ? 'selected' : ''}>${k}</option>`).join('')}</select><button type="button" class="icon-btn sm" data-rm-cost aria-label="移除">${icon('close')}</button></div>`;
    openSheet({
      title: isNew ? '新增行程' : '編輯行程', cls: 'sheet-lg',
      body: `<form class="form" id="item-form">
        <label class="field"><span>行程名稱</span><input name="title" required value="${esc(it.title)}" placeholder="例如：淺草寺・雷門"></label>
        <div class="row2"><label class="field"><span>開始時間</span><input type="time" name="time" value="${esc(it.time)}"></label><label class="field"><span>結束時間</span><input type="time" name="endTime" value="${esc(it.endTime)}"></label></div>
        <div class="field stay-field"><span>停留時間</span>
          <div class="stay-row"><label class="inline-num"><input type="number" name="stay" min="0" max="1440" inputmode="numeric" value="${stay0}" placeholder="—"> 分鐘</label>
          <div class="stay-chips">${[30, 60, 90, 120, 180].map((m) => `<button type="button" class="chip sm" data-stay="${m}">${m < 60 ? m + ' 分' : m / 60 + ' 小時'}</button>`).join('')}</div></div>
          <small class="hint" id="stay-hint">填了停留時間，會依開始時間自動算出結束時間</small>
          <label class="mini-check leg-reflow"><input type="checkbox" name="reflow" checked> 儲存時同時調整之後所有行程的時間</label>
        </div>
        <label class="field"><span>地點／地址（用於 Google 地圖）</span><input name="place" value="${esc(it.place)}" placeholder="浅草寺 或 完整地址"></label>
        <div class="field"><span>怎麼到這裡</span><div class="chips" id="tr-chips">${Object.entries(TRANSPORT).filter(([k]) => LEG_MODES.includes(k) || it.transport === k).map(([k, v]) => `<button type="button" class="chip t-${k} ${it.transport === k ? 'on' : ''}" data-tr="${k}">${icon('m_' + k)} ${v[1]}</button>`).join('')}</div><small class="hint">不選的話，Google 地圖會自動推薦最方便的方式</small>
          <label class="inline-num">交通時間 <input type="number" name="travelMin" min="0" max="1440" inputmode="numeric" value="${it.travelMin || ''}" placeholder="—"> 分鐘</label></div>
        ${jelly('mustGo', it.mustGo, '⭐ 標記為「必去」')}
        <div class="field"><span>費用／門票</span><div id="cost-list">${(it.costs.length ? it.costs : []).map(costRow).join('')}</div><button type="button" class="link-btn" data-add-cost>${icon('plus')}新增一筆費用</button></div>
        <label class="field"><span>營業時間</span><textarea name="hours" rows="2" placeholder="例：10:00–17:00，週一休">${esc(it.hours || '')}</textarea></label>
        <label class="field"><span>備註</span><textarea name="note" rows="3" placeholder="注意事項…">${esc(it.note)}</textarea></label>
        <label class="field"><span>景點介紹（點擊才展開）</span><textarea name="desc" rows="3" placeholder="比較長的介紹放這裡">${esc(it.desc)}</textarea></label>
        <div class="book-box ${it.booking.need ? 'open' : ''}">
          ${jelly('bookNeed', it.booking.need, '🎫 需要提前預約／訂票？')}
          <div class="book-fields">
            <div class="row2"><label class="field"><span>預約／開賣日期</span><input type="date" name="bookDate" value="${esc(it.booking.date)}"></label>
            <label class="field"><span>時間</span><input type="time" name="bookTime" value="${esc(it.booking.time || '')}"></label></div>
            <div class="field"><span>這個時間是</span><input type="hidden" name="bookKind" value="${esc(it.booking.kind || '')}">
              <div class="book-kind">${[['by', '截止・之前要訂好'], ['from', '開放・這時起才能訂']].map(([k, l]) => `<button type="button" data-kind="${k}" class="${it.booking.kind === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
            <label class="mini-check"><input type="checkbox" name="bookDone" ${it.booking.done ? 'checked' : ''}> 已完成預約</label>
            <label class="field"><span>預約網址</span><input type="url" name="bookUrl" value="${esc(it.booking.url)}" placeholder="https://"></label>
            <label class="field"><span>預約備註</span><textarea name="bookNote" rows="2" placeholder="例如：每月 1 日開放下個月、限 4 人、要先註冊會員">${esc(it.booking.note || '')}</textarea></label>
          </div>
        </div>
        <label class="field"><span>日期</span><select name="date">${t.days.map((d, i) => `<option value="${d.date}" ${d.date === day.date ? 'selected' : ''}>DAY ${i + 1}・${U.fmtMD(d.date)}（${U.weekday(d.date)}）</option>`).join('')}</select></label>
      </form>`,
      foot: `${isNew ? '' : '<button class="btn ghost danger-text" data-del>刪除</button>'}<button class="btn primary" data-save>儲存</button>`,
      onMount: (el, close) => {
        const f = el.querySelector('form');
        el.querySelector('#tr-chips').onclick = (e) => { const b = e.target.closest('[data-tr]'); if (!b) return; const on = b.classList.contains('on'); $$('.chip', el).forEach((c) => c.classList.remove('on')); if (!on) b.classList.add('on'); };
        el.querySelector('[data-add-cost]').onclick = () => { el.querySelector('#cost-list').insertAdjacentHTML('beforeend', costRow({ label: '門票', amount: '', currency: (t.costCurrency || 'JPY') })); };
        el.querySelector('#cost-list').onclick = (e) => { const b = e.target.closest('[data-rm-cost]'); if (b) b.parentElement.remove(); };
        el.querySelector('.book-kind').onclick = (e) => {
          const k = e.target.closest('[data-kind]'); if (!k) return;
          f.bookKind.value = f.bookKind.value === k.dataset.kind ? '' : k.dataset.kind; // 再按一次取消
          el.querySelectorAll('.book-kind [data-kind]').forEach((x) => x.classList.toggle('on', x.dataset.kind === f.bookKind.value));
        };
        f.bookNeed.onchange = () => el.querySelector('.book-box').classList.toggle('open', f.bookNeed.checked);
        // 停留時間 ↔ 開始、結束時間互相連動
        const hint = el.querySelector('#stay-hint');
        const markChips = () => el.querySelectorAll('[data-stay]').forEach((b) => b.classList.toggle('on', b.dataset.stay === f.stay.value));
        const fillEnd = () => {
          const st = toMin(f.time.value), m = parseInt(f.stay.value, 10);
          markChips();
          if (st == null || !(m > 0)) { hint.textContent = st == null && m > 0 ? '先填開始時間，就會自動算出結束時間' : '填了停留時間，會依開始時間自動算出結束時間'; return; }
          const end = st + m;
          f.endTime.value = toTime(Math.min(end, 23 * 60 + 59));
          hint.textContent = end > 23 * 60 + 59 ? '超過午夜，結束時間先填 23:59' : `${f.time.value} 開始，停留 ${fmtTravel(m)}，${f.endTime.value} 結束`;
        };
        const fillStay = () => {
          const st = toMin(f.time.value), en = toMin(f.endTime.value);
          if (st != null && en != null && en >= st) f.stay.value = en - st;
          fillEnd();
        };
        f.stay.oninput = fillEnd;
        f.time.oninput = f.time.onchange = () => { if (parseInt(f.stay.value, 10) > 0) fillEnd(); else fillStay(); };
        f.endTime.onchange = fillStay;
        el.querySelector('.stay-chips').onclick = (e) => { const b = e.target.closest('[data-stay]'); if (!b) return; f.stay.value = b.dataset.stay; fillEnd(); };
        markChips();
        const save = () => {
          if (!f.title.value.trim()) { f.title.focus(); toast('請輸入行程名稱'); return; }
          it.title = f.title.value.trim(); it.time = f.time.value; it.endTime = f.endTime.value; it.place = f.place.value.trim();
          const on = el.querySelector('#tr-chips .on'); it.transport = on ? on.dataset.tr : '';
          const tm = parseInt(f.travelMin.value, 10); if (tm > 0) it.travelMin = tm; else delete it.travelMin;
          it.mustGo = f.mustGo.checked; it.note = f.note.value.trim(); it.desc = f.desc.value.trim(); { const h = f.hours.value.trim(); if (h !== (it.hours || '')) delete it.hoursAuto; it.hours = h; }
          it.costs = $$('.cost-row', el).map((r) => ({ label: r.querySelector('[name=clabel]').value.trim(), amount: parseFloat(r.querySelector('[name=camount]').value.replace(/,/g, '')), currency: r.querySelector('[name=ccur]').value })).filter((c) => c.amount);
          if (it.costs[0]) t.costCurrency = it.costs[0].currency;
          it.booking = { need: f.bookNeed.checked, date: f.bookDate.value, time: f.bookTime.value, kind: f.bookKind.value, url: f.bookUrl.value.trim(), note: f.bookNote.value.trim(), done: f.bookDone.checked };
          const target = t.days.find((d) => d.date === f.date.value) || day;
          const old = findItem(t, it.id);
          const oldEnd = old && old.day === target ? old.day.items[old.idx].endTime : null;
          if (old) {
            if (old.day === target) old.day.items[old.idx] = it;
            else { old.day.items.splice(old.idx, 1); insertByTime(target, it); t.shopping.forEach((s) => { if (s.link && s.link.itemId === it.id) s.link.date = target.date; }); }
          } else insertByTime(target, it);
          let msg = '';
          if (f.reflow.checked) {
            const r = RouteEst.reflowAfter(target.items, target.items.indexOf(it), oldEnd);
            if (r.shift) msg = `已把之後 ${r.moved} 個行程${r.shift > 0 ? '往後' : '往前'}移 ${fmtTravel(Math.abs(r.shift))}`;
            else if (r.moved) msg = `已排上下一站的時間 ${target.items[target.items.indexOf(it) + 1].time}`;
          }
          Store.save(true); close();
          ui.dayIdx[t.id] = t.days.indexOf(target);
          refreshTrip(t);
          if (old && old.day === target) { holdItem(it.id, top0); flashItem(it.id, false); } // 同一天：留在原本的位置
          else flashItem(it.id, isNew ? 'nearest' : 'center'); // 新增或換到別天：捲過去看
          if (msg) setTimeout(() => toast(msg), 350);
        };
        el.querySelector('[data-save]').onclick = save; f.onsubmit = (e) => { e.preventDefault(); save(); };
        const del = el.querySelector('[data-del]');
        if (del) del.onclick = async () => { if (await deleteItem(t, it)) close(); };
        if (isNew) setTimeout(() => f.title.focus(), 300);
      },
    });
  }
  async function deleteItem(t, it) {
    if (!(await confirmBox(`刪除「${it.title}」？`))) return false;
    const o = findItem(t, it.id); if (o) o.day.items.splice(o.idx, 1);
    t.shopping.forEach((s) => { if (s.link && s.link.itemId === it.id) s.link.itemId = null; });
    Store.save(true); refreshTrip(t);
    return true;
  }

  // ----- 行程點檢視：只列出有填的內容，下方是刪除、編輯 -----
  function itemViewer(t, day, it) {
    const di = t.days.indexOf(day), i = day.items.indexOf(it), prev = day.items[i - 1];
    const { toMin } = RouteEst;
    const st = toMin(it.time), en = toMin(it.endTime);
    const stay = st != null && en != null && en > st ? en - st : 0;
    const tr = TRANSPORT[it.transport];
    const place = it.place || '';
    const b = it.booking || {};
    const costs = (it.costs || []).filter((c) => c.amount);
    const totals = {}; costs.forEach((c) => { totals[c.currency] = (totals[c.currency] || 0) + (+c.amount || 0); });
    const shops = t.shopping.filter((x) => x.link && x.link.itemId === it.id);
    const row = (ic, label, html) => `<div class="iv-row"><span class="iv-ico">${icon(ic)}</span><div class="iv-body"><small>${label}</small>${html}</div></div>`;
    const rows = [];
    if (it.time || it.endTime) rows.push(row('clock', '時間', `<b>${esc(it.time || '--:--')}${it.endTime ? ` – ${esc(it.endTime)}` : ''}</b>${stay ? `<em>停留 ${fmtTravel(stay)}</em>` : ''}`));
    if (tr || it.travelMin) rows.push(row('route', '怎麼到這裡', `<div class="iv-leg">${tr ? `<span class="leg-badge t-${it.transport}">${icon('m_' + it.transport)}</span><b>${tr[1]}</b>` : ''}${it.travelMin ? `<em>${fmtTravel(it.travelMin)}</em>` : ''}</div>${prev ? `<p class="iv-sub">從「${esc(prev.title)}」出發・<a href="${gmapDir(prev.place || prev.title, place || it.title, it.transport, t)}" target="_blank" rel="noopener">Google 地圖路線 ${icon('ext')}</a></p>` : ''}`));
    if (place) rows.push(row('pin', '地點／地址', `${place !== it.title ? `<p>${esc(place)}</p>` : ''}<a class="iv-link" href="${gmapSearch(place, t)}" target="_blank" rel="noopener">${icon('map')}在 Google 地圖開啟</a>`));
    const veg = Veggie.find(it);
    if (veg) rows.push(row('c_shop', '營業時間', veggieHoursHtml(veg, day.date, it.hours && !it.hoursAuto ? it.hours : '')));
    else if (it.hours) rows.push(row('c_shop', '營業時間', `<p class="iv-text">${esc(it.hours).replace(/\n/g, '<br>')}</p>${it.hoursAuto ? '<p class="iv-sub">網路查到的資料，出發前建議再到官網或 Google 地圖確認</p>' : ''}`));
    if (costs.length) rows.push(row('ticket', '費用／門票', `<ul class="iv-costs">${costs.map((c) => `<li><span>${esc(c.label || '費用')}</span><b>${money(c)}</b></li>`).join('')}</ul>${costs.length > 1 ? `<p class="iv-sub">合計 ${Object.entries(totals).map(([k, v]) => money({ currency: k, amount: v })).join('、')}</p>` : ''}`));
    if (b.need) rows.push(row('cal', '預約／訂票', `<b class="${b.done ? 'iv-done' : ''}">${b.done ? '已完成預約' : '需要提前預約'}</b>${b.date || b.time ? `<em>${bookWhen(b, true)}</em>` : ''}${b.note ? `<span class="iv-sub">${esc(b.note).replace(/\n/g, '<br>')}</span>` : ''}${b.url ? `<a class="iv-link" href="${esc(b.url)}" target="_blank" rel="noopener" data-safari>${icon('ext')}預約網址</a>` : ''}`));
    if (it.note) rows.push(row('note', '備註', `<p class="iv-text">${esc(it.note).replace(/\n/g, '<br>')}</p>`));
    if (it.desc) rows.push(row('list', '景點介紹', `<p class="iv-text">${esc(it.desc).replace(/\n/g, '<br>')}</p>`));
    if (shops.length) rows.push(row('bag', '必買', `<div class="iv-shops">${shops.map((x) => `<span class="${x.done ? 'done' : ''}">${x.done ? icon('check') : ''}${esc(x.name)}</span>`).join('')}</div>`));
    openSheet({
      title: it.title || '未命名行程', cls: 'sheet-sm item-view',
      body: `<p class="iv-day">DAY ${di + 1}・${U.fmtMD(day.date)}（${U.weekday(day.date)}）${it.mustGo ? `<span class="must-badge">${icon('star')}必去</span>` : ''}</p>
        ${rows.length ? `<div class="iv">${rows.join('')}</div>` : '<p class="iv-empty">還沒有填其他資訊，按「編輯」加上時間、地點或備註。</p>'}`,
      foot: `<button class="btn ghost danger-text" data-del>${icon('trash')}刪除</button><button class="btn primary" data-edit>${icon('edit')}編輯</button>`,
      onMount: (el, close) => {
        el.querySelector('[data-edit]').onclick = () => { close(); setTimeout(() => itemEditor(t, day, it), 300); };
        el.querySelector('[data-del]').onclick = async () => { if (await deleteItem(t, it)) close(); };
      },
    });
  }

  function insertByTime(day, it) {
    if (!it.time) { day.items.push(it); return; }
    const i = day.items.findIndex((x) => x.time && x.time > it.time);
    if (i < 0) day.items.push(it); else day.items.splice(i, 0, it);
  }
  // scroll：'center' 捲到中間、'nearest' 不在畫面上才捲、false 不捲（只閃一下）
  function flashItem(id, scroll = 'center') {
    setTimeout(() => { const li = $(`.tl-item[data-id="${id}"]`); if (li) { if (scroll) li.scrollIntoView({ behavior: 'smooth', block: scroll }); li.classList.add('flash'); setTimeout(() => li.classList.remove('flash'), 1600); } }, 380);
  }
  const itemTop = (id) => { const li = id && $(`.tl-item[data-id="${id}"]`); return li ? li.getBoundingClientRect().top : null; };
  // 重畫後讓這個行程留在原本畫面上的高度；後面載入的內容（天氣、圖片）改變高度時也會再對齊一次，手指一碰畫面就停止
  function holdItem(id, top) {
    if (top == null) return;
    let stop = false;
    const cancel = () => { stop = true; };
    ['touchstart', 'wheel', 'keydown'].forEach((n) => window.addEventListener(n, cancel, { once: true, passive: true }));
    const fix = () => { if (stop) return; const now = itemTop(id); if (now != null && Math.abs(now - top) > 1) window.scrollBy(0, now - top); };
    fix(); [60, 200, 450, 900, 1500].forEach((ms) => setTimeout(fix, ms));
    setTimeout(() => ['touchstart', 'wheel', 'keydown'].forEach((n) => window.removeEventListener(n, cancel)), 1600);
  }

  // ----- 旅程編輯 -----
  // 日曆選日期：點出發日、再點回程日，中間自動連成一條
  function rangeCal(box, startIn, endIn) {
    let view = (startIn.value || U.todayStr()).slice(0, 7); // 'YYYY-MM'
    let picking = 'start', open = false; // 月曆先收起來，點了出發日或回程日才打開
    const md = (s) => `${U.fmtMD(s)}（${U.weekday(s)}）`;
    const draw = () => {
      const s = startIn.value, e = endIn.value;
      const [y, m] = view.split('-').map(Number);
      const first = new Date(y, m - 1, 1), days = new Date(y, m, 0).getDate(), lead = first.getDay();
      let cells = '';
      for (let i = 0; i < lead; i++) cells += '<span class="cal-x"></span>';
      for (let d = 1; d <= days; d++) {
        const ds = `${y}-${U.pad(m)}-${U.pad(d)}`;
        const cls = [ds === s ? 'start' : '', ds === e ? 'end' : '', s && e && ds > s && ds < e ? 'in' : '', ds === U.todayStr() ? 'today' : '', ds < U.todayStr() ? 'past' : ''].join(' ');
        cells += `<button type="button" class="cal-d ${cls}" data-d="${ds}"><span>${d}</span></button>`;
      }
      const n = s && e ? U.diffDays(s, e) + 1 : 0;
      box.classList.toggle('open', open);
      box.innerHTML = `
        <div class="cal-sum">
          <button type="button" data-pick="start" class="${open && picking === 'start' ? 'on' : ''}"><small>出發日</small><b class="${s ? '' : 'ph'}">${s ? md(s) : '選擇日期'}</b></button>
          <i>${icon('plane')}</i>
          <button type="button" data-pick="end" class="${open && picking === 'end' ? 'on' : ''}"><small>回程日</small><b class="${e && !(open && picking === 'end') ? '' : 'ph'}">${open && picking === 'end' ? '點選回程日' : e ? md(e) : '選擇日期'}</b></button>
          <em>${open && picking === 'end' ? '' : n ? `共 ${n} 天${n > 1 ? `・${n - 1} 晚` : ''}` : ''}</em>
        </div>
        ${open ? `<div class="cal-body">
        <div class="cal-head"><button type="button" class="icon-btn sm" data-mv="-1" aria-label="上個月">${icon('back')}</button><b>${y} 年 ${m} 月</b><button type="button" class="icon-btn sm cal-next" data-mv="1" aria-label="下個月">${icon('back')}</button></div>
        <div class="cal-week">${['日', '一', '二', '三', '四', '五', '六'].map((w) => `<span>${w}</span>`).join('')}</div>
        <div class="cal-grid">${cells}</div></div>` : ''}`;
    };
    // 給儲存按鈕用：還沒選日期時打開月曆
    box.openCal = () => { open = true; picking = startIn.value ? 'end' : 'start'; draw(); };
    box.onclick = (ev) => {
      const mv = ev.target.closest('[data-mv]');
      if (mv) { const [y, m] = view.split('-').map(Number); const d = new Date(y, m - 1 + +mv.dataset.mv, 1); view = `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}`; draw(); return; }
      const pk = ev.target.closest('[data-pick]');
      if (pk) {
        const want = pk.dataset.pick === 'end' && startIn.value ? 'end' : 'start';
        if (open && picking === want) { open = false; draw(); return; } // 再點一次收起來
        open = true; picking = want;
        const target = want === 'end' ? endIn.value || startIn.value : startIn.value;
        if (target) view = target.slice(0, 7);
        draw(); return;
      }
      const c = ev.target.closest('[data-d]'); if (!c) return;
      const d = c.dataset.d;
      if (picking === 'start') {
        startIn.value = d;
        if (!endIn.value || endIn.value < d || U.diffDays(d, endIn.value) > 89) endIn.value = '';
        picking = 'end';
      } else if (d < startIn.value) { startIn.value = d; endIn.value = ''; }
      else { if (U.diffDays(startIn.value, d) > 89) { toast('旅程最長 90 天'); return; } endIn.value = d; open = false; }
      draw();
    };
    draw();
  }
  function tripEditor(t) {
    const isNew = !t;
    const today = U.todayStr();
    t = t || { id: U.uid(), title: '', destination: '', theme: '', start: '', end: '', city: null, days: [], shopping: [], todos: [], createdAt: Date.now() };
    let theme = t.theme || '';
    openSheet({
      title: isNew ? '新增旅程' : '編輯旅程', cls: 'sheet-lg',
      body: `<form class="form" id="trip-form">
        <div class="trip-preview" id="trip-preview">${Illust.render(theme || Illust.detect(t.destination + t.title))}</div>
        <label class="field"><span>旅程標題</span><input name="title" required value="${esc(t.title)}" placeholder="例如：京都賞楓五日"></label>
        <label class="field"><span>目的地城市（用來顯示天氣、選插圖）</span><input name="destination" value="${esc(t.destination)}" placeholder="例如：京都"></label>
        <div class="field"><span>旅行日期</span>
          <input type="hidden" name="start" value="${t.start}"><input type="hidden" name="end" value="${t.end}">
          <div class="range-cal" id="range-cal"></div></div>
        <div class="field"><span>插圖主題</span><div class="theme-grid">
          <button type="button" class="theme-opt ${!theme ? 'on' : ''}" data-theme=""><span class="auto">AUTO</span><small>依目的地</small></button>
          ${Illust.THEMES.map(([k, l]) => `<button type="button" class="theme-opt ${theme === k ? 'on' : ''}" data-theme="${k}">${Illust.render(k, 'mini')}<small>${l}</small></button>`).join('')}
        </div></div>
      </form>`,
      foot: `<button class="btn primary wide" data-save>${isNew ? '建立旅程' : '儲存'}</button>`,
      onMount: (el, close) => {
        const f = el.querySelector('form');
        const preview = () => { $('#trip-preview', el).innerHTML = Illust.render(theme || Illust.detect(f.destination.value + f.title.value)); };
        f.destination.oninput = f.title.oninput = () => { if (!theme) preview(); };
        el.querySelector('.theme-grid').onclick = (e) => { const b = e.target.closest('[data-theme]'); if (!b) return; theme = b.dataset.theme; $$('.theme-opt', el).forEach((x) => x.classList.toggle('on', x === b)); preview(); };
        rangeCal(el.querySelector('#range-cal'), f.start, f.end);
        el.querySelector('[data-save]').onclick = async () => {
          if (!f.title.value.trim()) { f.title.focus(); toast('請輸入旅程標題'); return; }
          if (!f.start.value || !f.end.value) { toast(f.start.value ? '請選擇回程日' : '請選擇出發日'); el.querySelector('#range-cal').openCal(); return; }
          if (f.end.value < f.start.value) { toast('回程日不能早於出發日'); return; }
          if (U.diffDays(f.start.value, f.end.value) > 90) { toast('旅程最長 90 天'); return; }
          const destChanged = f.destination.value.trim() !== t.destination;
          t.title = f.title.value.trim(); t.destination = f.destination.value.trim(); t.start = f.start.value; t.end = f.end.value; t.theme = theme;
          if (t.destination && (destChanged || !t.city)) {
            const r = await geocode(t.destination);
            if (r[0]) t.city = { name: t.destination, lat: r[0].lat, lon: r[0].lon, tz: r[0].tz };
          }
          Store.syncDays(t);
          if (isNew) S().trips.push(t);
          Store.save(true); close();
          if (isNew) location.hash = `#/trip/${t.id}`; else refreshTrip(t);
        };
      },
    });
  }
  function locPicker(t, day) {
    openSheet({
      title: '這天的所在地',
      body: `<form class="form" id="loc-form"><div class="search-row"><input name="q" placeholder="輸入城市，例如：箱根、京都" value="${esc((day.location && day.location.name) || (t.city && t.city.name) || '')}"><button class="btn primary">${icon('search')}</button></div></form>
        <ul class="pick-list" id="loc-res"></ul>
        ${day.location ? `<button class="link-btn" data-reset>改回旅程目的地（${esc(t.city ? t.city.name : '')}）</button>` : ''}`,
      onMount: (el, close) => {
        const f = el.querySelector('form'); const ul = el.querySelector('#loc-res');
        const search = async () => {
          ul.innerHTML = '<li class="muted">搜尋中…</li>';
          const r = await geocode(f.q.value);
          ul.innerHTML = r.length ? r.map((x, i) => `<li><button data-i="${i}"><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></button></li>`).join('') : '<li class="muted">找不到這個地點</li>';
          ul.onclick = (e) => { const b = e.target.closest('[data-i]'); if (!b) return; const x = r[+b.dataset.i]; day.location = { name: x.name, lat: x.lat, lon: x.lon, tz: x.tz }; if (!t.city) t.city = Object.assign({}, day.location); Store.save(true); close(); fillDay(t, ui.dayIdx[t.id]); };
        };
        f.onsubmit = (e) => { e.preventDefault(); search(); };
        const rs = el.querySelector('[data-reset]'); if (rs) rs.onclick = () => { day.location = null; Store.save(true); close(); fillDay(t, ui.dayIdx[t.id]); };
        search();
      },
    });
  }

  // ----- 匯入行程檔 -----
  function importSheet(t) {
    const day = t.days[ui.dayIdx[t.id]] || t.days[0];
    let parsed = null, stopJob = null;
    openSheet({
      title: '匯入行程檔案', cls: 'sheet-lg',
      body: `<div class="drop" id="drop">
          ${icon('upload', 'big')}<b>選擇或拖曳檔案</b><small>支援 Excel / CSV / Word / PDF / TXT / Markdown / JSON<br>行程 App 匯出的圖片型 PDF、截圖也能用文字辨識（OCR）讀取</small>
          <input type="file" id="imp-file" multiple accept=".txt,.md,.csv,.tsv,.json,.xlsx,.xls,.ods,.docx,.pdf,text/*,image/*">
        </div>
        <details class="tip"><summary>檔案怎麼寫最好辨識？</summary><pre>Day 1 1/17 東京
12:35 搭機 CI104 前往成田
16:35 抵達成田機場
17:30 京成 Skyliner 到上野 ¥2,580
- 備註：可以用 Suica

Day 2 1/18
09:00 淺草寺 ★必去
  介紹：東京最古老的寺院…（長文會收在「景點介紹」）
11:30 晴空塔 門票 ¥2,400
  預約：1/10 開放 https://www.tokyo-skytree.jp/</pre>
        <p>Excel / CSV 第一列放欄位名稱：日期、時間、行程、地點、交通、費用、備註、介紹、必去、預約。</p></details>
        <div class="paste"><span>或直接貼上文字</span><textarea id="imp-text" rows="4" placeholder="把聊天紀錄、筆記裡的行程貼在這裡"></textarea><button class="btn ghost" data-parse-text>解析文字</button></div>
        <div id="imp-preview"></div>`,
      foot: `<button class="btn ghost" data-mode="replace" disabled>取代同日行程</button><button class="btn primary" data-mode="append" disabled>加入行程</button>`,
      onClose: () => { if (stopJob) stopJob(); },
      onMount: (el, close) => {
        stopJob = () => { if (job) job.cancelled = true; };
        const pv = el.querySelector('#imp-preview');
        const show = (days) => {
          parsed = days;
          const n = days.reduce((a, d) => a + d.items.length, 0);
          if (!n) { pv.innerHTML = '<p class="warn">沒有辨識到行程，請確認每行開頭有時間（例如 09:00），或使用表格欄位。</p>'; $$('[data-mode]', el).forEach((b) => (b.disabled = true)); return; }
          pv.innerHTML = `<div class="imp-sum"><b>辨識到 ${days.length} 天、${n} 個行程</b>${days.some((d) => d.date || d.index) ? '' : `<small>沒有日期標題，會放進 DAY ${ui.dayIdx[t.id] + 1}（${U.fmtMD(day.date)}）</small>`}</div>
            ${days.map((d, i) => `<div class="imp-day"><h6>${d.date ? U.fmtMD(d.date) + `（${U.weekday(d.date)}）` : d.index ? 'DAY ' + d.index : `第 ${i + 1} 段`} ${esc(d.location || '')}</h6><ul>${d.items.map((it) => `<li><b>${esc(it.time || '--:--')}</b> ${esc(it.title)} ${it.mustGo ? '<span class="must-badge sm">必去</span>' : ''}${it.costs.map((c) => `<span class="cost sm">${money(c)}</span>`).join('')}${it.booking.need ? '<span class="cost sm">需預約</span>' : ''}</li>`).join('')}</ul></div>`).join('')}`;
          $$('[data-mode]', el).forEach((b) => (b.disabled = false));
        };
        let job = null;
        const handle = async (files) => {
          files = [...files];
          if (!files.length) return;
          if (job) job.cancelled = true;
          const signal = (job = { cancelled: false });
          const imgs = files.filter((f) => /^image\//.test(f.type));
          const input = imgs.length > 1 ? imgs : files[0];
          pv.innerHTML = `<div class="ocr-prog"><p class="muted" id="imp-msg">讀取中…</p><div class="prog"><i style="--p:0%"></i></div><button class="btn ghost sm" data-stop>停止辨識</button></div>`;
          pv.querySelector('[data-stop]').onclick = () => { signal.cancelled = true; pv.querySelector('#imp-msg').textContent = '停止中，整理已辨識的頁面…'; };
          const onProgress = (msg, r) => {
            if (signal !== job || !pv.querySelector('#imp-msg')) return;
            pv.querySelector('#imp-msg').textContent = msg;
            if (r != null) pv.querySelector('.prog i').style.setProperty('--p', Math.round(r * 100) + '%');
          };
          try {
            const days = await Importer.readFile(input, t, { onProgress, signal });
            if (signal === job) show(days);
          } catch (e) { if (signal === job) pv.innerHTML = `<p class="warn">讀取失敗：${esc(e.message)}</p>`; }
          if (signal === job) job = null;
        };
        el.querySelector('#imp-file').onchange = (e) => handle(e.target.files);
        const drop = el.querySelector('#drop');
        drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
        drop.ondragleave = () => drop.classList.remove('over');
        drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); handle(e.dataTransfer.files); };
        el.querySelector('[data-parse-text]').onclick = () => show(Importer.parseText(el.querySelector('#imp-text').value, t));
        $$('[data-mode]', el).forEach((b) => (b.onclick = () => {
          if (!parsed) return;
          const r = Importer.mergeIntoTrip(t, parsed, b.dataset.mode, day.date);
          Store.save(true); close(); refreshTrip(t); toast(`已匯入 ${r.added} 個行程到 ${r.days} 天`);
        }));
      },
    });
  }

  function exportTripText(t) {
    let s = `${t.title}\n${t.start} ~ ${t.end}\n\n`;
    t.days.forEach((d, i) => {
      s += `Day ${i + 1} ${U.fmtMD(d.date)}（${U.weekday(d.date)}）${d.location ? ' ' + d.location.name : ''}\n`;
      d.items.forEach((it) => {
        s += `${it.time || ''}${it.endTime ? '-' + it.endTime : ''} ${it.title}${it.mustGo ? ' ★必去' : ''}\n`;
        if (it.place && it.place !== it.title) s += `  地址：${it.place}\n`;
        if (it.transport || it.travelMin) s += `  交通：${it.transport ? TRANSPORT[it.transport][1] : ''}${it.travelMin ? ' 約 ' + fmtTravel(it.travelMin) : ''}\n`;
        it.costs.forEach((c) => { s += `  ${c.label || '費用'}：${money(c)}\n`; });
        if (it.booking.need) s += `  預約：${it.booking.date || ''}${it.booking.time ? ' ' + it.booking.time : ''}${it.booking.kind === 'from' ? ' 起開放' : it.booking.kind === 'by' ? ' 前' : ''} ${it.booking.url || ''}${it.booking.note ? ' ' + it.booking.note.replace(/\n/g, ' ') : ''}\n`;
        if (it.note) s += it.note.split('\n').map((l) => `  備註：${l}\n`).join('');
        if (it.hours) s += `  營業時間：${it.hours.replace(/\n/g, ' ')}\n`;
        if (it.desc) s += `  介紹：${it.desc.replace(/\n/g, ' ')}\n`;
      });
      s += '\n';
    });
    download(`${t.title}.txt`, s, 'text/plain');
  }
  function download(name, text, type) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  // ---------- 唯讀分享檔：把這趟行程和畫面程式打包成一個 HTML，旅伴用 Safari 打開就能看 ----------
  // 給旅伴看的資料：只有這趟行程和它的航班，不含金鑰、同步密碼
  function shareData(t, refs) {
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const st = S();
    const trip = clone(t); delete trip.share; delete trip.t;
    if (!refs) (trip.shopping || []).forEach((s) => { if ((s.img || '').startsWith('k:')) s.img = picOf(s); }); // 旅伴沒有同步密碼，照片直接放進去
    return {
      version: 1,
      trips: [trip],
      flights: st.flights.filter((f) => f.tripId === t.id).map((f) => { const c = clone(f); delete c.t; return c; }),
      airports: clone(st.airports || {}),
      deleted: {},
      settings: { theme: 'auto', apiKey: '', apiHost: st.settings.apiHost, gmapKey: '' },
    };
  }
  async function buildSnapshot(t) {
    const data = shareData(t);
    const text = async (u) => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw new Error(`${u} ${r.status}`); return r.text(); };
    const JS_FILES = ['airports', 'store', 'sync', 'illustrations', 'papercity', 'paperhokkaido', 'papertainan', 'paperdanang', 'paperworld', 'wxicons', 'stamps', 'poster', 'jma', 'a330', 'gusage', 'route', 'importer', 'flights', 'tripmap', 'app'];
    const [html, css, world, ...js] = await Promise.all([
      text('index.html'), text('css/style.css'), text('js/world.js'), ...JS_FILES.map((n) => text(`js/${n}.js`)),
    ]);
    const files = {}; JS_FILES.forEach((n, i) => { files[n] = js[i]; });
    const safe = (s) => s.replace(/<\/(script|style)/gi, '<\\/$1');
    const json = (v) => JSON.stringify(v).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
    const cfg = `window.TABI_SNAPSHOT=${json(data)};window.TABI_READONLY=true;window.TABI_SHARED_AT=${json(new Date().toISOString().slice(0, 10))};window.TABI_ASSET_BASE=${json(new URL('.', location.href).href)};`;
    let out = html.replace(/<link rel="manifest"[^>]*>\s*/, '');
    out = out.replace('<meta name="viewport"', () => '<meta name="robots" content="noindex,nofollow">\n  <meta name="viewport"');
    out = out.replace(/<link rel="stylesheet" href="css\/style\.css[^"]*">/, () => `<style>${safe(css)}</style>`);
    out = out.replace(/<script src="js\/([a-z]+)\.js[^"]*"><\/script>/g, (m, n) => (files[n] !== undefined ? `<script>${safe(files[n])}</script>` : m));
    out = out.replace('</head>', () => `<script>${cfg}</script>\n<script>${safe(world)}</script>\n</head>`);
    return out;
  }
  async function shareSnapshot(t) {
    toast('正在打包分享檔…');
    try {
      const html = await buildSnapshot(t);
      const name = `旅帖-${t.title}-唯讀.html`.replace(/[\\/:*?"<>|]/g, '');
      const file = new File([html], name, { type: 'text/html' });
      let shared = false;
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: t.title }); shared = true; } catch (e) { if (e.name === 'AbortError') return; }
      }
      if (!shared) download(name, html, 'text/html');
      openSheet({
        title: '分享檔已產生', cls: 'sheet-sm',
        body: `<ol class="steps"><li>把檔案傳給旅伴（例如 LINE）。</li><li>旅伴在 iPhone 點開檔案，如果出現預覽畫面，請按左下角的<b>分享</b>圖示，選「<b>用 Safari 開啟</b>」。</li><li>想每次快速打開，可以在 Safari 按「分享 → 加入主畫面」。</li></ol><p class="hint">這是唯讀版本，只能檢視，不能修改。之後改了行程，要重新分享一次。</p>`,
        foot: '<button class="btn primary" data-close-ok>知道了</button>',
        onMount: (el, close) => { el.querySelector('[data-close-ok]').onclick = close; },
      });
    } catch (e) { toast('產生分享檔失敗：' + (e.message || '')); }
  }

  // ---------- 分享連結：行程存成 GitHub 秘密 Gist，旅伴打開連結就能看最新內容 ----------
  const GIST_FILE = 'tabi-share.json';
  const gistBody = (t) => JSON.stringify({ app: 'tabi-note-share', version: 1, updated: new Date().toISOString(), data: shareData(t) });
  const shareKey = (t) => JSON.stringify(shareData(t, true)) + (t.shopping.some((s) => (s.img || '').startsWith('k:')) ? Sync.imgSha() : '');
  const sentKey = (id) => 'tabi-share-sent-' + id;
  function gistErr(r, creating) {
    if (r.status === 401) return Object.assign(new Error('同步密碼無效或已過期'), { auth: true });
    if (r.status === 403 || (creating && r.status === 404)) return Object.assign(new Error('同步密碼還沒有開 Gists 權限'), { perm: true });
    return new Error(`GitHub 回應 ${r.status}`);
  }
  async function gistSave(t) {
    const files = { [GIST_FILE]: { content: gistBody(t) } };
    const id = t.share && t.share.gist;
    if (id) {
      const r = await Sync.gh(`https://api.github.com/gists/${id}`, { method: 'PATCH', body: JSON.stringify({ files }) });
      if (r.ok) return { id, user: t.share.user };
      if (r.status !== 404) throw gistErr(r);
      // 分享連結已經被刪掉 → 建一個新的
    }
    const r = await Sync.gh('https://api.github.com/gists', { method: 'POST', body: JSON.stringify({ description: `旅帖：${t.title}（旅伴唯讀分享）`, public: false, files }) });
    if (!r.ok) throw gistErr(r, true);
    const j = await r.json();
    return { id: j.id, user: (j.owner && j.owner.login) || '' };
  }
  async function gistDelete(id) {
    const r = await Sync.gh(`https://api.github.com/gists/${id}`, { method: 'DELETE' });
    if (!r.ok && r.status !== 404) throw gistErr(r);
    try { localStorage.removeItem(sentKey(id)); } catch (e) {}
  }
  const shareUrl = (s) => `${location.origin}${location.pathname.replace(/index\.html$/, '')}?view=${s.gist}${s.user ? '&u=' + s.user : ''}`;
  async function publish(t) {
    const key = shareKey(t);
    const r = await gistSave(t);
    if (!t.share || t.share.gist !== r.id) { t.share = { gist: r.id, user: r.user }; Store.save(true); }
    try { localStorage.setItem(sentKey(r.id), key); } catch (e) {}
    return t.share;
  }
  // 行程有改動（自己改或其他裝置同步過來）→ 自動更新分享內容
  let pubTimer = null, pubBusy = false;
  function autoPublish() {
    if (window.TABI_READONLY || !Sync.enabled) return;
    clearTimeout(pubTimer);
    pubTimer = setTimeout(async () => {
      if (pubBusy) return autoPublish();
      pubBusy = true;
      try {
        for (const t of S().trips) {
          if (!t.share || !t.share.gist) continue;
          if (t.shopping.some((s) => (s.img || '').startsWith('k:') && !picOf(s))) continue; // 照片還沒下載完，先不更新
          let sent = null; try { sent = localStorage.getItem(sentKey(t.share.gist)); } catch (e) {}
          if (sent === shareKey(t)) continue;
          try { await publish(t); } catch (e) { if (!e.perm) console.warn('share update failed', e); }
        }
      } finally { pubBusy = false; }
    }, 2500);
  }
  function permSheet() {
    openSheet({
      title: '先開啟分享權限', cls: 'sheet-sm',
      body: `<p class="hint">分享連結會用你的同步密碼，在 GitHub 建一份「秘密 Gist」。需要先幫同步密碼多開一個權限（只要做一次）：</p>
        <ol class="steps">
          <li>打開 <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noopener">GitHub 密碼列表 ↗</a>，點你的同步密碼（例如「旅帖同步」），再按「Access on 你的帳號」右邊的 <b>Edit</b>（不要按 Regenerate token）</li>
          <li>往下到 <b>Permissions</b>，在 <b>User permissions</b>／<b>Account</b>（帳號、使用者權限）那一區加入 <b>Gists</b>（有「Add permissions」按鈕就按它），改成「<b>Read and write</b>」</li>
          <li>拉到最下面按 <b>Update</b>（密碼不會變，不用重新貼）</li>
          <li>回到這裡，再按一次「分享給旅伴」</li>
        </ol>`,
      foot: '<button class="btn primary" data-close-ok>知道了</button>',
      onMount: (el, close) => { el.querySelector('[data-close-ok]').onclick = close; },
    });
  }
  async function shareLink(t) {
    if (!Sync.enabled) {
      openSheet({
        title: '分享給旅伴', cls: 'sheet-sm',
        body: `<p class="hint">分享連結要用雲端同步的密碼。請先到「設定 → 雲端同步」開啟同步，再回來分享。</p><p class="hint">沒有開同步也可以改傳檔案（AirDrop、郵件、iMessage；LINE 不能傳這種檔案）。</p>`,
        foot: '<button class="btn ghost" data-file>改傳檔案</button><button class="btn primary" data-go>去設定</button>',
        onMount: (el, close) => {
          el.querySelector('[data-go]').onclick = () => { close(); location.hash = '#/settings'; };
          el.querySelector('[data-file]').onclick = () => { close(); setTimeout(() => shareSnapshot(t), 300); };
        },
      });
      return;
    }
    if (!(t.share && t.share.gist)) {
      toast('正在建立分享連結…');
      try { await publish(t); } catch (e) { if (e.perm) permSheet(); else toast('建立分享連結失敗：' + e.message); return; }
    } else {
      publish(t).catch(() => {}); // 先更新一次內容，不用等
    }
    const url = shareUrl(t.share);
    openSheet({
      title: '分享給旅伴', cls: 'sheet-sm',
      body: `<p class="hint">把這個連結用 LINE 傳給旅伴。他們用 iPhone 點開就能看「${esc(t.title)}」，只能看、不能改。</p>
        <div class="share-url" id="share-url">${esc(url)}</div>
        <ol class="steps"><li>你之後改行程，旅伴打開同一個連結就會看到最新內容，不用再傳。</li><li>旅伴可以在 Safari 按「分享 → 加入主畫面」，之後一點就開。</li><li>拿到連結的人都能看，請只傳給旅伴。不想分享了，按「停止分享」，連結就會失效。</li></ol>`,
      foot: `<button class="btn ghost danger-text" data-stop>停止分享</button><button class="btn ghost" data-copy>複製</button><button class="btn primary" data-send>${icon('share')}傳送</button>`,
      onMount: (el, close) => {
        el.querySelector('[data-copy]').onclick = async () => {
          try { await navigator.clipboard.writeText(url); toast('已複製連結'); } catch (e) { const r = document.createRange(); r.selectNodeContents(el.querySelector('#share-url')); getSelection().removeAllRanges(); getSelection().addRange(r); toast('請長按連結複製'); }
        };
        el.querySelector('[data-send]').onclick = async () => {
          if (navigator.share) { try { await navigator.share({ title: `旅帖・${t.title}`, text: `「${t.title}」行程（只能看）`, url }); } catch (e) {} }
          else { try { await navigator.clipboard.writeText(url); toast('已複製連結，貼到 LINE 傳給旅伴'); } catch (e) {} }
        };
        el.querySelector('[data-stop]').onclick = async () => {
          if (!(await confirmBox('停止分享後，旅伴手上的連結就打不開了。之後要分享，會產生新的連結。', '停止分享'))) return;
          try { await gistDelete(t.share.gist); } catch (e) { toast('停止分享失敗：' + e.message); return; }
          delete t.share; Store.save(true); close(); toast('已停止分享');
        };
      },
    });
  }

  // ---------- 旅伴檢視模式（打開分享連結）：從 Gist 讀行程 ----------
  const viewCacheKey = () => 'tabi-view-' + window.TABI_VIEW;
  let viewUpdated = '', viewOffline = false, viewLastFetch = 0;
  function viewBanner() {
    const d = viewUpdated ? new Date(viewUpdated) : null;
    const when = d ? `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : '';
    return `旅伴檢視・只能看${when ? `・${when} 更新` : ''}${viewOffline ? '（離線，顯示上次的內容）' : ''}`;
  }
  async function fetchView() {
    const id = window.TABI_VIEW;
    const parse = (text) => { const j = JSON.parse(text); if (!j || !j.data) throw new Error('bad'); return j; };
    try {
      const r = await fetch(`https://api.github.com/gists/${id}?t=${Date.now()}`, { cache: 'no-store' });
      if (r.status === 404) throw Object.assign(new Error('gone'), { gone: true });
      if (!r.ok) throw new Error(String(r.status));
      const g = await r.json(); const f = g.files && g.files[GIST_FILE];
      if (!f) throw Object.assign(new Error('gone'), { gone: true });
      if (!f.truncated && f.content) return parse(f.content);
      return parse(await (await fetch(f.raw_url, { cache: 'no-store' })).text());
    } catch (e) {
      if (e.gone || !window.TABI_VIEW_USER) throw e;
      // GitHub API 查詢次數用完時，改抓原始檔
      const r = await fetch(`https://gist.githubusercontent.com/${window.TABI_VIEW_USER}/${id}/raw/${GIST_FILE}?t=${Date.now()}`, { cache: 'no-store' });
      if (r.status === 404) throw Object.assign(new Error('gone'), { gone: true });
      if (!r.ok) throw e;
      return parse(await r.text());
    }
  }
  async function loadView() {
    let j = null;
    try {
      j = await fetchView(); viewOffline = false;
      try { localStorage.setItem(viewCacheKey(), JSON.stringify(j)); } catch (e) {}
    } catch (e) {
      if (e.gone) { try { localStorage.removeItem(viewCacheKey()); } catch (x) {} return 'gone'; }
      try { j = JSON.parse(localStorage.getItem(viewCacheKey())); } catch (x) { j = null; }
      if (!j) return 'fail';
      viewOffline = true;
    }
    viewLastFetch = Date.now();
    viewUpdated = j.updated || '';
    window.TABI_SNAPSHOT = j.data;
    return 'ok';
  }
  function viewMessage(kind) {
    $('#view').innerHTML = `<div class="view-msg">${icon('plane')}<h2>${kind === 'loading' ? '正在打開行程…' : kind === 'gone' ? '這個分享連結已經停止' : '現在打不開行程'}</h2>
      <p class="hint">${kind === 'loading' ? '' : kind === 'gone' ? '請向分享的人要新的連結。' : '請確認網路後再試一次。'}</p>
      ${kind === 'fail' ? '<button class="btn primary" onclick="location.reload()">再試一次</button>' : ''}</div>`;
    document.body.classList.add('view-only-msg');
  }
  // 切回來時看看行程有沒有更新
  async function refreshView() {
    if (Date.now() - viewLastFetch < 60 * 1000 || $('#sheets').children.length) return;
    const before = viewUpdated;
    const r = await loadView();
    if (r !== 'ok') return;
    const bar = $('#ro-banner'); if (bar) bar.textContent = viewBanner();
    if (viewUpdated !== before) { const y = window.scrollY; Store.load(); route(); window.scrollTo(0, y); toast('行程已更新'); }
  }

  // ---------- 唯讀模式（打開分享檔時）：只能檢視，擋掉所有修改 ----------
  function setupReadonly() {
    document.body.classList.add('readonly');
    if (window.TABI_VIEW) document.body.classList.add('view-link');
    const bar = document.createElement('div');
    bar.id = 'ro-banner';
    bar.textContent = window.TABI_VIEW ? viewBanner() : `唯讀分享・${window.TABI_SHARED_AT || ''} 產生，只能檢視`;
    document.body.insertBefore(bar, document.body.firstChild);
    // 只有一趟行程時，直接打開那趟
    if ((!location.hash || location.hash === '#/') && S().trips[0]) location.hash = `#/trip/${S().trips[0].id}`;
    const GUARD = '[data-act],[data-edit],[data-del],[data-save],[data-m],[data-add-cost],[data-rm-cost],[data-stay],[data-mode],[data-clear],[data-yes],[data-no],[data-lookup],[data-refresh],[data-tr],[data-import]';
    const OK = new Set(['trip-tab', 'day', 'goto-item', 'toggle-note', 'edit-item', 'book-edit', 'todo-edit', 'flight-detail', 'pp-year', 'stats', 'share-stats', 'home-tab', 'diet-card', 'shop-tab', 'shop-city', 'shop-view', 'toggle-theme', 'set-theme']);
    document.addEventListener('click', (e) => {
      if (e.target.closest('a[href]')) return; // 外部連結照常打開
      const g = e.target.closest(GUARD); if (!g) return;
      if (g.dataset.act && OK.has(g.dataset.act) && !g.hasAttribute('data-edit') && !g.hasAttribute('data-del')) return;
      e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    }, true);
    document.addEventListener('submit', (e) => e.preventDefault(), true);
  }

  function tripMenu(t) {
    openSheet({
      title: t.title, cls: 'sheet-sm',
      body: `<div class="menu">
        <button data-m="edit">${icon('edit')}編輯旅程（標題、日期、插圖）</button>
        <button data-m="import">${icon('upload')}匯入行程檔案</button>
        <button data-m="flight">${icon('plane')}新增航班</button>
        <button data-m="export">${icon('download')}匯出行程文字檔</button>
        <button data-m="share">${icon('share')}分享給旅伴（只能看）</button>
        <button data-m="del" class="danger-text">${icon('trash')}刪除旅程</button></div>`,
      onMount: (el, close) => {
        el.querySelector('.menu').onclick = async (e) => {
          const b = e.target.closest('[data-m]'); if (!b) return; close();
          const m = b.dataset.m;
          setTimeout(async () => {
            if (m === 'edit') tripEditor(t);
            if (m === 'import') importSheet(t);
            if (m === 'flight') flightEditor(null, { tripId: t.id, date: t.start });
            if (m === 'export') exportTripText(t);
            if (m === 'share') shareLink(t);
            if (m === 'del' && (await confirmBox(`確定刪除「${t.title}」？行程、必買與待辦都會一起刪除，航班會保留在飛行護照。`))) {
              if (t.share && t.share.gist) gistDelete(t.share.gist).catch(() => {});
              S().trips = S().trips.filter((x) => x.id !== t.id); S().flights.forEach((f) => { if (f.tripId === t.id) f.tripId = null; });
              Store.save(true); location.hash = '#/';
            }
          }, 300);
        };
      },
    });
  }

  // ============ 飛行護照 ============
  const fmtLong = (min) => { if (!min) return '0h'; const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = Math.round(min % 60); return d ? `${d}d ${h}h` : `${h}h ${m}m`; };
  const airlineName = (f) => f.airlineName || window.AIRLINES[f.airline] || f.airline || '';
  const cityOf = (code) => { const a = Store.airport(code); return a ? a.city : code || '—'; };
  // 航空公司 Logo（Google 航班的圖），載入失敗就顯示代碼小方塊
  const alBadge = (code) => {
    const c = /^[A-Z0-9]{2}$/.test(code || '') ? code : '';
    const badge = `<span class="al-badge al-${(c || 'xx').toLowerCase()}">${esc(c || '✈')}</span>`;
    return c ? `<span class="al-logo" title="${esc((window.AIRLINES && window.AIRLINES[c]) || c)}"><img src="https://www.gstatic.com/flights/airline_logos/70px/${c}.png" alt="${c}" loading="lazy" onerror="this.parentNode.classList.add('nologo');this.remove()">${badge}</span>` : badge;
  };

  // ---- 儀表板小元件（只用 currentColor 與既有色票）----
  const RING_C = 2 * Math.PI * 42;
  function ring(frac, inner, cls = '') {
    const f = Math.max(0, Math.min(1, frac || 0));
    return `<div class="dash-ring ${cls}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="trk" cx="50" cy="50" r="42"/>${f > 0 ? `<circle class="val" cx="50" cy="50" r="42" stroke-dasharray="${(RING_C * f).toFixed(1)} ${RING_C.toFixed(1)}" transform="rotate(-90 50 50)"/>` : ''}</svg><div class="dash-ring-in">${inner}</div></div>`;
  }
  // 圓環分段：segs = [{v, cls}]，段與段之間留 2px 間隙
  function donut(segs, inner) {
    const tot = segs.reduce((a, x) => a + x.v, 0);
    let off = 0; const gap = segs.filter((x) => x.v > 0).length > 1 ? 2.2 : 0;
    const arcs = tot ? segs.map((x) => { if (!x.v) return ''; const len = RING_C * x.v / tot; const d = `<circle class="seg ${x.cls}" cx="50" cy="50" r="42" stroke-dasharray="${Math.max(0.1, len - gap).toFixed(1)} ${RING_C.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 50 50)"/>`; off += len; return d; }).join('') : '';
    return `<div class="dash-ring donut"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="trk" cx="50" cy="50" r="42"/>${arcs}</svg><div class="dash-ring-in">${inner}</div></div>`;
  }
  // 直條圖：rows = [{k, v, tip}]，點一下或滑過顯示數值
  function cols(rows, cls = '') {
    const max = Math.max(1, ...rows.map((r) => r.v));
    return `<div class="dash-cols ${cls}" style="--n:${rows.length}">${rows.map((r, i) => `<button type="button" class="col${r.v ? '' : ' zero'}${r.on ? ' sel' : ''}${i >= rows.length / 2 ? ' r' : ''}" tabindex="0" aria-label="${esc(r.tip)}"><span class="tip">${esc(r.tip)}</span><span class="cv">${r.v || ''}</span><i style="--f:${(r.v / max).toFixed(3)}"></i><small>${esc(rows.length > 7 && /^\d{4}$/.test(r.k) ? "'" + r.k.slice(2) : r.k)}</small></button>`).join('')}</div>`;
  }
  // 排行面板：圓環（前 5 名＋其他，主色深淺）＋排行清單
  function rankPanel(title, rows, fmt, unit, ic = '', acc = '') {
    const hd = `<span class="sh-ic">${Stamps.line(ic)}</span>${title}`;
    if (!rows.length) return `<section class="rank-panel" style="--acc:${acc}"><div class="rp-head"><h5>${hd}</h5></div><p class="muted">尚無資料</p></section>`;
    const tot = rows.reduce((a, r) => a + r[1], 0), top = rows.slice(0, 5), rest = tot - top.reduce((a, r) => a + r[1], 0);
    const segs = top.map((r, i) => ({ v: r[1], cls: 'o' + (i + 1) })); if (rest) segs.push({ v: rest, cls: 'o6' });
    const pct = (v) => Math.round(v / tot * 100);
    const list = rows.slice(0, 6).map(([k, v], i) => `<li><i class="dot ${i < 5 ? 'o' + (i + 1) : 'o6'}"></i><span class="nm">${fmt(k)}</span><b>${v}<small> ${unit}</small></b><em>${pct(v)}%</em>${meter(v / rows[0][1])}</li>`).join('');
    const more = rows.length > 6 ? `<li class="more"><i class="dot o6"></i><span class="nm">其他 ${rows.length - 6} 項</span><b>${rows.slice(6).reduce((a, r) => a + r[1], 0)}<small> ${unit}</small></b></li>` : '';
    return `<section class="rank-panel" style="--acc:${acc}"><div class="rp-head"><h5>${hd}</h5><small>${rows.length} 項・${tot} ${unit}</small></div>
      <div class="rp-top">${donut(segs, `<b>${pct(rows[0][1])}<i>%</i></b><small>第 1 名</small>`)}<div class="rp-lead"><small>最多</small><b>${fmt(rows[0][0])}</b><em>${rows[0][1]} ${unit}・佔 ${pct(rows[0][1])}%</em></div></div>
      <ul class="rank">${list}${more}</ul></section>`;
  }
  // 機場翻牌字卡：固定 7 格，「>」畫成箭頭
  function flaps(code) {
    const cs = [...String(code || '').toUpperCase().slice(0, 7)]; while (cs.length < 7) cs.push(' ');
    return `<span class="flaps" aria-label="${esc(String(code || '').replace('>', ' → '))}">${cs.map((c, i) => `<i data-c="${c === '>' ? '→' : c === ' ' ? '' : esc(c)}">${c === '>' ? '→' : c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('')}</span>`;
  }
  // 翻牌動畫：每格先快速翻過幾個隨機字，再由左到右依序停在正確的字
  const FLAP_CH = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function runFlaps(board) {
    if (!board || board._run) return;
    board._run = true;
    const tiles = [...board.querySelectorAll('.flaps i')];
    const rows = [...board.querySelectorAll('.flaps')];
    let left = tiles.length;
    tiles.forEach((t) => {
      const row = rows.indexOf(t.parentNode), col = [...t.parentNode.children].indexOf(t);
      const final = t.dataset.c || '';
      let n = 5 + col * 2 + row * 3;
      const tick = () => {
        t.classList.remove('f'); void t.offsetWidth; t.classList.add('f');
        if (n-- > 0) { t.textContent = FLAP_CH[Math.floor(Math.random() * FLAP_CH.length)]; setTimeout(tick, 75); }
        else { t.innerHTML = final ? esc(final) : '&nbsp;'; if (!--left) board._run = false; }
      };
      tick();
    });
  }
  function watchFlaps(board) {
    if (!board) return;
    board.onclick = () => runFlaps(board); // 點一下可以再翻一次
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) { runFlaps(board); io.disconnect(); } }); }, { threshold: 0.5 });
    io.observe(board);
  }
  const meter = (frac) => `<span class="dash-meter"><i style="--w:${Math.max(0, Math.min(1, frac || 0)) * 100}%"></i></span>`;
  const EARTH = 40075;
  function loopInfo(km) {
    const loops = km / EARTH, done = Math.floor(loops);
    return { loops, frac: loops - done, next: done + 1, left: Math.round((done + 1) * EARTH - km) };
  }

  function renderPassport() {
    // 重畫前記住年份列滑到哪裡，重畫後放回去，不要跳回最前面
    const oldTabs = $('.year-tabs'); if (oldTabs) ui.ppTabsX = oldTabs.scrollLeft;
    const all = S().flights.slice().sort((a, b) => (a.date + a.depTime < b.date + b.depTime ? -1 : 1));
    const infos = new Map(all.map((f) => [f.id, Flights.info(f)]));
    const upcoming = all.filter((f) => !infos.get(f.id).past);
    const past = all.filter((f) => infos.get(f.id).past).reverse();
    const years = [...new Set(all.map((f) => f.date.slice(0, 4)))].sort().reverse();
    if (ui.ppYear !== 'all' && !years.includes(ui.ppYear)) ui.ppYear = 'all';
    const inYear = (f) => ui.ppYear === 'all' || f.date.startsWith(ui.ppYear);
    const sel = past.filter(inYear);
    const st = Flights.stats(sel);
    const upSel = upcoming.filter(inYear).length;
    const label = ui.ppYear === 'all' ? 'ALL-TIME' : ui.ppYear;
    const lp = loopInfo(st.distance);
    const otpN = st.early + st.onTime + st.delayed;
    const acRows = Object.entries(st.aircraft).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const trend = trendRows(sel, ui.ppYear, true);
    $('#view').innerHTML = `
      <header class="page-head">
        <div class="pp-title"><p class="eyebrow">FLIGHT PASSPORT</p><h1>飛行護照</h1></div>
        <div class="head-actions">${themeBtn()}<button class="icon-btn" data-act="scan" aria-label="錄影辨識">${icon('video')}</button><button class="icon-btn solid" data-act="add-flight" aria-label="新增航班">${icon('plus')}</button></div>
      </header>

      <section class="pp-section">
        <h5 class="sec-title">${Stamps.pict('dep')}即將起飛<span>${upcoming.length}</span><i class="sec-stamp">${Stamps.oval({ top: 'TABI NOTE', mid: 'VISA', bottom: 'APPROVED' })}</i></h5>
        ${upcoming.length ? `<div class="up-list">${upcoming.map((f) => upRow(f, infos.get(f.id))).join('')}</div>` : `<div class="empty small"><p>沒有即將起飛的航班。按右上角 ＋ 輸入航班編號就能帶入資訊。</p></div>`}
      </section>

      <div class="year-tabs">${['all', ...years].map((y) => `<button class="${ui.ppYear === y ? 'on' : ''}" data-act="pp-year" data-v="${y}">${y === 'all' ? '全部時間' : y}</button>`).join('')}</div>

      <section class="pp-card passport">
        <div class="pp-stamp" aria-hidden="true">${Stamps.circle({ code: st.topAirport ? st.topAirport[0] : '✈', date: ui.ppYear === 'all' ? (years.length ? 'SINCE ' + years[years.length - 1] : '') : 'YEAR ' + ui.ppYear })}${Stamps.waves(4)}</div>
        <div class="pp-card-head"><div><h3>${label} 飛行護照</h3><p class="pp-sub">${icon('passport')}PASSPORT・護照・パスポート</p></div><button class="icon-btn glass" data-act="share-stats" aria-label="分享">${icon('share')}</button></div>
        <div class="pp-dash">
          <div class="pp-hero">
            ${ring(lp.frac, `<b>${lp.loops.toFixed(1)}</b><small>圈</small>`, 'on-dark')}
            <div class="pp-hero-txt"><small>${Stamps.pict('globe')}DISTANCE 總距離</small><b>${U.fmtNum(st.distance)}<i> km</i></b><em>距第 ${lp.next} 圈還差 ${U.fmtNum(lp.left)} km</em></div>
          </div>
          <div class="pp-kpis">
            <div class="pp-kpi"><small>${Stamps.pict('plane')}FLIGHTS 航班</small><b>${st.count}</b><em>長程 ${st.longHaul}</em>${meter(st.count ? st.longHaul / st.count : 0)}</div>
            <div class="pp-kpi"><small>${Stamps.pict('clock')}TIME 飛行時間</small><b>${fmtLong(st.minutes)}</b><em>平均每班 ${st.count ? fmtLong(Math.round(st.minutes / st.count)) : '—'}</em></div>
            <div class="pp-kpi"><small>${Stamps.pict('tower')}AIRPORTS 機場</small><b>${st.airports.size}</b></div>
            <div class="pp-kpi"><small>${Stamps.pict('tail')}AIRLINES 航空</small><b>${st.airlines.size}</b></div>
          </div>
          ${sel.length ? `<div class="pp-chart"><div class="pp-chart-h"><small>${ui.ppYear === 'all' ? 'BY YEAR 每年航班' : 'BY MONTH 每月航班'}</small><small>${trend.length > 12 ? '‹ 滑動看更早・' : ''}${sel.length} 班</small></div><div class="pp-cols-scroll">${cols(trend, 'on-dark')}</div></div>` : ''}
        </div>
        ${upSel ? `<p class="pp-note">＋ ${upSel} 班即將起飛（起飛後自動計入）</p>` : ''}
        <button class="pp-btn" data-act="stats">完整飛行統計${icon('chev')}</button>
      </section>

      <section class="pp-card delay">
        <div class="delay-top">
          <div><small class="pp-lbl">${Stamps.pict('clock')}DELAY 延誤</small><b class="pp-huge">${st.lateMin >= 600 ? Math.round(st.lateMin / 60) : +(st.lateMin / 60).toFixed(1)}</b><h3>小時耗在延誤上</h3><p class="pp-sub2">${st.lateN ? `晚到 ${st.lateN} 班・累計 ${fmtLong(st.lateMin)}・平均 ${Math.round(st.lateMin / st.lateN)} 分` : '還沒有延誤紀錄，太幸運了'}</p></div>
          ${donut([{ v: st.onTime, cls: 's1' }, { v: st.early, cls: 's2' }, { v: st.delayed, cls: 's3' }], otpN ? `<b>${Math.round((st.onTime + st.early) / otpN * 100)}<i>%</i></b><small>準點率</small>` : '<b>—</b><small>準點率</small>')}
        </div>
        <div class="otp">
          <div><i class="sw s2"></i><b>${st.early}</b><small>提早抵達</small></div><div><i class="sw s1"></i><b>${st.onTime}</b><small>準時</small></div><div><i class="sw s3"></i><b>${st.delayed}</b><small>延誤</small></div>
        </div>
        ${st.lateN || st.early ? `<button class="pp-btn delay-btn" data-act="delay-list">查看全部延誤資訊${icon('chev')}</button>` : ''}
      </section>

      <div class="pp-duo">
        <section class="pp-card aircraft">
          <small class="pp-lbl">${Stamps.pict('plane')}AIRCRAFT 機型</small>
          <h3>最常搭的機型</h3><b class="pp-big">${st.topAircraft ? esc(st.topAircraft[0]) : '—'}</b><small>${st.topAircraft ? st.topAircraft[1] + ' 班' : '新增航班時填入機型'}</small>
          ${acRows.length > 1 ? `<ul class="ac-rank">${acRows.map(([k, v], i) => `<li><span class="rk">${i + 1}</span><span class="nm">${esc(k)}</span>${meter(v / acRows[0][1])}<b>${v}</b></li>`).join('')}</ul>` : ''}
          <div class="pp-plane-wrap">${window.A330_SVG || ''}</div>
        </section>
        <section class="pp-card fids">
          <div class="fids-head">${icon('plane')}<b>MY RECORDS</b>${icon('plane', 'flip')}</div>
          <div class="fids-row fids-cols"><span>RECORD</span><span>CODE</span><span>INFO</span></div>
          <div class="fids-row"><small>常去機場</small>${flaps(st.topAirport ? st.topAirport[0] : '')}<em>${st.topAirport ? `<b>${st.topAirport[1]} 次</b>${esc(cityOf(st.topAirport[0]))}・起降 ${Math.round(st.topAirport[1] / (st.count * 2) * 100)}%` : '—'}</em></div>
          <div class="fids-row"><small>最長航程</small>${flaps(st.longest ? `${st.longest.f.from}>${st.longest.f.to}` : '')}<em>${st.longest ? `<b>${U.fmtNum(st.longest.d)} km</b>地球半圈 ${Math.round(st.longest.d / (EARTH / 2) * 100)}%` : '—'}</em></div>
          <div class="fids-row"><small>常飛航線</small>${flaps(st.topRoute ? st.topRoute[0].replace(' → ', '>') : '')}<em>${st.topRoute ? `<b>${st.topRoute[1]} 次</b>佔航班 ${Math.round(st.topRoute[1] / st.count * 100)}%` : '—'}</em></div>
        </section>
      </div>

      <section class="pp-card map-card"><div class="map-head"><h3>航線地圖</h3><small><i class="lg past"></i>已飛<i class="lg up"></i>即將起飛</small></div><div id="pp-map" class="pp-map"></div></section>

      <section class="pp-section">
        <h5 class="sec-title">${Stamps.pict('arr')}飛行紀錄<span>${sel.length}</span><button class="link-btn" data-act="scan">${icon('video')}錄影辨識批次匯入</button></h5>
        ${sel.length ? groupByYear(sel).map(([y, fs]) => `<h6 class="year-h">${y}</h6><div class="fl-list">${fs.map((f) => flCard(f, infos.get(f.id))).join('')}</div>`).join('') : `<div class="empty small">${Illust.render('generic', 'empty-ill')}<p>還沒有過去的航班紀錄。<br>可以錄一段「航班 App 或登機證」的螢幕錄影，一次辨識匯入。</p><button class="btn primary" data-act="scan">${icon('video')}錄影辨識</button></div>`}
      </section>`;
    const tabs = $('.year-tabs');
    if (tabs) {
      tabs.scrollLeft = ui.ppTabsX || 0;
      // 選到的年份如果在畫面外（例如剛切到這頁），只把年份列本身捲過去，不動整頁
      const on = tabs.querySelector('button.on');
      if (on) {
        const l = on.getBoundingClientRect().left - tabs.getBoundingClientRect().left + tabs.scrollLeft, r = l + on.offsetWidth;
        if (l < tabs.scrollLeft) tabs.scrollLeft = l - 8;
        else if (r > tabs.scrollLeft + tabs.clientWidth) tabs.scrollLeft = r - tabs.clientWidth + 8;
      }
      tabs.onscroll = () => { ui.ppTabsX = tabs.scrollLeft; };
    }
    watchFlaps($('.fids'));
    const yc = $('.pp-cols-scroll'); if (yc) yc.scrollLeft = yc.scrollWidth; // 年份很多：先看最近幾年，往左滑看更早
    Flights.drawMap($('#pp-map'), all.filter((f) => inYear(f)));
  }
  function groupByYear(fs) { const g = {}; fs.forEach((f) => { (g[f.date.slice(0, 4)] = g[f.date.slice(0, 4)] || []).push(f); }); return Object.entries(g).sort((a, b) => (a[0] < b[0] ? 1 : -1)); }
  function upRow(f, x) {
    return `<button class="up-row" data-act="flight-detail" data-id="${f.id}">
      <div class="up-days"><b>${x.daysLeft <= 0 ? '今天' : x.daysLeft}</b><small>${x.daysLeft <= 0 ? 'TODAY' : 'DAYS'}</small></div>
      <div class="up-main">
        <div class="up-top">${alBadge(f.airline)}<span>${esc(f.number)}</span><span class="up-date">${U.fmtFull(f.date)}</span></div>
        <h4>${esc(cityOf(f.from))} <span>to</span> ${esc(cityOf(f.to))}</h4>
        <div class="up-times"><span>${icon('up', 'circ')}${esc(f.from)} <b>${esc(f.depTime || '--:--')}</b></span><span>${icon('down', 'circ')}${esc(f.to)} <b>${esc(f.arrTime || '--:--')}</b></span></div>
      </div>
    </button>`;
  }
  function delayChip(x) {
    if (x.delay == null) return '';
    if (x.delay > 0) return `<span class="dchip late">延誤 ${U.fmtDuration(x.delay)}</span>`;
    if (x.delay < 0) return `<span class="dchip early">提早 ${U.fmtDuration(-x.delay)}</span>`;
    return '<span class="dchip ok">準時</span>';
  }
  function flCard(f, x) {
    return `<button class="fl-card" data-act="flight-detail" data-id="${f.id}">
      <div class="fc-top">${alBadge(f.airline)}<b>${esc(f.number)}</b><span class="muted">${esc(airlineName(f))}</span><span class="fc-date">${U.fmtDots(f.date)}</span></div>
      <div class="fc-route">
        <div class="fc-ap"><b>${esc(f.from || '—')}</b><small>${esc(cityOf(f.from))}</small><span>${esc(f.depTime || '')}</span></div>
        <svg class="fc-arc" viewBox="0 0 120 44" preserveAspectRatio="none"><path d="M6 38 Q60 -6 114 38" fill="none"/><circle cx="6" cy="38" r="3.5"/><circle cx="114" cy="38" r="3.5"/></svg>
        <div class="fc-ap r"><b>${esc(f.to || '—')}</b><small>${esc(cityOf(f.to))}</small><span>${esc(f.arrTime || '')}</span></div>
      </div>
      <div class="fc-meta"><span>${U.fmtNum(x.distance)} km</span><span>${U.fmtDuration(x.duration)}</span>${f.seat ? `<span>座位 ${esc(f.seat)}</span>` : ''}${f.aircraft ? `<span>${esc(f.aircraft)}</span>` : ''}${delayChip(x)}</div>
    </button>`;
  }

  function flightDetail(f) {
    const x = Flights.info(f); const L = Flights.links(f);
    const trip = f.tripId && Store.trip(f.tripId);
    openSheet({
      title: `${f.number}・${airlineName(f)}`, cls: 'sheet-lg',
      body: `<div class="fd-map" id="fd-map"></div>
        <div class="fd-route">
          <div><small>${U.fmtFull(f.date)}</small><b>${esc(f.from || '—')}</b><span>${esc(x.A ? x.A.name : '')}</span><strong>${esc(f.depTime || '--:--')}</strong>${f.actualDep ? `<em>實際 ${esc(f.actualDep)}</em>` : ''}${f.depTerminal ? `<em>航廈 ${esc(f.depTerminal)}</em>` : ''}</div>
          <div class="fd-mid">${icon('plane')}<small>${U.fmtDuration(x.duration)}</small></div>
          <div class="r"><small>${U.fmtFull(x.arrDate)}</small><b>${esc(f.to || '—')}</b><span>${esc(x.B ? x.B.name : '')}</span><strong>${esc(f.arrTime || '--:--')}</strong>${f.actualArr ? `<em>實際 ${esc(f.actualArr)}</em>` : ''}${f.arrTerminal ? `<em>航廈 ${esc(f.arrTerminal)}</em>` : ''}</div>
        </div>
        <div class="fd-grid">
          <div><small>距離</small><b>${U.fmtNum(x.distance)} km</b></div>
          <div><small>飛行時間</small><b>${U.fmtDuration(x.duration)}</b></div>
          <div><small>${x.past ? (x.delay > 0 ? '延誤' : '準點') : '倒數'}</small><b>${x.past ? (x.delay == null ? '—' : x.delay > 0 ? `晚 ${x.delay} 分` : x.delay < 0 ? `早 ${-x.delay} 分` : '準時') : x.daysLeft + ' 天'}</b></div>
          <div><small>座位</small><b>${esc(f.seat || '—')}</b></div>
          <div><small>艙等</small><b>${esc(f.cabin || '—')}</b></div>
          <div><small>機型</small><b>${esc(f.aircraft || '—')}</b></div>
        </div>
        ${f.notes ? `<p class="tl-note">${esc(f.notes)}</p>` : ''}
        ${trip ? `<a class="link-chip big" href="#/trip/${trip.id}" data-close-sheet>${icon('suitcase')}${esc(trip.title)}</a>` : ''}
        <div class="ext-links"><a href="${L.fr24}" target="_blank" rel="noopener">Flightradar24 ${icon('ext')}</a><a href="${L.fa}" target="_blank" rel="noopener">FlightAware ${icon('ext')}</a><a href="${L.google}" target="_blank" rel="noopener">Google 航班 ${icon('ext')}</a></div>`,
      foot: `<button class="btn ghost danger-text" data-del>刪除</button><button class="btn ghost" data-refresh>${icon('search')}重新查詢</button><button class="btn primary" data-edit>編輯</button>`,
      onMount: (el, close) => {
        setTimeout(() => Flights.drawMap(el.querySelector('#fd-map'), [f], { single: true }), 320);
        el.querySelector('[data-edit]').onclick = () => { close(); setTimeout(() => flightEditor(f), 300); };
        el.querySelector('[data-del]').onclick = async () => { if (!(await confirmBox(`刪除航班 ${f.number}？`))) return; S().flights = S().flights.filter((y) => y.id !== f.id); Store.save(true); close(); route(); };
        el.querySelector('[data-refresh]').onclick = async () => {
          try { const r = await Flights.lookup(f.number, f.date); applyLookup(f, r); Store.save(true); close(); route(); toast(lookupMsg(r, '已更新航班資訊')); }
          catch (e) { lookupError(e); }
        };
        const c = el.querySelector('[data-close-sheet]'); if (c) c.onclick = () => close();
      },
    });
  }
  function applyLookup(f, r) {
    Object.entries(r).forEach(([k, v]) => { if (v != null && v !== '' && k !== 'status' && k !== 'refDate' && !(k === 'distanceKm' && f.distanceManual)) f[k] = v; });
  }
  // 查詢成功的提示；超過一年的航班說明是用哪一天的時刻表
  const lookupMsg = (r, base) => r.refDate ? `這班超過一年，已用 ${r.refDate.replace(/-/g, '/')} 的時刻表補上時間（實際起降可能不同）` : base;
  function lookupError(e) {
    if (e.code === 'nokey') {
      toast('請先到「設定」填入航班查詢金鑰');
    } else toast(e.message || '查詢失敗');
  }

  function flightEditor(f, preset = {}) {
    const isNew = !f;
    f = f ? Object.assign({}, f) : Object.assign({ id: U.uid(), number: '', airline: '', date: U.todayStr(), from: '', to: '', depTime: '', arrTime: '', arrDate: '', actualDep: '', actualArr: '', delayMin: '', seat: '', cabin: '經濟艙', aircraft: '', notes: '', tripId: null }, preset);
    const apOpts = Object.values(window.AIRPORTS).concat(Object.values(S().airports)).map((a) => `<option value="${a.iata}">${esc(a.city)} ${esc(a.name)}</option>`).join('');
    const hasKey = !!S().settings.apiKey;
    const autoKm = (!f.distanceManual && f.distanceKm) || U.haversineKm(Store.airport(f.from), Store.airport(f.to));
    openSheet({
      title: isNew ? '新增航班' : '編輯航班', cls: 'sheet-lg',
      body: `<form class="form" id="fl-form">
        <div class="lookup-box">
          <div class="row2"><label class="field"><span>航班編號</span><input name="number" value="${esc(f.number)}" placeholder="CI 104" autocapitalize="characters" required></label><label class="field"><span>出發日期</span><input type="date" name="date" value="${esc(f.date)}" required></label></div>
          <button type="button" class="btn primary wide" data-lookup>${icon('search')}從網路帶入航班資訊</button>
          <small class="hint">${hasKey ? '會帶入起降時間、機場、航廈、機型與航程距離。' : '尚未設定查詢金鑰：可先手動填寫，或到「設定」免費申請 AeroDataBox 金鑰即可自動帶入。'}</small>
          <div class="ext-links sm" id="fl-links"></div>
        </div>
        <datalist id="ap-list">${apOpts}</datalist>
        <div class="row2"><label class="field"><span>出發機場</span><input name="from" list="ap-list" value="${esc(f.from)}" placeholder="TPE" maxlength="3"></label><label class="field"><span>抵達機場</span><input name="to" list="ap-list" value="${esc(f.to)}" placeholder="NRT" maxlength="3"></label></div>
        <div class="row2"><label class="field"><span>表定起飛（當地）</span><input type="time" name="depTime" value="${esc(f.depTime)}"></label><label class="field"><span>表定抵達（當地）</span><input type="time" name="arrTime" value="${esc(f.arrTime)}"></label></div>
        <div class="fl-calc" id="fl-calc"></div>
        <details class="tip" ${f.actualArr || f.delayMin ? 'open' : ''}><summary>實際起降／延誤</summary>
          <div class="row2"><label class="field"><span>實際起飛</span><input type="time" name="actualDep" value="${esc(f.actualDep || '')}"></label><label class="field"><span>實際抵達</span><input type="time" name="actualArr" value="${esc(f.actualArr || '')}"></label></div>
          <label class="field"><span>或直接輸入延誤分鐘（提早請填負數）</span><input type="number" name="delayMin" value="${esc(f.delayMin ?? '')}"></label>
        </details>
        <div class="row2"><label class="field"><span>座位</span><input name="seat" value="${esc(f.seat)}" placeholder="34K"></label><label class="field"><span>艙等</span><select name="cabin">${['經濟艙', '豪華經濟艙', '商務艙', '頭等艙'].map((c) => `<option ${f.cabin === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>
        <label class="field"><span>機型</span><input name="aircraft" value="${esc(f.aircraft)}" placeholder="A350-900 / B777-300ER"></label>
        <label class="field"><span>飛行里程（公里）</span><input name="distanceKm" type="number" min="0" inputmode="numeric" value="${f.distanceManual ? esc(f.distanceKm) : ''}" placeholder="${autoKm ? `自動計算 ${U.fmtNum(autoKm)} km，可自行修改` : '查不到機場時，請自行輸入'}"></label>
        <label class="field"><span>連結旅程</span><select name="tripId"><option value="">不連結</option>${S().trips.map((t) => `<option value="${t.id}" ${f.tripId === t.id ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label>
        <label class="field"><span>備註</span><textarea name="notes" rows="2">${esc(f.notes || '')}</textarea></label>
      </form>`,
      foot: `<button class="btn primary wide" data-save>儲存航班</button>`,
      onMount: (el, close) => {
        const fm = el.querySelector('form');
        const calc = () => {
          const tmp = Object.assign({}, f, { from: fm.from.value.toUpperCase(), to: fm.to.value.toUpperCase(), date: fm.date.value, depTime: fm.depTime.value, arrTime: fm.arrTime.value });
          if (tmp.from !== f.from || tmp.to !== f.to) tmp.distanceKm = null;
          if (tmp.depTime !== f.depTime || tmp.arrTime !== f.arrTime) tmp.durationMin = null;
          const km = +fm.distanceKm.value; if (km > 0) tmp.distanceKm = Math.round(km); else if (f.distanceManual) tmp.distanceKm = null;
          const x = Flights.info(tmp);
          el.querySelector('#fl-calc').innerHTML = !(x.A && x.B) && km > 0 ? `<span>${icon('route')}自行輸入</span><span>${U.fmtNum(x.distance)} km</span><span>約 ${U.fmtDuration(x.duration)}</span>` : x.A && x.B ? `<span>${icon('route')}${esc(x.A.city)} → ${esc(x.B.city)}</span><span>${U.fmtNum(x.distance)} km</span><span>${U.fmtDuration(x.duration)}</span>${x.arrDate !== tmp.date ? '<span>隔日抵達</span>' : ''}` : '<span class="muted">輸入機場代碼後自動計算距離與飛行時間</span>';
          const L = Flights.links({ number: fm.number.value, date: fm.date.value });
          el.querySelector('#fl-links').innerHTML = fm.number.value ? `<span>手動查詢：</span><a href="${L.fr24}" target="_blank" rel="noopener">Flightradar24</a><a href="${L.fa}" target="_blank" rel="noopener">FlightAware</a><a href="${L.google}" target="_blank" rel="noopener">Google</a>` : '';
        };
        fm.oninput = calc; calc();
        el.querySelector('[data-lookup]').onclick = async (e) => {
          const btn = e.currentTarget;
          if (!fm.number.value.trim()) { fm.number.focus(); return; }
          btn.disabled = true; btn.classList.add('loading');
          try {
            const r = await Flights.lookup(fm.number.value, fm.date.value);
            applyLookup(f, r);
            ['number', 'date', 'from', 'to', 'depTime', 'arrTime', 'aircraft', 'actualDep', 'actualArr'].forEach((k) => { if (r[k]) fm[k].value = r[k]; });
            calc(); toast(lookupMsg(r, `已帶入 ${r.number}：${r.from} → ${r.to}`));
          } catch (err) { lookupError(err); }
          btn.disabled = false; btn.classList.remove('loading');
        };
        el.querySelector('[data-save]').onclick = () => {
          if (!fm.number.value.trim()) { fm.number.focus(); toast('請輸入航班編號'); return; }
          const num = fm.number.value.trim().toUpperCase().replace(/^([A-Z0-9]{2})\s*(\d)/, '$1 $2');
          const keepDist = fm.from.value.toUpperCase() === f.from && fm.to.value.toUpperCase() === f.to;
          const keepDur = fm.depTime.value === f.depTime && fm.arrTime.value === f.arrTime && keepDist;
          Object.assign(f, {
            number: num, airline: num.slice(0, 2), date: fm.date.value, from: fm.from.value.toUpperCase(), to: fm.to.value.toUpperCase(),
            depTime: fm.depTime.value, arrTime: fm.arrTime.value, actualDep: fm.actualDep.value, actualArr: fm.actualArr.value,
            delayMin: fm.delayMin.value === '' ? '' : +fm.delayMin.value, seat: fm.seat.value.trim(), cabin: fm.cabin.value, aircraft: fm.aircraft.value.trim(),
            tripId: fm.tripId.value || null, notes: fm.notes.value.trim(),
          });
          const km = fm.distanceKm.value.trim();
          if (km !== '' && +km > 0) { f.distanceKm = Math.round(+km); f.distanceManual = true; }
          else { if (f.distanceManual || !keepDist) f.distanceKm = null; delete f.distanceManual; }
          if (!keepDur) { f.durationMin = null; f.arrDate = ''; }
          const i = S().flights.findIndex((y) => y.id === f.id);
          if (i >= 0) S().flights[i] = f; else S().flights.push(f);
          Store.save(true); close(); route(); toast('航班已儲存');
        };
      },
    });
  }

  // 完整統計
  // 全部時間：每年；單一年：1–12 月
  function trendRows(fl, year, every = false) {
    if (year === 'all') {
      const ys = fl.map((f) => +f.date.slice(0, 4)); if (!ys.length) return [];
      const lo = Math.min(...ys), hi = Math.max(...ys), out = [];
      for (let y = every ? lo : Math.max(lo, hi - 11); y <= hi; y++) {
        const fs = fl.filter((f) => +f.date.slice(0, 4) === y), km = fs.reduce((a, f) => a + (Flights.info(f).distance || 0), 0);
        out.push({ k: String(y), v: fs.length, tip: `${y}・${fs.length} 班・${U.fmtNum(km)} km` });
      }
      return out;
    }
    return Array.from({ length: 12 }, (_, i) => {
      const fs = fl.filter((f) => +f.date.slice(5, 7) === i + 1), km = fs.reduce((a, f) => a + (Flights.info(f).distance || 0), 0);
      return { k: String(i + 1), v: fs.length, tip: `${i + 1} 月・${fs.length} 班・${U.fmtNum(km)} km` };
    });
  }
  function statsSheet() {
    const past = S().flights.filter((f) => Flights.info(f).past);
    const inYear = (f) => ui.ppYear === 'all' || f.date.startsWith(ui.ppYear);
    const sel = past.filter(inYear);
    const st = Flights.stats(sel);
    const count = (fn) => { const o = {}; sel.forEach((f) => { const k = fn(f); if (k) o[k] = (o[k] || 0) + 1; }); return Object.entries(o).sort((a, b) => b[1] - a[1]); };
    const byYear = {}; past.forEach((f) => { const y = f.date.slice(0, 4); byYear[y] = byYear[y] || { n: 0, km: 0 }; byYear[y].n++; byYear[y].km += Flights.info(f).distance; });
    const yRows = Object.entries(byYear).sort((a, b) => (a[0] < b[0] ? 1 : -1));
    const lp = loopInfo(st.distance);
    openSheet({
      title: `${ui.ppYear === 'all' ? '全部時間' : ui.ppYear + ' 年'}飛行統計`, cls: 'sheet-lg',
      body: `<div class="dash st-dash">
          <h5 class="st-h" style="--acc:#7896B2"><span class="sh-ic">${Stamps.line('globe')}</span>總飛行距離</h5>
          <div class="dash-hero">
            ${ring(lp.frac, `<b>${lp.loops.toFixed(2)}</b><small>圈</small>`)}
            <div><small>總距離</small><b>${U.fmtNum(st.distance)}<i>km</i></b><em>繞地球 ${lp.loops.toFixed(2)} 圈・距第 ${lp.next} 圈還差 ${U.fmtNum(lp.left)} km</em></div>
          </div>
          <h5 class="st-h" style="--acc:#A2B6CE"><span class="sh-ic">${Stamps.line('grid')}</span>飛行數據</h5>
          <div class="stat-tiles">
            <div><small>航班</small><b>${st.count}</b></div><div><small>飛行時間</small><b>${fmtLong(st.minutes)}</b></div>
            <div><small>長程航班</small><b>${st.longHaul}<i>${st.count ? Math.round(st.longHaul / st.count * 100) + '%' : ''}</i></b>${meter(st.count ? st.longHaul / st.count : 0)}</div>
            <div><small>機場</small><b>${st.airports.size}</b></div><div><small>航空公司</small><b>${st.airlines.size}</b></div>
            <div><small>延誤總時數</small><b>${(st.lateMin / 60).toFixed(1)}<i>h</i></b><em>${st.lateN ? `${st.lateN} 班・平均 ${Math.round(st.lateMin / st.lateN)} 分` : '沒有延誤'}</em></div>
          </div>
        </div>
        <h5 class="st-h" style="--acc:#A2B6CE"><span class="sh-ic">${Stamps.line('bars')}</span>每年飛行<span class="sec-hint">點直條看距離</span></h5>${yRows.length ? `<div class="dash-panel yr-panel">${cols(yRows.slice().reverse().map(([y, v]) => ({ k: y, on: y === ui.ppYear, v: v.n, tip: `${y}・${v.n} 班・${U.fmtNum(v.km)} km` })))}</div>` : '<p class="muted">尚無資料</p>'}
        <div class="rank-grid">
          ${rankPanel('航空公司', count((f) => f.airline), (k) => `${k} ${esc(window.AIRLINES[k] || '')}`, '班', 'plane', '#83AEAE')}
          ${rankPanel('機場', Object.entries(st.airportCount).sort((a, b) => b[1] - a[1]), (k) => `${k} ${esc(cityOf(k))}`, '次', 'pin', '#A2B6CE')}
          ${rankPanel('機型', Object.entries(st.aircraft).sort((a, b) => b[1] - a[1]), esc, '班', 'dep', '#B2AEC9')}
          ${rankPanel('航線', Object.entries(st.routes).sort((a, b) => b[1] - a[1]), esc, '次', 'route', '#D4A9B6')}
          ${rankPanel('艙等', count((f) => f.cabin), esc, '班', 'seat', '#A5BBA8')}
        </div>`,
    });
  }

  // 錄影辨識
  // 同一班：航班編號＋日期，或同一天同航線
  function matchFlight(r) {
    const n = (r.number || '').replace(/\s/g, '');
    return S().flights.find((y) => y.date === r.date && y.number.replace(/\s/g, '') === n)
      || (r.from && r.to ? S().flights.find((y) => y.date === r.date && y.from === r.from && y.to === r.to) : null);
  }
  function scanSheet() {
    let found = [];
    openSheet({
      title: '錄影辨識・批次匯入航班', cls: 'sheet-lg',
      body: `<div class="scan-intro">${Illust.render('generic', 'scan-ill')}
          <ol><li>打開舊的航班 App、訂位紀錄信件或登機證照片</li><li>用手機「螢幕錄影」慢慢往下滑過所有航班（或直接拍攝紙本登機證）</li><li>上傳影片或截圖，會自動辨識航班編號、日期、機場、時間</li><li>航班 App 的「延誤清單」也可以錄，已在護照裡的航班會自動補上延誤時間</li></ol></div>
        <label class="drop">${icon('video', 'big')}<b>選擇影片或截圖（可多選）</b><small>手機可直接錄影；所有辨識都在你的裝置上完成，不會上傳</small>
          <input type="file" id="scan-file" accept="video/*,image/*" multiple></label>
        <div id="scan-prog"></div><div id="scan-res"></div>`,
      foot: `<label class="mini-check"><input type="checkbox" id="scan-lookup" ${S().settings.apiKey ? 'checked' : 'disabled'}> 匯入時上網補上起降時間、航廈、機型</label><button class="btn primary" data-import disabled>匯入</button>`,
      onMount: (el, close) => {
        const prog = el.querySelector('#scan-prog'), res = el.querySelector('#scan-res'), btn = el.querySelector('[data-import]');
        const city = (code, en) => { const a = Store.airport(code); return a ? a.city : en || ''; };
        const draw = () => {
          const fresh = found.filter((f) => !f.exists), noTime = fresh.filter((f) => !f.depTime).length;
          res.innerHTML = found.length ? `<p class="imp-sum"><b>找到 ${found.length} 個航班</b><small>可以直接修改，取消勾選就不會匯入</small></p>
            ${noTime ? `<p class="scan-note">${icon('ticket')}<span>${noTime === fresh.length ? '截圖裡沒有起降時間' : `有 ${noTime} 班沒有起降時間`}。${S().settings.apiKey ? '勾選下方「上網補上起降時間」，匯入時會自動查詢。' : '到「設定 → 航班資訊查詢」加入免費金鑰，匯入時就能自動補上時間、航廈和機型；也可以在下面自己填。'}</span></p>` : ''}
            <div class="scan-list">${found.map((f, i) => `<div class="scan-card ${f.skip ? 'off' : ''}" data-i="${i}">
              <label class="sc-use"><input type="checkbox" data-k="use" ${f.skip ? '' : 'checked'}></label>
              <div class="sc-logo">${alBadge((f.number || '').slice(0, 2))}</div>
              <div class="sc-main">
                <div class="sc-top"><input class="sc-num" data-k="number" value="${esc(f.number)}" placeholder="航班"><span class="sc-ports"><input data-k="from" value="${esc(f.from)}" placeholder="出發" maxlength="3">${icon('chev')}<input data-k="to" value="${esc(f.to)}" placeholder="抵達" maxlength="3"></span>${f.exists ? `<span class="sc-tag">${f.delay != null && !f.skip ? '補上延誤' : '已在護照'}</span>` : ''}</div>
                <div class="sc-city">${esc(city(f.from, f.fromCity) || '出發城市')} <span>to</span> ${esc(city(f.to, f.toCity) || '抵達城市')}</div>
                <div class="sc-bottom"><input data-k="date" type="date" value="${esc(f.date)}"><span class="sc-times" ${f.exists ? 'hidden' : ''}><input data-k="depTime" type="time" value="${esc(f.depTime)}" aria-label="起飛">${icon('plane')}<input data-k="arrTime" type="time" value="${esc(f.arrTime)}" aria-label="降落"></span>${f.delay != null ? `<label class="sc-delay">延誤<input data-k="delay" type="number" value="${esc(f.delay)}">分</label>` : ''}</div>
              </div>
            </div>`).join('')}</div>` : '';
          btn.disabled = !found.some((f) => !f.skip);
          btn.textContent = btnLabel();
        };
        const btnLabel = () => { const on = found.filter((f) => !f.skip), up = on.filter((f) => f.exists).length, add = on.length - up; return [add ? `匯入 ${add} 班` : '', up ? `補上 ${up} 班延誤` : ''].filter(Boolean).join('・') || '匯入'; };
        res.oninput = res.onchange = (e) => {
          const row = e.target.closest('[data-i]'); if (!row) return; const f = found[+row.dataset.i]; const k = e.target.dataset.k;
          if (k === 'use') { if (e.type !== 'change') return; f.skip = !e.target.checked; row.classList.toggle('off', f.skip); btn.disabled = !found.some((x) => !x.skip); btn.textContent = btnLabel(); }
          else {
            f[k] = k === 'from' || k === 'to' || k === 'number' ? e.target.value.toUpperCase() : k === 'delay' ? (e.target.value === '' ? null : +e.target.value) : e.target.value;
            if (e.type === 'change' && /^(from|to|number)$/.test(k)) draw(); // 更新城市名稱和 Logo
          }
        };
        el.querySelector('#scan-file').onchange = async (e) => {
          const files = [...e.target.files]; if (!files.length) return;
          try {
            found = await Importer.scanFlights(files, (msg, p) => { prog.innerHTML = `<div class="prog"><i style="--p:${Math.round(p * 100)}%"></i></div><small>${esc(msg)}</small>`; });
            found.forEach((f) => {
              const ex = matchFlight(f); if (!ex) return;
              f.exists = ex.id;
              // 已在護照：有讀到延誤時間就改成「補上延誤」，沒有就跳過
              if (f.delay == null || Flights.info(ex).delay === f.delay) f.skip = true;
            });
            prog.innerHTML = found.length ? '' : '<p class="warn">沒有辨識到航班編號。請讓畫面停留久一點、字體大一點再試一次。</p>';
            draw();
          } catch (err) { prog.innerHTML = `<p class="warn">辨識失敗：${esc(err.message)}</p>`; }
        };
        btn.onclick = async () => {
          let list = found.filter((f) => !f.skip && f.number);
          let upd = 0;
          list.filter((r) => r.exists).forEach((r) => { const ex = S().flights.find((y) => y.id === r.exists); if (ex && r.delay != null) { ex.delayMin = r.delay; upd++; } });
          list = list.filter((r) => !r.exists);
          const doLookup = el.querySelector('#scan-lookup').checked;
          btn.disabled = true;
          let n = 0, quota = '';
          for (const r of list) {
            const f = { id: U.uid(), number: r.number.replace(/^([A-Z0-9]{2})\s*/, '$1 '), airline: r.number.slice(0, 2), date: r.date || U.todayStr(), from: r.from, to: r.to, depTime: r.depTime, arrTime: r.arrTime, seat: '', cabin: '經濟艙', aircraft: '', tripId: null, delayMin: r.delay != null ? r.delay : '' };
            if (doLookup && r.date && !quota) {
              btn.textContent = `查詢中 ${++n}/${list.length}`;
              try { applyLookup(f, await Flights.lookup(f.number, f.date)); } catch (e) { if (e.code === 'quota' || e.code === 'nokey') quota = e.message; /* 查不到就保留辨識結果 */ }
            }
            S().flights.push(f);
          }
          Store.save(true); close(); route(); toast(`${[list.length ? `已匯入 ${list.length} 個航班` : '', upd ? `補上 ${upd} 班延誤時間` : ''].filter(Boolean).join('，')}${quota ? `（${quota}，其餘沒有補上時間）` : ''}`);
        };
      },
    });
  }

  // 延誤航班清單：晚 1 分鐘以上都算，從最久排到最短
  function delaySheet() {
    const y = ui.ppYear;
    const all = S().flights.map((f) => [f, Flights.info(f)]).filter(([f, x]) => x.past && x.delay != null && (y === 'all' || f.date.startsWith(y)));
    const late = all.filter(([, x]) => x.delay > 0).sort((a, b) => b[1].delay - a[1].delay || (a[0].date < b[0].date ? 1 : -1));
    const early = all.filter(([, x]) => x.delay < 0).sort((a, b) => a[1].delay - b[1].delay || (a[0].date < b[0].date ? 1 : -1));
    const n = all.length;
    // 一份報告：late=true 是延誤，false 是提早（分鐘一律取正值）
    const report = (rows, isLate) => {
      const mins = (x) => Math.abs(x.delay), tot = rows.reduce((a, [, x]) => a + mins(x), 0);
      const pct = n ? Math.round(rows.length / n * 100) : 0;
      const by = {}; rows.forEach(([f, x]) => { const k = f.airline || '?'; (by[k] = by[k] || { k, f, m: 0, c: 0 }); by[k].m += mins(x); by[k].c++; });
      const top = Object.values(by).sort((a, b) => b.m - a.m || b.c - a.c).slice(0, 3), max = top.length ? top[0].m : 1;
      const w = rows[0];
      const cls = isLate ? 'late' : 'early';
      const lbl = isLate ? ['DELAY REPORT', '延誤報告', '航班晚到', '晚到', '累計延誤', '平均晚', '最久延誤', '最常延誤的航空公司'] : ['EARLY REPORT', '提早報告', '航班提早抵達', '提早', '累計提早', '平均早', '最早抵達', '最常提早的航空公司'];
      if (!rows.length) return `<section class="dr-card ${cls}"><div class="dr-head"><small>${lbl[0]}</small><span>${lbl[1]}</span></div><p class="dr-empty">${isLate ? '這段時間沒有延誤的航班' : '這段時間沒有提早抵達的航班'}</p></section>`;
      return `<section class="dr-card ${cls}">
        <div class="dr-head"><small>${lbl[0]}</small><span>${lbl[1]}</span></div>
        <div class="dr-big"><b>${pct}<i>%</i></b><div><h4>${lbl[2]}</h4><p>有紀錄的 ${n} 班中，${rows.length} 班${lbl[3]}</p></div></div>
        <div class="dr-tiles"><div><small>${lbl[4]}</small><b>${fmtLong(tot)}</b></div><div><small>${lbl[5]}</small><b>${Math.round(tot / rows.length)}<i>分</i></b></div><div><small>班數</small><b>${rows.length}<i>班</i></b></div></div>
        <h5>${lbl[6]}</h5>
        <button class="dr-worst" data-id="${w[0].id}"><b>${U.fmtDuration(mins(w[1]))}</b><span>${esc(w[0].number)}</span><span>${esc(w[0].from || '—')}–${esc(w[0].to || '—')}</span><em>${U.fmtDots(w[0].date)}</em></button>
        <h5>${lbl[7]}</h5>
        <div class="dr-al">${top.map((a) => `<div>${alBadge(a.k)}<span class="dr-aln">${esc(airlineName(a.f))}<small>${a.c} 班</small></span><span class="dr-bar"><i style="width:${Math.max(6, Math.round(a.m / max * 100))}%"></i></span><b>${U.fmtDuration(a.m)}</b></div>`).join('')}</div>
      </section>`;
    };
    const tot = late.reduce((a, [, x]) => a + x.delay, 0);
    openSheet({ title: `${y === 'all' ? '全部時間' : y + ' 年'}延誤資訊`, cls: 'sheet-sm delay-sheet',
      body: `${report(late, true)}${report(early, false)}
        <div class="dl-sum"><b>${late.length}</b><span>班延誤航班</span><em>累計 ${fmtLong(tot)}・平均 ${late.length ? Math.round(tot / late.length) : 0} 分</em></div>
        <ol class="dl-list">${late.map(([f, x], i) => `<li><button data-id="${f.id}">
          <span class="dl-rank">${i + 1}</span>${alBadge(f.airline)}
          <span class="dl-main"><b>${esc(f.number)}</b><small>${esc(f.from || '—')} → ${esc(f.to || '—')}・${U.fmtDots(f.date)}</small></span>
          <span class="dl-min">${U.fmtDuration(x.delay)}</span></button></li>`).join('')}</ol>`,
      onMount: (el) => { el.querySelector('.sheet-body').addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); const f = b && S().flights.find((z) => z.id === b.dataset.id); if (f) flightDetail(f); }); },
    });
  }

  // 分享：產生 9:16 飛行護照圖檔，先預覽，再用系統分享（iPhone 可存到照片）或下載
  // 先選統計區間（起迄年份），再產生圖檔
  function shareStats() {
    const pastAll = S().flights.filter((f) => Flights.info(f).past);
    if (!pastAll.length) { toast('還沒有已飛的航班'); return; }
    const ys = [...new Set(pastAll.map((f) => f.date.slice(0, 4)))].sort(), lo = ys[0], hi = ys[ys.length - 1];
    const span = []; for (let v = +lo; v <= +hi; v++) span.push(String(v));
    const y = ui.ppYear, a0 = y === 'all' ? lo : y, b0 = y === 'all' ? hi : y;
    const opt = (v) => span.map((x) => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('');
    const now = new Date().getFullYear();
    const presets = [['全部時間', lo, hi], ['近 5 年', String(Math.max(+lo, now - 4)), hi], ['近 10 年', String(Math.max(+lo, now - 9)), hi]];
    openSheet({
      title: '匯出飛行護照', cls: 'sheet-sm range-sheet',
      body: `<p class="hint">選一段時間，把這段期間的航班統計成一張圖。</p>
        <div class="rg-chips">${presets.map(([t, a, b]) => `<button class="chip" data-a="${a}" data-b="${b}">${t}</button>`).join('')}</div>
        <div class="row2"><label class="field"><span>從</span><select name="a">${opt(a0)}</select></label><label class="field"><span>到</span><select name="b">${opt(b0)}</select></label></div>
        <p class="rg-count"></p>`,
      foot: '<button class="btn primary wide" data-go>產生圖檔</button>',
      onMount: (el, close) => {
        const A = el.querySelector('[name=a]'), B = el.querySelector('[name=b]'), cnt = el.querySelector('.rg-count'), go = el.querySelector('[data-go]');
        const upd = () => {
          if (A.value > B.value) [A.value, B.value] = [B.value, A.value];
          const n = pastAll.filter((f) => f.date.slice(0, 4) >= A.value && f.date.slice(0, 4) <= B.value).length;
          cnt.textContent = `${A.value === B.value ? A.value + ' 年' : `${A.value}–${B.value}`}・共 ${n} 班`; go.disabled = !n;
          el.querySelectorAll('.rg-chips .chip').forEach((c) => c.classList.toggle('on', c.dataset.a === A.value && c.dataset.b === B.value));
        };
        A.onchange = B.onchange = upd;
        el.querySelector('.rg-chips').onclick = (e) => { const c = e.target.closest('[data-a]'); if (c) { A.value = c.dataset.a; B.value = c.dataset.b; upd(); } };
        upd();
        go.onclick = () => { const a = A.value, b = B.value; close(); makePoster(a, b, a === lo && b === hi, pastAll); };
      },
    });
  }
  async function makePoster(a, b, isAll, pastAll) {
    const y = isAll ? 'all' : a === b ? a : `${a}-${b}`;
    const past = pastAll.filter((f) => f.date.slice(0, 4) >= a && f.date.slice(0, 4) <= b);
    if (!window.Poster) { toast('分享圖元件尚未載入'); return; }
    toast('正在產生飛行護照圖…');
    let blob;
    try {
      const cv = await Poster.render({ flights: past, year: isAll ? 'all' : a, range: isAll || a === b ? null : [a, b] });
      blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    } catch (e) { blob = null; }
    if (!blob) { toast('圖檔產生失敗，請再試一次'); return; }
    const name = `tabi-note-flight-passport-${y === 'all' ? 'all-time' : y}.png`;
    const url = URL.createObjectURL(blob);
    const file = new File([blob], name, { type: 'image/png' });
    const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
    openSheet({
      title: `${y === 'all' ? '全部時間' : a === b ? a + ' 年' : `${a}–${b} `}飛行護照`, cls: 'sheet-sm poster-sheet',
      body: `<img class="poster-preview" src="${url}" alt="飛行護照分享圖"><p class="hint">${canShare ? '按「分享」可以存到照片或傳給朋友。' : '按「下載圖檔」存成 PNG。'}手機也可以長按圖片儲存。</p>`,
      foot: `${canShare ? '<button class="btn primary" data-poster="share">分享</button>' : ''}<button class="btn ${canShare ? '' : 'primary'}" data-poster="dl">下載圖檔</button>`,
      onMount: (el) => {
        const sh = el.querySelector('[data-poster="share"]');
        if (sh) sh.onclick = () => navigator.share({ files: [file], title: '我的飛行護照' }).catch(() => {});
        el.querySelector('[data-poster="dl"]').onclick = () => { const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
      },
      onClose: () => setTimeout(() => URL.revokeObjectURL(url), 1000),
    });
  }

  // ============ 設定 ============
  function renderSettings() {
    const st = S().settings;
    $('#view').innerHTML = `
      <header class="page-head"><div><p class="eyebrow">SETTINGS</p><h1>設定</h1></div></header>
      <section class="set-card">
        <h3>外觀</h3>
        <div class="seg three">${[['light', '淺色'], ['dark', '深色'], ['auto', '跟隨系統']].map(([k, l]) => `<button class="${st.theme === k ? 'on' : ''}" data-act="set-theme" data-v="${k}">${l}</button>`).join('')}</div>
      </section>
      <section class="set-card" id="sync-card">${syncCard()}</section>
      <section class="set-card">
        <h3>航班資訊查詢</h3>
        <p class="hint">輸入航班編號就自動帶入起降時間、機場、航廈、機型與距離，資料來自 <a href="https://aerodatabox.com/" target="_blank" rel="noopener">AeroDataBox</a>。</p>
        <ol class="steps">
          <li>到 <a href="https://rapidapi.com/aedbx-aedbx/api/aerodatabox" target="_blank" rel="noopener">RapidAPI 的 AeroDataBox 頁面</a> 註冊並訂閱免費方案（Basic）</li>
          <li>複製頁面上的 <b>X-RapidAPI-Key</b> 貼到下方</li>
        </ol>
        <form class="form" data-form="api">
          <label class="field"><span>API 金鑰（只存在這台裝置）</span><input name="key" type="password" value="${esc(st.apiKey)}" placeholder="貼上金鑰" autocomplete="off"></label>
          <label class="field"><span>服務來源</span><select name="host"><option value="aerodatabox.p.rapidapi.com" ${st.apiHost.includes('rapidapi') ? 'selected' : ''}>RapidAPI</option><option value="prod.api.market/api/v1/aedbx/aerodatabox" ${st.apiHost.includes('api.market') ? 'selected' : ''}>API.market</option></select></label>
          <div class="row-btns"><button class="btn primary">儲存</button><button type="button" class="btn ghost" data-act="test-api">測試查詢</button></div>
        </form>
      </section>
      <section class="set-card">
        <h3>Google 地圖（自動算交通時間）</h3>
        <p class="hint">加入 Google 地圖金鑰後，選交通方式時會用 Google 地圖計算走路、開車的時間，中文地名也找得到。沒有金鑰時，會改用免費的 OpenStreetMap 估算。</p>
        <ol class="steps">
          <li>到 <a href="https://console.cloud.google.com/google/maps-apis/start" target="_blank" rel="noopener">Google Cloud 的 Google Maps Platform</a> 登入，建立專案並設定帳單（要綁信用卡；每月有免費額度，自己排行程用不完）</li>
          <li>在「API 和服務」啟用 <b>Routes API</b> 和 <b>Places API (New)</b>（行程地圖的搜尋和定位要用）</li>
          <li>到「憑證」建立 <b>API 金鑰</b>。建議設定限制：「網站」填 <code>patricia9819.github.io/*</code>，「API」只勾 Routes API 和 Places API (New)</li>
          <li>把金鑰貼到下方，按「測試」</li>
        </ol>
        <p class="hint">註：Google 沒有開放日本的電車、巴士班次給 API，所以日本的列車和巴士會依路程估算；要看實際班次，在交通方式視窗按「在 Google 地圖看路線和時間」。</p>
        <form class="form" data-form="gmap">
          <label class="field"><span>Google 地圖金鑰（只存在這台裝置）</span><input name="key" type="password" value="${esc(st.gmapKey || '')}" placeholder="AIza…" autocomplete="off"></label>
          <div class="row-btns"><button class="btn primary">儲存</button><button type="button" class="btn ghost" data-act="test-gmap">測試</button></div>
        </form>
        ${window.GUsage ? `<form class="form gusage" data-form="glimit">
          <h4>本月用量（${GUsage.month()}，只算這台裝置）</h4>
          <table class="gu-table"><thead><tr><th>項目</th><th>已用</th><th>每月上限</th></tr></thead><tbody>
          ${GUsage.stats().map((x) => `<tr class="${x.count >= x.limit ? 'over' : x.count >= x.limit * 0.9 ? 'near' : ''}"><td>${esc(x.name)}<i class="gu-bar"><b style="width:${Math.min(100, x.limit ? (x.count / x.limit) * 100 : 100).toFixed(1)}%"></b></i></td><td>${x.count}</td><td><input name="${x.sku}" type="number" min="0" inputmode="numeric" value="${x.limit}"></td></tr>`).join('')}
          </tbody></table>
          <p class="hint">達到上限後會自動停止呼叫 Google，改用免費的 OpenStreetMap 或畫直線；背景自動定位在 90% 時就先停，留額度給你自己按的搜尋。預設上限都遠低於 Google 每月的免費額度。</p>
          <div class="row-btns"><button class="btn ghost">儲存上限</button></div>
        </form>` : ''}
      </section>
      <section class="set-card">
        <h3>資料備份</h3>
        <p class="hint">${Sync.enabled ? '雲端同步已開啟。備份檔可以留一份在自己的電腦。' : '沒有開啟雲端同步時，資料只存在這個瀏覽器裡。要搬到另一台裝置，先匯出備份檔，再到另一台匯入。'}</p>
        <div class="row-btns"><button class="btn ghost" data-act="backup">${icon('download')}匯出備份</button><label class="btn ghost">${icon('upload')}匯入備份<input type="file" accept=".json,application/json" data-act-change="restore" hidden></label></div>
        <button class="link-btn danger-text" data-act="reset">清除所有資料</button>
      </section>
      <section class="set-card about">
        ${Illust.render('worldimg', 'mini-wide')}
        <p>旅帖 TABI NOTE・天氣來自 Open-Meteo，航線地圖 © Natural Earth，路線使用 Google 地圖。</p>
        <p class="hint">在 iPhone Safari 按「分享 → 加入主畫面」，就能像 App 一樣全螢幕使用。</p>
        <p class="hint ver-line">版本 ${esc(window.APP_VERSION || '')}　<button class="link-btn" data-act="check-update">檢查更新</button></p>
      </section>`;
  }

  // ---------- 雲端同步 ----------
  const SYNC_LABEL = { off: '未開啟', idle: '已開啟', busy: '同步中…', ok: '已同步', err: '同步失敗' };
  function syncLine() {
    if (Sync.status === 'err') return `⚠️ ${esc(Sync.message)}`;
    if (Sync.status === 'busy') return '正在同步…';
    const l = Sync.last; if (!l) return '還沒同步過';
    const d = new Date(l); return `最後同步：${d.getMonth() + 1}/${d.getDate()} ${U.pad(d.getHours())}:${U.pad(d.getMinutes())}`;
  }
  function syncCard() {
    if (Sync.enabled) return `
      <h3>雲端同步 <span class="sync-pill s-${Sync.status}" id="sync-pill">${SYNC_LABEL[Sync.status]}</span></h3>
      <p class="hint">已連線到你的私人專案 <b>${esc(Sync.repo)}</b>。在這台裝置新增、修改的內容會自動上傳；打開 App 或切回來時，會下載其他裝置的更新。</p>
      <p class="sync-line" id="sync-line">${syncLine()}</p>
      <div class="row-btns"><button class="btn primary" data-act="sync-now">${icon('upload')}立即同步</button></div>
      <button class="link-btn" data-act="sync-off">停止這台裝置的同步</button>`;
    const other = Sync.otherToken();
    return `
      <h3>雲端同步 <span class="sync-pill s-off">未開啟</span></h3>
      <p class="hint">讓手機主畫面的書籤、Safari、電腦看到同一份行程。資料存在你的私人 GitHub 專案 <b>travel-data</b>，只有你看得到。每台裝置都要貼一次同步密碼（主畫面的書籤也要）。</p>
      <details class="tip"><summary>怎麼拿到同步密碼？</summary>
      <ol class="steps">
        <li>打開 GitHub：<a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">建立同步密碼 ↗</a>（要先登入 GitHub）</li>
        <li><b>Token name</b> 隨意填，例如「旅帖同步」；<b>Expiration</b> 選最長的期限</li>
        <li><b>Repository access</b> 選「Only select repositories」，選 <b>travel-data</b></li>
        <li><b>Permissions</b> → <b>Contents</b> 改成「Read and write」</li>
        <li>（要分享行程給旅伴的話）<b>User permissions</b>（或 Account）→ <b>Gists</b> 也改成「Read and write」</li>
        <li>拉到最下面按 <b>Generate token</b>，複製 <code>github_pat_</code> 開頭的那串文字貼到下面</li>
      </ol>
      <p class="hint">建議把這串密碼存在備忘錄或密碼管理 App，之後其他裝置要用。素食地圖的同步密碼也可以用：到 <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noopener">GitHub 密碼列表</a> 編輯它，在 Repository access 加入 travel-data。</p></details>
      <form class="form" data-form="sync">
        <label class="field"><span>同步密碼（只存在這台裝置）</span><input name="token" type="password" placeholder="github_pat_…" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
        <div class="row-btns"><button class="btn primary">連線並同步</button>${other ? '<button type="button" class="btn ghost" data-act="sync-veggie">使用素食地圖的同步密碼</button>' : ''}</div>
        <p class="sync-msg" id="sync-msg"></p>
      </form>`;
  }
  function chooseSyncMode(r) {
    return new Promise((res) => {
      let done = false;
      openSheet({
        title: '雲端已經有行程', cls: 'sheet-sm',
        body: `<p class="confirm-msg">雲端有 ${r.trips} 趟旅程、${r.flights} 個航班；這台裝置目前有 ${S().trips.length} 趟旅程。</p>
          <div class="choice-list">
            <button class="choice" data-m="replace"><b>使用雲端的資料</b><small>建議。這台裝置目前的內容會換成雲端的</small></button>
            <button class="choice" data-m="merge"><b>合併兩邊</b><small>兩邊都保留，可能會出現兩趟一樣的旅程</small></button>
          </div>`,
        onMount: (el, c) => { el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { done = true; c(); setTimeout(() => res(b.dataset.m), 320); })); },
        onClose: () => { if (!done) res(null); },
      });
    });
  }
  async function connectSync(tok) {
    const msg = $('#sync-msg'); const say = (t, warn) => { if (msg) { msg.textContent = t; msg.className = 'sync-msg' + (warn ? ' warn' : ''); } };
    tok = (tok || '').trim();
    if (!tok) { say('請先貼上同步密碼', true); return; }
    say('確認密碼中…');
    let r;
    try { r = await Sync.check(tok); } catch (e) { say(e.message, true); return; }
    let mode;
    if (r.remote && r.trips + r.flights > 0) {
      mode = S().trips.length ? await chooseSyncMode(r) : 'replace';
      if (!mode) { say(''); return; }
    }
    say('同步中…');
    const ok = await Sync.connect(tok, mode === 'merge' ? undefined : mode);
    if (location.hash.startsWith('#/settings')) renderSettings();
    toast(ok ? (r.remote ? '已連線，下載了雲端的行程' : '已連線，這台裝置的行程已上傳') : `同步失敗：${Sync.message}`);
  }

  // ---------- 主題 ----------
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  function applyTheme() {
    const pref = S().settings.theme; const dark = pref === 'dark' || (pref === 'auto' && mq.matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const m = $('meta[name=theme-color]'); if (m) m.content = dark ? '#1d1c1f' : '#ffffff';
  }
  mq.addEventListener && mq.addEventListener('change', applyTheme);
  const themeBtn = () => `<button class="icon-btn" data-act="toggle-theme" aria-label="切換深淺色">${icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon')}</button>`;

  // ---------- 路由 ----------
  function route() {
    const h = location.hash || '#/';
    const parts = h.slice(2).split('/');
    const page = parts[0] || 'home';
    // 旅伴打開分享連結：只看得到這趟行程，沒有旅程首頁、旅行護照、設定
    if (window.TABI_VIEW && page !== 'trip' && S().trips[0]) { location.replace(`#/trip/${S().trips[0].id}`); return; }
    const changed = ui.lastRoute !== h; ui.lastRoute = h;
    $$('.tabbar a').forEach((a) => a.classList.toggle('on', a.dataset.page === (page === 'trip' ? 'home' : page)));
    document.body.dataset.page = page;
    const y = window.scrollY;
    if (page === 'trip') renderTrip(parts[1]);
    else if (page === 'passport') renderPassport();
    else if (page === 'settings') renderSettings();
    else renderHome();
    if (changed) { window.scrollTo(0, 0); const v = $('#view'); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); } else window.scrollTo(0, y);
  }
  const curTrip = () => { const m = location.hash.match(/^#\/trip\/([^/]+)/); return m && Store.trip(m[1]); };

  // ---------- 事件 ----------
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const act = el.dataset.act; const t = curTrip();
    switch (act) {
      case 'home-tab': ui.homeTab = el.dataset.v; renderHome(); break;
      case 'diet-card': showDietCard(); break;
      case 'new-trip': tripEditor(); break;
      case 'trip-tab': ui.tripTab = el.dataset.v; $$('.tabs button').forEach((b) => b.classList.toggle('on', b === el)); renderTripTab(t); break;
      case 'trip-menu': tripMenu(t); break;
      case 'import': importSheet(t); break;
      case 'day': goDay(t, +el.dataset.i); break;
      case 'day-map': if (window.TripMap) mapSheet(t, ui.dayIdx[t.id]); break;
      case 'day-loc': locPicker(t, t.days[ui.dayIdx[t.id]]); break;
      case 'add-item': itemEditor(t, t.days[ui.dayIdx[t.id]]); break;
      case 'pick-leg': {
        if (dragging || e.target.closest('a')) return;
        const r = findItem(t, el.dataset.id); if (r) legPicker(t, r.day, r.item); break;
      }
      case 'check-update': checkUpdate(true); break;
      case 'toggle-note': {
        const box = el.closest('.tl-note'); const open = box.classList.toggle('open');
        el.textContent = open ? '收合' : '展開全文'; break;
      }
      case 'edit-item': {
        if (dragging || e.target.closest('a, summary, details div')) return;
        const r = findItem(t, el.dataset.id); if (r) itemViewer(t, r.day, r.item); break;
      }
      case 'sort-time': { const d = t.days[ui.dayIdx[t.id]]; d.items.sort((a, b) => (a.time || '99') < (b.time || '99') ? -1 : 1); Store.save(true); fillDay(t, ui.dayIdx[t.id]); toast('已依時間排序'); break; }
      case 'shop-city': goCity(el.dataset.v); break;
      case 'shop-tab': cityLock = null; ui.shopTab = el.dataset.v; renderShop(t, $('#tab-body')); break;
      case 'shop-toggle': { const s = t.shopping.find((x) => x.id === el.dataset.id); s.done = !s.done; Store.save(true); el.classList.add('bounce'); setTimeout(() => refreshTrip(t), 220); break; }
      case 'shop-view': if (e.target.closest('.link-chip')) return; shopViewer(t, t.shopping.find((x) => x.id === el.dataset.id)); break;
      case 'shop-del': t.shopping = t.shopping.filter((x) => x.id !== el.dataset.id); Store.save(true); refreshTrip(t); break;
      case 'book-edit': {
        const r = findItem(t, el.dataset.id); if (r) itemViewer(t, r.day, r.item); break;
      }
      case 'goto-item': {
        e.stopPropagation();
        const di = t.days.findIndex((d) => d.date === el.dataset.date); if (di < 0) return;
        ui.tripTab = 'plan'; ui.dayIdx[t.id] = di; refreshTrip(t);
        setTimeout(() => { $('#date-strip') && $('#date-strip').scrollIntoView({ behavior: 'smooth' }); if (el.dataset.id) flashItem(el.dataset.id); }, 50);
        break;
      }
      case 'book-toggle': { const r = findItem(t, el.dataset.id); r.item.booking.done = !r.item.booking.done; Store.save(true); el.classList.add('bounce'); setTimeout(() => refreshTrip(t), 220); break; }
      case 'todo-toggle': { const x = t.todos.find((y) => y.id === el.dataset.id); x.done = !x.done; Store.save(true); el.classList.add('bounce'); setTimeout(() => refreshTrip(t), 220); break; }
      case 'todo-edit': { const x = t.todos.find((y) => y.id === el.dataset.id); if (x) todoViewer(t, x); break; }
      case 'todo-del': t.todos = t.todos.filter((y) => y.id !== el.dataset.id); Store.save(true); refreshTrip(t); break;
      case 'add-flight-trip': flightEditor(null, { tripId: t.id, date: tripFlights(t).length ? t.end : t.start }); break;
      case 'add-flight': flightEditor(); break;
      case 'flight-detail': { const f = S().flights.find((x) => x.id === el.dataset.id); if (f) flightDetail(f); break; }
      case 'pp-year': ui.ppYear = el.dataset.v; renderPassport(); break;
      case 'stats': statsSheet(); break;
      case 'delay-list': delaySheet(); break;
      case 'scan': scanSheet(); break;
      case 'share-stats': shareStats(); break;
      case 'toggle-theme': S().settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; Store.save(true); applyTheme(); el.innerHTML = icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon'); if (document.body.dataset.page === 'passport') renderPassport(); break;
      case 'set-theme': S().settings.theme = el.dataset.v; Store.save(true); applyTheme(); renderSettings(); break;
      case 'test-gmap': {
        const f = $('[data-form=gmap]'); S().settings.gmapKey = f.key.value.trim(); Store.save(true);
        if (!S().settings.gmapKey) { toast('請先貼上金鑰'); break; }
        el.disabled = true; el.textContent = '測試中…';
        try {
          const r = await RouteEst.estimate({ title: '台北車站' }, { title: '台北101' }, 'taxi', { city: '台北' });
          toast(r.how === 'google' ? `成功！台北車站 → 台北101 開車約 ${r.min} 分鐘` : '金鑰沒有回應，請確認已啟用 Routes API');
        } catch (err) { toast(err.message || '測試失敗'); }
        el.disabled = false; el.textContent = '測試'; break;
      }
      case 'test-api': {
        const f = $('[data-form=api]'); S().settings.apiKey = f.key.value.trim(); S().settings.apiHost = f.host.value; Store.save(true);
        el.disabled = true; el.textContent = '查詢中…';
        try { const r = await Flights.lookup('CI104', U.addDays(U.todayStr(), 1)); toast(`成功！CI 104：${r.from} ${r.depTime} → ${r.to} ${r.arrTime}`); } catch (err) { lookupError(err); }
        el.disabled = false; el.textContent = '測試查詢'; break;
      }
      case 'sync-now': Sync.syncNow(); break;
      case 'sync-veggie': connectSync(Sync.otherToken()); break;
      case 'sync-off': if (await confirmBox('停止這台裝置的同步？行程會留在這台裝置，雲端的資料不會被刪除。', '停止同步')) { Sync.disconnect(); renderSettings(); toast('已停止同步'); } break;
      case 'backup': download(`tabi-note-backup-${U.todayStr()}.json`, JSON.stringify(S(), null, 2), 'application/json'); break;
      case 'reset': if (await confirmBox('清除所有旅程與航班？', '清除')) { Store.reset(); applyTheme(); route(); toast('已還原'); } break;
      default:
    }
  });
  document.addEventListener('change', async (e) => {
    if (e.target.dataset.actChange === 'restore' && e.target.files[0]) {
      try {
        const data = JSON.parse(await e.target.files[0].text());
        if (!data.trips || !data.flights) throw new Error('格式不符');
        if (!data.settings) data.settings = S().settings; // 雲端版本的檔案沒有設定：保留這台的金鑰
        if (await confirmBox('用備份檔取代目前所有資料？', '取代')) { Store.replaceAll(data); applyTheme(); route(); toast('已匯入備份'); }
      } catch (err) { toast('備份檔讀取失敗：' + err.message); }
      e.target.value = '';
    }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form]'); if (!f) return;
    e.preventDefault(); const t = curTrip();
    if (f.dataset.form === 'shop-add') {
      const v = f.name.value.trim(); if (!v) return;
      t.shopping.push({ id: U.uid(), name: v, qty: '', price: '', note: '', done: false, link: null });
      Store.save(true); refreshTrip(t); setTimeout(() => { const i = $('[data-form=shop-add] input'); i && i.focus(); }, 30);
    } else if (f.dataset.form === 'todo-add') {
      const v = f.text.value.trim(); if (!v) return;
      t.todos.push({ id: U.uid(), text: v, done: false });
      Store.save(true); refreshTrip(t); setTimeout(() => { const i = $('[data-form=todo-add] input'); i && i.focus(); }, 30);
    } else if (f.dataset.form === 'sync') {
      connectSync(f.token.value);
    } else if (f.dataset.form === 'glimit') {
      GUsage.stats().forEach((x) => GUsage.setLimit(x.sku, f[x.sku].value)); toast('已儲存用量上限'); renderSettings();
    } else if (f.dataset.form === 'gmap') {
      S().settings.gmapKey = f.key.value.trim(); Store.save(true); toast(S().settings.gmapKey ? '已儲存 Google 地圖金鑰' : '已移除 Google 地圖金鑰');
    } else if (f.dataset.form === 'api') {
      S().settings.apiKey = f.key.value.trim(); S().settings.apiHost = f.host.value; Store.save(true); toast('已儲存金鑰');
    }
  });
  document.addEventListener('keydown', (e) => {
    const t = curTrip();
    if (!t || ui.tripTab !== 'plan' || $('#sheets').children.length || /input|textarea|select/i.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') goDay(t, ui.dayIdx[t.id] + 1, 1);
    if (e.key === 'ArrowLeft') goDay(t, ui.dayIdx[t.id] - 1, -1);
  });

  // ---------- 自動更新：主畫面 App 常常留著舊版，打開或切回來時檢查有沒有新版本 ----------
  let updating = false;
  async function checkUpdate(manual) {
    if (updating || !window.APP_VERSION || (window.TABI_READONLY && !window.TABI_VIEW)) return;
    try {
      const r = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (!r.ok) throw new Error();
      const v = (await r.json()).version;
      if (!v || v === window.APP_VERSION) { if (manual) toast(`已經是最新版本（${window.APP_VERSION}）`); return; }
      // 同一個新版本只自動重新載入一次，避免一直重整
      const key = 'tabi-update-' + v;
      if (!manual && sessionStorage.getItem(key)) return;
      if (!manual && ($('#sheets').children.length || dragging || /input|textarea|select/i.test(document.activeElement.tagName))) return; // 正在編輯，下次再更新
      sessionStorage.setItem(key, '1');
      updating = true;
      toast('有新版本，正在更新…');
      if (window.Sync) Sync.flush();
      // 換一個網址重新載入，主畫面 App 才不會拿到快取裡的舊網頁
      const keep = window.TABI_VIEW ? `view=${window.TABI_VIEW}${window.TABI_VIEW_USER ? '&u=' + window.TABI_VIEW_USER : ''}&` : '';
      setTimeout(() => location.replace(`${location.pathname}?${keep}v=${encodeURIComponent(v)}${location.hash}`), 600);
    } catch (e) { if (manual) toast('現在無法檢查更新，請確認網路'); }
  }

  // ---------- 固定頁面大小：擋掉 iPhone 的兩指縮放和點兩下放大（地圖本身還是可以縮放） ----------
  const inMap = (e) => e.target && e.target.closest && e.target.closest('.leaflet-container');
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((n) => document.addEventListener(n, (e) => { if (!inMap(e)) e.preventDefault(); }, { passive: false }));
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && !inMap(e)) e.preventDefault(); }, { passive: false });
  // 點兩下放大由 CSS 的 touch-action 擋掉，不攔 touchend，才不會吃掉連續快速點擊

  // ---------- 一次性修正：匯入時地名是中文譯名，Google 地圖找不到 → 換成日文正式名稱和地址 ----------
  const PLACE_FIX = {
    from: '2027-01-17', to: '2027-01-23',
    rules: [
      [/桃園.*(觀景台|瞭望)/, '台灣桃園市大園區 桃園國際機場 第二航廈 觀景台'],
      [/桃園/, '台灣桃園市大園區 桃園國際機場 第二航廈'],
      [/T'?s\s*Tan/i, 'T\'s たんたん 成田空港第2ターミナル 千葉県成田市'],
      [/成田/, '成田空港 第2ターミナル 千葉県成田市'],
      [/FRESA|フレッサ|相[鐵鉄]/i, '相鉄フレッサイン 横浜駅東口 神奈川県横浜市'],
      [/ART.*(伍德|郎)|ラングウッド|LANDWOOD/i, 'アートホテル日暮里 ラングウッド 東京都荒川区東日暮里5-50-5'],
      // 1/18 鎌倉、江之島
      [/八幡宮/, '鶴岡八幡宮 神奈川県鎌倉市雪ノ下2-1-31'],
      [/小町通/, '小町通り 神奈川県鎌倉市小町'],
      [/Monyeo/i, 'Monyeo 韓国料理 神奈川県鎌倉市'],
      [/高校前/, '鎌倉高校前駅 神奈川県鎌倉市腰越1丁目'],
      [/江島神社/, '江島神社 神奈川県藤沢市江の島2-3-8'],
      [/稚兒|稚児/, '稚児ヶ淵 神奈川県藤沢市江の島2丁目'],
      [/科金|コッキング/, '江の島サムエル・コッキング苑 神奈川県藤沢市江の島2-3-28'],
      [/蠟燭|蝋燭|燈塔|シーキャンドル/, '江の島シーキャンドル 神奈川県藤沢市江の島2-3-28'],
      // 1/19 橫濱
      [/外交官/, '外交官の家 神奈川県横浜市中区山手町16'],
      [/元町/, '横浜元町ショッピングストリート 神奈川県横浜市中区元町'],
      [/M'?s\s*Table/i, 'M\'s Table 神奈川県横浜市中区'],
      [/海洋塔|マリンタワー/, '横浜マリンタワー 神奈川県横浜市中区山下町14-1'],
      [/郵船|氷川丸|冰川(?!神社)/, '氷川丸 神奈川県横浜市中区山下町山下公園地先'],
      [/紅磚|赤レンガ/, '横浜赤レンガ倉庫2号館 神奈川県横浜市中区新港1-1-2'],
      [/萬國橋|万国橋/, '万国橋 神奈川県横浜市中区'],
      [/日本丸/, '帆船日本丸 神奈川県横浜市西区みなとみらい2-1-1'],
      [/RUCY/i, 'RUCY+R 相鉄ジョイナス B1F 神奈川県横浜市西区南幸1-5-1'],
      [/AFURI/i, 'AFURI 横浜ランドマークプラザ 神奈川県横浜市西区みなとみらい2-2-1'],
      // 1/20 東京、澀谷
      [/小網神社/, '小網神社 東京都中央区日本橋小網町16-23'],
      [/真武/, '真武咲弥 渋谷店 東京都渋谷区'],
      [/PARCO/i, '渋谷PARCO 東京都渋谷区宇田川町15-1'],
      [/SHIBUYA\s*SKY|澀谷\s*SKY/i, 'SHIBUYA SKY 渋谷スクランブルスクエア 東京都渋谷区渋谷2-24-12'],
      [/娜塔拉吉|ナタラジ|Nataraj/i, 'ミラン・ナタラジ 渋谷店 東京都渋谷区'],
      [/C-?Pla/i, '#C-pla 渋谷センター街店 東京都渋谷区宇田川町'],
      [/LOFT/i, '渋谷ロフト 東京都渋谷区宇田川町21-1'],
      // 1/21 川越、晴空塔
      [/NANAKO|七々子/i, '着物レンタル 七々子 川越 埼玉県川越市'],
      [/熊野神社/, '川越熊野神社 埼玉県川越市連雀町17-1'],
      [/大正浪漫/, '大正浪漫夢通り 埼玉県川越市連雀町'],
      [/星巴克|スターバックス/, 'スターバックス 川越鐘つき通り店 埼玉県川越市幸町15-18'],
      [/時之鐘|時の鐘/, '時の鐘 埼玉県川越市幸町15-7'],
      [/幸壽司|幸寿司/, '幸寿司 埼玉県川越市'],
      [/藏造|蔵造|一番街|一香街/, '川越一番街 蔵造りの町並み 埼玉県川越市幸町'],
      [/冰川神社|氷川神社/, '川越氷川神社 埼玉県川越市宮下町2-11-3'],
      [/HEE|宙寅屋/, '宙寅屋 東京ソラマチ 東京都墨田区押上1-1-2 1F'],
      [/晴空塔|スカイツリー/, '東京スカイツリー 東京都墨田区押上1-1-2'],
      // 1/22 淺草、台場
      [/濱松町|浜松町/, '浜松町駅 東京都港区浜松町2丁目'],
      [/雷門|淺草寺|浅草寺/, '浅草寺 雷門 東京都台東区浅草2-3-1'],
      [/Injoy|悅納/i, 'Injoy 悅納 東京都台東区浅草'],
      [/CRUISE|水上バス/i, '水上バス 浅草乗船場 東京都台東区花川戸1-1-1'],
      [/DECKS|デックス/i, 'デックス東京ビーチ 東京都港区台場1-6-1'],
      [/台場神社/, 'アクアシティお台場 お台場神社 東京都港区台場1-7-1'],
      [/自由女神/, '自由の女神像 お台場 東京都港区台場1丁目'],
      [/Green\s*Asia/i, 'Green Asia アクアシティお台場 東京都港区台場1-7-1'],
      [/AQUA\s*CiTY/i, 'アクアシティお台場 東京都港区台場1-7-1'],
    ],
  };
  // 營業時間（2027/1 東京・橫濱行程；機場、飯店不加）
  const HOURS_FIX = [
    [/八幡宮/, '6:00–20:30（10～3 月）\n境內自由參觀，御守授與所約 8:30–16:30'],
    [/小町通/, '商店街全天可逛，店家多為 10:00–18:00（各店不同）'],
    [/Monyeo/i, '查不到確切營業時間，建議出發前到 Google 地圖確認'],
    [/鎌倉高校前|鐮倉高校前/, '平交道拍照點，全天'],
    [/江島神社/, '鳥居、境內全天；奉安殿等 8:30–17:00'],
    [/稚兒|稚児/, '全天（天黑後岩場較危險，退潮時較好走）'],
    [/科金|コッキング/, '9:00–20:00（最後入園 19:30）'],
    [/海蠟燭|シーキャンドル/, '10:00–20:00（最後入場 19:30）'],
    [/RUCY/i, '店家時間查不到；JOINUS 商場 10:00–21:00，餐廳 11:00–23:00'],
    [/外交官/, '9:30–17:00\n每月第 4 個週三休（1/19 為週二，正常開）'],
    [/元町/, '商店街全天，店家多為 10:30–19:00；不少店週一休'],
    [/M.?s\s*Table/i, '11:00–20:00（部分資料寫到 22:00，L.O. 21:15）\n週一休'],
    [/海洋塔|マリンタワー/, '10:00–22:00（最後入場 21:30）'],
    [/冰川(?!神社)|氷川丸/, '10:00–17:00（最後入館 16:30）\n週一休（遇假日改隔天）'],
    [/紅磚|赤レンガ/, '2 號館 11:00–20:00（部分餐廳較晚）'],
    [/萬國橋|万国橋/, '全天'],
    [/日本丸/, '帆船日本丸 10:00–17:00（最後入館 16:30），週一休\n碼頭、夜景全天'],
    [/AFURI/i, '11:00–23:00（L.O. 22:30），無休'],
    [/小網神社/, '境內全天；授與所約 9:00–17:00'],
    [/真武/, '週一 11:00–翌 2:30\n週二～四、日 11:00–翌 4:30\n週五、六 11:00–翌 6:30\n無休'],
    [/PARCO/i, '購物 11:00–21:00\n餐廳 11:30–23:00'],
    [/SHIBUYA\s*SKY/i, '10:00–22:30（最後入場 21:20）\n天候不佳時頂樓露天區會關閉'],
    [/LOFT/i, '11:00–21:00'],
    [/米蘭|ナタラジ/, '午餐 11:30–17:00\n晚餐 17:00–23:00（L.O. 22:30），無休'],
    [/C-?Pla/i, '10:00–23:00'],
    [/NANAKO|七々子/i, '查不到確切營業時間；川越和服店多為 10:00–17:00，還衣時間請先跟店家確認'],
    [/熊野神社/, '境內全天；社務所 9:00–17:00'],
    [/大正浪漫/, '街道全天，店家多為 10:00–17:00'],
    [/星巴克|スターバックス/, '8:00–20:00（開幕時資料，可能已調整）'],
    [/時之鐘|時の鐘/, '全天（每天 6:00、12:00、15:00、18:00 敲鐘）'],
    [/幸壽司|幸寿司|幸すし/, '週二～五 11:30–15:00、17:00–22:00\n週六日 11:00–15:30、17:00–21:00\n週一休'],
    [/一番街|一香街|藏造|蔵造/, '街道全天，店家多為 10:00–17:00'],
    [/冰川神社|氷川神社/, '境內全天；社務所 8:00–18:00'],
    [/宙寅屋/, '每天 10:00–22:00'],
    [/晴空塔(?!城)|スカイツリー/, '10:00–22:00（最後入場 21:00）'],
    [/濱松町|浜松町/, '車站拍照點，全天'],
    [/淺草寺|浅草寺|雷門/, '雷門全天\n本堂 6:30–17:00（10～3 月）'],
    [/悅納|Injoy/i, '11:00–14:00、17:00–19:00\n週三休'],
    [/CRUISE|水上巴士|水上バス/i, '依當日航班時刻，直通船約 55 分鐘\n冬季班次較少，請先上官網查時刻表'],
    [/DECKS|デックス/i, '商店 11:00–20:00（假日至 21:00）\n餐廳 11:00–23:00'],
    [/台場神社/, '依 AQUA CiTY 營業時間（約 11:00–21:00）'],
    [/自由女神/, '全天'],
    [/Green\s*Asia/i, '查不到店家時間；AQUA CiTY 餐廳 11:00–23:00'],
    [/AQUA\s*CiTY/i, '商店 11:00–21:00\n餐廳 11:00–23:00'],
    [/T.?s\s*Tan|たんたん/i, '每天 07:30–21:00（Google 地圖）'],
  ];
  // 素食地圖（同網站 /veggie/）的餐廳營業時間：每週各天、來自 Google 地圖
  const Veggie = (() => {
    const KEY = 'tabi-veggie-hours';
    let list = null;
    try { list = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    const ALIAS = [
      [/Monyeo|モニョ/i, 'モニョ'], [/RUCY/i, 'RUCY+R'], [/M.?s\s*Table/i, "M's Table"], [/AFURI/i, 'AFURI 橫濱'],
      [/真武|Shinbu/i, 'Shinbu Sakiya'], [/米蘭|Milan|ナタラジ/i, 'Milan Nataraj'], [/幸壽司|幸寿司|幸すし/, '幸壽司'],
      [/Injoy|悅納|悦納/i, 'Injoy'], [/宙寅屋/, '宙寅屋'], [/Green\s*Asia/i, 'Green Asia'],
    ];
    const norm = (x) => String(x || '').normalize('NFKC').toLowerCase().replace(/[\s'’・.,，、()（）\-–+]/g, '');
    function load() {
      return fetch('../veggie/places.json?t=' + Date.now(), { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => {
        if (!d || !Array.isArray(d.places)) return;
        list = d.places.filter((x) => Array.isArray(x.hours) && x.hours.length).map((x) => ({ name: x.name, hours: x.hours.map((h) => [h.day, h.text]), phone: x.phone || '' }));
        try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
      }).catch(() => {});
    }
    function find(it) {
      if (!list || !it) return null;
      const ti = (it.title || '') + ' ' + (it.place || '');
      const a = ALIAS.find(([re]) => re.test(ti));
      if (a) return list.find((x) => x.name.includes(a[1])) || null;
      // 其他行程：名稱完全一樣才算（避免連鎖店對到別家分店）
      const n = norm(it.title);
      return n.length >= 4 ? list.find((x) => norm(x.name) === n) || null : null;
    }
    return { load, find };
  })();
  const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
  function veggieHoursHtml(v, date, extra) {
    const dow = date ? new Date(date + 'T00:00:00').getDay() : -1; // 0=日
    const byDay = (d) => (v.hours.find((h) => h[0] % 7 === d) || [])[1] || '';
    const today = dow >= 0 ? byDay(dow) : '';
    const closed = /休/.test(today);
    const order = [1, 2, 3, 4, 5, 6, 0];
    return `${extra ? `<p class="iv-text">${esc(extra).replace(/\n/g, '<br>')}</p>` : ''}${today ? `<p class="vh-today${closed ? ' closed' : ''}"><span>${+date.slice(5, 7)}/${+date.slice(8)}（${WEEK[dow]}）</span><b>${closed ? '公休' : esc(today)}</b></p>` : ''}
      <details class="vh-week"><summary>一週營業時間</summary><ul>${order.map((d) => `<li class="${d === dow ? 'on' : ''}"><span>週${WEEK[d]}</span><b>${esc(byDay(d) || '—')}</b></li>`).join('')}</ul></details>
      <p class="iv-sub">資料來自素食地圖（Google 地圖），實際以店家公告為準</p>`;
  }
  const HOURS_V = 3;
  const NO_HOURS = /機場|空港|航廈|飯店|酒店|ホテル|旅館|HOTEL|INN/i;
  function fixHours() {
    let n = 0;
    // 1/21 晚餐 HEE → 宙寅屋（素食地圖上的晴空塔城店）
    S().trips.forEach((t) => (t.days || []).forEach((d) => {
      if (!(d.date >= PLACE_FIX.from && d.date <= PLACE_FIX.to)) return;
      (d.items || []).forEach((it) => {
        if (!/^\s*HEE/i.test(it.title || '')) return;
        it.title = '宙寅屋晴空塔城店'; it.place = '宙寅屋 東京ソラマチ 東京都墨田区押上1-1-2 1F'; delete it.geo;
        if (it.hoursAuto || !it.hours) { it.hours = ''; delete it.hoursV; }
        n++;
      });
    }));
    S().trips.forEach((t) => (t.days || []).forEach((d) => {
      if (!(d.date >= PLACE_FIX.from && d.date <= PLACE_FIX.to)) return;
      (d.items || []).forEach((it) => {
        // 自動填的會跟著版本更新；自己改過的（沒有 hoursAuto）不動
        if (it.hours ? !(it.hoursAuto && (it.hoursV || 0) < HOURS_V) : it.hoursV) return;
        const ti = it.title || '';
        if (NO_HOURS.test(ti) && !/Tan|たんたん/i.test(ti)) return;
        const r = HOURS_FIX.find(([re]) => re.test(ti)); if (!r) return;
        if (it.hours === r[1]) { it.hoursV = HOURS_V; return; }
        it.hours = r[1]; it.hoursAuto = 1; it.hoursV = HOURS_V; n++;
      });
    }));
    return n;
  }
  function fixPlaces() {
    let n = 0;
    S().trips.forEach((t) => (t.days || []).forEach((d) => {
      if (!(d.date >= PLACE_FIX.from && d.date <= PLACE_FIX.to)) return;
      (d.items || []).forEach((it) => {
        if (hasAddr(it.place || '')) return; // 已經有地址的不動
        const r = PLACE_FIX.rules.find(([re]) => re.test(it.title)); if (!r) return;
        it.place = r[1]; delete it.geo; n++;
      });
    }));
    // 東京・橫濱這趟換上新的紙雕全景主圖（只換一次，之後自己改插圖不會被蓋掉）
    // 已經移除的舊插圖主題：改回「依目的地」
    S().trips.forEach((t) => { if (t.theme && !Illust.THEMES.some(([k]) => k === t.theme)) { t.theme = ''; n++; } });
    S().trips.forEach((t) => { if (t.start === PLACE_FIX.from && !t.illV) { if (!t.theme || t.theme === 'tokyo') t.theme = 'tokyoyoko'; t.illV = 1; n++; } });
    n += fixHours();
    if (n) Store.saveQuiet();
  }

  // ---------- 啟動 ----------
  function start() {
    Store.load();
    if (!window.TABI_READONLY) { fixPlaces(); if (window.TripMap) TripMap.purgeExpired(); }
    Veggie.load();
    applyTheme();
    if (window.TABI_READONLY) setupReadonly();
    window.addEventListener('hashchange', route);
    route();
    let syncErrShown = false;
    Sync.onStatus((st) => {
      const pill = $('#sync-pill'); if (pill) { pill.className = `sync-pill s-${st}`; pill.textContent = SYNC_LABEL[st]; }
      const line = $('#sync-line'); if (line) line.innerHTML = syncLine();
      if (st === 'err' && !syncErrShown) { syncErrShown = true; toast(`同步失敗：${Sync.message}`); }
      if (st === 'ok') { syncErrShown = false; autoPublish(); }
    });
    if (!window.TABI_READONLY) Sync.init({
      canApply: () => !$('#sheets').children.length && !dragging,
      onApplied: () => { const y = window.scrollY; route(); window.scrollTo(0, y); },
    });
    if (window.TABI_VIEW) {
      document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshView(); });
      window.addEventListener('pageshow', (e) => { if (e.persisted) refreshView(); });
    }
  }
  if (window.TABI_VIEW) {
    viewMessage('loading');
    loadView().then((r) => { document.body.classList.remove('view-only-msg'); if (r === 'ok') start(); else viewMessage(r); });
  } else start();
  checkUpdate();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
  window.addEventListener('pageshow', (e) => { if (e.persisted) checkUpdate(); });
  window.App = { route, ui, buildSnapshot, shareData };
})();
