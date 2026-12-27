// 提示音的譜。只寫「大概彈多高」，真正彈哪個音由配樂當下的和弦決定，所以點花、收花的琴聲永遠和曲子合得來
// 每個音：[樂器（h 豎琴、g 鐵琴）, 第幾秒, 想要的音高, 音量]
const h = (t, m, v) => ['h', t, m, v], g = (t, m, v) => ['g', t, m, v];
export const TUNES = {
  coin: [g(0, 91, 0.3), g(0.08, 96, 0.36)],
  plant: [h(0, 62, 0.62), h(0.13, 69, 0.6)],
  grow: [h(0, 74, 0.5), h(0.11, 81, 0.55)],
  bloom: [h(0, 62, 0.5), h(0.085, 66, 0.5), h(0.17, 69, 0.54), h(0.255, 74, 0.58), h(0.34, 78, 0.62), h(0.43, 81, 0.68), h(0.52, 86, 0.74), g(0.52, 98, 0.22), g(0.7, 93, 0.16)],
  found: [...[62, 66, 69, 74, 78, 81, 86, 90].map((m, i) => h(i * 0.07, m, 0.42 + i * 0.035)), h(0.78, 67, 0.56), h(0.81, 71, 0.54), h(0.84, 74, 0.6), h(0.87, 79, 0.68), g(0.8, 98, 0.32), g(0.98, 93, 0.2), g(1.16, 86, 0.2), g(1.36, 91, 0.22)],
  pod: [h(0, 81, 0.42), g(0, 86, 0.2), g(0.07, 93, 0.24), g(0.14, 98, 0.3)],
  chime: [h(0.05, 86, 0.3), g(0, 91, 0.13), g(0.13, 95, 0.15), g(0.28, 98, 0.12)],
  shine: [g(0, 98, 0.17), g(0.09, 93, 0.12)],
  // 連星星：每多連一條線就高一點
  ...Object.fromEntries([62, 66, 69, 71, 74, 78, 81, 83, 86, 88, 90, 90, 90].map((m, i) => ['link' + i, [h(0, m, 0.5), g(0.03, Math.min(98, m + 12), 0.15)]])),
  fall: [h(0, 62, 0.2), h(0.12, 57, 0.18)],
  figure: [...[50, 57, 62, 66, 69, 74, 78, 81, 86, 90].map((m, i) => h(i * 0.085, m, 0.4 + i * 0.03)), g(0.9, 93, 0.22), g(1.08, 98, 0.26), g(1.3, 90, 0.2), g(1.5, 95, 0.18), g(1.74, 98, 0.14)],
  wish: [98, 95, 93, 90, 86, 83, 81].map((m, i) => g(i * 0.075, m, 0.28 - i * 0.02)),
  daily: [h(0, 67, 0.5), h(0.1, 74, 0.52), h(0.2, 79, 0.56), h(0.34, 83, 0.6), h(0.36, 86, 0.6), g(0.34, 91, 0.2)],
};
// 每首曲子每半秒記一個和弦：大寫 A～L 是以 C、C#……B 為根音的大三和弦，小寫是小三和弦，句點是沒有樂聲
export const SLOT = 0.5, HOME = 'C'; // 沒有配樂的時候用 D 大調
const pcs = (c) => { const n = c.charCodeAt(0), minor = n >= 97, r = n - (minor ? 97 : 65); return [r, (r + (minor ? 3 : 4)) % 12, (r + 7) % 12]; };
export function chord(song, t) { const H = (song && song.harm) || ''; let i = Math.max(0, Math.min(H.length - 1, Math.floor(t / SLOT))); while (i > 0 && H[i] === '.') i--; return H[i] && H[i] !== '.' ? H[i] : HOME; }
// 離 m 最近、而且比 above 高的和弦音
export function fit(m, c, above = -1) { const P = pcs(c); for (let d = 0; d < 14; d++) for (const n of d ? [m + d, m - d] : [m]) if (n > above && P.includes(((n % 12) + 12) % 12)) return n; return m; }
// 這個音還在響的時候，和弦換成了會打架的：回傳換的時間，到時候就像豎琴手一樣用手把弦按住
export function damp(song, t, m, sec = 2.6) { if (!song || !song.harm) return 0; for (let i = Math.floor(t / SLOT) + 1; i * SLOT < t + sec; i++) { const c = song.harm[i]; if (!c || c === '.') continue; const P = pcs(c), p = ((m % 12) + 12) % 12; if (!P.includes(p) && (P.includes((p + 1) % 12) || P.includes((p + 11) % 12))) return i * SLOT; } return 0; }
// 把一段提示音換成真正的音符；song 是正在播放的曲子（沒有就傳 null），t 是播放到第幾秒
export function notes(name, song, t = 0) {
  const last = { h: -1, g: -1 }; let from = -1;
  return (TUNES[name] || []).map(([k, dt, want, v]) => { const c = song ? chord(song, t + dt) : HOME; if (want < from) last[k] = -1; from = want; const m = fit(want, c, k === 'h' ? last.h : -1); if (k === 'h') last.h = m; const off = song ? damp(song, t + dt, m) : 0; return { k, m, dt, v, off: off ? off - t : 0 }; });
}
