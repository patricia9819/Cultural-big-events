/**
 * LINE Messaging API
 * 文件：https://developers.line.biz/en/reference/messaging-api/
 *
 * 「回覆」(reply) 不算推播額度；「推播」(push) 會算額度，
 * 所以能用回覆就用回覆，排程提醒才用推播。
 */

var LINE_API = 'https://api.line.me/v2/bot';
var LINE_DATA_API = 'https://api-data.line.me/v2/bot';
var LINE_TEXT_LIMIT = 5000;

function lineToken_() {
  var t = PropertiesService.getScriptProperties().getProperty('LINE_CHANNEL_ACCESS_TOKEN');
  if (!t) throw new Error('尚未設定 LINE_CHANNEL_ACCESS_TOKEN（專案設定 → 指令碼屬性）');
  return t;
}

function lineFetch_(method, url, payload) {
  var opt = {
    method: method,
    headers: { Authorization: 'Bearer ' + lineToken_() },
    muteHttpExceptions: true
  };
  if (payload) {
    opt.contentType = 'application/json';
    opt.payload = JSON.stringify(payload);
  }
  var res = UrlFetchApp.fetch(url, opt);
  var code = res.getResponseCode();
  if (code >= 300) console.warn('LINE API ' + code + ' ' + url + ' ' + res.getContentText());
  return res;
}

function textMessage_(text, quickReplies) {
  text = String(text);
  if (text.length > LINE_TEXT_LIMIT) text = text.slice(0, LINE_TEXT_LIMIT - 20) + '\n…（內容太長，已截斷）';
  var msg = { type: 'text', text: text };
  if (quickReplies && quickReplies.length) {
    msg.quickReply = {
      items: quickReplies.slice(0, 13).map(function (q) {
        return { type: 'action', action: { type: 'message', label: q.label.slice(0, 20), text: q.text } };
      })
    };
  }
  return msg;
}

/** 回覆訊息（免費）。text 可以是字串或字串陣列（最多 5 則）。 */
function replyText_(replyToken, text, quickReplies) {
  if (!replyToken) return false;
  var texts = Array.isArray(text) ? text : [text];
  var messages = texts.filter(Boolean).slice(0, 5).map(function (t, i) {
    return textMessage_(t, i === texts.length - 1 ? quickReplies : null);
  });
  if (!messages.length) return false;
  var res = lineFetch_('post', LINE_API + '/message/reply', { replyToken: replyToken, messages: messages });
  return res.getResponseCode() === 200;
}

/** 主動推播（會算額度）。成功回傳 true。 */
function pushText_(to, text) {
  var res = lineFetch_('post', LINE_API + '/message/push', { to: to, messages: [textMessage_(text)] });
  return res.getResponseCode() === 200;
}

/** 取得暱稱（快取 6 小時）。 */
function displayName_(source) {
  var userId = source && source.userId;
  if (!userId) return '有人';
  var cache = CacheService.getScriptCache();
  var key = 'name:' + userId;
  var hit = cache.get(key);
  if (hit) return hit;
  var url;
  if (source.type === 'group') url = LINE_API + '/group/' + source.groupId + '/member/' + userId;
  else if (source.type === 'room') url = LINE_API + '/room/' + source.roomId + '/member/' + userId;
  else url = LINE_API + '/profile/' + userId;
  var name = '有人';
  try {
    var res = lineFetch_('get', url);
    if (res.getResponseCode() === 200) name = JSON.parse(res.getContentText()).displayName || name;
  } catch (e) { console.warn(e); }
  cache.put(key, name, 21600);
  return name;
}

/** 下載使用者傳的圖片，回傳 { base64, mediaType } 或 null。 */
function messageContent_(messageId) {
  var res = lineFetch_('get', LINE_DATA_API + '/message/' + messageId + '/content');
  if (res.getResponseCode() !== 200) return null;
  var blob = res.getBlob();
  var bytes = blob.getBytes();
  if (bytes.length > 4.5 * 1024 * 1024) return null; // Claude 單張圖片上限 5MB
  var type = String(blob.getContentType() || 'image/jpeg').split(';')[0];
  if (['image/jpeg', 'image/png', 'image/gif', 'image/webp'].indexOf(type) < 0) type = 'image/jpeg';
  return { base64: Utilities.base64Encode(bytes), mediaType: type };
}

/** 本月推播額度：{ limit, used }；limit 為 null 代表沒有上限。 */
function messageQuota_() {
  var q = JSON.parse(lineFetch_('get', LINE_API + '/message/quota').getContentText());
  var c = JSON.parse(lineFetch_('get', LINE_API + '/message/quota/consumption').getContentText());
  return { limit: q.type === 'limited' ? q.value : null, used: c.totalUsage };
}

/** 機器人要推播的對象 ID：群組、多人聊天室或私訊。 */
function chatIdOf_(source) {
  return source.groupId || source.roomId || source.userId;
}
