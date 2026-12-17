/**
 * 社群貼文排程 — Apps Script 網頁
 *
 * 部署前請把下面兩個 ID 換成你們的試算表 ID
 * （試算表網址 https://docs.google.com/spreadsheets/d/這一段/edit）
 *
 * 權限完全由 Google 的共用設定決定：
 *   排程資料試算表：可以編輯的人 = 網頁上可以新增、修改；只能檢視的人 = 網頁上只能看
 *   廣告資料試算表：打得開的人才看得到廣告金額
 */
const SCHEDULE_SHEET_ID = '請貼上排程資料試算表的 ID';
const ADS_SHEET_ID = '請貼上廣告資料試算表的 ID';

const POST_SHEET = '貼文';
const UNIT_SHEET = '單位';
const EVENT_SHEET = '節慶檔期';
const SETTING_SHEET = '設定';
const REVIEW_SHEET = '待確認';
const AD_SHEET = '廣告';

const POST_FIELDS = ['ID', '日期', '單位', '標題', '平台', '狀態', '系列', '備註', '負責人', '原字色', '來源',
  '建立者', '更新者', '更新時間', '版本'];
const AD_FIELDS = ['貼文ID', '金額', '投放天數', '投放狀態', '廣告備註', '來源', '更新者', '更新時間'];
const EDITABLE_POST_FIELDS = ['日期', '單位', '標題', '平台', '狀態', '系列', '備註', '負責人'];
const EDITABLE_AD_FIELDS = ['金額', '投放天數', '投放狀態', '廣告備註'];
const DEFAULT_STATUSES = ['企劃中', '撰稿中', '待審', '已排程', '已發布', '延後', '取消', '歷史紀錄'];

// ------------------------------------------------------------------ 網頁入口

function doGet() {
  const access = getAccess_();
  if (!access.canView) {
    return HtmlService.createHtmlOutput(
      '<meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<div style="font-family:sans-serif;max-width:520px;margin:80px auto;padding:0 24px;line-height:1.7">' +
      '<h2>沒有權限</h2><p>你目前登入的帳號（' + escapeHtml_(access.email || '未知') + '）' +
      '還沒有被加入「社群貼文排程」。請聯絡管理者把這個帳號加入試算表的共用名單。</p></div>')
      .setTitle('社群貼文排程');
  }
  return HtmlService.createTemplateFromFile('Index').evaluate()
    .setTitle('社群貼文排程')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include(name) {
  return HtmlService.createHtmlOutputFromFile(name).getContent();
}

// ------------------------------------------------------------------ 權限

function getAccess_() {
  const email = Session.getActiveUser().getEmail();
  const out = { email: email, canView: false, canEdit: false, canSeeAds: false };
  let ss;
  try {
    ss = SpreadsheetApp.openById(SCHEDULE_SHEET_ID);
    out.canView = true;
  } catch (e) {
    return out;
  }
  try {
    ss.getEditors(); // 沒有編輯權限的人呼叫會出錯
    out.canEdit = true;
  } catch (e) {
    out.canEdit = false;
  }
  try {
    SpreadsheetApp.openById(ADS_SHEET_ID).getId();
    out.canSeeAds = true;
  } catch (e) {
    out.canSeeAds = false;
  }
  return out;
}

// ------------------------------------------------------------------ 給網頁呼叫的函式

/** 第一次載入：使用者權限、單位、設定、節慶檔期。 */
function getBootstrap() {
  const access = getAccess_();
  if (!access.canView) throw new Error('沒有權限');
  const ss = SpreadsheetApp.openById(SCHEDULE_SHEET_ID);
  const units = readTable_(ss.getSheetByName(UNIT_SHEET)).rows
    .filter(function (u) { return String(u['代碼']).trim(); })
    .map(function (u) {
      return { code: String(u['代碼']).trim(), name: String(u['名稱'] || u['代碼']), color: String(u['顏色'] || '#64748B'),
        active: String(u['啟用'] || '是') !== '否' };
    });
  const settings = {};
  readTable_(ss.getSheetByName(SETTING_SHEET)).rows.forEach(function (r) { settings[r['項目']] = r['值']; });
  const events = readTable_(ss.getSheetByName(EVENT_SHEET)).rows.map(function (e) {
    return { start: toDateStr_(e['開始']), end: toDateStr_(e['結束'] || e['開始']), name: String(e['名稱']), type: String(e['類型'] || '') };
  }).filter(function (e) { return e.start; });
  const reviewSheet = ss.getSheetByName(REVIEW_SHEET);
  const statuses = settings['狀態選項'] ? String(settings['狀態選項']).split(/[、,]/).map(function (s) { return s.trim(); }).filter(String) : DEFAULT_STATUSES;
  return {
    user: access,
    units: units,
    statuses: statuses,
    targets: { FB: Number(settings['FB每月目標']) || 20, IG: Number(settings['IG每月目標']) || 4 },
    events: events,
    reviewCount: reviewSheet ? Math.max(reviewSheet.getLastRow() - 1, 0) : 0,
    sheetUrl: access.canEdit ? ss.getUrl() : '',
    tz: Session.getScriptTimeZone()
  };
}

/** 取得某一年的貼文。看得到廣告的人會一起拿到廣告欄位。 */
function getPosts(year) {
  const access = getAccess_();
  if (!access.canView) throw new Error('沒有權限');
  const prefix = String(year);
  const posts = readPosts_().filter(function (p) { return p['日期'].slice(0, 4) === prefix; });
  return attachAds_(posts, access);
}

/** 跨年度搜尋標題、備註、系列。最多回傳 300 則。 */
function searchPosts(query) {
  const access = getAccess_();
  if (!access.canView) throw new Error('沒有權限');
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const hits = readPosts_().filter(function (p) {
    return (p['標題'] + ' ' + p['備註'] + ' ' + p['系列']).toLowerCase().indexOf(q) >= 0;
  });
  hits.sort(function (a, b) { return a['日期'] < b['日期'] ? 1 : -1; });
  return attachAds_(hits.slice(0, 300), access);
}

/**
 * 新增或修改一則貼文。
 * post.ID 空白 = 新增。post.版本 要和試算表裡一樣，不一樣代表別人剛改過，會回傳 conflict。
 */
function savePost(post) {
  const access = getAccess_();
  if (!access.canEdit) throw new Error('你只有檢視權限，不能修改');
  validatePost_(post);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = SpreadsheetApp.openById(SCHEDULE_SHEET_ID).getSheetByName(POST_SHEET);
    const table = readTable_(sheet);
    const col = table.col;
    const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
    let saved;
    if (post['ID']) {
      const idx = table.rows.findIndex(function (r) { return String(r['ID']) === String(post['ID']); });
      if (idx < 0) throw new Error('找不到這則貼文，可能已經被刪除');
      const current = normalizePost_(table.rows[idx]);
      if (Number(current['版本']) !== Number(post['版本'])) {
        return { conflict: true, current: attachAds_([current], access)[0] };
      }
      EDITABLE_POST_FIELDS.forEach(function (f) { current[f] = post[f] == null ? '' : String(post[f]); });
      current['更新者'] = access.email;
      current['更新時間'] = now;
      current['版本'] = Number(current['版本'] || 1) + 1;
      writeRow_(sheet, idx + 2, col, current);
      saved = current;
    } else {
      const year = String(post['日期']).slice(0, 4);
      let max = 0;
      table.rows.forEach(function (r) {
        const m = String(r['ID']).match(/^P(\d{4})-(\d+)$/);
        if (m && m[1] === year) max = Math.max(max, Number(m[2]));
      });
      saved = { '原字色': '', '來源': '網頁新增' };
      EDITABLE_POST_FIELDS.forEach(function (f) { saved[f] = post[f] == null ? '' : String(post[f]); });
      saved['ID'] = 'P' + year + '-' + ('000' + (max + 1)).slice(-4);
      saved['建立者'] = access.email;
      saved['更新者'] = access.email;
      saved['更新時間'] = now;
      saved['版本'] = 1;
      writeRow_(sheet, sheet.getLastRow() + 1, col, saved);
    }
    if (access.canSeeAds && post.ad) saveAd_(saved['ID'], post.ad, access.email, now);
    return { post: attachAds_([saved], access)[0] };
  } finally {
    lock.releaseLock();
  }
}

/** 刪除一則貼文（連同廣告資料）。 */
function deletePost(id, version) {
  const access = getAccess_();
  if (!access.canEdit) throw new Error('你只有檢視權限，不能刪除');
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = SpreadsheetApp.openById(SCHEDULE_SHEET_ID).getSheetByName(POST_SHEET);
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
  } finally {
    lock.releaseLock();
  }
}

// ------------------------------------------------------------------ 內部工具

function readPosts_() {
  const sheet = SpreadsheetApp.openById(SCHEDULE_SHEET_ID).getSheetByName(POST_SHEET);
  return readTable_(sheet).rows.map(normalizePost_).filter(function (p) { return p['ID'] && p['日期']; });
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
  return p;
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

function saveAd_(postId, ad, email, now) {
  const sheet = SpreadsheetApp.openById(ADS_SHEET_ID).getSheetByName(AD_SHEET);
  const table = readTable_(sheet);
  const empty = EDITABLE_AD_FIELDS.every(function (f) { return ad[f] === '' || ad[f] == null; });
  const idx = table.rows.findIndex(function (r) { return String(r['貼文ID']) === String(postId); });
  if (empty) {
    if (idx >= 0) sheet.deleteRow(idx + 2);
    return;
  }
  const row = idx >= 0 ? table.rows[idx] : { '貼文ID': postId, '來源': '網頁新增' };
  EDITABLE_AD_FIELDS.forEach(function (f) { row[f] = ad[f] == null ? '' : ad[f]; });
  row['金額'] = row['金額'] === '' ? '' : Number(row['金額']);
  row['投放天數'] = row['投放天數'] === '' ? '' : Number(row['投放天數']);
  row['更新者'] = email;
  row['更新時間'] = now;
  writeRow_(sheet, idx >= 0 ? idx + 2 : sheet.getLastRow() + 1, table.col, row);
}

function validatePost_(p) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(p['日期'] || ''))) throw new Error('日期格式要是 YYYY-MM-DD');
  if (!String(p['標題'] || '').trim()) throw new Error('請填標題');
  if (String(p['標題']).length > 500) throw new Error('標題太長');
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

function writeRow_(sheet, rowNumber, col, obj) {
  const width = Math.max.apply(null, Object.keys(col).map(function (k) { return col[k]; })) + 1;
  const range = sheet.getRange(rowNumber, 1, 1, width);
  const existing = rowNumber <= sheet.getLastRow() ? range.getValues()[0] : new Array(width).fill('');
  Object.keys(col).forEach(function (k) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) existing[col[k]] = obj[k];
  });
  if (col['日期'] != null) sheet.getRange(rowNumber, col['日期'] + 1).setNumberFormat('@');
  range.setValues([existing]);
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
