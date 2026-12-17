/**
 * 小尖兵貼文排程 — Apps Script 網頁
 *
 * 部署前請把下面三個 ID 換成你們的試算表 ID
 * （試算表網址 https://docs.google.com/spreadsheets/d/這一段/edit）
 *
 * 只有兩條網址（執行「顯示網址」就會在執行記錄裡看到）：
 *   一般網址   → 看排程（沒有廣告欄位）、可以提案。傳給全部同事。
 *   編輯者網址 → 排程、拖拉、看廣告金額、處理提案。只傳給 5 位編輯者。
 * 網頁用部署者（你）的身分讀寫試算表，所以同事不用登入、不用授權，
 * 三份試算表也不用共用給同事。第一次打開時網頁會問名字，用來記錄是誰提案、誰改的。
 *
 * 部署設定：執行身分「我」，誰可以存取「任何人」。
 */
const SCHEDULE_SHEET_ID = '請貼上排程資料試算表的 ID';
const ADS_SHEET_ID = '請貼上廣告資料試算表的 ID';
const PROPOSAL_SHEET_ID = '請貼上提案試算表的 ID';
// 網頁網址（部署作業裡複製的網址，結尾是 /exec）。可以不填，「顯示網址」會自己找。
const WEB_APP_URL = '請貼上網頁網址';

const POST_SHEET = '貼文';
const UNIT_SHEET = '單位';
const EVENT_SHEET = '節慶檔期';
const SETTING_SHEET = '設定';
const REVIEW_SHEET = '待確認';
const AD_SHEET = '廣告';
const PROPOSAL_SHEET = '提案';

const POST_FIELDS = ['ID', '日期', '單位', '標題', '平台', '狀態', '系列', '備註', '負責人', '原字色', '來源',
  '建立者', '更新者', '更新時間', '版本', '排序'];
const AD_FIELDS = ['貼文ID', '金額', '投放天數', '投放狀態', '廣告備註', '來源', '更新者', '更新時間'];
const PROPOSAL_FIELDS = ['ID', '希望日期', '單位', '標題', 'IG', '說明', '提案人', '提案時間', '狀態',
  '處理者', '處理時間', '處理說明', '採用貼文ID', '版本'];
const EDITABLE_POST_FIELDS = ['日期', '排序', '單位', '標題', '平台', '狀態', '系列', '備註', '負責人'];
const EDITABLE_AD_FIELDS = ['金額', '投放天數', '投放狀態', '廣告備註'];
const EDITABLE_PROPOSAL_FIELDS = ['希望日期', '單位', '標題', 'IG', '說明'];
const DEFAULT_STATUSES = ['企劃中', '撰稿中', '待審', '已排程', '已發布', '延後', '取消', '歷史紀錄'];
const HOLIDAY_SOURCE = '人事行政總處';

// ------------------------------------------------------------------ 網頁入口

function doGet(e) {
  const key = String((e && e.parameter && e.parameter.k) || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 64);
  const t = HtmlService.createTemplateFromFile('Index');
  t.accessKey = key;
  return t.evaluate()
    .setTitle('小尖兵貼文排程')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

// ------------------------------------------------------------------ 權限

/**
 * auth = { k: 網址上的代碼, n: 使用者在網頁上填的名字 }
 * 代碼等於編輯者代碼 → 編輯者；其他人 → 檢視者（可提案）。
 * 部署者本人直接打開一般網址也是編輯者。
 */
function getAccess_(auth) {
  if (typeof auth === 'string') auth = { k: auth };
  auth = auth || {};
  const key = String(auth.k || '');
  const name = String(auth.n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 20);
  const out = { email: name || '訪客', canView: true, canEdit: false, canSeeAds: false, canPropose: true };
  let me = '', owner = '';
  try { me = Session.getActiveUser().getEmail(); owner = Session.getEffectiveUser().getEmail(); } catch (e) { /* 匿名訪客 */ }
  const isOwner = !!me && me === owner;
  if ((key && key === editorKey_()) || isOwner) {
    out.canEdit = out.canSeeAds = true;
    if (!name && isOwner) out.email = me;
  }
  return out;
}

/** 編輯者代碼存在指令碼屬性裡，第一次用到時自動產生。 */
function editorKey_(renew) {
  let k = cachedProp_('EDITOR_KEY');
  if (!k || renew) {
    k = Utilities.getUuid().replace(/-/g, '');
    setCachedProp_('EDITOR_KEY', k);
  }
  return k;
}

function webAppUrl_() {
  let base = String(WEB_APP_URL || '').trim();
  if (/^https:\/\/script\.google\.com\/.+\/exec$/.test(base)) return base;
  const svc = ScriptApp.getService().getUrl() || '';
  if (/\/exec$/.test(svc)) return svc;
  throw new Error('找不到網頁網址：請先部署，再把部署作業裡結尾是 /exec 的網址貼到 Code.gs 最上面的 WEB_APP_URL');
}

/** 手動執行：在執行記錄印出兩條網址。 */
function 顯示網址() {
  const base = webAppUrl_();
  const msg = '一般網址（傳給全部同事）：\n' + base + '\n\n編輯者網址（只傳給 5 位編輯者）：\n' + base + '?k=' + editorKey_();
  console.log(msg);
  return msg;
}

/** 手動執行：編輯者網址外流時用。舊的編輯者網址立刻失效（變成一般網址的權限）。 */
function 更換編輯者網址() {
  editorKey_(true);
  return 顯示網址();
}

// ------------------------------------------------------------------ 給網頁呼叫的函式：讀取

/** 第一次載入：使用者權限、單位、設定、節慶檔期。 */
function getBootstrap(key) {
  const access = getAccess_(key);
  if (!access.canView) throw new Error('沒有權限');
  const ss = SpreadsheetApp.openById(SCHEDULE_SHEET_ID);
  const units = readTable_(ss.getSheetByName(UNIT_SHEET)).rows
    .filter(function (u) { return String(u['代碼']).trim(); })
    .map(function (u) {
      return { code: String(u['代碼']).trim(), name: String(u['名稱'] || u['代碼']), color: String(u['顏色'] || '#64748B'),
        bg: String(u['標籤底色'] || ''), ink: String(u['文字色'] || ''), border: String(u['邊框色'] || ''),
        active: String(u['啟用'] || '是') !== '否' };
    });
  const settings = {};
  readTable_(ss.getSheetByName(SETTING_SHEET)).rows.forEach(function (r) { settings[r['項目']] = r['值']; });
  const events = readEvents_();
  const reviewSheet = ss.getSheetByName(REVIEW_SHEET);
  const statuses = settings['狀態選項'] ? String(settings['狀態選項']).split(/[、,]/).map(function (s) { return s.trim(); }).filter(String) : DEFAULT_STATUSES;
  const adOptions = settings['廣告金額選項'] ? String(settings['廣告金額選項']).split(/[、,]/).map(Number).filter(function (n) { return n > 0; }) : [250, 500, 800, 1000];
  return {
    user: access,
    units: units,
    statuses: statuses,
    adOptions: adOptions,
    targets: { FB: Number(settings['FB每月目標']) || 20, IG: Number(settings['IG每月目標']) || 4 },
    adBudget: access.canSeeAds ? (Number(String(settings['廣告年度預算'] || '').replace(/[^\d.]/g, '')) || 120000) : 0,
    events: events,
    reviewCount: reviewSheet ? Math.max(reviewSheet.getLastRow() - 1, 0) : 0,
    sheetUrl: access.canEdit ? ss.getUrl() : '',
    tz: Session.getScriptTimeZone()
  };
}

/** 取得某一年的貼文和提案。看得到廣告的人會一起拿到廣告欄位。 */
function getYear(key, year) {
  const access = getAccess_(key);
  if (!access.canView) throw new Error('沒有權限');
  const prefix = String(year);
  const rev = getRev_(); // 先記下版本，讀資料途中有人改的話，下一輪輪詢會再抓一次
  ensureHolidays_(Number(year));
  const posts = readPosts_().filter(function (p) { return p['日期'].slice(0, 4) === prefix; });
  return { posts: attachAds_(posts, access), proposals: readProposals_(access, prefix), events: eventsOfYear_(Number(year)), rev: rev };
}

/** 即時同步：網頁每幾秒問一次，版本變了才重新抓整年的資料。 */
function getRev(key) {
  getAccess_(key);
  return getRev_();
}

function getRev_() {
  return cachedProp_('REV') || '0';
}

/** 每次寫入後呼叫，讓其他人的網頁知道要更新。 */
function bumpRev_() {
  setCachedProp_('REV', String(Date.now()) + Math.floor(Math.random() * 1000));
}

/**
 * 常被讀的設定（資料版本、編輯者代碼）先讀快取：
 * 20 個人每幾秒問一次，直接讀指令碼屬性會超過 Google 每天的讀取上限。
 */
function cachedProp_(k) {
  const cache = CacheService.getScriptCache();
  let v = cache.get(k);
  if (v === null) {
    v = PropertiesService.getScriptProperties().getProperty(k) || '';
    cache.put(k, v, 21600);
  }
  return v;
}
function setCachedProp_(k, v) {
  PropertiesService.getScriptProperties().setProperty(k, v);
  CacheService.getScriptCache().put(k, v, 21600);
}

/** 某一年的國定假日。分頁裡還沒有這一年的資料時，自動去人事行政總處抓（失敗的話 6 小時內不再重試）。 */
function ensureHolidays_(year) {
  const now = new Date().getFullYear();
  const props = PropertiesService.getScriptProperties();
  // HOL_OK_年份：這一年已經用新版規則（排除補行上班）抓過，就不用再抓
  if (year < 2017 || year > now + 1 || cachedProp_('HOL_OK_' + year)) return;
  const tried = Number(props.getProperty('HOL_TRY_' + year)) || 0;
  if (Date.now() - tried < 6 * 3600 * 1000) return;
  props.setProperty('HOL_TRY_' + year, String(Date.now()));
  try {
    withLock_(function () { syncHolidays(year); });
  } catch (e) { /* 還沒公布或暫時抓不到，下次再試 */ }
}

// ------------------------------------------------------------------ 節慶／台中重大活動

const EVENT_TYPES = ['節慶', '檔期']; // 網頁上能新增的類型；「國定假日」由人事行政總處自動同步，不能在網頁上改

function readEvents_() {
  return readTable_(SpreadsheetApp.openById(SCHEDULE_SHEET_ID).getSheetByName(EVENT_SHEET)).rows.map(function (e) {
    return { start: toDateStr_(e['開始']), end: toDateStr_(e['結束'] || e['開始']), name: String(e['名稱']), type: String(e['類型'] || '') };
  }).filter(function (e) { return e.start; });
}

/** 跟某一年有重疊的節慶、檔期、國定假日（即時同步時一起更新）。 */
function eventsOfYear_(year) {
  const a = year + '-01-01', b = year + '-12-31';
  return readEvents_().filter(function (e) { return e.start <= b && e.end >= a; });
}

function sameEvent_(row, ev) {
  return toDateStr_(row['開始']) === ev.start && toDateStr_(row['結束'] || row['開始']) === ev.end &&
    String(row['名稱']) === String(ev.name) && String(row['類型'] || '') === String(ev.type);
}

function validateEvent_(ev) {
  ev = ev || {};
  const out = { start: String(ev.start || ''), end: String(ev.end || ev.start || ''), name: String(ev.name || '').trim(), type: String(ev.type || '') };
  validateDate_(out.start);
  validateDate_(out.end);
  if (out.end < out.start) throw new Error('結束日期不能早於開始日期');
  if (!out.name) throw new Error('請輸入名稱');
  if (out.name.length > 60) throw new Error('名稱太長了（最多 60 個字）');
  if (EVENT_TYPES.indexOf(out.type) < 0) throw new Error('類型不正確');
  return out;
}

/**
 * 編輯者新增或修改節日、重大活動。original 是修改前的內容（新增時不給）。
 * 回傳最新的那一年活動清單，網頁直接換上。
 */
function saveEvent(key, ev, original) {
  const access = getAccess_(key);
  if (!access.canEdit) throw new Error('只有編輯者可以新增節日或活動');
  ev = validateEvent_(ev);
  return withLock_(function () {
    const sheet = SpreadsheetApp.openById(SCHEDULE_SHEET_ID).getSheetByName(EVENT_SHEET);
    ensureColumns_(sheet, ['開始', '結束', '名稱', '類型', '來源']);
    const table = readTable_(sheet);
    const row = { '開始': ev.start, '結束': ev.end, '名稱': ev.name, '類型': ev.type };
    if (original) {
      if (original.type === '國定假日') throw new Error('國定假日是自動同步的，不能修改');
      const i = table.rows.findIndex(function (r) { return sameEvent_(r, original); });
      if (i < 0) throw new Error('找不到原本的資料，可能已經被別人改過，請重新整理');
      row['來源'] = table.rows[i]['來源'] || ('網頁：' + access.email);
      sheet.getRange(i + 2, table.col['開始'] + 1, 1, 2).setNumberFormat('@');
      writeRow_(sheet, i + 2, table.col, Object.assign({}, table.rows[i], row));
    } else {
      row['來源'] = '網頁：' + access.email;
      const r = sheet.getLastRow() + 1;
      sheet.getRange(r, table.col['開始'] + 1, 1, 2).setNumberFormat('@');
      writeRow_(sheet, r, table.col, row);
    }
    return { events: readEvents_() };
  });
}

function deleteEvent(key, original) {
  const access = getAccess_(key);
  if (!access.canEdit) throw new Error('只有編輯者可以刪除節日或活動');
  if (!original || original.type === '國定假日') throw new Error('國定假日是自動同步的，不能刪除');
  return withLock_(function () {
    const sheet = SpreadsheetApp.openById(SCHEDULE_SHEET_ID).getSheetByName(EVENT_SHEET);
    const table = readTable_(sheet);
    const i = table.rows.findIndex(function (r) { return sameEvent_(r, original); });
    if (i >= 0) sheet.deleteRow(i + 2);
    return { events: readEvents_() };
  });
}

/** 跨年度搜尋標題、備註、系列。最多回傳 300 則。 */
function searchPosts(key, query) {
  const access = getAccess_(key);
  if (!access.canView) throw new Error('沒有權限');
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const hits = readPosts_().filter(function (p) {
    return (p['標題'] + ' ' + p['備註'] + ' ' + p['系列']).toLowerCase().indexOf(q) >= 0;
  });
  hits.sort(function (a, b) { return a['日期'] < b['日期'] ? 1 : -1; });
  return attachAds_(hits.slice(0, 300), access);
}

// ------------------------------------------------------------------ 給網頁呼叫的函式：貼文

/**
 * 新增或修改一則貼文。只會改 post 裡有給的欄位。
 * post.ID 空白 = 新增。post.版本 要和試算表裡一樣，不一樣代表別人剛改過，會回傳 conflict。
 * post.ad 有給、而且使用者看得到廣告時，會一起更新廣告資料（只改有給的欄位）。
 */
function savePost(key, post) {
  const access = getAccess_(key);
  if (!access.canEdit) throw new Error('你只有檢視權限，不能修改');
  validatePost_(post, !post['ID']);
  return withLock_(function () {
    const saved = writePost_(post, access);
    if (saved.conflict) return saved;
    if (access.canSeeAds && post.ad) saveAd_(saved['ID'], post.ad, access.email);
    return { post: attachAds_([saved], access)[0] };
  });
}

/** 拖拉排序：一次改好幾則的日期和順序。items = [{ID, 版本, 日期, 排序}] */
function reorderPosts(key, items) {
  const access = getAccess_(key);
  if (!access.canEdit) throw new Error('你只有檢視權限，不能修改');
  if (!Array.isArray(items) || !items.length) return { posts: [] };
  items.forEach(function (it) { validateDate_(it['日期']); });
  return withLock_(function () {
    const sheet = postSheet_();
    const table = readTable_(sheet);
    const rowOf = {};
    table.rows.forEach(function (r, i) { rowOf[String(r['ID'])] = i; });
    const conflicts = [];
    items.forEach(function (it) {
      const i = rowOf[String(it['ID'])];
      if (i == null || Number(table.rows[i]['版本']) !== Number(it['版本'])) conflicts.push(it['ID']);
    });
    if (conflicts.length) return { conflict: true, ids: conflicts };
    const now = nowStr_();
    const out = items.map(function (it) {
      const i = rowOf[String(it['ID'])];
      const p = normalizePost_(table.rows[i]);
      p['日期'] = it['日期'];
      p['排序'] = Number(it['排序']) || 0;
      p['更新者'] = access.email;
      p['更新時間'] = now;
      p['版本'] = p['版本'] + 1;
      writeRow_(sheet, i + 2, table.col, p);
      return p;
    });
    return { posts: attachAds_(out, access) };
  });
}

/** 刪除一則貼文（連同廣告資料）。 */
function deletePost(key, id, version) {
  const access = getAccess_(key);
  if (!access.canEdit) throw new Error('你只有檢視權限，不能刪除');
  return withLock_(function () {
    const sheet = postSheet_();
    const table = readTable_(sheet);
    const idx = table.rows.findIndex(function (r) { return String(r['ID']) === String(id); });
    if (idx < 0) return { ok: true };
    if (Number(table.rows[idx]['版本']) !== Number(version)) {
      return { conflict: true, current: attachAds_([normalizePost_(table.rows[idx])], access)[0] };
    }
    sheet.deleteRow(idx + 2);
    if (access.canSeeAds) {
      const adSheet = SpreadsheetApp.openById(ADS_SHEET_ID).getSheetByName(AD_SHEET);
      const ads = readTable_(adSheet);
      for (let i = ads.rows.length - 1; i >= 0; i--) {
        if (String(ads.rows[i]['貼文ID']) === String(id)) adSheet.deleteRow(i + 2);
      }
    }
    return { ok: true };
  });
}

// ------------------------------------------------------------------ 給網頁呼叫的函式：提案

/** 新增提案（可以提案的人都能用）。 */
function createProposal(key, p) {
  const access = getAccess_(key);
  if (!access.canPropose) throw new Error('你沒有提案的權限');
  validateDate_(p['希望日期']);
  if (!String(p['標題'] || '').trim()) throw new Error('請填標題');
  return withLock_(function () {
    const sheet = proposalSheet_();
    const table = readTable_(sheet);
    const year = String(p['希望日期']).slice(0, 4);
    let max = 0;
    table.rows.forEach(function (r) {
      const m = String(r['ID']).match(/^R(\d{4})-(\d+)$/);
      if (m && m[1] === year) max = Math.max(max, Number(m[2]));
    });
    const row = { 'ID': 'R' + year + '-' + ('000' + (max + 1)).slice(-4), '提案人': access.email, '提案時間': nowStr_(),
      '狀態': '待確認', '版本': 1 };
    EDITABLE_PROPOSAL_FIELDS.forEach(function (f) { row[f] = p[f] == null ? '' : String(p[f]); });
    writeRow_(sheet, sheet.getLastRow() + 1, table.col, row);
    return { proposal: normalizeProposal_(row) };
  });
}

/** 修改自己還沒被處理的提案。 */
function updateProposal(key, p) {
  const access = getAccess_(key);
  if (!access.canPropose) throw new Error('你沒有提案的權限');
  if (p['希望日期'] != null) validateDate_(p['希望日期']);
  return withLock_(function () {
    const found = findProposal_(p['ID']);
    const cur = found.proposal;
    if (cur['提案人'] !== access.email && !access.canEdit) throw new Error('只能修改自己的提案');
    if (cur['狀態'] !== '待確認') throw new Error('這個提案已經處理過了');
    if (cur['版本'] !== Number(p['版本'])) return { conflict: true, current: cur };
    EDITABLE_PROPOSAL_FIELDS.forEach(function (f) { if (p[f] != null) cur[f] = String(p[f]); });
    cur['版本'] += 1;
    writeRow_(found.sheet, found.row, found.col, cur);
    return { proposal: cur };
  });
}

/** 撤回自己的提案（直接刪除）。 */
function withdrawProposal(key, id) {
  const access = getAccess_(key);
  return withLock_(function () {
    const found = findProposal_(id);
    if (found.proposal['提案人'] !== access.email) throw new Error('只能撤回自己的提案');
    if (found.proposal['狀態'] !== '待確認') throw new Error('這個提案已經處理過了');
    found.sheet.deleteRow(found.row);
    return { ok: true };
  });
}

/** 編輯者採用提案：用 post 的內容（可以先調整）建立正式貼文。 */
function acceptProposal(key, id, version, post) {
  const access = getAccess_(key);
  if (!access.canEdit) throw new Error('只有編輯者可以採用提案');
  validatePost_(post, true);
  return withLock_(function () {
    const found = findProposal_(id);
    const cur = found.proposal;
    if (cur['狀態'] !== '待確認') throw new Error('這個提案已經處理過了');
    if (cur['版本'] !== Number(version)) return { conflict: true, current: cur };
    post['ID'] = '';
    const saved = writePost_(post, access);
    if (access.canSeeAds && post.ad) saveAd_(saved['ID'], post.ad, access.email);
    cur['狀態'] = '已採用';
    cur['處理者'] = access.email;
    cur['處理時間'] = nowStr_();
    cur['採用貼文ID'] = saved['ID'];
    cur['版本'] += 1;
    writeRow_(found.sheet, found.row, found.col, cur);
    return { post: attachAds_([saved], access)[0], proposal: cur };
  });
}

/** 編輯者退回提案。 */
function rejectProposal(key, id, version, reason) {
  const access = getAccess_(key);
  if (!access.canEdit) throw new Error('只有編輯者可以退回提案');
  return withLock_(function () {
    const found = findProposal_(id);
    const cur = found.proposal;
    if (cur['狀態'] !== '待確認') throw new Error('這個提案已經處理過了');
    if (cur['版本'] !== Number(version)) return { conflict: true, current: cur };
    cur['狀態'] = '退回';
    cur['處理者'] = access.email;
    cur['處理時間'] = nowStr_();
    cur['處理說明'] = String(reason || '');
    cur['版本'] += 1;
    writeRow_(found.sheet, found.row, found.col, cur);
    return { proposal: cur };
  });
}

// ------------------------------------------------------------------ 國定假日（人事行政總處辦公日曆表）

/**
 * 從人事行政總處的「中華民國政府行政機關辦公日曆表」抓某一年的國定假日，
 * 寫進「節慶檔期」分頁（類型：國定假日）。同一年舊的國定假日資料會先清掉再寫入。
 */
function syncHolidays(year) {
  year = Number(year) || new Date().getFullYear();
  const days = fetchOfficialCalendar_(year) || fetchMirrorCalendar_(year);
  if (!days) throw new Error(year + ' 年的辦公日曆表還沒有公布，或暫時抓不到');
  // 只要「放假」的日子；「補行上班」這種有名稱但要上班的日子不算
  const named = days.filter(function (d) { return d.name && d.off !== false; });
  const sheet = SpreadsheetApp.openById(SCHEDULE_SHEET_ID).getSheetByName(EVENT_SHEET);
  ensureColumns_(sheet, ['開始', '結束', '名稱', '類型', '來源']);
  const table = readTable_(sheet);
  for (let i = table.rows.length - 1; i >= 0; i--) {
    const r = table.rows[i];
    if (String(r['類型']) === '國定假日' && toDateStr_(r['開始']).slice(0, 4) === String(year)) sheet.deleteRow(i + 2);
  }
  const col = readTable_(sheet).col;
  const width = sheet.getLastColumn();
  const rows = named.map(function (d) {
    const row = new Array(width).fill('');
    row[col['開始']] = d.date;
    row[col['結束']] = d.date;
    row[col['名稱']] = d.name;
    row[col['類型']] = '國定假日';
    row[col['來源']] = HOLIDAY_SOURCE + (d.source ? '（' + d.source + '）' : '');
    return row;
  });
  if (rows.length) {
    const start = sheet.getLastRow() + 1;
    sheet.getRange(start, col['開始'] + 1, rows.length, 2).setNumberFormat('@');
    sheet.getRange(start, 1, rows.length, width).setValues(rows);
  }
  setCachedProp_('HOL_OK_' + year, '1');
  return year + ' 年：寫入 ' + rows.length + ' 筆國定假日';
}

/** 手動執行：同步今年和明年。 */
function 同步國定假日() {
  const y = new Date().getFullYear();
  const out = [];
  [y, y + 1].forEach(function (year) {
    try { out.push(syncHolidays(year)); } catch (e) { out.push(year + ' 年：' + e.message); }
  });
  bumpRev_();
  Logger.log(out.join('\n'));
  return out.join('\n');
}

/** 手動執行一次：設定每月 1 號自動同步國定假日。 */
function 設定自動同步() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === '同步國定假日') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('同步國定假日').timeBased().onMonthDay(1).atHour(6).create();
  return 同步國定假日();
}

/** 政府資料開放平台（data.gov.tw，資料集 14718）上的官方 CSV。 */
function fetchOfficialCalendar_(year) {
  try {
    const meta = JSON.parse(UrlFetchApp.fetch('https://data.gov.tw/api/v2/rest/dataset/14718', { muteHttpExceptions: true }).getContentText());
    const roc = String(year - 1911);
    // 同一年可能有原版和「更新」版，清單後面的比較新，所以取最後一筆
    const dist = ((meta.result || {}).distribution || []).filter(function (d) {
      const desc = String(d.resourceDescription || '');
      return desc.indexOf(roc + '年') === 0 && String(d.resourceFormat || '').toUpperCase() === 'CSV' && desc.indexOf('Google') < 0;
    }).pop();
    if (!dist) return null;
    const blob = UrlFetchApp.fetch(dist.resourceDownloadUrl, { muteHttpExceptions: true, followRedirects: true }).getBlob();
    let text = blob.getDataAsString('UTF-8').replace(/^\uFEFF/, '');
    if (text.indexOf('日期') < 0) text = blob.getDataAsString('Big5');
    const rows = Utilities.parseCsv(text);
    const head = rows.shift().map(function (h) { return String(h).trim(); });
    const iDate = head.findIndex(function (h) { return h.indexOf('日期') >= 0; });
    const iNote = head.findIndex(function (h) { return h.indexOf('備註') >= 0 || h.indexOf('說明') >= 0; });
    const iOff = head.findIndex(function (h) { return h.indexOf('放假') >= 0; });
    if (iDate < 0) return null;
    const out = rows.map(function (r) {
      const s = String(r[iDate]).replace(/\D/g, '');
      return { date: s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8), name: iNote >= 0 ? String(r[iNote]).trim() : '',
        off: iOff >= 0 ? String(r[iOff]).trim() === '2' : true, source: '' };
    }).filter(function (d) { return d.date.slice(0, 4) === String(year); });
    return out.length > 300 ? out : null;
  } catch (e) {
    return null;
  }
}

/** 備用來源：把同一份官方日曆表整理成 JSON 的公開鏡像（github.com/ruyut/TaiwanCalendar）。 */
function fetchMirrorCalendar_(year) {
  try {
    const res = UrlFetchApp.fetch('https://cdn.jsdelivr.net/gh/ruyut/TaiwanCalendar/data/' + year + '.json', { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) return null;
    const data = JSON.parse(res.getContentText());
    return data.map(function (d) {
      const s = String(d.date);
      return { date: s.slice(0, 4) + '-' + s.slice(4, 6) + '-' + s.slice(6, 8), name: String(d.description || '').trim(),
        off: d.isHoliday !== false, source: '備用來源' };
    });
  } catch (e) {
    return null;
  }
}

// ------------------------------------------------------------------ 內部工具

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const out = fn();
    bumpRev_(); // 所有寫入都經過這裡，順便通知其他人的網頁更新
    return out;
  } finally {
    lock.releaseLock();
  }
}

function postSheet_() {
  const sheet = SpreadsheetApp.openById(SCHEDULE_SHEET_ID).getSheetByName(POST_SHEET);
  ensureColumns_(sheet, POST_FIELDS);
  return sheet;
}

function proposalSheet_() {
  const ss = SpreadsheetApp.openById(PROPOSAL_SHEET_ID);
  let sheet = ss.getSheetByName(PROPOSAL_SHEET);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    if (sheet.getLastRow() > 0) sheet = ss.insertSheet(PROPOSAL_SHEET);
    else sheet.setName(PROPOSAL_SHEET);
  }
  ensureColumns_(sheet, PROPOSAL_FIELDS);
  return sheet;
}

/** 寫入一則貼文（呼叫前要先拿到鎖）。 */
function writePost_(post, access) {
  const sheet = postSheet_();
  const table = readTable_(sheet);
  const now = nowStr_();
  if (post['ID']) {
    const idx = table.rows.findIndex(function (r) { return String(r['ID']) === String(post['ID']); });
    if (idx < 0) throw new Error('找不到這則貼文，可能已經被刪除');
    const current = normalizePost_(table.rows[idx]);
    if (current['版本'] !== Number(post['版本'])) {
      return { conflict: true, current: attachAds_([current], access)[0] };
    }
    EDITABLE_POST_FIELDS.forEach(function (f) {
      if (Object.prototype.hasOwnProperty.call(post, f)) current[f] = f === '排序' ? Number(post[f]) || 0 : String(post[f] == null ? '' : post[f]);
    });
    current['更新者'] = access.email;
    current['更新時間'] = now;
    current['版本'] += 1;
    writeRow_(sheet, idx + 2, table.col, current);
    return current;
  }
  const year = String(post['日期']).slice(0, 4);
  let max = 0;
  let maxOrder = 0;
  table.rows.forEach(function (r) {
    const m = String(r['ID']).match(/^P(\d{4})-(\d+)$/);
    if (m && m[1] === year) max = Math.max(max, Number(m[2]));
    if (toDateStr_(r['日期']) === post['日期']) maxOrder = Math.max(maxOrder, Number(r['排序']) || 0);
  });
  const saved = { '原字色': '', '來源': '網頁新增', '平台': 'FB', '狀態': '企劃中' };
  EDITABLE_POST_FIELDS.forEach(function (f) {
    if (Object.prototype.hasOwnProperty.call(post, f)) saved[f] = String(post[f] == null ? '' : post[f]);
  });
  saved['排序'] = Number(post['排序']) || maxOrder + 1;
  saved['ID'] = 'P' + year + '-' + ('000' + (max + 1)).slice(-4);
  saved['建立者'] = access.email;
  saved['更新者'] = access.email;
  saved['更新時間'] = now;
  saved['版本'] = 1;
  writeRow_(sheet, sheet.getLastRow() + 1, table.col, saved);
  return normalizePost_(saved);
}

function readPosts_() {
  return readTable_(postSheet_()).rows.map(normalizePost_).filter(function (p) { return p['ID'] && p['日期']; });
}

function normalizePost_(r) {
  const p = {};
  POST_FIELDS.forEach(function (f) { p[f] = r[f] == null ? '' : r[f]; });
  p['日期'] = toDateStr_(p['日期']);
  p['更新時間'] = p['更新時間'] instanceof Date
    ? Utilities.formatDate(p['更新時間'], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm') : String(p['更新時間']);
  ['ID', '單位', '標題', '平台', '狀態', '系列', '備註', '負責人', '原字色', '來源', '建立者', '更新者'].forEach(function (f) {
    p[f] = String(p[f]);
  });
  p['版本'] = Number(p['版本']) || 1;
  p['排序'] = Number(p['排序']) || 0;
  return p;
}

function readProposals_(access, yearPrefix) {
  let sheet;
  try {
    sheet = SpreadsheetApp.openById(PROPOSAL_SHEET_ID).getSheetByName(PROPOSAL_SHEET);
  } catch (e) {
    return [];
  }
  if (!sheet) return [];
  return readTable_(sheet).rows.map(normalizeProposal_).filter(function (p) {
    if (!p['ID'] || p['希望日期'].slice(0, 4) !== yearPrefix) return false;
    if (p['狀態'] === '待確認') return true;
    return p['狀態'] === '退回' && (p['提案人'] === access.email || access.canEdit);
  });
}

function normalizeProposal_(r) {
  const p = {};
  PROPOSAL_FIELDS.forEach(function (f) { p[f] = r[f] == null ? '' : r[f]; });
  p['希望日期'] = toDateStr_(p['希望日期']);
  ['提案時間', '處理時間'].forEach(function (f) {
    if (p[f] instanceof Date) p[f] = Utilities.formatDate(p[f], Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  });
  ['ID', '單位', '標題', 'IG', '說明', '提案人', '提案時間', '狀態', '處理者', '處理時間', '處理說明', '採用貼文ID'].forEach(function (f) {
    p[f] = String(p[f]);
  });
  p['版本'] = Number(p['版本']) || 1;
  return p;
}

function findProposal_(id) {
  const sheet = proposalSheet_();
  const table = readTable_(sheet);
  const idx = table.rows.findIndex(function (r) { return String(r['ID']) === String(id); });
  if (idx < 0) throw new Error('找不到這個提案，可能已經被撤回');
  return { sheet: sheet, row: idx + 2, col: table.col, proposal: normalizeProposal_(table.rows[idx]) };
}

function attachAds_(posts, access) {
  if (!access.canSeeAds || !posts.length) return posts;
  const byId = {};
  readTable_(SpreadsheetApp.openById(ADS_SHEET_ID).getSheetByName(AD_SHEET)).rows.forEach(function (a) {
    byId[String(a['貼文ID'])] = {
      金額: a['金額'] === '' ? '' : Number(a['金額']), 投放天數: a['投放天數'] === '' ? '' : Number(a['投放天數']),
      投放狀態: String(a['投放狀態'] || ''), 廣告備註: String(a['廣告備註'] || '')
    };
  });
  return posts.map(function (p) {
    const copy = Object.assign({}, p);
    copy.ad = byId[p['ID']] || null;
    return copy;
  });
}

/** 更新廣告資料（只改 ad 裡有給的欄位；金額清空就刪掉這筆）。 */
function saveAd_(postId, ad, email) {
  const sheet = SpreadsheetApp.openById(ADS_SHEET_ID).getSheetByName(AD_SHEET);
  ensureColumns_(sheet, AD_FIELDS);
  const table = readTable_(sheet);
  const idx = table.rows.findIndex(function (r) { return String(r['貼文ID']) === String(postId); });
  const row = idx >= 0 ? table.rows[idx] : { '貼文ID': postId, '來源': '網頁新增', '金額': '', '投放天數': '', '投放狀態': '', '廣告備註': '' };
  EDITABLE_AD_FIELDS.forEach(function (f) { if (Object.prototype.hasOwnProperty.call(ad, f)) row[f] = ad[f] == null ? '' : ad[f]; });
  const empty = EDITABLE_AD_FIELDS.every(function (f) { return row[f] === '' || row[f] == null; }) || row['金額'] === '' || row['金額'] == null;
  if (empty) {
    if (idx >= 0) sheet.deleteRow(idx + 2);
    return;
  }
  row['金額'] = Number(row['金額']);
  row['投放天數'] = row['投放天數'] === '' ? '' : Number(row['投放天數']);
  row['更新者'] = email;
  row['更新時間'] = nowStr_();
  writeRow_(sheet, idx >= 0 ? idx + 2 : sheet.getLastRow() + 1, table.col, row);
}

function validateDate_(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d || ''))) throw new Error('日期格式要是 YYYY-MM-DD');
}

function validatePost_(p, isNew) {
  if (isNew || p['日期'] != null) validateDate_(p['日期']);
  if ((isNew || p['標題'] != null) && !String(p['標題'] || '').trim()) throw new Error('請填標題');
  if (String(p['標題'] || '').length > 500) throw new Error('標題太長');
  if (p.ad && p.ad['金額'] !== '' && p.ad['金額'] != null && !(Number(p.ad['金額']) >= 0)) throw new Error('廣告金額要是數字');
}

function readTable_(sheet) {
  if (!sheet) throw new Error('試算表少了需要的分頁');
  const values = sheet.getDataRange().getValues();
  const header = (values.shift() || []).map(function (h) { return String(h).trim(); });
  const col = {};
  header.forEach(function (h, i) { if (h) col[h] = i; });
  const rows = values.map(function (v) {
    const o = {};
    header.forEach(function (h, i) { if (h) o[h] = v[i]; });
    return o;
  });
  return { header: header, col: col, rows: rows };
}

/** 試算表少了欄位就加在最右邊（例如舊資料沒有「排序」欄）。 */
function ensureColumns_(sheet, fields) {
  const lastCol = sheet.getLastColumn();
  const header = lastCol ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) { return String(h).trim(); }) : [];
  const missing = fields.filter(function (f) { return header.indexOf(f) < 0; });
  if (missing.length) sheet.getRange(1, header.length + 1, 1, missing.length).setValues([missing]);
}

function writeRow_(sheet, rowNumber, col, obj) {
  const width = Math.max.apply(null, Object.keys(col).map(function (k) { return col[k]; })) + 1;
  const range = sheet.getRange(rowNumber, 1, 1, width);
  const existing = rowNumber <= sheet.getLastRow() ? range.getValues()[0] : new Array(width).fill('');
  Object.keys(col).forEach(function (k) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) existing[col[k]] = obj[k];
  });
  ['日期', '希望日期'].forEach(function (k) {
    if (col[k] != null) sheet.getRange(rowNumber, col[k] + 1).setNumberFormat('@');
  });
  range.setValues([existing]);
}

function nowStr_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
}

function toDateStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  const s = String(v || '').trim();
  const m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : '';
}

function escapeHtml_(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
