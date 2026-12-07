// 天氣圖示：白色細線條。太陽、閃電淡黃，雨滴、雪淡藍
(function () {
  const W = '#FFFFFF', SUN = '#FCE395', ICE = '#C2E5F4';
  let n = 0;
  const CLOUD = 'M15 43H49.5A8.5 8.5 0 0 0 50.6 26.1A13.5 13.5 0 0 0 24.8 22.6A10.3 10.3 0 0 0 15 43Z';
  const cloud = (t = '') => `<path d="${CLOUD}" stroke="${W}" ${t ? `transform="${t}"` : ''}/>`;
  const rays = (cx, cy, r0, r1, k = 8, from = 0, to = 360) => Array.from({ length: k }, (_, i) => {
    const deg = (i * 360) / k; if (deg < from || deg > to) return '';
    const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
    return `M${(cx + c * r0).toFixed(1)} ${(cy + s * r0).toFixed(1)}L${(cx + c * r1).toFixed(1)} ${(cy + s * r1).toFixed(1)}`;
  }).join('');
  const sun = (cx, cy, r, k = 8) => `<g stroke="${SUN}"><circle cx="${cx}" cy="${cy}" r="${r}"/><path d="${rays(cx, cy, r + 4.5, r + 10, k)}"/></g>`;
  // 太陽躲在雲後面：用遮罩把雲（加一點邊）的範圍挖掉
  const behind = (back, t) => {
    const id = 'wxm' + (++n);
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="84" height="84"><rect x="-10" y="-10" width="84" height="84" fill="#fff"/><path d="${CLOUD}" fill="#000" stroke="#000" stroke-width="7" transform="${t}"/></mask><g mask="url(#${id})">${back}</g>${cloud(t)}`;
  };
  const drop = (x, y, s = 1) => `<path d="M${x} ${y - 3.6 * s}c${2.3 * s} ${3.1 * s} ${2.9 * s} ${4.4 * s} ${2.9 * s} ${5.6 * s}a${2.9 * s} ${2.9 * s} 0 0 1-${5.8 * s} 0c0-${1.2 * s} ${0.6 * s}-${2.5 * s} ${2.9 * s}-${5.6 * s}Z" fill="${ICE}" stroke="none"/>`;
  const star = (cx, cy, r) => `<path d="${[0, 60, 120].map((d) => { const a = (d * Math.PI) / 180, c = Math.cos(a) * r, s = Math.sin(a) * r; return `M${(cx - c).toFixed(1)} ${(cy - s).toFixed(1)}L${(cx + c).toFixed(1)} ${(cy + s).toFixed(1)}`; }).join('')}" stroke="${ICE}" stroke-width="2.2"/>`;
  const flake = (cx, cy, r) => {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
      d += `M${cx} ${cy}L${(cx + c * r).toFixed(1)} ${(cy + s * r).toFixed(1)}`;
      [0.42, 0.7].forEach((f) => {
        const bx = cx + c * r * f, by = cy + s * r * f, b = r * (f < .5 ? 0.3 : 0.24);
        [a + 0.75, a - 0.75].forEach((t) => (d += `M${bx.toFixed(1)} ${by.toFixed(1)}l${(Math.cos(t) * b).toFixed(1)} ${(Math.sin(t) * b).toFixed(1)}`));
      });
    }
    return `<path d="${d}" stroke="${ICE}"/>`;
  };
  const bolt = (x, y, s = 1) => `<path d="M${x} ${y}l${-4.5 * s} ${9 * s}h${4 * s}l${-3.5 * s} ${10 * s}l${8 * s} ${-12 * s}h${-4.2 * s}l${3.2 * s} ${-7 * s}Z" stroke="${SUN}" stroke-width="2"/>`;
  const UP = 'translate(0,-6)';

  const ICONS = {
    sunny: () => sun(32, 32, 10, 12),
    moon: () => `<path d="M40 14.5A17 17 0 1 0 49.5 42 13.5 13.5 0 0 1 40 14.5Z" stroke="${SUN}"/>`,
    mooncloud: () => behind(`<path d="M43 9.5A11 11 0 1 0 54 26.5 8.5 8.5 0 0 1 43 9.5Z" stroke="${SUN}"/>`, 'translate(0,15) scale(.8)'),
    partlycloudy: () => behind(sun(43, 23, 7.5, 12), 'translate(0,15) scale(.8)'),
    cloudy: () => cloud('translate(0,1)'),
    showers: () => behind(sun(45, 18, 6.5, 12), 'translate(-1,3) scale(.8)') + drop(20, 49, 1.25) + drop(29, 55, 1.25) + drop(38, 49, 1.25),
    rain: () => cloud(UP) + drop(23, 48, 1.3) + drop(32, 54, 1.3) + drop(41, 48, 1.3),
    snow: () => cloud(UP) + star(21, 51, 5) + star(32, 46, 4.4) + star(40, 55, 5.4),
    tstorms: () => cloud(UP) + bolt(34, 40) + bolt(43, 45, 0.6),
    blizzard: () => flake(32, 32, 21),
    fog: () => `<path d="${[22, 31, 40].map((y) => `M12 ${y}c5.5-4.5 11-4.5 13.3 0s7.8 4.5 13.3 0 7.8-4.5 13.4 0`).join('')}" stroke="${W}"/>`,
    thermo: () => `<path d="M28.5 37V13.5a3.5 3.5 0 0 1 7 0V37a8 8 0 1 1-7 0Z" stroke="${W}"/><circle cx="32" cy="43.5" r="3.6" fill="${W}" stroke="none"/><path d="M32 40V26" stroke="${W}"/>`,
  };
  const svg = (k) => `<svg class="wxi" viewBox="0 0 64 64" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(ICONS[k] || ICONS.thermo)()}</svg>`;

  // Open-Meteo 的 WMO 天氣代碼 → [圖示, 說明]
  function code(c, night) {
    const m = {
      0: ['sunny', '晴朗'], 1: ['partlycloudy', '大致晴朗'], 2: ['partlycloudy', '晴時多雲'], 3: ['cloudy', '陰天'],
      45: ['fog', '有霧'], 48: ['fog', '霧凇'],
      51: ['rain', '毛毛雨'], 53: ['rain', '毛毛雨'], 55: ['rain', '較大毛毛雨'], 56: ['rain', '凍毛毛雨'], 57: ['rain', '凍毛毛雨'],
      61: ['rain', '小雨'], 63: ['rain', '下雨'], 65: ['rain', '大雨'], 66: ['rain', '凍雨'], 67: ['rain', '強凍雨'],
      71: ['snow', '小雪'], 73: ['snow', '下雪'], 75: ['blizzard', '大雪'], 77: ['snow', '霰'],
      80: ['showers', '陣雨'], 81: ['showers', '陣雨'], 82: ['showers', '強陣雨'], 85: ['snow', '陣雪'], 86: ['blizzard', '強陣雪'],
      95: ['tstorms', '雷雨'], 96: ['tstorms', '雷雨夾冰雹'], 99: ['tstorms', '強雷雨夾冰雹'],
    }[c];
    if (m && night && m[0] === 'sunny') return [svg('moon'), '晴朗'];
    if (m && night && m[0] === 'partlycloudy') return [svg('mooncloud'), m[1]];
    return m ? [svg(m[0]), m[1]] : [svg('thermo'), '—'];
  }
  window.WxIcon = { code, svg, KEYS: Object.keys(ICONS) };
})();
