#!/usr/bin/env python3
"""TOKYO PULSE お試し版のイベント写し(tokyo/try/events.js)を作り直す。
公開フィードを取得し、今日から14日分の東京中心部のイベントだけを残す。
公開前に毎回実行する:  python3 tools/tokyo_snapshot.py
"""
import json, datetime, urllib.request, pathlib
FEED = 'https://raw.githubusercontent.com/qrbathbomb-sketch/tokyo-pulse-feed/main/events.json'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'tokyo/try/events.js'
KEEP = ['id','title','description','category','startsAt','endsAt','seriesStartsAt','seriesEndsAt','venueName','area','address','latitude','longitude','priceType','priceText','officialUrl','sourceName','popularity','scale','locationPrecision','isDemo','feasibility','interest','social','isEvergreenExperience','pinRequired']

def p(s): return datetime.datetime.fromisoformat(s.replace('Z', '+00:00'))

d = json.load(urllib.request.urlopen(urllib.request.Request(FEED, headers={'User-Agent': 'snapshot-script'}), timeout=30))
JST = datetime.timezone(datetime.timedelta(hours=9))
now = datetime.datetime.now(JST)
start = now.replace(hour=0, minute=0, second=0, microsecond=0)
end = start + datetime.timedelta(days=14)
out = []
for e in d['events']:
    try: s, en = p(e['startsAt']), p(e['endsAt'])
    except Exception: continue
    if e.get('isDemo'): continue
    if not e.get('isEvergreenExperience') and en < start: continue
    if s > end: continue
    if not (139.6 <= e.get('longitude', 0) <= 139.86 and 35.54 <= e.get('latitude', 0) <= 35.82): continue
    x = {k: e[k] for k in KEEP if k in e}
    x['description'] = (x.get('description') or '')[:160]
    out.append(x)
snap = {'generatedAt': d['generatedAt'], 'snapshotAt': now.isoformat(), 'attributions': d.get('attributions', []), 'sources': d.get('sources', []), 'events': out}
s = json.dumps(snap, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
OUT.write_text('/* TOKYO PULSEのイベント（' + now.strftime('%Y-%m-%d') + ' 時点の写し。読み込めないときに使う） */\nwindow.TP_SNAPSHOT=' + s + ';\n')
last = max((p(e['startsAt']) for e in out), default=None)
print(f"{len(out)} events, feed generatedAt {d['generatedAt']}, latest start {last}, {OUT.stat().st_size//1024}KB")
