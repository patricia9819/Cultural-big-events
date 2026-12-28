// 分鏡表。每一幕各自一個檔案；時間都是整支影片的秒數（寫了 late 的那一幕，自己的時鐘比全片晚那麼多秒）
import { open } from './shots/open.js';
import { fount } from './shots/fount.js';
import { grow } from './shots/grow.js';
import { bloom } from './shots/bloom.js';
import { magic } from './shots/magic.js';
import { breed } from './shots/breed.js';
import { night } from './shots/night.js';

export const SHOTS = { open, fount, grow, bloom, magic, breed, night };
export const LENGTH = 29.9; // 整支影片幾秒
