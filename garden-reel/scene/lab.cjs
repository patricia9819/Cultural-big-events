// 場勘台的伺服器：node scene/lab.cjs [entry] [port]；之後用 curl 把要試的程式碼丟進來
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const G = path.resolve(__dirname, '../../garden'); const esbuild = require(path.join(G, 'node_modules/esbuild'));
const entry = path.resolve(process.argv[2] || path.join(__dirname, 'lab.js')), port = +(process.argv[3] || 7801), out = process.env.LAB_OUT || path.resolve(__dirname, '../out/lab'); fs.mkdirSync(out, { recursive: true });
const dir = path.join(out, '.page' + port); fs.mkdirSync(dir, { recursive: true });
const SEED = `(()=>{let s=20261228;Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^(s>>>15),1|s);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}})();`;
let b, p, logs = [];
async function load() {
  await esbuild.build({ entryPoints: [entry], bundle: true, format: 'iife', outfile: path.join(dir, 'lab.js'), logLevel: 'error', alias: { three: path.join(G, 'node_modules/three') } });
  fs.writeFileSync(path.join(dir, 'index.html'), `<!DOCTYPE html><meta charset=utf8><body style="margin:0;background:#f4eee4"><canvas id=c></canvas><script>${SEED}</script><script src="lab.js"></script>`);
  if (p) await p.close(); p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('console', (m) => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) logs.push(t.slice(0, 1200)); }); p.on('pageerror', (e) => logs.push('ERR ' + (e.stack || e.message).slice(0, 1200)));
  await p.exposeFunction('save', (name, data) => { fs.writeFileSync(path.join(out, name), Buffer.from(data.split(',')[1], 'base64')); });
  await p.goto('file://' + path.join(dir, 'index.html')); await p.waitForFunction('window.done', null, { timeout: 180000 });
}
(async () => {
  b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--disable-frame-rate-limit'] });
  const t = Date.now(); await load(); console.log('ready', Date.now() - t, 'ms');
  http.createServer((q, r) => { let s = ''; q.on('data', (d) => { s += d; }); q.on('end', async () => {
    logs = []; let o; try { if (q.url === '/reload') { const a = Date.now(); await load(); o = 'reloaded ' + (Date.now() - a) + ' ms'; } else if (q.url === '/quit') { r.end('bye\n'); await b.close(); process.exit(0); } else o = await p.evaluate(`(async()=>{const snap=async(n,cam,q=.92)=>{const m=shoot(cam);await save(n,cv.toDataURL(/png$/.test(n)?'image/png':'image/jpeg',q));return Math.round(m)};${s}\n})()`); } catch (e) { o = 'FAIL ' + (e.message || e).slice(0, 1500); }
    r.end((typeof o === 'string' ? o : JSON.stringify(o)) + '\n' + logs.join('\n') + (logs.length ? '\n' : '')); }); }).listen(port, '127.0.0.1', () => console.log('listening', port));
})();
