#!/usr/bin/env python3
"""Собирает кандидатов в мероприятия -> data/inbox.json (во «входящие», в календарь сами не попадают).
Для каждого источника — свой адаптер (структурные данные надёжнее общего парсера ссылок).
Запуск: python3 scripts/fetch_sources.py [id_источника ...]   (id — из data/sources.json)"""
import os, json, re, sys, html, datetime, urllib.request
from html.parser import HTMLParser
from urllib.parse import urljoin

TODAY = datetime.date.today()
MON = {m: i + 1 for i, m in enumerate("января февраля марта апреля мая июня июля августа сентября октября ноября декабря".split())}
MON_N = {m: i + 1 for i, m in enumerate("январь февраль март апрель май июнь июль август сентябрь октябрь ноябрь декабрь".split())}
KW = re.compile(r"конференц|конкурс|форум|олимпиад|симпозиум|чтения|круглый стол|хакатон|чемпионат|школа молодых|conference|call for papers|symposium", re.I)

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (nso-calendar fetcher)"})
    return urllib.request.urlopen(req, timeout=25).read().decode("utf-8", "replace")

def strip(s): return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", s or "")).split())
def mk(d, m, y):
    try: return datetime.date(int(y), m, int(d)).isoformat()
    except Exception: return None
def mon(w): return MON.get(w or "") or MON_N.get(w or "")
def ru_dates(text):
    """'25-26 февраля 2027', '5 февраля 2027', '14 — 16 Октября 2027' -> (start, end)"""
    t = text.lower().replace("—", "-").replace("–", "-")
    m = re.search(r"(\d{1,2})\s*(?:([а-я]+)\s*)?-\s*(\d{1,2})\s+([а-я]+)\s+(20\d\d)", t)
    if m:
        m2 = mon(m.group(4)); m1 = mon(m.group(2)) or m2
        if m2: return mk(m.group(1), m1, m.group(5)), mk(m.group(3), m2, m.group(5))
    m = re.search(r"(\d{1,2})\s+([а-я]+)\s+(20\d\d)", t)
    if m and mon(m.group(2)):
        d = mk(m.group(1), mon(m.group(2)), m.group(3)); return d, d
    return None, None
def cand(source, title, url, **kw):
    return dict(source=source, title=title.strip()[:260], url=url, org=kw.get("org", ""), city=kw.get("city", ""), start=kw.get("start"), end=kw.get("end"),
                deadline=kw.get("deadline"), format=kw.get("format", ""), topics=kw.get("topics", []), fetchedAt=TODAY.isoformat())

# conferences-hub.com: структурированный data.js (сам агрегирует ~20 вузов)
def a_hub(src):
    s = get("https://conferences-hub.com/data.js")
    j = json.loads(s[s.index("{"): s.rstrip().rstrip(";").rindex("}") + 1])
    out = []
    for c in j["conferences"]:
        if c.get("status") not in (None, "open"): continue
        link = c.get("official_url") or (c["sources"][0]["url"] if c.get("sources") else "")
        out.append(cand(src["id"], c["title"], link, org=c.get("organizer") or "", city=c.get("location") or "", start=c.get("event_start"), end=c.get("event_end"),
                        deadline=c.get("submission_deadline"), format=c.get("format") or "", topics=c.get("disciplines") or []))
    return out

# confhub.ru: карточки событий, постраничная подгрузка (?page=N)
def a_confhub(src, pages=6):
    out, seen = [], set()
    for p in range(1, pages + 1):
        h = get(src["url"] + f"&page={p}")
        new = [c for c in re.findall(r'<article class="event-card" data-id="(\d+)">(.*?)</article>', h, re.S) if c[0] not in seen]
        if not new: break
        for id_, body in new:
            seen.add(id_)
            g = lambda pat: strip((re.search(pat, body, re.S) or [0, ""])[1])
            st, en = ru_dates(g(r'event-card__date[^>]*>(.*?)</p>'))
            out.append(cand(src["id"], g(r'event-card__link[^>]*>(.*?)</a>'), f"https://confhub.ru/rus/event/{id_}/", org=g(r'itemprop="org">(.*?)</span>'),
                            city=g(r'itemprop="addressLocality">(.*?)</span>'), start=st, end=en, deadline=ru_dates(g(r'event-card__regdate[^>]*>(.*?)</span>'))[0]))
    return out

# sibupk.su: информационные письма, блоки разделены <hr>
def a_sibupk(src):
    h = get(src["url"]); body = h[h.find("<h1>Конференции</h1>"):]
    out = []
    for blk in re.split(r"<hr\s*/?>", body):
        ps = [p for p in (strip(x) for x in re.findall(r"<p>(.*?)</p>", blk, re.S)) if p]
        if len(ps) < 2 or not KW.search(ps[0]): continue
        st, en = ru_dates(ps[0])
        if not st: continue
        title = re.sub(r"^[\d\s\-–—а-яА-Я]*?20\d\d\s*г?\.?\s*", "", ps[0], count=1) or ps[0]
        link = re.search(r'href="([^"]+)"', blk)
        dl = next((ru_dates(p)[0] for p in ps if re.search(r"срок|заявк", p, re.I) and ru_dates(p)[0]), None)
        out.append(cand(src["id"], title, urljoin(src["url"], link.group(1)) if link else src["url"], org=ps[1], start=st, end=en, deadline=dl))
    return out

# запасной парсер ссылок для остальных сайтов
class _P(HTMLParser):
    def __init__(s): super().__init__(); s.links = []; s.cur = None
    def handle_starttag(s, t, a):
        if t == "a" and dict(a).get("href"): s.cur = [dict(a)["href"], ""]
    def handle_data(s, d):
        if s.cur is not None: s.cur[1] += d
    def handle_endtag(s, t):
        if t == "a" and s.cur: s.links.append((s.cur[0], " ".join(s.cur[1].split()))); s.cur = None
def a_generic(src):
    p = _P(); p.feed(get(src["url"]))
    return [cand(src["id"], l, urljoin(src["url"], h)) for h, l in p.links if len(l) >= 25 and KW.search(l)]


# ВК: посты собирает scripts/vk_collect.js (стена доступна только после выполнения JS) -> data/vk/<id>.json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from speak import can_speak_text
def a_vk(src):
    f = os.path.join("data", "vk", src["id"] + ".json")
    if not os.path.exists(f): return []
    out = []
    for p in json.load(open(f, encoding="utf-8")):
        t = p["text"]
        if not can_speak_text(t): continue          # только где можно выступить
        st, en = ru_dates(t)
        dl = None
        m = re.search(r"(?:регистраци\w*|заявк\w*|приём\w*|прием\w*|тезис\w*)[^.]{0,40}?до\s+(\d{1,2})\s+([а-я]+)(?:\s+(20\d\d))?", t, re.I)
        if m and mon(m.group(2).lower()):
            mo = mon(m.group(2).lower()); y = int(m.group(3) or TODAY.year)
            dl = mk(m.group(1), mo, y)
            if dl and dl < TODAY.isoformat() and not m.group(3) and mo <= 6: dl = mk(m.group(1), mo, y + 1)
        title = re.split(r"[.!?]\s", t, 1)[0][:140]
        out.append(cand(src["id"], title, p["url"], org=src["name"].replace(" — ВК", ""), start=st, end=en, deadline=dl))
    return out
ADAPTERS = {"hub": a_hub, "confhub": a_confhub, "sibupk": a_sibupk}
ADAPTERS.update({k: a_vk for k in ["vk-finuniversity","vk-nso-ff","vk-sno-ranepa","vk-nsomeo","vk-molsoz","vk-sno-vshga","vk-nso-finuniversity","vk-sno-reu"]})
def norm(s): return re.sub(r"[^а-яa-z0-9]", "", (s or "").lower())[:40]

def main():
    only = set(sys.argv[1:])
    srcs = [s for s in json.load(open("data/sources.json", encoding="utf-8")) if s["url"] and s["status"] == "работает" and (not only or s["id"] in only)]
    ev = json.load(open("data/events.json", encoding="utf-8"))["events"]
    known_t = {norm(e["title"]) for e in ev}; known_u = {e["url"] for e in ev if e["url"]}
    inbox, seen = [], set()
    for s in srcs:
        try: items = ADAPTERS.get(s["id"], a_generic)(s)
        except Exception as ex: print("✗", s["id"], ex); continue
        n = 0
        for c in items:
            if c["start"] and c["deadline"]:   # защита от неверно распознанного года
                dd = (datetime.date.fromisoformat(c["start"]) - datetime.date.fromisoformat(c["deadline"])).days
                if dd < 0 or dd > 300: c["deadline"] = None
            alive = c["end"] or c["start"] or c["deadline"]
            if alive and alive < TODAY.isoformat() and not (c["deadline"] and c["deadline"] >= TODAY.isoformat()): continue
            if not c["source"].startswith("vk-") and not can_speak_text(c["title"]) and not re.search(r"конференц|форум|чтени|симпозиум|круглый стол|секци", c["title"], re.I): continue
            k = norm(c["title"])
            if not k or k in known_t or c["url"] in known_u or k in seen: continue
            seen.add(k); inbox.append(c); n += 1
        print("✓", s["id"], f"найдено {len(items)}, новых {n}", "" if s["id"] in ADAPTERS else "(общий парсер)")
    inbox.sort(key=lambda c: c["deadline"] or c["start"] or "9999")
    json.dump({"fetchedAt": datetime.datetime.now().isoformat(timespec="seconds"), "items": inbox}, open("data/inbox.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("во входящих:", len(inbox))
main()
