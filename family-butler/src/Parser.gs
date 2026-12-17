/**
 * 文字解析：時間、提醒、購物品項、金額。
 * 這個檔案只用純 JavaScript，不呼叫任何 Google 服務，方便在電腦上測試。
 * 所有日期都以「台灣時間 (UTC+8)」計算，不受伺服器時區影響。
 */

var TZ_OFFSET_MS = 8 * 3600 * 1000; // 台灣沒有日光節約時間，固定 +8

var WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六'];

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

/** 2026-12-18（四）08:00 這種顯示格式。 */
function formatDateTime_(date, opt) {
  var w = wall_(date);
  var s = w.m + '/' + w.d + '（' + WEEKDAY_NAMES[w.dow] + '）';
  if (!opt || !opt.dateOnly) s += ' ' + pad2_(w.h) + ':' + pad2_(w.mi);
  return s;
}

function formatTime_(h, mi) { return pad2_(h) + ':' + pad2_(mi); }

function todayKey_(date) {
  var w = wall_(date);
  return w.y + '-' + pad2_(w.m) + '-' + pad2_(w.d);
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
  return String(s || '')
    .replace(/[０-９Ａ-Ｚａ-ｚ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
    .replace(/：/g, ':').replace(/／/g, '/').replace(/＄/g, '$').replace(/．/g, '.')
    .replace(/\u3000/g, ' ').replace(/[ \t]+/g, ' ')
    .trim();
}

var NUM_ = '(\\d{1,2}|[零〇一二兩两三四五六七八九十]{1,3})';

/**
 * 在文字中找時間，例如：8:00、08:30、8點、8點半、晚上7點15分、下午3點、中午。
 * 回傳 { h, mi, index, length } 或 null。
 */
function findTime_(text) {
  var period = '(凌晨|清晨|早上|上午|中午|下午|傍晚|晚上|半夜|今晚|早)?';
  var re = new RegExp(period + '\\s*(?:' +
    '(\\d{1,2}):(\\d{2})' + '|' +
    NUM_ + '\\s*[點点時](?:\\s*(半|' + NUM_ + '\\s*分?))?' + ')');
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
  if (/下午|傍晚|晚上|今晚/.test(p) && h < 12) h += 12;
  if (p === '中午' && h < 6) h += 12;            // 中午1點 → 13:00
  if (/半夜|凌晨/.test(p) && h === 12) h = 0;
  if (h === 24) h = 0;
  return { h: h, mi: mi, index: m.index, length: m[0].length };
}

/** 從文字中移除一段，並清掉多餘的空白與「的」「要」等連接字。 */
function cut_(text, index, length) {
  return (text.slice(0, index) + ' ' + text.slice(index + length)).replace(/\s+/g, ' ').trim();
}

function cleanReminderText_(s) {
  return s.replace(/^[\s,，、:的要記得]+/, '').replace(/[\s,，、]+$/, '').trim();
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
 * 解析提醒指令（不含開頭的「提醒」二字）。
 * 支援：
 *   明天 8:00 帶便當 / 後天晚上7點 聚餐 / 12/25 18:30 交換禮物 / 2027/1/3 9點 看牙醫
 *   30分鐘後 關火 / 2小時後 收衣服 / 下午3點 接小孩（今天，已過則明天）
 *   每天 21:00 倒垃圾 / 平日 7:00 起床 / 週末 9點 運動
 *   每週一 19:00 資源回收 / 每週二四 8點 倒垃圾 / 每月5號 9:00 繳房租
 * 回傳 { ok:true, text, at:Date, repeat:'', h, mi } 或 { ok:false, error }
 */
function parseReminder_(input, now) {
  now = now || new Date();
  var text = normalizeText_(input).replace(/^(我|大家|全家|一下)\s*/, '');
  var nw = wall_(now);
  var repeat = '';
  var y = nw.y, mo = nw.m, d = nw.d;
  var dateGiven = false;
  var forcePm = false;      // 「今晚 8點」→ 20:00
  var flexWeekday = false;  // 「週三 8點」今天就是週三但已過 → 下週三
  var m;

  // 相對時間：N分鐘後 / N小時後 / N個半小時後
  m = new RegExp('(?:' + NUM_ + '\\s*(?:個)?\\s*(半)?|(半)\\s*(?:個)?)\\s*(分鐘|分|小時|鐘頭)後').exec(text);
  if (m) {
    var n = m[3] ? 0 : cnNumber_(m[1]);
    if (isNaN(n)) return { ok: false, error: '看不懂時間「' + m[0] + '」' };
    var half = (m[2] || m[3]) ? 0.5 : 0;
    var ms = /分/.test(m[4]) ? n * 60000 : (n + half) * 3600000;
    var rest = cleanReminderText_(cut_(text, m.index, m[0].length));
    if (!rest) return { ok: false, error: '要提醒什麼呢？例如：提醒 30分鐘後 關火' };
    var at = new Date(Math.ceil((now.getTime() + ms) / 60000) * 60000);
    var aw = wall_(at);
    return { ok: true, text: rest, at: at, repeat: '', h: aw.h, mi: aw.mi };
  }

  // 重複規則
  if ((m = /每(?:天|日)|天天/.exec(text))) {
    repeat = 'daily';
  } else if ((m = /(?:每個?)?(?:平日|工作日|上班日)/.exec(text))) {
    repeat = 'weekly:1,2,3,4,5';
  } else if ((m = /(?:每個?)?(?:週末|周末|假日)/.exec(text))) {
    repeat = 'weekly:0,6';
  } else if ((m = /每(?:個)?(?:週|周|星期|禮拜|礼拜)\s*([日天一二三四五六、,，]+)/.exec(text))) {
    var days = parseWeekdays_(m[1]);
    if (!days.length) return { ok: false, error: '看不懂星期幾' };
    repeat = 'weekly:' + days.join(',');
  } else if ((m = new RegExp('每(?:個)?月\\s*' + NUM_ + '\\s*[號号日]').exec(text))) {
    var md = cnNumber_(m[1]);
    if (isNaN(md) || md < 1 || md > 31) return { ok: false, error: '每月幾號要在 1～31 之間' };
    repeat = 'monthly:' + md;
  }
  if (repeat) text = cut_(text, m.index, m[0].length);

  if (!repeat) {
    // 日期
    if ((m = /(大後天|後天|后天|明天|明日|今天|今日|今晚)/.exec(text))) {
      var add = { '今天': 0, '今日': 0, '今晚': 0, '明天': 1, '明日': 1, '後天': 2, '后天': 2, '大後天': 3 }[m[1]];
      var t = fromWall_(y, mo, d + add, 12, 0);
      var tw = wall_(t); y = tw.y; mo = tw.m; d = tw.d;
      dateGiven = true;
      forcePm = m[1] === '今晚';
      text = cut_(text, m.index, m[0].length);
    } else if ((m = /(?:(\d{4})[\/\-.年])?(\d{1,2})[\/\-.月](\d{1,2})[日號号]?/.exec(text))) {
      mo = parseInt(m[2], 10); d = parseInt(m[3], 10);
      if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth_(m[1] ? parseInt(m[1], 10) : y, mo)) {
        return { ok: false, error: '日期「' + m[0] + '」不存在' };
      }
      if (m[1]) y = parseInt(m[1], 10);
      else if (fromWall_(y, mo, d, 23, 59) < now) y += 1; // 今年已過 → 明年
      dateGiven = true;
      text = cut_(text, m.index, m[0].length);
    } else if ((m = /(下|這|这|本)?(?:個)?(?:週|周|星期|禮拜)\s*([日天一二三四五六])/.exec(text))) {
      var target = (m[2] === '日' || m[2] === '天') ? 0 : CN_DIGITS[m[2]];
      var diff = (target - nw.dow + 7) % 7;
      if (m[1] === '下') diff = ((target === 0 ? 7 : target) - (nw.dow === 0 ? 7 : nw.dow)) + 7;
      flexWeekday = !m[1] && diff === 0;
      var t2 = fromWall_(y, mo, d + diff, 12, 0);
      var t2w = wall_(t2); y = t2w.y; mo = t2w.m; d = t2w.d;
      dateGiven = true;
      text = cut_(text, m.index, m[0].length);
    }
  }

  var time = findTime_(text);
  if (!time) {
    return { ok: false, error: '請告訴我幾點，例如：提醒 明天 8:00 帶便當' };
  }
  if (forcePm && time.h < 12) time.h += 12;
  text = cleanReminderText_(cut_(text, time.index, time.length));
  if (!text) return { ok: false, error: '要提醒什麼內容呢？例如：提醒 每天 21:00 倒垃圾' };

  var result = { ok: true, text: text, repeat: repeat, h: time.h, mi: time.mi };
  if (repeat) {
    result.at = nextOccurrence_(repeat, time.h, time.mi, now);
  } else {
    var at2 = fromWall_(y, mo, d, time.h, time.mi);
    if (at2 <= now && flexWeekday) at2 = fromWall_(y, mo, d + 7, time.h, time.mi);
    if (at2 <= now) {
      if (dateGiven) return { ok: false, error: formatDateTime_(at2) + ' 已經過了喔' };
      at2 = fromWall_(y, mo, d + 1, time.h, time.mi); // 只講時間且已過 → 明天
    }
    result.at = at2;
  }
  return result;
}

/** 依重複規則，找出「晚於 after」的下一次時間。 */
function nextOccurrence_(repeat, h, mi, after) {
  var w = wall_(after);
  for (var i = 0; i <= 400; i++) {
    var c = fromWall_(w.y, w.m, w.d + i, 12, 0);
    var cw = wall_(c);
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
 * 「牛奶、雞蛋 2盒 吐司」→ ['牛奶', '雞蛋 2盒', '吐司']
 * 用頓號、逗號、換行分隔；只有空白時也會分開，但「2盒」「一瓶」這種數量會黏回前一項。
 */
function splitItems_(s) {
  var parts = normalizeText_(s).split(/[、,，;；\n]+/);
  var out = [];
  parts.forEach(function (p) {
    p = p.trim();
    if (!p) return;
    var tokens = p.split(' ');
    var cur = [];
    tokens.forEach(function (tk) {
      var isQty = /^(x|X|\*)?[\d零一二兩两三四五六七八九十半幾几]+(\.\d+)?\s*[^\s\d]{0,3}$/.test(tk) &&
        !/^[一二三四五六七八九十]{2,}$/.test(tk) && cur.length > 0;
      if (isQty) cur.push(tk);
      else { if (cur.length) out.push(cur.join(' ')); cur = [tk]; }
    });
    if (cur.length) out.push(cur.join(' '));
  });
  return out;
}

/**
 * 解析「1 3」「1,3」「2-4」「全部」或品名，回傳 { all, numbers[], names[] }。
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

/**
 * 記帳：「午餐 120」「120 午餐」「全聯 $1,280」「加油 1500元」
 * 回傳 { ok, item, amount } 或 { ok:false, error }
 */
function parseExpense_(s) {
  s = normalizeText_(s);
  var re = /(?:\$|NT\$?|nt\$?)?\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?\s*(?:元|塊錢?|圓)?/;
  var m = re.exec(s);
  if (!m) return { ok: false, error: '請寫金額，例如：記帳 午餐 120' };
  var amount = parseFloat(m[1].replace(/,/g, '') + (m[2] ? '.' + m[2] : ''));
  var item = cut_(s, m.index, m[0].length).replace(/^[\s:：]+|[\s:：]+$/g, '');
  if (!item) item = '（未分類）';
  if (!(amount > 0)) return { ok: false, error: '金額要大於 0' };
  return { ok: true, item: item, amount: amount };
}

/** 「11月」「2026/11」「上個月」→ {y, m}；空字串 → 本月 */
function parseMonth_(s, now) {
  var w = wall_(now || new Date());
  s = normalizeText_(s || '');
  if (!s || /^(本月|這個?月|这个?月)$/.test(s)) return { y: w.y, m: w.m };
  if (/^(上個?月|上个?月)$/.test(s)) return w.m === 1 ? { y: w.y - 1, m: 12 } : { y: w.y, m: w.m - 1 };
  var m = /^(?:(\d{4})[\/\-.年])?(\d{1,2}|[一二三四五六七八九十]{1,3})月?$/.exec(s);
  if (!m) return null;
  var mo = cnNumber_(m[2]);
  if (!(mo >= 1 && mo <= 12)) return null;
  var y = m[1] ? +m[1] : (mo > w.m ? w.y - 1 : w.y);
  return { y: y, m: mo };
}

function formatMoney_(n) {
  var r = Math.round(n * 100) / 100;
  return '$' + String(r).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
