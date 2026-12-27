# 配樂怎麼來的

遊戲的配樂全部是**真人演奏的錄音**，不是電腦演奏。錄音來自維基共享資源（Wikimedia Commons），授權都允許轉載和改作；曲目、演奏者、來源與授權寫在 `src/ui/songs.js`，也列在 `garden/README.md` 最後一節和遊戲設定的「曲目」裡。

| 檔案 | 做什麼 |
| --- | --- |
| `master.py` | 把錄音整理成配樂：修掉頭尾的空白、把過大和過小的段落慢慢拉近、統一響度，存成 mp3；低音太重的錄音可以加 `--low -7` 放輕。不改動演奏內容，也不做降噪 |
| `chords.py` | 聽出每首曲子每半秒正在演奏什麼和弦，寫成 `src/ui/harmony.js` |
| `notes.py` | 把豎琴和鐵琴的單音校準音高，寫成 `music/notes.js` |
| `credits.mjs` | 依照曲目清單更新 `garden/README.md` 的曲目與授權表 |

## 為什麼提示音要知道和弦

花開、收種子的時候會彈一小段豎琴。如果固定用同一個調，遇到別的調的曲子就會打架，聽起來像有樂器走音。所以遊戲會查配樂現在演奏到哪個和弦，只彈和弦裡的音；曲子換和弦時，會打架的那根弦也會像真的豎琴手一樣用手按住。做法在 `src/ui/harp.js`。

## 加一首或換一首

1. 找一首授權允許轉載和改作的錄音（公眾領域、CC0、CC BY、CC BY-SA；不要用 NC 或 ND），記下演奏者和網址。
2. `python master.py 錄音檔 ../../music/名稱.mp3`（需要 `ffmpeg`、`numpy`、`scipy`）
3. 在 `src/ui/songs.js` 的清單加一行。
4. `python chords.py ../../music/*.mp3 > ../../src/ui/harmony.js`
5. 回到 `garden/`，執行 `node tools/music/credits.mjs`、`npm test` 和 `npm run build`。曲名有新的字，要先重跑 `tools/fonts.py`。

重做單音（平常不需要）：下載 [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE)，再執行 `VSCO=…/VSCO-2-CE python notes.py ../../music/notes.js`（另外需要 `soundfile`）。
