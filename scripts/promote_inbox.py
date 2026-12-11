"""Переносит подходящие находки из data/inbox.json в календарь (data/events.json + events.js).
Берутся только конференции/форумы/чтения/круглые столы с будущим сроком приёма и датой проведения.
Запуск: python3 scripts/promote_inbox.py [--dry]"""
import json, re, sys, os, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speak import can_speak
TODAY = datetime.date.today().isoformat()
NAME = re.compile(r"конференц|форум|чтени|симпозиум|круглый стол", re.I)
SKIP = re.compile(r"биотехн|переработк|педагог|специальное образован|инженерн|биохим|психолог|энерг|африк|горизонты науки|археолог|агро|памяти почетного|образован|методическ|проектировани|^XXI Сорокинские чтения$", re.I)
TOPICS = [("econ", r"эконом|финанс|цифров|бухгалт|налог|банк|инвест|рынк"), ("mgmt", r"менеджмент|управлен|предприним"), ("law", r"право|правов|юрид|уголов|суд|законодат|преступ"),
          ("pol", r"политик|международн\w+ отношен|геополит"), ("soc", r"социал|социолог|общество|культур|человек"), ("hum", r"истор|философ|язык|гуманит|образован")]
def slug(t):
    tr = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюя", "a b v g d e e zh z i y k l m n o p r s t u f h c ch sh sch _ y _ e yu ya".split()))
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", "".join(tr.get(ch, ch) for ch in t.lower())))[:60].strip("-")
def convert(c):
    t = re.sub(r"\s+", " ", c["title"]).strip()
    kind = "forum" if re.search(r"форум", t, re.I) else "round" if re.search(r"круглый стол", t, re.I) else "conf"
    topics = [k for k, r in TOPICS if re.search(r, t, re.I)] or ["multi"]
    level = "Международная" if re.search(r"междунар", t, re.I) else "Всероссийская" if re.search(r"всероссий|национальн", t, re.I) else "Не указан"
    fmt = "remote" if re.search(r"онлайн", t, re.I) else "unknown"
    s, e = c["start"], c.get("end") or c["start"]
    d1 = datetime.date.fromisoformat(s); wl = f"{d1.day}" + (f"–{datetime.date.fromisoformat(e).day}" if e != s else "") + " " + ["янв","фев","мар","апр","мая","июн","июл","авг","сен","окт","ноя","дек"][d1.month - 1]
    return dict(id=slug(t), title=t, org=c.get("org", ""), city="", kind=kind, topics=topics[:3], format=fmt, deadline=c["deadline"], deadlineApprox=False, start=s, end=e,
                whenLabel=wl, level=level, eligibility="check", fee="unk", award="unk", url=c["url"], regUrl=None, theses=None,
                note="Найдено автоматически в рассылке. Условия участия, оргвзнос и правила для бакалавров сверьте по информационному письму.",
                verified=None, checkedAt=None, flags=[], added=TODAY, sources=[c["source"]], eligText="", speak=can_speak(dict(title=t, kind=kind)))
def main():
    dry = "--dry" in sys.argv
    doc = json.load(open("data/events.json", encoding="utf-8")); ev = doc["events"]
    inbox = json.load(open("data/inbox.json", encoding="utf-8"))
    ids = {e["id"] for e in ev}; norm = lambda s: re.sub(r"[^а-яa-z0-9]", "", s.lower())[:40]; known = {norm(e["title"]) for e in ev}
    add, rest = [], []
    for c in inbox["items"]:
        ok = (c.get("deadline") and c["deadline"] >= TODAY and c.get("start") and c["start"] >= TODAY and NAME.search(c["title"]) and not SKIP.search(c["title"]) and norm(c["title"]) not in known)
        if not ok: rest.append(c); continue
        e = convert(c); n = 2; base = e["id"]
        while e["id"] in ids: e["id"] = f"{base}-{n}"; n += 1
        ids.add(e["id"]); known.add(norm(c["title"])); add.append(e)
    for e in add: print("+", e["deadline"], e["start"], e["title"][:90])
    print("добавлено:", len(add), "осталось во входящих:", len(rest))
    if dry: return
    ev.extend(add); doc["meta"]["total"] = len(ev); doc["meta"]["updatedAt"] = TODAY
    json.dump(doc, open("data/events.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open("data/events.js", "w", encoding="utf-8").write("window.__DATA__=" + json.dumps(doc, ensure_ascii=False, separators=(",", ":")) + ";\n")
    inbox["items"] = rest; json.dump(inbox, open("data/inbox.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
main()
