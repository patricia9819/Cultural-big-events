// 用法：node tools/dev/shot.cjs <entry.js> <out.png> "<query>" [w] [h]
const { chromium } = require('playwright'); const esbuild = require('esbuild'); const path = require('path'); const fs = require('fs');
(async () => {
  const [, , entry, out, query = '', w = '1600', h = '900'] = process.argv; const dev = path.resolve(__dirname, '../../.dev'); fs.mkdirSync(dev, { recursive: true });
  const name = path.basename(entry, '.js') + process.pid; await esbuild.build({ entryPoints: [path.resolve(entry)], bundle: true, format: 'iife', outfile: path.join(dev, name + '.js'), logLevel: 'error' });
  fs.writeFileSync(path.join(dev, name + '.html'), `<!DOCTYPE html><meta charset=utf8><body style="margin:0;background:#f4eee4"><canvas id=c></canvas><script src="${name}.js"></script>`);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', (m) => { const t = m.text(); if (!/GPU stall|GL Driver/.test(t)) console.log(t.slice(0, 1500)); }); let bad; const fail = new Promise((ok) => { bad = ok; }); p.on('pageerror', (e) => { console.log('ERR', e.message, (e.stack || '').split('\n').slice(0, 4).join('\n')); bad(); }); // 頁面出錯就立刻結束，不空等
  await p.goto('file://' + path.join(dev, name + '.html') + `?${/(^|&)w=/.test(query) ? "" : `w=${w}&h=${h}&`}` + query); await Promise.race([fail, p.waitForFunction('window.done', null, { timeout: 60000 }).catch(() => console.log('timeout'))]); await p.screenshot({ path: out });
  console.log(await p.evaluate(() => (window.report || '') + ' | total ' + window.tris)); await b.close(); fs.unlinkSync(path.join(dev, name + '.js')); fs.unlinkSync(path.join(dev, name + '.html'));
})();
