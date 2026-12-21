#!/usr/bin/env python3
"""抓臺中市民間藝文活動，排除文化部藝文網上已有的，輸出 arts-taichung/events.json。

來源：
  - 文化部藝文活動開放資料（cloud.culture.tw）：只用來比對重複
  - Accupass 活動通：用多組關鍵字搜尋臺中活動
  - iNDIEVOX：所有節目，留下在臺中演出的
  - arts-taichung/urls.txt：手動加入的活動網址（讀網頁裡的 schema.org Event 資料）

每次執行會沿用上一次的 events.json，只抓新的活動詳細頁，舊活動保留到隔年年底
（通訊員申報期限是隔年 1/20 前）。

用法：python scripts/sync_taichung_arts.py [--offline]
  --offline  不連網，只用現有資料重新套用規則（調整規則後用）
"""
from __future__ import annotations

import argparse
import html as htmllib
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta, timezone
from difflib import SequenceMatcher
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from taichung_rules import classify, is_taichung, norm, title_key  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "arts-taichung"
EVENTS_FILE = OUT_DIR / "events.json"
MOC_FILE = OUT_DIR / "moc_taichung.json"
URLS_FILE = OUT_DIR / "urls.txt"
REPORTED_FILE = OUT_DIR / "reported.json"  # 藝文網後台匯出的已提報活動（scripts/import_reported.py 產生）

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36"
TZ = timezone(timedelta(hours=8))
TODAY = datetime.now(TZ).date()
KEEP_FROM = date(TODAY.year - 1, 1, 1)  # 保留去年起的活動

ACCUPASS_KEYWORDS = [
    "台中", "臺中", "台中 展覽", "台中 音樂會", "台中 演唱", "台中 戲劇", "台中 劇場",
    "台中 舞蹈", "台中 講座", "台中 藝術", "台中 工作坊", "台中 電影", "台中 文學", "台中 導覽",
]

errors: list[str] = []


def log(*a):
    print(*a, flush=True)


def fetch(url: str, headers: dict | None = None, tries: int = 3) -> str:
    h = {"User-Agent": UA, "Accept-Language": "zh-TW,zh;q=0.9"}
    h.update(headers or {})
    last = None
    for i in range(tries):
        try:
            req = urllib.request.Request(url, headers=h)
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read().decode("utf-8", "replace")
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(2 * (i + 1))
    raise RuntimeError(f"{url}: {last}")


def text_of(html: str) -> str:
    t = re.sub(r"<script.*?</script>|<style.*?</style>", " ", html, flags=re.S | re.I)
    t = re.sub(r"<br\s*/?>|</p>|</div>|</li>", "\n", t, flags=re.I)
    t = htmllib.unescape(re.sub(r"<[^>]+>", " ", t))
    t = re.sub(r"[ \t\r\f\v]+", " ", t)
    return re.sub(r"\n\s*\n+", "\n", t).strip()


def jsonld_events(html: str) -> list[dict]:
    out = []
    for m in re.finditer(r'<script[^>]+application/ld\+json[^>]*>(.*?)</script>', html, re.S | re.I):
        try:
            data = json.loads(m.group(1).strip())
        except json.JSONDecodeError:
            continue
        stack = data if isinstance(data, list) else [data]
        while stack:
            d = stack.pop()
            if isinstance(d, dict):
                t = d.get("@type")
                if t == "Event" or (isinstance(t, str) and t.endswith("Event")) or (isinstance(t, list) and "Event" in t):
                    out.append(d)
                if "@graph" in d:
                    stack.extend(d["@graph"])
    return out


def iso_date(s: str | None) -> str:
    if not s:
        return ""
    m = re.search(r"(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})", s)
    return f"{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}" if m else ""


def from_jsonld(d: dict) -> dict:
    loc = d.get("location") or {}
    if isinstance(loc, list):
        loc = loc[0] if loc else {}
    addr = loc.get("address") if isinstance(loc, dict) else ""
    if isinstance(addr, dict):
        addr = " ".join(str(addr.get(k, "")) for k in ("addressRegion", "addressLocality", "streetAddress"))
    org = d.get("organizer") or {}
    if isinstance(org, list):
        org = org[0] if org else {}
    offers = d.get("offers") or {}
    if isinstance(offers, list):
        offers = offers[0] if offers else {}
    price = ""
    if isinstance(offers, dict) and offers.get("price") is not None:
        price = "免費" if str(offers.get("price")) in ("0", "0.0") else f"{offers.get('price')} 元起"
    online = "Online" in str(d.get("eventAttendanceMode", ""))
    return {
        "title": norm(d.get("name")).strip(),
        "start": iso_date(d.get("startDate")),
        "end": iso_date(d.get("endDate") or d.get("startDate")),
        "venue": norm(loc.get("name") if isinstance(loc, dict) else "").strip(),
        "address": norm(addr or "").strip() or ("線上活動" if online else ""),
        "organizer": norm(org.get("name") if isinstance(org, dict) else str(org)).strip(),
        "description": norm(d.get("description"))[:3000],
        "price": price,
        "image": d.get("image") if isinstance(d.get("image"), str) else "",
    }


# ── 文化部開放資料 ─────────────────────────────────────────
def sync_moc(offline: bool) -> dict:
    old = json.loads(MOC_FILE.read_text("utf-8")) if MOC_FILE.exists() else {"events": {}}
    events = old.get("events", {})
    if not offline:
        try:
            raw = fetch("https://cloud.culture.tw/frontsite/trans/SearchShowAction.do?method=doFindTypeJ&category=all")
            data = json.loads(raw)
            n = 0
            for e in data:
                shows = e.get("showInfo") or []
                if not any(is_taichung(s.get("location") or "", s.get("locationName") or "") for s in shows):
                    continue
                n += 1
                events[e["UID"]] = {
                    "title": e.get("title", ""),
                    "start": iso_date(e.get("startDate")),
                    "end": iso_date(e.get("endDate")),
                    "venue": (shows[0].get("locationName") if shows else "") or "",
                    "organizer": "、".join(e.get("masterUnit") or []) or e.get("showUnit", ""),
                    "seen": TODAY.isoformat(),
                }
            log(f"文化部開放資料：全國 {len(data)} 筆，臺中 {n} 筆")
        except Exception as e:  # noqa: BLE001
            errors.append(f"文化部開放資料讀取失敗：{e}")
            log(errors[-1])
    events = {k: v for k, v in events.items() if (v.get("end") or "9999") >= KEEP_FROM.isoformat()}
    MOC_FILE.write_text(json.dumps({"updated": TODAY.isoformat(), "events": events}, ensure_ascii=False, indent=1), "utf-8")
    return events


# ── Accupass ──────────────────────────────────────────────
def accupass(known: dict) -> list[dict]:
    found: dict[str, dict] = {}
    for kw in ACCUPASS_KEYWORDS:
        url = "https://www.accupass.com/search?q=" + urllib.parse.quote(kw)
        try:
            h = fetch(url)
        except Exception as e:  # noqa: BLE001
            errors.append(f"Accupass 搜尋「{kw}」失敗：{e}")
            continue
        chunks = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)', h, re.S)
        s = "".join(json.loads('"' + c + '"') for c in chunks)
        for m in re.finditer(r'\{"eventIdNumber":"(\d+)".*?"isAD":(?:true|false)[^}]*\}', s):
            try:
                o = json.loads(m.group(0))
            except json.JSONDecodeError:
                continue
            if o.get("isExternalLink"):
                continue
            loc = o.get("location") or ""
            if "Taichung" not in loc and not re.search(r"台中|臺中", o.get("name", "")):
                continue
            found[o["eventIdNumber"]] = o
        time.sleep(1)
    log(f"Accupass：搜尋到臺中活動 {len(found)} 筆")
    out = []
    for eid, o in found.items():
        key = f"accupass:{eid}"
        url = f"https://www.accupass.com/event/{eid}"
        if key in known:
            out.append(known[key])
            continue
        ev = {"id": key, "source": "Accupass", "url": url, "title": o.get("name", ""),
              "start": iso_date(o.get("startDateTime")), "end": iso_date(o.get("endDateTime")),
              "image": o.get("photoUrl", "")}
        try:
            d = jsonld_events(fetch(url))
            if d:
                ev.update({k: v for k, v in from_jsonld(d[0]).items() if v})
        except Exception as e:  # noqa: BLE001
            errors.append(f"Accupass 活動頁 {url} 讀取失敗：{e}")
        ev["fetched"] = TODAY.isoformat()
        out.append(ev)
        time.sleep(0.7)
    return out


# ── iNDIEVOX ──────────────────────────────────────────────
def indievox(known: dict) -> list[dict]:
    start = urllib.parse.quote(TODAY.strftime("%Y/%m/%d"))
    urls: dict[str, str] = {}
    try:
        h = fetch(f"https://www.indievox.com/activity/list?type=card&startDate={start}&endDate=")
        pages = [h]
        for off in range(1, 40):
            more = fetch(f"https://www.indievox.com/activity/get-more-game-list?type=card&offset={off}&startDate={start}&endDate=",
                         {"X-Requested-With": "XMLHttpRequest", "Referer": "https://www.indievox.com/activity/list"})
            if "activity/detail/" not in more:
                break
            pages.append(more)
            time.sleep(0.5)
        for p in pages:
            for m in re.finditer(r'href="(https://www\.indievox\.com/activity/detail/([0-9a-z_]+))".*?alt="([^"]*)"', p, re.S):
                urls[m.group(2)] = m.group(1)
    except Exception as e:  # noqa: BLE001
        errors.append(f"iNDIEVOX 節目列表讀取失敗：{e}")
        return []
    log(f"iNDIEVOX：節目 {len(urls)} 筆")
    out = []
    for iid, url in urls.items():
        key = f"indievox:{iid}"
        if key in known:
            out.append(known[key])
            continue
        try:
            t = text_of(fetch(url))
        except Exception as e:  # noqa: BLE001
            errors.append(f"iNDIEVOX 活動頁 {url} 讀取失敗：{e}")
            continue
        time.sleep(0.5)

        def grab(label):
            m = re.search(label + r"\s*[:：]\s*([^\n]+?)(?=\s+(?:演出|活動|票價|售票|主辦|演出者)\S{0,4}\s*[:：]|\n|$)", t)
            return m.group(1).strip() if m else ""
        place = grab(r"(?:演出|活動)地點")
        when = grab(r"(?:演出|活動)日期(?:及時間)?")
        title_m = re.search(r"^(.*?)\s*\|\s*iNDIEVOX", t)
        title = title_m.group(1).strip() if title_m else ""
        venue, addr = place, ""
        pm = re.match(r"(.*?)[（(](.*?)[)）]", place)
        if pm:
            venue, addr = pm.group(1).strip(), pm.group(2).strip()
        dates = re.findall(r"\d{4}/\d{1,2}/\d{1,2}", when)
        desc_start = t.find("節目介紹")
        ev = {
            "id": key, "source": "iNDIEVOX", "url": url, "title": title,
            "start": iso_date(dates[0]) if dates else "", "end": iso_date(dates[-1]) if dates else "",
            "venue": venue, "address": addr or place,
            "organizer": grab(r"主辦(?:單位)?"),
            "performer": grab(r"演出者"),
            "price": grab(r"票價")[:120],
            "description": t[desc_start:desc_start + 3000] if desc_start >= 0 else "",
            "fetched": TODAY.isoformat(),
        }
        out.append(ev)
    def in_taichung(e):
        t = e.get("title", "")
        if re.search(r"(臺北|台北|高雄|臺南|台南|新竹|桃園|嘉義|花蓮|宜蘭|彰化|屏東)(場|站|午場|晚場)", t):
            return False
        return is_taichung(e.get("address", ""), e.get("venue", "")) or bool(re.search(r"台中|臺中|Taichung", t, re.I))
    # iNDIEVOX 有些頁面沒寫地址：看不出在臺中就不收，避免混進外縣市場次
    return [e for e in out if in_taichung(e)]


# ── 手動加入的網址 ─────────────────────────────────────────
def manual_urls(known: dict) -> list[dict]:
    if not URLS_FILE.exists():
        return []
    out = []
    for line in URLS_FILE.read_text("utf-8").splitlines():
        url = line.split("#", 1)[0].strip()
        if not url.startswith("http"):
            continue
        key = "url:" + url
        if key in known:
            out.append(known[key])
            continue
        ev = {"id": key, "source": "手動網址", "url": url, "title": "", "fetched": TODAY.isoformat()}
        if "facebook.com" in url or "fb.me" in url or "instagram.com" in url:
            ev["title"] = url
            ev["note"] = "Facebook／Instagram 頁面程式讀不到，請到查詢頁面用「手動新增」補上活動資料"
            out.append(ev)
            continue
        try:
            h = fetch(url)
            d = jsonld_events(h)
            if d:
                ev.update({k: v for k, v in from_jsonld(d[0]).items() if v})
            else:
                og = dict(re.findall(r'<meta[^>]+property="og:(title|description|image)"[^>]+content="([^"]*)"', h))
                ev["title"] = htmllib.unescape(og.get("title", "")) or url
                ev["description"] = htmllib.unescape(og.get("description", ""))
                ev["image"] = og.get("image", "")
                ev["note"] = "網頁沒有結構化活動資料，日期、地點請自行確認"
        except Exception as e:  # noqa: BLE001
            errors.append(f"手動網址 {url} 讀取失敗：{e}")
            ev["title"] = url
        out.append(ev)
        time.sleep(0.5)
    return out


# ── 比對文化部藝文網 ───────────────────────────────────────
def overlap(a1, a2, b1, b2) -> bool:
    if not (a1 and b1):
        return True
    return (a1 <= (b2 or b1)) and (b1 <= (a2 or a1))


def is_same(m: dict | None) -> bool:
    return bool(m and m.get("level") == "same")


def match_moc(ev: dict, moc: dict, keys: list) -> dict | None:
    k = title_key(ev.get("title", ""))
    if len(k) < 4:
        return None
    best = None
    for uid, mk, m in keys:
        if not mk:
            continue
        if not overlap(ev.get("start"), ev.get("end"), m.get("start"), m.get("end")):
            continue
        if mk == k:
            score = 1.0
        elif (len(k) >= 6 and k in mk) or (len(mk) >= 6 and mk in k):
            score = 0.9
        else:
            score = SequenceMatcher(None, k, mk).ratio()
        if score < 0.6:
            continue
        if not best or score > best["score"]:
            best = {"uid": uid, "title": m["title"], "start": m.get("start"), "venue": m.get("venue"), "score": round(score, 2)}
    if not best:
        return None
    same_day = best["start"] and best["start"] == ev.get("start")
    best["level"] = "same" if best["score"] >= 0.85 or (same_day and best["score"] >= 0.75) else "maybe"
    return best if best["score"] >= 0.7 else None


# ── 待登錄清單 ────────────────────────────────────────────
LIST_MD = OUT_DIR / "list.md"
LIST_CSV = OUT_DIR / "list.csv"
PAGE_URL = "https://patricia9819.github.io/Cultural-big-events/arts-taichung/"


def md_cell(v) -> str:
    return str(v or "").replace("|", "／").replace("\n", " ").strip()


def write_lists(events: list[dict], updated: str):
    """輸出還沒在藝文網上的活動清單（符合＋待確認、還沒結束），新發現的標 🆕。

    有設定環境變數 NEW_LIST_FILE 時，另外把「今天新發現」的清單寫到那個檔案（給 GitHub Issue 通知用）。
    """
    new_since = (TODAY - timedelta(days=6)).isoformat()
    todo = [e for e in events
            if e["status"] in ("符合", "待確認")
            and not is_same(e.get("moc")) and not is_same(e.get("reported"))
            and (e.get("end") or e.get("start") or "9999") >= TODAY.isoformat()]
    todo.sort(key=lambda e: (e["status"] != "符合", e.get("start") or "9999"))

    def table(rows):
        lines = ["| | 判斷 | 日期 | 活動名稱 | 場地 | 主辦單位 | 類別 | 備註 |", "|---|---|---|---|---|---|---|---|"]
        for e in rows:
            date_s = e.get("start") or "未註明"
            if e.get("end") and e["end"] != e.get("start"):
                date_s += f"～{e['end'][5:]}"
            note = "；".join(e.get("reasons") or [])
            if e.get("moc"):
                note = f"藝文網可能已有「{e['moc']['title']}」；" + note
            if e.get("reported"):
                note = f"已提報清單中可能有「{e['reported']['title']}」；" + note
            lines.append("| {} | {} | {} | [{}]({}) | {} | {} | {} | {} |".format(
                "🆕" if (e.get("first_seen") or "") >= new_since else "", e["status"], date_s,
                md_cell(e.get("title")), e.get("url", ""), md_cell(e.get("venue") or e.get("address")),
                md_cell(e.get("organizer")), md_cell(e.get("category") or e.get("type")), md_cell(note)[:200]))
        return "\n".join(lines)

    n_ok = sum(e["status"] == "符合" for e in todo)
    n_new = sum((e.get("first_seen") or "") >= new_since for e in todo)
    md = [
        "# 臺中民間藝文活動：藝文網還沒有的活動清單", "",
        f"更新時間：{updated}　·　共 {len(todo)} 筆（符合 {n_ok}、待確認 {len(todo) - n_ok}），其中 🆕 最近 7 天新發現 {n_new} 筆", "",
        f"可篩選、標記處理狀態的版本：{PAGE_URL}", "",
        "「符合」是沒發現問題；「待確認」的理由寫在備註欄。關鍵字判斷有誤差，申報前請點進活動頁確認。", "",
        table(todo) if todo else "目前沒有。", "",
    ]
    LIST_MD.write_text("\n".join(md), "utf-8")

    import csv
    with LIST_CSV.open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["新發現", "判斷", "活動名稱", "開始日期", "結束日期", "場地", "地址", "主辦單位", "費用", "票價",
                    "活動型態", "活動類別", "來源", "網址", "判斷理由", "藝文網相似活動", "已提報相似活動"])
        for e in todo:
            w.writerow(["🆕" if (e.get("first_seen") or "") >= new_since else "", e["status"], e.get("title"), e.get("start"),
                        e.get("end"), e.get("venue"), e.get("address"), e.get("organizer"), e.get("fee"), e.get("price"),
                        e.get("type"), e.get("category"), e.get("source"), e.get("url"), "；".join(e.get("reasons") or []),
                        (e.get("moc") or {}).get("title", ""), (e.get("reported") or {}).get("title", "")])

    import os
    nf = os.environ.get("NEW_LIST_FILE")
    if nf:
        today_new = [e for e in todo if e.get("first_seen") == TODAY.isoformat()]
        body = ""
        if today_new:
            body = "\n".join([
                f"今天新發現 {len(today_new)} 筆藝文網還沒有的臺中民間藝文活動。", "",
                table(today_new[:80]), "" if len(today_new) <= 80 else f"（還有 {len(today_new) - 80} 筆，請看完整清單）",
                f"完整清單：[list.md](https://github.com/patricia9819/Cultural-big-events/blob/main/arts-taichung/list.md)　·　查詢頁面：{PAGE_URL}", "",
                "（這則是自動通知，看完可以直接關閉。）",
            ])
        Path(nf).write_text(body, "utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--offline", action="store_true")
    args = ap.parse_args()
    OUT_DIR.mkdir(exist_ok=True)

    old = json.loads(EVENTS_FILE.read_text("utf-8")) if EVENTS_FILE.exists() else {"events": []}
    known = {e["id"]: {k: v for k, v in e.items() if k not in ("status", "reasons", "type", "category", "fee", "age", "moc", "reported")}
             for e in old.get("events", [])}

    moc = sync_moc(args.offline)
    fresh: list[dict] = []
    if not args.offline:
        for name, fn in (("Accupass", accupass), ("iNDIEVOX", indievox), ("手動網址", manual_urls)):
            try:
                fresh += fn(known)
            except Exception as e:  # noqa: BLE001
                errors.append(f"{name} 失敗：{e}")
                log(errors[-1])

    merged = dict(known)
    for e in fresh:
        merged[e["id"]] = e
    keys = [(uid, title_key(m["title"]), m) for uid, m in moc.items()]
    reported = json.loads(REPORTED_FILE.read_text("utf-8")) if REPORTED_FILE.exists() else {"events": []}
    rep_map = {str(i): m for i, m in enumerate(reported["events"])}
    rep_keys = [(i, title_key(m["title"]), m) for i, m in rep_map.items()]

    events = []
    for e in merged.values():
        if (e.get("end") or e.get("start") or "9999") < KEEP_FROM.isoformat():
            continue
        e.setdefault("first_seen", TODAY.isoformat())
        e.update(classify(e))
        e["moc"] = match_moc(e, moc, keys)
        e["reported"] = match_moc(e, rep_map, rep_keys)
        events.append(e)
    events.sort(key=lambda e: (e.get("start") or "9999", e.get("title", "")))

    counts = {}
    for e in events:
        s = ("已提報過" if is_same(e.get("reported")) else
             "已在藝文網" if is_same(e.get("moc")) else e["status"])
        counts[s] = counts.get(s, 0) + 1
    out = {
        "updated": datetime.now(TZ).strftime("%Y-%m-%d %H:%M"),
        "moc_count": len(moc),
        "reported_count": len(reported["events"]),
        "reported_range": reported.get("range", []),
        "counts": counts,
        "errors": errors,
        "events": events,
    }
    EVENTS_FILE.write_text(json.dumps(out, ensure_ascii=False, indent=1), "utf-8")
    write_lists(events, out["updated"])
    log(f"完成：{len(events)} 筆，{counts}")
    for er in errors:
        log("  ⚠", er)


if __name__ == "__main__":
    main()
