/* 藝文網活動統計報表產生器 */
(function () {
  'use strict';
  var C = window.ArtsClassify;
  var LS_KEY = 'artsStats.v1';
  var PAIRS = [['坪林分館', '太平分館']];
  var GROUP_ORDER = ['culture', 'library', 'agency', 'district', 'reporter', 'other'];

  // ── 狀態 ───────────────────────────────────────────────
  var state = loadState();
  var rawData = null;        // 原始資料只放記憶體（含個人姓名，不存檔）
  var pendingLastStat = null;

  function todayRoc() {
    var d = new Date();
    return (d.getFullYear() - 1911) + '.' + (d.getMonth() + 1) + '.' + d.getDate();
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function defaultState() {
    return {
      settings: { year: 115, period: '9至10月', cutoff: '115.10.31', start: '115.1.1', made: todayRoc(), highlight: false, threshold: 50 },
      current: null,
      baseline: clone(window.ARTS_BASELINE_PRESET),
      mapping: {}
    };
  }
  function loadState() {
    var s = defaultState();
    try {
      var saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (saved) {
        s.settings = Object.assign(s.settings, saved.settings || {});
        if (saved.current) s.current = saved.current;
        if (saved.baseline) s.baseline = saved.baseline;
        if (saved.mapping) s.mapping = saved.mapping;
      }
    } catch (e) { /* 壞掉就用預設 */ }
    return s;
  }
  function save() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* 空間不足時略過 */ }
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
  function setStatus(id, cls, html) { var el = $(id); el.className = 'status ' + (cls || ''); el.innerHTML = html; }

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
    var t = { apply: 0, ret: 0, pend: 0, pass: 0, cum: 0 };
    rows.forEach(function (r) { ['apply', 'ret', 'pend', 'pass', 'cum'].forEach(function (k) { t[k] += r[k] || 0; }); });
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
    return all.map(function (n) { return curMap[n] || { name: n, apply: 0, ret: 0, pend: 0, pass: 0, cum: 0, missing: true }; });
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
    return Object.assign({ v: pctText(r, dec), c: (c || '') + low }, extra || {});
  }
  function R(r, withRate) {
    if (!withRate) return N(r.ret, 'ret');
    var rate = r.apply ? Math.round(r.ret / r.apply * 100) + '%' : '0%';
    return T(fmt(r.ret) + ' ( ' + rate + ' )', 'ret');
  }

  function labels() {
    var s = state.settings, y = num(s.year), prev = state.baseline.prevYear || (y - 1);
    var m = String(s.cutoff || '').split(/[.\/-]/);
    return {
      y: y, prev: prev, period: s.period || '本期', cutoff: s.cutoff || '', made: s.made || '',
      month: m.length >= 2 ? parseInt(m[1], 10) : '',
      cumH: '累計至' + (s.cutoff || '') + '活動統計通過數',
      sameH: prev + '年同期活動統計通過數',
      pctSameH: '與同期活動通過數之百分比',
      totalH: prev + '年度活動總數',
      pctTotalH: '與' + prev + '年度通過數之百分比'
    };
  }
  function statHead(L, firstCols, tail) {
    var h1 = firstCols.map(function (t) { return T(t, '', { rs: 2 }); })
      .concat([T(L.period + '申報活動數量統計', '', { cs: 4 }), T(L.cumH, '', { rs: 2 }), T(L.sameH, '', { rs: 2 }),
        T(L.pctSameH, '', { rs: 2 }), T(L.totalH, '', { rs: 2 })])
      .concat((tail || []).map(function (t) { return T(t, '', { rs: 2 }); }));
    var h2 = [T('申報數量'), T('退回數量'), T('待審核數量'), T('通過數量', 'pass')];
    return [h1, h2];
  }
  function statCells(r, same, total, opt) {
    opt = opt || {};
    var cells = [N(r.apply), R(r, opt.rate), N(r.pend), N(r.pass), N(r.cum, opt.noCum ? '' : 'cum'), N(same, opt.noCum ? '' : 'prev'),
      P(r.cum, same, opt.dec, opt.noCum ? '' : 'cum')];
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
      id: 't1', sheet: '表一', cls: 't1',
      title: '【表一】' + L.y + '年度至' + L.month + '月底臺中市藝文活動統計表', date: L.made,
      head: [[T('本市'), T(L.cumH), T(L.period + '份新增活動通過數'), T(L.sameH), T(L.pctSameH)]],
      body: [[T('臺中', 'name c'), N(city.cum), N(city.pass, 'c'), N(allSame), P(city.cum, allSame, 0)]],
      notes: ['註：篩選時間' + (state.settings.start || '') + '起至' + L.cutoff]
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
        var row = (k === i3 ? [T(no, 'no', { rs: j - i3 })] : []).concat([T(r.name, 'name')], statCells(r, sameOf(r.name), tv), [P(r.cum, tv, 0, 'cum')]);
        b3.push(row);
      }
      i3 = j;
    }
    var aSub = gs.agency;
    b3.push(markRow([T('小計', 'label', { cs: 2 })].concat(statCells(aSub, aSub.same, aSub.total, { noCum: true }), [P(aSub.cum, aSub.total, 0)]), 'sub'));
    var cl = [gs.culture, gs.library];
    [['culture', '文化局+文資處+中美館'], ['library', '市立圖書館']].forEach(function (x, idx) {
      var gsum = gs[x[0]];
      b3.push((idx === 0 ? [T(nextNo, 'no', { rs: 2 })] : []).concat([T(x[1], 'name')], statCells(gsum, gsum.same, gsum.total), [P(gsum.cum, gsum.total, 0, 'cum')]));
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
      b4.push([T(i + 1, 'no'), T(r.name, 'name')].concat(statCells(r, sameOf(r.name), tv), [P(r.cum, tv, 0, 'cum')]));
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
      (c.rs > 1 ? ' rowspan="' + c.rs + '"' : '') + '>' + esc(c.v) + '</' + tag + '>';
  }
  function renderReport() {
    var el = $('report');
    if (!state.current) {
      el.innerHTML = '<div class="empty">請先在上方載入「本期統計表」，報表會出現在這裡。</div>';
      $('toolbar').style.display = 'none';
      return;
    }
    $('toolbar').style.display = '';
    var html = buildModels().map(function (m) {
      return '<div class="sheet" id="' + m.id + '"><div class="attach">附件一</div>' +
        '<h3 class="' + (m.center ? 'center' : '') + '">' + esc(m.title) + '</h3>' +
        '<div class="date">' + esc(m.date) + '</div>' +
        '<table class="rt ' + (m.cls || '') + '"><thead>' +
        m.head.map(function (r) { return '<tr>' + r.map(function (c) { return cellHtml('th', c); }).join('') + '</tr>'; }).join('') +
        '</thead><tbody>' +
        m.body.map(function (r) { return '<tr' + (r.rowClass ? ' class="' + r.rowClass + '"' : '') + '>' + r.map(function (c) { return cellHtml('td', c); }).join('') + '</tr>'; }).join('') +
        '</tbody></table>' +
        m.notes.map(function (n) { return typeof n === 'string' ? '<div class="note">' + esc(n) + '</div>' : '<div class="note ' + n.c + '">' + esc(n.t) + '</div>'; }).join('') +
        '</div>';
    }).join('');
    el.innerHTML = html;
    var w = state.current.warnings || [];
    $('checkMsg').textContent = w.length ? '⚠ ' + w.join('；') : '已核對：各表總計與明細加總一致。';
  }

  // ── 匯出 Excel ─────────────────────────────────────────
  function modelToSheet(m) {
    var rows = [[m.title], [m.date]], merges = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }];
    var occupied = {};
    function place(list, rowIdx, isNum) {
      var out = rows[rowIdx] = rows[rowIdx] || [];
      var c = 0;
      list.forEach(function (cell) {
        while (occupied[rowIdx + ',' + c]) c++;
        out[c] = cell.x !== undefined ? cell.x : cell.v;
        var rs = cell.rs || 1, cs = cell.cs || 1;
        for (var dr = 0; dr < rs; dr++) for (var dc = 0; dc < cs; dc++) occupied[(rowIdx + dr) + ',' + (c + dc)] = true;
        if (rs > 1 || cs > 1) merges.push({ s: { r: rowIdx, c: c }, e: { r: rowIdx + rs - 1, c: c + cs - 1 } });
        c += cs;
      });
    }
    var r0 = rows.length;
    m.head.forEach(function (h, i) { place(h, r0 + i); });
    var r1 = r0 + m.head.length;
    m.body.forEach(function (b, i) { place(b, r1 + i); });
    for (var i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = [];
    m.notes.forEach(function (n) { rows.push([typeof n === 'string' ? n : n.t]); });
    var ws = XLSX.utils.aoa_to_sheet(rows);
    ws['!merges'] = merges;
    ws['!cols'] = [{ wch: 6 }, { wch: 22 }].concat(new Array(10).fill({ wch: 12 }));
    return ws;
  }
  function exportExcel() {
    var wb = XLSX.utils.book_new();
    buildModels().forEach(function (m) { XLSX.utils.book_append_sheet(wb, modelToSheet(m), m.sheet); });
    var s = state.settings;
    var data = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    download(new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
      s.year + '年藝文網活動統計表_' + String(s.cutoff || '').replace(/\./g, '') + '.xlsx');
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

  // ── 原始資料（去年全年）────────────────────────────────
  function parseDate(v) {
    if (v instanceof Date) return v;
    if (typeof v === 'number') { var d = XLSX.SSF.parse_date_code(v); return d ? new Date(d.y, d.m - 1, d.d) : null; }
    var m = /(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/.exec(String(v || ''));
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function parseRaw(wb) {
    var ws = wb.Sheets[wb.SheetNames[0]];
    var rows = XLSX.utils.sheet_to_json(ws, { defval: null });
    if (!rows.length || !('申報人員' in rows[0])) throw new Error('找不到「申報人員」欄位，這看起來不是藝文網的活動原始資料。');
    var hasStatus = '資料狀態' in rows[0];
    var recs = [], years = {}, skipped = 0;
    rows.forEach(function (r) {
      if (hasStatus && r['資料狀態'] !== '通過') { skipped++; return; }
      var start = parseDate(r['活動展演起日']);
      if (start) years[start.getFullYear()] = (years[start.getFullYear()] || 0) + 1;
      recs.push({ rep: r['申報人員'] == null ? '' : String(r['申報人員']), date: parseDate(r['申報日期']) });
    });
    var year = +Object.keys(years).sort(function (a, b) { return years[b] - years[a]; })[0] || null;
    return { recs: recs, year: year, skipped: skipped };
  }
  function rawAggregate(cutoff) {
    var byRep = {}, total = {}, same = {};
    rawData.recs.forEach(function (rec) {
      var e = byRep[rec.rep] = byRep[rec.rep] || { rep: rec.rep, n: 0, nSame: 0 };
      e.n++;
      if (cutoff && rec.date && rec.date <= cutoff) e.nSame++;
    });
    Object.keys(byRep).forEach(function (k) {
      var e = byRep[k];
      e.auto = C.classify(e.rep);
      e.cls = C.classify(e.rep, state.mapping);
      var u = e.cls.unit, p = pairOf(u), tk = p ? pairKey(p) : u;
      total[tk] = (total[tk] || 0) + e.n;
      same[u] = (same[u] || 0) + e.nSame;
    });
    return { byRep: byRep, total: total, same: same };
  }
  function rawCutoffDate() {
    var v = $('rawCutoff').value;
    if (!v) return null;
    var p = v.split('-');
    return new Date(+p[0], +p[1] - 1, +p[2], 23, 59, 59);
  }
  function renderRaw() {
    if (!rawData) { $('rawPanel').hidden = true; return; }
    $('rawPanel').hidden = false;
    var agg = rawAggregate(rawCutoffDate());
    var g = {};
    Object.keys(agg.total).forEach(function (u) { var gg = u.indexOf('+') >= 0 ? 'library' : C.groupOf(u); g[gg] = (g[gg] || 0) + agg.total[u]; });
    $('rawSummary').textContent = '共 ' + rawData.recs.length.toLocaleString() + ' 筆通過資料（' + (rawData.year || '?') + '年）：' +
      GROUP_ORDER.map(function (k) { return C.GROUPS[k].title + ' ' + (g[k] || 0).toLocaleString(); }).join('、');

    var only = $('rawOnlyOther').checked, q = $('rawSearch').value.trim();
    var list = Object.keys(agg.byRep).map(function (k) { return agg.byRep[k]; })
      .filter(function (e) { return (!only || e.cls.unit === '其他' || state.mapping[e.rep]) && (!q || e.rep.indexOf(q) >= 0 || e.cls.unit.indexOf(q) >= 0); })
      .sort(function (a, b) { return b.n - a.n; });
    var opts = unitOptions();
    $('mapTable').innerHTML = '<tr><th>申報人員</th><th>筆數</th><th>歸到</th><th>判斷依據</th></tr>' +
      (list.length ? list.map(function (e) {
        return '<tr class="' + (state.mapping[e.rep] ? 'custom' : '') + '"><td>' + esc(e.rep || '（空白）') + '</td><td class="num">' + e.n + '</td>' +
          '<td><select data-rep="' + esc(e.rep) + '">' + opts.replace('value="' + esc(e.cls.unit) + '"', 'value="' + esc(e.cls.unit) + '" selected') + '</select></td>' +
          '<td class="muted">' + esc(e.cls.rule) + (state.mapping[e.rep] ? '（自動：' + esc(e.auto.unit) + '）' : '') + '</td></tr>';
      }).join('') : '<tr><td colspan="4" class="muted">沒有符合的項目</td></tr>');
  }
  var _opts = null;
  function unitOptions() {
    if (_opts) return _opts;
    _opts = GROUP_ORDER.map(function (g) {
      return '<optgroup label="' + esc(C.GROUPS[g].title) + '">' + C.GROUPS[g].units.map(function (u) {
        return '<option value="' + esc(u) + '">' + esc(u) + '</option>';
      }).join('') + '</optgroup>';
    }).join('');
    return _opts;
  }
  function applyRaw(kind) {
    var cutoff = rawCutoffDate();
    var agg = rawAggregate(cutoff);
    if (kind === 'total') {
      state.baseline.total = agg.total;
      if (rawData.year) state.baseline.prevYear = rawData.year - 1911;
      state.baseline.source = '去年原始資料（' + (rawData.year || '') + '年，' + rawData.recs.length + '筆）';
    } else {
      if (!cutoff) { alert('請先設定去年同期截止日'); return; }
      state.baseline.same = agg.same;
      state.baseline.sameLabel = '申報日期累計至' + (cutoff.getFullYear() - 1911) + '.' + (cutoff.getMonth() + 1) + '.' + cutoff.getDate();
      if (rawData.year) state.baseline.prevYear = rawData.year - 1911;
    }
    save(); refreshAll();
  }

  // ── 基準編輯畫面 ───────────────────────────────────────
  function renderBaselineStatus() {
    var b = state.baseline;
    var nSame = Object.keys(b.same).length, nTotal = Object.keys(b.total).length;
    setStatus('statusBaseline', nSame && nTotal ? 'ok' : 'warn',
      '<b>' + esc(b.prevYear) + '年</b>：同期 ' + nSame + ' 個單位（' + esc(b.sameLabel || '') + '）、年度總數 ' + nTotal + ' 個單位' +
      (b.source ? '<br><span class="muted">來源：' + esc(b.source) + '</span>' : '') +
      (pendingLastStat ? '<div class="btnrow"><span>已讀取去年統計表，要套用成：</span>' +
        '<button class="btn primary" id="btnLsSame">去年同期通過數</button><button class="btn" id="btnLsTotal">去年度總數（12月底的檔）</button></div>' : ''));
    if (pendingLastStat) {
      $('btnLsSame').onclick = function () { applyLastStat('same'); };
      $('btnLsTotal').onclick = function () { applyLastStat('total'); };
    }
  }
  function applyLastStat(kind) {
    var out = {};
    GROUP_ORDER.forEach(function (g) {
      pendingLastStat.groups[g].forEach(function (r) { out[r.name] = r.cum; });
    });
    if (kind === 'same') {
      state.baseline.same = out;
      state.baseline.sameLabel = '去年同期統計表';
    } else {
      PAIRS.forEach(function (p) { if (out[p[0]] != null || out[p[1]] != null) { out[pairKey(p)] = (out[p[0]] || 0) + (out[p[1]] || 0); delete out[p[0]]; delete out[p[1]]; } });
      state.baseline.total = out;
      state.baseline.source = '去年統計表（年底）';
    }
    pendingLastStat = null;
    save(); refreshAll();
  }
  function renderBaselineEditor() {
    var b = state.baseline;
    $('blYear').value = b.prevYear || '';
    $('blSameLabel').value = b.sameLabel || '';
    var html = '<tr><th>機關</th><th>同期通過數</th><th>年度活動總數</th></tr>';
    GROUP_ORDER.forEach(function (g) {
      html += '<tr class="grouphead"><td colspan="3">' + esc(C.GROUPS[g].title) + '</td></tr>';
      var names = C.GROUPS[g].units.slice();
      Object.keys(b.same).concat(Object.keys(b.total)).forEach(function (n) {
        if (n.indexOf('+') < 0 && names.indexOf(n) < 0 && C.groupOf(n) === g) names.push(n);
      });
      names.forEach(function (n) {
        var p = pairOf(n), tCell;
        if (p) {
          tCell = p[0] === n ? '<input data-k="total" data-n="' + esc(pairKey(p)) + '" value="' + (b.total[pairKey(p)] != null ? b.total[pairKey(p)] : '') + '"> <span class="muted">（與' + esc(p[1]) + '合計）</span>'
            : '<span class="muted">併入' + esc(p[0]) + '</span>';
        } else tCell = '<input data-k="total" data-n="' + esc(n) + '" value="' + (b.total[n] != null ? b.total[n] : '') + '">';
        html += '<tr><td>' + esc(n) + '</td><td><input data-k="same" data-n="' + esc(n) + '" value="' + (b.same[n] != null ? b.same[n] : '') + '"></td><td>' + tCell + '</td></tr>';
      });
    });
    $('baselineTable').innerHTML = html;
  }

  // ── 設定欄位 ───────────────────────────────────────────
  var SETTING_FIELDS = { setYear: 'year', setMade: 'made', setPeriod: 'period', setCutoff: 'cutoff', setStart: 'start', setThreshold: 'threshold' };
  function fillSettings() {
    Object.keys(SETTING_FIELDS).forEach(function (id) { $(id).value = state.settings[SETTING_FIELDS[id]]; });
    $('setHighlight').checked = !!state.settings.highlight;
  }
  function renderCurrentStatus() {
    var c = state.current;
    if (!c) { setStatus('statusCurrent', '', '尚未載入'); return; }
    var w = c.warnings.length;
    setStatus('statusCurrent', w ? 'warn' : 'ok', '已載入：<b>' + esc(c.fileName) + '</b>（' + c.found.join('、') + '）<br>' +
      '本期通過 ' + fmt(c.city.pass) + '、當年度累計 ' + fmt(c.city.cum) + (w ? '<br>⚠ ' + esc(c.warnings.join('；')) : ''));
  }
  function refreshAll() {
    renderCurrentStatus();
    renderBaselineStatus();
    if (!$('baselinePanel').hidden) renderBaselineEditor();
    renderRaw();
    renderReport();
  }

  // ── 事件 ───────────────────────────────────────────────
  function onCurrentFile(file) {
    if (!file) return;
    readWorkbook(file).then(function (wb) {
      var parsed = parseStatWorkbook(wb);
      if (!parsed.found.length) throw new Error('找不到「表1」「表2-1」等工作表，請確認是藝文網匯出的統計表。');
      parsed.fileName = file.name;
      state.current = parsed;
      save(); refreshAll();
    }).catch(function (e) { setStatus('statusCurrent', 'err', '讀取失敗：' + esc(e.message)); });
  }
  function bind() {
    var drop = $('dropCurrent');
    $('fileCurrent').onchange = function (e) { onCurrentFile(e.target.files[0]); e.target.value = ''; };
    ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
    drop.addEventListener('drop', function (e) { onCurrentFile(e.dataTransfer.files[0]); });

    Object.keys(SETTING_FIELDS).forEach(function (id) {
      $(id).addEventListener('input', function () { state.settings[SETTING_FIELDS[id]] = id === 'setYear' ? num($(id).value) : $(id).value; save(); renderReport(); });
    });
    $('setHighlight').onchange = function () { state.settings.highlight = $('setHighlight').checked; save(); renderReport(); };

    $('fileRaw').onchange = function (e) {
      var f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      readWorkbook(f).then(function (wb) {
        rawData = parseRaw(wb);
        $('rawFileName').textContent = f.name;
        var m = String(state.settings.cutoff || '').split(/[.\/-]/);
        var y = rawData.year || (num(state.settings.year) + 1911 - 1);
        if (m.length >= 3) $('rawCutoff').value = y + '-' + ('0' + m[1]).slice(-2) + '-' + ('0' + m[2]).slice(-2);
        renderRaw();
        $('rawPanel').scrollIntoView({ behavior: 'smooth' });
      }).catch(function (err) { alert('讀取失敗：' + err.message); });
    };
    $('rawCutoff').onchange = renderRaw;
    $('rawOnlyOther').onchange = renderRaw;
    $('rawSearch').oninput = renderRaw;
    $('btnApplyTotal').onclick = function () { applyRaw('total'); };
    $('btnApplySame').onclick = function () { applyRaw('same'); };
    $('mapTable').addEventListener('change', function (e) {
      var sel = e.target.closest('select');
      if (!sel) return;
      var rep = sel.getAttribute('data-rep');
      if (C.classify(rep).unit === sel.value) delete state.mapping[rep]; else state.mapping[rep] = sel.value;
      save(); renderRaw();
    });

    $('fileLastStat').onchange = function (e) {
      var f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      readWorkbook(f).then(function (wb) {
        pendingLastStat = parseStatWorkbook(wb);
        if (!pendingLastStat.found.length) { pendingLastStat = null; throw new Error('找不到統計表的工作表'); }
        renderBaselineStatus();
      }).catch(function (err) { alert('讀取失敗：' + err.message); });
    };
    $('btnEditBaseline').onclick = function () {
      var p = $('baselinePanel');
      p.hidden = !p.hidden;
      if (!p.hidden) { renderBaselineEditor(); p.scrollIntoView({ behavior: 'smooth' }); }
    };
    $('baselineTable').addEventListener('input', function (e) {
      var inp = e.target, k = inp.getAttribute('data-k'), n = inp.getAttribute('data-n');
      if (!k) return;
      var v = inp.value.trim();
      if (v === '') delete state.baseline[k][n]; else state.baseline[k][n] = num(v);
      save(); renderBaselineStatus(); renderReport();
    });
    $('blYear').oninput = function () { state.baseline.prevYear = num($('blYear').value); save(); renderBaselineStatus(); renderReport(); };
    $('blSameLabel').oninput = function () { state.baseline.sameLabel = $('blSameLabel').value; save(); renderBaselineStatus(); };

    $('btnExportBaseline').onclick = function () {
      download(new Blob([JSON.stringify({ baseline: state.baseline, mapping: state.mapping }, null, 2)], { type: 'application/json' }),
        '藝文網基準_' + state.baseline.prevYear + '年.json');
    };
    $('fileBaselineJson').onchange = function (e) {
      var f = e.target.files[0]; e.target.value = '';
      if (!f) return;
      f.text().then(function (t) {
        var o = JSON.parse(t);
        if (!o.baseline || !o.baseline.same) throw new Error('格式不對');
        state.baseline = o.baseline;
        if (o.mapping) state.mapping = o.mapping;
        save(); refreshAll();
      }).catch(function (err) { alert('匯入失敗：' + err.message); });
    };
    $('btnResetBaseline').onclick = function () {
      if (!confirm('要把去年基準還原成預設的 114 年數字嗎？（自訂的申報人員對照會保留）')) return;
      state.baseline = clone(window.ARTS_BASELINE_PRESET);
      save(); refreshAll();
    };
    $('btnPrint').onclick = function () { window.print(); };
    $('btnExcel').onclick = exportExcel;
  }

  // 供測試用
  window.ArtsApp = { state: state, parseStatWorkbook: parseStatWorkbook, buildModels: buildModels, refreshAll: refreshAll, save: save };

  fillSettings();
  bind();
  refreshAll();
})();
