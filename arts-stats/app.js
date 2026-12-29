/* 藝文網活動統計報表產生器 */
(function () {
  'use strict';
  var C = window.ArtsClassify;
  var LS_KEY = 'artsStats.v3';
  var PAIRS = [['坪林分館', '太平分館']];
  var GROUP_ORDER = ['culture', 'library', 'agency', 'district', 'reporter', 'other'];

  // ── 狀態 ───────────────────────────────────────────────
  var CALC_VERSION = 5;      // 算法改版時加 1，舊的計算結果就會作廢
  var state = loadState();
  // 原始資料存在本機瀏覽器（見 saveRaw），不會上傳
  var rawCurrent = null;     // 今年

  function todayRoc() {
    var d = new Date();
    return (d.getFullYear() - 1911) + '.' + (d.getMonth() + 1) + '.' + d.getDate();
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function defaultState() {
    return {
      settings: { year: 115, periodStart: '2026-11-01', periodEnd: '2026-11-30', period: '11月', made: todayRoc(), highlight: false, threshold: 50, format: 'meeting' },
      current: null,
      baseline: clone(window.ARTS_BASELINE_PRESET),
      mapping: {},
      returns: null,       // 退回清單只留在這次開啟的頁面，不存檔
      history: {},
      customUnits: [],     // 新增的統計單位：[{ name, group, keywords:[] }]         // 以前年度：{ 西元年: { fileName, used, byRep:{申報人員:{日序:筆數}} } }
      hiddenUnits: [],     // 刪減的統計單位名稱（活動改算到「其他」）
      retTitle: '',
      retMax: 0
    };
  }
  function loadState() {
    var s = defaultState();
    try {
      var saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (saved) {
        s.settings = Object.assign(s.settings, saved.settings || {});
        s.settings.made = todayRoc();   // 製表日期一律預設為打開網頁的這天
        // 舊版算法留下的數字（例如把「退回(已鎖定)」算成退回）不再沿用，要重新載入原始資料
        if (saved.current && (saved.current.source !== 'raw' || saved.current.calc === CALC_VERSION)) s.current = saved.current;
        if (saved.baseline) s.baseline = saved.baseline;
        if (saved.mapping) s.mapping = saved.mapping;
        if (saved.history) s.history = saved.history;
        if (saved.customUnits) s.customUnits = saved.customUnits;
        if (saved.hiddenUnits) s.hiddenUnits = saved.hiddenUnits;
        if (saved.retTitle) s.retTitle = saved.retTitle;
        if (saved.retMax) s.retMax = saved.retMax;
        // 舊名稱改成新名稱（例如 東勢分館 → 東勢許良宇圖書館）
        ['same', 'total'].forEach(function (k) {
          var o = s.baseline[k] || {}, n = {};
          Object.keys(o).forEach(function (key) { n[key.indexOf('+') >= 0 ? key : C.canon(key)] = o[key]; });
          s.baseline[k] = n;
        });
      }
    } catch (e) { /* 壞掉就用預設 */ }
    return s;
  }
  // 原始資料存在這台電腦的瀏覽器裡（不會上傳），重新開網頁後改日期不用再上傳
  var RAW_KEY = 'artsStats.raw.v1';
  function packRaw(r) {
    return r && { fileName: r.fileName, year: r.year, years: r.years, statusValues: r.statusValues, hasStatus: r.hasStatus,
      recs: r.recs.map(function (x) { return [x.rep, x.code, x.name, x.declare ? +x.declare : null, x.year, x.status, x.start]; }) };
  }
  function unpackRaw(o) {
    if (!o) return null;
    o.recs = o.recs.map(function (a, i) { return { rep: a[0], code: a[1], name: a[2], declare: a[3] == null ? null : new Date(a[3]), year: a[4], status: a[5], start: a[6] == null ? null : a[6], order: i }; });
    return o;
  }
  function saveRaw() {
    try { localStorage.setItem(RAW_KEY, JSON.stringify({ cur: packRaw(rawCurrent) })); }
    catch (e) { try { localStorage.removeItem(RAW_KEY); } catch (e2) { /* 略過 */ } }
  }
  function loadRaw() {
    try {
      var o = JSON.parse(localStorage.getItem(RAW_KEY) || 'null');
      if (o) {
        rawCurrent = unpackRaw(o.cur);
        // 舊版存的「去年原始資料」轉成年度資料
        var last = unpackRaw(o.last);
        if (last && last.year && !state.history[last.year]) state.history[last.year] = histFromRaw(last);
      }
    } catch (e) { rawCurrent = null; }
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state, function (k, v) { return k === 'returns' ? undefined : v; })); } catch (e) { /* 空間不足時略過 */ }
  }

  // ── 小工具 ─────────────────────────────────────────────
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(v) {
    if (v == null || v === '') return 0;
    if (typeof v === 'number') return v;
    var n = parseFloat(String(v).replace(/,/g, ''));
    return isNaN(n) ? 0 : n;
  }
  function fmt(n) { return n == null || n === '' ? '-' : Number(n).toLocaleString('en-US'); }
  function ratio(a, b) { return b == null || !b || a == null ? null : a / b * 100; }
  function pctText(v, dec) { return v == null ? '-' : v.toFixed(dec || 0) + '%'; }
  function normSheet(n) { return String(n).replace(/\s+/g, '').replace(/二/g, '2').replace(/[－—–]/g, '-'); }
  function readFile(file) {
    return new Promise(function (ok, fail) {
      var fr = new FileReader();
      fr.onload = function () { ok(fr.result); };
      fr.onerror = fail;
      fr.readAsArrayBuffer(file);
    });
  }
  function readWorkbook(file) {
    return readFile(file).then(function (buf) { return XLSX.read(buf, { type: 'array', cellDates: true }); });
  }
  function setStatus(id, cls, html) { setBox(id, note(cls || 'ok', html)); }

  // ── 讀「統計表.xlsx」───────────────────────────────────
  function findSheet(wb, key) {
    for (var i = 0; i < wb.SheetNames.length; i++) {
      var n = normSheet(wb.SheetNames[i]);
      if (n.indexOf(key) === 0 && !/^\d/.test(n.slice(key.length))) return wb.Sheets[wb.SheetNames[i]];
    }
    return null;
  }
  function readTable(ws) {
    var aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, raw: true });
    var hi = 0;
    while (hi < aoa.length && !(aoa[hi] || []).some(function (h) { return h && /數量|機關|圖書館|區公所/.test(String(h)); })) hi++;
    var head = (aoa[hi] || []).map(function (h) { return h == null ? '' : String(h).replace(/\s+/g, ''); });
    function col(test) { for (var i = 0; i < head.length; i++) if (test(head[i])) return i; return -1; }
    var idx = {
      name: col(function (h) { return /^(機關|圖書館|區公所|申報單位|本市|單位)$/.test(h); }),
      apply: col(function (h) { return h.indexOf('申報') >= 0 && h.indexOf('單位') < 0; }),
      ret: col(function (h) { return h.indexOf('退回') >= 0 && h.indexOf('率') < 0; }),
      pend: col(function (h) { return h.indexOf('待審核') >= 0; }),
      pass: col(function (h) { return h.indexOf('通過') >= 0 && !/當年度|上年度|累計|率/.test(h); }),
      cum: col(function (h) { return /當年度|累計/.test(h); })
    };
    if (idx.name < 0) idx.name = 1;
    var rows = [], total = null;
    for (var r = hi + 1; r < aoa.length; r++) {
      var a = aoa[r] || [];
      var name = a[idx.name];
      if (name == null || String(name).trim() === '') continue;
      var o = {
        name: C.canon(name),
        apply: idx.apply >= 0 ? num(a[idx.apply]) : 0,
        ret: idx.ret >= 0 ? num(a[idx.ret]) : 0,
        pend: idx.pend >= 0 ? num(a[idx.pend]) : 0,
        pass: idx.pass >= 0 ? num(a[idx.pass]) : 0,
        cum: idx.cum >= 0 ? num(a[idx.cum]) : 0
      };
      if (/總計|合計|小計/.test(o.name)) total = o; else rows.push(o);
    }
    return { rows: rows, total: total };
  }
  function sumRows(rows) {
    var t = { apply: 0, ret: 0, pend: 0, pass: 0, cum: 0, next: 0 };
    rows.forEach(function (r) { ['apply', 'ret', 'pend', 'pass', 'cum', 'next'].forEach(function (k) { t[k] += r[k] || 0; }); });
    return t;
  }
  function parseStatWorkbook(wb) {
    var groups = { culture: [], library: [], agency: [], district: [], reporter: [], other: [] };
    var warnings = [], found = [];
    var map = { '表2-1': 'culture', '表2-2': 'library', '表2-3': 'agency', '表2-4': 'district' };
    Object.keys(map).forEach(function (k) {
      var ws = findSheet(wb, k);
      if (!ws) return;
      found.push(k);
      var t = readTable(ws);
      groups[map[k]] = t.rows;
      checkTotal(k, t);
    });
    var ws5 = findSheet(wb, '表2-5');
    if (ws5) {
      found.push('表2-5');
      var t5 = readTable(ws5);
      t5.rows.forEach(function (r) { (r.name.indexOf('通訊員') >= 0 ? groups.reporter : groups.other).push(r); });
      groups.reporter.forEach(function (r) { r.name = '通訊員'; });
    }
    var groupRows = {};
    var ws1 = findSheet(wb, '表1');
    if (ws1) {
      found.push('表1');
      readTable(ws1).rows.forEach(function (r) {
        var g = /文化局/.test(r.name) ? 'culture' : /圖書館/.test(r.name) ? 'library' : /一級/.test(r.name) ? 'agency' :
          /區公所/.test(r.name) ? 'district' : /通訊員/.test(r.name) ? 'reporter' : /其他/.test(r.name) ? 'other' : null;
        if (g) groupRows[g] = r;
      });
    }
    GROUP_ORDER.forEach(function (g) {
      var s = sumRows(groups[g]);
      if (!groupRows[g]) { groupRows[g] = s; return; }
      if (groups[g].length && ['apply', 'ret', 'pend', 'pass', 'cum'].some(function (k) { return s[k] !== groupRows[g][k]; }))
        warnings.push('表1「' + C.GROUPS[g].title + '」與明細加總不一致（以明細加總為準）');
      if (groups[g].length) groupRows[g] = s;
    });
    var city = null, ws0 = findSheet(wb, '表0');
    if (ws0) { found.push('表0'); var t0 = readTable(ws0); if (t0.rows[0]) city = { pass: t0.rows[0].pass, cum: t0.rows[0].cum }; }
    var all = sumRows(GROUP_ORDER.map(function (g) { return groupRows[g]; }));
    if (!city) city = { pass: all.pass, cum: all.cum };
    else if (city.pass !== all.pass || city.cum !== all.cum) warnings.push('表0 臺中合計（' + city.pass + '／' + city.cum + '）與各表加總（' + all.pass + '／' + all.cum + '）不一致');
    return { groups: groups, groupRows: groupRows, city: city, warnings: warnings, found: found };

    function checkTotal(k, t) {
      if (!t.total) return;
      var s = sumRows(t.rows);
      if (s.pass !== t.total.pass || s.cum !== t.total.cum) warnings.push(k + ' 的「總計」列與明細加總不一致');
    }
  }

  // ── 基準資料 ───────────────────────────────────────────
  function pairOf(name) {
    for (var i = 0; i < PAIRS.length; i++) if (PAIRS[i].indexOf(name) >= 0) return PAIRS[i];
    return null;
  }
  function pairKey(p) { return p.join('+'); }
  function sameOf(name) { var v = state.baseline.same[name]; return v == null ? null : v; }
  function totalOf(name) {
    var p = pairOf(name);
    if (p && state.baseline.total[pairKey(p)] != null) return state.baseline.total[pairKey(p)];
    var v = state.baseline.total[name];
    return v == null ? null : v;
  }
  function sumSame(names) {
    var s = 0, any = false;
    names.forEach(function (n) { var v = sameOf(n); if (v != null) { s += v; any = true; } });
    return any ? s : null;
  }
  function sumTotal(names) {
    var s = 0, any = false, used = {};
    names.forEach(function (n) {
      var p = pairOf(n), key = p && state.baseline.total[pairKey(p)] != null ? pairKey(p) : n;
      if (used[key]) return;
      used[key] = true;
      var v = state.baseline.total[key];
      if (v != null) { s += v; any = true; }
    });
    return any ? s : null;
  }

  /** 某組要列出的單位：本期檔案中的單位 ＋ 去年有數字但本期沒出現的單位 */
  function unitsOf(g) {
    var cur = state.current ? state.current.groups[g] : [];
    var names = cur.map(function (r) { return r.name; });
    var std = C.GROUPS[g].units;
    var extra = [];
    std.forEach(function (n) {
      if (names.indexOf(n) >= 0) return;
      var p = pairOf(n);
      if (sameOf(n) || state.baseline.total[n] || (p && names.indexOf(p[0] === n ? p[1] : p[0]) >= 0)) extra.push(n);
    });
    Object.keys(state.baseline.same).concat(Object.keys(state.baseline.total)).forEach(function (n) {
      if (n.indexOf('+') >= 0 || names.indexOf(n) >= 0 || extra.indexOf(n) >= 0 || std.indexOf(n) >= 0) return;
      if (C.groupOf(n) === g && (sameOf(n) || state.baseline.total[n])) extra.push(n);
    });
    // 依標準順序插入，標準清單外的放最後
    var all = names.concat(extra);
    var rank = function (n) { var i = std.indexOf(n); return i < 0 ? 1e6 : i; };
    if (!cur.length) all.sort(function (a, b) { return rank(a) - rank(b); });
    else extra.forEach(function (n) { all.splice(all.indexOf(n), 1); insertByRank(all, n, rank); });
    var curMap = {};
    cur.forEach(function (r) { curMap[r.name] = r; });
    return all.map(function (n) { return curMap[n] || { name: n, apply: 0, ret: 0, pend: 0, pass: 0, cum: 0, next: 0, missing: true }; });
  }
  function insertByRank(arr, n, rank) {
    var r = rank(n);
    for (var i = 0; i < arr.length; i++) if (rank(arr[i]) > r) { arr.splice(i, 0, n); return; }
    arr.push(n);
  }
  function groupSummary(g) {
    var rows = unitsOf(g);
    var base = state.current ? state.current.groupRows[g] : sumRows(rows);
    var names = rows.map(function (r) { return r.name; });
    return Object.assign({}, base, { same: sumSame(names), total: sumTotal(names) });
  }

  // ── 報表模型 ───────────────────────────────────────────
  // 每張表：{ id, sheet, title, center, date, head:[[cell]], body:[[cell]], notes:[] }
  // cell：{ v 顯示值, x 匯出值, c class, cs colspan, rs rowspan }
  function T(v, c, extra) { return Object.assign({ v: v, c: c || '' }, extra || {}); }
  function N(n, c, extra) { return Object.assign({ v: fmt(n), x: n == null ? '-' : n, c: c || '' }, extra || {}); }
  function P(a, b, dec, c, extra) {
    var r = ratio(a, b);
    var low = state.settings.highlight && r != null && r < num(state.settings.threshold) ? ' low' : '';
    return Object.assign({ v: pctText(r, dec), x: r == null ? '-' : r / 100, z: dec ? '0.0%' : '0%', c: (c || '') + low }, extra || {});
  }
  /** 退回數量＋退回率：數字、百分比各自靠右對齊；沒有申報時百分比顯示「—」 */
  function retRate(r) {
    var rate = r.apply ? Math.round(r.ret / r.apply * 100) + '%' : '—';
    return { v: fmt(r.ret) + ' (' + rate + ')', x: fmt(r.ret) + ' (' + rate + ')', c: 'ret rr',
      h: '<span class="rn">' + fmt(r.ret) + '</span><span class="rp">' + rate + '</span>' };
  }
  function R(r, withRate) {
    if (!withRate) return N(r.ret, 'ret');
    return retRate(r);
  }

  function labels() {
    var s = state.settings, y = num(s.year), prev = state.baseline.prevYear || (y - 1);
    var end = isoToDate(s.periodEnd), cutoff = end ? rocOf(end, y) : '';
    return {
      y: y, prev: prev, period: s.period || '本期', cutoff: cutoff, made: s.made || '', start: y + '.1.1',
      month: end ? end.getMonth() + 1 : '',
      cumH: '累計至' + cutoff + '活動統計通過數',
      sameH: prev + '年同期活動統計通過數',
      pctSameH: '與同期活動通過數之百分比',
      totalH: prev + '年度活動總數',
      pctTotalH: '與' + prev + '年度通過數之百分比'
    };
  }
  function statHead(L, firstCols, tail) {
    var h1 = firstCols.map(function (t) { return T(t, '', { rs: 2 }); })
      .concat([T(L.period + '申報活動數量統計', '', { cs: 4 }), T(L.cumH, 'wh', { rs: 2 }), T(L.sameH, 'wh', { rs: 2 }),
        T(L.pctSameH, 'wh', { rs: 2 }), T(L.totalH, 'wh', { rs: 2 })])
      .concat((tail || []).map(function (t) { return T(t, t === '備註' ? '' : 'wh', { rs: 2 }); }));
    var h2 = [T('申報數量'), T('退回數量'), T('待審核數量'), T('通過數量', 'pass')];
    return [h1, h2];
  }
  function statCells(r, same, total, opt) {
    opt = opt || {};
    var cells = [N(r.apply), R(r, opt.rate), N(r.pend), N(r.pass), N(r.cum, opt.noCum ? '' : 'cum'), N(same, opt.noCum ? '' : 'prev'),
      P(r.cum, same, opt.dec, opt.noCum ? '' : 'ratio')];
    if (opt.totalCell === 'skip') { /* 被合併 */ } else cells.push(Object.assign(N(total, opt.noCum ? '' : 'cum'), opt.totalCell || {}));
    return cells;
  }

  function buildModels() {
    var L = labels(), models = [];
    var gs = {};
    GROUP_ORDER.forEach(function (g) { gs[g] = groupSummary(g); });
    var city = state.current ? state.current.city : { pass: 0, cum: 0 };
    var allSame = sumSame([].concat.apply([], GROUP_ORDER.map(function (g) { return unitsOf(g).map(function (r) { return r.name; }); })));

    // 表一
    models.push({
      id: 't1', sheet: '表一、表二', cls: 't1', joinNext: true,
      title: '【表一】' + L.y + '年度至' + L.month + '月底臺中市藝文活動統計表', date: L.made,
      head: [[T('本市'), T(L.cumH, 'wh'), T(L.period + '份新增活動通過數', 'wh'), T(L.sameH, 'wh'), T(L.pctSameH, 'wh')]],
      body: [[T('臺中', 'name c'), N(city.cum), N(city.pass, 'c'), N(allSame), P(city.cum, allSame, 0)]],
      notes: ['註：篩選時間' + L.start + '起至' + L.cutoff]
    });

    // 表二
    var rem = { culture: '另詳表二-1', library: '另詳表二-2', agency: '另詳表二-3', district: '另詳表二-4', reporter: '另詳表二-5', other: '另詳表二-5' };
    var b2 = [];
    var top4 = ['culture', 'library', 'agency', 'district'], last2 = ['reporter', 'other'];
    top4.forEach(function (g, i) {
      b2.push([T(i + 1, 'no'), T(C.GROUPS[g].title, 'name')].concat(statCells(gs[g], gs[g].same, gs[g].total, { rate: true, dec: 1 }), [T(rem[g], 'remark')]));
    });
    var sub = combine(top4.map(function (g) { return gs[g]; }));
    b2.push([T('小計', 'label', { cs: 2 })].concat(statCells(sub, sub.same, sub.total, { dec: 1, noCum: true }), [T('')]));
    last2.forEach(function (g, i) {
      b2.push([T(i + 5, 'no'), T(C.GROUPS[g].title, 'name')].concat(statCells(gs[g], gs[g].same, gs[g].total, { dec: 1 }), [T(rem[g], 'remark')]));
    });
    var tot = combine(GROUP_ORDER.map(function (g) { return gs[g]; }));
    b2.push([T('總計', 'label', { cs: 2 })].concat(statCells(tot, tot.same, tot.total, { dec: 1, noCum: true }), [T('')]));
    markRows(b2, [4], 'sub'); markRows(b2, [7], 'total');
    models.push({
      id: 't2', sheet: '表二', title: '【表二】' + L.y + '年度臺中市藝文網活動統計表', center: true, date: L.made,
      head: statHead(L, ['序號', '機關'], ['備註']), body: b2,
      notes: [{ t: '註：因文化部通訊員提供資料具時間落差，故本表係提供本府機關參考，非最終數據', c: 'pink' }]
    });

    // 表二-1、表二-2
    models.push(unitTable('t21', '表二-1', '【表二-1】' + L.y + '年度文化局各單位(含文資處、中美館)藝文網活動統計表', 'culture', '機關', L));
    models.push(unitTable('t22', '表二-2', '【表二-2】' + L.y + '年度市立圖書館藝文網活動統計表', 'library', '圖書館', L,
      ['註：豐原/南嵩分館、大里/大新/德芳分館合併計算']));

    // 表二-3 一級機關
    var aRows = unitsOf('agency'), b3 = [], numOf = {}, nextNo = 21;
    C.AGENCY.forEach(function (a) { numOf[a[1]] = a[0]; });
    aRows.forEach(function (r) { if (numOf[r.name] == null) numOf[r.name] = nextNo++; });
    var i3 = 0;
    while (i3 < aRows.length) {
      var no = numOf[aRows[i3].name], j = i3;
      while (j < aRows.length && numOf[aRows[j].name] === no) j++;
      for (var k = i3; k < j; k++) {
        var r = aRows[k], tv = totalOf(r.name);
        var row = (k === i3 ? [T(no, 'no', { rs: j - i3 })] : []).concat([T(r.name, 'name')], statCells(r, sameOf(r.name), tv), [P(r.cum, tv, 0, 'ratio')]);
        b3.push(row);
      }
      i3 = j;
    }
    var aSub = gs.agency;
    b3.push(markRow([T('小計', 'label', { cs: 2 })].concat(statCells(aSub, aSub.same, aSub.total, { noCum: true }), [P(aSub.cum, aSub.total, 0)]), 'sub'));
    var cl = [gs.culture, gs.library];
    [['culture', '文化局+文資處+中美館'], ['library', '市立圖書館']].forEach(function (x, idx) {
      var gsum = gs[x[0]];
      b3.push((idx === 0 ? [T(nextNo, 'no', { rs: 2 })] : []).concat([T(x[1], 'name')], statCells(gsum, gsum.same, gsum.total), [P(gsum.cum, gsum.total, 0, 'ratio')]));
    });
    var clSum = combine(cl);
    b3.push(markRow([T('小計', 'label', { cs: 2 })].concat(statCells(clSum, clSum.same, clSum.total, { noCum: true }), [P(clSum.cum, clSum.total, 0)]), 'sub'));
    var a3 = combine([gs.agency, gs.culture, gs.library]);
    b3.push(markRow([T('總計', 'label', { cs: 2 })].concat(statCells(a3, a3.same, a3.total, { noCum: true }), [P(a3.cum, a3.total, 0)]), 'total orange'));
    models.push({
      id: 't23', sheet: '表二-3', title: '【表二-3】' + L.y + '年度一級機關藝文網活動統計表', center: true, date: L.made,
      head: statHead(L, ['編號', '機關'], [L.pctTotalH]), body: b3, notes: []
    });

    // 表二-4 區公所
    var dRows = unitsOf('district'), b4 = [];
    dRows.forEach(function (r, i) {
      var tv = totalOf(r.name);
      b4.push([T(i + 1, 'no'), T(r.name, 'name')].concat(statCells(r, sameOf(r.name), tv), [P(r.cum, tv, 0, 'ratio')]));
    });
    var dSum = gs.district;
    b4.push(markRow([T('總計', 'label', { cs: 2 })].concat(statCells(dSum, dSum.same, dSum.total, { noCum: true }), [P(dSum.cum, dSum.total, 0)]), 'total'));
    models.push({
      id: 't24', sheet: '表二-4', title: '【表二-4】' + L.y + '年度區公所藝文網活動統計表', center: true, date: L.made,
      head: statHead(L, ['序號', '區公所'], [L.pctTotalH]), body: b4, notes: []
    });

    // 表二-5 通訊員及其他
    var b5 = [];
    unitsOf('reporter').concat(unitsOf('other')).forEach(function (r, i) {
      b5.push([T(i + 1, 'no'), T(r.name, 'name')].concat(statCells(r, sameOf(r.name), totalOf(r.name))));
    });
    models.push({
      id: 't25', sheet: '表二-5', title: '【表二-5】' + L.y + '年度通訊員及其他藝文網活動統計表', date: L.made,
      head: statHead(L, ['序號', '申報單位']), body: b5, notes: []
    });
    return models;
  }

  // ── 開會資料格式（申報情形＋年度統計＋明年度預報）──────
  function buildMeetingModels() {
    var L = labels(), y = L.y, prev = L.prev, nextY = y + 1, M = L.period;
    var hasNext = !!(state.current && state.current.hasNext);
    var sub = '統計月份：' + y + '年' + M + '｜資料截至' + L.cutoff + '｜製表日期：' + L.made;
    var gs = {};
    GROUP_ORDER.forEach(function (g) { gs[g] = groupSummary(g); });
    function nx(r) { return hasNext ? N(r.next || 0) : T('-'); }
    function retCell(r) { return retRate(r); }
    function head(first) {
      var h1 = first.map(function (t) { return T(t, '', { rs: 2 }); })
        .concat([T(M + '申報情形', '', { cs: 4 }), T(y + '年度統計', '', { cs: 3 }), T(nextY + '年度預報通過數', 'wh', { rs: 2 })]);
      return [h1, [T('申報'), T('退回數量'), T('待審'), T('通過', 'pass'), T('累計通過'), T(prev + '年全年'), T('全年比')]];
    }
    function cells(r, total, opt) {
      opt = opt || {};
      var c = [N(r.apply), retCell(r), N(r.pend), N(r.pass), N(r.cum, 'cum')];
      if (opt.skipTotal) { /* 合併 */ } else {
        c.push(Object.assign(N(total, 'prev'), opt.span ? { rs: 2 } : {}));
        c.push(Object.assign(P(opt.pairCum != null ? opt.pairCum : r.cum, total, 0, 'ratio'), opt.span ? { rs: 2 } : {}));
      }
      c.push(nx(r));
      return c;
    }
    function unitRows(g, numbered) {
      var rows = unitsOf(g), body = [];
      rows.forEach(function (r, i) {
        var p = pairOf(r.name), opt = {};
        if (p && state.baseline.total[pairKey(p)] != null) {
          var other = p[0] === r.name ? p[1] : p[0];
          var oi = rows.findIndex(function (x) { return x.name === other; });
          if (oi === i + 1) { opt.span = true; opt.pairCum = r.cum + rows[oi].cum; }
          else if (oi === i - 1) opt.skipTotal = true;
        }
        body.push((numbered ? [T(i + 1, 'no')] : []).concat([T(r.name, 'name')], cells(r, totalOf(r.name), opt)));
      });
      return body;
    }
    function totalRow(label, r, numbered, cls) {
      return markRow((numbered ? [T(label, 'label', { cs: 2 })] : [T(label, 'name label')]).concat(cells(r, r.total)), cls || 'total');
    }
    var models = [];
    var all = combine(GROUP_ORDER.map(function (g) { return gs[g]; }));

    // 表1
    models.push({
      id: 't1', sheet: '1 總覽', cls: 't1', joinNext: true, title: '【表1】' + y + '年度至' + L.month + '月底臺中市藝文活動統計表', date: '',
      head: [[T('本市'), T(M + '新增通過'), T(y + '年度累計通過'), T(prev + '年度活動總數'), T('去年全年達成比例'), T(nextY + '年度預報累計')]],
      body: [[T('臺中', 'name c'), N(all.pass, 'c'), N(all.cum), N(all.total), P(all.cum, all.total, 1), hasNext ? N(all.next) : T('-')]],
      notes: ['註：' + sub]
    });
    // 表2
    var b2 = [];
    function g2(no, title, r) { return [T(no, 'no'), T(title, 'name'), N(r.apply), N(r.ret, 'ret'), N(r.pend), N(r.pass), N(r.cum, 'cum'), N(r.total, 'prev'), P(r.cum, r.total, 1, 'ratio')]; }
    ['culture', 'library', 'agency', 'district'].forEach(function (g, i) { b2.push(g2(i + 1, C.GROUPS[g].title, gs[g])); });
    var s4 = combine(['culture', 'library', 'agency', 'district'].map(function (g) { return gs[g]; }));
    b2.push(markRow([T('小計', 'label', { cs: 2 })].concat(g2('', '', s4).slice(2)), 'sub'));
    ['reporter', 'other'].forEach(function (g, i) { b2.push(g2(i + 5, C.GROUPS[g].title, gs[g])); });
    b2.push(markRow([T('合計', 'label', { cs: 2 })].concat(g2('', '', all).slice(2)), 'total'));
    models.push({
      id: 't2', sheet: '表2', title: '【表2】' + y + '年度臺中市藝文網活動統計表', center: true, date: '',
      head: [[T('序號'), T('機關'), T('申報數量'), T('退回'), T('待審核'), T('通過', 'pass'), T(y + '年累計'), T(prev + '年全年'), T('全年比')]],
      body: b2, notes: [{ t: '註：因文化部通訊員提供資料具時間落差，故本表係提供本府機關參考，非最終數據', c: 'pink' }]
    });
    // 表2-1
    var b21 = unitRows('culture', false);
    b21.push(totalRow('總計', gs.culture, false));
    models.push({ id: 't21', sheet: '2-1 文化局各單位', title: '【表2-1】' + y + '年度文化局各單位藝文網活動統計表', date: '', head: head(['機關']), body: b21, notes: [] });
    // 表2-2
    var b22 = unitRows('library', true);
    b22.push(totalRow('總計', gs.library, true));
    models.push({ id: 't22', sheet: '2-2 市立圖書館', title: '【表2-2】' + y + '年度市立圖書館藝文網活動統計表', date: '', head: head(['序號', '圖書館']), body: b22,
      notes: ['註：豐原/南嵩分館、大里/大新/德芳分館合併計算；坪林、太平分館' + prev + '年全年合併計算'] });
    // 表2-3
    var b23 = unitRows('agency', true), n = b23.length;
    function grow(no, title, r, cls) { var row = [T(no, 'no'), T(title, 'name')].concat(cells(r, r.total)); return cls ? markRow(row, cls) : row; }
    b23.push(grow(n + 1, '一級機關小計', gs.agency, 'sub'));
    b23.push(grow(n + 2, '文化局＋文資處＋中美館', gs.culture));
    b23.push(grow(n + 3, '市立圖書館', gs.library));
    var cl = combine([gs.culture, gs.library]);
    b23.push(grow(n + 4, '文化局及市圖小計', cl, 'sub'));
    b23.push(totalRow('總計（含文化局及市圖）', combine([gs.agency, gs.culture, gs.library]), true, 'total orange'));
    models.push({ id: 't23', sheet: '2-3 一級機關', title: '【表2-3】' + y + '年度一級機關藝文網活動統計表', date: '', head: head(['序號', '機關']), body: b23, notes: [] });
    // 表2-4
    var b24 = unitRows('district', true);
    b24.push(totalRow('總計', gs.district, true));
    models.push({ id: 't24', sheet: '2-4 區公所', title: '【表2-4】' + y + '年度區公所藝文網活動統計表', date: '', head: head(['序號', '區公所']), body: b24, notes: [] });
    // 表2-5
    var b25 = [[T('通訊員', 'name')].concat(cells(gs.reporter, gs.reporter.total)), [T('其他', 'name')].concat(cells(gs.other, gs.other.total))];
    models.push({ id: 't25', sheet: '2-5 其他', title: '【表2-5】' + y + '年度通訊員及其他藝文網活動統計表', date: '', head: head(['申報類別']), body: b25, notes: [] });
    return models;
  }

  function unitTable(id, sheet, title, g, nameH, L, notes) {
    var rows = unitsOf(g), body = [];
    rows.forEach(function (r, i) {
      var p = pairOf(r.name), totalCell;
      if (p && state.baseline.total[pairKey(p)] != null) {
        var other = p[0] === r.name ? p[1] : p[0];
        var otherIdx = rows.findIndex(function (x) { return x.name === other; });
        if (otherIdx === i + 1) totalCell = { rs: 2 };
        else if (otherIdx === i - 1) totalCell = 'skip';
      }
      body.push([T(i + 1, 'no'), T(r.name, 'name')].concat(statCells(r, sameOf(r.name), totalOf(r.name), { rate: true, totalCell: totalCell })));
    });
    var s = groupSummary(g);
    body.push(markRow([T('總計', 'label', { cs: 2 })].concat(statCells(s, s.same, s.total, { noCum: true, rate: false })), 'total'));
    return { id: id, sheet: sheet, title: title, date: labels().made, head: statHead(L, ['序號', nameH]), body: body, notes: notes || [] };
  }
  function combine(list) {
    var t = sumRows(list);
    var same = 0, total = 0, anyS = false, anyT = false;
    list.forEach(function (x) { if (x.same != null) { same += x.same; anyS = true; } if (x.total != null) { total += x.total; anyT = true; } });
    t.same = anyS ? same : null; t.total = anyT ? total : null;
    return t;
  }
  function markRow(row, cls) { row.rowClass = cls; return row; }
  function markRows(body, idxs, cls) { idxs.forEach(function (i) { if (body[i]) body[i].rowClass = cls; }); }

  // ── 繪製 ───────────────────────────────────────────────
  function cellHtml(tag, c) {
    return '<' + tag + (c.c ? ' class="' + c.c + '"' : '') + (c.cs > 1 ? ' colspan="' + c.cs + '"' : '') +
      (c.rs > 1 ? ' rowspan="' + c.rs + '"' : '') + '>' + (c.h != null ? c.h : esc(c.v)) + '</' + tag + '>';
  }
  function renderReport() {
    var el = $('report');
    var models = allModels();
    if (!models.length) {
      el.innerHTML = '<div class="empty">請先在上方載入今年原始資料或退回案件清單，報表會出現在這裡。</div>';
      $('toolbar').style.display = 'none';
      return;
    }
    $('toolbar').style.display = '';
    var formal = state.settings.format !== 'meeting';
    function inner(m) {
      return '<div class="block" id="' + m.id + '"><h3 class="' + (m.center ? 'center' : '') + '">' + esc(m.title) + '</h3>' +
        (m.date ? '<div class="date">' + esc(m.date) + '</div>' : '') +
        '<table class="rt ' + (m.cls || '') + '"><thead>' +
        m.head.map(function (r) { return '<tr>' + r.map(function (c) { return cellHtml('th', c); }).join('') + '</tr>'; }).join('') +
        '</thead><tbody>' +
        m.body.map(function (r) { return '<tr' + (r.rowClass ? ' class="' + r.rowClass + '"' : '') + '>' + r.map(function (c) { return cellHtml('td', c); }).join('') + '</tr>'; }).join('') +
        '</tbody></table>' +
        m.notes.map(function (n) { return typeof n === 'string' ? '<div class="note">' + esc(n) + '</div>' : '<div class="note ' + n.c + '">' + esc(n.t) + '</div>'; }).join('') +
        '</div>';
    }
    // 單位列跟它的第一筆案件放在同一個 tbody，列印換頁時不會單獨留在上一頁
    function returnsBody(body) {
      var out = '', open = false;
      function tr(r) { return '<tr' + (r.rowClass ? ' class="' + r.rowClass + '"' : '') + '>' + r.map(function (c) { return cellHtml('td', c); }).join('') + '</tr>'; }
      for (var j = 0; j < body.length; j++) {
        var r = body[j];
        if (r.rowClass === 'sec') {
          if (open) out += '</tbody>';
          out += '<tbody class="keep">' + tr(r) + (body[j + 1] && body[j + 1].rowClass !== 'sec' ? tr(body[++j]) : '') + '</tbody><tbody>';
          open = true;
        } else {
          if (!open) { out += '<tbody>'; open = true; }
          out += tr(r);
        }
      }
      return out + (open ? '</tbody>' : '');
    }
    var html = '';
    for (var i = 0; i < models.length; i++) {
      var m = models[i];
      if (m.returns) {
        html += '<div class="sheet returns landscape" id="' + m.id + '"><div class="rtitle">' + esc(m.title) + '</div>' +
          '<table class="rt rtab"><thead>' + m.head.map(function (r) { return '<tr>' + r.map(function (c) { return cellHtml('th', c); }).join('') + '</tr>'; }).join('') +
          '</thead>' + returnsBody(m.body) + '</table></div>';
        continue;
      }
      // 表一與表二放在同一頁
      var group = [m];
      while (models[i].joinNext && models[i + 1] && !models[i + 1].returns) group.push(models[++i]);
      html += '<div class="sheet' + (formal ? '' : ' meeting') + '">' + (formal ? '<div class="attach">附件一</div>' : '') + group.map(inner).join('') + '</div>';
    }
    el.innerHTML = html;
    $('previewHead').lastElementChild.textContent = state.settings.format === 'meeting' ? '開會資料' : '附件一';
    var w = state.current ? state.current.warnings || [] : [];
    var cm = $('checkMsg');
    cm.className = 'check' + (w.length ? ' warn' : '');
    cm.innerHTML = !state.current ? '<span class="muted">載入今年資料後會自動核對各表加總。</span>' :
      icon(w.length ? 'i-alert' : 'i-check', 'lg') + '<span>' + (w.length ? esc(w.join('；')) : '已核對：各表總計與明細加總一致。') + '</span>';
  }

  // ── 退回清單列印分頁（與 Excel 相同邏輯）──────────────
  // 實際量每一列的高度自己分頁：單位列跟第一筆在同一頁；太長的簡述在頁尾切開，下一頁標「（續）」接著印
  function paginateReturns() {
    var sheet = document.querySelector('#report .sheet.returns');
    if (!sheet) return;
    var old = sheet.querySelector('.rpages');
    if (old) old.remove();
    var src = sheet.querySelector('table.rtab'), title = sheet.querySelector('.rtitle');
    if (!src) return;
    var MM = 96 / 25.4, W = Math.floor(277 * MM), H = Math.floor(190 * MM * 0.97);  // A4 橫式，邊界 10mm
    var host = document.createElement('div');
    host.className = 'rpages';
    host.style.cssText = 'position:absolute;left:-30000px;top:0;display:block;width:' + W + 'px';
    document.body.appendChild(host);
    var items = [].map.call(src.tBodies.length ? src.querySelectorAll('tbody tr') : [], function (tr) {
      if (tr.classList.contains('sec')) return { sec: true, html: tr.outerHTML };
      var td = tr.children;
      return { no: td[0].textContent, name: td[1].textContent, desc: td[2].textContent, reason: td[3].textContent };
    });
    var page, tbody, hasRow, pages = [];
    function newPage() {
      page = document.createElement('div');
      page.className = 'rpage';
      page.innerHTML = (pages.length ? '' : title.outerHTML) + '<table class="rt rtab">' + src.tHead.outerHTML + '<tbody></tbody></table>';
      host.appendChild(page); pages.push(page);
      tbody = page.querySelector('tbody'); hasRow = false;
    }
    function fits() { return page.offsetHeight <= H; }
    function caseRow(it, first, desc) {
      var tr = document.createElement('tr');
      [['no', first ? it.no : ''], ['rname', first ? it.name : '（續）'], ['desc', desc], ['reason', first ? it.reason : '']].forEach(function (c) {
        var td = document.createElement('td'); td.className = c[0]; td.textContent = c[1]; tr.appendChild(td);
      });
      return tr;
    }
    // 在目前頁放入這筆（可能切開）；回傳剩下沒放的簡述，null 表示放完
    function place(it, first, desc, minChars) {
      var tr = caseRow(it, first, desc);
      tbody.appendChild(tr);
      if (fits()) { hasRow = true; return null; }
      // 找最多能放幾個字
      var lo = 0, hi = desc.length, td = tr.children[2];
      while (lo < hi) {
        var mid = Math.ceil((lo + hi) / 2);
        td.textContent = desc.slice(0, mid);
        if (fits()) lo = mid; else hi = mid - 1;
      }
      // 盡量切在換行處
      var cut = desc.lastIndexOf('\n', lo);
      if (cut > lo - 40 && cut > minChars) lo = cut + 1;
      if (lo < minChars || desc.length - lo < 15) { tr.remove(); return false; }
      td.textContent = desc.slice(0, lo).replace(/\n$/, '');
      hasRow = true;
      return desc.slice(lo);
    }
    newPage();
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if (it.sec) {
        tbody.insertAdjacentHTML('beforeend', it.html);
        var secTr = tbody.lastElementChild, nx = items[i + 1];
        if (!fits() && hasRow) { secTr.remove(); newPage(); tbody.appendChild(secTr); }
        if (nx && !nx.sec) {
          var r = place(nx, true, nx.desc, 60);
          if (r === false && hasRow) {            // 第一筆放不下：單位列一起移到下一頁
            secTr.remove(); newPage(); tbody.appendChild(secTr);
            r = place(nx, true, nx.desc, 60);
          }
          i++; it = nx;
          handleRest(it, r);
        }
        continue;
      }
      var r2 = place(it, true, it.desc, 60);
      if (r2 === false) { newPage(); r2 = place(it, true, it.desc, 1); }
      handleRest(it, r2);
    }
    function handleRest(it, rest) {
      while (typeof rest === 'string') {
        newPage();
        var r = place(it, false, rest, 1);
        if (r === false) { tbody.appendChild(caseRow(it, false, rest)); hasRow = true; r = null; }
        rest = r;
      }
    }
    host.style.cssText = '';
    sheet.appendChild(host);
    sheet.classList.add('paged');
  }

  // ── 匯出 Excel ─────────────────────────────────────────
  // ── Excel 樣式（與網頁、PDF 相同配色）────────────────
  var XS = (function () {
    var line = { style: 'thin', color: { rgb: 'CCD7E2' } }, border = { top: line, bottom: line, left: line, right: line };
    var font = 'Microsoft JhengHei';
    function f(rgb) { return { patternType: 'solid', fgColor: { rgb: rgb } }; }
    function st(o) {
      return {
        font: Object.assign({ name: font, sz: 11, color: { rgb: '34465D' } }, o.font || {}),
        fill: o.fill ? f(o.fill) : undefined,
        border: o.noBorder ? undefined : border,
        alignment: Object.assign({ vertical: 'center', wrapText: true }, o.align || {})
      };
    }
    return { st: st };
  })();
  /** 依網頁的 class 決定 Excel 儲存格樣式 */
  function cellStyle(kind, cls, rowCls, returns) {
    var has = function (k) { return (' ' + (cls || '') + ' ').indexOf(' ' + k + ' ') >= 0; };
    var rowHas = function (k) { return (' ' + (rowCls || '') + ' ').indexOf(' ' + k + ' ') >= 0; };
    if (kind === 'title') return XS.st({ noBorder: true, font: { sz: 15, bold: true }, align: { horizontal: cls === 'center' ? 'center' : 'left', wrapText: false } });
    if (kind === 'date') return XS.st({ noBorder: true, font: { sz: 10.5, color: { rgb: '4A5B70' } }, align: { horizontal: cls || 'left', wrapText: false } });
    if (kind === 'note') return XS.st({ noBorder: true, font: { sz: 10, color: { rgb: cls === 'pink' ? 'D6336C' : '34465D' } }, align: { horizontal: 'left', wrapText: false } });
    if (kind === 'head') return XS.st({ fill: '7895B0', font: { bold: true, color: { rgb: 'FFFFFF' } }, align: { horizontal: returns ? 'left' : 'center' } });
    if (kind === 'sub') return XS.st({ fill: 'DCE7F1', font: { bold: true, color: { rgb: '34465D' } }, align: { horizontal: 'center' } });
    // 內容
    var o = { align: { horizontal: 'right' }, font: {} }, fill = null;
    if (returns) { o.align = { horizontal: 'left', vertical: 'center' }; if (has('no')) o.align.horizontal = 'center'; }
    if (has('name')) { fill = 'EDF3F8'; o.align = { horizontal: 'left' }; }
    if (has('no')) { fill = 'EDF3F8'; o.align = { horizontal: 'center' }; }
    if (has('rname')) fill = 'EDF3F8';
    if (has('cum')) fill = 'E4F2ED';
    if (has('prev')) fill = 'EDF0F4';
    if (has('ratio')) fill = 'E9EDF6';
    if (has('c') || has('label')) o.align = { horizontal: 'center' };
    if (has('remark')) o.align = { horizontal: 'left' };
    if (rowHas('sub')) { fill = 'E0E8F0'; o.font.bold = true; }
    if (rowHas('total')) { fill = 'C7E0DA'; o.font.bold = true; }
    if (rowHas('sec')) { fill = 'DCE7F1'; o.font.bold = true; }
    if (has('low')) { fill = 'FDE2E2'; o.font.color = { rgb: 'C0392B' }; o.font.bold = true; }
    o.fill = fill || 'FFFFFF';
    return XS.st(o);
  }
  function textWidth(v) {
    var s = String(v == null ? '' : v), w = 0;
    for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) > 255 ? 2 : 1.1;
    return w;
  }
  /** 一或多張表放進同一張工作表，保留合併儲存格、配色、框線、欄寬 */
  function modelsToSheet(list) {
    var rows = [], merges = [], occupied = {}, meta = {}, rowH = {}, widths = [];
    var returns = list[0].returns, formal = state.settings.format !== 'meeting';
    function mark(r, c, m) { meta[r + ',' + c] = m; }
    function place(cells, rowIdx, kind, rowCls) {
      var out = rows[rowIdx] = rows[rowIdx] || [];
      var c = 0;
      cells.forEach(function (cell) {
        while (occupied[rowIdx + ',' + c]) c++;
        out[c] = cell.x !== undefined ? cell.x : cell.v;
        var rs = cell.rs || 1, cs = cell.cs || 1;
        var k = kind === 'head' && rowIdx !== headStart ? 'sub' : kind;
        if (kind === 'head' && rowIdx === headStart) k = 'head';
        for (var dr = 0; dr < rs; dr++) for (var dc = 0; dc < cs; dc++) {
          occupied[(rowIdx + dr) + ',' + (c + dc)] = true;
          mark(rowIdx + dr, c + dc, { kind: k, cls: cell.c, rowCls: rowCls, z: cell.z });
        }
        if (rs > 1 || cs > 1) merges.push({ s: { r: rowIdx, c: c }, e: { r: rowIdx + rs - 1, c: c + cs - 1 } });
        if (cs === 1) {
          var w = textWidth(cell.v);
          if (kind === 'head') w = Math.min(w, (' ' + (cell.c || '') + ' ').indexOf(' wh ') >= 0 ? 10 : 12);
          if (returns && cell.c === 'desc') w = Math.min(w, 80);
          if (returns && cell.c === 'reason') w = Math.min(w, 36);
          widths[c] = Math.max(widths[c] || 0, w);
        }
        c += cs;
      });
    }
    var headStart = 0;
    list.forEach(function (m, k) {
      if (k) rows.push([], []);
      var width = Math.max.apply(null, m.head.map(function (h) { return h.reduce(function (a, c) { return a + (c.cs || 1); }, 0); })) - 1;
      if (k === 0 && formal && !returns) {
        var ar = rows.length;
        merges.push({ s: { r: ar, c: 0 }, e: { r: ar, c: Math.max(width, 3) } });
        rows.push(['附件一']); mark(ar, 0, { kind: 'date', cls: 'right' });
      }
      var tr = rows.length;
      merges.push({ s: { r: tr, c: 0 }, e: { r: tr, c: Math.max(width, 3) } });
      rows.push([m.title]); mark(tr, 0, { kind: 'title', cls: returns || m.center ? 'center' : '' }); rowH[tr] = 26;
      if (m.date) {
        var dr = rows.length;
        merges.push({ s: { r: dr, c: 0 }, e: { r: dr, c: Math.max(width, 3) } });
        rows.push([m.date]); mark(dr, 0, { kind: 'date', cls: formal ? 'right' : 'left' });
      }
      headStart = rows.length;
      var tall = m.head.some(function (h) { return h.some(function (c) { return c.c === 'wh' && textWidth(c.v) > 18; }); });
      m.head.forEach(function (h, i) { place(h, headStart + i, 'head'); rowH[headStart + i] = tall && m.head.length === 1 ? 50 : tall ? 32 : 30; });
      var r1 = headStart + m.head.length;
      m.body.forEach(function (b, i) {
        place(b, r1 + i, 'body', b.rowClass);
        if (returns) {
          rowH[r1 + i] = 22;
        } else rowH[r1 + i] = 21;
      });
      for (var i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = [];
      m.notes.forEach(function (n) { var nr = rows.length; rows.push([typeof n === 'string' ? n : n.t]); mark(nr, 0, { kind: 'note', cls: typeof n === 'string' ? '' : n.c }); });
    });
    var ws = XLSX.utils.aoa_to_sheet(rows);
    Object.keys(meta).forEach(function (key) {
      var rc = key.split(','), r = +rc[0], c = +rc[1], m = meta[key];
      var addr = XLSX.utils.encode_cell({ r: r, c: c });
      var cell = ws[addr] || (ws[addr] = { t: 's', v: '' });
      if (cell.v === '-' && m.kind === 'body') cell.t = 's';
      if (cell.t === 'n') cell.z = m.z || '#,##0';
      cell.s = cellStyle(m.kind, m.cls, m.rowCls, returns);
    });
    var range = XLSX.utils.decode_range(ws['!ref']);
    Object.keys(meta).forEach(function (key) { var rc = key.split(','); range.e.r = Math.max(range.e.r, +rc[0]); range.e.c = Math.max(range.e.c, +rc[1]); });
    ws['!ref'] = XLSX.utils.encode_range(range);
    ws['!merges'] = merges;
    ws['!cols'] = widths.map(function (w) { return { wch: Math.max(6, Math.min(returns ? 90 : 30, Math.ceil((w || 6) + 2))) }; });
    ws['!rows'] = [];
    Object.keys(rowH).forEach(function (r) { ws['!rows'][r] = { hpt: rowH[r] }; });
    ws['!margins'] = { left: 0.4, right: 0.4, top: 0.5, bottom: 0.5, header: 0.2, footer: 0.2 };
    ws['!landscape'] = !!returns;
    return ws;
  }
  /** 退回清單的 Excel：精算每列高度，自己決定欄寬、縮放、邊界與換頁；
   *  單位列跟第一筆一起換頁，太長的簡述在頁尾切開、下一頁標「（續）」接著印，不留大片空白 */
  function returnsSheet(m) {
    var LH = 15.6 * 1.03, PAD = 5, MAXH = 409, TITLE_H = 26, HEAD_H = 22, SEC_H = 22;
    var MARG = { left: 0.25, right: 0.25, top: 0.3, bottom: 0.3, header: 0.1, footer: 0.1 };
    var PAGE_W = 842 - (MARG.left + MARG.right) * 72, PAGE_H = (595 - (MARG.top + MARG.bottom) * 72) * 0.96;
    function cw(ch) { var c = ch.charCodeAt(0); return c > 0x2E7F ? 2.1 : c > 255 ? 1.6 : 1.15; }
    function wrap(text, wch) {
      var cap = wch - 1.2, out = [];
      String(text == null ? '' : text).split('\n').forEach(function (ln) {
        var w = 0, cur = '';
        for (var i = 0; i < ln.length; i++) {
          var x = cw(ln[i]);
          if (w + x > cap && cur) { out.push(cur); cur = ''; w = 0; }
          cur += ln[i]; w += x;
        }
        out.push(cur);
      });
      return out;
    }
    function hOf(n) { return Math.ceil(Math.max(n, 1) * LH + PAD); }
    function colPt(wch) { return ((wch + 0.83) * 7.5 + 5) * 0.75; }
    var MAXL = Math.floor((MAXH - PAD) / LH);
    function plan(cols) {
      var total = cols.reduce(function (a, w) { return a + colPt(w); }, 0);
      var scale = Math.min(1, Math.floor(PAGE_W / total * 100) / 100);
      var H = PAGE_H / scale, cur = TITLE_H + HEAD_H, top = cur, pages = 1, blank = 0, items = [];
      function brk() { blank += H - cur; pages++; cur = HEAD_H; top = HEAD_H; return true; }
      var body = m.body;
      for (var i = 0; i < body.length; i++) {
        var b = body[i];
        if (b.rowClass === 'sec') {
          var nx = body[i + 1], nxH = 0;
          if (nx && nx.rowClass !== 'sec') {
            var nl = Math.max(wrap(nx[2].v, cols[2]).length, wrap(nx[1].v, cols[1]).length, wrap(nx[3].v, cols[3]).length);
            nxH = hOf(Math.min(nl, 4));
          }
          var bb = cur + SEC_H + nxH > H && cur > top && brk();
          items.push({ sec: true, text: b[0].v, h: SEC_H, brk: bb }); cur += SEC_H;
          continue;
        }
        var dl = wrap(b[2].v, cols[2]), other = Math.max(wrap(b[1].v, cols[1]).length, wrap(b[3].v, cols[3]).length, 1), first = true, pendBrk = false;
        while (true) {
          var need = Math.max(dl.length, first ? other : 1);
          var cap = Math.min(MAXL, Math.floor((H - cur - PAD) / LH));
          if (need <= cap) {
            items.push({ cells: b, first: first, desc: dl.join('\n'), h: hOf(need), brk: pendBrk }); cur += hOf(need); break;
          }
          var minFirst = Math.max(first ? other : 1, 4);
          if (cap >= minFirst && dl.length - cap >= 2) {
            items.push({ cells: b, first: first, desc: dl.slice(0, cap).join('\n'), h: hOf(cap), brk: pendBrk });
            cur += hOf(cap); dl = dl.slice(cap); first = false; brk(); pendBrk = true;
            continue;
          }
          if (cur > top) { brk(); pendBrk = true; continue; }
          // 已在頁首仍放不下（理論上不會發生）：強制切開
          var k = Math.max(cap, 1);
          items.push({ cells: b, first: first, desc: dl.slice(0, k).join('\n'), h: hOf(k), brk: pendBrk });
          cur += hOf(k); dl = dl.slice(k); first = false; brk(); pendBrk = true;
          if (!dl.length) break;
        }
      }
      // 最後一頁的空白不算
      return { cols: cols, scale: scale, items: items, pages: pages, blank: blank / H,
        score: pages + blank / H * 0.3 + (1 - scale) * 3 };
    }
    var best = null;
    [[5, 24, 80, 30], [5, 24, 90, 32], [5, 26, 100, 34], [5, 26, 112, 36], [5, 28, 125, 38]].forEach(function (cols) {
      var p = plan(cols);
      if (p.scale >= 0.72 && (!best || p.score < best.score)) best = p;
    });
    // 組工作表
    var aoa = [[m.title], m.head[0].map(function (c) { return c.v; })], merges = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }];
    var heights = [{ hpt: TITLE_H }, { hpt: HEAD_H }], breaks = [], styles = [];
    best.items.forEach(function (it) {
      var r = aoa.length;
      if (it.brk) breaks.push(r);
      if (it.sec) {
        aoa.push([it.text, '', '', '']); merges.push({ s: { r: r, c: 0 }, e: { r: r, c: 3 } });
        styles.push([r, ['', '', '', ''], 'sec']);
      } else {
        var c = it.cells;
        aoa.push(it.first ? [c[0].v, c[1].v, it.desc, c[3].v] : ['', '（續）', it.desc, '']);
        styles.push([r, ['no', 'rname', 'desc', 'reason'], '']);
      }
      heights.push({ hpt: it.h });
    });
    var ws = XLSX.utils.aoa_to_sheet(aoa);
    function put(r, c, st) { var a = XLSX.utils.encode_cell({ r: r, c: c }); var cell = ws[a] || (ws[a] = { t: 's', v: '' }); if (cell.t === 'n') cell.t = 'n'; cell.s = st; }
    for (var c0 = 0; c0 < 4; c0++) { put(0, c0, cellStyle('title', 'center', '', true)); put(1, c0, cellStyle('head', m.head[0][c0].c, '', true)); }
    styles.forEach(function (x) { for (var c = 0; c < 4; c++) put(x[0], c, cellStyle('body', x[1][c], x[2], true)); });
    ws['!merges'] = merges;
    ws['!cols'] = best.cols.map(function (w) { return { wch: w }; });
    ws['!rows'] = heights;
    ws['!margins'] = MARG;
    ws['!landscape'] = true;
    ws['!scale'] = Math.round(best.scale * 100);
    ws['!breaks'] = breaks;
    ws['!printTitle'] = 1;
    return ws;
  }
  function modelToSheet(m) { return modelsToSheet([m]); }
  /** 關掉格線、設定紙張（A4、直/橫、寬度符合一頁） */
  function finishWorkbook(data, sheets) {
    try {
      var cfb = XLSX.CFB.read(new Uint8Array(data), { type: 'array' });
      sheets.forEach(function (sh, i) {
        var path = '/xl/worksheets/sheet' + (i + 1) + '.xml';
        var e = XLSX.CFB.find(cfb, path);
        if (!e) return;
        var xml = new TextDecoder('utf-8').decode(e.content);
        xml = xml.replace(/<sheetView\b/, '<sheetView showGridLines="0"');
        var orient = sh['!landscape'] ? 'landscape' : 'portrait', ps;
        if (sh['!scale']) {
          // 自己算好的縮放與換頁（Excel 用「調整為一頁寬」時會忽略手動分頁）
          ps = '<pageSetup paperSize="9" orientation="' + orient + '" scale="' + sh['!scale'] + '"/>';
          var br = sh['!breaks'] || [];
          if (br.length) ps += '<rowBreaks count="' + br.length + '" manualBreakCount="' + br.length + '">' +
            br.map(function (r) { return '<brk id="' + r + '" max="16383" man="1"/>'; }).join('') + '</rowBreaks>';
        } else {
          if (xml.indexOf('<sheetPr') < 0) xml = xml.replace(/(<worksheet[^>]*>)/, '$1<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>');
          ps = '<pageSetup paperSize="9" orientation="' + orient + '" fitToWidth="1" fitToHeight="0"/>';
        }
        if (/<pageMargins[^>]*\/>/.test(xml)) xml = xml.replace(/(<pageMargins[^>]*\/>)/, '$1' + ps);
        else xml = xml.replace('</worksheet>', ps + '</worksheet>');
        XLSX.CFB.utils.cfb_add(cfb, path, new TextEncoder().encode(xml));
      });
      return XLSX.CFB.write(cfb, { fileType: 'zip', type: 'array' });
    } catch (err) { return data; }
  }
  function exportExcel(onlyReturns) {
    var wb = XLSX.utils.book_new();
    var models = allModels().filter(function (m) { return !onlyReturns || m.returns; });
    if (!models.length) return;
    var packs = [];
    for (var i = 0; i < models.length; i++) {
      var g = [models[i]];
      while (models[i].joinNext && models[i + 1] && !models[i + 1].returns) g.push(models[++i]);
      packs.push(g);
    }
    var sheets = [];
    packs.forEach(function (g) {
      var m = g[0], ws = m.returns ? returnsSheet(m) : modelsToSheet(g);
      sheets.push(ws);
      XLSX.utils.book_append_sheet(wb, ws, m.sheet);
    });
    sheets.forEach(function (ws, idx) {
      if (ws['!printTitle'] == null) return;
      wb.Workbook = wb.Workbook || {};
      wb.Workbook.Names = (wb.Workbook.Names || []).concat([{ Name: '_xlnm.Print_Titles', Sheet: idx,
        Ref: "'" + wb.SheetNames[idx] + "'!$" + (ws['!printTitle'] + 1) + ':$' + (ws['!printTitle'] + 1) }]);
    });
    var s = state.settings, L = labels();
    var data = finishWorkbook(XLSX.write(wb, { bookType: 'xlsx', type: 'array', cellStyles: true }), sheets);
    var name = onlyReturns ? returnsTitle() : s.year + '年藝文網活動統計表_' + String(L.cutoff).replace(/\./g, '');
    download(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name + '.xlsx');
  }
  function allModels() {
    var list = !state.current ? [] : state.settings.format === 'meeting' ? buildMeetingModels() : buildModels();
    var r = returnsModel();
    if (r) list.push(r);
    return list;
  }

  // ── 退回案件 ───────────────────────────────────────────
  function parseReturns(wb) {
    var ws = wb.Sheets[wb.SheetNames[0]];
    var rows = XLSX.utils.sheet_to_json(ws, { defval: null });
    var need = ['活動名稱', '申報人員', '退回原因'];
    if (!rows.length || need.some(function (k) { return !(k in rows[0]); }))
      throw new Error('需要有「活動名稱」「申報人員」「退回原因」欄位。');
    var items = [], hasDate = '申報日期' in rows[0], hasStatus = '資料狀態' in rows[0], locked = 0, other = 0;
    rows.forEach(function (r, i) {
      if (r['活動名稱'] == null && r['申報人員'] == null) return;
      // 完整原始資料（有「資料狀態」欄）：只留「退回」，退回(已鎖定)、通過、待審核都不列
      if (hasStatus) {
        var st = statusOf(r['資料狀態']);
        if (st === 'locked') { locked++; return; }
        if (st !== 'ret') { other++; return; }
      }
      var d = parseDate(r['申報日期']), st = parseDate(r['活動展演起日']);
      items.push({
        order: i,
        code: r['活動代號'] == null ? '' : String(r['活動代號']).trim(),
        declareMs: d ? d.getTime() : null,
        year: st ? st.getFullYear() : null,
        name: String(r['活動名稱'] || '').trim(),
        desc: tidy(r['活動內容簡述']),
        reason: tidy(r['退回原因']),
        rep: r['申報人員'] == null ? '' : String(r['申報人員']),
        locked: statusOf(r['資料狀態']) === 'locked'
      });
    });
    return { items: items, total: items.length, hasDate: hasDate, hasStatus: hasStatus, rows: rows.length, lockedSkipped: locked, notRet: other };
  }
  function tidy(v) {
    return String(v == null ? '' : v).replace(/\r/g, '').replace(/[ \t\u3000]+\n/g, '\n').replace(/\n{2,}/g, '\n').trim();
  }
  function returnsTitle() {
    return state.retTitle || (state.settings.year + '年' + (state.settings.period || '') + '退回案件');
  }
  /** 依目前的申報人員對照重新分類，分成要列出的與略過的 */
  function classifyReturns() {
    var keep = [], skipped = {}, outside = 0, dup = 0, otherYear = 0, locked = 0, resolved = { pass: 0, pend: 0 };
    // 退回(已鎖定) 一律不列：清單本身有「資料狀態」就看它，沒有就用活動代號對照今年原始資料
    var rawLocked = {};
    if (rawCurrent) rawCurrent.recs.forEach(function (r) { if (r.code && r.status === 'locked') rawLocked[r.code] = 1; });
    var P = periodRange(), Y = num(state.settings.year) + 1911;
    var fin = state.current && state.current.periodFinal && state.current.periodStamp === periodStamp() ? state.current.periodFinal : null;
    // 1. 只留本期內退回的；同一案件留最後一次
    var latest = {};
    state.returns.items.forEach(function (x) {
      if (x.locked || (x.code && rawLocked[x.code])) { locked++; return; }
      if (x.year != null && x.year !== Y) { otherYear++; return; }
      if (state.returns.hasDate && P) {
        var t = x.declareMs == null ? null : effDate({ declare: new Date(x.declareMs) }, Y);
        if (!t || t < P.ps || t > P.pe) { outside++; return; }
      }
      var k = caseKey(x), prev = latest[k];
      if (prev) dup++;
      if (!prev || (x.declareMs || 0) > (prev.declareMs || 0) || ((x.declareMs || 0) === (prev.declareMs || 0) && x.order > prev.order)) latest[k] = x;
    });
    Object.keys(latest).forEach(function (k) {
      var x = latest[k];
      // 2. 同月後來又重新申報：以當月最後結果為準
      if (fin && fin[k] && fin[k] !== 'ret') { resolved[fin[k]]++; return; }
      var c = C.classify(x.rep, state.mapping);
      if (c.group === 'culture' || c.group === 'library') keep.push(Object.assign({}, x, { unit: c.unit, group: c.group }));
      else { var t = C.GROUPS[c.group].title; skipped[t] = (skipped[t] || 0) + 1; }
    });
    keep.sort(function (a, b) { return a.order - b.order; });
    // 3. 原始資料本期是退回、但清單裡沒有的案件（通常是清單較早匯出）
    var missing = {};
    if (rawCurrent && fin) {
      var inList = {};
      state.returns.items.forEach(function (x) { inList[caseKey(x)] = 1; });
      var seen = {};
      rawCurrent.recs.forEach(function (r) {
        var k = caseKey(r);
        if (r.status !== 'ret' || r.year !== Y || inList[k] || seen[k] || fin[k] !== 'ret') return;
        var t = effDate(r, Y);
        if (P && (!t || t < P.ps || t > P.pe)) return;
        var c = C.classify(r.rep, state.mapping);
        if (c.group !== 'culture' && c.group !== 'library') return;
        seen[k] = 1;
        missing[c.unit] = (missing[c.unit] || 0) + 1;
      });
    }
    return { missing: missing, items: keep, skipped: skipped, outside: outside, dup: dup, otherYear: otherYear, locked: locked, resolved: resolved, usedFinal: !!fin };
  }
  function caseKey(x) { return x.code ? x.code : (x.name || '') + '|' + (x.rep || ''); }
  function periodRange() {
    var ps = isoToDate(state.settings.periodStart), pe = isoToDate(state.settings.periodEnd);
    return ps && pe ? { ps: ps, pe: endOfDay(pe) } : null;
  }
  function periodStamp() { return state.settings.year + '|' + state.settings.periodStart + '|' + state.settings.periodEnd; }
  function returnsModel() {
    if (!state.returns) return null;
    var R = classifyReturns();
    var max = num(state.retMax);
    function clip(t) { return max > 0 && t.length > max ? t.slice(0, max) + '…' : t; }
    var sections = [];
    C.CULTURE.forEach(function (u) {
      var list = R.items.filter(function (x) { return x.unit === u; });
      if (list.length) sections.push([u, list]);
    });
    var lib = R.items.filter(function (x) { return x.group === 'library'; });
    lib.sort(function (a, b) { return (C.LIBRARY.indexOf(a.unit) - C.LIBRARY.indexOf(b.unit)) || (a.order - b.order); });
    if (lib.length) sections.push(['市立圖書館', lib]);
    var body = [];
    sections.forEach(function (sec) {
      body.push(markRow([T(sec[0], '', { cs: 4 })], 'sec'));
      sec[1].forEach(function (x, i) {
        body.push([T(i + 1, 'no'), T(x.name, 'rname'), T(clip(x.desc), 'desc'), T(x.reason, 'reason')]);
      });
    });
    if (!body.length) body.push([T('（本期沒有文化局或市立圖書館的退回案件）', '', { cs: 4 })]);
    return {
      id: 'tret', sheet: '退回案件', returns: true, title: returnsTitle(),
      head: [[T('序號'), T('活動名稱'), T('活動內容簡述'), T('退回原因')]], body: body, notes: []
    };
  }
  function renderReturnsStatus() {
    $('retTitle').placeholder = state.settings.year + '年' + (state.settings.period || '') + '退回案件';
    if (!state.returns) { setBox('statusReturns', ''); return; }
    var R = classifyReturns();
    var c = R.items.filter(function (x) { return x.group === 'culture'; }).length, l = R.items.length - c;
    var sk = Object.keys(R.skipped).map(function (k) { return k + ' ' + R.skipped[k]; });
    var notes = [];
    if (R.locked) notes.push('退回(已鎖定) ' + R.locked);
    if (R.otherYear) notes.push('非 ' + state.settings.year + ' 年活動 ' + R.otherYear);
    if (R.outside) notes.push('不在本期 ' + R.outside);
    if (R.dup) notes.push('重複退回 ' + R.dup);
    if (R.resolved.pass) notes.push('之後已通過 ' + R.resolved.pass);
    if (R.resolved.pend) notes.push('之後待審核 ' + R.resolved.pend);
    if (sk.length) notes.push(sk.join('、'));
    var warn = !state.returns.hasDate ? note('warn', '清單沒有「申報日期」欄位，無法依本期篩選，全部列出。') : '';
    var miss = Object.keys(R.missing).map(function (u) { return u + ' ' + R.missing[u] + ' 件'; });
    if (miss.length) warn += note('warn', '活動原始資料裡本期還有退回案件不在這份清單：' + esc(miss.join('、')) +
      '。表二-1、表二-2 的退回數有算到它們；若要清單一致，請重新從藝文網匯出退回清單（可能是清單較早匯出）。');
    var src = state.returns.hasStatus
      ? '（原始資料 ' + fmt(state.returns.rows) + ' 筆，資料狀態「退回」' + state.returns.total + ' 筆；已排除退回(已鎖定) ' + state.returns.lockedSkipped + ' 筆）'
      : '（共 ' + state.returns.total + ' 筆）';
    setBox('statusReturns', fileRow('已載入：' + state.returns.fileName + src,
        '挑出 文化局＋文資處＋市美館 ' + c + ' 筆、市立圖書館 ' + l + ' 筆' + (notes.length ? '<br>略過：' + esc(notes.join('、')) : '')) +
      tiles([['總筆數', state.returns.total, 'lav', 'i-layers'], ['文化局等', c, 'lav', 'i-building'], ['市立圖書館', l, 'lav', 'i-book']]) + warn);
  }
  function download(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  // ── 日期 ───────────────────────────────────────────────
  function isoToDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function dateToIso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function rocOf(d, y) { return (y || d.getFullYear() - 1911) + '.' + (d.getMonth() + 1) + '.' + d.getDate(); }
  function endOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59); }
  function shiftYear(d, y) {
    var r = new Date(y, d.getMonth(), d.getDate());
    if (r.getMonth() !== d.getMonth()) r = new Date(y, d.getMonth() + 1, 0); // 2/29 → 2/28
    return r;
  }
  function periodName(a, b) {
    if (!a || !b) return '';
    var m1 = a.getMonth() + 1, m2 = b.getMonth() + 1;
    return m1 === m2 ? m1 + '月' : m1 + '至' + m2 + '月';
  }
  function parseDate(v) {
    if (v instanceof Date) return v;
    if (typeof v === 'number') { var d = XLSX.SSF.parse_date_code(v); return d ? new Date(d.y, d.m - 1, d.d, d.H || 0, d.M || 0) : null; }
    var str = String(v || ''), m = /(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/.exec(str);
    if (!m) return null;
    // 時間：「2025/1/3 上午 10:31:00」「2025-01-15 09:30」
    var rest = str.slice(m.index + m[0].length), t = /(\d{1,2}):(\d{2})/.exec(rest), H = 0, M = 0;
    if (t) {
      H = +t[1]; M = +t[2];
      if (/下午|PM|pm/.test(rest) && H < 12) H += 12;
      if (/上午|AM|am/.test(rest) && H === 12) H = 0;
    }
    return new Date(+m[1], +m[2] - 1, +m[3], H, M);
  }

  // ── 原始資料 ───────────────────────────────────────────
  function statusOf(v) {
    var s = String(v == null ? '' : v);
    if (/鎖定/.test(s) && /退/.test(s)) return 'locked'; // 退回(已鎖定)：被重新申報取代的舊紀錄，不計
    if (/未通過|不通過|退/.test(s)) return 'ret';
    if (/通過/.test(s)) return 'pass';
    return 'pend';
  }
  function parseRaw(wb) {
    var ws = wb.Sheets[wb.SheetNames[0]];
    var rows = XLSX.utils.sheet_to_json(ws, { defval: null });
    if (!rows.length || !('申報人員' in rows[0])) throw new Error('找不到「申報人員」欄位，這看起來不是藝文網的活動原始資料。');
    if (!('活動展演起日' in rows[0])) throw new Error('找不到「活動展演起日」欄位，無法判斷活動屬於哪一年。');
    var hasStatus = '資料狀態' in rows[0];
    var recs = [], years = {}, statusValues = {};
    rows.forEach(function (r, i) {
      if (r['申報人員'] == null && r['活動名稱'] == null && r['活動代號'] == null) return; // 空白列
      var start = parseDate(r['活動展演起日']);
      var y = start ? start.getFullYear() : null;
      if (y) years[y] = (years[y] || 0) + 1;
      var sv = hasStatus ? (r['資料狀態'] == null ? '（空白）' : String(r['資料狀態'])) : '（無欄位，視為通過）';
      statusValues[sv] = (statusValues[sv] || 0) + 1;
      recs.push({
        rep: r['申報人員'] == null ? '' : String(r['申報人員']),
        code: r['活動代號'] == null ? '' : String(r['活動代號']).trim(),
        name: r['活動名稱'] == null ? '' : String(r['活動名稱']).trim(),
        declare: parseDate(r['申報日期']),
        start: start ? start.getTime() : null,
        year: y,
        order: i,
        status: hasStatus ? statusOf(r['資料狀態']) : 'pass'
      });
    });
    var year = +Object.keys(years).sort(function (a, b) { return years[b] - years[a]; })[0] || null;
    return { recs: recs, year: year, years: years, statusValues: statusValues, hasStatus: hasStatus };
  }
  /** 歸屬日：前一年（或沒有）申報日期的，當作該年 1/1 */
  function effDate(rec, Y) {
    var jan1 = new Date(Y, 0, 1);
    return !rec.declare || rec.declare < jan1 ? jan1 : rec.declare;
  }
  function unitOf(rep) { return C.classify(rep, state.mapping).unit; }

  /** 由今年原始資料（＋退回清單）算出本期數字
   *  同一案件（活動代號）可能退回後又重新申報好幾次：
   *  本期只看「本期內最後一次」的結果，累計只看「截止日前最後一次」的結果，每案只算一次。 */
  function computeCurrent() {
    var raw = rawCurrent, Y = num(state.settings.year) + 1911;
    var P = periodRange();
    if (!P) return;
    var ps = P.ps, pe = P.pe, jan1 = new Date(Y, 0, 1);
    var info = { folded: 0, otherYear: {}, afterCutoff: 0, used: 0, multi: 0, retAdded: 0, locked: 0, next: 0, dups: 0 };
    var recs = [], nextPass = {}, drop = duplicateSet(raw.recs);
    raw.recs.forEach(function (rec) {
      if (drop[rec.order]) { if (rec.year === Y) info.dups++; return; }   // 重複申報只算一次
      // 明年度活動：截止日前已通過的，列入「明年度預報通過數」（累計）
      if (rec.year === Y + 1 && rec.status === 'pass' && (!rec.declare || rec.declare <= pe)) {
        var nu = unitOf(rec.rep); nextPass[nu] = (nextPass[nu] || 0) + 1; info.next++;
      }
      // 退回(已鎖定)：重新申報後被取代的舊紀錄，所有表格都不計（只算最後結果）
      if (rec.status === 'locked') { info.locked++; return; }
      if (rec.year !== Y) { var k = rec.year || '不明'; info.otherYear[k] = (info.otherYear[k] || 0) + 1; return; }
      info.used++;
      if (rec.declare && rec.declare < jan1) info.folded++;
      recs.push({ key: caseKey(rec), rep: rec.rep, t: effDate(rec, Y), status: rec.status, src: 1, order: rec.order });
    });
    if (state.returns) {
      var rawLocked = {};
      raw.recs.forEach(function (r) { if (r.code && r.status === 'locked') rawLocked[r.code] = 1; });
      state.returns.items.forEach(function (x) {
        if (x.locked || (x.code && rawLocked[x.code])) return; // 退回(已鎖定) 不計
        if (x.year != null && x.year !== Y) return;
        if (x.declareMs == null) return;
        recs.push({ key: caseKey(x), rep: x.rep, t: effDate({ declare: new Date(x.declareMs) }, Y), status: 'ret', src: 0, order: x.order });
        info.retAdded++;
      });
    }
    // 依案件分組，找出「本期最後一次」與「截止日前最後一次」
    function later(a, b) { return !b || a.t > b.t || (+a.t === +b.t && (a.src > b.src || (a.src === b.src && a.order > b.order))); }
    var byKey = {};
    recs.forEach(function (r) {
      var e = byKey[r.key] = byKey[r.key] || { inPeriod: null, upTo: null, n: 0 };
      if (r.t > pe) { if (r.src === 1) info.afterCutoff++; return; }
      if (later(r, e.upTo)) e.upTo = r;
      if (r.t >= ps) { e.n++; if (later(r, e.inPeriod)) e.inPeriod = r; }
    });
    var per = {}, periodFinal = {};
    function row(u) { return per[u] = per[u] || { name: u, apply: 0, ret: 0, pend: 0, pass: 0, cum: 0, next: 0 }; }
    Object.keys(byKey).forEach(function (k) {
      var e = byKey[k];
      if (e.inPeriod) {
        var o = row(unitOf(e.inPeriod.rep));
        o.apply++;
        o[e.inPeriod.status]++;
        periodFinal[k] = e.inPeriod.status;
        if (e.n > 1) info.multi++;
      }
      if (e.upTo && e.upTo.status === 'pass') row(unitOf(e.upTo.rep)).cum++;
    });
    Object.keys(nextPass).forEach(function (u) { row(u).next += nextPass[u]; });
    var groups = {};
    GROUP_ORDER.forEach(function (g) {
      var names = C.GROUPS[g].units.slice();
      Object.keys(per).forEach(function (u) { if (C.groupOf(u) === g && names.indexOf(u) < 0) names.push(u); });
      groups[g] = names.map(function (u) { return per[u] || { name: u, apply: 0, ret: 0, pend: 0, pass: 0, cum: 0, next: 0 }; });
    });
    var groupRows = {};
    GROUP_ORDER.forEach(function (g) { groupRows[g] = sumRows(groups[g]); });
    var all = sumRows(GROUP_ORDER.map(function (g) { return groupRows[g]; }));
    state.current = {
      source: 'raw', fileName: raw.fileName, groups: groups, groupRows: groupRows, city: { pass: all.pass, cum: all.cum },
      total: all, info: info, hasNext: true, statusValues: raw.statusValues, hasStatus: raw.hasStatus, warnings: [], found: [],
      periodFinal: periodFinal, periodStamp: periodStamp(), calc: CALC_VERSION
    };
  }

  /** 以前年度原始資料 → 每個申報人員、每個申報日序的通過筆數（只存統計，不存活動明細）
   *  日序：前一年申報（或沒有申報日期）＝0，當年 1/1＝1 …，隔年才補申報＝999 */
  /** 重複申報：活動名稱相同、開始時間（到分鐘）相同的「通過」案件只算一次，保留最早申報的那筆。
   *  不同圖書館分館辦的同名活動（例如各館的「2月主題書展」）仍各算一次。回傳要略過的 order */
  function duplicateSet(recs) {
    var groups = {}, drop = {};
    recs.forEach(function (r) {
      if (r.status !== 'pass' || r.start == null || !r.name) return;
      var k = String(r.name).replace(/\s+/g, '') + '|' + Math.floor(r.start / 6e4);
      (groups[k] = groups[k] || []).push(r);
    });
    Object.keys(groups).forEach(function (k) {
      var g = groups[k];
      if (g.length < 2) return;
      g.sort(function (a, b) { return ((a.declare ? +a.declare : 0) - (b.declare ? +b.declare : 0)) || (a.order - b.order); });
      var kept = [];
      g.forEach(function (r) {
        var u = unitOf(r.rep), lib = C.groupOf(u) === 'library';
        var dup = kept.some(function (x) { return x.u === u || !(lib && x.lib); });
        if (dup) drop[r.order] = 1; else kept.push({ u: u, lib: lib });
      });
    });
    return drop;
  }
  function histFromRaw(raw) {
    var Y = raw.year, jan1 = new Date(Y, 0, 1), byRep = {}, used = 0, folded = 0, late = 0, other = 0, dups = 0;
    var drop = duplicateSet(raw.recs);
    raw.recs.forEach(function (rec) {
      if (rec.year !== Y) { other++; return; }
      if (rec.status !== 'pass') return;
      if (drop[rec.order]) { dups++; return; }
      used++;
      var d = rec.declare, k;
      if (!d || d < jan1) { k = 0; if (d) folded++; }
      else if (d.getFullYear() > Y) { k = 999; late++; }
      else k = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - jan1) / 864e5) + 1;
      var m = byRep[rec.rep] = byRep[rec.rep] || {};
      m[k] = (m[k] || 0) + 1;
    });
    return { year: Y, fileName: raw.fileName, used: used, folded: folded, late: late, otherYear: other, dups: dups, byRep: byRep };
  }
  /** 某一年度的全年／同期（截止日序以內）各單位通過數 */
  function histTotals(h, cutDoy) {
    var total = {}, same = {}, groups = {};
    Object.keys(h.byRep).forEach(function (rep) {
      var u = unitOf(rep), p = pairOf(u), tk = p ? pairKey(p) : u, g = C.groupOf(u), m = h.byRep[rep];
      Object.keys(m).forEach(function (k) {
        var n = m[k];
        total[tk] = (total[tk] || 0) + n;
        groups[g] = (groups[g] || 0) + n;
        if (cutDoy != null && +k <= cutDoy) same[u] = (same[u] || 0) + n;
      });
    });
    return { total: total, same: same, groups: groups };
  }
  /** 依報表年度，拿前一年度當比較基準（有上傳用上傳的，沒有就用內建 114 年數字） */
  function deriveBaseline() {
    var prev = num(state.settings.year) - 1, AD = prev + 1911, h = state.history[AD];
    var preset = window.ARTS_BASELINE_PRESET;
    if (h) {
      var pe = isoToDate(state.settings.periodEnd), cut = pe ? shiftYear(pe, AD) : null;
      var cutDoy = cut ? Math.floor((cut - new Date(AD, 0, 1)) / 864e5) + 1 : null;
      var t = histTotals(h, cutDoy);
      state.baseline = { prevYear: prev, sameLabel: cut ? '申報日期累計至' + rocOf(cut) : '', same: t.same, total: t.total, fromRaw: true,
        source: h.fileName + '（' + prev + '年活動全年通過 ' + h.used.toLocaleString() + ' 筆' + (h.dups ? '，已去除重複申報 ' + h.dups + ' 筆' : '') + '）' };
    } else if (preset.prevYear === prev) {
      state.baseline = clone(preset);
    } else {
      state.baseline = { prevYear: prev, sameLabel: '', same: {}, total: {}, source: '尚未上傳' + prev + '年原始資料' };
    }
  }

  function recomputeFromRaw() {
    if (rawCurrent) computeCurrent();
    deriveBaseline();
    save();
    saveRaw();
  }

  // ── 新增統計單位 ───────────────────────────────────────
  function applyUnits() { C.setHiddenUnits([]); C.setExtraUnits(state.customUnits); C.setHiddenUnits(state.hiddenUnits || []); }
  var DEL_GROUPS = ['culture', 'library', 'agency', 'district'];
  function renderDelUnits() {
    var g = $('delGroup').value || 'library';
    $('delUnit').innerHTML = C.GROUPS[g].units.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('');
    var hid = state.hiddenUnits || [];
    $('hiddenList').innerHTML = hid.length ? hid.map(function (n, i) {
      return '<li><div><b>' + esc(n) + '</b><small>已刪減，活動改算到「其他」</small></div>' +
        '<button class="link" data-restore-unit="' + i + '">恢復</button></li>';
    }).join('') : '<li class="muted">沒有刪減的單位</li>';
  }
  function renderUnits() {
    var list = state.customUnits || [];
    var counts = {};
    if (rawCurrent) rawCurrent.recs.forEach(function (r) { var u = unitOf(r.rep); counts[u] = (counts[u] || 0) + 1; });
    $('unitList').innerHTML = list.length ? list.map(function (u, i) {
      return '<li><div><b>' + esc(u.name) + '</b><small>' + esc(C.GROUPS[u.group].title) + '｜關鍵字：' + esc(u.keywords.join('、')) +
        (rawCurrent ? '｜今年 ' + (counts[u.name] || 0) + ' 筆' : '') + '</small></div>' +
        '<button class="link danger" data-del-unit="' + i + '">刪除</button></li>';
    }).join('') : '<li class="muted">還沒有新增的單位</li>';
    renderDelUnits();
  }

  // ── 以前年度資料 ───────────────────────────────────────
  var viewYear = null;
  function yearEntries() {
    var list = Object.keys(state.history).map(function (y) {
      var h = state.history[y];
      return { ad: +y, roc: y - 1911, src: h.fileName, groups: histTotals(h).groups, sum: h.used, h: h };
    });
    var p = window.ARTS_BASELINE_PRESET, pAD = p.prevYear + 1911;
    if (!state.history[pAD]) {
      var g = {}, sum = 0;
      Object.keys(p.total).forEach(function (k) {
        var grp = C.groupOf(k.split('+')[0]); g[grp] = (g[grp] || 0) + p.total[k]; sum += p.total[k];
      });
      list.push({ ad: pAD, roc: p.prevYear, src: '內建：取自 ' + p.prevYear + ' 年報表', groups: g, sum: sum, preset: true });
    }
    return list.sort(function (a, b) { return b.ad - a.ad; });
  }
  function renderYears() {
    var prevAD = num(state.settings.year) - 1 + 1911;
    var list = yearEntries();
    $('yearsTable').innerHTML = '<tr><th>年度</th><th class="num">全年通過</th><th></th></tr>' +
      list.map(function (e) {
        return '<tr' + (e.ad === prevAD ? ' class="current"' : '') + '><td><b>' + e.roc + '年</b>' +
          (e.ad === prevAD ? ' <span class="tag">比較基準</span>' : '') + '<small>' + esc(e.src) + (e.h && e.h.dups ? '｜去除重複 ' + e.h.dups : '') + '</small></td>' +
          '<td class="num"><b>' + fmt(e.sum) + '</b></td>' +
          '<td class="acts"><button class="link" data-view="' + e.ad + '">檢視</button>' +
          (e.preset ? '' : '<button class="link danger" data-del="' + e.ad + '">刪除</button>') + '</td></tr>';
      }).join('');
    if (!state.history[prevAD] && window.ARTS_BASELINE_PRESET.prevYear + 1911 !== prevAD)
      setBox('statusYears', note('warn', '還沒有 ' + (prevAD - 1911) + ' 年的資料，報表的「' + (prevAD - 1911) + '年全年」會是空白，請上傳該年度原始資料。'));
    else if (!$('statusYears').dataset.keep) setBox('statusYears', '');
    renderYearDetail();
  }
  function renderYearDetail() {
    var box = $('yearDetail');
    var e = viewYear && yearEntries().filter(function (x) { return x.ad === viewYear; })[0];
    if (!e) { box.hidden = true; return; }
    box.hidden = false;
    var total = e.preset ? window.ARTS_BASELINE_PRESET.total : histTotals(e.h).total;
    $('yearDetailTitle').textContent = e.roc + '年 各單位全年通過數（' + e.src + '）';
    var html = '<tr><th>機關</th><th class="num">全年通過數</th></tr>';
    GROUP_ORDER.forEach(function (g) {
      html += '<tr class="grouphead"><td>' + esc(C.GROUPS[g].title) + '</td><td class="num">' + fmt(e.groups[g] || 0) + '</td></tr>';
      var names = C.GROUPS[g].units.slice();
      Object.keys(total).forEach(function (k) {
        var n = k.split('+')[0];
        if (C.groupOf(n) === g && names.indexOf(n) < 0) names.push(n);
      });
      names.forEach(function (n) {
        var p = pairOf(n);
        if (p && total[pairKey(p)] != null) {
          if (p[0] === n) html += '<tr><td>' + esc(p.join('＋')) + '</td><td class="num">' + fmt(total[pairKey(p)]) + '</td></tr>';
          return;
        }
        if (total[n] == null && C.GROUPS[g].units.indexOf(n) < 0) return;
        html += '<tr><td>' + esc(n) + '</td><td class="num">' + fmt(total[n] || 0) + '</td></tr>';
      });
    });
    $('baselineTable').innerHTML = html;
  }

  // ── 設定欄位 ───────────────────────────────────────────
  function fillSettings() {
    var s = state.settings;
    $('setYear').value = s.year;
    $('setMade').value = s.made;
    $('setPeriod').value = s.period;
    $('setPeriodStart').value = s.periodStart;
    $('setPeriodEnd').value = s.periodEnd;
    $('setThreshold').value = s.threshold;
    $('setHighlight').checked = !!s.highlight;
    $('setFormat').value = s.format || 'formal';
    $('retTitle').value = state.retTitle || '';
    $('retMax').value = state.retMax || 0;
  }
  // ── 狀態區塊（檔案列＋數字方塊）──────────────────────
  function icon(id, cls) { return '<svg class="ic' + (cls ? ' ' + cls : '') + '"><use href="#' + id + '"/></svg>'; }
  function fileRow(name, sub) {
    return '<div class="filerow"><span class="xls">X</span><div><b>' + esc(name) + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div></div>';
  }
  function tiles(list) {
    return '<div class="tiles' + (list.length === 5 ? ' t5' : '') + '">' + list.map(function (t) {
      return '<div class="tile ' + t[2] + '">' + (t[3] ? icon(t[3]) : '') + '<span>' + esc(t[0]) + '</span><b>' + fmt(t[1]) + '</b></div>';
    }).join('') + '</div>';
  }
  function setBox(id, html) { var el = $(id); el.className = 'statusbox'; el.innerHTML = html; }
  function note(cls, html) { return '<div class="snote ' + cls + '">' + icon(cls === 'warn' || cls === 'err' ? 'i-alert' : 'i-check') + '<span>' + html + '</span></div>'; }

  function renderCurrentStatus() {
    var c = state.current;
    if (!c) { setBox('statusCurrent', ''); return; }
    if (c.source !== 'raw') {
      setBox('statusCurrent', fileRow(c.fileName, '人工統計表（' + esc(c.found.join('、')) + '）') +
        tiles([['本期通過', c.city.pass, 'green'], ['累計通過', c.city.cum, 'blue']]) +
        (c.warnings.length ? note('warn', esc(c.warnings.join('；'))) : ''));
      return;
    }
    var t = c.total;
    var onlyPass = !c.hasStatus || Object.keys(c.statusValues).length <= 1;
    setBox('statusCurrent', fileRow(c.fileName, state.settings.year + '年活動 ' + c.info.used.toLocaleString() + ' 筆' + (c.info.dups ? '（已去除重複申報 ' + c.info.dups + ' 筆）' : '')) +
      tiles([['本期申報', t.apply, 'blue'], ['退回', t.ret, 'peach'], ['待審核', t.pend, 'amber'], ['通過', t.pass, 'green'], ['累計通過', t.cum, 'blue']]) +
      (onlyPass && !state.returns ? note('warn', '資料裡只有「通過」的活動，退回和待審核會是 0。') : ''));
  }
  function refreshAll() {
    renderCurrentStatus();
    renderYears();
    renderUnits();
    renderReturnsStatus();
    renderReport();
  }

  // ── 事件 ───────────────────────────────────────────────
  function onCurrentFile(file) {
    if (!file) return;
    readWorkbook(file).then(function (wb) {
      var raw = parseRaw(wb);
      raw.fileName = file.name;
      rawCurrent = raw;
      // 原始資料若有「退回原因」欄，同時當作退回案件清單
      var ws0 = wb.Sheets[wb.SheetNames[0]], hdr = [], rg = XLSX.utils.decode_range(ws0['!ref'] || 'A1');
      for (var ci = rg.s.c; ci <= rg.e.c; ci++) { var cc = ws0[XLSX.utils.encode_cell({ r: rg.s.r, c: ci })]; if (cc) hdr.push(String(cc.v).trim()); }
      if (hdr.indexOf('退回原因') >= 0 && hdr.indexOf('資料狀態') >= 0) {
        try { var rt = parseReturns(wb); rt.fileName = file.name; state.returns = rt; } catch (e2) { /* 略過 */ }
      }
      // 依資料的活動年份自動設定年度與本期日期
      if (raw.year) {
        var s = state.settings, roc = raw.year - 1911;
        if (num(s.year) !== roc) {
          s.year = roc;
          var a = isoToDate(s.periodStart), b = isoToDate(s.periodEnd);
          if (a) s.periodStart = dateToIso(shiftYear(a, raw.year));
          if (b) s.periodEnd = dateToIso(shiftYear(b, raw.year));
          fillSettings();
        }
      }
      recomputeFromRaw();
      refreshAll();
    }).catch(function (e) {
      // 不是原始資料時，試著當人工統計表讀
      if (/申報人員/.test(e.message)) onManualFile(file, true);
      else setStatus('statusCurrent', 'err', '讀取失敗：' + esc(e.message));
    });
  }
  function onManualFile(file, fallback) {
    readWorkbook(file).then(function (wb) {
      var parsed = parseStatWorkbook(wb);
      if (!parsed.found.length) throw new Error(fallback ? '這不是藝文網原始資料（缺「申報人員」欄位），也不是人工統計表。' : '找不到「表1」「表2-1」等工作表。');
      parsed.fileName = file.name;
      parsed.source = 'manual';
      rawCurrent = null;
      state.current = parsed;
      save(); saveRaw(); refreshAll();
    }).catch(function (e) { setStatus('statusCurrent', 'err', '讀取失敗：' + esc(e.message)); });
  }
  function onDatesChanged() {
    var s = state.settings;
    var a = isoToDate(s.periodStart), b = isoToDate(s.periodEnd);
    s.period = periodName(a, b) || s.period;
    $('setPeriod').value = s.period;
    recomputeFromRaw();
    refreshAll();
  }
  function bind() {
    var drop = $('dropCurrent');
    $('fileCurrent').onchange = function (e) { onCurrentFile(e.target.files[0]); e.target.value = ''; };
    $('fileManual').onchange = function (e) { var f = e.target.files[0]; e.target.value = ''; if (f) onManualFile(f); };
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { onCurrentFile(e.dataTransfer.files[0]); });

    $('setPeriodStart').onchange = function () { state.settings.periodStart = $('setPeriodStart').value; onDatesChanged(); };
    $('setPeriodEnd').onchange = function () { state.settings.periodEnd = $('setPeriodEnd').value; onDatesChanged(); };
    $('setYear').oninput = function () { state.settings.year = num($('setYear').value); recomputeFromRaw(); refreshAll(); };
    $('setMade').oninput = function () { state.settings.made = $('setMade').value; save(); renderReport(); };
    $('setPeriod').oninput = function () { state.settings.period = $('setPeriod').value; save(); renderReport(); };
    $('setThreshold').oninput = function () { state.settings.threshold = $('setThreshold').value; save(); renderReport(); };
    $('setHighlight').onchange = function () { state.settings.highlight = $('setHighlight').checked; save(); renderReport(); };
    $('setFormat').onchange = function () { state.settings.format = $('setFormat').value; save(); renderReport(); };

    $('fileRaw').onchange = function (e) {
      var files = Array.prototype.slice.call(e.target.files); e.target.value = '';
      if (!files.length) return;
      var done = [], errs = [];
      files.reduce(function (pr, f) {
        return pr.then(function () {
          return readWorkbook(f).then(function (wb) {
            var raw = parseRaw(wb);
            raw.fileName = f.name;
            if (!raw.year) throw new Error('讀不到活動年份');
            state.history[raw.year] = histFromRaw(raw);
            done.push((raw.year - 1911) + '年（' + f.name + '）');
          }).catch(function (err) { errs.push(f.name + '：' + err.message); });
        });
      }, Promise.resolve()).then(function () {
        recomputeFromRaw();
        refreshAll();
        var html = (done.length ? note('ok', '已載入 ' + esc(done.join('、'))) : '') + (errs.length ? note('err', '讀取失敗：' + esc(errs.join('；'))) : '');
        setBox('statusYears', html);
        $('statusYears').dataset.keep = '1';
        setTimeout(function () { delete $('statusYears').dataset.keep; }, 8000);
      });
    };
    $('yearsTable').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.view) { viewYear = +b.dataset.view; renderYearDetail(); $('yearDetail').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
      if (b.dataset.del) {
        var y = +b.dataset.del;
        if (!confirm('要刪除 ' + (y - 1911) + ' 年的資料嗎？')) return;
        delete state.history[y];
        if (viewYear === y) viewYear = null;
        recomputeFromRaw(); refreshAll();
      }
    });
    $('btnCloseDetail').onclick = function () { viewYear = null; renderYearDetail(); };
    $('btnAddUnit').onclick = function () {
      var name = $('unitName').value.trim(), group = $('unitGroup').value;
      var kws = $('unitKeys').value.split(/[,，、\s]+/).map(function (k) { return k.trim(); }).filter(Boolean);
      if (!name) { alert('請輸入單位名稱'); return; }
      if (!kws.length) kws = [name];
      var list = state.customUnits = (state.customUnits || []).filter(function (u) { return u.name !== name; });
      list.push({ name: name, group: group, keywords: kws });
      $('unitName').value = ''; $('unitKeys').value = '';
      applyUnits(); recomputeFromRaw(); refreshAll();
    };
    $('unitList').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-del-unit]');
      if (!b) return;
      var u = state.customUnits[+b.dataset.delUnit];
      if (!u || !confirm('要刪除「' + u.name + '」嗎？原本比對到的申報人員會回到內建規則分類。')) return;
      state.customUnits.splice(+b.dataset.delUnit, 1);
      applyUnits(); recomputeFromRaw(); refreshAll();
    });

    $('delGroup').onchange = renderDelUnits;
    $('btnDelUnit').onclick = function () {
      var n = $('delUnit').value;
      if (!n) return;
      if (!confirm('要刪減「' + n + '」嗎？\n報表不再列出這個單位，它的活動會改算到「其他」。之後可以按「恢復」。')) return;
      var custom = (state.customUnits || []).filter(function (u) { return u.name === n; });
      if (custom.length) state.customUnits = state.customUnits.filter(function (u) { return u.name !== n; });
      else { state.hiddenUnits = (state.hiddenUnits || []).concat([n]); }
      applyUnits(); recomputeFromRaw(); refreshAll();
    };
    $('hiddenList').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-restore-unit]');
      if (!b) return;
      state.hiddenUnits.splice(+b.dataset.restoreUnit, 1);
      applyUnits(); recomputeFromRaw(); refreshAll();
    });

    $('btnExportBaseline').onclick = function () {
      download(new Blob([JSON.stringify({ history: state.history, mapping: state.mapping, customUnits: state.customUnits, hiddenUnits: state.hiddenUnits }, null, 2)], { type: 'application/json' }),
        '藝文網年度資料.json');
    };
    $('fileBaselineJson').onchange = function (e) {
      var f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      f.text().then(function (t) {
        var o = JSON.parse(t);
        if (!o.history) throw new Error('格式不對（要用「匯出年度資料」產生的檔案）');
        Object.keys(o.history).forEach(function (y) { state.history[y] = o.history[y]; });
        if (o.mapping) state.mapping = Object.assign(state.mapping, o.mapping);
        if (o.customUnits) state.customUnits = o.customUnits;
        if (o.hiddenUnits) state.hiddenUnits = o.hiddenUnits;
        applyUnits();
        recomputeFromRaw(); refreshAll();
      }).catch(function (err) { alert('匯入失敗：' + err.message); });
    };
    $('btnPrint').onclick = function () { paginateReturns(); window.print(); };
    $('btnExcel').onclick = function () { exportExcel(false); };

    function onReturnsFile(f) {
      if (!f) return;
      readWorkbook(f).then(function (wb) {
        var r = parseReturns(wb);
        r.fileName = f.name;
        state.returns = r;
        recomputeFromRaw(); refreshAll();
        $('tret').scrollIntoView({ behavior: 'smooth' });
      }).catch(function (err) { setStatus('statusReturns', 'err', '讀取失敗：' + esc(err.message)); });
    }
    var dr = $('dropReturns');
    $('fileReturns').onchange = function (e) { onReturnsFile(e.target.files[0]); e.target.value = ''; };
    ['dragenter', 'dragover'].forEach(function (ev) { dr.addEventListener(ev, function (e) { e.preventDefault(); dr.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { dr.addEventListener(ev, function (e) { e.preventDefault(); dr.classList.remove('over'); }); });
    dr.addEventListener('drop', function (e) { onReturnsFile(e.dataTransfer.files[0]); });
    $('retTitle').oninput = function () { state.retTitle = $('retTitle').value.trim(); save(); renderReport(); };
    $('retMax').oninput = function () { state.retMax = num($('retMax').value); save(); renderReport(); };
    $('btnPrintReturns').onclick = function () {
      if (!state.returns) return;
      document.body.classList.add('print-only-returns');
      paginateReturns();
      window.print();
    };
    window.addEventListener('afterprint', function () { document.body.classList.remove('print-only-returns'); });
    window.addEventListener('beforeprint', paginateReturns);
    $('btnExcelReturns').onclick = function () { if (state.returns) exportExcel(true); };
    $('btnClearReturns').onclick = function () { state.returns = null; recomputeFromRaw(); refreshAll(); };
  }

  // 供測試用
  window.ArtsApp = { state: state, buildModels: buildModels, refreshAll: refreshAll };

  applyUnits();
  loadRaw();
  recomputeFromRaw();
  fillSettings();
  bind();
  refreshAll();
})();
