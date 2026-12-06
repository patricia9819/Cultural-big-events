/* 自己畫的 SVG 插圖：粗線條 + 平塗色彩，依目的地特色換主題，插圖會輕輕動 */
(function () {
  let n = 0;
  const C = {
    ink: '#3A3836', white: '#FFFDF9', sakura: '#F4C7CF', coral: '#E39E8C', vermilion: '#D27D67', brick: '#C9806B',
    sage: '#B7C4B1', moss: '#9CB79B', pine: '#7E9A8A', mint: '#C6E8DE', jade: '#9DBFB4', sky: '#CFE0EE', blue: '#A9B8C9',
    slate: '#6E7F86', lav: '#C9C0D9', lilac: '#DCCFF0', lemon: '#F5E6A8', gold: '#E8C27A', peach: '#F6CFC0', oat: '#E8DFD1',
    sand: '#EBD9B9', sun: '#F6D58E', bronze: '#B8A48C', stone: '#BDB6A8', grass: '#C9D8B6', sea: '#A8CBD8',
  };

  // 偽亂數，讓同一張插圖每次畫出一樣
  function rng(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }

  const sky = (id, top, bottom) => `<defs><linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect class="n" width="400" height="240" fill="url(#sky${id})"/>`;
  const sun = (x, y, r, color = C.sun) => `<g transform="translate(${x} ${y})"><g class="a-pulse"><circle r="${r}" fill="${color}"/></g></g>`;
  const cloud = (x, y, s = 1, delay = 0) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="a-drift" style="animation-delay:${delay}s"><path d="M0 0 h64 a14 14 0 0 0 -8 -26 a20 20 0 0 0 -36 -8 a14 14 0 0 0 -20 34 z" fill="${C.white}"/></g></g>`;
  const plane = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="a-fly"><path d="M0 8 L34 8 L46 0 L50 2 L44 10 L50 18 L46 20 L34 12 L0 12 Q-6 10 0 8 Z" fill="${C.white}"/><path d="M14 8 L24 -6 L30 -6 L26 8 Z M16 12 L24 24 L30 24 L26 12 Z" fill="${C.blue}"/></g></g>`;
  const birds = (x, y) => `<g transform="translate(${x} ${y})"><g class="a-float"><path class="thin" d="M0 0 q6 -6 12 0 q6 -6 12 0" fill="none"/><path class="thin" d="M22 12 q5 -5 10 0 q5 -5 10 0" fill="none"/></g></g>`;
  function falling(count, seed, draw) {
    const r = rng(seed); let out = '';
    for (let i = 0; i < count; i++) {
      const x = Math.round(20 + r() * 360), y = Math.round(-10 + r() * 60);
      const dur = (7 + r() * 6).toFixed(1), delay = (-r() * 12).toFixed(1);
      out += `<g transform="translate(${x} ${y})"><g class="a-fall" style="animation-duration:${dur}s;animation-delay:${delay}s">${draw(i)}</g></g>`;
    }
    return out;
  }
  const petal = () => `<ellipse class="n" rx="4" ry="2.6" fill="${C.sakura}"/>`;
  const snow = () => `<circle class="n" r="2.6" fill="${C.white}"/>`;
  const leaf = () => `<path class="n" d="M0 -5 L2 -1 L6 -2 L3 2 L4 6 L0 3 L-4 6 L-3 2 L-6 -2 L-2 -1 Z" fill="${C.coral}"/>`;
  const tree = (x, y, s = 1, color = C.moss) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="a-sway"><rect x="-3" y="-4" width="6" height="18" fill="${C.bronze}"/><circle cx="0" cy="-16" r="16" fill="${color}"/></g></g>`;
  const pineTree = (x, y, s = 1, snowy) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -44 L16 -14 L8 -14 L20 6 L-20 6 L-8 -14 L-16 -14 Z" fill="${C.pine}"/>${snowy ? `<path class="n" d="M0 -44 L7 -31 L-7 -31 Z" fill="${C.white}"/>` : ''}<rect x="-3" y="6" width="6" height="8" fill="${C.bronze}"/></g>`;

  const scenes = {
    tokyo(id) {
      return sky(id, '#CFE0EE', '#F7EEE6') + sun(330, 56, 22, C.peach) + cloud(40, 70, 0.9, 0) + cloud(230, 50, 0.7, -6) +
        `<path d="M40 196 L150 78 L262 196 Z" fill="${C.lav}"/>` +
        `<path d="M124 106 L150 78 L176 106 L166 100 L158 110 L150 100 L142 110 L134 100 Z" fill="${C.white}"/>` +
        `<path d="M0 200 Q100 182 200 196 T400 190 V240 H0 Z" fill="${C.grass}"/>` +
        `<g><line x1="300" y1="40" x2="300" y2="18"/><path d="M272 210 L293 74 L300 40 L307 74 L328 210 Z" fill="${C.coral}"/>` +
        `<path class="n" d="M286 210 Q300 182 314 210 Z" fill="#F7EEE6"/>` +
        `<rect x="285" y="112" width="30" height="11" rx="3" fill="${C.white}"/><rect x="291" y="70" width="18" height="9" rx="3" fill="${C.white}"/>` +
        `<line x1="281" y1="158" x2="319" y2="158"/><line x1="289" y1="92" x2="311" y2="92"/></g>` +
        tree(220, 204, 0.9, C.sakura) + tree(370, 206, 1.1, C.sakura) + tree(40, 210, 1, C.moss) +
        `<path d="M0 26 Q50 40 104 22" fill="none"/>` + [[24, 32], [52, 36], [80, 30], [100, 22], [66, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.sakura}"/>`).join('') +
        plane(120, 40, 0.6) + falling(9, 3, petal);
    },
    generic(id) {
      return sky(id, '#DCE4F2', '#FBF3EC') + sun(320, 60, 24, C.peach) + cloud(30, 80, 0.9, 0) + cloud(250, 120, 0.8, -5) + cloud(150, 40, 0.6, -9) +
        `<path d="M0 206 Q100 190 200 204 T400 198 V240 H0 Z" fill="${C.grass}"/>` +
        `<g transform="translate(140 110) scale(2)"><g class="a-float"><path d="M0 8 L34 8 L46 0 L50 2 L44 10 L50 18 L46 20 L34 12 L0 12 Q-6 10 0 8 Z" fill="${C.white}"/><path d="M14 8 L24 -6 L30 -6 L26 8 Z M16 12 L24 24 L30 24 L26 12 Z" fill="${C.blue}"/></g></g>` +
        `<g transform="translate(70 150)"><g class="a-float" style="animation-delay:-2s"><path d="M-22 0 A22 24 0 1 1 22 0 Q14 16 6 26 L-6 26 Q-14 16 -22 0 Z" fill="${C.peach}"/><rect x="-6" y="32" width="12" height="9" rx="2" fill="${C.bronze}"/><line x1="-5" y1="26" x2="-5" y2="32" class="thin"/><line x1="5" y1="26" x2="5" y2="32" class="thin"/></g></g>` +
        `<g transform="translate(330 188)"><rect x="-22" y="-30" width="44" height="34" rx="7" fill="${C.lemon}"/><path d="M-8 -30 V-38 H8 V-30" fill="none"/><line x1="-22" y1="-14" x2="22" y2="-14" class="thin"/></g>` +
        tree(250, 210, 0.9, C.moss);
    },
  };

  const THEMES = [
  ];

  function detect(text) {
    const s = String(text || '').toLowerCase();
    for (const [key, , words] of THEMES) if (words.some((w) => s.includes(w.toLowerCase()))) return key;
    return extra.world ? 'world' : 'generic'; // 對不到目的地：用「環遊世界」
  }

  // 其他檔案加進來的插圖（例如紙雕全景），可以有自己的畫布大小和樣式
  const extra = {};
  function register(key, label, words, draw, opts = {}) {
    extra[key] = Object.assign({ vb: '0 0 400 240', cls: '' }, opts, { draw });
    if (!opts.hidden) THEMES.unshift([key, label, words]);
  }

  function render(theme, cls = '') {
    const id = 'i' + (++n);
    const x = extra[theme];
    if (x) return `<svg class="ill ${x.cls} ${cls}" viewBox="${x.vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${x.draw(id)}</svg>`;
    const fn = scenes[theme] || scenes.generic;
    return `<svg class="ill ${cls}" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${fn(id)}</svg>`;
  }

  window.Illust = { render, detect, register, THEMES };
})();
