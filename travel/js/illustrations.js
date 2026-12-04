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
    kyoto(id) {
      let pagoda = ''; const cx = 120;
      for (let i = 0; i < 5; i++) {
        const y = 196 - i * 28, w = 44 - i * 6;
        pagoda += `<rect x="${cx - w * 0.55}" y="${y - 18}" width="${w * 1.1}" height="18" fill="${C.vermilion}"/>`;
        pagoda += `<path d="M${cx - w - 6} ${y - 16} Q${cx} ${y - 30} ${cx + w + 6} ${y - 16} L${cx + w * 0.6} ${y - 28} L${cx - w * 0.6} ${y - 28} Z" fill="${C.slate}"/>`;
      }
      return sky(id, '#F4E3D3', '#FBF5EE') + sun(320, 60, 26, C.peach) + cloud(180, 52, 0.8, -3) +
        `<path d="M0 170 Q80 120 170 160 T400 140 V240 H0 Z" fill="${C.lav}"/>` +
        `<path d="M0 205 Q120 190 220 200 T400 198 V240 H0 Z" fill="${C.oat}"/>` +
        `<line x1="${cx}" y1="56" x2="${cx}" y2="30"/>` + pagoda +
        `<g><rect x="248" y="96" width="12" height="110" fill="${C.vermilion}"/><rect x="316" y="96" width="12" height="110" fill="${C.vermilion}"/>` +
        `<rect x="236" y="116" width="104" height="9" fill="${C.vermilion}"/>` +
        `<path d="M222 88 Q288 78 354 88 L350 100 Q288 92 226 100 Z" fill="#5A4A48"/></g>` +
        tree(380, 210, 1, C.coral) + tree(200, 212, 0.8, C.coral) + birds(180, 80) + falling(8, 7, leaf);
    },
    osaka(id) {
      return sky(id, '#D9E6DF', '#F8F3EA') + sun(70, 58, 22, C.sun) + cloud(250, 60, 0.9, -2) + cloud(40, 110, 0.6, -8) +
        `<path d="M0 206 Q100 194 200 204 T400 200 V240 H0 Z" fill="${C.grass}"/>` +
        `<path d="M140 210 L156 168 L244 168 L260 210 Z" fill="${C.stone}"/>` +
        `<rect x="162" y="132" width="76" height="36" fill="${C.white}"/><path d="M146 136 Q200 120 254 136 L238 122 L162 122 Z" fill="${C.jade}"/>` +
        `<rect x="172" y="102" width="56" height="22" fill="${C.white}"/><path d="M158 106 Q200 94 242 106 L228 92 L172 92 Z" fill="${C.jade}"/>` +
        `<rect x="182" y="74" width="36" height="20" fill="${C.white}"/><path d="M170 78 Q200 66 230 78 L218 62 L182 62 Z" fill="${C.jade}"/>` +
        `<circle cx="186" cy="58" r="3" fill="${C.gold}"/><circle cx="214" cy="58" r="3" fill="${C.gold}"/>` +
        `<rect x="192" y="144" width="16" height="24" rx="8" fill="${C.slate}"/>` +
        `<g transform="translate(330 150)"><g class="a-spin"><circle r="40" fill="none"/>${[0, 45, 90, 135].map((a) => `<line x1="${Math.cos(a * Math.PI / 180) * -40}" y1="${Math.sin(a * Math.PI / 180) * -40}" x2="${Math.cos(a * Math.PI / 180) * 40}" y2="${Math.sin(a * Math.PI / 180) * 40}" class="thin"/>`).join('')}</g><circle r="6" fill="${C.peach}"/><path d="M-6 6 L-16 58 M6 6 L16 58"/></g>` +
        tree(90, 212, 1.1, C.sakura) + tree(122, 214, 0.8, C.moss) + falling(6, 11, petal);
    },
    hokkaido(id) {
      return sky(id, '#D7E3EE', '#F3F6F9') + cloud(260, 46, 0.8, -4) + cloud(60, 60, 0.7, 0) +
        `<path d="M-10 190 L90 80 L170 160 L250 70 L410 190 Z" fill="${C.blue}"/>` +
        `<path d="M66 106 L90 80 L112 102 L100 98 L90 108 L80 98 Z M226 96 L250 70 L276 94 L262 90 L250 100 L240 90 Z" fill="${C.white}"/>` +
        `<path d="M0 196 Q120 182 220 194 T400 188 V240 H0 Z" fill="${C.white}"/>` +
        pineTree(40, 196, 1, true) + pineTree(74, 200, 0.8, true) + pineTree(352, 194, 1.1, true) +
        `<line x1="0" y1="222" x2="400" y2="222"/>` +
        `<g transform="translate(0 0)"><g class="a-train"><rect x="140" y="190" width="70" height="28" rx="8" fill="${C.vermilion}"/><rect x="152" y="196" width="14" height="10" rx="2" fill="${C.white}"/><rect x="172" y="196" width="14" height="10" rx="2" fill="${C.white}"/><rect x="192" y="196" width="12" height="10" rx="2" fill="${C.white}"/><rect x="214" y="194" width="56" height="24" rx="6" fill="${C.lemon}"/></g></g>` +
        falling(16, 5, snow);
    },
    seoul(id) {
      return sky(id, '#DCE6F1', '#FBF3EC') + sun(80, 60, 20, C.peach) + cloud(170, 56, 0.8, -5) +
        `<path d="M200 200 Q290 100 400 170 V240 H200 Z" fill="${C.sage}"/>` +
        `<g><line x1="300" y1="126" x2="300" y2="70"/><ellipse cx="300" cy="74" rx="14" ry="8" fill="${C.white}"/><line x1="300" y1="66" x2="300" y2="40"/><path d="M290 126 L310 126 L304 96 L296 96 Z" fill="${C.oat}"/></g>` +
        `<path d="M0 210 Q100 200 200 208 T400 206 V240 H0 Z" fill="${C.oat}"/>` +
        `<rect x="40" y="190" width="200" height="18" fill="${C.stone}"/>` +
        `<rect x="66" y="134" width="12" height="56" fill="${C.brick}"/><rect x="134" y="134" width="12" height="56" fill="${C.brick}"/><rect x="202" y="134" width="12" height="56" fill="${C.brick}"/>` +
        `<rect x="60" y="124" width="160" height="12" fill="${C.jade}"/>` +
        `<path d="M24 120 Q60 126 140 112 Q220 126 256 120 L232 98 Q140 86 48 98 Z" fill="${C.slate}"/>` +
        `<path d="M80 98 Q140 74 200 98" fill="none" class="thin"/>` +
        tree(270, 212, 0.9, C.coral) + tree(370, 214, 1, C.moss) + birds(160, 40) + falling(6, 13, leaf);
    },
    paris(id) {
      return sky(id, '#E6DFF0', '#FAF4EE') + cloud(40, 60, 0.9, -3) + cloud(170, 40, 0.6, -9) +
        `<path d="M0 206 Q100 196 200 204 T400 200 V240 H0 Z" fill="${C.grass}"/>` +
        `<g><line x1="276" y1="34" x2="276" y2="16"/><path d="M226 210 L258 124 L268 64 L276 34 L284 64 L294 124 L326 210 L306 210 Q276 160 246 210 Z" fill="${C.bronze}"/>` +
        `<rect x="250" y="118" width="52" height="10" rx="2" fill="${C.oat}"/><rect x="262" y="66" width="28" height="8" rx="2" fill="${C.oat}"/>` +
        `<line x1="262" y1="96" x2="290" y2="96" class="thin"/><line x1="254" y1="150" x2="298" y2="150" class="thin"/></g>` +
        `<g transform="translate(110 100)"><g class="a-float"><path d="M-30 0 A30 32 0 1 1 30 0 Q20 22 8 34 L-8 34 Q-20 22 -30 0 Z" fill="${C.lilac}"/><path class="thin" d="M-10 -31 Q-14 0 -6 34 M10 -31 Q14 0 6 34" fill="none"/><path d="M-30 0 Q0 8 30 0" fill="none" class="thin"/><rect x="-8" y="42" width="16" height="12" rx="2" fill="${C.bronze}"/><line x1="-7" y1="34" x2="-6" y2="42" class="thin"/><line x1="7" y1="34" x2="6" y2="42" class="thin"/></g></g>` +
        tree(186, 210, 1, C.moss) + tree(360, 210, 1.1, C.moss) + tree(40, 214, 0.9, C.sage) + birds(320, 70);
    },
    london(id) {
      return sky(id, '#D8DEE6', '#F5F1EC') + cloud(200, 50, 1, -2) + cloud(320, 80, 0.7, -7) + cloud(20, 46, 0.6, -11) +
        `<path d="M0 208 H400 V240 H0 Z" fill="${C.stone}"/>` +
        `<g><path d="M100 34 L118 70 L82 70 Z" fill="${C.slate}"/><rect x="80" y="70" width="40" height="140" fill="${C.sand}"/>` +
        `<circle cx="100" cy="96" r="13" fill="${C.white}"/><line x1="100" y1="96" x2="100" y2="88" class="thin"/><line x1="100" y1="96" x2="106" y2="98" class="thin"/>` +
        `<line x1="88" y1="130" x2="88" y2="200" class="thin"/><line x1="100" y1="130" x2="100" y2="200" class="thin"/><line x1="112" y1="130" x2="112" y2="200" class="thin"/></g>` +
        `<g transform="translate(0 0)"><g class="a-bob"><rect x="200" y="140" width="140" height="66" rx="10" fill="${C.vermilion}"/>` +
        [214, 246, 278, 310].map((x) => `<rect x="${x}" y="150" width="22" height="16" rx="3" fill="${C.white}"/><rect x="${x}" y="176" width="22" height="14" rx="3" fill="${C.white}"/>`).join('') +
        `<line x1="200" y1="170" x2="340" y2="170" class="thin"/></g><circle cx="228" cy="208" r="10" fill="${C.ink}"/><circle cx="312" cy="208" r="10" fill="${C.ink}"/></g>` +
        tree(160, 210, 0.9, C.sage) + tree(380, 210, 1, C.moss);
    },
    newyork(id) {
      const r = rng(4); let city = '';
      const xs = [20, 62, 96, 150, 196, 236, 290, 330, 360];
      xs.forEach((x, i) => {
        const h = 60 + Math.round(r() * 80) + (i === 4 ? 50 : 0), w = 34 + Math.round(r() * 10);
        const fill = [C.blue, C.lav, C.oat, C.sage, C.jade][i % 5];
        city += `<rect x="${x}" y="${208 - h}" width="${w}" height="${h}" fill="${fill}"/>`;
        for (let y = 208 - h + 12; y < 196; y += 18) city += `<rect class="n a-twinkle" style="animation-delay:${(-r() * 4).toFixed(1)}s" x="${x + 8}" y="${y}" width="6" height="7" fill="${C.white}"/><rect class="n" x="${x + 20}" y="${y}" width="6" height="7" fill="${C.white}"/>`;
        if (i === 4) city += `<path d="M${x + 8} ${208 - h} L${x + w / 2} ${208 - h - 28} L${x + w - 8} ${208 - h} Z" fill="${fill}"/><line x1="${x + w / 2}" y1="${208 - h - 28}" x2="${x + w / 2}" y2="${208 - h - 46}"/>`;
      });
      return sky(id, '#F3DCD2', '#FBF3E8') + sun(310, 54, 22, C.sun) + cloud(60, 46, 0.7, -5) + city +
        `<path d="M0 208 H400 V240 H0 Z" fill="${C.stone}"/>` +
        `<g><g class="a-drive"><path d="M40 222 L52 206 L98 206 L112 222 Z" fill="${C.lemon}"/><rect x="30" y="220" width="90" height="16" rx="6" fill="${C.lemon}"/><circle cx="52" cy="236" r="7" fill="${C.ink}"/><circle cx="98" cy="236" r="7" fill="${C.ink}"/></g></g>`;
    },
    bangkok(id) {
      return sky(id, '#F6E3C8', '#FCF6EC') + sun(80, 54, 24, C.peach) + cloud(230, 46, 0.8, -4) +
        `<g><line x1="200" y1="40" x2="200" y2="20"/><path d="M200 40 Q190 80 176 96 Q160 120 168 140 L232 140 Q240 120 224 96 Q210 80 200 40 Z" fill="${C.gold}"/>` +
        `<rect x="160" y="140" width="80" height="16" fill="${C.oat}"/><rect x="150" y="156" width="100" height="18" fill="${C.gold}"/><line x1="180" y1="108" x2="220" y2="108" class="thin"/><line x1="172" y1="124" x2="228" y2="124" class="thin"/></g>` +
        `<g><path d="M262 170 L292 120 L322 170 Z" fill="${C.brick}"/><path d="M274 150 L292 104 L310 150 Z" fill="${C.jade}"/><rect x="270" y="170" width="44" height="12" fill="${C.oat}"/></g>` +
        `<path d="M0 182 H400 V240 H0 Z" fill="${C.sea}"/>` +
        `<g><g class="a-wave"><path class="thin" d="M-20 200 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none"/></g></g>` +
        `<g transform="translate(90 206)"><g class="a-bob"><path d="M-50 0 Q0 18 56 -6 L50 6 Q0 24 -46 8 Z" fill="${C.brick}"/><rect x="-20" y="-16" width="40" height="14" rx="3" fill="${C.lemon}"/></g></g>` +
        tree(360, 182, 1, C.moss) + birds(300, 70);
    },
    singapore(id) {
      return sky(id, '#D6E8E2', '#F7F4EA') + sun(70, 50, 20, C.sun) + cloud(200, 44, 0.7, -6) +
        `<path d="M140 76 L150 180 L174 180 L168 76 Z M190 76 L196 180 L220 180 L216 76 Z M240 76 L242 180 L266 180 L266 76 Z" fill="${C.blue}"/>` +
        `<path d="M126 70 Q200 62 284 70 Q290 76 280 80 L130 80 Q120 76 126 70 Z" fill="${C.oat}"/>` +
        `<path d="M0 180 H400 V240 H0 Z" fill="${C.sea}"/>` +
        `<g><g class="a-wave"><path class="thin" d="M-20 206 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none"/></g></g>` +
        [[320, 180, 1], [360, 180, 0.8], [40, 180, 0.9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="a-sway"><path d="M-4 0 L-2 -70 L2 -70 L4 0 Z" fill="${C.pine}"/><path d="M-26 -70 Q0 -96 26 -70 Q0 -78 -26 -70 Z" fill="${C.moss}"/></g></g>`).join('') +
        `<g transform="translate(110 176)"><g class="a-float"><path d="M-14 -10 Q0 -40 14 -10 Q20 8 0 8 Q-20 8 -14 -10 Z" fill="${C.white}"/><circle cx="-2" cy="-20" r="2" fill="${C.ink}" class="n"/></g></g>`;
    },
    taipei(id) {
      let tower = ''; const cx = 230;
      tower += `<rect x="${cx - 18}" y="176" width="36" height="34" fill="${C.jade}"/>`;
      for (let i = 0; i < 7; i++) {
        const y = 176 - i * 18;
        tower += `<path d="M${cx - 14} ${y} L${cx - 20} ${y - 18} L${cx + 20} ${y - 18} L${cx + 14} ${y} Z" fill="${C.jade}"/>`;
      }
      tower += `<rect x="${cx - 10}" y="40" width="20" height="14" fill="${C.jade}"/><line x1="${cx}" y1="40" x2="${cx}" y2="14"/>`;
      return sky(id, '#D3E4EA', '#FAF2E8') + sun(330, 56, 22, C.peach) + cloud(60, 60, 0.8, -3) +
        `<path d="M0 170 Q80 110 170 160 Q260 100 400 160 V240 H0 Z" fill="${C.sage}"/>` + tower +
        `<path d="M0 208 Q120 198 220 206 T400 204 V240 H0 Z" fill="${C.grass}"/>` +
        `<g transform="translate(110 110)"><g class="a-float"><path d="M-14 -20 L14 -20 L18 16 L-18 16 Z" fill="${C.lemon}"/><path d="M-6 16 Q0 26 6 16" fill="${C.peach}"/><path class="thin n" d="M-6 -6 h12" /></g></g>` +
        `<g transform="translate(70 90)"><g class="a-float" style="animation-delay:-2s"><path d="M-9 -13 L9 -13 L12 10 L-12 10 Z" fill="${C.peach}"/></g></g>` +
        tree(320, 212, 1, C.moss) + tree(360, 214, 0.8, C.sakura) + birds(280, 80);
    },
    beach(id) {
      return sky(id, '#CDE7EA', '#FBF4E6') + sun(310, 70, 30, C.sun) + cloud(60, 50, 0.8, -2) + cloud(200, 34, 0.6, -8) +
        `<path d="M0 150 H400 V240 H0 Z" fill="${C.sea}"/>` +
        `<g><g class="a-wave"><path class="thin" d="M-20 170 q15 -8 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" fill="none"/></g></g>` +
        `<path d="M0 200 Q120 180 260 200 T400 196 V240 H0 Z" fill="${C.sand}"/>` +
        `<g transform="translate(220 150)"><g class="a-bob"><path d="M-30 0 L30 0 L22 12 L-22 12 Z" fill="${C.vermilion}"/><line x1="0" y1="0" x2="0" y2="-46"/><path d="M2 -44 L28 -4 L2 -4 Z" fill="${C.white}"/></g></g>` +
        `<g transform="translate(70 214)"><g class="a-sway"><path d="M-4 0 Q4 -60 22 -110 L28 -108 Q12 -60 6 0 Z" fill="${C.bronze}"/>` +
        `<path d="M24 -110 Q60 -120 76 -96 Q50 -104 24 -110 Z M24 -110 Q0 -136 -24 -120 Q4 -116 24 -110 Z M24 -110 Q40 -140 70 -136 Q44 -126 24 -110 Z M24 -110 Q-6 -104 -14 -80 Q8 -100 24 -110 Z" fill="${C.moss}"/></g></g>` +
        `<path d="M300 220 Q330 190 360 220 Z" fill="${C.peach}"/><line x1="330" y1="205" x2="334" y2="232"/>`;
    },
    mountain(id) {
      return sky(id, '#D9E6E9', '#F6F3EC') + sun(80, 56, 20, C.sun) + cloud(220, 46, 0.8, -5) +
        `<path d="M-10 200 L110 70 L190 150 L280 50 L410 200 Z" fill="${C.blue}"/>` +
        `<path d="M86 96 L110 70 L132 94 L118 90 L110 100 L100 90 Z M256 76 L280 50 L304 74 L290 70 L280 80 L270 70 Z" fill="${C.white}"/>` +
        `<path d="M0 200 Q120 170 230 196 T400 186 V240 H0 Z" fill="${C.sage}"/>` +
        `<line x1="0" y1="60" x2="400" y2="120" class="thin"/>` +
        `<g><g class="a-cable"><line x1="0" y1="0" x2="0" y2="14" class="thin"/><rect x="-14" y="14" width="28" height="22" rx="5" fill="${C.vermilion}"/><rect x="-9" y="19" width="18" height="8" rx="2" fill="${C.white}"/></g></g>` +
        pineTree(60, 210, 1) + pineTree(96, 214, 0.8) + pineTree(340, 208, 1.1) + pineTree(372, 214, 0.8) + birds(170, 90);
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
    ['tokyo', '東京', ['東京', 'tokyo', '橫濱', '横浜', '鎌倉', '關東', '日本']],
    ['kyoto', '京都・奈良', ['京都', 'kyoto', '奈良', '金澤', '金沢', '伊勢', '高山']],
    ['osaka', '大阪・關西', ['大阪', 'osaka', '神戶', '神戸', '名古屋', '姬路', '關西', '九州', '福岡', '廣島']],
    ['hokkaido', '北海道・雪國', ['北海道', '札幌', '函館', '小樽', '旭川', '東北', '青森', '雪', '芬蘭', '冰島', '極光']],
    ['seoul', '首爾・韓國', ['首爾', 'seoul', '韓國', '釜山', '濟州', '大邱']],
    ['paris', '巴黎・歐洲', ['巴黎', 'paris', '法國', '歐洲', '義大利', '羅馬', '西班牙', '維也納', '布拉格']],
    ['london', '倫敦・英國', ['倫敦', 'london', '英國', '愛丁堡', '蘇格蘭']],
    ['newyork', '紐約・城市', ['紐約', 'new york', '美國', '芝加哥', '舊金山', '洛杉磯', '多倫多', '溫哥華', '雪梨']],
    ['bangkok', '曼谷・東南亞', ['曼谷', 'bangkok', '泰國', '清邁', '越南', '河內', '胡志明', '柬埔寨', '吳哥', '緬甸', '寮國']],
    ['singapore', '新加坡・馬來', ['新加坡', 'singapore', '吉隆坡', '馬來西亞', '檳城']],
    ['taipei', '台灣', ['台北', '臺北', '台灣', '臺灣', '台中', '台南', '高雄', '花蓮', '宜蘭', '香港', '澳門', '上海']],
    ['beach', '海島・度假', ['沖繩', '峇里', '關島', '帛琉', '宿霧', '普吉', '長灘', '夏威夷', '馬爾地夫', '石垣', '澎湖', '墾丁', '海', '島']],
    ['mountain', '山岳・自然', ['瑞士', '阿爾卑斯', '立山', '黑部', '合歡山', '阿里山', '尼泊爾', '紐西蘭', '加拿大', '山']],
    ['generic', '出發去旅行', []],
  ];

  function detect(text) {
    const s = String(text || '').toLowerCase();
    for (const [key, , words] of THEMES) if (words.some((w) => s.includes(w.toLowerCase()))) return key;
    return 'generic';
  }

  // 其他檔案加進來的插圖（例如紙雕全景），可以有自己的畫布大小和樣式
  const extra = {};
  function register(key, label, words, draw, opts = {}) {
    extra[key] = Object.assign({ vb: '0 0 400 240', cls: '' }, opts, { draw });
    THEMES.unshift([key, label, words]);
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
