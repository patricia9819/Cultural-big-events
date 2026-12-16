#!/usr/bin/env python3
"""紙旅帳本 → 旅帖：把帳本匯出的旅行帳整理成 ledger.json（放在私人的 travel-data 專案）

用法（由 Claude 在對話裡執行；資料只寫進私人 repo，不進這個公開專案）：
  1. 用 claude-artifacts 的 db_list（as_file）各匯出一次：
       data/users/<uid>/profile/trips 和 data/users/<uid>/profile/tx
  2. （平常用紙旅帳本的「同步到旅帖」＋旅帖的「貼上更新」即可；這個工具是備用）
  python3 -I ledger_export.py <trips 匯出檔> <tx 匯出檔> <輸出 ledger.json> [我的名字]
     （給了名字，帳本裡的「我」就會顯示成這個名字）
  3. 把 ledger.json commit 到 travel-data 的 main，旅帖下次同步就會讀到
只保留有旅伴的旅行裡和旅伴分帳的項目；只有自己的消費、日常開銷都不會帶過去。
"""
import json, sys, time

def rows(path):
    out = []
    for line in open(path, encoding='utf-8'):
        i = line.find('{')
        if i < 0: continue
        try: out.append(json.loads(line[i:]))
        except ValueError: pass
    return [r.get('data') or {} for r in out]

def shared(x):
    """只帶和旅伴分帳的項目：別人付的、有分給別人的、朋友還款"""
    if x.get('type') == 'income':
        return (x.get('repay') or {}).get('from') not in (None, '', 'me')
    sp = x.get('split') or {}
    return (sp.get('payer') or 'me') != 'me' or any(i != 'me' for i in sp.get('among') or [])

def main(trips_path, tx_path, out_path, me=''):
    trips = [{k: t.get(k) for k in ('id', 'name', 'place', 'start', 'end', 'currency', 'budget', 'members')} for t in rows(trips_path) if t.get('id') and any(m.get('id') != 'me' for m in t.get('members') or [])]
    ids = {t['id'] for t in trips}
    keep = ('id', 'tripId', 'type', 'date', 'amount', 'currency', 'twd', 'merchant', 'category', 'pay', 'via', 'note', 'split', 'repay')
    tx = [{k: x.get(k) for k in keep if x.get(k) not in (None, '')} for x in rows(tx_path) if x.get('tripId') in ids and shared(x)]
    tx.sort(key=lambda x: (x.get('date', ''), x.get('id', '')))
    if me:  # 帳本裡的「我」在旅帖顯示成這個名字，旅伴才看得懂
        for t in trips:
            for m in t.get('members') or []:
                if m.get('id') == 'me': m['name'] = me
    data = {'app': 'paper-ledger', 'version': 1, 'exported': time.strftime('%Y-%m-%dT%H:%M:%S%z'), 'trips': trips, 'tx': tx}
    if me: data['me'] = me
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(f'{len(trips)} 趟旅行・{len(tx)} 筆帳 → {out_path}')

if __name__ == '__main__':
    main(*sys.argv[1:5])
