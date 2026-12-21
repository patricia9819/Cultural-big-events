#!/usr/bin/env python3
"""把藝文網後台匯出的「辦理活動報表明細」Excel 轉成比對用的 arts-taichung/reported.json。

只保留比對需要的欄位（活動名稱、地點、起迄日期），不保留申報人員、活動代號、審核狀態，
因為這個 repo 是公開的。同一個活動重複匯入會合併，不會重複。

用法：python scripts/import_reported.py 報表明細.xlsx [更多檔案.xlsx ...]
需要 openpyxl：pip install openpyxl
"""
from __future__ import annotations

import json
import sys
from datetime import datetime
from pathlib import Path

import openpyxl

OUT = Path(__file__).resolve().parent.parent / "arts-taichung" / "reported.json"


def d(v) -> str:
    if isinstance(v, datetime):
        return v.strftime("%Y-%m-%d")
    return str(v or "")[:10]


def main(paths: list[str]):
    data = json.loads(OUT.read_text("utf-8")) if OUT.exists() else {"events": []}
    seen = {(e["title"], e["start"], e["end"]) for e in data["events"]}
    added = 0
    for p in paths:
        wb = openpyxl.load_workbook(p, read_only=True)
        rows = wb.active.iter_rows(values_only=True)
        head = [str(h or "").strip() for h in next(rows)]
        col = {name: head.index(name) for name in ("活動名稱", "地點名稱", "活動地點(會員申報)", "活動展演起日", "活動展演迄日")}
        for r in rows:
            title = str(r[col["活動名稱"]] or "").strip()
            if not title:
                continue
            venue = str(r[col["地點名稱"]] or "").replace("=", "").strip()
            place = str(r[col["活動地點(會員申報)"]] or "").strip()
            e = {"title": title, "start": d(r[col["活動展演起日"]]), "end": d(r[col["活動展演迄日"]]),
                 "venue": " ".join(x for x in (venue, place) if x and x != "None")}
            k = (e["title"], e["start"], e["end"])
            if k in seen:
                continue
            seen.add(k)
            data["events"].append(e)
            added += 1
    data["events"].sort(key=lambda e: (e["start"], e["title"]))
    data["updated"] = datetime.now().strftime("%Y-%m-%d")
    data["range"] = [data["events"][0]["start"], max(e["end"] for e in data["events"])] if data["events"] else []
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print(f"新增 {added} 筆，共 {len(data['events'])} 筆，活動期間 {data['range']}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1:])
