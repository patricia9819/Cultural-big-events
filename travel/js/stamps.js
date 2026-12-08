// 旅行印章與機場標誌小圖（全部用 currentColor，跟著所在卡片的顏色）
(function () {
  let uid = 0;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // 印泥斑駁感：用雜訊把一些筆畫吃掉
  const worn = (id, seed) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="${seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4 0 0 0 2.75" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>`;
  const PLANE = 'M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z';
  const mini = (x, y, r, s = 0.42) => `<path d="${PLANE}" transform="translate(${x} ${y}) rotate(${r}) scale(${s}) translate(-12 -12)" fill="currentColor" stroke="none"/>`;

  // 圓形入境章
  function circle({ top = 'ARRIVAL', bottom = 'FLIGHT PASSPORT', code = '', date = '' } = {}) {
    const id = 'st' + (++uid);
    return `<svg class="stamp" viewBox="0 0 120 120" aria-hidden="true"><defs>${worn(id + 'w', uid * 7)}<path id="${id}t" d="M22 60a38 38 0 0 1 76 0"/><path id="${id}b" d="M17 60a43 43 0 0 0 86 0"/></defs>
      <g filter="url(#${id}w)" fill="none" stroke="currentColor">
        <circle cx="60" cy="60" r="56" stroke-width="3.2"/><circle cx="60" cy="60" r="35" stroke-width="1.4"/>
        <g fill="currentColor" stroke="none" font-family="Georgia, 'Times New Roman', serif" font-weight="700" letter-spacing="2.5">
          <text font-size="11"><textPath href="#${id}t" startOffset="50%" text-anchor="middle">${esc(top)}</textPath></text>
          <text font-size="10"><textPath href="#${id}b" startOffset="50%" text-anchor="middle" dominant-baseline="hanging">${esc(bottom)}</textPath></text>
          <text x="60" y="66" font-size="22" text-anchor="middle" letter-spacing="1">${esc(code)}</text>
          <text x="60" y="80" font-size="7.5" text-anchor="middle" letter-spacing="1">${esc(date)}</text>
        </g>
        ${mini(60, 41, 90)}${mini(14, 60, 0, 0.36)}${mini(106, 60, 0, 0.36)}
      </g></svg>`;
  }
  // 橢圓章
  function oval({ top = 'TABI NOTE', mid = '', bottom = 'PASSPORT' } = {}) {
    const id = 'st' + (++uid);
    return `<svg class="stamp" viewBox="0 0 150 92" aria-hidden="true"><defs>${worn(id + 'w', uid * 7)}</defs>
      <g filter="url(#${id}w)" fill="none" stroke="currentColor">
        <ellipse cx="75" cy="46" rx="71" ry="42" stroke-width="3"/><ellipse cx="75" cy="46" rx="64" ry="35" stroke-width="1.2"/>
        <path d="M22 34h106M22 58h106" stroke-width="1.2"/>
        <g fill="currentColor" stroke="none" font-family="Georgia, 'Times New Roman', serif" font-weight="700" text-anchor="middle">
          <text x="75" y="28" font-size="10" letter-spacing="3">${esc(top)}</text>
          <text x="75" y="53" font-size="17" letter-spacing="2">${esc(mid)}</text>
          <text x="75" y="72" font-size="9" letter-spacing="3">${esc(bottom)}</text>
        </g>${mini(30, 46, 90, 0.4)}${mini(120, 46, 90, 0.4)}
      </g></svg>`;
  }
  // 郵戳波浪線
  function waves(n = 4) {
    const id = 'st' + (++uid);
    const d = Array.from({ length: n }, (_, i) => { const y = 8 + i * 9; let p = `M2 ${y}`; for (let x = 2; x < 96; x += 12) p += `q3 -5 6 0t6 0`; return p; }).join('');
    return `<svg class="stamp waves" viewBox="0 0 100 ${n * 9 + 8}" aria-hidden="true"><defs>${worn(id + 'w', uid * 7)}</defs><path filter="url(#${id}w)" d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  }

  // 機場標誌（實心）
  const P = {
    dep: `<g transform="translate(12 10.5) rotate(62) scale(.86) translate(-12 -12)"><path d="${PLANE}"/></g><rect x="2" y="20.2" width="13" height="1.9" rx=".9"/>`,
    arr: `<g transform="translate(12 10.5) rotate(118) scale(.86) translate(-12 -12)"><path d="${PLANE}"/></g><rect x="9" y="20.2" width="13" height="1.9" rx=".9"/>`,
    plane: `<path d="${PLANE}"/>`,
    clock: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 110 19 9.5 9.5 0 010-19zM11 6.5v6.6h1.9V6.5zM12.9 11.2v1.9h4.1v-1.9z"/>',
    globe: '<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 110 19 9.5 9.5 0 010-19zM12 4.4c-1.4 1.6-2.3 4.4-2.3 7.6s.9 6 2.3 7.6c1.4-1.6 2.3-4.4 2.3-7.6s-.9-6-2.3-7.6zM4.6 11.1h14.8v1.8H4.6z"/>',
    tower: '<path d="M6.5 4h11l-2 5.5h-7zM10.3 10.5h3.4V20h-3.4zM6.5 20h11v2h-11zM11 1.5h2V4h-2z"/>',
    tail: '<path d="M3 19.5h18v2.2H3zM5 18.5l2.4-15h3.3l5.4 10.2H21v4.8z"/>',
    bag: '<path fill-rule="evenodd" d="M9 3.5h6v3h3.5a1.5 1.5 0 011.5 1.5v11a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 19V8a1.5 1.5 0 011.5-1.5H9zM10.8 5.3v1.2h2.4V5.3z"/>',
  };
  const pict = (k, cls = '') => `<svg class="pict ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${P[k] || ''}</svg>`;

  window.Stamps = { circle, oval, waves, pict };
})();
