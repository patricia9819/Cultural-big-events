/**
 * 文字解析：時間、日期、重複規則、金額。
 * 這個檔案只用純 JavaScript，不呼叫任何 Google 服務，方便在電腦上測試。
 * 所有日期都以「台灣時間 (UTC+8)」計算，不受伺服器時區影響。
 */

var TZ_OFFSET_MS = 8 * 3600 * 1000; // 台灣沒有日光節約時間，固定 +8
var WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六'];

/** 現在時間。測試時會被替換成假的時間。 */
function now_() { return new Date(); }

/** 把 Date 轉成台灣當地的年月日時分。 */
function wall_(date) {
  var d = new Date(date.getTime() + TZ_OFFSET_MS);
  return {
    y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(),
    h: d.getUTCHours(), mi: d.getUTCMinutes(), dow: d.getUTCDay()
  };
}

/** 由台灣當地的年月日時分建立 Date。月、日超出範圍會自動進位。 */
function fromWall_(y, m, d, h, mi) {
  return new Date(Date.UTC(y, m - 1, d, h || 0, mi || 0) - TZ_OFFSET_MS);
}

function pad2_(n) { return (n < 10 ? '0' : '') + n; }
function daysInMonth_(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function formatTime_(h, mi) { return pad2_(h) + ':' + pad2_(mi); }

/** 12/18（四）08:00 */
function formatDateTime_(date, opt) {
  var w = wall_(date);
  var s = w.m + '/' + w.d + '（' + WEEKDAY_NAMES[w.dow] + '）';
  if (!opt || !opt.dateOnly) s += ' ' + formatTime_(w.h, w.mi);
  return s;
}

/** 2026-12-18 */
function dateKey_(date) {
  var w = wall_(date);
  return w.y + '-' + pad2_(w.m) + '-' + pad2_(w.d);
}

/** 今天/明天/後天/日期 的口語說法 */
function friendlyDay_(date, now) {
  var a = wall_(date), b = wall_(now);
  var diff = Math.round((Date.UTC(a.y, a.m - 1, a.d) - Date.UTC(b.y, b.m - 1, b.d)) / 86400000);
  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  if (diff === 2) return '後天';
  return a.m + '/' + a.d + '（' + WEEKDAY_NAMES[a.dow] + '）';
}

var CN_DIGITS = { '零': 0, '〇': 0, '一': 1, '二': 2, '兩': 2, '两': 2, '三': 3, '四': 4,
  '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };

/** 「十二」「二十五」「三」→ 數字；本身是阿拉伯數字就直接轉。 */
function cnNumber_(s) {
  if (s == null || s === '') return NaN;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  if (s === '十') return 10;
  var m = /^([一二兩两三四五六七八九])?十([一二三四五六七八九])?$/.exec(s);
  if (m) return (m[1] ? CN_DIGITS[m[1]] : 1) * 10 + (m[2] ? CN_DIGITS[m[2]] : 0);
  if (s.length === 1 && s in CN_DIGITS) return CN_DIGITS[s];
  return NaN;
}

/** 全形數字、符號轉半形，並整理空白。 */
function normalizeText_(s) {
  return String(s == null ? '' : s)
    .replace(/[０-９Ａ-Ｚａ-ｚ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
    .replace(/：/g, ':').replace(/／/g, '/').replace(/＄/g, '$').replace(/．/g, '.').replace(/＠/g, '@')
    .replace(/\u3000/g, ' ').replace(/[ \t]+/g, ' ')
    .trim();
}

var NUM_ = '(\\d{1,2}|[零〇一二兩两三四五六七八九十]{1,3})';

/**
 * 在文字中找時間，例如：8:00、08:30、8點、8點半、晚上7點15分、下午3點、中午。
 * 回傳 { h, mi, index, length } 或 null。
 */
function findTime_(text) {
  var period = '(凌晨|清晨|早上|上午|中午|下午|傍晚|晚上|半夜|今晚|早|晚)?';
  var re = new RegExp(period + '\\s*(?:' +
    '(\\d{1,2}):(\\d{2})' + '|' +
    NUM_ + '\\s*[點点](?:\\s*(半|' + NUM_ + '\\s*分?))?' + ')');
  var m = re.exec(text);
  if (!m) {
    var noon = /中午/.exec(text);
    if (noon) return { h: 12, mi: 0, index: noon.index, length: 2 };
    return null;
  }
  var p = m[1] || '';
  var h, mi;
  if (m[2] != null) { h = parseInt(m[2], 10); mi = parseInt(m[3], 10); }
  else {
    h = cnNumber_(m[4]);
    mi = m[5] === '半' ? 30 : (m[6] != null ? cnNumber_(m[6]) : 0);
  }
  if (isNaN(h) || isNaN(mi) || h > 24 || mi > 59) return null;
  if (/下午|傍晚|晚上|今晚|^晚$/.test(p) && h < 12) h += 12;
  if (p === '中午' && h < 6) h += 12;            // 中午1點 → 13:00
  if (/半夜|凌晨/.test(p) && h === 12) h = 0;
  if (h === 24) h = 0;
  return { h: h, mi: mi, index: m.index, length: m[0].length };
}

/** 從文字中移除一段，並整理空白。 */
function cut_(text, index, length) {
  return (text.slice(0, index) + ' ' + text.slice(index + length)).replace(/\s+/g, ' ').trim();
}

function cleanTitle_(s) {
  return s.replace(/^[\s,，、:;；的要記得在]+/, '').replace(/[\s,，、;；的]+$/, '').trim();
}

/** 「每週一三五」→ [1,3,5]；「每週日」→ [0] */
function parseWeekdays_(s) {
  var out = [];
  s.replace(/[日天一二三四五六]/g, function (c) {
    var n = (c === '日' || c === '天') ? 0 : CN_DIGITS[c];
    if (out.indexOf(n) < 0) out.push(n);
    return c;
  });
  return out.sort();
}

/**
 * 解析「什麼時候 + 做什麼」。
 * 支援：
 *   明天 8:00 帶便當 / 後天晚上7點 聚餐 / 12/25 18:30 交換禮物 / 2027/1/3 9點 看牙醫
 *   下週三 14:00 家長會 / 30分鐘後 關火 / 2小時後 收衣服 / 下午3點 接小孩
 *   每天 21:00 / 平日 7:00 / 週末 9點 / 每週一三五 19:00 / 每月25號
 * opts.multiTime：允許多個時間（吃藥：每天 8:00 20:00）
 * opts.defaultTime：沒寫時間時的預設值 {h, mi}（繳費預設早上 9 點）
 * opts.namedTimes：{ '早餐': '08:00', ... } 這種代稱
 * 回傳 { ok, title, repeat, times:[{h,mi}], date:{y,m,d}|null, dateGiven, flexWeekday, relativeAt }
 */
function parseSchedule_(input, now, opts) {
  opts = opts || {};
  now = now || now_();
  var text = normalizeText_(input).replace(/^(提醒)?(我|大家|全家|一下)\s*/, '');
  var nw = wall_(now);
  var res = { ok: true, title: '', repeat: '', times: [], date: null, dateGiven: false,
    flexWeekday: false, relativeAt: null };
  var forcePm = false;
  var m;

  // 相對時間：30分鐘後 / 2小時後 / 1個半小時後 / 半小時後
  m = new RegExp('(?:' + NUM_ + '\\s*(?:個)?\\s*(半)?|(半)\\s*(?:個)?)\\s*(分鐘|分|小時|鐘頭)(?:之)?後').exec(text);
  if (m) {
    var n = m[3] ? 0 : cnNumber_(m[1]);
    if (isNaN(n)) return { ok: false, error: '看不懂時間「' + m[0] + '」' };
    var half = (m[2] || m[3]) ? 0.5 : 0;
    var ms = /分/.test(m[4]) ? n * 60000 : (n + half) * 3600000;
    res.relativeAt = new Date(Math.ceil((now.getTime() + ms) / 60000) * 60000);
    var rw = wall_(res.relativeAt);
    res.times = [{ h: rw.h, mi: rw.mi }];
    res.title = cleanTitle_(cut_(text, m.index, m[0].length));
    if (!res.title) return { ok: false, error: '要提醒什麼呢？例如：提醒 30分鐘後 關火' };
    return res;
  }

  // 重複規則
  if ((m = /每(?:天|日)|天天/.exec(text))) {
    res.repeat = 'daily';
  } else if ((m = /(?:每個?)?(?:平日|工作日|上班日)/.exec(text))) {
    res.repeat = 'weekly:1,2,3,4,5';
  } else if ((m = /(?:每個?)?(?:週末|周末|假日)/.exec(text))) {
    res.repeat = 'weekly:0,6';
  } else if ((m = /每(?:個)?(?:週|周|星期|禮拜|礼拜)\s*([日天一二三四五六、,，]+)/.exec(text))) {
    var days = parseWeekdays_(m[1]);
    if (!days.length) return { ok: false, error: '看不懂星期幾' };
    res.repeat = 'weekly:' + days.join(',');
  } else if ((m = new RegExp('每(?:個)?月\\s*' + NUM_ + '\\s*[號号日]').exec(text))) {
    var md = cnNumber_(m[1]);
    if (isNaN(md) || md < 1 || md > 31) return { ok: false, error: '每月幾號要在 1～31 之間' };
    res.repeat = 'monthly:' + md;
  }
  if (res.repeat) text = cut_(text, m.index, m[0].length);

  var y = nw.y, mo = nw.m, d = nw.d;
  if (!res.repeat) {
    if ((m = /(大後天|後天|后天|明天|明日|明早|明晚|今天|今日|今晚)/.exec(text))) {
      var add = { '今天': 0, '今日': 0, '今晚': 0, '明天': 1, '明日': 1, '明早': 1, '明晚': 1,
        '後天': 2, '后天': 2, '大後天': 3 }[m[1]];
      var t = wall_(fromWall_(y, mo, d + add, 12, 0));
      y = t.y; mo = t.m; d = t.d;
      res.dateGiven = true;
      forcePm = /晚/.test(m[1]);
      text = cut_(text, m.index, m[0].length);
    } else if ((m = /(?:(\d{4})[\/\-.年])?(\d{1,2})[\/\-月](\d{1,2})[日號号]?/.exec(text))) {
      var yy = m[1] ? parseInt(m[1], 10) : y;
      mo = parseInt(m[2], 10); d = parseInt(m[3], 10);
      if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth_(yy, mo)) {
        return { ok: false, error: '日期「' + m[0] + '」不存在' };
      }
      y = yy;
      if (!m[1] && fromWall_(y, mo, d, 23, 59) < now) y += 1; // 今年已過 → 明年
      res.dateGiven = true;
      text = cut_(text, m.index, m[0].length);
    } else if ((m = /(下|這|这|本)?(?:個)?(?:週|周|星期|禮拜)\s*([日天一二三四五六])/.exec(text))) {
      var target = (m[2] === '日' || m[2] === '天') ? 0 : CN_DIGITS[m[2]];
      var diff = (target - nw.dow + 7) % 7;
      if (m[1] === '下') diff = ((target === 0 ? 7 : target) - (nw.dow === 0 ? 7 : nw.dow)) + 7;
      res.flexWeekday = !m[1] && diff === 0;
      var t2 = wall_(fromWall_(y, mo, d + diff, 12, 0));
      y = t2.y; mo = t2.m; d = t2.d;
      res.dateGiven = true;
      text = cut_(text, m.index, m[0].length);
    }
  }
  if (res.dateGiven) res.date = { y: y, m: mo, d: d };

  // 時間
  var named = opts.namedTimes || {};
  Object.keys(named).forEach(function (k) {
    var idx = text.indexOf(k);
    if (idx >= 0) {
      var hm = named[k].split(':');
      res.times.push({ h: +hm[0], mi: +hm[1] });
      text = cut_(text, idx, k.length).replace(/^[前後后]\s*|\s[前後后](?=\s|$)/, ' ').trim();
    }
  });
  var guard = 0;
  while (guard++ < 8) {
    if (res.times.length && !opts.multiTime) break;
    var tm = findTime_(text);
    if (!tm) break;
    if (forcePm && tm.h < 12) tm.h += 12;
    res.times.push({ h: tm.h, mi: tm.mi });
    text = cut_(text, tm.index, tm.length).replace(/^[、,，和跟及與]\s*/, '');
  }
  if (!res.times.length) {
    if (opts.defaultTime) res.times.push({ h: opts.defaultTime.h, mi: opts.defaultTime.mi });
    else return { ok: false, error: '請告訴我幾點，例如：明天 8:00 帶便當' };
  }
  res.times.sort(function (a, b) { return (a.h * 60 + a.mi) - (b.h * 60 + b.mi); });
  res.title = cleanTitle_(text.replace(/\s[、,，和跟及與](?=\s|$)/g, ' '));
  return res;
}

/**
 * 依解析結果算出某個時段的第一次時間。
 * 回傳 { ok:true, at:Date } 或 { ok:false, error }
 */
function firstOccurrence_(sched, time, now) {
  now = now || now_();
  if (sched.relativeAt) return { ok: true, at: sched.relativeAt };
  if (sched.repeat) {
    var n = nextOccurrence_(sched.repeat, time.h, time.mi, now);
    return n ? { ok: true, at: n } : { ok: false, error: '找不到下一次的時間' };
  }
  var w = wall_(now);
  var dt = sched.date || { y: w.y, m: w.m, d: w.d };
  var at = fromWall_(dt.y, dt.m, dt.d, time.h, time.mi);
  if (at <= now && sched.flexWeekday) at = fromWall_(dt.y, dt.m, dt.d + 7, time.h, time.mi);
  if (at <= now) {
    if (sched.dateGiven) return { ok: false, error: formatDateTime_(at) + ' 已經過了喔' };
    at = fromWall_(dt.y, dt.m, dt.d + 1, time.h, time.mi); // 只講時間且已過 → 明天
  }
  return { ok: true, at: at };
}

/** 依重複規則，找出「晚於 after」的下一次時間。 */
function nextOccurrence_(repeat, h, mi, after) {
  var w = wall_(after);
  for (var i = 0; i <= 400; i++) {
    var cw = wall_(fromWall_(w.y, w.m, w.d + i, 12, 0));
    var ok = false;
    if (repeat === 'daily') ok = true;
    else if (repeat.indexOf('weekly:') === 0) {
      ok = repeat.slice(7).split(',').indexOf(String(cw.dow)) >= 0;
    } else if (repeat.indexOf('monthly:') === 0) {
      var want = parseInt(repeat.slice(8), 10);
      ok = cw.d === Math.min(want, daysInMonth_(cw.y, cw.m)); // 31 號遇到小月 → 月底
    }
    if (!ok) continue;
    var t = fromWall_(cw.y, cw.m, cw.d, h, mi);
    if (t > after) return t;
  }
  return null;
}

/** 檢查 AI 給的重複規則格式。 */
function validRepeat_(r) {
  return r === '' || r === 'daily' || /^weekly:[0-6](,[0-6])*$/.test(r) ||
    /^monthly:([1-9]|[12]\d|3[01])$/.test(r);
}

/** 重複規則的中文說明。 */
function describeRepeat_(repeat) {
  if (!repeat) return '';
  if (repeat === 'daily') return '每天';
  if (repeat === 'weekly:1,2,3,4,5') return '平日';
  if (repeat === 'weekly:0,6') return '週末';
  if (repeat.indexOf('weekly:') === 0) {
    return '每週' + repeat.slice(7).split(',').map(function (n) { return WEEKDAY_NAMES[+n]; }).join('');
  }
  if (repeat.indexOf('monthly:') === 0) return '每月' + repeat.slice(8) + '號';
  return repeat;
}

/**
 * 從文字中抓金額：「電費 1,520元」「$820」「NT$1200」。
 * 回傳 { amount, rest } ；沒有金額時 amount 為 0。
 */
function extractAmount_(s) {
  var re = /(?:NT\$?|nt\$?|\$)\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?|(\d{1,3}(?:,\d{3})+|\d{2,})(?:\.\d{1,2})?\s*(?:元|塊錢?|圓)?/;
  var m = re.exec(s);
  if (!m) return { amount: 0, rest: s };
  var amount = parseFloat((m[1] || m[2]).replace(/,/g, ''));
  return { amount: amount, rest: cleanTitle_(cut_(s, m.index, m[0].length)) };
}

function formatMoney_(n) {
  return '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * 解析「1 3」「1,3」「2-4」「全部」或名稱，回傳 { all, numbers[], names[] }。
 */
function parseTargets_(s) {
  s = normalizeText_(s);
  if (/^(全部|所有|都|all)$/i.test(s)) return { all: true, numbers: [], names: [] };
  var numbers = [], names = [];
  s.split(/[、,，\s]+/).forEach(function (tk) {
    if (!tk) return;
    var r = /^#?(\d+)\s*[-~～到]\s*(\d+)$/.exec(tk);
    if (r) {
      for (var i = +r[1]; i <= +r[2] && i - r[1] < 100; i++) numbers.push(i);
    } else if (/^#?\d+$/.test(tk)) numbers.push(parseInt(tk.replace('#', ''), 10));
    else names.push(tk);
  });
  return { all: false, numbers: numbers, names: names };
}

/** 「21:00」「晚上9點」→ {h, mi}；看不懂回傳 null */
function parseClock_(s) {
  var t = findTime_(normalizeText_(s));
  return t ? { h: t.h, mi: t.mi } : null;
}
