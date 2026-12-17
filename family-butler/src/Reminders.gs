/**
 * 提醒的建立、排程推播、確認（吃了／繳了）、晨報與晚報。
 *
 * 每個提醒有一個「事件時間」eventAt，以及幾個「提醒時間點」offsets（分鐘）：
 *   正數 = 事件前幾分鐘（例如繳費 4320 = 3 天前），0 = 當下，負數 = 事件後（吃藥沒回覆的追蹤）
 * 每分鐘的排程 tick() 會檢查哪些時間點到了就推播；全部處理完，重複的提醒會排到下一次。
 */

function hm_(s) { var p = String(s).split(':'); return { h: +p[0], mi: +p[1] }; }

function offsetsForKind_(kind) {
  if (kind === 'med') return CONFIG.MED_FOLLOWUP_MIN > 0 ? [0, -CONFIG.MED_FOLLOWUP_MIN] : [0];
  if (kind === 'bill') return CONFIG.BILL_ADVANCE_DAYS.map(function (d) { return d * 1440; }).concat([0]);
  if (kind === 'event') return CONFIG.EVENT_ADVANCE_MIN.slice();
  return [0];
}

/** 這個時間點之前（含）已經過去的提醒時間點，標記成已處理。 */
function pastOffsets_(offsets, at, now) {
  return offsets.filter(function (o) { return at.getTime() - o * 60000 <= now.getTime(); });
}

/**
 * 建立提醒。
 * ctx：{ chatId, isGroup, userId, name }
 * sched：parseSchedule_ 的結果
 * extra：{ amount, assignee, assigneeUserId, source }
 * 回傳 { ok, rows } 或 { ok:false, error }
 */
function createReminders_(ctx, kind, sched, extra) {
  extra = extra || {};
  var now = now_();
  var rows = [];
  for (var i = 0; i < sched.times.length; i++) {
    var time = sched.times[i];
    var fo = firstOccurrence_(sched, time, now);
    if (!fo.ok) return fo;
    var at = fo.at;
    var offsets = offsetsForKind_(kind);
    var notified = pastOffsets_(offsets, at, now);
    if (notified.length === offsets.length && offsets.indexOf(0) < 0) offsets.push(0); // 太近了，至少準時提醒一次
    var target = ctx.chatId;
    if (kind === 'med' && CONFIG.MED_PRIVATE && extra.assigneeUserId && ctx.isGroup && isFriend_(extra.assigneeUserId)) {
      target = extra.assigneeUserId;
    }
    rows.push({
      id: newId_(), chatId: ctx.chatId, kind: kind, title: sched.title,
      amount: extra.amount ? String(extra.amount) : '', assignee: extra.assignee || '', targetId: target,
      repeat: sched.repeat || '', hhmm: formatTime_(time.h, time.mi),
      eventAt: String(at.getTime()), eventText: sched.repeat ? describeRepeat_(sched.repeat) : formatDateTime_(at),
      offsets: offsets.join(','), notified: notified.join(','), acked: '',
      createdBy: ctx.name || '', source: extra.source || 'command', active: '1'
    });
  }
  withLock_(function () { insertMany_('reminders', rows); });
  rememberCreated_(ctx.chatId, rows.map(function (r) { return 'r:' + r.id; }));
  return { ok: true, rows: rows };
}

/** 記住剛剛建立的項目，讓使用者可以回「不用」撤銷。 */
function rememberCreated_(chatId, ids) {
  CacheService.getScriptCache().put('last:' + chatId, JSON.stringify(ids), 1800);
}

/** 一列提醒的說明文字。 */
function describeReminder_(r, now) {
  now = now || now_();
  var s = KIND_ICON[r.kind] + ' ' + r.title;
  if (r.amount) s += ' ' + formatMoney_(Number(r.amount));
  if (r.assignee) s += '（' + r.assignee + '）';
  var at = new Date(Number(r.eventAt));
  if (r.repeat) s += '｜' + describeRepeat_(r.repeat) + ' ' + r.hhmm + '，下次 ' + friendlyDay_(at, now);
  else s += '｜' + friendlyDay_(at, now) + ' ' + r.hhmm;
  if (r.kind === 'med' && r.targetId && r.targetId !== r.chatId) s += '（私訊）';
  if (r.acked === '1') s += r.kind === 'bill' ? ' ✅已繳' : ' ✅';
  return s;
}

/** 建立後給使用者看的確認文字。 */
function confirmText_(kind, rows, now) {
  var r = rows[0];
  var times = rows.map(function (x) { return x.hhmm; }).join('、');
  var when = r.repeat ? describeRepeat_(r.repeat) + ' ' + times
    : friendlyDay_(new Date(Number(r.eventAt)), now) + ' ' + times;
  var who = r.assignee ? r.assignee + '的' : '';
  var amt = r.amount ? ' ' + formatMoney_(Number(r.amount)) : '';
  if (kind === 'med') {
    var lines = ['💊 好的！' + who + '「' + r.title + '」', '⏰ ' + when + ' 提醒'];
    if (r.targetId !== r.chatId) lines.push('📩 會私訊提醒' + (r.assignee || '') + '本人');
    if (CONFIG.MED_FOLLOWUP_MIN > 0) lines.push('吃完回「吃了」；' + CONFIG.MED_FOLLOWUP_MIN + ' 分鐘內沒回，我會再提醒一次');
    return lines.join('\n');
  }
  if (kind === 'bill') {
    var adv = CONFIG.BILL_ADVANCE_DAYS.map(function (d) { return d + ' 天前'; }).join('、');
    return '💰 記下了！「' + r.title + '」' + amt + '\n📆 到期：' + (r.repeat ? describeRepeat_(r.repeat) : friendlyDay_(new Date(Number(r.eventAt)), now)) +
      '\n⏰ ' + adv + '和當天 ' + r.hhmm + ' 提醒\n繳完回「繳了 ' + r.title + '」';
  }
  if (kind === 'event') {
    var advText = CONFIG.EVENT_ADVANCE_MIN.map(function (m) { return m >= 1440 ? (m / 1440) + ' 天前' : m >= 60 ? (m / 60) + ' 小時前' : m + ' 分鐘前'; }).join('、');
    return '📅 記下了！' + who + '「' + r.title + '」\n🕐 ' + when + '\n⏰ 會在' + advText + '提醒';
  }
  return '⏰ 好的！' + when + ' 提醒' + (r.assignee ? r.assignee : '') + '「' + r.title + '」';
}

/* ---------- 推播的文字 ---------- */

function noticeText_(r, offset, now) {
  var at = new Date(Number(r.eventAt));
  var who = r.assignee ? r.assignee + '，' : '';
  var amt = r.amount ? ' ' + formatMoney_(Number(r.amount)) : '';
  if (r.kind === 'med') {
    if (offset < 0) return '💊 ' + who + '「' + r.title + '」吃了嗎？還沒收到回覆喔～吃完回「吃了」';
    return '💊 ' + who + '吃藥時間到了：' + r.title + '\n吃完回「吃了」👍';
  }
  if (r.kind === 'bill') {
    if (offset > 0) {
      var days = Math.round(offset / 1440);
      return '💰 繳費提醒：' + r.title + amt + '\n' + friendlyDay_(at, now) + '到期（還有 ' + days + ' 天）\n繳完回「繳了 ' + r.title + '」';
    }
    return '💰 今天是「' + r.title + '」的繳費期限' + amt + '！\n繳完回「繳了 ' + r.title + '」';
  }
  if (r.kind === 'event') {
    if (offset >= 180) return '📅 行程提醒：' + friendlyDay_(at, now) + ' ' + r.hhmm + ' ' + r.title + (r.assignee ? '（' + r.assignee + '）' : '');
    if (offset > 0) {
      var t = offset % 60 === 0 ? (offset / 60) + ' 小時' : offset + ' 分鐘';
      return '📅 ' + t + '後：' + r.title + (r.assignee ? '（' + r.assignee + '）' : '');
    }
    return '📅 時間到了：' + r.title + (r.assignee ? '（' + r.assignee + '）' : '');
  }
  return '⏰ ' + who + '提醒：' + r.title;
}

/* ---------- 排程：每分鐘檢查 ---------- */

/**
 * 檢查所有提醒，時間到的推播出去。同一個對象同一分鐘的多則提醒會合併成一則（省額度）。
 * 回傳已推播的 [{ to, text }]（測試用）。
 */
function processReminders_(now) {
  var outbox = {};
  var order = [];
  function queue(r, text) {
    var to = r.targetId || r.chatId;
    if (!outbox[to]) { outbox[to] = { texts: [], fallback: r.chatId }; order.push(to); }
    outbox[to].texts.push(text);
  }

  /** 處理一列；如果這一輪排到了下一次，回傳 true（同一輪再檢查一次新的時間點）。 */
  function processRow(r) {
    var occ = Number(r.eventAt);
    var offsets = offsetsOf_(r);
    var notified = notifiedOf_(r);
    var acked = r.acked === '1';
    var changed = false;

    offsets.slice().sort(function (a, b) { return b - a; }).forEach(function (o) {
      if (notified.indexOf(o) >= 0) return;
      var t = occ - o * 60000;
      if (t > now.getTime()) return;
      // 已確認（吃了／繳了）就不再提醒；太久以前錯過的也不補發
      if (!acked && now.getTime() - t <= CONFIG.STALE_MIN * 60000) queue(r, noticeText_(r, o, now));
      notified.push(o);
      changed = true;
    });

    var minOff = Math.min.apply(null, offsets.concat([0]));
    var end = occ - minOff * 60000;
    var allDone = offsets.every(function (o) { return notified.indexOf(o) >= 0; });
    if (now.getTime() >= end && allDone) {
      if (r.repeat) {
        var t0 = hm_(r.hhmm);
        var next = nextOccurrence_(r.repeat, t0.h, t0.mi, new Date(occ));
        var guard = 0;
        while (next && next.getTime() - minOff * 60000 <= now.getTime() && guard++ < 400) {
          next = nextOccurrence_(r.repeat, t0.h, t0.mi, next); // 停擺太久，跳過錯過的
        }
        if (next) {
          r.eventAt = String(next.getTime());
          r.notified = '';
          r.acked = '';
          return true;
        }
        r.active = '';
      } else {
        r.active = '';
        r.notified = notified.join(',');
      }
      return true;
    }
    r.notified = notified.join(',');
    return changed;
  }

  withLock_(function () {
    readAll_('reminders').forEach(function (r) {
      if (!r.active) return;
      var changed = false, guard = 0;
      while (r.active && guard++ < 3) {
        var before = r.eventAt;
        if (!processRow(r)) break;
        changed = true;
        if (r.eventAt === before) break; // 沒有排到下一次，就不用再檢查
      }
      if (changed) update_('reminders', r);
    });
  });

  var sent = [];
  order.forEach(function (to) {
    var box = outbox[to];
    var text = box.texts.join('\n\n');
    var ok = pushText_(to, text);
    if (!ok && box.fallback && box.fallback !== to) {
      ok = pushText_(box.fallback, text); // 私訊失敗（例如封鎖）就改發到群組
      to = box.fallback;
    }
    if (ok) sent.push({ to: to, text: text });
  });
  return sent;
}

/* ---------- 吃了／繳了 ---------- */

/** 回「吃了」：把已提醒、或一小時內要提醒的吃藥，標記為這次已完成。 */
function ackMed_(ctx, filter, now) {
  var cands = activeRemindersForUser_(ctx).filter(function (r) {
    if (r.kind !== 'med' || r.acked === '1') return false;
    if (filter && r.title.indexOf(filter) < 0) return false;
    var reminded = notifiedOf_(r).some(function (o) { return o >= 0 && Number(r.eventAt) - o * 60000 <= now.getTime(); });
    var soon = Number(r.eventAt) - now.getTime() <= 3600000;
    return reminded || soon;
  });
  if (!cands.length) return '目前沒有等你確認的吃藥提醒喔 👌';
  withLock_(function () {
    cands.forEach(function (r) { r.acked = '1'; update_('reminders', r); });
  });
  return '👍 收到！' + cands.map(function (r) {
    return (r.assignee ? r.assignee + '的' : '') + r.title + '（' + r.hhmm + '）';
  }).join('、') + ' 已記錄';
}

/** 回「繳了 電費」：這期不用再提醒，下期照常。 */
function ackBill_(ctx, filter, now) {
  var bills = activeRemindersForUser_(ctx).filter(function (r) { return r.kind === 'bill' && r.acked !== '1'; });
  var cands;
  if (filter) {
    cands = bills.filter(function (r) { return r.title.indexOf(filter) >= 0 || filter.indexOf(r.title) >= 0; });
  } else {
    cands = bills.filter(function (r) {
      return notifiedOf_(r).some(function (o) { return Number(r.eventAt) - o * 60000 <= now.getTime(); });
    });
    if (!cands.length && bills.length === 1) cands = bills;
  }
  if (!cands.length) {
    if (!bills.length) return '目前沒有待繳的費用喔 👌';
    return '是哪一筆呢？請回「繳了 名稱」，例如：繳了 ' + bills[0].title;
  }
  if (!filter && cands.length > 1) {
    return '有好幾筆：' + cands.map(function (r) { return r.title; }).join('、') + '\n請回「繳了 名稱」';
  }
  withLock_(function () {
    cands.forEach(function (r) { r.acked = '1'; update_('reminders', r); });
  });
  return cands.map(function (r) {
    var s = '👍 ' + r.title + ' 已繳';
    if (r.repeat) {
      var t = hm_(r.hhmm);
      var next = nextOccurrence_(r.repeat, t.h, t.mi, new Date(Number(r.eventAt)));
      if (next) s += '，下一期 ' + formatDateTime_(next, { dateOnly: true }) + ' 再提醒';
    }
    return s;
  }).join('\n');
}

/** 這個聊天室的提醒，加上私訊給這個人的提醒。 */
function activeRemindersForUser_(ctx) {
  return activeReminders_().filter(function (r) {
    return r.chatId === ctx.chatId || (ctx.userId && r.targetId === ctx.userId);
  });
}

/* ---------- 今天的行程、晨報、晚報 ---------- */

function startOfDay_(date, addDays) {
  var w = wall_(date);
  return fromWall_(w.y, w.m, w.d + (addDays || 0), 0, 0);
}

function agendaText_(chatId, now) {
  var start = startOfDay_(now), end = startOfDay_(now, 1), week = startOfDay_(now, 8);
  var list = activeReminders_(chatId);
  var today = list.filter(function (r) {
    var t = Number(r.eventAt);
    return t >= start.getTime() && t < end.getTime() && r.kind !== 'bill';
  }).sort(function (a, b) { return a.hhmm < b.hhmm ? -1 : 1; });
  var bills = list.filter(function (r) {
    return r.kind === 'bill' && r.acked !== '1' && Number(r.eventAt) < week.getTime();
  });
  var todos = openTodos_(chatId);
  var lines = [];
  if (today.length) {
    lines.push('📅 今天：');
    today.forEach(function (r) {
      lines.push(r.hhmm + ' ' + KIND_ICON[r.kind] + ' ' + r.title + (r.assignee ? '（' + r.assignee + '）' : '') +
        (Number(r.eventAt) < now.getTime() ? ' ✓' : ''));
    });
  } else lines.push('📅 今天沒有排定的提醒');
  if (bills.length) {
    lines.push('', '💰 近期要繳：');
    bills.forEach(function (r) {
      lines.push(r.title + (r.amount ? ' ' + formatMoney_(Number(r.amount)) : '') + '｜' + friendlyDay_(new Date(Number(r.eventAt)), now) + '到期');
    });
  }
  if (todos.length) {
    lines.push('', '📝 待辦 ' + todos.length + ' 件：');
    todos.slice(0, 5).forEach(function (t, i) { lines.push((i + 1) + '. ' + t.text + (t.assignee ? '（' + t.assignee + '）' : '')); });
    if (todos.length > 5) lines.push('…還有 ' + (todos.length - 5) + ' 件，回「待辦」看全部');
  }
  return lines.join('\n');
}

function minutesOfDay_(now) { var w = wall_(now); return w.h * 60 + w.mi; }

/** 晨報、晚報：時間到且今天還沒發過就推播。 */
function processScheduledPosts_(now) {
  var today = dateKey_(now);
  var nowMin = minutesOfDay_(now);
  var todo = [];
  withLock_(function () {
    readAll_('chats').forEach(function (c) {
      if (!c.active) return;
      var changed = false;
      if (c.briefTime && c.lastBrief !== today) {
        var b = hm_(c.briefTime), bm = b.h * 60 + b.mi;
        if (nowMin >= bm && nowMin - bm < 60) { todo.push({ type: 'brief', chatId: c.chatId }); c.lastBrief = today; changed = true; }
      }
      if (c.digestTime && c.lastDigest !== today) {
        var d = hm_(c.digestTime), dm = d.h * 60 + d.mi;
        if (nowMin >= dm && nowMin - dm < 60) { todo.push({ type: 'digest', chatId: c.chatId }); c.lastDigest = today; changed = true; }
      }
      if (changed) update_('chats', c);
    });
  });
  todo.forEach(function (job) {
    try {
      if (job.type === 'brief') {
        var w = wall_(now);
        pushText_(job.chatId, '☀️ 早安！今天是 ' + w.m + '/' + w.d + '（' + WEEKDAY_NAMES[w.dow] + '）\n\n' + agendaText_(job.chatId, now));
      } else if (aiAvailable_()) {
        var text = aiDigest_(job.chatId, startOfDay_(now), now, '今天');
        if (text) pushText_(job.chatId, '🗒 今日群組統整\n\n' + text);
      }
    } catch (e) { console.error('排程發送失敗：' + e); }
  });
  return todo;
}

/** 每天凌晨清理太舊的群組訊息。 */
function dailyMaintenance_(now) {
  var props = PropertiesService.getScriptProperties();
  var today = dateKey_(now);
  if (props.getProperty('lastMaintenance') === today || wall_(now).h < 3) return;
  props.setProperty('lastMaintenance', today);
  var cutoff = now.getTime() - CONFIG.MESSAGE_KEEP_DAYS * 86400000;
  withLock_(function () {
    deleteWhere_('messages', function (m) { return Number(m.at) < cutoff; });
    deleteWhere_('reminders', function (r) { return !r.active && Number(r.eventAt) < cutoff; });
    deleteWhere_('todos', function (t) { return t.done && Number(t.doneAt) < cutoff; });
  });
}
