/**
 * 執行：cd family-butler && node --test
 */
const test = require('node:test');
const assert = require('node:assert');
const createHarness = require('./harness');

const T0 = '2026-12-17T10:00:00+08:00'; // 週四

function fmt(h, iso) { return h.ctx.formatDateTime_(new Date(iso)); }

test('時間解析：常見說法', () => {
  const h = createHarness();
  const c = h.ctx;
  const now = new Date(T0);
  const at = (s, o) => {
    const r = c.parseSchedule_(s, now, o);
    assert.ok(r.ok, s + '：' + r.error);
    return Array.from(r.times, (t) => c.formatDateTime_(c.firstOccurrence_(r, t, now).at));
  };
  assert.deepStrictEqual(at('明天 8:00 帶便當'), ['12/18（五） 08:00']);
  assert.deepStrictEqual(at('下週三 14:00 家長會'), ['12/23（三） 14:00']);
  assert.deepStrictEqual(at('今晚8點 吃藥'), ['12/17（四） 20:00']);
  assert.deepStrictEqual(at('30分鐘後 關火'), ['12/17（四） 10:30']);
  assert.deepStrictEqual(at('早上9點 打電話'), ['12/18（五） 09:00'], '今天已過 → 明天');
  assert.deepStrictEqual(at('每月5號 9:00 房租'), ['1/5（二） 09:00']);
  assert.deepStrictEqual(at('每天 8:00 20:00 血壓藥', { multiTime: true }), ['12/18（五） 08:00', '12/17（四） 20:00']);
  assert.strictEqual(c.parseSchedule_('明天 8:00 帶便當', now).title, '帶便當');
  assert.strictEqual(c.parseSchedule_('帶便當', now).ok, false);
  const past = c.parseSchedule_('今天 9:00 開會', now);
  assert.strictEqual(c.firstOccurrence_(past, past.times[0], now).ok, false, '指定今天但已過要報錯');
});

test('重複規則：每月 31 號遇到小月改月底', () => {
  const h = createHarness();
  const n = h.ctx.nextOccurrence_('monthly:31', 9, 0, new Date('2027-01-31T10:00:00+08:00'));
  assert.strictEqual(h.ctx.formatDateTime_(n), '2/28（日） 09:00');
});

test('Webhook 金鑰錯誤時不處理', () => {
  const h = createHarness();
  const r = h.send('管家 說明', { key: 'wrong' });
  assert.strictEqual(r.res.text, 'forbidden');
  assert.strictEqual(r.replies.length, 0);
});

test('群組閒聊不加「管家」不回應（沒有 AI 時）', () => {
  const h = createHarness();
  h.ctx.CONFIG.PRIVACY_MODE = false;
  assert.strictEqual(h.send('今天好冷喔').replies.length, 0);
  assert.strictEqual(h.send('明天 8:00 帶便當').replies.length, 0);
  assert.strictEqual(h.rows('messages').length, 2, '訊息仍要記錄，給統整用');
});

test('說明、@管家 也能叫', () => {
  const h = createHarness();
  assert.match(h.send('管家 說明').replies[0], /家庭管家使用說明/);
  const r = h.send('@管家 清單', { mention: { mentionees: [{ index: 0, length: 3, type: 'user', isSelf: true }] } });
  assert.match(r.replies[0], /目前沒有任何提醒/);
  assert.match(h.send('說明', { user: true }).replies[0], /使用說明/, '私訊不用加管家');
});

test('吃藥：建立、準時推播、沒回覆會追蹤、回「吃了」就停', () => {
  const h = createHarness({ now: T0 });
  const t1 = '管家 吃藥 每天 12:00 20:00 血壓藥 @爸爸';
  const r = h.send(t1, { mention: { mentionees: [{ index: t1.indexOf('@'), length: 3, type: 'user', userId: 'U_dad' }] } });
  assert.match(r.replies[0], /爸爸的「血壓藥」/);
  assert.match(r.replies[0], /每天 12:00、20:00/);
  assert.match(r.replies[0], /加我好友/, '爸爸還沒加好友 → 提示');
  const rows = h.rows('reminders');
  assert.strictEqual(rows.length, 2);
  assert.strictEqual(rows[0].targetId, 'G_family');

  h.setNow('2026-12-17T11:59:00+08:00');
  assert.strictEqual(h.tick().length, 0);
  h.setNow('2026-12-17T12:00:00+08:00');
  let p = h.tick();
  assert.strictEqual(p.length, 1);
  assert.match(p[0].text, /爸爸，吃藥時間到了：血壓藥/);
  assert.strictEqual(h.tick().length, 0, '同一分鐘不重複推');

  h.setNow('2026-12-17T12:30:00+08:00');
  p = h.tick();
  assert.strictEqual(p.length, 1);
  assert.match(p[0].text, /吃了嗎/);

  // 晚上那次：回「吃了」（群組裡不用加管家）
  h.setNow('2026-12-17T20:00:00+08:00');
  h.tick();
  const ack = h.send('吃了', { userId: 'U_dad' });
  assert.match(ack.replies[0], /收到！爸爸的血壓藥（20:00）/);
  h.setNow('2026-12-17T20:30:00+08:00');
  assert.strictEqual(h.tick().length, 0, '已回吃了 → 不再追蹤');

  // 隔天照常
  const tomorrow = h.rows('reminders').find((x) => x.hhmm === '20:00');
  assert.strictEqual(fmt(h, Number(tomorrow.eventAt)), '12/18（五） 20:00');
  assert.strictEqual(tomorrow.acked, '');
});

test('吃藥：家人有加好友 → 私訊提醒本人，私訊失敗改發群組', () => {
  const h = createHarness({ now: T0, pushFails: (p) => p.to === 'U_dad' && global.__dadBlocked });
  h.event({ type: 'follow', source: { type: 'user', userId: 'U_dad' } });
  const t2 = '管家 吃藥 每天 12:00 降血糖藥 @爸爸';
  const r = h.send(t2, { mention: { mentionees: [{ index: t2.indexOf('@'), length: 3, type: 'user', userId: 'U_dad' }] } });
  assert.match(r.replies[0], /私訊提醒爸爸本人/);
  h.setNow('2026-12-17T12:00:00+08:00');
  let p = h.tick();
  assert.deepStrictEqual(p.map((x) => x.to), ['U_dad']);
  // 爸爸在私訊回吃了
  assert.match(h.send('吃了', { user: true, userId: 'U_dad' }).replies[0], /收到/);

  global.__dadBlocked = true;
  h.setNow('2026-12-18T12:00:00+08:00');
  p = h.tick();
  delete global.__dadBlocked;
  assert.deepStrictEqual(p.map((x) => x.to), ['U_dad', 'G_family'], '私訊失敗 → 群組');
});

test('繳費：3 天前和當天提醒，繳了之後這期停、下期照常', () => {
  const h = createHarness({ now: T0 });
  const r = h.send('管家 繳費 每月25號 電費 1520');
  assert.match(r.replies[0], /「電費」 \$1,520/);
  assert.match(r.replies[0], /3 天前和當天 09:00/);

  h.setNow('2026-12-22T09:00:00+08:00');
  let p = h.tick();
  assert.match(p[0].text, /繳費提醒：電費 \$1,520/);
  assert.match(p[0].text, /還有 3 天/);

  assert.match(h.send('管家 繳了 電費').replies[0], /電費 已繳，下一期 1\/25（一） 再提醒/);
  h.setNow('2026-12-25T09:00:00+08:00');
  assert.strictEqual(h.tick().length, 0, '已繳 → 當天不提醒');

  h.setNow('2027-01-22T09:00:00+08:00');
  p = h.tick();
  assert.strictEqual(p.length, 1, '下一期照常');
});

test('繳費：沒寫到期日要提示', () => {
  const h = createHarness();
  assert.match(h.send('管家 繳費 電費').replies[0], /請告訴我到期日/);
});

test('開會：前一天和 30 分鐘前提醒；太近的行程至少準時提醒', () => {
  const h = createHarness({ now: T0 });
  assert.match(h.send('管家 開會 12/20 14:00 家長會').replies[0], /家長會/);
  h.setNow('2026-12-19T14:00:00+08:00');
  assert.match(h.tick()[0].text, /行程提醒：明天 14:00 家長會/);
  h.setNow('2026-12-20T13:30:00+08:00');
  assert.match(h.tick()[0].text, /30 分鐘後：家長會/);
  h.setNow('2026-12-20T14:00:00+08:00');
  assert.strictEqual(h.tick().length, 0);
  assert.strictEqual(h.rows('reminders')[0].active, '', '結束後自動停用');

  h.setNow('2026-12-21T10:00:00+08:00');
  h.send('管家 行程 10:10 視訊');
  h.setNow('2026-12-21T10:10:00+08:00');
  assert.match(h.tick()[0].text, /時間到了：視訊/);
});

test('同一分鐘多則提醒合併成一則推播（省額度）', () => {
  const h = createHarness({ now: T0 });
  h.send('管家 提醒 明天 8:00 帶便當');
  h.send('管家 提醒 明天 8:00 倒垃圾');
  h.setNow('2026-12-18T08:00:00+08:00');
  const p = h.tick();
  assert.strictEqual(p.length, 1);
  assert.match(p[0].text, /帶便當[\s\S]*倒垃圾/);
});

test('清單、取消、撤銷', () => {
  const h = createHarness({ now: T0 });
  h.send('管家 提醒 明天 8:00 帶便當');
  h.send('管家 提醒 每週二四 21:00 倒垃圾');
  const list = h.send('管家 清單').replies[0];
  assert.match(list, /1\. ⏰ 倒垃圾｜每週二四 21:00，下次 今天/, '依下次時間排序');
  assert.match(list, /2\. ⏰ 帶便當｜明天 08:00/);
  assert.match(h.send('管家 取消 2').replies[0], /已取消：帶便當/);
  h.send('管家 提醒 明天 9:00 打電話');
  assert.match(h.send('管家 不用').replies[0], /已撤銷：打電話/);
  assert.strictEqual(h.rows('reminders').filter((r) => r.active).length, 1);
});

test('待辦', () => {
  const h = createHarness();
  assert.match(h.send('管家 待辦 買衛生紙、修水龍頭').replies[0], /買衛生紙、修水龍頭/);
  assert.match(h.send('管家 待辦').replies[0], /2\. 修水龍頭/);
  assert.match(h.send('管家 完成 1').replies[0], /完成：買衛生紙/);
  assert.strictEqual(h.ctx.openTodos_('G_family').length, 1);
});

test('沒有 AI 時，叫管家說自然句子也能當提醒', () => {
  const h = createHarness({ now: T0 });
  assert.match(h.send('管家 明天下午3點 帶小明看牙醫').replies[0], /明天 15:00 提醒「帶小明看牙醫」/);
  assert.match(h.send('管家 你好嗎').replies[0], /我不太懂/);
});

test('AI：群組對話自動抓出行程並建立，中等把握先詢問', () => {
  const calls = [];
  const h = createHarness({
    now: T0,
    props: { ANTHROPIC_API_KEY: 'sk-test' },
    claude: (body) => {
      calls.push(body);
      const text = body.messages[0].content.split('<message>')[1] || '';
      if (text.includes('家長會')) {
        return { items: [{ kind: 'event', title: '家長會', date: '2026-12-23', time: '14:00', repeat: '', amount: 0, assignee: '媽媽', confidence: 'high' }] };
      }
      if (text.includes('聚餐')) {
        return { items: [{ kind: 'event', title: '家族聚餐', date: '2026-12-26', time: '18:00', repeat: '', amount: 0, assignee: '', confidence: 'medium' }] };
      }
      return { items: [] };
    }
  });
  h.ctx.CONFIG.PRIVACY_MODE = false;
  assert.strictEqual(h.send('哈哈好可愛').replies.length, 0);
  assert.strictEqual(calls.length, 0, '沒有時間、事項的閒聊不呼叫 AI（省錢）');

  const r = h.send('下週三下午兩點學校家長會，我去');
  assert.strictEqual(calls.length, 1);
  assert.strictEqual(calls[0].model, 'claude-opus-5-5');
  assert.strictEqual(calls[0].output_config.format.type, 'json_schema');
  assert.strictEqual(calls[0].fallbacks, 'default');
  assert.match(r.replies[0], /我幫大家記下了/);
  assert.match(r.replies[0], /家長會（媽媽）｜12\/23（三） 14:00/);

  const r2 = h.send('週六晚上6點要不要聚餐');
  assert.match(r2.replies[0], /要幫你們設提醒嗎/);
  assert.strictEqual(h.rows('reminders').length, 1, '還沒確認不建立');
  assert.match(h.send('好').replies[0], /設定好了/);
  assert.strictEqual(h.rows('reminders').length, 2);

  // 同一件事再講一次不重複建立
  h.send('提醒一下下週三下午兩點家長會');
  assert.strictEqual(h.rows('reminders').length, 2);

  // AI 關閉
  h.send('管家 AI 關閉');
  h.send('下週三下午兩點家長會');
  assert.strictEqual(calls.length, 3);
});

test('AI：帳單照片 → 繳費提醒（私訊）', () => {
  const h = createHarness({
    now: T0,
    props: { ANTHROPIC_API_KEY: 'sk-test' },
    claude: (body) => {
      assert.strictEqual(body.messages[0].content[0].type, 'image');
      return { items: [{ kind: 'bill', title: '水費', date: '2026-12-28', time: '', repeat: '', amount: 820, assignee: '', confidence: 'high' }] };
    }
  });
  const r = h.send('', { image: true, user: true });
  assert.match(r.replies[0], /水費 \$820｜12\/28（一） 09:00/);
  // 群組裡預設不看圖
  const g = h.send('', { image: true });
  assert.strictEqual(g.replies.length, 0);
});

test('AI：統整訊息', () => {
  let prompt = '';
  const h = createHarness({
    now: T0,
    props: { ANTHROPIC_API_KEY: 'sk-test' },
    claude: (body) => { prompt = body.messages[0].content; return '📌 重點：\n1. 媽媽週三去家長會'; }
  });
  h.ctx.CONFIG.PRIVACY_MODE = false;
  h.send('今天晚餐吃什麼', { userId: 'U_kid' });
  h.send('吃火鍋好了', { userId: 'U_mom' });
  const r = h.send('管家 統整');
  assert.match(r.replies[0], /最近 24 小時的群組統整/);
  assert.match(r.replies[0], /媽媽週三去家長會/);
  assert.match(prompt, /吃火鍋好了/);
  assert.match(prompt, /<chat>/);
});

test('晨報與晚報：時間到推播一次', () => {
  const h = createHarness({ now: T0, props: { ANTHROPIC_API_KEY: 'sk-test' }, claude: () => '📌 今天大家都很忙' });
  h.ctx.CONFIG.PRIVACY_MODE = false;
  h.send('管家 提醒 明天 12:00 拿包裹');
  assert.match(h.send('管家 晨報 開啟 7:30').replies[0], /每天 07:30/);
  assert.match(h.send('管家 晚報 開啟').replies[0], /每天 21:30/);
  h.setNow('2026-12-18T07:30:00+08:00');
  let p = h.tick();
  assert.strictEqual(p.length, 1);
  assert.match(p[0].text, /早安！今天是 12\/18（五）/);
  assert.match(p[0].text, /12:00 ⏰ 拿包裹/);
  h.advance(1);
  assert.strictEqual(h.tick().length, 0, '一天只發一次');

  h.send('晚上吃什麼');
  h.setNow('2026-12-18T21:30:00+08:00');
  p = h.tick();
  assert.match(p[0].text, /今日群組統整/);
});

test('額度查詢', () => {
  const h = createHarness();
  assert.match(h.send('管家 額度').replies[0], /37 \/ 200 則，剩 163 則/);
});

test('重送的事件不重複處理', () => {
  const h = createHarness();
  const ev = { type: 'message', webhookEventId: 'dup1', replyToken: 'r', source: { type: 'group', groupId: 'G', userId: 'U' },
    message: { type: 'text', id: 'x', text: '管家 待辦 買米' } };
  h.event(JSON.parse(JSON.stringify(ev)));
  h.event(JSON.parse(JSON.stringify(ev)));
  assert.strictEqual(h.rows('todos').length, 1);
});

test('機器人停擺很久後恢復：不補發太舊的提醒，重複提醒跳到下一次', () => {
  const h = createHarness({ now: T0 });
  h.send('管家 提醒 每天 12:00 午休');
  h.setNow('2026-12-20T15:00:00+08:00');
  assert.strictEqual(h.tick().length, 0);
  const r = h.rows('reminders')[0];
  assert.strictEqual(fmt(h, Number(r.eventAt)), '12/21（一） 12:00');
});

test('setup 與 Webhook 網址', () => {
  const h = createHarness({ props: { WEBHOOK_KEY: null } });
  delete h.props.WEBHOOK_KEY;
  h.ctx.setup();
  assert.ok(h.props.WEBHOOK_KEY);
  assert.ok(h.sheets['提醒'] && h.sheets['訊息紀錄'] && h.sheets['聊天室'] && h.sheets['待辦']);
});

test('加入群組、被退出、加好友', () => {
  const h = createHarness();
  const j = h.event({ type: 'join', source: { type: 'group', groupId: 'G_new' } });
  assert.match(j.replies[0], /大家好，我是家庭管家/);
  assert.strictEqual(h.ctx.getChat_('G_new').active, '1');
  h.event({ type: 'leave', source: { type: 'group', groupId: 'G_new' } });
  assert.strictEqual(h.ctx.getChat_('G_new').active, '');
  const f = h.event({ type: 'follow', source: { type: 'user', userId: 'U_kid' } });
  assert.match(f.replies[0], /加好友之後/);
  assert.ok(h.ctx.isFriend_('U_kid'));
});

test('以 = 開頭的訊息不會被試算表當成公式', () => {
  const h = createHarness();
  h.ctx.CONFIG.PRIVACY_MODE = false;
  h.send('=IMPORTXML("http://x")');
  assert.strictEqual(h.rows('messages')[0].text, '=IMPORTXML("http://x")');
  assert.strictEqual(h.ctx.toCells_(h.ctx.TABLES.messages, { text: '=1+1' })[7], "'=1+1");
});

test('隱私模式（預設）：群組聊天不儲存、不送 AI；叫管家才處理', () => {
  const calls = [];
  const h = createHarness({
    now: T0,
    props: { ANTHROPIC_API_KEY: 'sk-test' },
    claude: (body) => {
      calls.push(body);
      return { items: [{ kind: 'event', title: '回診', date: '2026-12-22', time: '09:00', repeat: '', amount: 0, assignee: '媽媽', confidence: 'high' }] };
    }
  });
  h.send('媽最近膝蓋又在痛了');
  h.send('下週三下午兩點學校家長會');
  h.send('', { image: true });
  assert.strictEqual(calls.length, 0, '沒叫管家：完全不送 AI');
  assert.strictEqual(h.rows('messages').length, 0, '沒叫管家：完全不儲存');

  const r = h.send('管家 下週二早上9點帶媽媽回診');
  assert.strictEqual(calls.length, 1);
  assert.match(calls[0].messages[0].content, /<history>\n（無）/, '只送這一句，不附前面的聊天');
  assert.doesNotMatch(calls[0].messages[0].content, /膝蓋/);
  assert.match(r.replies[0], /回診/);
  assert.strictEqual(h.rows('messages').length, 0, '叫管家的訊息也不存');

  assert.match(h.send('管家 統整').replies[0], /隱私模式開啟中/);
  assert.match(h.send('管家 晚報 開啟').replies[0], /無法開啟/);
});

test('隱私模式下，「吃了」仍可直接回；私訊照片照常看', () => {
  const h = createHarness({
    now: T0, props: { ANTHROPIC_API_KEY: 'sk-test' },
    claude: () => ({ items: [{ kind: 'bill', title: '電費', date: '2026-12-28', time: '', repeat: '', amount: 1520, assignee: '', confidence: 'high' }] })
  });
  h.send('管家 吃藥 每天 12:00 血壓藥');
  h.setNow('2026-12-17T12:00:00+08:00');
  h.tick();
  assert.match(h.send('吃了').replies[0], /收到/);
  assert.match(h.send('', { image: true, user: true }).replies[0], /電費/);
});

test('隱私模式可以個別關閉、再開啟（開啟時刪除已存的聊天）', () => {
  const h = createHarness();
  assert.match(h.send('管家 隱私模式').replies[0], /隱私模式開啟中/);
  assert.match(h.send('管家 隱私模式 關閉').replies[0], /已關閉隱私模式/);
  h.send('今天晚餐吃什麼');
  assert.strictEqual(h.rows('messages').length, 1);
  assert.match(h.send('管家 隱私模式 開啟').replies[0], /已開啟隱私模式/);
  assert.strictEqual(h.rows('messages').length, 0);
});

test('加入群組時告知隱私模式', () => {
  const h = createHarness();
  const j = h.event({ type: 'join', source: { type: 'group', groupId: 'G2' } });
  assert.match(j.replies[0], /平常聊天的內容我不會讀取、也不會儲存/);
});
