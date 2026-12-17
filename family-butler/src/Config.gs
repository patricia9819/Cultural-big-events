/**
 * 家庭管家設定 —— 想調整行為改這裡就好。
 * 金鑰類（LINE token、Claude API key）不要寫在這裡，請放在「專案設定 → 指令碼屬性」。
 */
var CONFIG = {
  // 在群組裡，訊息開頭是這些字，或 @管家，才會被當成指令（私訊不用加）
  PREFIXES: ['管家', '/', '／'],

  // 吃藥：提醒後幾分鐘內沒人回「吃了」，就再提醒一次（0 = 不追蹤）
  MED_FOLLOWUP_MIN: 30,
  // 吃藥：指定了家人（@某人）且他有加管家好友時，改用私訊提醒（不吵到群組、也比較省推播額度）
  MED_PRIVATE: true,
  // 吃藥：可以用這些詞代替時間，例如「吃藥 早餐 睡前 維他命」
  MED_NAMED_TIMES: { '早餐': '08:00', '午餐': '12:30', '晚餐': '18:30', '睡前': '22:00' },

  // 繳費：沒寫時間時幾點提醒
  BILL_DEFAULT_TIME: '09:00',
  // 繳費：到期前幾天先提醒（到期當天一定會再提醒一次）
  BILL_ADVANCE_DAYS: [3],

  // 行程 / 開會：提前多久提醒（分鐘）。1440 = 前一天同一時間，30 = 半小時前
  EVENT_ADVANCE_MIN: [1440, 30],

  // 機器人停擺後恢復時，超過幾分鐘的過期提醒就不補發
  STALE_MIN: 120,

  // AI：每天最多呼叫幾次（避免意外花太多錢），可用指令碼屬性 AI_DAILY_LIMIT 覆寫
  AI_DAILY_LIMIT: 300,
  // AI：判斷一則訊息時，一併參考前面幾則對話
  AI_CONTEXT_MESSAGES: 8,

  // 群組訊息保留幾天（給「統整」用），超過自動刪除
  MESSAGE_KEEP_DAYS: 30,

  // 晨報、晚報（每日統整）預設時間
  BRIEF_DEFAULT_TIME: '07:30',
  DIGEST_DEFAULT_TIME: '21:30'
};

var KIND_LABEL = { med: '💊 吃藥', bill: '💰 繳費', event: '📅 行程', reminder: '⏰ 提醒' };
var KIND_ICON = { med: '💊', bill: '💰', event: '📅', reminder: '⏰' };
