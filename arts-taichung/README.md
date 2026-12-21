# 🎭 臺中民間藝文活動搜尋

幫藝文網通訊員找出**文化部藝文網上還沒登錄**、**在臺中市舉辦**、**民間單位主辦**的藝文活動。

網址：`https://<帳號>.github.io/Cultural-big-events/arts-taichung/`（需先在 repo 的 Settings → Pages 開啟 GitHub Pages）

## 怎麼運作

1. **抓活動**（`scripts/sync_taichung_arts.py`，GitHub Actions 每天早上自動跑）
   - Accupass 活動通：用「台中 展覽」「台中 音樂會」等關鍵字搜尋
   - iNDIEVOX：所有節目，只留在臺中演出的
   - `arts-taichung/urls.txt`：你手動加入的活動網址（畫廊、書店、劇團官網等）
2. **套用收錄準則**（`scripts/taichung_rules.py`）：依文化部〈通訊員工作準則與活動收錄範疇〉（1141022）用關鍵字判斷
   - **符合**：有藝文內容、在臺中、民間主辦，沒踩到不收錄項目
   - **待確認**：有疑慮，會列出要確認的地方（例如手作體驗、新書講座、在餐廳舉辦、活動期間很長）
   - **不收錄**：踩到準則的不收錄項目（集點、養生、命理、營隊、社區大學、聯誼…）、政府單位主辦、不在臺中
3. **比對藝文網**：下載文化部藝文活動開放資料的臺中活動，名稱相同或相近、日期重疊的標成「已在藝文網」；跟已提報清單（`reported.json`）比對到的標成「已提報過」。兩種都不會出現在每日清單。

## 排除已提報的活動

把藝文網後台匯出的「辦理活動報表明細」Excel 轉成 `arts-taichung/reported.json`，清單就會排除名稱相同或相近、日期重疊的活動（頁面上標成「已提報過」）：

```
pip install openpyxl
python scripts/import_reported.py 報表明細.xlsx
```

只保留活動名稱、地點、起迄日期；申報人員、活動代號、審核狀態不會存進來。之後有新的報表（例如 12 月），用同樣指令匯入，會跟舊資料合併。也可以直接把 Excel 傳給 Claude 處理。

## 每天給你的清單

GitHub Actions 每天臺灣時間早上 6:17 自動抓一次，然後：

- **`arts-taichung/list.md`**：藝文網還沒有的活動清單（符合＋待確認、還沒結束），最近 7 天新發現的標 🆕。在 GitHub 上點開就是表格。
- **`arts-taichung/list.csv`**：同一份清單，Excel 可直接開。
- **Issue 通知**：當天有新發現的活動，會自動開一則 Issue「🎭 臺中藝文活動新發現」，GitHub 會寄信或推播給你（看你的 GitHub 通知設定）。看完直接關閉即可；不想收通知，刪掉 workflow 裡「有新發現就開 Issue 通知」那一段。
- 想馬上抓一次：GitHub → Actions →「更新臺中民間藝文活動」→ Run workflow。

## 頁面功能

- 依判斷結果、日期、類別、來源、費用篩選，關鍵字搜尋；「🆕 最近 7 天新發現」只看新的
- 每筆活動可以標「已登錄藝文網」「不收錄」「稍後再看」，加備註
- 手動新增 Facebook 上看到的活動
- 貼上藝文網後台匯出的活動名稱，補強比對（開放資料只有近期與未來的活動）
- 匯出 CSV（Excel 可直接開）
- 處理紀錄存在瀏覽器，可下載備份帶到別台電腦

## 調整

- **加活動來源網址**：編輯 `arts-taichung/urls.txt`，一行一個網址。網頁有 schema.org 活動資料的話會自動讀到日期、地點、主辦單位。
- **改判斷規則**：編輯 `scripts/taichung_rules.py` 裡的關鍵字清單（`HARD_EXCLUDE` 不收錄、`SOFT_FLAGS` 待確認、`ARTS_RULES` 藝文類別、`GOV_ORGANIZER_PATTERNS` 政府單位）。
- **加 Accupass 搜尋關鍵字**：編輯 `scripts/sync_taichung_arts.py` 的 `ACCUPASS_KEYWORDS`。
- 改完規則後，本機可以用 `python scripts/sync_taichung_arts.py --offline` 只重新套用規則、不重新抓資料。

## 限制

- 關鍵字判斷一定有誤差，申報前請點進活動頁確認。
- **Facebook、Instagram 抓不到**（需要登入），請用頁面上的「手動新增」。
- **KKTIX、典藏 ARTouch 會擋雲端主機**，目前沒有抓。KKTIX 的活動文化部藝文網本來就會自動匯入一部分。
- OPENTIX、年代售票的活動文化部藝文網已自動匯入，所以沒有另外抓。
- 文化部開放資料只有近期與未來的活動；事後才申報的活動比對不到，可用「補充比對清單」補上。
