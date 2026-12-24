// 產生 64×64 藍雜訊（void-and-cluster），輸出成 src/core/bluenoise.js
import fs from 'node:fs';
const N = 64, A = N * N, sig = 1.9, R = 9; let s = 12345; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const k = []; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) k.push([x, y, Math.exp(-(x * x + y * y) / (2 * sig * sig))]);
const E = new Float64Array(A), B = new Uint8Array(A), add = (i, m) => { const x0 = i % N, y0 = (i / N) | 0; for (const [x, y, w] of k) E[((y0 + y + N) % N) * N + ((x0 + x + N) % N)] += w * m; };
const tight = () => { let b = -1, v = -1; for (let i = 0; i < A; i++) if (B[i] && E[i] > v) { v = E[i]; b = i; } return b; }, voidp = () => { let b = -1, v = 1e9; for (let i = 0; i < A; i++) if (!B[i] && E[i] < v) { v = E[i]; b = i; } return b; };
const n0 = (A * 0.1) | 0; for (let c = 0; c < n0;) { const i = (rnd() * A) | 0; if (!B[i]) { B[i] = 1; add(i, 1); c++; } }
for (;;) { const t = tight(); B[t] = 0; add(t, -1); const v = voidp(); B[v] = 1; add(v, 1); if (v === t) break; }
const rank = new Int32Array(A), B0 = B.slice(), E0 = E.slice(); for (let r = n0 - 1; r >= 0; r--) { const t = tight(); B[t] = 0; add(t, -1); rank[t] = r; } B.set(B0); E.set(E0); for (let r = n0; r < A; r++) { const v = voidp(); B[v] = 1; add(v, 1); rank[v] = r; }
const out = Buffer.from(Array.from(rank, (v) => Math.floor((v / A) * 256))); fs.writeFileSync(new URL('../../src/core/bluenoise.js', import.meta.url), `// 64×64 藍雜訊（tools/dev/bluenoise.mjs 產生）\nexport const BLUE = '${out.toString('base64')}';\n`);
