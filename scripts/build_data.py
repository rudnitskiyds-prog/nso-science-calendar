#!/usr/bin/env python3
"""Склеивает два исходных календаря в единый data/events.json (+ data/events.js).
Запуск: python3 scripts/build_data.py <Science_Radar.html> <Конференции.html>"""
import re, json, sys, datetime

RADAR, CONF = sys.argv[1], sys.argv[2]
MS = {"янв":1,"фев":2,"мар":3,"апр":4,"мая":5,"май":5,"июн":6,"июл":7,"авг":8,"сен":9,"окт":10,"ноя":11,"дек":12}

def load(path, pat):
    return json.loads(re.search(pat, open(path, encoding="utf-8").read(), re.S).group(1))

A = load(RADAR, r'id="data" type="application/json">(.*?)</script>')
B = load(CONF, r'type="application/json" id="snapshot">(.*?)</script>')
A_EV, B_EV = A["events"], B["events"]

def norm(s): return re.sub(r"[^а-яa-z0-9]", "", (s or "").lower())[:40]
def dom(u):
    m = re.search(r"//([^/]+)(/[^?#]*)?", u or "")
    return (m.group(1) + (m.group(2) or "")).rstrip("/") if m else ""

def kind_of(title, hint=None):
    t = title.lower()
    if hint == "Кейс-чемпионат": return "contest"
    if re.search(r"конкурс|олимпиад|чемпионат|хакатон|кейс", t): return "contest"
    if "форум" in t: return "forum"
    if re.search(r"круглый стол|круглого стола", t): return "round"
    if hint == "Конкурс": return "contest"
    return "conf"

TOPIC_A = {"Экономика":"econ","Финансы":"econ","Менеджмент":"mgmt","Государственное управление":"gov",
 "Социология":"soc","Демография":"soc","Общественные науки":"soc","Статистика":"econ","Энергетика":"econ",
 "Политология":"pol","Международные отношения":"pol","Право":"law"}
def topics_a(ts):
    out = []
    for t in ts or []:
        k = TOPIC_A.get(t, "hum")
        if k not in out: out.append(k)
    return out or ["multi"]

FMT_A = {"Офлайн":"offline","Онлайн":"remote","Гибрид":"hybrid","Не уточнён":"unknown"}
FMT_B = {"remote":"remote","online":"hybrid","absent":"absent","offline":"offline","unknown":"unknown"}

def parse_when(when, ref_year=None):
    """'27–30 окт', '1 окт – 15 дек', '13–16 апр 2027' -> (start, end) ISO либо (None, None)"""
    if not when: return None, None
    w = when.lower().replace("—", "–").replace("-", "–")
    def year_for(m, y):
        if y: return int(y)
        return 2026 if m >= 7 else 2027
    toks = re.findall(r"(\d{1,2})\s*([а-я]{3})?[а-я]*(?:\s+(20\d\d))?", w)
    parts = re.split(r"\s*–\s*", w)
    try:
        pr = []
        for p in parts:
            m = re.search(r"(\d{1,2})(?:\s*([а-я]{3})[а-я]*)?(?:\s+(20\d\d))?", p.strip())
            if not m: return None, None
            pr.append(m.groups())
        mon_last = next((MS.get(g[1]) for g in reversed(pr) if g[1] and MS.get(g[1])), None)
        yr_last = next((g[2] for g in reversed(pr) if g[2]), None)
        if not mon_last: return None, None
        res = []
        for i, (d, mo, y) in enumerate(pr):
            mm = MS.get(mo) if mo else mon_last
            yy = year_for(mm, y or yr_last)
            res.append(datetime.date(yy, mm, int(d)).isoformat())
        return res[0], res[-1]
    except Exception:
        return None, None

events = {}
# --- B: основная масса (230) ---
for b in B_EV:
    s, e = parse_when(b.get("when"))
    ev = dict(id=b["id"], title=b["t"], org=b.get("org") or "", city=b.get("city") or "",
        kind=kind_of(b["t"]), topics=[b["tp"]], format=FMT_B.get(b["f"], "unknown"),
        deadline=b["dl"], deadlineApprox=bool(b.get("dlApprox")), start=s, end=e, whenLabel=b.get("when") or "",
        level=b.get("lvl") or "", eligibility=b.get("el") or "check", fee=b.get("fee") or "unk", award=b.get("aw") or "unk",
        url=b.get("url") or "", regUrl=None, theses=None, note=b.get("note") or "", verified=None, checkedAt=None,
        flags=[f for f, k in (("donbass","donbass"),("fa","fa"),("star","star")) if b.get(k)],
        added=b.get("added"), sources=["conf"])
    events[ev["id"]] = ev

bt = {norm(e["title"]): k for k, e in events.items()}
bu = {dom(e["url"]): k for k, e in events.items() if e["url"]}

# --- A: радар (56), 9 пересекаются ---
def elig_a(t):
    t = (t or "").lower()
    if "бакалавр" in t or "студент" in t: return "yes"
    return "check"
for a in A_EV:
    k = bt.get(norm(a["title"])) or (bu.get(dom(a["url"])) if a["url"] else None)
    note = a.get("notes") or ""
    if k:   # обогащаем
        e = events[k]
        e["sources"].append("radar")
        e["verified"] = a.get("verified"); e["checkedAt"] = a.get("checkedAt")
        e["regUrl"] = a.get("registrationUrl")
        if a.get("theses") and a["theses"] not in ("Не указано",): e["theses"] = a["theses"]
        if a.get("startDate"): e["start"], e["end"] = a["startDate"], a.get("endDate") or a["startDate"]
        if a.get("eligibility") and not a["eligibility"].startswith("См."): e["eligText"] = a["eligibility"]
        if note and "Импортировано" not in note[:20]: e["radarNote"] = note
        continue
    wl = a.get("dateLabel") or ""
    if re.match(r"\d{4}-\d\d-\d\d", wl): wl = ""
    ev = dict(id=a["id"], title=a["title"], org=a.get("organizer") if a.get("organizer") != "Уточняется" else "",
        city=a.get("city") if a.get("city") != "Не уточнён" else "", kind=kind_of(a["title"], a.get("type")),
        topics=topics_a(a.get("topics")), format=FMT_A.get(a.get("format"), "unknown"),
        deadline=a.get("deadline"), deadlineApprox=False, start=a.get("startDate"), end=a.get("endDate") or a.get("startDate"),
        whenLabel=wl, level="", eligibility=elig_a(a.get("eligibility")), fee="unk", award="unk",
        url=a.get("url") or "", regUrl=a.get("registrationUrl"), theses=a.get("theses") if a.get("theses") != "Не указано" else None,
        note="", radarNote=note, eligText=a.get("eligibility") if not (a.get("eligibility") or "").startswith("См.") else "",
        verified=a.get("verified"), checkedAt=a.get("checkedAt"), flags=[], added=None, sources=["radar"])
    events[ev["id"]] = ev

out = sorted(events.values(), key=lambda e: (e["deadline"] or "9999", e["title"]))
# 'radarNote' — длинные журналы проверок: оставляем последние 2 предложения как «Последняя проверка»
for e in out:
    rn = e.pop("radarNote", "")
    if rn:
        sents = re.split(r"(?<=[.!?])\s+", rn.strip())
        chk = [s for s in sents if s.startswith("Проверка")]
        e["check"] = (chk[-1] if chk else sents[-1])[:400]
    e.setdefault("eligText", "")
import sys, os; sys.path.insert(0, os.path.dirname(__file__))
from speak import can_speak
for e in out: e["speak"] = can_speak(e)
meta = dict(updatedAt=B.get("updatedAt"), radarRun=A.get("meta", {}).get("lastRun"), total=len(out))
doc = dict(meta=meta, events=out)
json.dump(doc, open("data/events.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
open("data/events.js", "w", encoding="utf-8").write("window.__DATA__=" + json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + ";\n")
nd = sum(1 for e in out if e["start"])
print("total", len(out), "with start date", nd, "upcoming deadlines", sum(1 for e in out if e["deadline"] and e["deadline"] >= "2026-12-11"))
