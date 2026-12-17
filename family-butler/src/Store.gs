/**
 * 資料存放在 Google 試算表，每個分頁一張表，第一列是欄位名稱。
 * 所有儲存格都設成「純文字」，避免「1/2」被試算表自動改成日期。
 */

var TABLES = {
  shopping: { sheet: '購物清單', cols: ['id', 'chatId', 'item', 'addedBy', 'addedAt', 'done', 'doneBy', 'doneAt'] },
  todos:    { sheet: '待辦',     cols: ['id', 'chatId', 'text', 'assignee', 'addedBy', 'addedAt', 'done', 'doneBy', 'doneAt'] },
  reminders:{ sheet: '提醒',     cols: ['id', 'chatId', 'text', 'nextAt', 'nextAtText', 'repeat', 'hhmm', 'createdBy', 'active'] },
  expenses: { sheet: '記帳',     cols: ['id', 'chatId', 'at', 'date', 'item', 'amount', 'payer', 'addedBy', 'deleted'] },
  chats:    { sheet: '聊天室',   cols: ['chatId', 'type', 'name', 'joinedAt', 'active', 'briefTime', 'lastBrief'] }
};

var spreadsheetCache_ = null;

function spreadsheet_() {
  if (spreadsheetCache_) return spreadsheetCache_;
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  spreadsheetCache_ = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheetCache_) throw new Error('找不到試算表，請先執行 setup()');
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
  return def.cols.map(function (c) { return obj[c] == null ? '' : String(obj[c]); });
}

function insert_(key, obj) {
  insertMany_(key, [obj]);
  return obj;
}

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
}

/** 更新一列（obj 需有 _row）。只寫入有變動的整列，簡單可靠。 */
function update_(key, obj) {
  var def = TABLES[key];
  var range = sheetFor_(key).getRange(obj._row, 1, 1, def.cols.length);
  range.setNumberFormat('@');
  range.setValues([toCells_(def, obj)]);
}

function newId_() {
  return Utilities.getUuid().replace(/-/g, '').slice(0, 10);
}

/** 用鎖包住寫入，避免兩個人同時傳訊息時互相覆蓋。 */
function withLock_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

/* ---------- 各表的查詢 ---------- */

function openShopping_(chatId) {
  return readAll_('shopping').filter(function (r) { return r.chatId === chatId && !r.done; });
}

function openTodos_(chatId) {
  return readAll_('todos').filter(function (r) { return r.chatId === chatId && !r.done; });
}

function activeReminders_(chatId) {
  return readAll_('reminders')
    .filter(function (r) { return r.active && (!chatId || r.chatId === chatId); })
    .sort(function (a, b) { return Number(a.nextAt) - Number(b.nextAt); });
}

function monthExpenses_(chatId, y, m) {
  var prefix = y + '-' + pad2_(m) + '-';
  return readAll_('expenses').filter(function (r) {
    return r.chatId === chatId && !r.deleted && r.date.indexOf(prefix) === 0;
  }).sort(function (a, b) { return Number(b.at) - Number(a.at); });
}

function getChat_(chatId) {
  var rows = readAll_('chats');
  for (var i = 0; i < rows.length; i++) if (rows[i].chatId === chatId) return rows[i];
  return null;
}

/** 記錄機器人在哪些聊天室（提醒、晨報要推播到這裡）。 */
function touchChat_(chatId, type, active) {
  return withLock_(function () {
    var c = getChat_(chatId);
    var flag = active === false ? '' : '1';
    if (!c) {
      return insert_('chats', { chatId: chatId, type: type, name: '', joinedAt: String(Date.now()),
        active: flag, briefTime: '', lastBrief: '' });
    }
    if (c.active !== flag) { c.active = flag; update_('chats', c); }
    return c;
  });
}

/**
 * 依「清單上的編號」或「名稱」挑出要處理的列。
 * list：目前顯示給使用者的清單（順序與編號一致）
 * field：比對名稱用的欄位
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
    if (hits.length) add(hits[0]); else missing.push(name);
  });
  return { picked: picked, missing: missing };
}
