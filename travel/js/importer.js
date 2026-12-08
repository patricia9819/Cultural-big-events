/* 匯入：行程檔案解析（txt / md / csv / xlsx / docx / pdf / json）與航班錄影辨識 */
(function () {
  const CDN = {
    xlsx: 'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
    mammoth: 'https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js',
    pdf: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
    pdfWorker: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js',
    tesseract: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js',
  };
  const loaded = {};
  function loadScript(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise((res, rej) => {
        const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('無法載入 ' + src)); document.head.appendChild(s);
      });
    }
    return loaded[src];
  }

  // ---------- 文字正規化 ----------
  function normalize(s) {
    return String(s || '')
      .replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
      .replace(/[Ａ-Ｚａ-ｚ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
      .replace(/：/g, ':').replace(/／/g, '/').replace(/～/g, '~').replace(/ /g, ' ').replace(/\r/g, '');
  }

  // ---------- 交通方式 ----------
  const TRANSPORT = [
    ['plane', /飛機|航班|班機|搭機|flight|✈/i],
    ['shinkansen', /新幹線|高鐵|高速鐵路|KTX|TGV|特急/i],
    ['subway', /地鐵|地下鐵|捷運|metro|subway|MRT|メトロ/i],
    ['train', /JR|電車|火車|鐵道|列車|train|Skyliner|單軌|輕軌|私鐵|京成|京急|阪急|阪神|近鐵|小田急/i],
    ['bus', /巴士|公車|客運|bus|接駁|利木津|觀光車/i],
    ['taxi', /計程車|taxi|uber|小黃|grab|叫車/i],
    ['car', /開車|自駕|租車|包車|drive/i],
    ['ship', /渡輪|遊船|搭船|ferry|郵輪|船/i],
    ['bike', /腳踏車|單車|自行車|bike/i],
    ['walk', /步行|走路|徒步|walk|散步/i],
    ['transit', /大眾運輸|大眾交通|公共交通|transit/i],
  ];
  function detectTransport(s) { for (const [k, re] of TRANSPORT) if (re.test(s)) return k; return ''; }

  // ---------- 金額 ----------
  const CUR = [
    [/^(¥|￥|JPY|円|日圓|日幣|日元)$/i, 'JPY'], [/^(NT\$|NTD|TWD|台幣|新台幣|元)$/i, 'TWD'], [/^(₩|KRW|韓元|韓幣|원)$/i, 'KRW'],
    [/^(US\$|USD|美金|美元)$/i, 'USD'], [/^(€|EUR|歐元)$/i, 'EUR'], [/^(HK\$|HKD|港幣)$/i, 'HKD'], [/^(฿|THB|泰銖)$/i, 'THB'],
    [/^(S\$|SGD|新幣)$/i, 'SGD'], [/^(£|GBP|英鎊)$/i, 'GBP'], [/^(RM|MYR|令吉)$/i, 'MYR'], [/^(₫|VND|越南盾)$/i, 'VND'], [/^\$$/, 'TWD'],
  ];
  const curCode = (sym) => { for (const [re, c] of CUR) if (re.test(sym.trim())) return c; return 'TWD'; };
  const LABEL_RE = /(門票|入場券?|入園|票價|車資|車票|交通費?|纜車|餐費|午餐|晚餐|早餐|住宿|房費|費用|價格|預算|體驗|租金|租車|押金|小費|套票|周遊券|PASS|大人|成人|兒童|學生)/i;
  function extractCosts(text) {
    const out = []; const s = normalize(text);
    const pre = /(NT\$|US\$|HK\$|S\$|¥|￥|₩|€|£|฿|₫|\$|JPY|TWD|NTD|KRW|USD|EUR|HKD|THB|SGD|GBP|RM)\s?([\d,]+(?:\.\d+)?)/gi;
    const post = /([\d,]+(?:\.\d+)?)\s?(円|日圓|日幣|日元|元|韓元|원|泰銖|歐元|美金|美元|港幣|新幣|英鎊|越南盾|令吉)/g;
    const take = (m, sym, num) => {
      const amount = parseFloat(num.replace(/,/g, '')); if (!amount) return;
      const before = s.slice(Math.max(0, m.index - 12), m.index);
      const lm = before.match(new RegExp(LABEL_RE.source + '[^\\d]*$', 'i'));
      out.push({ label: lm ? lm[1] : '費用', amount, currency: curCode(sym) });
    };
    let m; while ((m = pre.exec(s))) take(m, m[1], m[2]);
    while ((m = post.exec(s))) { if (!out.some((c) => c.amount === parseFloat(m[1].replace(/,/g, '')))) take(m, m[2], m[1]); }
    return out;
  }

  // ---------- 日期 ----------
  const CN_NUM = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
  function cnToNum(s) {
    if (/^\d+$/.test(s)) return +s;
    if (s === '十') return 10;
    if (s.startsWith('十')) return 10 + (CN_NUM[s[1]] || 0);
    if (s.includes('十')) { const [a, b] = s.split('十'); return (CN_NUM[a] || 1) * 10 + (CN_NUM[b] || 0); }
    return CN_NUM[s] || 0;
  }
  function parseDayHeader(line, trip) {
    const s = normalize(line).replace(/^[#>*\-\s【\[（(]+/, '').trim();
    if (!s || s.length > 60) return null;
    if (/^\d{1,2}:\d{2}/.test(s)) return null;
    let m, res = null, rest = s;
    if ((m = s.match(/^(?:day|d)\s*0?(\d{1,2})\b[\s.:：、\-）)】\]]*/i))) { res = { index: +m[1] }; rest = s.slice(m[0].length); }
    else if ((m = s.match(/^第\s*([一二三四五六七八九十\d]+)\s*天[\s.:：、\-）)】\]]*/))) { res = { index: cnToNum(m[1]) }; rest = s.slice(m[0].length); }
    // 日期可接在 Day N 後面或單獨出現
    const dm = rest.match(/^(?:(\d{4})[\/\-.年])?(\d{1,2})[\/\-.月](\d{1,2})日?\s*(?:[（(]?(?:週|星期|周)?[一二三四五六日天]?[）)]?|\(?(?:mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?\)?)?[\s:：、\-）)】\]]*/i);
    if (dm && dm[0].trim()) {
      const mo = +dm[2], d = +dm[3];
      if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        let y = dm[1] ? +dm[1] : null;
        if (!y && trip && trip.start) { const sy = +trip.start.slice(0, 4), sm = +trip.start.slice(5, 7); y = mo < sm - 6 ? sy + 1 : sy; }
        if (!y) y = new Date().getFullYear();
        res = Object.assign(res || {}, { date: `${y}-${U.pad(mo)}-${U.pad(d)}` });
        rest = rest.slice(dm[0].length);
      }
    }
    if (!res) return null;
    res.location = rest.replace(/[】\]）)]/g, '').trim();
    return res;
  }

  function newItem(o) {
    return Object.assign({ id: U.uid(), time: '', endTime: '', title: '', place: '', transport: '', mustGo: false, costs: [], note: '', desc: '', booking: { need: false, date: '', url: '', done: false } }, o);
  }
  const MUST_RE = /必去|必訪|必吃|必看|必逛|必玩|★|⭐|☆|重點|must/i;
  const URL_RE = /https?:\/\/[^\s)）」』]+/i;
  const BOOK_RE = /需?(?:提前)?(?:預約|預訂|訂票|訂位|購票|預購|reserve|booking)/i;

  function finishItem(it) {
    const all = [it.title, it.note, it.desc].join(' ');
    if (!it.costs.length) it.costs = extractCosts(all);
    // 金額已列在費用欄位，就從標題拿掉
    it.title = it.title.replace(/[（(]?\s*(門票|票價|入場費?|費用|車資|車票|約)?\s*[:：]?\s*(NT\$|US\$|HK\$|S\$|¥|￥|₩|€|£|฿|\$|JPY|TWD|NTD|KRW|USD|EUR)\s?[\d,]+(\.\d+)?\s*[）)]?/gi, '')
      .replace(/[（(]?\s*(門票|票價|費用|約)?\s*[\d,]+\s?(円|日圓|日幣|元|韓元|泰銖)\s*[）)]?/g, '').trim() || it.title;
    if (MUST_RE.test(it.title)) { it.mustGo = true; it.title = it.title.replace(/[★⭐☆]/g, '').replace(/[（(【\[]?\s*(必去|必訪|必吃|必看|必逛|必玩|重點)\s*[）)】\]]?/g, '').trim(); }
    if (!it.transport) it.transport = detectTransport(it.title + ' ' + (it._tr || ''));
    if (!it.travelMin && it._tr) { const m = it._tr.match(/(?:(\d+)\s*(?:小時|hr|h)\s*)?(\d+)\s*(?:分鐘|分|min)/i); if (m) it.travelMin = (+m[1] || 0) * 60 + +m[2]; }
    if (!it.place) it.place = it.title.replace(/^(前往|抵達|參觀|逛|搭乘?|到)\s*/, '').replace(/[（(].*?[）)]/g, '').split(/[，,、→]/)[0].trim();
    delete it._tr;
    it.note = it.note.trim(); it.desc = it.desc.trim();
    return it;
  }

  // ---------- 純文字解析 ----------
  function parseText(text, trip) {
    const lines = normalize(text).split('\n');
    const days = []; let day = null, item = null;
    const ensureDay = () => { if (!day) { day = { index: null, date: null, location: '', items: [] }; days.push(day); } return day; };
    const ITEM_RE = /^\s*(?:[-*•・●▶►○◎■□\d]+[.)、]?\s+)?(\d{1,2}:\d{2})(?:\s*[-~–—至到]\s*(\d{1,2}:\d{2}))?\s*[|｜、,，.]?\s*(.*)$/;
    const KV_RE = /^\s*[-*•・●○※>]?\s*(地址|地點|位置|address|交通|移動|搭乘|transport|介紹|簡介|說明|景點介紹|description|網址|連結|官網|url|link|備註|注意|note|memo|門票|費用|票價|價格|預算|預約|訂票|預訂)\s*[:：]\s*(.*)$/i;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      if (/^[-=_*]{3,}$/.test(line)) continue;
      const hdr = parseDayHeader(line, trip);
      if (hdr) { day = { index: hdr.index || null, date: hdr.date || null, location: hdr.location || '', items: [] }; days.push(day); item = null; continue; }
      const im = line.match(ITEM_RE);
      if (im && +im[1].split(':')[0] < 25) {
        ensureDay();
        item = newItem({ time: im[1].padStart(5, '0'), endTime: im[2] ? im[2].padStart(5, '0') : '', title: im[3].trim() });
        const u = item.title.match(URL_RE); if (u) { item.title = item.title.replace(u[0], '').trim(); item.note += u[0] + '\n'; }
        day.items.push(item); continue;
      }
      const kv = line.match(KV_RE);
      if (kv && item) {
        const k = kv[1].toLowerCase(), v = kv[2].trim();
        if (/地址|地點|位置|address/.test(k)) item.place = v;
        else if (/交通|移動|搭乘|transport/.test(k)) { item._tr = v; item.transport = detectTransport(v); item.note += '交通：' + v + '\n'; }
        else if (/介紹|簡介|說明|description/.test(k)) item.desc += v + '\n';
        else if (/預約|訂票|預訂/.test(k)) {
          item.booking.need = true; const u = v.match(URL_RE); if (u) item.booking.url = u[0];
          const d = v.match(/(?:(\d{4})[\/\-.年])?(\d{1,2})[\/\-.月](\d{1,2})/); if (d) item.booking.date = `${d[1] || (trip && trip.start ? trip.start.slice(0, 4) : new Date().getFullYear())}-${U.pad(+d[2])}-${U.pad(+d[3])}`;
          if (/開放|開賣|開始|起/.test(v)) item.booking.kind = 'from'; else if (/前|截止|以前/.test(v)) item.booking.kind = 'by';
          item.note += '預約：' + v + '\n';
        } else if (/網址|連結|官網|url|link/.test(k)) { if (BOOK_RE.test(item.note + item.title)) item.booking.url = v; item.note += v + '\n'; }
        else item.note += (/(門票|費用|票價|價格|預算)/.test(k) ? kv[1] + '：' : '') + v + '\n';
        continue;
      }
      const bullet = line.match(/^\s*[-*•・●○◎■□]\s+(.+)$/);
      if (bullet && (!item || !/^(備註|注意|※)/.test(bullet[1])) && day && (!item || bullet[1].length < 30) && !/[:：]/.test(bullet[1].slice(0, 6))) {
        // 沒有時間的條列 → 當成新的行程點
        item = newItem({ title: bullet[1].trim() }); day.items.push(item); continue;
      }
      if (item) {
        const body = line.replace(/^[-*•・●○※>]\s*/, '');
        if (BOOK_RE.test(body)) { item.booking.need = true; const u = body.match(URL_RE); if (u) item.booking.url = u[0]; }
        if (body.length > 60) item.desc += body + '\n'; else item.note += body + '\n';
      } else if (day && !day.items.length && !day.location && line.length < 20) {
        day.location = line;
      }
    }
    days.forEach((d) => d.items.forEach(finishItem));
    return days.filter((d) => d.items.length || d.location);
  }

  // ---------- 表格（CSV / XLSX） ----------
  const COLS = {
    date: /^(日期|date|日子)$/i, day: /^(天數|第幾天|day|天)$/i, time: /^(時間|開始時間?|time|start)$/i, endTime: /^(結束時間?|end)$/i,
    title: /^(行程|景點|名稱|活動|項目|內容|title|name|行程內容|地點名稱)$/i, place: /^(地點|地址|位置|address|location|place)$/i,
    transport: /^(交通|交通方式|transport)$/i, cost: /^(費用|門票|價格|金額|花費|cost|price|預算)$/i, note: /^(備註|note|notes|memo|附註)$/i,
    desc: /^(介紹|說明|簡介|description|景點介紹)$/i, must: /^(必去|重點|must)$/i, booking: /^(預約|訂票|預約網址|booking|需預約)$/i,
  };
  function parseRows(rows, trip) {
    if (!rows.length) return [];
    let hi = rows.findIndex((r) => r.some((c) => COLS.title.test(String(c).trim()) || COLS.time.test(String(c).trim())));
    if (hi < 0) return parseText(rows.map((r) => r.join(' ')).join('\n'), trip);
    const head = rows[hi].map((c) => String(c).trim()); const idx = {};
    Object.keys(COLS).forEach((k) => { const i = head.findIndex((h) => COLS[k].test(h)); if (i >= 0) idx[k] = i; });
    const days = []; const byKey = {}; let lastKey = 'x';
    rows.slice(hi + 1).forEach((r) => {
      const get = (k) => (idx[k] != null && r[idx[k]] != null ? String(r[idx[k]]).trim() : '');
      let key = lastKey, date = null, index = null;
      const dv = get('date');
      if (dv) {
        let d = dv;
        if (/^\d{5}$/.test(d)) { const dt = new Date(Math.round((+d - 25569) * 86400000)); d = `${dt.getUTCFullYear()}-${U.pad(dt.getUTCMonth() + 1)}-${U.pad(dt.getUTCDate())}`; }
        const h = parseDayHeader(d, trip); if (h && h.date) date = h.date; else if (/^\d{4}-\d{2}-\d{2}/.test(d)) date = d.slice(0, 10);
        if (date) key = date;
      }
      const dy = get('day'); if (!date && dy) { const n = parseInt(dy.replace(/\D/g, ''), 10); if (n) { index = n; key = 'd' + n; } }
      lastKey = key;
      if (!byKey[key]) { byKey[key] = { date, index, location: '', items: [] }; days.push(byKey[key]); }
      const title = get('title') || get('place'); if (!title) return;
      let time = get('time'); if (/^0?\.\d+$/.test(time)) { const mins = Math.round(+time * 1440); time = `${U.pad(Math.floor(mins / 60))}:${U.pad(mins % 60)}`; }
      const tm = normalize(time).match(/(\d{1,2}):(\d{2})/);
      const it = newItem({ time: tm ? `${U.pad(+tm[1])}:${tm[2]}` : '', title, place: get('place') && get('place') !== title ? get('place') : '', note: get('note'), desc: get('desc') });
      const et = normalize(get('endTime')).match(/(\d{1,2}):(\d{2})/); if (et) it.endTime = `${U.pad(+et[1])}:${et[2]}`;
      const tr = get('transport'); if (tr) { it.transport = detectTransport(tr) || ''; if (!it.transport) it.note = (it.note ? it.note + '\n' : '') + '交通：' + tr; }
      const cost = get('cost'); if (cost) { it.costs = extractCosts(cost); if (!it.costs.length && /^[\d,.]+$/.test(cost)) it.costs = [{ label: '費用', amount: +cost.replace(/,/g, ''), currency: 'JPY' }]; }
      const must = get('must'); if (must && !/^(否|no|n|false|0|-)$/i.test(must)) it.mustGo = true;
      const bk = get('booking'); if (bk && !/^(否|no|n|false|0|-|不需要?)$/i.test(bk)) { it.booking.need = true; const u = bk.match(URL_RE); if (u) it.booking.url = u[0]; }
      byKey[key].items.push(finishItem(it));
    });
    return days.filter((d) => d.items.length);
  }
  function parseCSV(text) {
    const rows = []; let row = [], cell = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true; else if (c === ',' || c === '\t') { row.push(cell); cell = ''; }
      else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; } else if (c !== '\r') cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function parseJSON(text) {
    const data = JSON.parse(text);
    const arr = Array.isArray(data) ? data : data.days || [];
    if (arr.length && arr[0].items) return arr.map((d) => ({ date: d.date || null, index: d.index || d.day || null, location: d.location && d.location.name ? d.location.name : d.location || '', items: d.items.map((x) => finishItem(newItem(Object.assign({}, x, { id: U.uid() })))) }));
    const byKey = {}; const days = [];
    arr.forEach((x) => { const k = x.date || 'x'; if (!byKey[k]) { byKey[k] = { date: x.date || null, items: [] }; days.push(byKey[k]); } byKey[k].items.push(finishItem(newItem(Object.assign({}, x, { id: U.uid() })))); });
    return days;
  }

  // ---------- 圖片型 PDF / 截圖：OCR + 版面分析 ----------
  const CJK_RE = /[⺀-鿿豈-﫿＀-￯　-〿]/;
  function joinWords(ws) {
    let s = '';
    ws.forEach((w) => {
      const t = w.text.trim(); if (!t) return;
      if (s && !(CJK_RE.test(s[s.length - 1]) || CJK_RE.test(t[0]))) s += ' ';
      s += t;
    });
    return s;
  }
  // 字詞 → 行（依 y 分組，行內依 x 排序）
  function toLines(words) {
    const sorted = words.slice().sort((a, b) => (a.y0 + a.y1) - (b.y0 + b.y1));
    const lines = [];
    sorted.forEach((w) => {
      const yc = (w.y0 + w.y1) / 2, h = w.y1 - w.y0;
      const ln = lines.find((l) => Math.abs(l.yc - yc) < Math.max(h, l.h) * 0.55);
      if (ln) { ln.words.push(w); ln.y0 = Math.min(ln.y0, w.y0); ln.y1 = Math.max(ln.y1, w.y1); ln.h = Math.max(ln.h, h); }
      else lines.push({ yc, h, y0: w.y0, y1: w.y1, words: [w] });
    });
    lines.forEach((l) => { l.words.sort((a, b) => a.x0 - b.x0); l.x0 = l.words[0].x0; l.x1 = Math.max(...l.words.map((w) => w.x1)); l.text = normalize(joinWords(l.words)); });
    return lines.sort((a, b) => a.y0 - b.y0);
  }
  // 找出整頁從上到下都沒有字的直條空隙 → 切成多欄
  function splitColumns(words, W) {
    const B = 4, bins = new Uint8Array(Math.ceil(W / B) + 2);
    words.forEach((w) => { for (let x = Math.floor(w.x0 / B); x <= Math.floor(w.x1 / B); x++) bins[x] = 1; });
    const first = bins.indexOf(1), last = bins.lastIndexOf(1);
    const minGap = Math.max(3, Math.round((W * 0.022) / B));
    const cuts = []; let run = 0;
    for (let i = first; i <= last; i++) { if (!bins[i]) run++; else { if (run >= minGap) cuts.push((i - run / 2) * B); run = 0; } }
    const cols = cuts.map(() => []).concat([[]]);
    words.forEach((w) => { const xc = (w.x0 + w.x1) / 2; let k = 0; while (k < cuts.length && xc > cuts[k]) k++; cols[k].push(w); });
    return cols.filter((c) => c.length);
  }
  // 低信心的字通常是雜訊，但緊貼在高信心字左邊的（例如名稱開頭的「橫濱」「鎌」）要留下
  const cleanWords = (ws) => {
    ws = ws.filter((w) => w.text.trim() && !/^[^\p{L}\p{N}]+$/u.test(w.text.trim()));
    const ok = new Set(ws.filter((w) => w.conf >= 30 || /\d{1,2}:\d{2}/.test(w.text)));
    for (let pass = 0; pass < 2; pass++) {
      ws.forEach((w) => {
        if (ok.has(w) || w.text.trim().length > 3 || !/^[\p{Script=Han}A-Za-z0-9]+$/u.test(w.text.trim())) return;
        const h = w.y1 - w.y0, cy = (w.y0 + w.y1) / 2;
        const n = [...ok].find((n) => Math.abs((n.y0 + n.y1) / 2 - cy) < h * 0.5 && n.x0 > w.x0 && (n.x0 - w.x1 <= h * 1.2 && n.x0 - w.x1 >= -2 || n.x0 - w.x0 <= w.text.trim().length * h * 1.3 + h * 1.2));
        if (n) { ok.add(w); if (w.x1 > n.x0) w.x1 = n.x0; } // 有時候外框會整行拉長
      });
    }
    return ws.filter((w) => ok.has(w));
  };
  const TIME_RE = /(\d{1,2})\s*[:：]\s*(\d{2})/;
  const DAYN_RE = /第\s*(\d{1,2})\s*天/;
  const MD_RE = /(?:^|[^\d/])(\d{1,2})\s*\/\s*(\d{1,2})\s*星期/;
  const YMD_RE = /(20\d{2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{1,2})/;
  const LOOSE_TIME_RE = /(\d{1,2})\s*[:：.]\s*(\d{2})/;
  const DUR_RE = /(\d{1,2})\s*時\s*(\d{1,2})\s*分/;
  const PLACEHOLDER_RE = /點擊輸入|新增路線截圖|新增備註/;
  const ARRIVE_RE = /抵達|抵达|到達|停留|離開/;
  const cleanTitle = (s) => s.replace(/[（(]?\s*自\s*訂\s*[)）]?/g, '').replace(/^[^\p{L}\p{N}#（(「]+/u, '').replace(/\s+/g, ' ').trim();
  const addMin = (t, m) => { const [h, mi] = t.split(':').map(Number); const x = h * 60 + mi + m; return x >= 1440 ? '23:59' : `${U.pad(Math.floor(x / 60))}:${U.pad(x % 60)}`; };
  const bigrams = (s) => { const a = new Set(); s = s.replace(/\s/g, ''); for (let i = 0; i < s.length - 1; i++) a.add(s.slice(i, i + 2)); return a; };
  const similar = (a, b) => { const A = bigrams(a), Bg = bigrams(b); if (!A.size || !Bg.size) return 0; let n = 0; A.forEach((x) => { if (Bg.has(x)) n++; }); return (2 * n) / (A.size + Bg.size); };

  function parseOcrPages(pages, trip) {
    const days = {}; let curDay = null; let year = null;
    const getDay = (n) => (days[n] = days[n] || { index: n, md: null, items: [], detail: [], places: [] });
    let sawStructure = false;
    const fallbackText = [];

    pages.forEach((pg) => {
      const W = pg.width, words = cleanWords(pg.words);
      if (!words.length) return;
      const lines = toLines(words);
      const all = lines.map((l) => l.text).join('\n');
      const ymd = all.match(YMD_RE); if (ymd) year = +ymd[1];
      const headerDay = lines.find((l) => l.y0 < pg.height * 0.1 && DAYN_RE.test(l.text));

      if (/行程預覽|行程预览|行程總覽/.test(all) || (lines.filter((l) => TIME_RE.test(l.text) && !/抵達/.test(l.text)).length >= 3 && DAYN_RE.test(all))) {
        // 行程預覽：多欄，欄內由上到下，欄與欄由左到右，天數會延續到下一欄、下一頁
        sawStructure = true;
        splitColumns(words, W).sort((a, b) => Math.min(...a.map((w) => w.x0)) - Math.min(...b.map((w) => w.x0))).forEach((col) => {
          let item = null;
          toLines(col).forEach((l) => {
            const t = l.text;
            if (/行程預覽|行程预览|行程總覽/.test(t)) return;
            const dn = t.match(DAYN_RE); if (dn) { curDay = getDay(+dn[1]); item = null; const md0 = t.match(MD_RE); if (md0) curDay.md = [+md0[1], +md0[2]]; return; }
            const md = t.match(MD_RE); if (md && curDay) { curDay.md = [+md[1], +md[2]]; return; }
            const tm = t.match(TIME_RE);
            if (tm && +tm[1] < 24) { if (!curDay) curDay = getDay(1); item = newItem({ time: `${U.pad(+tm[1])}:${tm[2]}`, title: cleanTitle(t.slice(tm.index + tm[0].length)) }); curDay.items.push(item); return; }
            if (item && item.title.length < 60) { const c = cleanTitle(t); if (c) item.title += (item.title && !CJK_RE.test(item.title.slice(-1)) && !CJK_RE.test(c[0]) ? ' ' : '') + c; }
          });
        });
        return;
      }
      if (headerDay) curDay = getDay(+headerDay.text.match(DAYN_RE)[1]);

      const isArrive = (t) => (TIME_RE.test(t) && (ARRIVE_RE.test(t) || DUR_RE.test(t))) || (LOOSE_TIME_RE.test(t) && DUR_RE.test(t) && ARRIVE_RE.test(t));
      const arrive = lines.filter((l) => isArrive(l.text));
      if (arrive.length) {
        // 景點卡片頁：「10:00 抵達・停留 01 時 00 分」，上面是名稱，下面是筆記，卡片之間是交通時間
        sawStructure = true;
        let pendingMove = null, pendingMode = null;
        lines.forEach((l, li) => {
          const t = l.text;
          if (isArrive(t)) {
            const tm = t.match(TIME_RE) || t.match(LOOSE_TIME_RE), time = `${U.pad(+tm[1])}:${tm[2]}`;
            const tw = l.words.find((w) => TIME_RE.test(w.text)) || l.words[0];
            const above = lines.slice(0, li).reverse().find((x) => l.y0 - x.y1 < l.h * 3 && !TIME_RE.test(x.text));
            const title = above ? cleanTitle(joinWords(above.words.filter((w) => w.x0 >= tw.x0 - W * 0.08))) : '';
            const rest = t.slice(tm.index + tm[0].length);
            let end = '';
            const leave = rest.match(/(\d{1,2})\s*時\s*(\d{1,2})\s*分\s*離開/); const stay = rest.match(/停留\s*(\d{1,2})\s*時\s*(\d{1,2})\s*分/);
            if (leave) { const lt = `${U.pad(+leave[1])}:${U.pad(+leave[2])}`; if (lt > time) end = lt; }
            else if (stay && (+stay[1] || +stay[2])) end = addMin(time, +stay[1] * 60 + +stay[2]);
            if (pendingMove == null && pendingMode == null) {
              const prevY = (curDay && curDay.detail.length && curDay.detail[curDay.detail.length - 1].page === pg) ? curDay.detail[curDay.detail.length - 1].y : -1;
              const leg = (pg.legs || []).find((g) => g.noTime && g.yc < l.y0 && g.yc > prevY);
              if (leg) pendingMode = leg.mode;
            }
            const card = { time, title, end, notes: [], move: pendingMove, mode: pendingMode, y: l.y1, page: pg };
            pendingMove = null; pendingMode = null;
            if (curDay) curDay.detail.push(card);
            return;
          }
          const mv = t.match(DUR_RE);
          if (mv && t.replace(DUR_RE, '').replace(/[^\p{L}\p{N}]/gu, '').length <= 3) {
            pendingMove = +mv[1] * 60 + +mv[2];
            const leg = (pg.legs || []).find((g) => Math.abs(g.yc - l.yc) < l.h * 1.2);
            pendingMode = leg ? leg.mode : null;
            return;
          }
          const card = curDay && curDay.detail[curDay.detail.length - 1];
          const next = arrive.find((a) => a.y0 > l.y0);
          if (next && l.y1 > next.y0 - W * 0.14) return; // 下一張卡片的照片與標題區
          if (/\d\s*時|\d{2}\s*分|^\W*\d{1,2}\s*[:：.]\s*\d{2}/.test(t) && t.replace(/[\d\s:：.時分()（）]/g, '').length < 6) return; // 讀壞的時間 / 交通時間
          if (card && card.page === pg && l.y0 > card.y + W * 0.06 && l.x0 < W * 0.2 && !PLACEHOLDER_RE.test(t) && t.length >= 4) card.notes.push(t);
        });
        return;
      }
      const memoLine = lines.findIndex((l) => /新增備註|行程筆記/.test(l.text));
      const dateLine = lines.findIndex((l) => YMD_RE.test(l.text));
      if (dateLine >= 0 && (memoLine >= 0 || dateLine < lines.length - 1) && curDay) {
        // 單一景點頁：大標題 + 日期 + 備註
        sawStructure = true;
        const m = lines[dateLine].text.match(YMD_RE);
        curDay.date = `${m[1]}-${U.pad(+m[2])}-${U.pad(+m[3])}`;
        const cands = lines.slice(0, dateLine).filter((l) => !DAYN_RE.test(l.text) && /[\p{L}]{2,}/u.test(l.text));
        const title = cands.length ? cleanTitle(cands.reduce((a, b) => (b.h > a.h ? b : a)).text) : '';
        // 「新增備註」字很淡常讀不到 → 沒有的話就從日期下一行開始；短雜訊（圖示被讀成「回」）略過
        const from = memoLine > dateLine ? memoLine + 1 : dateLine + 1;
        const nl = lines.slice(from).filter((l) => !PLACEHOLDER_RE.test(l.text) && (l.text.match(/[\p{Script=Han}A-Za-z0-9]/gu) || []).length >= 2);
        // 像樓層表那樣每行都很短、左邊對齊的 → 保留換行；一般段落 → 接起來
        const listy = nl.length >= 3 && nl.every((l) => l.x1 - l.x0 < W * 0.55);
        const fixFloor = (t) => t.replace(/^(B?)([0-9IlO|]{1,2})F(?=\s*\p{Script=Han})/u, (m, b, n) => { const d = n.replace(/[Il|]/g, '1').replace(/O/g, '0'); return /^0/.test(d) ? m : `${b}${d}F`; });
        const note = nl.map((l) => (listy ? fixFloor(l.text) : l.text)).join(listy ? '\n' : '');
        if (title && note) curDay.places.push({ title, note });
        return;
      }
      if (false) {
        if (title && note) curDay.places.push({ title, note });
        return;
      }
      if (/新增路線截圖/.test(all)) return; // 路線圖頁，資訊和預覽重複
      // 其他截圖：照欄位順序組回文字，交給一般文字解析
      splitColumns(words, W).forEach((col) => toLines(col).forEach((l) => fallbackText.push(l.text)));
    });

    if (!sawStructure) return parseText(fallbackText.join('\n'), trip);

    // 組合：以行程預覽為主，再把卡片頁的結束時間、筆記、交通時間補進去
    const sy = trip && trip.start ? +trip.start.slice(0, 4) : new Date().getFullYear();
    const sm = trip && trip.start ? +trip.start.slice(5, 7) : 1;
    return Object.values(days).sort((a, b) => a.index - b.index).map((d) => {
      if (!d.date && d.md) { const y = year || (d.md[0] < sm - 6 ? sy + 1 : sy); d.date = `${y}-${U.pad(d.md[0])}-${U.pad(d.md[1])}`; }
      const items = d.items.length ? d.items : d.detail.map((c) => newItem({ time: c.time, title: c.title }));
      const used = new Set();
      d.detail.forEach((c) => {
        let it = items.find((x) => !used.has(x) && x.time === c.time);
        if (!it && c.title) it = items.filter((x) => !used.has(x)).sort((a, b) => similar(b.title, c.title) - similar(a.title, c.title))[0];
        if (!it) return; used.add(it);
        if (c.end && !it.endTime && (!it.time || c.end > it.time)) it.endTime = c.end;
        if ((!it.title || it.title.length < 2) && c.title) it.title = c.title;
        const note = c.notes.filter((n) => !items.some((x) => similar(x.title, n) > 0.45)).join('');
        if (note) { if (note.length > 60) it.desc = (it.desc ? it.desc + '\n' : '') + note; else it.note = (it.note ? it.note + '\n' : '') + note; }
        if (c.move) it.travelMin = c.move;
        if (c.mode) it.transport = c.mode;
      });
      d.places.forEach((p) => {
        const it = items.slice().sort((a, b) => similar(b.title, p.title) - similar(a.title, p.title))[0];
        if (!it || similar(it.title, p.title) < 0.3 || (it.note + it.desc).includes(p.note)) return;
        // 卡片上的筆記常被截斷（…），景點頁才是完整的 → 用完整版取代
        const key = (s) => s.replace(/[\s.…。，,、]/g, '');
        const covered = (a, b) => { const A = bigrams(key(a)), B = bigrams(key(b)); if (!A.size) return 0; let n = 0; A.forEach((x) => { if (B.has(x)) n++; }); return n / A.size; };
        ['note', 'desc'].forEach((f) => { if (it[f] && covered(it[f], p.note) > 0.6) it[f] = ''; });
        if (p.note.length > 60) it.desc = (it.desc ? it.desc + '\n' : '') + p.note; else it.note = (it.note ? it.note + '\n' : '') + p.note;
      });
      items.forEach(finishItem);
      return { index: d.index, date: d.date || null, location: '', items };
    }).filter((d) => d.items.length);
  }

  // Tesseract 有時會把相鄰兩欄的字黏成一個詞 → 依字元間距拆開
  function wordsFromOcr(data) {
    const out = [];
    (data.blocks || []).forEach((b) => b.paragraphs.forEach((p) => p.lines.forEach((l) => l.words.forEach((w) => {
      const sy = (w.symbols || []).filter((x) => x.text && x.text.trim());
      if (sy.length < 2) { out.push({ text: w.text, conf: w.confidence, x0: w.bbox.x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1 }); return; }
      const h = w.bbox.y1 - w.bbox.y0;
      let cur = null;
      sy.forEach((c) => {
        if (cur && c.bbox.x0 - cur.x1 > h * 0.9) { out.push(cur); cur = null; }
        if (!cur) cur = { text: '', conf: w.confidence, x0: c.bbox.x0, y0: w.bbox.y0, x1: c.bbox.x1, y1: w.bbox.y1 };
        cur.text += c.text; cur.x1 = Math.max(cur.x1, c.bbox.x1);
      });
      if (cur) out.push(cur);
    }))));
    return out;
  }

  // ---------- 交通方式小圖示辨識 ----------
  // 行程 App 匯出的 PDF 只用小圖示表示交通方式（巴士=大眾運輸、走路的人=步行、車=開車、鉛筆=未設定）
  // 把圖示裁下來、縮成 12×12 的濃淡格子，和範本比對
  const ICON_G = 12;
  const ICON_TPL = {
    pencil: { ar: 1.0, g: '000000017720000000163372000001730038000016830037000173163372001630018820017300037200163000371000730003720000700037200000700372000000877720000000' },
    transit: { ar: 1.061, g: '047777777750071111111170076557755570070002400070780002400088670002400076074446644470074444444470072620026270072322223270027775577720003830038300' },
    walk: { ar: 0.649, g: '000389850000001899981000000599961000000048300035003678752663376247048510410067000000000177610000000472671000003820057000047200028200472000017300' },
    car: { ar: 1.333, g: '069999970000080003462000340002418000520002404400876668867962833333333337700000000007702200002307747820028747981286682088262453344272017600005810' },
  };
  const ICON_MODE = { walk: 'walk', transit: 'transit', car: 'taxi', pencil: '' };
  function iconFeature(img) {
    const { width: W, height: H, data } = img;
    const dark = new Uint8Array(W * H); let x0 = W, x1 = -1, y0 = H, y1 = -1, n = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2] < 165) { dark[y * W + x] = 1; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (n < 25) return null;
    x1++; y1++;
    const g = [];
    for (let gy = 0; gy < ICON_G; gy++) for (let gx = 0; gx < ICON_G; gx++) {
      const ax = x0 + (x1 - x0) * gx / ICON_G, bx = x0 + (x1 - x0) * (gx + 1) / ICON_G, ay = y0 + (y1 - y0) * gy / ICON_G, by = y0 + (y1 - y0) * (gy + 1) / ICON_G;
      let c = 0, d = 0;
      for (let y = Math.floor(ay); y < Math.max(Math.floor(ay) + 1, Math.ceil(by)); y++) for (let x = Math.floor(ax); x < Math.max(Math.floor(ax) + 1, Math.ceil(bx)); x++) { c++; d += dark[y * W + x]; }
      g.push(d / c);
    }
    return { g, ar: (x1 - x0) / (y1 - y0) };
  }
  function classifyIcon(img) {
    const f = iconFeature(img); if (!f) return null;
    let best = null;
    Object.entries(ICON_TPL).forEach(([k, t]) => {
      let s = 0; for (let i = 0; i < f.g.length; i++) s += Math.abs(f.g[i] - +t.g[i] / 9);
      const d = s / f.g.length + 0.5 * Math.abs(Math.log(f.ar / t.ar));
      if (!best || d < best.d) best = { k, d };
    });
    return best && best.d < 0.3 ? best.k : null;
  }
  // 找出每頁「00 時 46 分」這種交通時間，辨識它左邊的圖示
  function findLegs(canvas, words) {
    const W = canvas.width, legs = [];
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const lines = toLines(cleanWords(words));
    const isArr = (t) => (TIME_RE.test(t) || LOOSE_TIME_RE.test(t)) && ARRIVE_RE.test(t);
    // 後備：交通時間那一行沒被讀到時，直接看兩張卡片之間固定位置的圖示
    let prevArr = null;
    lines.forEach((l) => {
      if (!isArr(l.text)) return;
      if (prevArr && !lines.some((x) => x.yc > prevArr.yc && x.yc < l.yc && DUR_RE.test(x.text))) {
        const yc = l.yc - W * 0.199, x = Math.round(W * 0.148), y = Math.round(yc - W * 0.032);
        if (yc > prevArr.yc + W * 0.1) {
          const icon = classifyIcon(ctx.getImageData(x, y, Math.round(W * 0.066), Math.round(W * 0.064)));
          if (icon) legs.push({ yc, icon, mode: ICON_MODE[icon], noTime: true });
        }
      }
      prevArr = l;
    });
    lines.forEach((l) => {
      if (!DUR_RE.test(l.text) || ARRIVE_RE.test(l.text)) return;
      // 錨點＝「時」前面的數字（圖示有時會被讀成數字，所以不能用第一個數字）
      const hi = l.words.findIndex((w) => /時/.test(w.text));
      const a = hi > 0 && /\d/.test(l.words[hi - 1].text) ? l.words[hi - 1] : l.words.find((w) => /^\d{2}/.test(w.text));
      if (!a || a.x0 > W * 0.4) return;
      const h = a.y1 - a.y0, cy = (a.y0 + a.y1) / 2;
      const x = Math.max(0, Math.round(a.x0 - 3.2 * h)), y = Math.max(0, Math.round(cy - 1.3 * h));
      const w = Math.round(2.7 * h), hh = Math.round(2.6 * h);
      if (w < 8 || hh < 8) return;
      const icon = classifyIcon(ctx.getImageData(x, y, w, hh));
      if (icon) legs.push({ yc: l.yc, icon, mode: ICON_MODE[icon] });
    });
    return legs;
  }

  let ocrWorker = null;
  async function getOcrWorker(onProgress) {
    if (ocrWorker) return ocrWorker;
    await loadScript(CDN.tesseract);
    ocrWorker = await Tesseract.createWorker('chi_tra+eng', 1, {
      logger: (m) => { if (onProgress && /loading|initializ/i.test(m.status)) onProgress(`下載文字辨識資料（第一次較久）… ${Math.round((m.progress || 0) * 100)}%`, 0); },
    });
    return ocrWorker;
  }
  async function ocrCanvas(worker, canvas) {
    const { data } = await worker.recognize(canvas, {}, { blocks: true });
    const words = wordsFromOcr(data);
    let legs = [];
    try { legs = findLegs(canvas, words); } catch (e) { console.warn('icon', e); }
    return { width: canvas.width, height: canvas.height, words, legs };
  }
  function imageToCanvas(src, w, h) {
    const scale = Math.min(1, 1400 / w);
    const c = document.createElement('canvas'); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
    c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
    return c;
  }
  // opts: { onProgress(msg, ratio), signal: { cancelled } }
  async function ocrPdf(pdf, trip, opts = {}) {
    const worker = await getOcrWorker(opts.onProgress);
    const pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      if (opts.signal && opts.signal.cancelled) break;
      opts.onProgress && opts.onProgress(`辨識第 ${p} / ${pdf.numPages} 頁…`, (p - 1) / pdf.numPages);
      const page = await pdf.getPage(p);
      const vp0 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: Math.min(2, 1300 / vp0.width) });
      const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
      const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      pages.push(await ocrCanvas(worker, c));
      page.cleanup();
    }
    opts.onProgress && opts.onProgress('整理行程中…', 1);
    return parseOcrPages(pages, trip);
  }
  async function ocrImages(files, trip, opts = {}) {
    const worker = await getOcrWorker(opts.onProgress);
    const pages = [];
    for (let i = 0; i < files.length; i++) {
      if (opts.signal && opts.signal.cancelled) break;
      opts.onProgress && opts.onProgress(`辨識圖片 ${i + 1} / ${files.length}…`, i / files.length);
      const url = URL.createObjectURL(files[i]); const img = new Image(); img.src = url; await img.decode();
      pages.push(await ocrCanvas(worker, imageToCanvas(img, img.naturalWidth, img.naturalHeight)));
      URL.revokeObjectURL(url);
    }
    return parseOcrPages(pages, trip);
  }

  async function readFile(file, trip, opts = {}) {
    if (Array.isArray(file)) return ocrImages(file, trip, opts);
    const name = file.name.toLowerCase();
    if (/\.(xlsx|xls|ods)$/.test(name)) {
      await loadScript(CDN.xlsx);
      const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
      let days = [];
      wb.SheetNames.forEach((sn) => { days = days.concat(parseRows(XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, raw: false, defval: '' }), trip)); });
      return days;
    }
    if (/\.docx$/.test(name)) {
      await loadScript(CDN.mammoth);
      const r = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      return parseText(r.value, trip);
    }
    if (/\.pdf$/.test(name)) {
      await loadScript(CDN.pdf);
      pdfjsLib.GlobalWorkerOptions.workerSrc = CDN.pdfWorker;
      const pdf = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
      let text = '';
      for (let p = 1; p <= pdf.numPages; p++) {
        const c = await (await pdf.getPage(p)).getTextContent();
        c.items.forEach((it) => { text += it.str + (it.hasEOL ? '\n' : ''); }); text += '\n';
      }
      // 手機截圖轉成的 PDF 沒有文字層 → 改用 OCR 辨識圖片
      if (text.replace(/\s/g, '').length < pdf.numPages * 15) return ocrPdf(pdf, trip, opts);
      const days = parseText(text, trip);
      return days.length ? days : ocrPdf(pdf, trip, opts);
    }
    if (/^image\//.test(file.type) || /\.(png|jpe?g|heic|webp)$/.test(name)) return ocrImages([file], trip, opts);
    const text = await file.text();
    if (/\.json$/.test(name)) return parseJSON(text);
    if (/\.(csv|tsv)$/.test(name)) return parseRows(parseCSV(text), trip);
    return parseText(text, trip);
  }

  // 把解析結果合併進旅程。mode: 'append' | 'replace'；fallbackDate：沒有日期標題時要放的那天
  function mergeIntoTrip(trip, days, mode, fallbackDate) {
    let added = 0; const touched = new Set();
    days.forEach((pd, i) => {
      let date = pd.date;
      if (!date && pd.index) date = U.addDays(trip.start, pd.index - 1);
      if (!date) date = days.length > 1 ? U.addDays(fallbackDate || trip.start, i) : (fallbackDate || trip.start);
      if (date < trip.start) trip.start = date;
      if (date > trip.end) trip.end = date;
      Store.syncDays(trip);
      const day = trip.days.find((d) => d.date === date);
      if (mode === 'replace' && !touched.has(date)) day.items = [];
      touched.add(date);
      if (pd.location && !day.location) day.location = { name: pd.location };
      day.items.push(...pd.items); added += pd.items.length;
    });
    return { added, days: touched.size };
  }

  // ---------- 航班文字辨識 ----------
  const MONTHS = { JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6, JUL: 7, AUG: 8, SEP: 9, SEPT: 9, OCT: 10, NOV: 11, DEC: 12 };
  function findDates(s, defYear) {
    const out = []; let m;
    const add = (i, y, mo, d) => { if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) out.push({ i, date: `${y || defYear}-${U.pad(mo)}-${U.pad(d)}` }); };
    const r1 = /\b(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEPT?|OCT|NOV|DEC)[A-Z]*\.?\s*(\d{1,2})(?!\d)(?:ST|ND|RD|TH)?,?\s*(\d{4})?/g;
    while ((m = r1.exec(s))) add(m.index, m[3] && +m[3], MONTHS[m[1]], +m[2]);
    const r2 = /\b(\d{1,2})\s?(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEPT?|OCT|NOV|DEC)[A-Z]*\.?\s?(\d{4}|\d{2})?\b/g;
    while ((m = r2.exec(s))) add(m.index, m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : null, MONTHS[m[2]], +m[1]);
    const r3 = /\b(20\d{2})\s?[\/\-.年]\s?(\d{1,2})\s?[\/\-.月]\s?(\d{1,2})/g;
    while ((m = r3.exec(s))) add(m.index, +m[1], +m[2], +m[3]);
    const r4 = /(?<![\d\/])(\d{1,2})月(\d{1,2})日/g;
    while ((m = r4.exec(s))) add(m.index, null, +m[1], +m[2]);
    return out.sort((a, b) => a.i - b.i);
  }
  function findTimes(s) {
    const out = []; let m; const re = /\b(\d{1,2}):(\d{2})\s?(AM|PM|A\.M\.|P\.M\.)?/g;
    while ((m = re.exec(s))) {
      let h = +m[1]; const ap = (m[3] || '').replace(/\./g, '');
      if (ap === 'PM' && h < 12) h += 12; if (ap === 'AM' && h === 12) h = 0;
      if (h < 24) out.push({ i: m.index, time: `${U.pad(h)}:${m[2]}` });
    }
    return out;
  }
  function parseFlightText(text, defYear) {
    let s = normalize(text).toUpperCase()
      .replace(/\b([A-Z])[|!]\s?(\d)/g, '$1I $2'); // OCR 常把 I 看成 | 或 l
    s = s.replace(/\bCL\s?(\d)/g, 'CI $1').replace(/\bB[R8]\s?(\d)/g, (x) => x.replace(/^B8/, 'BR'));
    const flights = []; let m;
    const re = /\b([A-Z][A-Z0-9]|[0-9][A-Z])\s?(\d{1,4})\b/g;
    while ((m = re.exec(s))) { if (window.AIRLINES[m[1]] && !/^0/.test(m[2])) flights.push({ i: m.index, end: m.index + m[0].length, code: m[1], num: m[2] }); }
    const dates = findDates(s, defYear || new Date().getFullYear());
    const times = findTimes(s);
    const ports = []; const pre = /\b([A-Z]{3})\b/g;
    while ((m = pre.exec(s))) if (window.AIRPORTS[m[1]]) ports.push({ i: m.index, code: m[1] });
    const out = [];
    flights.forEach((f, k) => {
      const next = flights[k + 1] ? flights[k + 1].i : s.length;
      const prevEnd = k ? flights[k - 1].end : 0;
      const lo = Math.max(prevEnd, f.i - 60);
      const after = (arr) => arr.filter((x) => x.i >= f.end && x.i < next);
      const before = (arr) => arr.filter((x) => x.i >= lo && x.i < f.i);
      const d = after(dates)[0] || before(dates).slice(-1)[0];
      let ap = after(ports).map((p) => p.code); if (ap.length < 2) ap = before(ports).map((p) => p.code).concat(ap);
      ap = ap.filter((c, i) => ap.indexOf(c) === i);
      const tm = after(times).map((t) => t.time);
      out.push({ number: `${f.code} ${f.num}`, airline: f.code, date: d ? d.date : '', from: ap[0] || '', to: ap[1] || '', depTime: tm[0] || '', arrTime: tm[1] || '' });
    });
    return out;
  }

  // ---------- 一列一班的清單（航班 App 的護照、訂位紀錄）----------
  // 例：「OZ 713  ICN → TPE   Oct 20, 2025」下一行「Seoul to Taipei」
  const TO_LETTER = { 0: 'O', 1: 'I', 2: 'Z', 4: 'A', 5: 'S', 6: 'G', 8: 'B', L: 'I', '|': 'I' };
  const TO_DIGIT = { O: '0', D: '0', Q: '0', I: '1', L: '1', '|': '1', T: '1', J: '1', S: '5', B: '8', Z: '2', G: '6' };
  // OCR 常把字母看成數字（0Z → OZ、C1 → CI），用航空公司／機場清單驗證
  function fixCode(c, table) {
    c = c.toUpperCase(); if (table[c]) return c;
    const tries = [c.replace(/[0-9L|]/g, (d) => TO_LETTER[d] || d)];
    [...c].forEach((ch, i) => { if (TO_LETTER[ch]) tries.push(c.slice(0, i) + TO_LETTER[ch] + c.slice(i + 1)); });
    return tries.find((x) => table[x]) || null;
  }
  const fixNum = (n) => n.toUpperCase().replace(/[ODQILTJ|SBZG]/g, (ch) => TO_DIGIT[ch] || ch);
  function parseFlightLines(text, defYear) {
    const lines = normalize(text).split('\n').map((l) => l.trim()).filter(Boolean);
    const out = []; let year = defYear;
    lines.forEach((raw, li) => {
      const L = raw.toUpperCase();
      const yh = L.match(/^(20\d{2})\b(?:\s+\d+\s+FLIGHTS?)?\s*$/) || L.match(/^(20\d{2})\s+\d+\s+FLIGHTS?/); if (yh) { year = +yh[1]; return; }
      const re = /(?:^|[^A-Z0-9])([A-Z0-9]{2})\s?([0-9][0-9OTILJ|SBZDQG]{0,3}|[OTILJ|][0-9]{1,3})(?=[^A-Z0-9]|$)/g; let m, fl = null;
      while ((m = re.exec(L))) {
        const code = fixCode(m[1], window.AIRLINES), num = fixNum(m[2]);
        if (code && /^[1-9]\d{0,3}$/.test(num)) { fl = { code, num, end: m.index + m[0].length }; break; }
      }
      if (!fl) return;
      const rest = L.slice(fl.end);
      const near = [rest, ...lines.slice(li + 1, li + 3).map((x) => x.toUpperCase())];
      // 機場：同一行的兩個三碼（中間可能是 → / -> / = / —）
      const ports = []; const pr = /(?:^|[^A-Z0-9])([A-Z0-9]{3})(?=[^A-Z0-9]|$)/g;
      while ((m = pr.exec(rest)) && ports.length < 2) { const c = fixCode(m[1], window.AIRPORTS); if (c && !ports.includes(c)) ports.push(c); }
      let date = '';
      for (const t of near) { const d = findDates(t, year); if (d.length) { date = d[0].date; break; } }
      const times = []; near.forEach((t) => findTimes(t).forEach((x) => times.length < 2 && times.push(x.time)));
      let fromCity = '', toCity = '';
      const cl = lines.slice(li + 1, li + 3).find((x) => /\S\s*to\s+\S/i.test(x) && !/\d{1,2}:\d{2}/.test(x));
      if (cl) { const c = cl.replace(/^[^A-Za-z]*(?:[A-Za-z]{1,2}[^A-Za-z]+)?/, '').match(/^(.+?)\s*\bto\s+(.+)$/i) || cl.match(/^.*?([A-Z][a-z]+(?:\s[A-Z][a-z]+)*)\s*to\s+(.+)$/); if (c) { fromCity = c[1].trim(); toCity = c[2].trim(); } }
      // 延誤清單（例：「CA 428  1h 2m  HKG-CTU  Dec 15, 2008」）：航班編號後面緊接的時長，
      // 這種一列就是完整一筆 → 日期、航線都要在同一列，捲動時被切到一半的列就不算
      const dm = rest.match(/^\s*(?:(\d{1,2})\s?H\s*)?(\d{1,2})\s?(?:M|RN|MIN)\b/) || rest.match(/^\s*(\d{1,2})\s?H\b()/);
      if (dm) {
        const d = /\b(19|20)\d{2}\b/.test(rest) ? findDates(rest, year)[0] : null;
        if (!d) return;
        out.push({ number: `${fl.code} ${fl.num}`, airline: fl.code, date: d.date, from: ports[0] || '', to: ports[1] || '', depTime: '', arrTime: '', fromCity: '', toCity: '', delay: (+dm[1] || 0) * 60 + (+dm[2] || 0) });
        return;
      }
      if (!ports.length && !date && !times.length) return; // 只有像航班編號的字，不算
      out.push({ number: `${fl.code} ${fl.num}`, airline: fl.code, date, from: ports[0] || '', to: ports[1] || '', depTime: times[0] || '', arrTime: times[1] || '', fromCity, toCity });
    });
    // 這一格是延誤清單 → 其他沒讀到延誤的列多半是被切到的，不要
    return out.some((f) => f.delay != null) ? out.filter((f) => f.delay != null) : out;
  }
  // 灰色小字在原圖上讀不到 → 轉成黑白（深色模式的截圖先反白）
  function binarize(ctx, w, h) {
    const img = ctx.getImageData(0, 0, w, h), d = img.data; let sum = 0;
    for (let i = 0; i < d.length; i += 16) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const inv = sum / (d.length / 16) < 110;
    for (let i = 0; i < d.length; i += 4) {
      let v = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; if (inv) v = 255 - v;
      d[i] = d[i + 1] = d[i + 2] = v < 215 ? 0 : 255;
    }
    ctx.putImageData(img, 0, 0);
  }

  // 錄影/截圖 → OCR → 航班候選清單
  async function scanFlights(files, onProgress) {
    onProgress && onProgress('載入文字辨識引擎…', 0);
    await loadScript(CDN.tesseract);
    const worker = await Tesseract.createWorker('eng');
    const found = {}; const year = new Date().getFullYear();
    const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const tiny = document.createElement('canvas'); tiny.width = 24; tiny.height = 48; const tctx = tiny.getContext('2d', { willReadFrequently: true });
    let lastSig = null;
    const sig = () => { tctx.drawImage(canvas, 0, 0, 24, 48); return tctx.getImageData(0, 0, 24, 48).data; };
    const changed = (a) => { if (!lastSig) return true; let d = 0; for (let i = 0; i < a.length; i += 4) d += Math.abs(a[i] - lastSig[i]); return d / (a.length / 4) > 6; };
    const add = (list) => list.forEach((f) => {
      const key = f.number.replace(/\s/g, '') + '|' + f.date;
      const prev = found[key] || (!f.date && Object.values(found).find((x) => x.number === f.number));
      if (!prev) { if (f.date || !Object.values(found).some((x) => x.number === f.number)) { f.seen = 1; found[key] = f; } }
      else { prev.seen = (prev.seen || 1) + 1; }
      if (prev) ['date', 'from', 'to', 'depTime', 'arrTime', 'fromCity', 'toCity'].forEach((k) => { if (!prev[k] && f[k]) prev[k] = f[k]; });
      if (prev && f.delay != null) { prev.dv = prev.dv || {}; prev.dv[f.delay] = (prev.dv[f.delay] || 0) + 1; }
      if (!prev && f.delay != null) { f.dv = { [f.delay]: 1 }; }
    });
    async function ocr(src, w, h) {
      const s = sig(); if (!changed(s)) return; lastSig = s;
      binarize(ctx, canvas.width, canvas.height);
      const { data } = await worker.recognize(canvas);
      if (window.__ocrLog) window.__ocrLog.push(data.text);
      let list = parseFlightLines(data.text, year);
      if (!list.length) list = parseFlightText(data.text, year);
      if (!list.length) { // 黑白化反而讀不到（例如彩色登機證）→ 用原圖再試一次
        drawSource(src, w, h);
        const r2 = await worker.recognize(canvas);
        list = parseFlightLines(r2.data.text, year); if (!list.length) list = parseFlightText(r2.data.text, year);
      }
      add(list);
    }
    function drawSource(src, w, h) {
      // 寬度放大到約 1400px，小字比較讀得到
      const scale = Math.min(2, 1400 / w, 2600 / h);
      canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
      ctx.filter = 'grayscale(1)';
      ctx.drawImage(src, 0, 0, canvas.width, canvas.height);
      ctx.filter = 'none';
    }
    for (let fi = 0; fi < files.length; fi++) {
      const file = files[fi]; const url = URL.createObjectURL(file);
      if (file.type.startsWith('image/')) {
        const img = new Image(); img.src = url; await img.decode();
        drawSource(img, img.naturalWidth, img.naturalHeight); lastSig = null;
        onProgress && onProgress(`辨識圖片 ${fi + 1}/${files.length}・已找到 ${Object.keys(found).length} 班`, fi / files.length);
        await ocr(img, img.naturalWidth, img.naturalHeight);
      } else {
        const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
        await new Promise((res, rej) => { v.onloadedmetadata = res; v.onerror = () => rej(new Error('無法讀取影片')); });
        try { await v.play(); v.pause(); } catch (e) { /* iOS 需要先播放一下 */ }
        const dur = v.duration || 1; const step = Math.max(0.6, dur / 80);
        for (let t = 0; t < dur; t += step) {
          v.currentTime = Math.min(t, dur - 0.05);
          await new Promise((res) => { const h = () => { v.removeEventListener('seeked', h); res(); }; v.addEventListener('seeked', h); setTimeout(res, 1500); });
          drawSource(v, v.videoWidth, v.videoHeight);
          onProgress && onProgress(`辨識影片 ${fi + 1}/${files.length}：${Math.round(t)}/${Math.round(dur)} 秒・已找到 ${Object.keys(found).length} 班`, ((fi + t / dur) / files.length));
          await ocr(v, v.videoWidth, v.videoHeight);
        }
      }
      URL.revokeObjectURL(url);
    }
    await worker.terminate();
    // 錄影時同一班偶爾會有一格讀錯號碼（JX 306 → JX 3086）：同航空、同日期、同航線只留出現最多次的
    const groups = {};
    Object.values(found).forEach((f) => { const g = f.date && f.from && f.to ? `${f.delay != null ? '' : f.airline}|${f.date}|${f.from}|${f.to}` : Math.random(); (groups[g] = groups[g] || []).push(f); });
    const list = Object.values(groups).map((g) => g.sort((a, b) => (b.seen || 1) - (a.seen || 1) || a.number.length - b.number.length)[0]);
    list.forEach((f) => { delete f.seen; if (f.dv) f.delay = +Object.entries(f.dv).sort((a, b) => b[1] - a[1])[0][0]; delete f.dv; if (f.delay == null) delete f.delay; });
    return list.sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  window.Importer = { readFile, parseText, parseRows, mergeIntoTrip, extractCosts, detectTransport, parseFlightText, parseFlightLines, scanFlights, loadScript, parseOcrPages, wordsFromOcr };
})();
