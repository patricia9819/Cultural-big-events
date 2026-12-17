/**
 * 資料存放在 Google 試算表，每個分頁一張表，第一列是欄位名稱。
 * 所有儲存格都設成「純文字」，避免「1/2」被試算表自動改成日期。
 */

var TABLES = {
  // 提醒：吃藥 med、繳費 bill、行程/開會 event、一般提醒 reminder
  reminders: { sheet: '提醒', cols: ['id', 'chatId', 'kind', 'title', 'amount', 'assignee', 'targetId',
    'repeat', 'hhmm', 'eventAt', 'eventText', 'offsets', 'notified', 'acked', 'createdBy', 'source', 'active'] },
  todos:     { sheet: '待辦', cols: ['id', 'chatId', 'text', 'assignee', 'addedBy', 'addedAt', 'done', 'doneBy', 'doneAt'] },
  messages:  { sheet: '訊息紀錄', cols: ['id', 'chatId', 'at', 'time', 'userId', 'name', 'type', 'text'] },
  chats:     { sheet: '聊天室', cols: ['chatId', 'type', 'active', 'joinedAt', 'ai', 'image',
    'briefTime', 'lastBrief', 'digestTime', 'lastDigest', 'privacy'] }
};

var spreadsheetCache_ = null;

function spreadsheet_() {
  if (spreadsheetCache_) return spreadsheetCache_;
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  spreadsheetCache_ = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheetCache_) throw new Error('找不到試算表，請先在試算表的 Apps Script 執行 setup()');
  return spreadsheetCache_;
}

function sheetFor_(key) {
  var def = TABLES[key];
  var ss = spreadsheet_();
  var sh = ss.getSheetByName(def.sheet);
  if (!sh) {
    sh = ss.insertSheet(def.sheet);
    var head = sh.getRange(1, 1, 1, def.cols.length);
    head.setNumberFormat('@');
    head.setValues([def.cols]);
    sh.setFrozenRows(1);
  } else if (sh.getLastColumn && sh.getLastColumn() < def.cols.length) {
    // 舊版的表少了新欄位：補上標題
    var h2 = sh.getRange(1, 1, 1, def.cols.length);
    h2.setNumberFormat('@');
    h2.setValues([def.cols]);
  }
  return sh;
}

/** 讀出整張表，每列變成物件，並附上 _row（試算表的列號）。 */
function readAll_(key) {
  var def = TABLES[key];
  var sh = sheetFor_(key);
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(2, 1, last - 1, def.cols.length).getValues();
  var out = [];
  for (var i = 0; i < values.length; i++) {
    var o = { _row: i + 2 };
    for (var j = 0; j < def.cols.length; j++) {
      var v = values[i][j];
      o[def.cols[j]] = v == null ? '' : String(v);
    }
    if (o[def.cols[0]] !== '') out.push(o);
  }
  return out;
}

function toCells_(def, obj) {
  return def.cols.map(function (c) {
    var v = obj[c] == null ? '' : String(obj[c]);
    // 開頭是 = + - @ 的文字，試算表會當成公式；前面加 ' 讓它保持純文字（讀回來時不會有 '）
    return /^[=+\-@]/.test(v) ? "'" + v : v;
  });
}

function insert_(key, obj) { insertMany_(key, [obj]); return obj; }

function insertMany_(key, objs) {
  if (!objs.length) return;
  var def = TABLES[key];
  var sh = sheetFor_(key);
  var start = sh.getLastRow() + 1;
  var need = start + objs.length - 1;
  if (need > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), need - sh.getMaxRows() + 50);
  var range = sh.getRange(start, 1, objs.length, def.cols.length);
  range.setNumberFormat('@');
  range.setValues(objs.map(function (o) { return toCells_(def, o); }));
  objs.forEach(function (o, i) { o._row = start + i; });
}

/** 更新一列（obj 需有 _row）。 */
function update_(key, obj) {
  var def = TABLES[key];
  var range = sheetFor_(key).getRange(obj._row, 1, 1, def.cols.length);
  range.setNumberFormat('@');
  range.setValues([toCells_(def, obj)]);
}

/** 刪掉符合條件的列（由下往上刪，列號才不會跑掉）。 */
function deleteWhere_(key, predicate) {
  var sh = sheetFor_(key);
  var rows = readAll_(key).filter(predicate).map(function (r) { return r._row; }).sort(function (a, b) { return b - a; });
  rows.forEach(function (r) { sh.deleteRow(r); });
  return rows.length;
}

function newId_() { return Utilities.getUuid().replace(/-/g, '').slice(0, 10); }

/** 用鎖包住寫入，避免兩個人同時傳訊息、或排程同時執行時互相覆蓋。 */
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ---------- 聊天室（群組、私訊） ---------- */

function getChat_(chatId) {
  var rows = readAll_('chats');
  for (var i = 0; i < rows.length; i++) if (rows[i].chatId === chatId) return rows[i];
  return null;
}

/** 記錄機器人在哪些聊天室；私訊的 chatId 就是使用者 ID（代表他加了好友）。 */
function touchChat_(chatId, type, active) {
  var flag = active === false ? '' : '1';
  var c = getChat_(chatId);
  if (!c) {
    return insert_('chats', { chatId: chatId, type: type, active: flag, joinedAt: String(now_().getTime()),
      ai: '', image: '', briefTime: '', lastBrief: '', digestTime: '', lastDigest: '', privacy: '' });
  }
  if (c.active !== flag) { c.active = flag; update_('chats', c); }
  return c;
}

/** 這個使用者有沒有加機器人好友（可以私訊提醒他）。 */
function isFriend_(userId) {
  if (!userId) return false;
  var c = getChat_(userId);
  return !!(c && c.type === 'user' && c.active);
}

/* ---------- 提醒 ---------- */

function activeReminders_(chatId) {
  return readAll_('reminders')
    .filter(function (r) { return r.active && (!chatId || r.chatId === chatId); })
    .sort(function (a, b) { return Number(a.eventAt) - Number(b.eventAt); });
}

function offsetsOf_(r) {
  return String(r.offsets || '0').split(',').filter(function (s) { return s !== ''; }).map(Number);
}

function notifiedOf_(r) {
  return String(r.notified || '').split(',').filter(function (s) { return s !== ''; }).map(Number);
}

/* ---------- 待辦 ---------- */

function openTodos_(chatId) {
  return readAll_('todos').filter(function (r) { return r.chatId === chatId && !r.done; });
}

/* ---------- 訊息紀錄 ---------- */

function messagesBetween_(chatId, from, to) {
  return readAll_('messages').filter(function (r) {
    var t = Number(r.at);
    return r.chatId === chatId && t >= from.getTime() && t <= to.getTime();
  }).sort(function (a, b) { return Number(a.at) - Number(b.at); });
}

/** 最近 n 則訊息（給 AI 當上下文）。 */
function recentMessages_(chatId, n) {
  var all = readAll_('messages').filter(function (r) { return r.chatId === chatId; });
  return all.slice(Math.max(0, all.length - n));
}

/**
 * 依「清單上的編號」或「名稱」挑出要處理的列。
 * list：目前顯示給使用者的清單（順序與編號一致）
 * 回傳 { picked: [...], missing: [...] }
 */
function pickRows_(list, targets, field) {
  if (targets.all) return { picked: list.slice(), missing: [] };
  var picked = [], missing = [];
  function add(r) { if (picked.indexOf(r) < 0) picked.push(r); }
  targets.numbers.forEach(function (n) {
    if (list[n - 1]) add(list[n - 1]); else missing.push('#' + n);
  });
  targets.names.forEach(function (name) {
    var exact = list.filter(function (r) { return r[field] === name; });
    var hits = exact.length ? exact : list.filter(function (r) { return r[field].indexOf(name) >= 0; });
    if (hits.length) hits.forEach(add); else missing.push(name);
  });
  return { picked: picked, missing: missing };
}
