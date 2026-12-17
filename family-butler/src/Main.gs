/**
 * 家庭管家 —— LINE 官方帳號 + Messaging API + Google Apps Script
 *
 * 入口：
 *   doPost(e)        LINE 的 Webhook 會呼叫這裡
 *   tick()           每分鐘由排程觸發：推播提醒、晨報、晚報
 *   setup()          第一次安裝時手動執行一次
 *   showWebhookUrl() 部署後執行，取得要貼到 LINE 的 Webhook 網址
 */

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var key = props.getProperty('WEBHOOK_KEY');
  // Apps Script 讀不到 LINE 的簽章標頭，所以改用網址裡的祕密金鑰確認是 LINE 打來的
  if (!key || !e || !e.parameter || e.parameter.key !== key) {
    return ContentService.createTextOutput('forbidden');
  }
  var body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return ContentService.createTextOutput('bad request'); }
  var cache = CacheService.getScriptCache();
  (body.events || []).forEach(function (ev) {
    // LINE 可能重送同一個事件，用事件 ID 去重複
    var id = ev.webhookEventId;
    if (id) {
      if (cache.get('ev:' + id)) return;
      cache.put('ev:' + id, '1', 3600);
    }
    try {
      handleEvent_(ev);
    } catch (err) {
      console.error('處理事件失敗：' + (err && err.stack || err));
      try { replyText_(ev.replyToken, '😵 管家出了點問題，請稍後再試'); } catch (e2) { /* 忽略 */ }
    }
  });
  return ContentService.createTextOutput('OK');
}

/** 用瀏覽器打開網址時顯示，確認部署成功。 */
function doGet() {
  return ContentService.createTextOutput('家庭管家運作中 🏠');
}

/** 每分鐘執行一次。 */
function tick() {
  var now = now_();
  try { processReminders_(now); } catch (e) { console.error('提醒失敗：' + (e && e.stack || e)); }
  try { processScheduledPosts_(now); } catch (e) { console.error('晨報晚報失敗：' + (e && e.stack || e)); }
  try { dailyMaintenance_(now); } catch (e) { console.error('清理失敗：' + (e && e.stack || e)); }
}

/**
 * 第一次安裝：建立試算表分頁、產生 Webhook 金鑰、設定每分鐘排程。
 * 請在「綁定試算表的 Apps Script」編輯器中選擇 setup 後按「執行」。
 */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('請從 Google 試算表的「擴充功能 → Apps Script」開啟這個專案再執行 setup');
  props.setProperty('SHEET_ID', ss.getId());
  ss.setSpreadsheetTimeZone('Asia/Taipei');
  Object.keys(TABLES).forEach(function (k) { sheetFor_(k); });
  var first = ss.getSheetByName('工作表1') || ss.getSheetByName('Sheet1');
  if (first && ss.getSheets().length > 1 && first.getLastRow() === 0) ss.deleteSheet(first);

  if (!props.getProperty('WEBHOOK_KEY')) {
    props.setProperty('WEBHOOK_KEY', Utilities.getUuid().replace(/-/g, ''));
  }

  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'tick') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('tick').timeBased().everyMinutes(1).create();

  var missing = [];
  if (!props.getProperty('LINE_CHANNEL_ACCESS_TOKEN')) missing.push('LINE_CHANNEL_ACCESS_TOKEN（必填）');
  if (!props.getProperty('ANTHROPIC_API_KEY')) missing.push('ANTHROPIC_API_KEY（選填：AI 統整、自動抓重點、看圖）');
  console.log('✅ 設定完成：已建立分頁、每分鐘排程。');
  if (missing.length) console.log('⚠️ 尚未設定的指令碼屬性：\n' + missing.join('\n'));
  console.log('下一步：部署 → 新增部署作業 → 網頁應用程式，完成後執行 showWebhookUrl()');
}

/** 部署成網頁應用程式之後執行，取得 Webhook 網址。 */
function showWebhookUrl() {
  var url = ScriptApp.getService().getUrl();
  var key = PropertiesService.getScriptProperties().getProperty('WEBHOOK_KEY');
  if (!url) { console.log('還沒部署成網頁應用程式喔（部署 → 新增部署作業 → 網頁應用程式）'); return; }
  if (!key) { console.log('請先執行 setup()'); return; }
  console.log('請把下面這個網址貼到 LINE Developers → Messaging API → Webhook URL：\n' + url + '?key=' + key);
}

/** 測試 LINE 推播是否正常：推播一則訊息到最近啟用的聊天室。 */
function testPush() {
  var chats = readAll_('chats').filter(function (c) { return c.active; });
  if (!chats.length) { console.log('還沒有任何聊天室，請先把管家加入群組或加好友'); return; }
  var c = chats[chats.length - 1];
  console.log(pushText_(c.chatId, '🔔 這是家庭管家的測試訊息') ? '已推播到 ' + c.chatId : '推播失敗，請檢查 LINE_CHANNEL_ACCESS_TOKEN');
}

/** 測試 Claude API 金鑰是否正常。 */
function testAi() {
  var out = callClaude_({ system: '你是測試助手。', content: '請用繁體中文回一句「連線成功」。', effort: 'low', maxTokens: 2000 });
  console.log(out ? 'Claude 回覆：' + out : 'Claude 呼叫失敗，請檢查 ANTHROPIC_API_KEY（詳細錯誤見上方記錄）');
}
