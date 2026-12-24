// 打包：src/main.js → app.js（含 three.js，一個檔案就能跑）
import { build, context } from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dev = process.argv.includes('--dev');
const opt = { entryPoints: [path.join(root, 'src/main.js')], bundle: true, format: 'iife', target: 'es2020', charset: 'utf8', legalComments: 'eof', minify: !dev, sourcemap: false, outfile: path.join(root, 'app.js'), logLevel: 'info' };
// 網址後面加上內容的指紋，更新後瀏覽器才不會拿到舊檔
const stamp = () => { const f = path.join(root, 'index.html'), v = (n) => createHash('md5').update(readFileSync(path.join(root, n))).digest('hex').slice(0, 8); let h = readFileSync(f, 'utf8'); for (const n of ['app.js', 'style.css']) h = h.replace(new RegExp(`"${n.replace('.', '\\.')}(\\?v=\\w+)?"`), `"${n}?v=${v(n)}"`); writeFileSync(f, h); };
if (process.argv.includes('--watch')) { const c = await context(opt); await c.watch(); } else { await build(opt); stamp(); }
