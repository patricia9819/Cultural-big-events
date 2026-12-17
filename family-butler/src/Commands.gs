/**
 * 處理 LINE 傳來的事件與指令。
 */

var HELP_TEXT = [
  '🏠 家庭管家使用說明',
  '（在群組裡要加「管家」開頭或 @管家；私訊直接打就好）',
  '',
  '💊 吃藥',
  '管家 吃藥 每天 8:00 20:00 血壓藥 @爸爸',
  '管家 吃藥 早餐 睡前 維他命',
  '→ 吃完回「吃了」',
  '',
  '💰 繳費',
  '管家 繳費 每月25號 電費 1520',
  '管家 繳費 12/28 水費',
  '→ 繳完回「繳了 電費」',
  '',
  '📅 行程／開會',
  '管家 開會 12/20 14:00 家長會',
  '管家 行程 下週三 晚上7點 聚餐',
  '',
  '⏰ 一般提醒',
  '管家 提醒 明天 8:00 帶便當',
  '管家 提醒 每週二四 21:00 倒垃圾',
  '管家 提醒 30分鐘後 關火',
  '',
  '📋 查看與管理',
  '管家 清單｜管家 取消 2｜管家 今天',
  '管家 待辦 買衛生紙｜管家 待辦｜管家 完成 1',
  '',
  '🔒 隱私（預設開啟）',
  '我只看「管家」開頭或 @管家 的訊息，平常聊天不讀取、不儲存',
  '管家 隱私模式（看目前狀態）',
  '',
  '🤖 AI（有設定時）',
  '叫我時可以直接說：管家 下週二早上帶媽媽回診',
  '私訊傳帳單、藥袋照片給我，我會幫你設提醒',
  '隱私模式關閉後才有：管家 統整、管家 晚報 開啟、自動抓重點',
  '',
  '☀️ 管家 晨報 開啟 7:30（每早推播今日行程）',
  '📊 管家 額度（看本月推播用量）'
].join('\n');

var QUICK_MENU = [
  { label: '📋 清單', text: '管家 清單' },
  { label: '📅 今天', text: '管家 今天' },
  { label: '📝 待辦', text: '管家 待辦' },
  { label: '❓ 說明', text: '管家 說明' }
];

/** 處理一個 webhook 事件。 */
function handleEvent_(ev) {
  var src = ev.source || {};
  var chatId = chatIdOf_(src);
  if (!chatId) return;
  var isGroup = src.type !== 'user';
  switch (ev.type) {
    case 'join':
      withLock_(function () { touchChat_(chatId, src.type); });
      replyText_(ev.replyToken, '大家好，我是家庭管家 🏠\n我會幫忙提醒吃藥、繳費、開會。\n\n' + (privacyOn_(getChat_(chatId)) ? '🔒 我只會看「管家」開頭或 @管家 的訊息，大家平常聊天的內容我不會讀取、也不會儲存。\n\n' : '') + '輸入「管家 說明」看怎麼用。\n\n💡 想收到私人的吃藥提醒，請各自加我好友。', QUICK_MENU);
      return;
    case 'leave':
      withLock_(function () { touchChat_(chatId, src.type, false); });
      return;
    case 'follow':
      withLock_(function () { touchChat_(src.userId, 'user'); });
      replyText_(ev.replyToken, '嗨！我是家庭管家 🏠\n加好友之後，群組裡指定給你的吃藥提醒，就會改成私訊給你。\n\n你也可以直接在這裡跟我說，例如：\n吃藥 每天 8:00 血壓藥\n明天下午3點看牙醫\n\n輸入「說明」看全部功能。', QUICK_MENU);
      return;
    case 'unfollow':
      withLock_(function () { touchChat_(src.userId, 'user', false); });
      return;
    case 'message':
      handleMessage_(ev, chatId, isGroup);
      return;
  }
}

function handleMessage_(ev, chatId, isGroup) {
  var src = ev.source, msg = ev.message;
  if (msg.type !== 'text' && msg.type !== 'image') return;
  var name = displayName_(src);
  var now = now_();
  var chat;
  withLock_(function () {
    chat = touchChat_(chatId, src.type);
    // 隱私模式：不保存任何聊天內容
    if (!privacyOn_(chat)) {
      insert_('messages', {
        id: msg.id, chatId: chatId, at: String(now.getTime()), time: formatDateTime_(now),
        userId: src.userId || '', name: name, type: msg.type, text: msg.type === 'text' ? msg.text : ''
      });
    }
  });
  var privacy = privacyOn_(chat);
  var ctx = { chatId: chatId, isGroup: isGroup, userId: src.userId || '', name: name, chat: chat,
    replyToken: ev.replyToken, now: now, mentions: [], privacy: privacy };

  if (msg.type === 'image') {
    // 隱私模式下不看群組照片；私訊傳給管家的照片是本人主動給的，照常處理
    if (privacy && isGroup) return;
    var imgOn = isGroup ? chat.image === 'on' : chat.image !== 'off';
    if (imgOn && aiEnabledFor_(chat)) handleImage_(ctx, msg.id);
    return;
  }

  var parsed = parseAddressed_(msg.text, msg.mention, isGroup);
  ctx.mentions = parsed.mentions;
  var text = parsed.text;
  var reply = null;

  if (parsed.addressed) {
    reply = runCommand_(ctx, text);
    if (reply === null) reply = naturalLanguage_(ctx, text);
  } else {
    // 群組閒聊：只有幾個簡短回應不用加「管家」
    reply = shortcut_(ctx, text);
    if (reply === null && !privacy && aiEnabledFor_(chat) && looksActionable_(text)) {
      reply = autoExtract_(ctx, text);
    }
  }
  if (reply) sendReply_(ctx, reply);
}

/** 回覆；如果回覆失敗（例如 AI 想太久，回覆權杖過期）就改用推播。 */
function sendReply_(ctx, reply) {
  var text = typeof reply === 'string' ? reply : reply.text;
  var quick = typeof reply === 'string' ? null : reply.quick;
  if (!replyText_(ctx.replyToken, text, quick) && ctx.pushIfReplyFails) pushText_(ctx.chatId, text);
}

/** 這個聊天室是否開啟隱私模式（沒有個別設定就用 CONFIG 的預設值）。 */
function privacyOn_(chat) {
  if (chat && chat.privacy === 'on') return true;
  if (chat && chat.privacy === 'off') return false;
  return !!CONFIG.PRIVACY_MODE;
}

var PRIVACY_NOTE = '🔒 隱私模式開啟中：我只看叫我的訊息（「管家」開頭或 @管家），其他聊天內容不讀取、不儲存，所以沒辦法統整群組對話。';

function aiEnabledFor_(chat) {
  return aiAvailable_() && (!chat || chat.ai !== 'off');
}

/**
 * 判斷訊息是不是在叫管家，並拿掉開頭的「管家」或 @管家。
 * 也把 @某人 拿出來，當作「負責的人」。
 */
function parseAddressed_(raw, mention, isGroup) {
  var text = String(raw || '');
  var addressed = !isGroup;
  var mentions = [];
  var ms = (mention && mention.mentionees) || [];
  ms.slice().sort(function (a, b) { return b.index - a.index; }).forEach(function (m) {
    var piece = text.substr(m.index, m.length);
    if (m.isSelf) addressed = true;
    else if (m.type !== 'all') mentions.unshift({ name: piece.replace(/^@/, '').trim(), userId: m.userId || '' });
    text = text.slice(0, m.index) + ' ' + text.slice(m.index + m.length);
  });
  text = normalizeText_(text);
  // 沒有被 LINE 標記、直接打字的 @名字
  text = text.replace(/@([^\s@]+)/g, function (all, n) { mentions.push({ name: n, userId: '' }); return ' '; });
  text = normalizeText_(text);
  for (var i = 0; i < CONFIG.PREFIXES.length; i++) {
    var p = CONFIG.PREFIXES[i];
    if (text.indexOf(p) === 0) {
      addressed = true;
      text = text.slice(p.length).replace(/^[\s,，:：、]+/, '');
      break;
    }
  }
  return { addressed: addressed, text: text, mentions: mentions };
}

function assigneeOf_(ctx) {
  if (!ctx.mentions.length) return { assignee: '', assigneeUserId: '' };
  return {
    assignee: ctx.mentions.map(function (m) { return m.name; }).join('、'),
    assigneeUserId: ctx.mentions[0].userId
  };
}

/** 執行指令；不是指令就回傳 null。 */
function runCommand_(ctx, text) {
  var now = ctx.now, m;
  if (!text || /^(說明|幫助|help|指令|功能|\?|？|你好|嗨|hi)$/i.test(text)) return { text: HELP_TEXT, quick: QUICK_MENU };

  if ((m = /^吃藥\s*(.*)$/.exec(text))) return cmdMed_(ctx, m[1]);
  if ((m = /^繳費\s*(.*)$/.exec(text))) return cmdBill_(ctx, m[1]);
  if ((m = /^(開會|會議|行程|預約|活動|約)\s*(.+)$/.exec(text))) return cmdEvent_(ctx, m[2]);
  if (/^(提醒清單|清單|提醒列表|所有提醒|列表|提醒)$/.test(text)) return cmdList_(ctx);
  if ((m = /^提醒\s*(.+)$/.exec(text))) return cmdReminder_(ctx, m[1]);

  if (/^(不用|不用了|取消剛剛|取消剛才|剛剛那個不用|撤銷)$/.test(text)) return cmdUndo_(ctx);
  if ((m = /^(?:取消|刪除|刪掉)\s*(?:提醒)?\s*(.+)$/.exec(text))) return cmdCancel_(ctx, m[1]);

  if ((m = /^(?:吃了|吃過了|已吃|吃完了|吃藥了|已吃藥)\s*(.*)$/.exec(text))) return ackMed_(ctx, m[1], now);
  if ((m = /^(?:繳了|繳過了|已繳|繳好了|付了|已付|繳完了)\s*(.*)$/.exec(text))) return ackBill_(ctx, m[1], now);

  if (/^(待辦|待辦清單|待辦事項|todo)$/i.test(text)) return cmdTodoList_(ctx);
  if ((m = /^(?:待辦|todo)\s*(.+)$/i.exec(text))) return cmdTodoAdd_(ctx, m[1]);
  if ((m = /^(?:完成|做完|做好了|搞定)\s*(.+)$/.exec(text))) return cmdTodoDone_(ctx, m[1]);

  if ((m = /^(?:統整|摘要|整理|重點|總結)\s*(.*)$/.exec(text))) return cmdDigest_(ctx, m[1]);
  if (/^(今天|今日|今天行程|今天有什麼|行程)$/.test(text)) return { text: agendaText_(ctx.chatId, now), quick: QUICK_MENU };
  if ((m = /^(?:晨報|早報)\s*(.*)$/.exec(text))) return cmdSchedulePost_(ctx, 'brief', m[1]);
  if ((m = /^(?:晚報|每日統整)\s*(.*)$/.exec(text))) return cmdSchedulePost_(ctx, 'digest', m[1]);
  if ((m = /^AI\s*(.*)$/i.exec(text))) return cmdToggle_(ctx, 'ai', m[1]);
  if ((m = /^看圖\s*(.*)$/.exec(text))) return cmdToggle_(ctx, 'image', m[1]);
  if (/^(額度|訊息額度|推播額度)$/.test(text)) return cmdQuota_();
  if ((m = /^隱私(?:模式)?\s*(.*)$/.exec(text))) return cmdPrivacy_(ctx, m[1]);
  if (/^(好|要|好的|好啊|好喔|麻煩了|麻煩你|對|設吧|可以|ok)$/i.test(text)) return confirmPending_(ctx);
  return null;
}

/** 群組裡不用加「管家」也會回應的話（只有在有東西等著確認時）。 */
function shortcut_(ctx, text) {
  var cache = CacheService.getScriptCache();
  if (/^(吃了|吃過了|已吃|吃完了|吃藥了|已吃藥)$/.test(text)) {
    var r = ackMed_(ctx, '', ctx.now);
    return /^目前沒有/.test(r) ? null : r;
  }
  if (/^(繳了|繳過了|已繳|繳好了|繳完了)(\s*\S+)?$/.test(text)) {
    var f = text.replace(/^(繳了|繳過了|已繳|繳好了|繳完了)\s*/, '');
    var r2 = ackBill_(ctx, f, ctx.now);
    return /^👍/.test(r2) ? r2 : null;
  }
  if (cache.get('pending:' + ctx.chatId)) {
    if (/^(好|要|好的|好啊|好喔|麻煩了|麻煩你|對|設吧|可以|ok)$/i.test(text)) return confirmPending_(ctx);
    if (/^(不用|不用了|不要|免了)$/.test(text)) { cache.remove('pending:' + ctx.chatId); return '好的，不設定 👌'; }
  }
  return null;
}

/* ---------- 建立提醒的指令 ---------- */

function cmdMed_(ctx, args) {
  if (!args) return '請告訴我時間和藥名，例如：\n吃藥 每天 8:00 20:00 血壓藥 @爸爸\n吃藥 早餐 睡前 維他命';
  var sched = parseSchedule_(args, ctx.now, { multiTime: true, namedTimes: CONFIG.MED_NAMED_TIMES });
  if (!sched.ok) return '😅 ' + sched.error;
  if (!sched.repeat && !sched.dateGiven && !sched.relativeAt) sched.repeat = 'daily'; // 吃藥預設每天
  if (!sched.title) sched.title = '吃藥';
  var who = assigneeOf_(ctx);
  var res = createReminders_(ctx, 'med', sched, { assignee: who.assignee, assigneeUserId: who.assigneeUserId });
  if (!res.ok) return '😅 ' + res.error;
  var text = confirmText_('med', res.rows, ctx.now);
  if (ctx.isGroup && who.assignee && res.rows[0].targetId === ctx.chatId && CONFIG.MED_PRIVATE) {
    text += '\n\n💡 請' + who.assignee + '加我好友，之後就能改成私訊提醒（不吵到大家、也省推播額度）。加完好友後重設一次這個提醒即可。';
  }
  return text;
}

function cmdBill_(ctx, args) {
  var example = '例如：\n繳費 每月25號 電費 1520\n繳費 12/28 水費';
  if (!args) return '請告訴我到期日和名稱，' + example;
  var sched = parseSchedule_(args, ctx.now, { defaultTime: hm_(CONFIG.BILL_DEFAULT_TIME) });
  if (!sched.ok) return '😅 ' + sched.error;
  if (!sched.repeat && !sched.dateGiven) return '請告訴我到期日，' + example;
  var amt = extractAmount_(sched.title);
  sched.title = amt.rest || '繳費';
  var res = createReminders_(ctx, 'bill', sched, { amount: amt.amount, assignee: assigneeOf_(ctx).assignee });
  if (!res.ok) return '😅 ' + res.error;
  return confirmText_('bill', res.rows, ctx.now);
}

function cmdEvent_(ctx, args) {
  var sched = parseSchedule_(args, ctx.now, {});
  if (!sched.ok) return '😅 ' + sched.error + '\n例如：開會 12/20 14:00 家長會';
  if (!sched.title) return '這是什麼行程呢？例如：開會 12/20 14:00 家長會';
  var res = createReminders_(ctx, 'event', sched, { assignee: assigneeOf_(ctx).assignee });
  if (!res.ok) return '😅 ' + res.error;
  return confirmText_('event', res.rows, ctx.now);
}

function cmdReminder_(ctx, args) {
  var sched = parseSchedule_(args, ctx.now, {});
  if (!sched.ok) return '😅 ' + sched.error;
  if (!sched.title) return '要提醒什麼內容呢？例如：提醒 明天 8:00 帶便當';
  var who = assigneeOf_(ctx);
  var kind = /藥/.test(sched.title) ? 'med' : 'reminder';
  var res = createReminders_(ctx, kind, sched, { assignee: who.assignee, assigneeUserId: who.assigneeUserId });
  if (!res.ok) return '😅 ' + res.error;
  return confirmText_(kind, res.rows, ctx.now);
}

/* ---------- 清單、取消 ---------- */

function listForChat_(ctx) { return activeRemindersForUser_(ctx); }

function cmdList_(ctx) {
  var list = listForChat_(ctx);
  if (!list.length) return { text: '目前沒有任何提醒 🙌\n輸入「管家 說明」看怎麼新增', quick: QUICK_MENU };
  var lines = ['📋 目前的提醒（' + list.length + ' 個）'];
  list.forEach(function (r, i) { lines.push((i + 1) + '. ' + describeReminder_(r, ctx.now)); });
  lines.push('', '要刪除請回「管家 取消 編號」');
  return { text: lines.join('\n'), quick: QUICK_MENU };
}

function cmdCancel_(ctx, args) {
  var list = listForChat_(ctx);
  var pick = pickRows_(list, parseTargets_(args), 'title');
  if (!pick.picked.length) return '找不到「' + args + '」，回「管家 清單」看編號';
  withLock_(function () {
    pick.picked.forEach(function (r) { r.active = ''; update_('reminders', r); });
  });
  var s = '🗑 已取消：' + pick.picked.map(function (r) { return r.title + '（' + r.hhmm + '）'; }).join('、');
  if (pick.missing.length) s += '\n找不到：' + pick.missing.join('、');
  return s;
}

function cmdUndo_(ctx) {
  var cache = CacheService.getScriptCache();
  if (cache.get('pending:' + ctx.chatId)) { cache.remove('pending:' + ctx.chatId); return '好的，不設定 👌'; }
  var ids = JSON.parse(cache.get('last:' + ctx.chatId) || '[]');
  if (!ids.length) return '最近沒有新增的項目可以撤銷';
  var done = [];
  withLock_(function () {
    readAll_('reminders').forEach(function (r) {
      if (ids.indexOf('r:' + r.id) >= 0 && r.active) { r.active = ''; update_('reminders', r); done.push(r.title); }
    });
    readAll_('todos').forEach(function (t) {
      if (ids.indexOf('t:' + t.id) >= 0) { t.done = '1'; t.doneBy = '（撤銷）'; t.doneAt = String(now_().getTime()); update_('todos', t); done.push(t.text); }
    });
  });
  cache.remove('last:' + ctx.chatId);
  return done.length ? '↩️ 已撤銷：' + done.join('、') : '最近沒有新增的項目可以撤銷';
}

/* ---------- 待辦 ---------- */

function cmdTodoAdd_(ctx, args) {
  var items = normalizeText_(args).split(/[、,，;；\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
  if (!items.length) return '要記什麼待辦呢？例如：待辦 買衛生紙 @媽媽';
  var who = assigneeOf_(ctx).assignee;
  var rows = items.map(function (t) {
    return { id: newId_(), chatId: ctx.chatId, text: t, assignee: who, addedBy: ctx.name,
      addedAt: String(ctx.now.getTime()), done: '', doneBy: '', doneAt: '' };
  });
  withLock_(function () { insertMany_('todos', rows); });
  rememberCreated_(ctx.chatId, rows.map(function (r) { return 't:' + r.id; }));
  return '📝 已加入待辦：' + items.join('、') + (who ? '（' + who + '）' : '');
}

function cmdTodoList_(ctx) {
  var list = openTodos_(ctx.chatId);
  if (!list.length) return '目前沒有待辦事項 🙌';
  var lines = ['📝 待辦事項（' + list.length + '）'];
  list.forEach(function (t, i) { lines.push((i + 1) + '. ' + t.text + (t.assignee ? '（' + t.assignee + '）' : '')); });
  lines.push('', '做完回「管家 完成 編號」');
  return lines.join('\n');
}

function cmdTodoDone_(ctx, args) {
  var list = openTodos_(ctx.chatId);
  var pick = pickRows_(list, parseTargets_(args), 'text');
  if (!pick.picked.length) return '找不到「' + args + '」，回「管家 待辦」看編號';
  withLock_(function () {
    pick.picked.forEach(function (t) { t.done = '1'; t.doneBy = ctx.name; t.doneAt = String(ctx.now.getTime()); update_('todos', t); });
  });
  return '✅ 完成：' + pick.picked.map(function (t) { return t.text; }).join('、') + '，辛苦了！';
}

/* ---------- 統整、排程設定 ---------- */

function cmdDigest_(ctx, args) {
  if (ctx.privacy) return PRIVACY_NOTE + '\n\n想看接下來的行程，可以打「管家 今天」或「管家 清單」。';
  if (!aiAvailable_()) return '統整功能需要 AI，請先在指令碼屬性設定 ANTHROPIC_API_KEY（見說明文件）';
  var now = ctx.now, from, to = now, label;
  args = normalizeText_(args);
  var m;
  if (!args || /^(最近|24小時)$/.test(args)) { from = new Date(now.getTime() - 86400000); label = '最近 24 小時'; }
  else if (/^(今天|今日)$/.test(args)) { from = startOfDay_(now); label = '今天'; }
  else if (/^昨天$/.test(args)) { from = startOfDay_(now, -1); to = startOfDay_(now); label = '昨天'; }
  else if (/^(本週|這週|这周|這禮拜|一週|7天)$/.test(args)) { from = new Date(now.getTime() - 7 * 86400000); label = '最近 7 天'; }
  else if ((m = new RegExp('^' + NUM_ + '\\s*(小時|天)$').exec(args))) {
    var n = cnNumber_(m[1]);
    from = new Date(now.getTime() - n * (m[2] === '天' ? 86400000 : 3600000));
    label = '最近 ' + n + ' ' + m[2];
  } else return '要統整哪段時間呢？例如：統整、統整 今天、統整 昨天、統整 本週、統整 3小時';
  ctx.pushIfReplyFails = true;
  var text = aiDigest_(ctx.chatId, from, to, label);
  if (text === '') return label + '沒有訊息可以統整 😌';
  if (!text) return '😵 統整失敗了，請稍後再試一次';
  return '🗒 ' + label + '的群組統整\n\n' + text;
}

function cmdSchedulePost_(ctx, type, args) {
  var field = type === 'brief' ? 'briefTime' : 'digestTime';
  var name = type === 'brief' ? '晨報' : '晚報';
  var def = type === 'brief' ? CONFIG.BRIEF_DEFAULT_TIME : CONFIG.DIGEST_DEFAULT_TIME;
  args = normalizeText_(args);
  var chat = getChat_(ctx.chatId);
  if (!args) {
    return chat[field] ? name + '：每天 ' + chat[field] + ' 推播（回「管家 ' + name + ' 關閉」可關閉）'
      : name + '目前關閉。回「管家 ' + name + ' 開啟 ' + def + '」開啟';
  }
  if (/^(關閉|關|取消|off)$/i.test(args)) {
    withLock_(function () { var c = getChat_(ctx.chatId); c[field] = ''; update_('chats', c); });
    return '已關閉' + name + ' 👌';
  }
  if (type === 'digest' && ctx.privacy) return PRIVACY_NOTE + '\n晚報（每日統整）需要讀群組對話，所以無法開啟。';
  if (type === 'digest' && !aiAvailable_()) return '晚報（每日統整）需要 AI，請先設定 ANTHROPIC_API_KEY';
  var t = parseClock_(args.replace(/^(開啟|開|on)\s*/i, '')) || hm_(def);
  var hhmm = formatTime_(t.h, t.mi);
  withLock_(function () { var c = getChat_(ctx.chatId); c[field] = hhmm; update_('chats', c); });
  return '✅ ' + name + '已開啟：每天 ' + hhmm + ' 推播\n（每次推播會用掉推播額度，回「管家 額度」可查詢）';
}

function cmdToggle_(ctx, field, args) {
  var label = field === 'ai' ? 'AI 自動抓重點' : 'AI 看圖（帳單、通知單照片）';
  args = normalizeText_(args);
  var on = /^(開啟|開|on|打開)$/i.test(args), off = /^(關閉|關|off)$/i.test(args);
  if (!on && !off) {
    var chat = getChat_(ctx.chatId);
    var cur = field === 'ai' ? chat.ai !== 'off' : (ctx.isGroup ? chat.image === 'on' : chat.image !== 'off');
    return label + '：' + (cur ? '開啟中' : '關閉中') + (aiAvailable_() ? '' : '（尚未設定 AI 金鑰）') +
      '\n回「管家 ' + (field === 'ai' ? 'AI' : '看圖') + ' ' + (cur ? '關閉' : '開啟') + '」切換';
  }
  withLock_(function () { var c = getChat_(ctx.chatId); c[field] = on ? 'on' : 'off'; update_('chats', c); });
  var tip = on && !aiAvailable_() ? '\n⚠️ 尚未設定 ANTHROPIC_API_KEY，AI 功能暫時無法使用' : '';
  if (on && ctx.privacy && ctx.isGroup) tip += '\n🔒 隱私模式開啟中，' + (field === 'ai' ? '不會自動讀群組對話；只有叫我時才會用 AI 理解你說的話' : '群組照片不會看；私訊傳給我的照片才會看');
  return (on ? '✅ 已開啟' : '已關閉') + label + tip;
}

function cmdQuota_() {
  try {
    var q = messageQuota_();
    if (q.limit == null) return '📊 本月已推播 ' + q.used + ' 則（沒有上限）';
    var left = q.limit - q.used;
    return '📊 本月推播：' + q.used + ' / ' + q.limit + ' 則，剩 ' + left + ' 則' +
      (left < q.limit * 0.2 ? '\n⚠️ 快用完了！可以減少群組提醒、關閉晨報晚報，或改用私訊提醒' : '') +
      '\n（回覆訊息不算額度；推播到群組可能會依人數計算）';
  } catch (e) {
    return '查詢失敗：' + e;
  }
}

/* ---------- AI：自動抓重點、看圖、自然語言 ---------- */

/** 群組閒聊中自動找出要辦的事。高把握直接建立，中等把握先問。 */
function autoExtract_(ctx, text) {
  var items = aiExtractFromText_(ctx.chatId, ctx.name, text, false);
  return handleAiItems_(ctx, items, false);
}

function handleImage_(ctx, messageId) {
  var img = messageContent_(messageId);
  if (!img) return;
  var items = aiExtractFromImage_(ctx.chatId, ctx.name, img);
  var reply = handleAiItems_(ctx, items, false);
  if (reply) sendReply_(ctx, reply);
  else if (!ctx.isGroup) sendReply_(ctx, '我看了這張照片，沒有找到需要提醒的事項 🙂');
}

/** 有叫管家、但不是固定格式的指令：先交給 AI，沒有 AI 就試著當成一般提醒。 */
function naturalLanguage_(ctx, text) {
  if (aiEnabledFor_(ctx.chat)) {
    // 隱私模式：只把這一句交給 AI，不附上前面的聊天內容
    var items = aiExtractFromText_(ctx.chatId, ctx.name, text, ctx.privacy);
    var r = handleAiItems_(ctx, items, true);
    if (r) return r;
  }
  var sched = parseSchedule_(text, ctx.now, {});
  if (sched.ok && sched.title) return cmdReminder_(ctx, text);
  return { text: '🤔 我不太懂「' + text + '」\n輸入「管家 說明」看我會做什麼', quick: QUICK_MENU };
}

/**
 * 把 AI 抓到的事項變成提醒或待辦。
 * direct = true 代表使用者有明確叫管家，中等把握的也直接建立。
 */
function handleAiItems_(ctx, items, direct) {
  if (!items || !items.length) return null;
  var create = items.filter(function (it) { return it.confidence === 'high' || (direct && it.confidence === 'medium'); });
  var ask = items.filter(function (it) { return !direct && it.confidence === 'medium'; });
  var done = [], ids = [];
  create.forEach(function (it) {
    var r = createFromAiItem_(ctx, it);
    if (r) { done.push(r.text); ids = ids.concat(r.ids); }
  });
  if (ids.length) rememberCreated_(ctx.chatId, ids);
  var parts = [];
  if (done.length) {
    parts.push('📝 我幫大家記下了：\n' + done.map(function (s) { return '• ' + s; }).join('\n') +
      '\n（不需要的話回「' + (ctx.isGroup ? '管家 ' : '') + '不用」）');
  }
  if (ask.length) {
    CacheService.getScriptCache().put('pending:' + ctx.chatId, JSON.stringify(ask), 600);
    parts.push('要幫你們設提醒嗎？\n' + ask.map(function (it) { return '• ' + aiItemLabel_(it); }).join('\n') + '\n回「好」就幫你設定');
  }
  return parts.length ? parts.join('\n\n') : null;
}

function confirmPending_(ctx) {
  var cache = CacheService.getScriptCache();
  var raw = cache.get('pending:' + ctx.chatId);
  if (!raw) return null;
  cache.remove('pending:' + ctx.chatId);
  var items = JSON.parse(raw);
  var done = [], ids = [];
  items.forEach(function (it) {
    var r = createFromAiItem_(ctx, it);
    if (r) { done.push(r.text); ids = ids.concat(r.ids); }
  });
  if (ids.length) rememberCreated_(ctx.chatId, ids);
  return done.length ? '✅ 設定好了：\n' + done.map(function (s) { return '• ' + s; }).join('\n') : '😅 設定失敗，可能時間已經過了';
}

function aiItemLabel_(it) {
  var s = (KIND_ICON[it.kind] || '📝') + ' ' + it.title;
  if (it.amount) s += ' ' + formatMoney_(it.amount);
  if (it.assignee) s += '（' + it.assignee + '）';
  if (it.repeat && validRepeat_(it.repeat)) s += ' ' + describeRepeat_(it.repeat);
  if (it.date) { var p = it.date.split('-'); s += ' ' + (+p[1]) + '/' + (+p[2]); }
  if (it.time) s += ' ' + it.time;
  return s;
}

/** AI 的一筆事項 → 建立提醒或待辦。回傳 { text, ids } 或 null。 */
function createFromAiItem_(ctx, it) {
  var title = String(it.title || '').slice(0, 60);
  if (!title) return null;
  if (it.kind === 'todo') {
    var row = { id: newId_(), chatId: ctx.chatId, text: title, assignee: it.assignee || '', addedBy: ctx.name + '（AI）',
      addedAt: String(ctx.now.getTime()), done: '', doneBy: '', doneAt: '' };
    var dup = openTodos_(ctx.chatId).some(function (t) { return t.text === title; });
    if (dup) return null;
    withLock_(function () { insert_('todos', row); });
    return { text: '📝 待辦：' + title + (row.assignee ? '（' + row.assignee + '）' : ''), ids: ['t:' + row.id] };
  }
  var kind = KIND_ICON[it.kind] ? it.kind : 'reminder';
  var repeat = validRepeat_(it.repeat || '') ? (it.repeat || '') : '';
  var time = /^\d{1,2}:\d{2}$/.test(it.time || '') ? hm_(it.time) : null;
  if (!time) {
    if (kind === 'bill') time = hm_(CONFIG.BILL_DEFAULT_TIME);
    else if (it.date || repeat) { time = { h: 9, mi: 0 }; title += '（時間未定）'; }
    else return null;
  }
  var sched = { ok: true, title: title, repeat: repeat, times: [time], date: null, dateGiven: false, flexWeekday: false, relativeAt: null };
  if (!repeat && /^\d{4}-\d{2}-\d{2}$/.test(it.date || '')) {
    var p = it.date.split('-');
    sched.date = { y: +p[0], m: +p[1], d: +p[2] };
    sched.dateGiven = true;
  }
  if (kind === 'bill' && !repeat && !sched.dateGiven) return null; // 繳費一定要有到期日
  // 重複的就不再建立
  var fo = firstOccurrence_(sched, time, ctx.now);
  if (!fo.ok) return null;
  var exists = activeReminders_(ctx.chatId).some(function (r) {
    return r.title === title && Number(r.eventAt) === fo.at.getTime();
  });
  if (exists) return null;
  var res = createReminders_(ctx, kind, sched, { amount: it.amount || 0, assignee: it.assignee || '', source: 'ai' });
  if (!res.ok) return null;
  return { text: describeReminder_(res.rows[0], ctx.now), ids: res.rows.map(function (r) { return 'r:' + r.id; }) };
}

function cmdPrivacy_(ctx, args) {
  args = normalizeText_(args);
  var on = /^(開啟|開|on|打開)$/i.test(args), off = /^(關閉|關|off)$/i.test(args);
  if (!on && !off) {
    return ctx.privacy
      ? PRIVACY_NOTE + '\n\n要讓我讀群組對話（自動抓重點、統整），可以回「管家 隱私模式 關閉」。'
      : '🔓 隱私模式關閉中：我會記錄群組訊息（保留 ' + CONFIG.MESSAGE_KEEP_DAYS + ' 天），用來自動抓重點和統整。\n回「管家 隱私模式 開啟」可以改成只看叫我的訊息。';
  }
  withLock_(function () {
    var c = getChat_(ctx.chatId);
    c.privacy = on ? 'on' : 'off';
    update_('chats', c);
    // 開啟時，把之前存的聊天內容一併刪除
    if (on) deleteWhere_('messages', function (m) { return m.chatId === ctx.chatId; });
  });
  return on ? '🔒 已開啟隱私模式：之後只看「管家」開頭或 @管家 的訊息，之前記錄的聊天內容也已刪除。'
    : '🔓 已關閉隱私模式：之後會記錄群組訊息（保留 ' + CONFIG.MESSAGE_KEEP_DAYS + ' 天），用來自動抓重點和統整。請先讓家人知道喔。';
}
