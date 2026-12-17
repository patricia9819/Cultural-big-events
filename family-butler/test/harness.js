/**
 * 在 Node.js 裡模擬 Google Apps Script 環境，載入 src/*.gs 來測試。
 * 用法：const h = require('./harness')(); h.ctx.someFunction(...)
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function makeSheet(name) {
  const rows = []; // 2D array of strings
  let maxRows = 1000;
  const sheet = {
    name,
    rows,
    getLastRow: () => {
      for (let i = rows.length - 1; i >= 0; i--) if (rows[i] && rows[i].some((v) => v !== '' && v != null)) return i + 1;
      return 0;
    },
    getMaxRows: () => maxRows,
    insertRowsAfter: (after, n) => { maxRows += n; },
    setFrozenRows: () => {},
    deleteRow: (r) => { rows.splice(r - 1, 1); },
    getRange: (row, col, numRows, numCols) => {
      numRows = numRows || 1; numCols = numCols || 1;
      if (row + numRows - 1 > maxRows) throw new Error('範圍超出工作表');
      return {
        setNumberFormat() { return this; },
        setValues(vals) {
          for (let i = 0; i < numRows; i++) {
            const r = row - 1 + i;
            while (rows.length <= r) rows.push([]);
            for (let j = 0; j < numCols; j++) {
              const v = vals[i][j];
              rows[r][col - 1 + j] = typeof v === 'string' && v[0] === "'" ? v.slice(1) : v; // 試算表的 ' 前綴不會讀出來
            }
          }
          return this;
        },
        setValue(v) { return this.setValues([[v]]); },
        getValues() {
          const out = [];
          for (let i = 0; i < numRows; i++) {
            const r = rows[row - 1 + i] || [];
            const line = [];
            for (let j = 0; j < numCols; j++) line.push(r[col - 1 + j] == null ? '' : r[col - 1 + j]);
            out.push(line);
          }
          return out;
        }
      };
    }
  };
  return sheet;
}

module.exports = function createHarness(opts = {}) {
  const sheets = {};
  const props = Object.assign({ LINE_CHANNEL_ACCESS_TOKEN: 'test-token', WEBHOOK_KEY: 'secret', SHEET_ID: 'sheet1' }, opts.props || {});
  const cacheStore = {};
  const fetches = [];
  let claudeResponder = opts.claude || null;
  let uuid = 0;

  const spreadsheet = {
    getId: () => 'sheet1',
    getSheetByName: (n) => sheets[n] || null,
    insertSheet: (n) => (sheets[n] = makeSheet(n)),
    getSheets: () => Object.values(sheets),
    deleteSheet: () => {},
    setSpreadsheetTimeZone: () => {}
  };

  function response(code, obj, extra) {
    const text = typeof obj === 'string' ? obj : JSON.stringify(obj);
    return Object.assign({
      getResponseCode: () => code,
      getContentText: () => text,
      getBlob: () => ({ getBytes: () => [1, 2, 3], getContentType: () => 'image/jpeg' })
    }, extra || {});
  }

  const ctx = {
    console: { log() {}, warn() {}, error: (...a) => { if (opts.verbose) console.error(...a); ctx.__errors.push(a.join(' ')); } },
    __errors: [],
    JSON, Math, Date, String, Number, Object, Array, RegExp, Error, parseInt, parseFloat, isNaN,
    SpreadsheetApp: { openById: () => spreadsheet, getActiveSpreadsheet: () => spreadsheet },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => (k in props ? props[k] : null),
        setProperty: (k, v) => { props[k] = v; }
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => (k in cacheStore ? cacheStore[k] : null),
        put: (k, v) => { cacheStore[k] = v; },
        remove: (k) => { delete cacheStore[k]; }
      })
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: {
      getUuid: () => String(++uuid).padStart(8, '0') + '-0000-4000-8000-000000000000',
      base64Encode: () => 'BASE64'
    },
    ContentService: { createTextOutput: (t) => ({ text: t }) },
    ScriptApp: {
      getProjectTriggers: () => [],
      newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create() {} }) }) }),
      getService: () => ({ getUrl: () => 'https://script.google.com/macros/s/XYZ/exec' })
    },
    UrlFetchApp: {
      fetch: (url, o = {}) => {
        const payload = o.payload ? JSON.parse(o.payload) : null;
        fetches.push({ url, method: o.method || 'get', payload, headers: o.headers });
        if (url.includes('api.anthropic.com')) {
          if (!claudeResponder) return response(500, { error: 'no claude responder' });
          const out = claudeResponder(payload);
          return response(200, { stop_reason: 'end_turn', content: [{ type: 'text', text: typeof out === 'string' ? out : JSON.stringify(out) }] });
        }
        if (url.includes('/message/push') && opts.pushFails && opts.pushFails(payload)) return response(400, { message: 'fail' });
        if (url.includes('/member/') || url.includes('/profile/')) {
          const uid = url.split('/').pop();
          return response(200, { displayName: (opts.names || {})[uid] || uid });
        }
        if (url.endsWith('/message/quota')) return response(200, { type: 'limited', value: 200 });
        if (url.endsWith('/message/quota/consumption')) return response(200, { totalUsage: 37 });
        return response(200, {});
      }
    }
  };
  vm.createContext(ctx);
  const dir = path.join(__dirname, '..', 'src');
  ['Config.gs', 'Parser.gs', 'Store.gs', 'Line.gs', 'Ai.gs', 'Reminders.gs', 'Commands.gs', 'Main.gs'].forEach((f) => {
    vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
  });

  let clock = opts.now ? new Date(opts.now) : new Date('2026-12-17T10:00:00+08:00');
  ctx.now_ = () => new Date(clock.getTime());

  let evCount = 0;
  const h = {
    ctx, sheets, props, cacheStore, fetches,
    setNow(iso) { clock = new Date(iso); },
    advance(minutes) { clock = new Date(clock.getTime() + minutes * 60000); },
    setClaude(fn) { claudeResponder = fn; },
    /** 送一則訊息進來，回傳管家回覆的文字（多則用 \n---\n 接起來） */
    send(text, o = {}) {
      const before = fetches.length;
      const source = o.user
        ? { type: 'user', userId: o.userId || 'U_mom' }
        : { type: 'group', groupId: o.groupId || 'G_family', userId: o.userId || 'U_mom' };
      const message = o.image ? { type: 'image', id: 'm' + (++evCount) } : { type: 'text', id: 'm' + (++evCount), text };
      if (o.mention) message.mention = o.mention;
      const res = ctx.doPost({
        parameter: { key: o.key || 'secret' },
        postData: { contents: JSON.stringify({ events: [{ type: 'message', webhookEventId: 'e' + evCount, replyToken: 'rt' + evCount, source, message }] }) }
      });
      return { res, replies: h.repliesSince(before), pushes: h.pushesSince(before) };
    },
    event(ev) {
      const before = fetches.length;
      ev.webhookEventId = ev.webhookEventId || 'e' + (++evCount);
      ev.replyToken = ev.replyToken || 'rt' + evCount;
      ctx.doPost({ parameter: { key: 'secret' }, postData: { contents: JSON.stringify({ events: [ev] }) } });
      return { replies: h.repliesSince(before), pushes: h.pushesSince(before) };
    },
    tick() {
      const before = fetches.length;
      ctx.tick();
      return h.pushesSince(before);
    },
    repliesSince(i) {
      return fetches.slice(i).filter((f) => f.url.endsWith('/message/reply'))
        .map((f) => f.payload.messages.map((m) => m.text).join('\n---\n'));
    },
    pushesSince(i) {
      return fetches.slice(i).filter((f) => f.url.endsWith('/message/push')).map((f) => ({ to: f.payload.to, text: f.payload.messages[0].text }));
    },
    rows(key) { return ctx.readAll_(key); }
  };
  return h;
};
