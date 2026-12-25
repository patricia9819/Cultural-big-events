# 〈花園的早晨〉怎麼做的

遊戲的配樂 `music/morning.mp3`（6 分鐘）和提示音 `music/sounds.js`，都是由這個資料夾的程式用真實樂器的取樣演奏出來的。
譜是原創的：長笛、小提琴、中提琴、鋼琴為主，加上弦樂撥奏、豎琴、鐵琴、三角鐵和鈴鼓。

| 檔案 | 做什麼 |
| --- | --- |
| `score.py` | 總譜：旋律、對位、和聲、速度與漸慢 |
| `engine.py` | 演奏引擎：連弓、換氣、抖音、強弱、鋼琴踏板、演奏廳的反射與殘響 |
| `render.py` | 把每一軌演奏出來 |
| `mix.py` | 混音、段落音量、母帶處理，輸出 `out/mix.wav` |
| `sting.py` | 花開、得到種子等小提示音 |
| `check.py`、`qa.py` | 檢查和聲有沒有打架、每個音的音準和音量 |
| `scan.py`、`tune.py` | 量每個取樣的起音、音高和音量，產生 `tune.json` |

## 重新產生

先下載兩套取樣，再用環境變數指出資料夾：

- [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE)（Versilian Studios，CC0）
- [Salamander Grand Piano V3](https://github.com/sfzinstruments/SalamanderGrandPiano)（Alexander Holm，CC BY 3.0）

```bash
pip install numpy scipy soundfile
export VSCO=…/VSCO-2-CE SALAMANDER=…/SalamanderGrandPiano
python scan.py && python tune.py     # 只要做一次
python render.py && python mix.py    # 約兩分鐘
ffmpeg -i out/mix.wav -codec:a libmp3lame -q:a 4 ../../music/morning.mp3
python sting.py ../../music/sounds.js
```
