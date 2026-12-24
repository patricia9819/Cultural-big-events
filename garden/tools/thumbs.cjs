// 用法：node tools/thumbs.cjs [分割序號/總數]　→ 產生 img/s（五階段長條）、img/f（盛開大圖）、img/d（造景）
const { chromium } = require('playwright'); const esbuild = require('esbuild'); const path = require('path'); const fs = require('fs');
(async () => {
  const root = path.resolve(__dirname, '..'), dev = path.join(root, '.dev'), [k, n] = (process.argv[2] || '0/1').split('/').map(Number), only = (process.argv[3] || '').split(',').filter(Boolean); fs.mkdirSync(dev, { recursive: true }); for (const d of ['s', 'f', 'd']) fs.mkdirSync(path.join(root, 'img', d), { recursive: true });
  const name = 'thumbs' + process.pid; await esbuild.build({ entryPoints: [path.join(root, 'tools/dev/thumbs.js')], bundle: true, format: 'iife', outfile: path.join(dev, name + '.js'), logLevel: 'error' }); fs.writeFileSync(path.join(dev, name + '.html'), `<!DOCTYPE html><meta charset=utf8><body><canvas id=c></canvas><script src="${name}.js"></script>`);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => { if (!/GPU stall|GL Driver/.test(m.text())) console.log(m.text().slice(0, 400)); });
  await p.goto('file://' + path.join(dev, name + '.html')); await p.waitForFunction('window.done'); const save = (f, u) => { const d = Buffer.from(u.split(',')[1], 'base64'); fs.writeFileSync(path.join(root, 'img', f), d); return d.length; };
  const jobs = [...(await p.evaluate('LIST')).flatMap((id) => [['s', 'strip', id], ['f', 'bloom', id]]), ...(await p.evaluate('DECO')).map((id) => ['d', 'decor', id])].filter((j) => !only.length || only.includes(j[2])); let t = 0;
  for (let i = 0; i < jobs.length; i++) if (i % n === k) { const [d, fn, id] = jobs[i]; t += save(d + '/' + id + '.webp', await p.evaluate(([f, x]) => window[f](x), [fn, id])); }
  console.log(k + '/' + n, (t / 1024).toFixed(0) + ' KB'); await b.close(); fs.unlinkSync(path.join(dev, name + '.js')); fs.unlinkSync(path.join(dev, name + '.html'));
})();
