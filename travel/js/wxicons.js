// 天氣圖示：線條風格。雲用文字顏色（深色模式自動變淺），太陽橘、雨藍、雪淺藍
(function () {
  const SUN = '#F2A33A', RAIN = '#2F7FD1', ICE = '#6BB8DC';
  let n = 0;
  const CLOUD = 'M17 40H47A9 9 0 0 0 48.6 22.1A13.5 13.5 0 0 0 23.2 19.4A10.3 10.3 0 0 0 17 40Z';
  const cloud = (t = '') => `<path d="${CLOUD}" fill="none" stroke="currentColor" ${t ? `transform="${t}"` : ''}/>`;
  const rays = (cx, cy, r0, r1, k = 8) => Array.from({ length: k }, (_, i) => {
    const a = (i * 2 * Math.PI) / k, c = Math.cos(a), s = Math.sin(a);
    return `M${(cx + c * r0).toFixed(1)} ${(cy + s * r0).toFixed(1)}L${(cx + c * r1).toFixed(1)} ${(cy + s * r1).toFixed(1)}`;
  }).join('');
  const sun = (cx, cy, r) => `<g stroke="${SUN}" fill="none"><circle cx="${cx}" cy="${cy}" r="${r}"/><path d="${rays(cx, cy, r + 4.5, r + 9)}"/></g>`;
  // 太陽躲在雲後面：用遮罩把雲的範圍（加一點邊）挖掉
  const behind = (sunSvg, t) => { const id = 'wxm' + (++n); return `<mask id="${id}"><rect x="-10" y="-10" width="84" height="84" fill="#fff"/><path d="${CLOUD}" fill="#000" stroke="#000" stroke-width="8" transform="${t}"/></mask><g mask="url(#${id})">${sunSvg}</g>${cloud(t)}`; };
  const dashes = (pts, col, len = 5) => `<path d="${pts.map(([x, y]) => `M${x} ${y}l-${(len * 0.45).toFixed(1)} ${len}`).join('')}" stroke="${col}"/>`;
  const dots = (pts, col) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="${col}" stroke="none"/>`).join('');
  const flake = (cx, cy, r, col) => {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), x = cx + c * r, y = cy + s * r;
      d += `M${cx} ${cy}L${x.toFixed(1)} ${y.toFixed(1)}`;
      const bx = cx + c * r * 0.6, by = cy + s * r * 0.6, b = r * 0.28;
      [a + 2.4, a - 2.4].forEach((t) => (d += `M${bx.toFixed(1)} ${by.toFixed(1)}l${(Math.cos(t) * b).toFixed(1)} ${(Math.sin(t) * b).toFixed(1)}`));
    }
    return `<path d="${d}" stroke="${col}"/>`;
  };
  const bolt = (x, y, s = 1) => `<path d="M${x} ${y}l${-5 * s} ${9 * s}h${6 * s}l${-5 * s} ${10 * s}" stroke="${SUN}" fill="none"/>`;
  const UP = 'translate(0,-3)';

  const ICONS = {
    sunny: () => sun(32, 32, 9),
    mostlysunny: () => behind(sun(38, 25, 9), 'translate(3,28) scale(.62)'),
    partlycloudy: () => behind(sun(44, 19, 6.5), 'translate(-8,11)'),
    cloudy: () => cloud('translate(0,3)'),
    fog: () => `<path d="${[23, 32, 41].map((y) => `M12 ${y}c5.5-4.5 11-4.5 13.3 0s7.8 4.5 13.3 0 7.8-4.5 13.4 0`).join('')}" fill="none" stroke="currentColor"/>`,
    chancerain: () => cloud(UP) + dashes([[30, 45], [36, 45], [42, 45], [28, 53], [34, 53], [40, 53]], RAIN, 4),
    rain: () => cloud(UP) + dashes([[31, 44], [38, 44], [45, 44]], RAIN, 15),
    chancesleet: () => cloud(UP) + dashes([[37, 44], [43, 44]], ICE, 9) + dots([[30, 50], [33, 56]], ICE),
    sleet: () => cloud(UP) + dashes([[31, 44], [37, 44], [43, 44]], ICE, 10) + dots([[24, 59], [29.5, 59], [35, 59]], ICE),
    chanceflurries: () => cloud(UP) + dots([[33, 45], [29, 52], [37, 52], [33, 59]], ICE),
    flurries: () => cloud(UP) + dots([[26, 45], [32, 45], [38, 45], [29, 52], [35, 52], [41, 52], [32, 59], [38, 59]], ICE),
    chancesnow: () => cloud(UP) + flake(33, 50, 9, ICE),
    snow: () => flake(32, 32, 19, ICE),
    chancetstorms: () => cloud(UP) + bolt(36, 41),
    tstorms: () => cloud(UP) + bolt(36, 41) + dashes([[25, 46], [30, 46], [44, 46], [49, 46]], RAIN, 5),
    unknown: () => cloud('translate(0,3)') + `<path d="M28.5 26.5a3.6 3.6 0 1 1 5.4 3.1c-1.4.8-1.9 1.6-1.9 3.2" fill="none" stroke="currentColor"/><circle cx="32" cy="37.6" r="1.7" fill="currentColor" stroke="none"/>`,
  };
  const svg = (k) => `<svg class="wxi" viewBox="0 0 64 64" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(ICONS[k] || ICONS.unknown)()}</svg>`;

  // Open-Meteo 的 WMO 天氣代碼 → [圖示, 說明]
  function code(c) {
    const m = {
      0: ['sunny', '晴朗'], 1: ['mostlysunny', '大致晴朗'], 2: ['partlycloudy', '晴時多雲'], 3: ['cloudy', '陰天'],
      45: ['fog', '有霧'], 48: ['fog', '霧凇'],
      51: ['chancerain', '毛毛雨'], 53: ['chancerain', '毛毛雨'], 55: ['rain', '較大毛毛雨'], 56: ['chancesleet', '凍毛毛雨'], 57: ['sleet', '凍毛毛雨'],
      61: ['chancerain', '小雨'], 63: ['rain', '下雨'], 65: ['rain', '大雨'], 66: ['chancesleet', '凍雨'], 67: ['sleet', '強凍雨'],
      71: ['chanceflurries', '小雪'], 73: ['flurries', '下雪'], 75: ['snow', '大雪'], 77: ['chanceflurries', '霰'],
      80: ['chancerain', '陣雨'], 81: ['rain', '陣雨'], 82: ['rain', '強陣雨'], 85: ['chancesnow', '陣雪'], 86: ['snow', '強陣雪'],
      95: ['tstorms', '雷雨'], 96: ['tstorms', '雷雨夾冰雹'], 99: ['tstorms', '強雷雨夾冰雹'],
    }[c];
    return m ? [svg(m[0]), m[1]] : [svg('unknown'), '—'];
  }
  window.WxIcon = { code, svg, KEYS: Object.keys(ICONS) };
})();
