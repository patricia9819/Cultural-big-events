// 在 Claude 裡打開時才有的功能：進度同步到使用者自己的帳號、安裝成桌面程式、視窗置頂。
// 別的地方（GitHub Pages、直接開檔案）拿不到這些，全部略過，遊戲照常運作。
const use = async (n) => { try { return (window.claude && window.claude.use && (await window.claude.use(n))) || null; } catch { return null; } };
const FULL = { width: 1180, height: 760 }, CORNER = { width: 440, height: 330 };

export class Claude {
  constructor(app) { this.app = app; this.doc = null; this.ready = false; this.seen = 0; this.install = ''; this.win = null; this.pin = false; }
  get here() { return !!(window.claude && window.claude.use); }
  start() { if (!this.here) return; this.base = this.app.game.s.act || 0; this._cloud().catch(() => { this.doc = null; }); this._desk().catch(() => {}); }
  get small() { return innerWidth < 560; }

  // ---- 雲端存檔 ----
  // 每份存檔記得「最後一次親手照料」的時間（act），比較新的那份才是最新的花園
  async _cloud() {
    const [db, user] = await Promise.all([use('db'), use('user')]), id = db && user && (await user.id()); if (!id) return;
    this.doc = db.doc(`data/users/${id}/garden`); this.doc.onSnapshot((s) => this._got(s), () => { this.doc = null; this.ready = false; this.app.ui.drawSet(); });
  }
  _got(s) {
    if (s.metadata.fromCache || s.metadata.hasPendingWrites) return; const d = s.exists ? s.data() : null, act = (d && d.act) || 0, first = !this.ready; this.ready = true;
    if (act > Math.max(this.seen, first ? this.base : this.app.act)) { this.seen = act; this.app.adopt(d.save); } else { this.seen = Math.max(this.seen, act); if (first) this.later(1500); }
    if (first) this.app.ui.drawSet();
  }
  // 照料完等一小段時間再送出，連續動作合成一次；切走視窗時立刻送。已經排好的時間只會提前，不會一直往後延；服務忙的時候先等等（hold）
  later(ms = 6000) {
    if (!this.ready || !this.doc || this.app.act <= this.seen) return; const now = Date.now(), at = Math.max(now + ms, this.hold || 0); if (this.t && at >= this.due) return;
    clearTimeout(this.t); this.due = at; this.t = setTimeout(() => { this.t = 0; this._push(); }, at - now);
  }
  async _push() {
    if (this.busy || !this.doc || this.app.act <= this.seen) return; this.busy = true; let again = 0; try {
      const s = await this.doc.get(), d = s.exists ? s.data() : null; if (s.metadata.fromCache) again = 30000;
      else if (d && d.act > this.seen) { this.seen = d.act; this.app.adopt(d.save); } // 送出前先看一眼：別的裝置剛照顧過，就用那一份
      else { const act = this.app.act, save = this.app.mine(); if (save) { await this.doc.set({ act, save, v: 1 }); this.seen = act; again = 6000; } }
    } catch (e) { if (e && (e.code === 'unavailable' || e.code === 'resource_exhausted')) { again = 60000; this.hold = Date.now() + again; } else { this.doc = null; this.ready = false; this.app.ui.drawSet(); } }
    this.busy = false; if (again) this.later(again);
  }

  // ---- 桌面程式 ----
  async _desk() {
    const d = await use('desktop'); if (!d) return; if (d.window) { this.win = d; this.app.root.classList.add('desk'); this.app.ui.canPip(); this._icon(d).catch(() => {}); const o = await d.window.getOptions(); this.pin = !!(o.applied && o.applied.alwaysOnTop); }
    else if (d.install) { const s = await d.install.state(); if (s === 'available' || s === 'installed') { this.install = s; this.inst = d.install; this.app.ui.canPip(); } } this.app.ui.drawSet();
  }
  async _icon(d) { const im = new Image(), c = document.createElement('canvas'), x = c.getContext('2d'); im.src = 'img/icon-512.png'; await im.decode(); c.width = c.height = 256; x.beginPath(); x.roundRect(14, 14, 228, 228, 52); x.clip(); x.drawImage(im, 14, 14, 228, 228); await d.app.dock.setIcon(c.toDataURL('image/png')); }
  // 安裝，或打開已經裝好的
  async get() { try { const r = await (this.install === 'installed' && this.inst.open ? this.inst.open() : this.inst.request()); if (r === 'installed') { this.install = r; this.app.ui.toast('pip', '安裝好了，可以從你的應用程式打開花園'); } else if (r === 'failed' || r === 'unavailable') this.app.ui.toast('help', '現在沒辦法安裝，晚點再試試'); } catch { this.app.ui.toast('help', '現在沒辦法安裝，晚點再試試'); } this.app.ui.drawSet(); }
  // 縮成角落的小窗，再按一次放大
  async corner() { try { const w = this.win.window; if (this.small) await w.place({ anchor: 'center', ...(this.full || FULL) }); else { const b = await w.getBounds(); this.full = { width: Math.max(800, b.width), height: Math.max(540, b.height) }; await w.place({ anchor: 'bottom_right', margin: 18, ...CORNER }); } } catch { this.app.ui.toast('help', '這個視窗現在不能改大小'); } this.app.ui.drawSet(); }
  // 置頂會重開視窗，所以先存檔；只在使用者按下時才改
  async setPin(on) { this.app.save(); try { const b = await this.win.window.getBounds(), r = await this.win.window.setOptions({ alwaysOnTop: on, width: b.width, height: b.height, minWidth: 320, minHeight: 240 }); this.pin = on; if (r.applied === 'next_open') this.app.ui.toast('pip', '下次打開花園時生效'); } catch { this.app.ui.toast('help', '沒有取得視窗置頂的權限'); } this.app.ui.drawSet(); }
  badge(n) { if (this.win && this._bd !== n) { this._bd = n; this.win.app.dock.setBadge(n ? String(n) : '').catch(() => {}); } }
}
