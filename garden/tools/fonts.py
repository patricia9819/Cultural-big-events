#!/usr/bin/env python3
"""把遊戲用到的字從 Huninn（粉圓）抽成一個小字型檔 fonts/huninn.woff2。

字型是 Google Fonts 上的「Huninn」（SIL OFL 1.1），先取得再執行：
  npm pack @fontsource/huninn            （解壓縮後會有 package/files）
  pip install fonttools brotli
  python3 tools/fonts.py <package/files 所在的資料夾>
改了介面文字後要重跑一次，否則新出現的字會用系統字型顯示。
"""
import glob, os, re, sys, tempfile
from fontTools import merge, subset
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = sys.argv[1]


def used():
    s = set(map(chr, range(0x20, 0x7F))) | set("·×－—–‐…‧・，。、；：？！「」『』（）《》〈〉％＋℃°～“”‘’　①②③④⑤零〇一二三四五六七八九十百千年月日時分秒星期上下午")
    for p in glob.glob(ROOT + "/src/**/*.js", recursive=True) + [ROOT + "/index.html"]:
        s |= set(re.sub(r"(?m)(^|\s)//.*$", "", open(p, encoding="utf8").read()))  # 註解裡的字不用
    return {ord(c) for c in s if ord(c) >= 0x20}


# Huninn 沒有收的字：用同一套字型裡別的字的部件拼出來。(左邊取自, 第幾個輪廓, x 範圍), (右邊取自, …)
COMPOSE = {"耬": (("耕", [0], (55, 420), (44, 388)), ("縷", [0, 2, 3, 4, 5, 6, 7, 10], (351, 946), (374, 950)))}


def compose(font, want, find):
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    done = set()
    for ch, parts in COMPOSE.items():
        if ord(ch) not in want or ord(ch) in font.getBestCmap():
            continue
        pen = TTGlyphPen(None)
        for ref, pick, (a0, a1), (b0, b1) in parts:
            f, name = find(ord(ref))
            co, ends, flags = f["glyf"][name].getCoordinates(f["glyf"])
            start = 0
            for k, e in enumerate(ends):
                pts = [(round(b0 + (x - a0) * (b1 - b0) / (a1 - a0)), y) for x, y in co[start:e + 1]]
                fl = flags[start:e + 1]
                start = e + 1
                if k not in pick:
                    continue
                n = len(pts)
                on = next(i for i in range(n) if fl[i] & 1)
                pen.moveTo(pts[on])
                off = []
                for j in range(1, n + 1):
                    q, o = pts[(on + j) % n], fl[(on + j) % n] & 1
                    if not o:
                        off.append(q)
                    elif off:
                        pen.qCurveTo(*off, q)
                        off = []
                    else:
                        pen.lineTo(q)
                pen.closePath()
        name = "uni%04X" % ord(ch)
        g, order = pen.glyph(), font.getGlyphOrder()
        font["glyf"][name] = g
        font.setGlyphOrder([n for n in order if n != name] + [name])
        font["glyf"].glyphOrder = font.getGlyphOrder()
        g.recalcBounds(font["glyf"])
        font["hmtx"][name] = (font["head"].unitsPerEm, g.xMin)
        for t in font["cmap"].tables:
            if t.isUnicode():
                t.cmap[ord(ch)] = name
        done.add(ord(ch))
    return done


def options():
    o = subset.Options()
    o.layout_features = ["kern", "mark", "mkmk", "ccmp", "locl", "liga"]
    o.hinting = False
    o.notdef_outline = True
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    o.drop_tables += ["GSUB", "GPOS", "GDEF", "BASE", "vhea", "vmtx", "VORG", "STAT", "DSIG", "meta", "gasp"]
    return o


# Google Fonts 把中文字型切成一百多份，先各自抽字再合併成一個檔
def build(pattern, out, want):
    parts, left, tmp = [], set(want), tempfile.mkdtemp()
    for f in sorted(glob.glob(pattern, recursive=True)):
        font = TTFont(f)
        hit = left & set(font.getBestCmap() or {})
        if not hit:
            continue
        s = subset.Subsetter(options())
        s.populate(unicodes=hit)
        s.subset(font)
        font.flavor = None
        p = os.path.join(tmp, "%03d.ttf" % len(parts))
        font.save(p)
        parts.append(p)
        left -= hit
    font = TTFont(parts[0]) if len(parts) == 1 else merge.Merger().merge(parts)
    whole = [TTFont(f) for f in sorted(glob.glob(pattern, recursive=True))]
    left -= compose(font, want, lambda c: next((f, f.getBestCmap()[c]) for f in whole if c in f.getBestCmap()))
    font.flavor = "woff2"
    font.save(out)
    miss = "".join(chr(c) for c in sorted(left) if c > 0x7F)
    print(os.path.basename(out), len(font.getBestCmap()), "字", round(os.path.getsize(out) / 1024), "KB", "缺：" + miss if miss else "沒有缺字")


os.makedirs(ROOT + "/fonts", exist_ok=True)
build(os.path.join(src, "**/huninn-*-400-normal.woff2"), ROOT + "/fonts/huninn.woff2", used())
