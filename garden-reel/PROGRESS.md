# PROGRESS：《紙雕小花園》直式宣傳短片

使用者要的是：把遊戲做成 30 秒以內的直式 9:16 動畫短片，像遊戲宣傳影片，文字很少，重點是美美的畫面和漂亮的動畫。

規格：1080×1920、60 fps、29.5 秒、H.264（bt709），配樂是遊戲原本的〈春〉剪短。分鏡、檔案說明和授權都在 [README.md](README.md)。

## 已完成

- Remotion 與 HyperFrames 的 skills 裝好，專案用 `create-video` 初始化（`npx skills install` 可以裝回來）。
- 七幕的佈景、運鏡、動作、動態模糊、陰影，全部寫好並看過小圖與大圖。
- 配樂剪好：`public/music.m4a`（−15 LUFS，剪接點都在拍子上）。
- Remotion 組片試跑成功：60 fps、bt709、有音軌。

## 還沒完成

1. 正式算圖：全片 1,794 格，存在 `public/shots/`（不進 git，換了機器就要重算，四核心約 75 分鐘）。
2. 組成影片並檢查。
3. 把 MP4 交給使用者。
4. 開 PR、合併到 main（使用者說過不用再問）。

## 接著做的步驟

```sh
cd garden && npm install && cd ../garden-reel && npm install      # 換了機器才需要
# 缺的格子會自動補算，已經有的會跳過。一支程式只用一顆核心，四顆就同時開四支
node scene/render.cjs --shots open,fount
node scene/render.cjs --shots grow,bloom,magic
node scene/render.cjs --shots breed
node scene/render.cjs --shots night
npx remotion render GardenReel out/garden-reel.mp4 --crf 16 --x264-preset slow
```

檢查：規格與長度（要在 30 秒以內）、每個剪接點前後（4.47、5.74、8.34、10.84、13.41、19.83 秒）、第一格與最後一格、手機大小看不看得清楚標題、響度。

## 交付時要告訴使用者

- 公開貼出影片時要附上配樂出處，影片本身也會是 CC BY-SA 4.0（README 有整段文字）。
- 音樂只用儀器量過，沒有真的聽過。
- `--gpu` 沒有在真的顯示卡上試過。
