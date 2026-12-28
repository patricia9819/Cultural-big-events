// 逐格算圖：把每一幕畫成一格一格的 JPEG，放進 public/shots/<幕名>/<全片格號>.jpg，再交給 Remotion 組成影片
//   node scene/render.cjs                          全部算一遍（1080×1920、60 fps；已經有的格子會跳過，中斷後可以接著算）
//   node scene/render.cjs --shots night,open       只算這幾幕
//   node scene/render.cjs --size 270 --out <資料夾> 小圖試看
//   只用到一顆處理器核心，可以同時開好幾個、各算不同的幕（同一幕也能用 --from、--to 分成兩段）
//   其他：--fps 30（預設和 src/timing.ts 一樣）、--from 秒 --to 秒、--every 2（隔幾格算一格）、--force（重算）、--noblur（不算動態模糊）、--gpu（電腦有顯示卡時用，快很多）
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const HERE = __dirname, G = path.resolve(HERE, '../../garden'), esbuild = require(path.join(G, 'node_modules/esbuild'));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1] === undefined || process.argv[i + 1].startsWith('--') ? true : process.argv[i + 1]; };
const TIMING = fs.readFileSync(path.join(HERE, '../src/timing.ts'), 'utf8'), fps = +arg('fps', TIMING.match(/FPS = (\d+)/)[1]), W = +arg('size', 1080), H = Math.round((W * 16) / 9), out = path.resolve(arg('out', path.join(HERE, '../public/shots'))), every = +arg('every', 1), force = !!arg('force', false), gpu = !!arg('gpu', false), noblur = !!arg('noblur', false), q = +arg('q', 0.96), only = arg('shots', '') ? String(arg('shots', '')).split(',') : null, F0 = +arg('from', -1e9), F1 = +arg('to', 1e9);
const SEED = `(()=>{let s=20261228;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}})();`;

(async () => {
  const dir = path.join(out, '.page' + process.pid); fs.mkdirSync(dir, { recursive: true });
  await esbuild.build({ entryPoints: [path.join(HERE, 'page.js')], bundle: true, format: 'iife', outfile: path.join(dir, 'page.js'), logLevel: 'error', alias: { three: path.join(G, 'node_modules/three') } });
  fs.writeFileSync(path.join(dir, 'index.html'), `<!DOCTYPE html><meta charset=utf8><body style="margin:0"><canvas id=c></canvas><script>${SEED}</script><script src="page.js"></script>`);
  const b = await chromium.launch({ args: [...(gpu ? [] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']), '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--disable-frame-rate-limit'], headless: !gpu });
  const p = await b.newPage({ viewport: { width: W, height: H } }); const bad = []; p.on('console', (m) => { const t = m.text(); if (!/GPU stall|GL Driver|UniformsUtils/.test(t)) { bad.push(t.slice(0, 400)); console.log('!', t.slice(0, 400)); } }); p.on('pageerror', (e) => { console.log('ERR', (e.stack || e.message).slice(0, 800)); process.exitCode = 1; });
  await p.goto('file://' + path.join(dir, 'index.html')); await p.waitForFunction('window.done', null, { timeout: 180000 });
  const T0 = Date.now(); let n = 0; const S = await p.evaluate(`Object.entries(SHOTS).map(([id,s])=>{const late=Math.round((s.late||0)*${fps}),a=(s.from??0)+late/${fps};return{id,late,a,b:a+s.dur,head:s.head||0,tail:s.tail||0,blur:s.blur||[]}})`); // late：這一幕自己的時鐘比全片晚幾格
  { const src = TIMING, end = +src.match(/SECONDS = ([\d.]+)/)[1]; for (const s of S) { const m = src.match(new RegExp(`id: "${s.id}"[^}]*?from: ([\\d.]+),\\s*to: ([\\w.]+)`)); if (!m || Math.abs(+m[1] - s.a) > 0.3 / fps || Math.abs((m[2] === 'SECONDS' ? end : +m[2]) - s.b) > 0.3 / fps) throw new Error(`「${s.id}」的時間和 src/timing.ts 不一致`); } }
  for (const s of S) {
    if (only && !only.includes(s.id)) continue; const d = path.join(out, s.id); fs.mkdirSync(d, { recursive: true });
    // 這一幕要算哪些格：開頭、結尾可以多算幾格給溶接用
    const a = Math.max(F0, s.a - s.head), z = Math.min(F1, s.b + s.tail), todo = []; for (let k = Math.max(0, Math.ceil(a * fps - 1e-6)); k / fps < z - 1e-6; k++) { if (k % every) continue; const f = path.join(d, String(k).padStart(5, '0') + '.jpg'); if (force || !fs.existsSync(f)) todo.push([k, f]); }
    if (!todo.length) { console.log(s.id, '已經算好了'); continue; }
    await p.evaluate(`film.size(${W},${H}); film.load('${s.id}')`); const t0 = Date.now();
    for (const [i, [k, f]] of todo.entries()) {
      const t = (k - s.late) / fps, w = noblur ? null : s.blur.find(([x, y]) => t >= x && t <= y), N = w ? w[2] : 1; const url = await p.evaluate(`frame(${t},${N},${0.5 / fps},${q})`);
      fs.writeFileSync(f + '.tmp', Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')); fs.renameSync(f + '.tmp', f); n++;
      if (i % 20 === 19 || i === todo.length - 1) console.log(`${s.id} ${i + 1}/${todo.length}  第 ${(k / fps).toFixed(2)} 秒  平均 ${((Date.now() - t0) / (i + 1) / 1000).toFixed(2)} 秒一格`);
    }
  }
  await b.close(); fs.rmSync(dir, { recursive: true, force: true }); console.log(`完成：${n} 格，${((Date.now() - T0) / 60000).toFixed(1)} 分鐘${bad.length ? `，有 ${bad.length} 則訊息要看` : ''}`);
})().catch((e) => { console.error(e); process.exit(1); });
