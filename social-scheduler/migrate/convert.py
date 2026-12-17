"""把舊的「社群貼文排程表」Excel 轉成新系統的兩份試算表。

用法：
    python3 convert.py 舊排程表.xlsx 輸出資料夾

輸出：
    排程資料.xlsx  — 分頁：貼文、單位、節慶檔期、設定、待確認
    廣告資料.xlsx  — 分頁：廣告（只共用給可以看廣告金額的人）
"""
import datetime
import os
import re
import sys
from collections import Counter, defaultdict

import openpyxl
from openpyxl.styles import Font, PatternFill
from openpyxl.utils import get_column_letter

# ---------------------------------------------------------------- 單位

# 代碼, 顯示名稱, 預設顏色, 別名（舊表【】裡的寫法）
UNITS = [
    ('美', '市美', '#DFA88B', ['美', '市美', '美術館']),
    ('圖', '市圖', '#8BBBD2', ['圖', '市圖', '圖書館']),
    ('綠', '綠美圖', '#6F9C84', ['綠']),
    ('表藝', '表藝', '#CA8DAA', ['表', '表藝', '表藝科']),
    ('視', '視覺', '#A89ACA', ['視', '視覺']),
    ('研', '文研', '#8EAAC7', ['研', '文研']),
    ('文資', '文資', '#B59A83', ['資', '文資', '文資處', '文資古蹟']),
    ('源', '資源', '#A1B797', ['源', '資源', '資源科', '文源']),
    ('大墩', '大墩', '#D6BA78', ['大', '大墩', '墩']),
    ('港', '港區', '#81B3B1', ['港', '港區', '港藝']),
    ('屯', '屯區', '#AEB880', ['屯', '屯區', '屯藝']),
    ('葫', '葫蘆墩', '#B79AB7', ['葫', '葫蘆墩']),
    ('纖', '纖維', '#8C9FCB', ['纖', '纖維']),
    ('中山堂', '中山堂', '#BDB3A5', ['中山堂']),
    ('秘', '秘書室', '#A5ADB8', ['秘', '秘書室']),
    ('行', '行銷小組', '#D99B92', ['行', '行銷', '行銷小組']),
    ('好事', '好事', '#B5A3AE', ['好事']),
]
# 單位標籤配色（莫蘭迪色系）：標籤底色、文字色、邊框色
TONES = {
    '研': ('#CFDFEF', '#355878', '#B7CEE2'), '源': ('#DFE9D8', '#496743', '#C6D7BE'),
    '視': ('#E7E1F3', '#65518D', '#D5C9E7'), '表藝': ('#F1D8E4', '#94476A', '#E4B8CF'),
    '秘': ('#E5E7EB', '#555E6D', '#D0D4DC'), '大墩': ('#F5E8C9', '#826224', '#E5D3A5'),
    '葫': ('#EAD8E9', '#80567D', '#D9C2D7'), '港': ('#D1E9E7', '#356D69', '#B6D6D3'),
    '屯': ('#E5E8CE', '#65723D', '#D0D6AC'), '纖': ('#D6E1F1', '#4B5C91', '#BBC8E5'),
    '文資': ('#EBDDD1', '#805E48', '#DCC7B6'), '圖': ('#D8EBF5', '#326B88', '#B8D9EA'),
    '美': ('#F8E0D2', '#A25F38', '#ECC6B0'), '行': ('#F5DAD4', '#A84F48', '#EABFB7'),
    '綠': ('#D5E7DC', '#2F5E45', '#ADCDB9'), '好事': ('#EAE2E7', '#6C5465', '#D6C8D1'),
    '中山堂': ('#ECE7E0', '#6B5F50', '#D9D0C4'),
}
ALIAS = {}
for code, _name, _color, aliases in UNITS:
    for a in aliases:
        ALIAS[a] = code
# 「綜合」類：代表好幾個單位，舊資料裡沒寫是哪些就請人補
MULTI = {'綜', '綜合', '整合', '各單位', '各中心', '各館舍'}

STATUSES = ['企劃中', '撰稿中', '待審', '已排程', '已發布', '延後', '取消', '歷史紀錄']
CHECK_RE = re.compile(r'[✅✔☑]\ufe0f?')
TAG_RE = re.compile(r'【([^】]{1,20})】')
NUM_RE = re.compile(r'\d{3,5}(?:\.0)?')
LEAD_RE = re.compile(r'^(?:[（(][^）)]{0,8}[）)]|V?\d{3,4})?\s*【')
IG_POST_RE = re.compile(r'^(?:【|ig|IG|展覽|文資|知識|短影音|好事)')
TODAY = datetime.date.today()
MARK_ONLY_RE = re.compile(r'^[\s\u3000✅✔️☑✓VvOoKkX\-]*$')
NOTE_START = ('http', '※', '介紹作品', '標題發想', '(可參考', '（可參考', '資料參考', '參考')
FIRST_NEW_SYSTEM_YEAR = 2027

# 每個年度分頁的欄位位置（從 0 開始數）
LAYOUTS = {
    2027: dict(date=1, holiday=[3], events=[4, 10], fb=[5], ad=6, note=7, ig=8, reels=9),
    2026: dict(date=1, holiday=[3], events=[4, 9], fb=[5], ad=6, note=None, ig=7, reels=8),
    2025: dict(date=1, holiday=[3], events=[7, 8], fb=[4], ad=5, note=None, ig=6, reels=None),
    2024: dict(date=0, holiday=[2], events=[], fb=[3], ad=4, note=None, ig=5, reels=None),
    2023: dict(date=0, holiday=[2], events=[], fb=[3, 4], ad=None, note=None, ig=None, reels=None),
    2022: dict(date=0, holiday=[2], events=[], fb=[3, 4], ad=None, note=None, ig=None, reels=None),
    2021: dict(date=0, holiday=[2], events=[], fb=[3, 4], ad=None, note=None, ig=None, reels=None),
}


def clean(s):
    return (s or '').replace('\u3000', ' ').strip()


def units_from_tag(tag):
    """回傳 (單位代碼清單, 是否為綜合類)。不是單位的標籤回傳空清單。"""
    t = re.sub(r'[（(][^）)]*[）)]', '', tag).strip()
    found, multi = [], False
    for part in re.split(r'[+＋、,，/ ]+', t):
        part = part.strip()
        if not part:
            continue
        if part.startswith('好事'):
            found.append('好事')
        elif part in ALIAS:
            found.append(ALIAS[part])
        elif part in MULTI:
            multi = True
        elif len(part) > 1 and all(ch in ALIAS for ch in part):
            found.extend(ALIAS[ch] for ch in part)  # 例如「表視研」
    return found, multi


def color_hex(font):
    try:
        rgb = font.color.rgb
    except AttributeError:
        return ''
    if not isinstance(rgb, str) or len(rgb) != 8:
        return ''
    rgb = rgb[2:].upper()
    return '' if rgb in ('000000', 'FFFFFF') else '#' + rgb


def line_colors(cell):
    """回傳每一行開頭文字的顏色。"""
    v = cell.value
    base = color_hex(cell.font)
    chars = []
    if isinstance(v, str):
        chars = [(ch, base) for ch in v]
    elif v is not None and type(v).__name__ == 'CellRichText':
        for part in v:
            if isinstance(part, str):
                chars.extend((ch, base) for ch in part)
            else:
                c = color_hex(part.font) if part.font is not None else ''
                if part.font is not None and not c:
                    try:
                        c = '' if isinstance(part.font.color.rgb, str) else base
                    except AttributeError:
                        c = base
                chars.extend((ch, c) for ch in part.text)
    out, cur, first = [], None, True
    for ch, c in chars + [('\n', '')]:
        if ch == '\n':
            out.append(cur or '')
            cur, first = None, True
        elif first and ch.strip() and ch != '\u3000':
            cur, first = c, False
    return out


def cell_text(cell):
    v = cell.value
    if v is None:
        return ''
    if isinstance(v, (int, float)):
        return str(int(v)) if float(v).is_integer() else str(v)
    return str(v)


class Converter:
    def __init__(self):
        self.posts, self.ads, self.events, self.review = [], [], [], []
        self.seq = Counter()
        self.stats = Counter()

    def new_id(self, year):
        self.seq[year] += 1
        return 'P%d-%04d' % (year, self.seq[year])

    def add_review(self, src, text, reason, pid=''):
        self.review.append(dict(來源=src, 貼文ID=pid, 原文=text, 原因=reason))

    # ------------------------------------------------------------ 貼文
    def parse_posts(self, text, colors, date, src, platform):
        """把一格文字拆成多則貼文。回傳 [(post, 起始行, 結束行)]。"""
        lines = text.split('\n')
        items = []  # 每個是 dict(lines=[(idx, text)], ...)
        for idx, raw in enumerate(lines):
            line = clean(raw)
            if not line:
                continue
            tags = TAG_RE.findall(line)
            starts_with_tag = bool(LEAD_RE.match(line))
            is_note = line.startswith(NOTE_START) or re.match(r'^\d+[.、]', line)
            if items and (is_note or (not starts_with_tag and not CHECK_RE.search(line))):
                items[-1]['notes'].append(line)
                items[-1]['end'] = idx
                continue
            items.append(dict(start=idx, end=idx, line=line, tags=tags, notes=[],
                              color=colors[idx] if idx < len(colors) else ''))

        # 沒有單位的標題行，下面接單位行（例如「聖誕活動大合輯」下面列好幾個單位的活動）：
        # 合併成同一則，單位取所有子行的單位，子行內容放進備註
        merged = []
        i = 0
        while i < len(items):
            it = items[i]
            u, _ = self.units_of(it['tags'])
            if not u and not it['notes']:
                j = i + 1
                children = []
                while j < len(items) and self.units_of(items[j]['tags'])[0]:
                    children.append(items[j])
                    j += 1
                if children:
                    it['tags'] = [t for ch in children for t in ch['tags']]
                    it['notes'] = [n for ch in children for n in [ch['line']] + ch['notes']]
                    it['end'] = children[-1]['end']
                    if len(children) >= 2:
                        self.stats['合輯貼文'] += 1
                    if not CHECK_RE.search(it['line']) and all(CHECK_RE.search(ch['line']) for ch in children):
                        it['line'] += ' ✅'
                    merged.append(it)
                    i = j
                    continue
            merged.append(it)
            i += 1

        out = []
        for it in merged:
            units, multi = self.units_of(it['tags'])
            title = CHECK_RE.sub('', it['line'])
            # 拿掉開頭的單位標籤
            while True:
                m = re.match(r'^\s*(?:[（(][^）)]{0,8}[）)]\s*)?【([^】]{1,20})】[\s－\-—:：]*', title)
                if not m or not (units_from_tag(m.group(1))[0] or units_from_tag(m.group(1))[1]):
                    break
                title = title[m.end():]
            title = title.strip(' －-—')
            full = it['line'] + ' ' + ' '.join(it['notes'])
            if CHECK_RE.search(it['line']):
                status = '已發布'
            elif '取消' in full:
                status = '取消'
            elif '延後' in full or '延期' in full:
                status = '延後'
            elif date >= TODAY or date.year >= FIRST_NEW_SYSTEM_YEAR:
                status = '企劃中'
            else:
                status = '歷史紀錄'
            pid = self.new_id(date.year)
            post = dict(ID=pid, 日期=date.strftime('%Y-%m-%d'), 單位=','.join(dict.fromkeys(units)),
                        標題=title or it['line'], 平台=platform, 狀態=status,
                        系列=it.get('series', ''), 備註='\n'.join(it['notes']),
                        負責人='', 原字色=it['color'], 來源=src)
            if multi and not units:
                guess = [code for code, name, _c, aliases in UNITS
                         if any(len(a) >= 2 and a in title for a in aliases + [name])]
                if guess:
                    post['單位'] = ','.join(guess)
                    units = guess
                    self.add_review(src, it['line'], '綜合類：已從標題推測單位，請確認', pid)
                else:
                    self.add_review(src, it['line'], '綜合類：請補上包含哪些單位', pid)
            if not units:
                self.stats['沒有單位'] += 1
            self.posts.append(post)
            out.append((post, it['start'], it['end']))
        return out

    def units_of(self, tags):
        units, multi = [], False
        for t in tags:
            u, m = units_from_tag(t)
            units.extend(u)
            multi = multi or m
        return units, multi

    @staticmethod
    def post_at_line(parsed, idx):
        for post, a, b in parsed:
            if a <= idx <= b:
                return post
        return None

    # ------------------------------------------------------------ 廣告
    def attach_ads(self, text, parsed, src):
        lines = text.split('\n')
        entries = []
        for idx, raw in enumerate(lines):
            line = clean(raw)
            nums = [int(float(n)) for n in NUM_RE.findall(line)]
            if nums:
                entries.append((idx, line, nums))
            elif line and not MARK_ONLY_RE.match(line):
                entries.append((idx, line, []))
        if not entries:
            return
        if not parsed:
            self.add_review(src, text, '有廣告金額，但這一天沒有貼文')
            return
        assign = defaultdict(list)
        if len(parsed) == 1:
            for e in entries:
                assign[parsed[0][0]['ID']].append(e)
        else:
            ok = True
            for e in entries:
                p = self.post_at_line(parsed, e[0])
                if p is None:
                    ok = False
                    break
                assign[p['ID']].append(e)
            if not ok:
                assign.clear()
                numbered = [e for e in entries if e[2]]
                if len(numbered) == len(parsed):
                    for (p, _a, _b), e in zip(parsed, numbered):
                        assign[p['ID']].append(e)
                else:
                    assign[parsed[0][0]['ID']].extend(entries)
                    self.add_review(src, text, '廣告金額對不到是哪一則，先放在當天第一則', parsed[0][0]['ID'])
        for pid, es in assign.items():
            amount = sum(n for _i, _l, ns in es for n in ns)
            raw = ' / '.join(l for _i, l, _n in es)
            rest = re.sub(r'廣告|[✅✔️☑]|\d{3,5}(?:\.0)?|[\s\u3000:：+＋()（）]', '', raw)
            paid = any(CHECK_RE.search(l) for _i, l, _n in es)
            self.ads.append(dict(貼文ID=pid, 金額=amount or '', 投放天數='',
                                 投放狀態='已投放' if paid else '預計',
                                 廣告備註=raw if rest else '', 來源=src))

    # ------------------------------------------------------------ 平台標記（IG / Reels）
    def mark_platform(self, text, parsed, src, platform, date, colors):
        lines = text.split('\n')
        if MARK_ONLY_RE.match(text.replace('\n', '')):
            if not clean(text) or not parsed:
                return
            marked = False
            for idx, raw in enumerate(lines):
                if clean(raw) and CHECK_RE.search(raw) or clean(raw) in ('V', 'OK', 'O'):
                    p = self.post_at_line(parsed, idx) if len(parsed) > 1 else parsed[0][0]
                    p = p or parsed[0][0]
                    if platform not in p['平台']:
                        p['平台'] += ',' + platform
                    marked = True
            return
        t = clean(text)
        looks_like_post = CHECK_RE.search(t) or IG_POST_RE.match(t)
        if parsed and (t.startswith(NOTE_START) or not looks_like_post):
            p = parsed[0][0]
            p['備註'] = (p['備註'] + '\n' if p['備註'] else '') + platform + ' 欄：' + t
            return
        self.parse_posts(text, colors, date, src, platform)

    # ------------------------------------------------------------ 一個年度分頁
    def sheet(self, ws, year):
        lay = LAYOUTS[year]
        rows = list(ws.iter_rows())
        date_of_row = {}
        for row in rows:
            v = row[lay['date']].value if len(row) > lay['date'] else None
            if isinstance(v, datetime.datetime):
                date_of_row[row[0].row] = v.date()
        # 合併儲存格（重點檔期常跨好幾天）
        merged = {}
        for rng in ws.merged_cells.ranges:
            merged[(rng.min_row, rng.min_col)] = rng.max_row

        skipped_other_year = 0
        for row in rows:
            r = row[0].row
            date = date_of_row.get(r)
            if date is None:
                continue
            if date.year != year:
                if any(cell_text(row[c]).strip() for c in lay['fb'] if c < len(row)):
                    skipped_other_year += 1
                continue

            def cell(ci):
                return row[ci] if ci is not None and ci < len(row) else None

            # 節慶、檔期
            for kind, cols in (('節慶', lay['holiday']), ('檔期', lay['events'])):
                for ci in cols:
                    c = cell(ci)
                    t = clean(cell_text(c)) if c is not None else ''
                    if not t:
                        continue
                    end_row = merged.get((r, ci + 1), r)
                    end = date_of_row.get(end_row, date)
                    self.events.append(dict(開始=date.strftime('%Y-%m-%d'), 結束=end.strftime('%Y-%m-%d'),
                                            名稱=t, 類型=kind, 來源='%d!%s%d' % (year, get_column_letter(ci + 1), r)))

            parsed = []
            for ci in lay['fb']:
                c = cell(ci)
                t = cell_text(c) if c is not None else ''
                if clean(t):
                    src = '%d!%s%d' % (year, get_column_letter(ci + 1), r)
                    parsed += self.parse_posts(t, line_colors(c), date, src, 'FB')

            if lay['note'] is not None:
                c = cell(lay['note'])
                t = clean(cell_text(c)) if c is not None else ''
                if t:
                    if parsed:
                        p = parsed[0][0]
                        p['備註'] = (p['備註'] + '\n' if p['備註'] else '') + t
                    else:
                        self.add_review('%d!%s%d' % (year, get_column_letter(lay['note'] + 1), r), t, '有貼文備註，但這一天沒有貼文')

            if lay['ad'] is not None:
                c = cell(lay['ad'])
                t = cell_text(c) if c is not None else ''
                if clean(t):
                    self.attach_ads(t, parsed, '%d!%s%d' % (year, get_column_letter(lay['ad'] + 1), r))

            for key, plat in (('ig', 'IG'), ('reels', 'Reels')):
                ci = lay[key]
                if ci is None:
                    continue
                c = cell(ci)
                t = cell_text(c) if c is not None else ''
                if clean(t):
                    self.mark_platform(t, parsed, '%d!%s%d' % (year, get_column_letter(ci + 1), r), plat, date, line_colors(c))
        if skipped_other_year:
            self.stats['%d 分頁裡不屬於 %d 年的列（略過，以該年分頁為準）' % (year, year)] = skipped_other_year


def write_book(path, sheets):
    wb = openpyxl.Workbook()
    wb.remove(wb.active)
    head_font = Font(bold=True)
    head_fill = PatternFill('solid', fgColor='EEEDEA')
    for name, cols, rows in sheets:
        ws = wb.create_sheet(name)
        ws.append(cols)
        for c in ws[1]:
            c.font, c.fill = head_font, head_fill
        for row in rows:
            ws.append([row.get(c, '') for c in cols])
        ws.freeze_panes = 'A2'
        for i, c in enumerate(cols, 1):
            ws.column_dimensions[get_column_letter(i)].width = 40 if c in ('標題', '備註', '原文', '名稱', '廣告備註') else 14
    wb.save(path)


def main(src, outdir):
    wb = openpyxl.load_workbook(src, rich_text=True)
    conv = Converter()
    for ws in wb.worksheets:
        m = re.search(r'(20\d\d)社群貼文排程表', ws.title)
        if not m:
            print('略過分頁：', ws.title.strip())
            continue
        conv.sheet(ws, int(m.group(1)))

    conv.posts.sort(key=lambda p: (p['日期'], p['ID']))
    conv.events.sort(key=lambda e: (e['開始'], e['類型']))
    os.makedirs(outdir, exist_ok=True)

    post_cols = ['ID', '日期', '單位', '標題', '平台', '狀態', '系列', '備註', '負責人', '原字色', '來源',
                 '建立者', '更新者', '更新時間', '版本', '排序']
    order = Counter()
    for p in conv.posts:
        p['版本'] = 1
        order[p['日期']] += 1
        p['排序'] = order[p['日期']]
    unit_rows = [dict(代碼=c, 名稱=n, 顏色=col, 標籤底色=TONES[c][0], 文字色=TONES[c][1], 邊框色=TONES[c][2], 啟用='是',
                      別名='、'.join(a)) for c, n, col, a in UNITS]
    settings = [dict(項目='FB每月目標', 值=20), dict(項目='IG每月目標', 值=4),
                dict(項目='廣告試算表ID', 值='（部署時填入廣告資料試算表的 ID）'),
                dict(項目='狀態選項', 值='、'.join(STATUSES)),
                dict(項目='廣告金額選項', 值='250、500、800、1000')]
    write_book(os.path.join(outdir, '排程資料.xlsx'), [
        ('貼文', post_cols, conv.posts),
        ('單位', ['代碼', '名稱', '顏色', '標籤底色', '文字色', '邊框色', '啟用', '別名'], unit_rows),
        ('節慶檔期', ['開始', '結束', '名稱', '類型', '來源'], conv.events),
        ('設定', ['項目', '值'], settings),
        ('待確認', ['來源', '貼文ID', '原文', '原因'], conv.review),
    ])
    for a in conv.ads:
        a['更新者'] = ''
        a['更新時間'] = ''
    write_book(os.path.join(outdir, '廣告資料.xlsx'), [
        ('廣告', ['貼文ID', '金額', '投放天數', '投放狀態', '廣告備註', '來源', '更新者', '更新時間'], conv.ads),
    ])

    by_year = Counter(p['日期'][:4] for p in conv.posts)
    print('貼文：', len(conv.posts), dict(sorted(by_year.items())))
    print('狀態：', dict(Counter(p['狀態'] for p in conv.posts)))
    print('單位：', dict(Counter(u for p in conv.posts for u in p['單位'].split(',') if u).most_common()))
    print('平台：', dict(Counter(p['平台'] for p in conv.posts)))
    print('廣告：', len(conv.ads), '則，金額合計', sum(a['金額'] or 0 for a in conv.ads))
    print('節慶檔期：', len(conv.events))
    print('待確認：', len(conv.review), dict(Counter(r['原因'] for r in conv.review)))
    for k, v in conv.stats.items():
        print(k + '：', v)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
