// 介面共用的小零件：元素、按鈕、圖片路徑
import { ICON, CORNER } from './icons.js';

export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
export const corners = ['a', 'b', 'c', 'd'].map((k) => `<i class="corner ${k}">${CORNER}</i>`).join('');
export const tip = `<i class="corner a">${CORNER}</i>`;
export const X = `<button class="x" data-a="close" aria-label="關閉">${ICON.close}</button>`;
// 圖片：f 花朵、s 五個階段、d 造景、c 澆水壺、g 客人
export const pic = (id) => `img/f/${id}.webp`, strip = (id) => `img/s/${id}.webp`, dpic = (id) => `img/d/${id}.webp`, cpic = (id) => `img/c/${id}.webp`, gpic = (id) => `img/g/${id}.webp`;
export const img = (src, alt = '') => `<img src="${src}" alt="${alt}" loading="lazy" draggable="false">`;
export const btn = (a, icon, text, cls = '', extra = '') => `<button class="btn ${cls}" data-a="${a}" ${extra}>${icon ? ICON[icon] : ''}<span>${text}</span></button>`;
