// 介面共用的小零件：元素、按鈕、圖片路徑
import { SEED } from '../game/guests.js';
import { ICON, CORNER } from './icons.js';

const HEART = '<svg viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17C4 12.600 1 9.600 1 5.900A4.700 4.700 0 0 1 10 4a4.700 4.700 0 0 1 9 1.900c0 3.700-3 6.700-9 11.100z"/></svg>';
export const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; };
export const corners = ['a', 'b', 'c', 'd'].map((k) => `<i class="corner ${k}">${CORNER}</i>`).join('');
export const tip = `<i class="corner a">${CORNER}</i>`;
export const X = `<button class="x" data-a="close" aria-label="關閉">${ICON.close}</button>`;
// 圖片：f 花朵、s 五個階段、d 造景、c 澆水壺、g 客人
export const pic = (id) => `img/f/${id}.webp`, strip = (id) => `img/s/${id}.webp`, dpic = (id) => `img/d/${id}.webp`, cpic = (id) => `img/c/${id}.webp`, gpic = (id) => `img/g/${id}.webp`, ppic = (id) => `img/p/${id}.webp`;
export const img = (src, alt = '') => `<img src="${src}" alt="${alt}" loading="lazy" draggable="false">`;
// 這一輪的四顆心：滿了就會帶來一顆種子
export const hearts = (n) => { const k = n && n % SEED === 0 ? SEED : n % SEED; return `<span class="hearts" role="img" aria-label="${k} 顆心">${[...Array(SEED)].map((_, i) => `<i class="${i < k ? 'on' : ''}">${HEART}</i>`).join('')}</span>`; };
export const btn = (a, icon, text, cls = '', extra = '') => `<button class="btn ${cls}" data-a="${a}" ${extra}>${icon ? ICON[icon] : ''}<span>${text}</span></button>`;
