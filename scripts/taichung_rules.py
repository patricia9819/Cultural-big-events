"""臺中藝文活動篩選規則。

依文化部「藝文活動資訊系統之通訊員工作準則與活動收錄範疇」(1141022 版)，
加上本工具的條件（臺中市舉辦、有公開資訊、民間主辦、不限定特定群體），
用關鍵字判斷每筆活動：
  符合     — 有藝文內容、在臺中、民間主辦、沒有踩到不收錄項目
  待確認   — 有疑慮，需要人工判斷（理由會列出）
  不收錄   — 明確踩到準則的不收錄項目或本工具的排除條件

只用關鍵字，判斷一定有誤差；「待確認」就是留給人看的。
想調整規則，修改下面的關鍵字清單即可。
"""
from __future__ import annotations

import re
import unicodedata

# ── 臺中市行政區（判斷地點用）────────────────────────────────
TAICHUNG_DISTRICTS = [
    "中區", "東區", "南區", "西區", "北區", "西屯", "南屯", "北屯", "豐原", "東勢",
    "大甲", "清水", "沙鹿", "梧棲", "后里", "神岡", "潭子", "大雅", "新社", "石岡",
    "外埔", "大安區", "烏日", "大肚", "龍井", "霧峰", "太平", "大里", "和平區",
]
TAICHUNG_MARKERS = ["臺中", "台中", "taichung"]
# 其他縣市（出現在地址開頭就不是臺中）
OTHER_CITIES = [
    "臺北", "台北", "新北", "桃園", "新竹", "苗栗", "彰化", "南投", "雲林", "嘉義",
    "臺南", "台南", "高雄", "屏東", "宜蘭", "花蓮", "臺東", "台東", "基隆", "澎湖",
    "金門", "連江", "馬祖",
]

# ── 政府主辦（本工具排除，以民間為主）──────────────────────────
GOV_ORGANIZER_PATTERNS = [
    r"政府", r"文化部", r"文化局", r"教育局", r"觀光旅遊局", r"新聞局", r"區公所", r"鄉公所", r"鎮公所", r"市公所",
    r"^國立", r"^市立", r"^縣立", r"^臺中市立", r"^台中市立", r"市議會", r"立法院",
    r"國家(?:文化|電影|人權|鐵道)", r"文化資產局", r"藝術教育館", r"國史館",
    r"^臺中市政府", r"^台中市政府", r"^臺中市(?:[^\s]{0,8})(?:局|處|所|中心)$",
    r"^台中市(?:[^\s]{0,8})(?:局|處|所|中心)$",
    r"市立圖書館", r"港區藝術中心", r"屯區藝文中心", r"葫蘆墩文化中心", r"大墩文化中心",
    r"文化部文化資產園區", r"國家歌劇院",  # 行政法人：自辦節目視為公部門
]
# 標題前綴常見的公部門標記，例如【中市圖沙鹿深波分館】
GOV_TITLE_PATTERNS = [r"^[【\[]?中市圖", r"^[【\[]?臺中市立圖書館", r"^[【\[]?台中市立圖書館", r"^[【\[]?文化局"]
# 公部門場館：主辦單位不明時，在這些場地辦的活動標「待確認」
GOV_VENUES = [
    "中山堂", "大墩文化中心", "葫蘆墩文化中心", "港區藝術中心", "屯區藝文中心", "國家歌劇院",
    "國立臺灣美術館", "國美館", "科博館", "自然科學博物館", "市立圖書館", "文化資產園區",
    "臺中文學館", "台中文學館", "刑務所演武場", "臺中州廳", "台中州廳", "區公所", "審計新村",
]

# ── 準則「明確不收錄項目」與本工具排除條件 ───────────────────────
# (關鍵字, 理由)；命中即「不收錄」
HARD_EXCLUDE = [
    (r"集點|集章|蓋章|好書交換|二手書交換|走讀集章", "集點、集章、物品交換為主的推廣活動（準則不收錄）"),
    (r"親子教養|教養講座|育兒|保健|養生|芳療|精油|瑜[伽珈]|健身|減重|中醫|老年保養", "親子教養、保健養生為主題（準則不收錄）"),
    (r"理財|投資|財經|股票|基金|保險|稅務|房地產", "財經為主題（準則不收錄）"),
    (r"命理|塔羅|占星|星座|紫微|風水|算命", "命理為主題（準則不收錄）"),
    (r"烹飪|料理教室|烘焙|甜點|調酒|品酒|咖啡課|手沖", "烹飪餐飲為主題（準則不收錄）"),
    (r"夏令營|冬令營|營隊|兒童營|主題營", "營隊活動（準則不收錄）"),
    (r"社區大學|社大|救國團|樂齡", "社區大學、救國團、樂齡課程（準則不收錄）"),
    (r"體操|啦啦隊|大會操|路跑|馬拉松|鐵人|運動會|球賽|電競", "競技運動、體育表演（準則不收錄）"),
    (r"行動書車|書車", "行動書車（準則不收錄）"),
    (r"徵件|徵稿|徵選簡章|報名簡章|招生|說明會|徵才|求職|職涯|創業|行銷|社群經營|文案", "徵件、招生、說明會或非藝文課程（準則不收錄）"),
    (r"會員限定|限會員|會員專屬|社員|校友限定|員工|內部活動|不對外", "只限特定群體參加（本工具排除）"),
    (r"聯誼|交友|相親|單身", "以社交聯誼為主（準則不收錄）"),
    (r"日語|韓語|英語會話|英文課|多益|雅思|托福|五十音", "純語言學習課程（準則不收錄）"),
    (r"程式|python|excel|簡報技巧|chatgpt|生成式ai課", "非藝文的技能課程（準則不收錄）"),
    (r"寵物|婚禮|婚紗|美甲|美睫|彩妝|髮型|保養|穿搭", "非藝文主題"),
    (r"場地租借|場地出租|空間出租|空間租借|租借場地|包場|會議室", "場地出租廣告，不是活動"),
    (r"單身|聯誼|心理測驗|MBTI|戀愛|脫單|約會|派對", "以社交聯誼為主（準則不收錄）"),
    (r"旅遊講座|旅行社|旅遊說明|行程說明", "旅遊行程推廣，非藝文活動"),
    (r"薩提爾|身心靈|療癒|情緒|覺察|覺知|敘事治療|諮商|心理|冥想|靈性|能量|頌缽", "心理成長、身心靈為主題（屬保健養生，準則不收錄）"),
    (r"交易|tradingview|ESG|品牌賦能|營建|危老|健檢|長照|安寧|照顧", "財經、產業或醫療照護主題，非藝文"),
    (r"志工招募|招募志工|培訓計畫", "志工招募或培訓，不是對外的藝文活動"),
]
# 命中即「待確認」
SOFT_FLAGS = [
    (r"手作|diy|DIY|體驗課|體驗活動|捏陶體驗|香氛|蠟燭|肥皂|皂", "疑似手作或體驗性質：準則不收重人格養成、親子參與的手作體驗，能學到完整技藝的研習才收"),
    (r"市集|快閃店|展售|特賣|販售會|插畫博覽會|同人|動漫|cosplay|Cosplay", "疑似以商業販售為主：展品可買賣原則不收錄，藝文元素要佔主要內容"),
    (r"新書發表|新書分享|簽書會|簽名會", "單一作者新書講座準則不收錄（視為行銷書籍）"),
    (r"書展", "書展需展期至少 3 天、不能是單一作者或出版社"),
    (r"親子|兒童|幼兒|寶寶|小小", "親子活動：確認是藝文活動本身（如兒童劇），不是親子教養或手作"),
    (r"餐廳|酒吧|bar|Bar|咖啡廳|餐酒館|駐唱", "在餐飲場所舉辦：需有獨立空間與人次計算（售票或座位）"),
    (r"魔術", "魔術原則不收錄，含戲劇、舞蹈元素才視比例收錄"),
    (r"線上(?!購票|訂購|售票|報名|刷卡|付款|填寫|表單)|直播|online(?! ?ticket)|Online|ZOOM|Zoom|zoom|webinar", "線上活動：需有固定播出時段或名額限制才收錄"),
    (r"導覽|走讀", "導覽需針對特定展覽、文化主題做深度解說，單純介紹空間或生態導覽不收"),
    (r"課程|班$|培訓|證照|認證", "研習課程需能學到完整藝術技藝（D0），體驗性質的不收"),
    (r"開幕|記者會|啟動典禮", "開幕、記者會本身不算，正式活動含藝文內容才收"),
    (r"街頭藝人", "街頭藝人展演：同地點以月為單位申報"),
]

# ── 藝文內容判斷：(關鍵字, 活動型態, 大類) ─────────────────────
# 型態：A0展覽 B0表演與節慶 C0講座 C1專題導覽 D0研習 E0影片播放 E3競賽頒獎
ARTS_RULES = [
    (r"攝影展|攝影聯展|攝影個展", "A0 展覽", "A3 視覺藝術"),
    (r"書法|篆刻|書藝", "A0 展覽", "A3 視覺藝術"),
    (r"陶藝|陶瓷|琉璃|玻璃藝術|木雕|漆藝|金工|染織|編織|刺繡|剪紙|工藝", "A0 展覽", "A4 工藝"),
    (r"設計展|建築展|服裝秀|時裝|海報展", "A0 展覽", "A2 設計"),
    (r"個展|聯展|畫展|特展|展覽|藝術展|創作展|作品展|典藏展|雙年展|藝術節|藝博|藝術博覽|水墨|油畫|水彩|版畫|膠彩|雕塑|裝置藝術|新媒體|數位藝術", "A0 展覽", "A3 視覺藝術"),
    (r"歌仔戲|布袋戲|掌中戲|傀儡|皮影|北管|南管|京劇|平劇|客家戲|豫劇|崑曲|亂彈", "B0 表演與節慶", "B2 戲劇"),
    (r"戲劇|劇場|劇團|舞台劇|音樂劇|歌劇|話劇|默劇|偶戲|兒童劇|即興劇|小劇場|讀劇", "B0 表演與節慶", "B2 戲劇"),
    (r"舞蹈|舞團|芭蕾|現代舞|當代舞|街舞|踢踏|佛朗明哥|民族舞|舞展|舞作", "B0 表演與節慶", "B3 舞蹈"),
    (r"相聲|說唱|脫口秀|單口|漫才|說書|唸歌|快板", "B0 表演與節慶", "B4 說唱"),
    (r"演唱會|演唱|專輯|發片|唱片|Presents|presents|樂團|巡演|專場|live|Live|LIVE|搖滾|嘻哈|爵士|饒舌|創作歌手|發片|tour|Tour|TOUR", "B0 表演與節慶", "B1 流行音樂"),
    (r"雙簧管|長號|小號|長笛|單簧管|豎笛|薩克斯|低音提琴|吉他|烏克麗麗|木笛|直笛|音樂會|獨奏會|演奏會|獨唱會|合唱|交響|管弦|室內樂|鋼琴|小提琴|大提琴|國樂|管樂|弦樂|打擊樂|聲樂|古典音樂|二重奏|三重奏|四重奏|音樂節", "B0 表演與節慶", "B0 古典與傳統音樂"),
    (r"影展|電影|放映|紀錄片|動畫短片|映後座談", "E0 影片播放", "B8 影視/廣播"),
    (r"廟會|遶境|繞境|祭典|祭儀|陣頭|迎媽祖|媽祖|元宵|燈會|中秋|端午|客家|原住民|豐年祭", "B0 表演與節慶", "C0 文化資產"),
    (r"古蹟|老街|歷史建築|文化資產|文資|眷村|走讀|舊城", "C1 專題導覽", "C0 文化資產"),
    (r"文學|詩|小說|散文|繪本|說故事|故事屋|讀書會|書店講座|作家", "C0 講座", "D1 圖書與語文"),
    (r"藝術|藝文|音樂|美術|art|Art|ART", "J8 其他", "I8 綜合"),
    # 以下只看得出形式、看不出主題 → 一律待確認
    (r"講座|座談|論壇|研討會|演講|分享會|對談|交流會", "C0 講座", ""),
    (r"工作坊|研習|大師班|workshop|Workshop|練功", "D0 研習", ""),
    (r"競賽|比賽|頒獎|決賽", "E3 競賽與頒獎", ""),
]

FREE_PAT = re.compile(r"免費|自由入場|免票|不收費|免報名費|免入場費|free|Free|FREE")
AGE_PAT = re.compile(r"(?:限|適合|對象[:：]?\s*)(國小|小學|國中|高中|幼兒|兒童|\d+\s*[-~～至到]\s*\d+\s*歲|\d+\s*歲以[上下])")


def norm(s: str | None) -> str:
    return unicodedata.normalize("NFKC", s or "")


def is_taichung(address: str, venue: str = "") -> bool | None:
    """True=臺中、False=其他縣市、None=判斷不出來。"""
    text = norm(f"{address} {venue}").lower()
    if not text.strip():
        return None
    if any(m in text for m in TAICHUNG_MARKERS):
        return True
    head = norm(address)[:6]
    if any(c in head for c in OTHER_CITIES):
        return False
    if any(d in text for d in TAICHUNG_DISTRICTS[5:]):  # 跳過「中區、東區…」這類各縣市都有的名稱
        return True
    return None


def gov_reason(organizer: str, title: str, venue: str) -> tuple[str, str] | None:
    """回傳 ("exclude"|"check", 理由) 或 None。"""
    org = norm(organizer).strip()
    for p in GOV_ORGANIZER_PATTERNS:
        if org and re.search(p, org):
            return "exclude", f"主辦單位「{org}」是政府或公部門單位（本工具只找民間主辦）"
    for p in GOV_TITLE_PATTERNS:
        if re.search(p, norm(title)):
            return "exclude", "標題標示為公部門（如市立圖書館）主辦"
    if not org:
        v = norm(venue)
        for gv in GOV_VENUES:
            if gv in v:
                return "check", f"在公部門場館「{gv}」舉辦且主辦單位不明：確認是不是民間主辦"
    return None


def classify(ev: dict) -> dict:
    """依規則判斷一筆活動，回傳要合併進活動資料的欄位。"""
    title = norm(ev.get("title"))
    desc = norm(ev.get("description"))[:3000]
    organizer = norm(ev.get("organizer"))
    venue = norm(ev.get("venue"))
    address = norm(ev.get("address"))
    text = f"{title}\n{desc}"
    head = f"{title}\n{desc[:400]}"  # 排除關鍵字只看標題與開頭，避免注意事項誤判

    excludes: list[str] = []
    checks: list[str] = []

    # 1. 臺中市
    tc = is_taichung(address, venue)
    if tc is False:
        excludes.append("活動地點不在臺中市")
    elif tc is None:
        checks.append("看不出活動地點是否在臺中市")

    # 2. 公開資訊
    if not ev.get("url"):
        excludes.append("沒有公開的活動網址")

    # 3. 政府主辦
    g = gov_reason(organizer, title, venue)
    if g:
        (excludes if g[0] == "exclude" else checks).append(g[1])

    # 4. 準則不收錄項目
    for pat, why in HARD_EXCLUDE:
        if re.search(pat, head, re.I):
            excludes.append(why)
    for pat, why in SOFT_FLAGS:
        if re.search(pat, head):
            checks.append(why)

    # 5. 藝文內容
    act_type = category = None
    for pat, t, c in ARTS_RULES:
        if re.search(pat, title):
            act_type, category = t, c
            break
    if not act_type:
        for pat, t, c in ARTS_RULES:
            if re.search(pat, desc[:1500]):
                act_type, category = t, c
                break
    if not act_type:
        checks.append("看不出藝文內容：確認是否屬於準則的活動類別")
    elif act_type == "J8 其他":
        checks.append("藝文類別不明確，請人工判斷型態與類別")
    elif not category:
        checks.append(f"看得出是{act_type[3:]}，但看不出主題是否屬於藝文類別")

    # 長期活動（例如常態課程、長期刊登的廣告）。展覽只要有明確的開始與結束日期，就算「有特定的展出檔期時間」，不另外提醒
    if ev.get("start") and ev.get("end") and not (act_type or "").startswith("A0"):
        try:
            from datetime import date
            span = (date.fromisoformat(ev["end"][:10]) - date.fromisoformat(ev["start"][:10])).days
            if span > 120:
                checks.append(f"活動期間長達 {span} 天：確認是不是常態課程或長期廣告")
        except ValueError:
            pass

    # 書展展期
    if re.search(r"書展", title) and ev.get("start") and ev.get("end"):
        try:
            from datetime import date
            s = date.fromisoformat(ev["start"][:10])
            e = date.fromisoformat(ev["end"][:10])
            if (e - s).days + 1 < 3:
                excludes.append("書展展期少於 3 天（準則不收錄）")
        except ValueError:
            pass

    status = "不收錄" if excludes else ("待確認" if checks else "符合")

    price = norm(ev.get("price"))
    if FREE_PAT.search(price) or (not price and FREE_PAT.search(head)):
        fee = "免費"
    elif price or re.search(r"票價|購票|售票|元", text):
        fee = "付費"
    else:
        fee = "未註明"
    age = AGE_PAT.search(text)

    return {
        "status": status,
        "reasons": excludes + checks,
        "type": act_type or "",
        "category": category or "",
        "fee": fee,
        "age": age.group(1) if age else "",
    }


# ── 與文化部藝文網比對 ─────────────────────────────────────
_PUNCT = re.compile(r"[\s\W_]+", re.U)


def title_key(title: str) -> str:
    t = norm(title).lower().replace("台", "臺")
    t = re.sub(r"\d{4}|\d{3}年", "", t)  # 年份常常有差（2026 / 115年）
    return _PUNCT.sub("", t)
