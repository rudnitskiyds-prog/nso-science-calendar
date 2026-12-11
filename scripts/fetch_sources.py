#!/usr/bin/env python3
"""Собирает кандидатов в мероприятия с источников из data/sources.json -> data/inbox.json.
Это «входящие»: записи НЕ попадают в календарь сами, их нужно проверить и перенести.
Запуск: python3 scripts/fetch_sources.py [id_источника ...]"""
import json, re, sys, urllib.request, datetime
from html.parser import HTMLParser
from urllib.parse import urljoin

KW = re.compile(r"конференц|конкурс|форум|олимпиад|симпозиум|чтения|круглый стол|хакатон|чемпионат|школа молодых|conference|call for papers|symposium", re.I)
DATE = re.compile(r"\b(\d{1,2})[.](\d{1,2})[.](20\d\d)\b|\b(\d{1,2})\s+(января|февраля|марта|апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря)(?:\s+(20\d\d))?", re.I)
MON = {m: i + 1 for i, m in enumerate("января февраля марта апреля мая июня июля августа сентября октября ноября декабря".split())}

class P(HTMLParser):
    def __init__(s): super().__init__(); s.links = []; s.cur = None; s.text = []
    def handle_starttag(s, t, a):
        if t == "a" and dict(a).get("href"): s.cur = [dict(a)["href"], ""]
    def handle_data(s, d):
        s.text.append(d)
        if s.cur is not None: s.cur[1] += d
    def handle_endtag(s, t):
        if t == "a" and s.cur: s.links.append((s.cur[0], " ".join(s.cur[1].split()), len("".join(s.text)))); s.cur = None

def dates_near(text, pos, span=220):
    chunk = text[max(0, pos - span): pos + span]
    out = []
    for m in DATE.finditer(chunk):
        try:
            if m.group(1): d = datetime.date(int(m.group(3)), int(m.group(2)), int(m.group(1)))
            else: d = datetime.date(int(m.group(6) or datetime.date.today().year), MON[m.group(5).lower()], int(m.group(4)))
            out.append(d.isoformat())
        except Exception: pass
    return sorted(set(out))

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (nso-calendar fetcher)"})
    return urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "replace")

def main():
    only = set(sys.argv[1:])
    srcs = [s for s in json.load(open("data/sources.json", encoding="utf-8")) if s["url"] and s["status"] == "работает" and (not only or s["id"] in only)]
    known = {e["url"] for e in json.load(open("data/events.json", encoding="utf-8"))["events"] if e["url"]}
    inbox, seen = [], set()
    for s in srcs:
        try: html = fetch(s["url"])
        except Exception as ex: print("✗", s["id"], ex); continue
        p = P(); p.feed(html); text = "".join(p.text); n = 0
        for href, label, pos in p.links:
            url = urljoin(s["url"], href)
            if len(label) < 25 or not KW.search(label) or url in known or url in seen: continue
            seen.add(url); n += 1
            inbox.append({"title": label[:220], "url": url, "source": s["id"], "datesNearby": dates_near(text, pos), "fetchedAt": datetime.date.today().isoformat()})
        print("✓", s["id"], n)
    json.dump({"fetchedAt": datetime.datetime.now().isoformat(timespec="seconds"), "items": inbox}, open("data/inbox.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("кандидатов:", len(inbox))
main()
