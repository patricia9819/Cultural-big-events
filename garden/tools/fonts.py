#!/usr/bin/env python3
"""把介面用到的字抽成小字型檔。

先取得開源字型（SIL OFL 1.1），再執行：
  npm pack @fontsource/lxgw-wenkai-tc @fontsource/noto-serif-tc @fontsource/cormorant-garamond
  （各自解壓縮到同一個資料夾底下）
  pip install fonttools brotli
  python3 tools/fonts.py <放字型套件的資料夾>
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


def options():
    o = subset.Options()
    o.layout_features = ["kern", "mark", "mkmk", "ccmp", "locl", "liga", "lnum", "pnum"]
    o.hinting = False
    o.notdef_outline = True
    o.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    o.drop_tables += ["GSUB", "GPOS", "GDEF", "BASE", "vhea", "vmtx", "VORG", "STAT", "DSIG", "meta", "gasp"]
    return o


def build(pattern, out, want, keep_layout=False):
    files, parts, left = sorted(glob.glob(pattern)), [], set(want)
    tmp = tempfile.mkdtemp()
    for f in files:
        font = TTFont(f)
        hit = left & set(font.getBestCmap() or {})
        if not hit:
            continue
        o = options()
        if keep_layout:
            o.drop_tables = [t for t in o.drop_tables if t not in ("GSUB", "GPOS", "GDEF")]
        s = subset.Subsetter(o)
        s.populate(unicodes=hit)
        s.subset(font)
        font.flavor = None
        p = os.path.join(tmp, "%03d.ttf" % len(parts))
        font.save(p)
        parts.append(p)
        left -= hit
    font = TTFont(parts[0]) if len(parts) == 1 else merge.Merger().merge(parts)
    font.flavor = "woff2"
    font.save(out)
    miss = "".join(chr(c) for c in sorted(left) if c > 0x7F)
    print(os.path.basename(out), len(font.getBestCmap()), "字", round(os.path.getsize(out) / 1024), "KB", "缺：" + miss if miss else "")


want = used()
os.makedirs(ROOT + "/fonts", exist_ok=True)
build(src + "/*lxgw-wenkai-tc*/package/files/*-400-normal.woff2", ROOT + "/fonts/kai.woff2", want)
build(src + "/*noto-serif-tc*/package/files/*-600-normal.woff2", ROOT + "/fonts/serif.woff2", want)
latin = {c for c in want if c < 0x250 or 0x2000 <= c < 0x2100}
build(src + "/*cormorant-garamond*/package/files/cormorant-garamond-latin-500-normal.woff2", ROOT + "/fonts/latin.woff2", latin, True)
build(src + "/*cormorant-garamond*/package/files/cormorant-garamond-latin-500-italic.woff2", ROOT + "/fonts/latin-i.woff2", latin, True)
