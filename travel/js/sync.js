/* 旅帖 TABI NOTE ── 雲端同步：把行程存成私人 GitHub 專案裡的一個 JSON 檔
   每台裝置（含 iPhone 主畫面書籤）各自貼一次同步密碼（GitHub fine-grained token），之後自動上傳、下載。 */
(function () {
  const TK = 'tabi-gh-token', META = 'tabi-sync';
  const DEFAULT_REPO = 'patricia9819/travel-data', FILE = 'tabi-note.json', BRANCH = 'main';

  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} },
  };
  const meta = () => { try { return JSON.parse(ls.get(META)) || {}; } catch (e) { return {}; } };
  const setMeta = (p) => ls.set(META, JSON.stringify(Object.assign(meta(), p)));
  const token = () => (window.TABI_READONLY ? null : ls.get(TK));
  const repo = () => meta().repo || DEFAULT_REPO;
  const api = (path) => `https://api.github.com/repos/${repo()}${path}`;
  const headers = (t = token()) => ({ Authorization: `Bearer ${t}`, Accept: 'application/vnd.github+json' });
  const b64enc = (str) => { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
  const b64dec = (b64) => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

  // 必買清單的照片另外放在 shop-img.json（{代號: data URL}），每台裝置只在檔案有變時下載一次；項目裡只記代號 img: 'k:代號'
  const IMG_FILE = 'shop-img.json', IK = 'tabi-shop-img';
  let imgs = {}, imgSha = null, imgNew = false, imgBusy = false;
  try { const c = JSON.parse(ls.get(IK)); if (c && c.map) { imgs = c.map; imgSha = c.sha; } } catch (e) {}
  async function loadImgs(s) {
    if (!s || s === imgSha || imgBusy) return;
    imgBusy = true;
    try {
      const r = await fetch(`${api(`/contents/${IMG_FILE}`)}?ref=${BRANCH}&t=${Date.now()}`, { headers: Object.assign(headers(), { Accept: 'application/vnd.github.raw' }), cache: 'no-store' });
      if (!r.ok) return;
      imgs = await r.json(); imgSha = s; ls.set(IK, JSON.stringify({ sha: s, map: imgs })); imgNew = true; showImgs();
      if (status === 'ok') setStatus('ok'); // 照片到了 → 讓旅伴分享頁也更新
    } catch (e) { /* 沒網路就下次再抓 */ } finally { imgBusy = false; }
  }
  function showImgs() { if (imgNew && canApply()) { imgNew = false; onApplied(); } }

  // 先看檔案清單的 sha（很小），行程檔沒變就用記住的內容，不必每次重抓整份
  let cache = null; // { sha, text }
  async function fileShas() {
    try {
      const r = await fetch(`${api('/contents/')}?ref=${BRANCH}&t=${Date.now()}`, { headers: headers(), cache: 'no-store' });
      const j = r.ok ? await r.json() : null; if (!Array.isArray(j)) return {};
      return Object.fromEntries(j.map((f) => [f.name, f.sha]));
    } catch (e) { return {}; }
  }
  let sha = null, timer = null, busy = false, pending = false;
  let status = token() ? 'idle' : 'off', message = '';
  const statusFns = [];
  let onApplied = () => {}, canApply = () => true;
  function setStatus(s, msg = '') { status = s; message = msg; statusFns.forEach((fn) => fn(s, msg)); }

  async function getRemote(t = token()) {
    const r = await fetch(`${api(`/contents/${FILE}`)}?ref=${BRANCH}&t=${Date.now()}`, { headers: headers(t), cache: 'no-store' });
    if (r.status === 404) { sha = null; return null; }
    if (r.status === 401) throw new Error('同步密碼無效或已過期');
    if (!r.ok) throw new Error(`GitHub 回應 ${r.status}`);
    const j = await r.json(); sha = j.sha;
    let text = j.content ? b64dec(j.content) : '';
    if (!text && j.size) { // 超過 1 MB 時 GitHub 不附內容，改抓原始檔
      const raw = await fetch(`${api(`/contents/${FILE}`)}?ref=${BRANCH}&t=${Date.now()}`, { headers: Object.assign(headers(t), { Accept: 'application/vnd.github.raw' }), cache: 'no-store' });
      text = await raw.text();
    }
    cache = text ? { sha, text } : null;
    return text ? JSON.parse(text) : null;
  }
  async function putRemote(data) {
    const text = JSON.stringify(data);
    const body = { message: `旅帖：同步行程 ${new Date().toISOString().slice(0, 16)}`, content: b64enc(JSON.stringify(Object.assign({ app: 'tabi-note', version: 1, updated: new Date().toISOString() }, data)) + '\n'), branch: BRANCH };
    if (sha) body.sha = sha;
    const r = await fetch(api(`/contents/${FILE}`), { method: 'PUT', headers: Object.assign(headers(), { 'Content-Type': 'application/json' }), body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) return false; // 別台剛好也在寫 → 重來一次
    if (r.status === 401) throw new Error('同步密碼無效或已過期');
    if (r.status === 403 || r.status === 404) throw new Error('同步密碼沒有 travel-data 的寫入權限');
    if (!r.ok) throw new Error(`GitHub 回應 ${r.status}`);
    sha = (await r.json()).content.sha; cache = { sha, text };
    return true;
  }

  // 下載 → 合併 → 有新東西就套用到畫面 → 雲端比較舊就上傳
  async function syncNow(opts = {}) {
    if (!token()) return;
    if (busy) { pending = true; return; }
    busy = true; setStatus('busy');
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const shas = await fileShas();
        let remote;
        if (cache && shas[FILE] === cache.sha) { sha = cache.sha; remote = JSON.parse(cache.text); } else remote = await getRemote();
        loadImgs(shas[IMG_FILE]);
        const local = Store.payload();
        const merged = remote ? Store.merge(local, remote, opts.mode) : local;
        if (Store.canon(merged) !== Store.canon(local)) {
          if (!canApply()) { pending = true; break; } // 正在編輯 → 等關掉再套用
          Store.applyMerged(merged); onApplied();
        }
        if (!remote || Store.canon(remote) !== Store.canon(merged)) { if (!(await putRemote(Store.payload()))) continue; }
        break;
      }
      setMeta({ last: Date.now() });
      setStatus('ok'); showImgs();
    } catch (e) {
      setStatus('err', e.message || '同步失敗');
    } finally {
      busy = false;
      if (pending) { pending = false; schedule(2500); }
    }
  }
  function schedule(ms = 1200) { if (!token()) return; clearTimeout(timer); setStatus('busy'); timer = setTimeout(syncNow, ms); }

  // 第一次在這台裝置設定：先確認密碼能讀到 travel-data，再看雲端有沒有資料
  async function check(t) {
    const r = await fetch(api(''), { headers: headers(t), cache: 'no-store' });
    if (r.status === 401) throw new Error('同步密碼不正確或已過期');
    if (r.status === 404 || r.status === 403) throw new Error(`這組密碼還不能使用 ${repo()}。請到 GitHub 編輯同步密碼，在 Repository access 加入 travel-data`);
    if (!r.ok) throw new Error(`GitHub 回應 ${r.status}`);
    const remote = await getRemote(t);
    return { remote, trips: remote ? (remote.trips || []).length : 0, flights: remote ? (remote.flights || []).length : 0 };
  }
  async function connect(t, mode) {
    ls.set(TK, t.trim()); setMeta({ repo: repo(), since: Date.now() });
    await syncNow({ mode });
    return status === 'ok';
  }
  function disconnect() { clearTimeout(timer); ls.set(TK, null); ls.set(META, null); ls.set(IK, null); imgs = {}; imgSha = null; sha = null; cache = null; setStatus('off'); }

  function init(o = {}) {
    onApplied = o.onApplied || onApplied; canApply = o.canApply || canApply;
    if (token()) syncNow();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) syncNow(); });
    window.addEventListener('online', () => syncNow());
    window.addEventListener('focus', () => syncNow());
    setInterval(() => { if (!document.hidden) syncNow(); }, 3 * 60 * 1000);
  }

  // 紙旅帳本匯出的旅行帳（ledger.json，同一個私人專案；由 Claude 從帳本同步過來，旅帖只讀）
  const LK = 'tabi-ledger';
  let ledgerAt = 0;
  function ledgerCached() { try { return JSON.parse(ls.get(LK)) || null; } catch (e) { return null; } }
  async function ledger(force) {
    const t = token(); if (!t) return ledgerCached();
    if (!force && Date.now() - ledgerAt < 5 * 60 * 1000) return ledgerCached();
    ledgerAt = Date.now();
    try {
      const r = await fetch(`${api('/contents/ledger.json')}?ref=${BRANCH}&t=${Date.now()}`, { headers: Object.assign(headers(t), { Accept: 'application/vnd.github.raw' }), cache: 'no-store' });
      if (r.status === 404) { ls.set(LK, null); return null; }
      if (!r.ok) return ledgerCached();
      const txt = await r.text(); JSON.parse(txt); ls.set(LK, txt);
    } catch (e) { /* 離線：用上次的 */ }
    return ledgerCached();
  }

  // 紙旅帳本按「同步到旅帖」複製的資料，貼上後存回 ledger.json（保留原本設定的名字 me）
  async function saveLedger(data) {
    const t = token(); if (!t) throw new Error('還沒設定雲端同步密碼');
    const u = `${api('/contents/ledger.json')}`;
    let old = null, osha;
    const g = await fetch(`${u}?ref=${BRANCH}&t=${Date.now()}`, { headers: headers(t), cache: 'no-store' });
    if (g.ok) { const j = await g.json(); osha = j.sha; try { old = JSON.parse(b64dec(j.content || '')); } catch (e) {} }
    else if (g.status === 401) throw new Error('同步密碼無效或已過期');
    else if (g.status !== 404) throw new Error(`GitHub 回應 ${g.status}`);
    const me = data.me || (old && old.me) || (ledgerCached() || {}).me;
    const out = Object.assign({}, data, me ? { me } : {});
    if (me) out.trips = out.trips.map((x) => Object.assign({}, x, { members: (x.members || []).map((m) => (m.id === 'me' ? Object.assign({}, m, { name: me }) : m)) }));
    const txt = JSON.stringify(out, null, 1) + '\n';
    const body = { message: `紙旅帳本：同步旅行帳 ${String(out.exported || '').slice(0, 16)}`, content: b64enc(txt), branch: BRANCH };
    if (osha) body.sha = osha;
    const r = await fetch(u, { method: 'PUT', headers: Object.assign(headers(t), { 'Content-Type': 'application/json' }), body: JSON.stringify(body) });
    if (!r.ok) throw new Error(r.status === 403 || r.status === 404 ? '同步密碼沒有寫入權限' : `GitHub 回應 ${r.status}`);
    ls.set(LK, txt); ledgerAt = Date.now();
    return out;
  }

  window.Sync = {
    ledger, ledgerCached, saveLedger,
    img: (k) => imgs[k] || '', imgSha: () => imgSha || '',
    init, check, connect, disconnect, syncNow, changed: () => schedule(),
    flush: () => { if (pending || status === 'busy') { clearTimeout(timer); syncNow(); } },
    get enabled() { return !!token(); }, get status() { return status; }, get message() { return message; },
    get last() { return meta().last || 0; }, get repo() { return repo(); },
    onStatus: (fn) => statusFns.push(fn),
    otherToken: () => ls.get('veggie-gh-token'),
    gh: (url, o = {}) => fetch(url, Object.assign({}, o, { headers: Object.assign(headers(), o.body ? { 'Content-Type': 'application/json' } : {}, o.headers || {}) })),
  };
})();
