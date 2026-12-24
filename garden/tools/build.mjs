// 打包：src/main.js → app.js（含 three.js，一個檔案就能跑）
import { build, context } from 'esbuild';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dev = process.argv.includes('--dev');
const opt = { entryPoints: [path.join(root, 'src/main.js')], bundle: true, format: 'iife', target: 'es2020', charset: 'utf8', legalComments: 'none', minify: !dev, sourcemap: false, outfile: path.join(root, 'app.js'), logLevel: 'info' };
if (process.argv.includes('--watch')) { const c = await context(opt); await c.watch(); } else await build(opt);
