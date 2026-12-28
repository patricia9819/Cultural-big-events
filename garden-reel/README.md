# 紙雕小花園・宣傳短片

《紙雕小花園》（`../garden/`）的直式宣傳短片：1080×1920（9:16）、60 fps、29.9 秒。
畫面全部是遊戲裡的 3D 紙雕花園，換上自己的運鏡重新拍；整支影片只有片尾的標題有字。配樂是為這支短片寫的〈紙花圓舞曲〉，鋼琴和弦樂。

## 分鏡

每個剪接點都落在圓舞曲一小節的第一拍上。

| 秒 | 畫面 | 怎麼接到下一幕 |
|---|---|---|
| 0–4.5 | 清晨，蝴蝶停在芍藥上；飛起來之後，整座花園像立體書一樣一層一層立起來，天亮了 | 拍子上直接切 |
| 4.5–5.7 | 噴泉在高音上噴起來，蝴蝶繞一圈 | 蝴蝶翅膀掃過鏡頭，遮住整個畫面 |
| 5.7–8.3 | 玫瑰澆水壺灑水，一拍一拍冒芽、長葉、結花苞，最後一口氣開滿 | 鏡頭往上抬，切到特寫 |
| 8.3–10.8 | 晨霧玫瑰從花苞開到盛放，蝴蝶停上去 | 拍子上直接切 |
| 10.8–13.4 | 孔雀開屏、蕾絲摺扇、摩天輪、飛馬羽花，一拍打開一朵 | 鏡頭往右甩 |
| 13.4–21.3 | 粉金色虛線、小愛心，配出玻璃罩玫瑰，蝴蝶停在玻璃罩上；鏡頭緩緩升起，一鏡到底滑進玻璃花房，補光燈下打開一朵星河玫瑰 | 溶接 |
| 21.3–29.9 | 小動物客人一起笑；入夜、燈籠一盞盞亮起；星星連成飛馬；五個紙雕字翻出來，蝴蝶停在標題旁 | |

## 重新做一次

需要 Node.js 22 以上、ffmpeg。

```sh
cd garden && npm install          # three.js、esbuild（遊戲本身的工具）
cd ../garden-reel && npm install  # Remotion
npm i --no-save playwright && npx playwright install chromium

node scene/render.cjs --gpu       # 逐格算圖，存到 public/shots/；沒有顯示卡就拿掉 --gpu
npm run dev                       # 打開 Remotion Studio 預覽
npx remotion render GardenReel out/garden-reel.mp4 --crf 16 --x264-preset slow
```

- `public/shots/` 是算出來的圖，不放進 git。算到一半中斷也沒關係，再跑一次會從缺的格子接下去；改了某一幕，加 `--shots 幕名 --force` 只重算那一幕。
- 沒有顯示卡時一支程式只用得到一顆核心，可以同時開好幾個各算不同的幕，例如 `--shots open,fount`、`--shots night --to 25.8`、`--shots night --from 25.8`。
- 想先看小圖：`node scene/render.cjs --size 270 --every 2 --out /tmp/prev`。
- 每一格都只跟時間有關：同一秒永遠畫出同樣的畫面，所以可以分段算、單獨重算。

## 檔案

| 位置 | 內容 |
|---|---|
| `src/` | Remotion 專案：`timing.ts` 時間表與調色、`GardenReel.tsx` 把各幕接起來並放上配樂、`Shot.tsx` 播放一幕 |
| `scene/shots/` | 七幕的佈景、運鏡和動作，一幕一個檔 |
| `scene/film.js` | 用遊戲的 3D 花園拍片：固定時間步、換幕、陰影、鏡頭 |
| `scene/kit.js`、`bits.js` | 平滑運鏡、長大的植物、草地、燈籠；花瓣、愛心、摺紙星星、水滴 |
| `scene/hero.js`、`bloom.js`、`parts.js` | 特寫用的花、花瓣一片片打開、孔雀開屏等零件動作 |
| `scene/popup.js`、`butterfly.js`、`title.js` | 立體書立起來的效果、蝴蝶、片尾的紙雕字 |
| `scene/shade.js`、`smear.js` | 影片專用的乾淨陰影與壓紋（只在執行時換掉，遊戲不受影響）、動態模糊 |
| `scene/render.cjs` | 逐格算圖 |
| `music/score.py`、`music/play.py` | 〈紙花圓舞曲〉的總譜，和把它演奏出來的程式；成品是 `public/music.m4a` |
| `scene/lab.cjs`、`strip.sh` | 試拍用：開著一個頁面，隨時拍幾張小圖 |

遊戲的程式完全沒有改動；短片只是引用它。

## 配樂與授權

〈紙花圓舞曲〉是為這支短片寫的原創曲子：A 大調、三拍子，鋼琴唱主旋律，小提琴、中提琴、大提琴用撥奏和短弓輕輕跳著伴奏，一把獨奏小提琴在句尾回答；
到了玻璃罩玫瑰和滑進花房那一段，換成長弓，低八度跟著鋼琴一起唱。每一個音都是真的樂器錄下來的：

| 樂器 | 錄音來源 | 授權 |
|---|---|---|
| 鋼琴（Steinway B） | [Versilian Community Sample Library](https://github.com/sgossner/VCSL) | CC0 |
| 小提琴、中提琴、大提琴 | [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) | CC0 |

**兩套錄音都是 CC0，公開貼出影片時不需要附任何音樂出處。**

想改曲子的話，改 `music/score.py`（音符）或 `music/play.py`（強弱、速度、各樂器的音量），再演奏一次：

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VCSL samples/vcsl
git -C samples/vcsl sparse-checkout set --no-cone "/Chordophones/Zithers/Grand Piano, Steinway B/"
git clone --depth 1 --filter=blob:none --sparse https://github.com/sgossner/VSCO-2-CE samples/vsco-2-ce
git -C samples/vsco-2-ce sparse-checkout set --no-cone "/Strings/"

pip install numpy scipy soundfile
python3 music/score.py            # 檢查總譜：有沒有半音相撞、和弦外的長音
python3 music/play.py samples     # 演奏並寫出 public/music.m4a，不到一分鐘
```

錄音大約 2 GB，只在改曲子時需要，不放進 git。遊戲本身的配樂沒有改動。

片尾標題的字形來自 Google Fonts「Huninn」（SIL Open Font License）。Remotion 對個人和三人以下的公司免費。

## 給 Claude 用的 skills

`skills-lock.json` 記著 `remotion-dev/skills` 和 `heygen-com/hyperframes`。換一台電腦時，在這個資料夾執行 `npx skills install` 就會裝回來。
