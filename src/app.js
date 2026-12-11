/* НСО · Научный календарь — приложение без зависимостей и без сборки. */
(() => {
"use strict";
const DATA = window.__DATA__;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const MONTHS_G = ["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"];
const MONTHS = ["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"];
const MSHORT = ["янв","фев","мар","апр","мая","июн","июл","авг","сен","окт","ноя","дек"];
const L = {
  topic:{econ:"Экономика и финансы",mgmt:"Менеджмент",gov:"Госуправление",soc:"Социология и общество",pol:"Политология и МО",law:"Право",hum:"Гуманитарные науки",multi:"Многопрофильные"},
  kind:{conf:"Конференция",contest:"Конкурс",forum:"Форум",round:"Круглый стол"},
  fmt:{remote:"Только онлайн",hybrid:"Можно онлайн",absent:"Очно или заочно",offline:"Только очно",unknown:"Формат не указан"},
  fee:{free:"Бесплатно",talk:"Доклад бесплатно, статья платно",unk:"Оргвзнос — уточнить"},
  aw:{both:"Сертификат и диплом",cert:"Сертификат",dipl:"Диплом лучшим",prize:"Призы",unk:"—"},
  el:{yes:"Да",cond:"С научным руководителем",check:"Уточнить у оргкомитета"},
  status:{want:"В планах",prep:"Пишу",sent:"Отправлено",done:"Участвовал"}
};
const STEPS = [["abstract","Подготовить тезисы / статью"],["advisor","Согласовать с научным руководителем"],["form","Заполнить заявку"],["fee","Проверить оргвзнос и условия"],["sent","Отправить и сохранить подтверждение"]];
const RESULTS = ["Участник","Сертификат участника","Диплом I степени","Диплом II степени","Диплом III степени","Лауреат","Победитель","Благодарность / спецприз"];
const VIEWS = [
  {id:"feed",name:"Главная",icon:"M4 6h16M4 12h16M4 18h10"},
  {id:"opps",name:"Возможности",icon:"M12 3l2.4 5 5.6.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8l5.6-.8z"},
  {id:"calendar",name:"Календарь",icon:"M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 2v4M16 2v4"},
  {id:"me",name:"Подбор",icon:"m12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"},
  {id:"tracker",name:"Заявки",icon:"M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z"},
  {id:"portfolio",name:"Достижения",icon:"M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 6V4h6v2M3 13h18"},
  {id:"sources",name:"Источники",icon:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"}
];
const ic = d => `<svg class="i" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const I = {
  globe:ic("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"),
  pin:ic("M12 21s7-6 7-11.5a7 7 0 1 0-14 0C5 15 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"),
  coin:ic("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 12h6"),
  award:ic("M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 13.5 7 21l5-2.5 5 2.5-1.5-7.5"),
  cap:ic("M2 9l10-5 10 5-10 5zM6 11.5V16c1.5 2 10.5 2 12 0v-4.5"),
  bm:ic("M6 4h12v17l-6-4-6 4z"),
  x:ic("M6 6l12 12M18 6 6 18"),
  left:ic("m15 6-6 6 6 6"),right:ic("m9 6 6 6-6 6"),
  ext:ic("M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"),
  cal:ic("M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 2v4M16 2v4"),
  link:ic("M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"),
  copy:ic("M9 9h10v11H9zM5 15V4h10"),
  sun:ic("M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"),
  moon:ic("M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"),
  check:ic("m5 12 5 5 9-10")
};

/* ───── хранилище ───── */
const ls = (k, d) => { try { const v = localStorage.getItem("nsoc-" + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem("nsoc-" + k, JSON.stringify(v)); } catch {} };
let tracker = ls("tracker", {});            // id -> want|prep|sent|done
let notes = ls("notes", {});                // id -> text
let steps = ls("steps", {});                // id -> {abstract:true,...}
let results = ls("results", {});            // id -> {res,pub,talk}
let custom = ls("custom", []);              // свои участия вне базы
let profile = ls("profile", {name:"",uni:"",course:"3",advisor:"",topic:""});
const ui = Object.assign({view:"feed",scope:"all",topic:"",kind:"",format:"",sort:"deadline",chips:{}}, ls("ui", {}));
ui.chips = ui.chips || {};
if (!ls("scope-all-v1", false)) { ui.scope = "all"; lsSet("scope-all-v1", true); }
const saveUI = () => lsSet("ui", {scope:ui.scope,topic:ui.topic,kind:ui.kind,format:ui.format,sort:ui.sort,chips:ui.chips});

/* ───── даты и подготовка данных ───── */
const day0 = d => { const x = new Date(d); x.setHours(0,0,0,0); return x; };
const TODAY = day0(new Date());
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const pd = s => s ? new Date(s + "T00:00:00") : null;
const diff = d => Math.round((d - TODAY) / 864e5);
const plural = (n, a, b, c) => { n = Math.abs(n) % 100; const m = n % 10; if (n > 10 && n < 20) return c; if (m > 1 && m < 5) return b; return m === 1 ? a : c; };
const fmtD = s => { const d = pd(s); return d ? `${d.getDate()} ${MONTHS_G[d.getMonth()]}` : ""; };
const fmtDY = s => { const d = pd(s); return d ? `${d.getDate()} ${MONTHS_G[d.getMonth()]} ${d.getFullYear()}` : ""; };
const cdText = n => n < 0 ? `прошёл ${-n} ${plural(-n,"день","дня","дней")} назад` : n === 0 ? "сегодня" : n === 1 ? "завтра" : `через ${n} ${plural(n,"день","дня","дней")}`;
const cdShort = n => n < 0 ? "прошёл" : n === 0 ? "сегодня" : n === 1 ? "завтра" : `${n} ${plural(n,"день","дня","дней")}`;
const latestAdded = DATA.events.reduce((m, e) => e.added && e.added > m ? e.added : m, "");

const EV = DATA.events.map(e => {
  const dl = pd(e.deadline), st = pd(e.start), en = pd(e.end || e.start);
  const left = dl ? diff(dl) : null;
  const o = Object.assign({}, e, {dl, st, en, left,
    open: left != null && left >= 0,
    upcoming: (en && diff(en) >= 0) || (left != null && left >= 0),
    fit: e.eligibility === "yes" || e.eligibility === "cond" || /студент|бакалавр/i.test(e.eligText || ""),
    isNew: !!e.added && e.added === latestAdded && !!latestAdded});
  o.hay = [e.title, e.org, e.city, e.level, L.topic[e.topics[0]], e.note].join(" ").toLowerCase();
  return o;
});
const byId = id => EV.find(e => e.id === id);

/* ───── подбор по теме (локально, без отправки данных) ───── */
const STOP = new Set("анализ влияние развитие роль проблемы современные условиях россии российской исследование оценка особенности системы вопросы подходы".split(" "));
let matches = {};
function computeMatches() {
  matches = {};
  const words = ((profile.topic || "").toLowerCase().match(/[а-яёa-z]{4,}/g) || []).filter(w => !STOP.has(w));
  const stems = [...new Set(words.map(w => w.slice(0, Math.max(4, w.length - 2))))];
  if (!stems.length) return;
  EV.forEach(x => {
    const hit = stems.filter(s => x.hay.includes(s));
    if (hit.length >= Math.min(2, stems.length)) {
      let score = 45 + hit.length * 14;
      if (x.fit) score += 6; if (x.open) score += 5; if (x.fee === "free") score += 3;
      matches[x.id] = {score: Math.min(97, score), why: "Совпадают слова: " + hit.slice(0, 4).map(s => s + "…").join(", ")};
    }
  });
}

/* ───── фильтры ───── */
const CHIPS = [["fit","Подходят бакалаврам"],["free","Бесплатно"],["remote","Без поездки"],["award","Диплом / сертификат"],["fa","Финуниверситет"],["isNew","Новые"],["verified","Проверено"]];
function passChip(x, k) {
  switch (k) {
    case "fit": return x.fit;
    case "free": return x.fee === "free";
    case "remote": return x.format === "remote" || x.format === "hybrid";
    case "award": return x.award !== "unk";
    case "fa": return x.flags.includes("fa") || /финансов(ый|ого) университет/i.test(x.org);
    case "isNew": return x.isNew;
    case "verified": return x.verified === true;
  }
  return true;
}
function filtered(opts = {}) {
  const scope = opts.scope ?? ui.scope;
  let a = EV.filter(x => {
    if (scope === "open" && !x.open) return false;
    if (scope === "upcoming" && !x.upcoming) return false;
    if (scope === "past" && x.upcoming) return false;
    if (ui.topic && !x.topics.includes(ui.topic)) return false;
    if (ui.kind && x.kind !== ui.kind) return false;
    if (ui.format === "nogo" && !(x.format === "remote" || x.format === "hybrid")) return false;
    if (ui.format && ui.format !== "nogo" && x.format !== ui.format) return false;
    for (const k of Object.keys(ui.chips)) if (ui.chips[k] && !passChip(x, k)) return false;
    return true;
  });
  const key = ui.sort === "start" ? x => (x.start || x.deadline || "9999") : x => (x.deadline || "9999");
  a.sort((p, q) => key(p).localeCompare(key(q)) || p.title.localeCompare(q.title, "ru"));
  if (scope === "past") a.reverse();
  return a;
}

/* ───── бейджи организаций (монограммы, не настоящие логотипы) ───── */
function initials(org) {
  org = (org || "").replace(/[«»"“”]/g, "").trim();
  if (!org) return "?";
  const acr = org.match(/(?:^|[\s,(])([А-ЯЁA-Z]{2,6})(?=$|[\s,).])/);
  if (acr) return acr[1].slice(0, 4);
  const w = org.split(/[\s,;-]+/).filter(x => /^[А-ЯЁA-Z]/.test(x));
  return ((w[0] || org)[0] + ((w[1] || "")[0] || "")).toUpperCase().slice(0, 3);
}
function orgBadge(org, sm) {
  let h = 0; for (const ch of org || "?") h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return `<span class="org-b${sm ? " sm" : ""}" aria-hidden="true">${esc(initials(org))}</span>`;
}

/* ───── разметка карточек ───── */
function facts(x) {
  const f = [];
  const F = (c, i, t) => f.push(`<span class="fact ${c}">${i}${esc(t)}</span>`);
  if (x.format === "remote") F("good", I.globe, "Только онлайн"); else if (x.format === "hybrid") F("good", I.globe, "Можно онлайн");
  else if (x.format === "absent") F("", I.pin, "Очно или заочно"); else if (x.format === "offline") F("", I.pin, "Очно");
  if (x.fee === "free") F("good", I.coin, "Бесплатно"); else if (x.fee === "talk") F("hold", I.coin, "Статья платно");
  if (x.award !== "unk") F("good", I.award, L.aw[x.award]);
  if (x.eligibility === "cond") F("hold", I.cap, "С научруком"); else if (x.eligibility === "check" && !x.fit) F("bad", I.cap, "Бакалавров уточнить");
  return f.join("");
}
function dateBlock(x) {
  if (!x.dl) return `<div class="dt none"><div class="d">—</div><div class="m">дата</div><div class="l">не указана</div></div>`;
  const cls = x.left < 0 ? "" : x.left <= 3 && !x.deadlineApprox ? "soon" : x.left <= 10 ? "warn" : "";
  return `<div class="dt ${cls}"><div class="d">${x.dl.getDate()}</div><div class="m">${MSHORT[x.dl.getMonth()]}</div><div class="l">${x.deadlineApprox ? "дата проведения" : cdShort(x.left)}</div></div>`;
}
function row(x) {
  const m = matches[x.id], st = tracker[x.id];
  return `<article class="row${x.open ? "" : " past"}" data-open="${esc(x.id)}" tabindex="0" role="button" aria-label="${esc(x.title)}">
    ${dateBlock(x)}${orgBadge(x.org || x.city)}
    <div style="min-width:0"><h3 class="t">${x.isNew ? '<span class="tag new">новое</span>' : ""}${x.kind !== "conf" ? `<span class="tag">${L.kind[x.kind]}</span>` : ""}${esc(x.title)}${m ? `<span class="match" title="${esc(m.why)}">★ ${m.score}%</span>` : ""}</h3>
      <div class="o">${esc([x.org, x.city].filter(Boolean).join(" · ") || "Организатор уточняется")}${x.whenLabel && x.start ? ` · проходит ${esc(x.whenLabel)}` : ""}</div>
      <div class="facts">${facts(x)}</div></div>
    <div class="row-r">${st ? `<span class="st-pill">${L.status[st]}</span>` : "<span></span>"}
      <button class="mark" data-mark="${esc(x.id)}" aria-pressed="${!!st}" aria-label="${st ? "Убрать из заявок" : "Добавить в заявки"}" title="${st ? "В трекере" : "В трекер"}">${I.bm}</button></div>
  </article>`;
}

/* ───── представления ───── */
const view = $("view");
function ringHTML(x, big) {
  if (!x.dl) return `<div class="ring2 none${big ? " big" : ""}"><span>—</span><small>нет даты</small></div>`;
  if (x.left < 0) return `<div class="ring2 past${big ? " big" : ""}"><span>✕</span><small>архив</small></div>`;
  const p = Math.max(8, 100 - Math.min(x.left, 30) / 30 * 100);
  return `<div class="ring2${x.left <= 3 && !x.deadlineApprox ? " hot" : ""}${big ? " big" : ""}" style="--p:${p}"><span>${x.deadlineApprox ? "≈" : ""}${x.left}</span><small>${plural(x.left, "день", "дня", "дней")}</small></div>`;
}
function card2(x) {
  const m = matches[x.id], st = tracker[x.id];
  return `<article class="c2${x.open ? "" : " past"}${x.open && x.left <= 3 && !x.deadlineApprox ? " hot" : ""}" data-open="${esc(x.id)}" tabindex="0" role="button" aria-label="${esc(x.title)}">
    <div class="c2-top">${dateBlock(x)}<div class="c2-meta"><span class="c2-kind">${L.kind[x.kind]}${x.isNew ? " · новое" : ""}</span>
      <span class="c2-date">${x.dl ? (x.deadlineApprox ? "ориентир " : "приём до ") + fmtD(x.deadline) : "срок не указан"}</span></div>
      ${m ? `<span class="match" title="${esc(m.why)}">★ ${m.score}%</span>` : ""}</div>
    <h3 class="c2-t">${esc(x.title)}</h3>
    <div class="o">${esc([x.org, x.city].filter(Boolean).join(" · ") || "Организатор уточняется")}</div>
    ${x.start ? `<div class="c2-when">${I.cal}${esc(x.whenLabel || fmtD(x.start))}</div>` : ""}
    <div class="facts">${facts(x)}</div>
    <div class="c2-foot">${st ? `<span class="st-pill">${L.status[st]}</span>` : "<span></span>"}
      <button class="add${st ? " on" : ""}" data-mark="${esc(x.id)}" aria-pressed="${!!st}">${st ? "✓ В заявках" : "+ В заявки"}</button></div>
  </article>`;
}
let fpOpen = false;
document.addEventListener("toggle", e => { if (e.target.classList && e.target.classList.contains("fpanel")) fpOpen = e.target.open; }, true);
function renderFeed() {
  const open = EV.filter(x => x.open).sort((a, b) => a.left - b.left);
  const next = open.find(x => !x.deadlineApprox) || open[0];
  const list = filtered();
  const groups = [];
  const bucket = x => {
    if (ui.scope === "past") return "Архив";
    if (!x.dl || x.deadlineApprox) return "Без точного срока";
    if (x.left < 0) return "Прошли";
    if (x.left <= 7) return "В ближайшие 7 дней";
    if (x.left <= 30) return "В течение месяца";
    return "Позже";
  };
  list.forEach(x => { const k = bucket(x); let g = groups.find(g => g.k === k); if (!g) { g = {k, items: []}; groups.push(g); } g.items.push(x); });
  const order = ["В ближайшие 7 дней", "В течение месяца", "Позже", "Без точного срока", "Прошли", "Архив"];
  groups.sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k));
  groups.forEach(g => { if (g.k === "Прошли") g.items.reverse(); });
  const cnt = k => EV.filter(x => passChip(x, k) && (ui.scope === "all" || (ui.scope === "open" ? x.open : ui.scope === "upcoming" ? x.upcoming : !x.upcoming))).length;
  const chk = (k, l) => `<label class="ck"><input type="checkbox" data-chip="${k}"${ui.chips[k] ? " checked" : ""}><span>${l}</span><em>${cnt(k)}</em></label>`;
  const rad = (name, v, l, cur, n) => `<label class="ck"><input type="radio" name="${name}" data-${name}="${v}"${cur === v ? " checked" : ""}><span>${l}</span>${n != null ? `<em>${n}</em>` : ""}</label>`;
  const scopeN = s => EV.filter(x => s === "all" || (s === "open" ? x.open : s === "upcoming" ? x.upcoming : !x.upcoming)).length;
  const active = Object.values(ui.chips).filter(Boolean).length + (ui.topic ? 1 : 0) + (ui.kind ? 1 : 0) + (ui.format ? 1 : 0);
  view.innerHTML = `
  <section class="hero3">
    <div class="eyebrow">${TODAY.getDate()} ${MONTHS_G[TODAY.getMonth()]} · ${["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"][TODAY.getDay()]}</div>
    <h1 class="h1">Научный календарь</h1>
    <div class="h1-sub">Финансового факультета</div><i class="dash"></i>
    <div class="hero3-grid">
      <div class="feat-wrap"><h2 class="sec-big">Сейчас:</h2><ul class="feat">
        <li><span class="ico"><svg viewBox="0 0 24 24"><path d="m3 17 6-6 4 4 8-8M15 7h6v6"/></svg></span><p>Открыт приём на <b>${open.length}</b> ${plural(open.length, "площадку", "площадки", "площадок")}</p></li>
        <li><span class="ico"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></span><p>Подберём площадку <a href="#/me">под тему вашей работы</a></p></li>
        <li><span class="ico"><svg viewBox="0 0 24 24"><path d="M12 3a4 4 0 0 0-4 4v4a4 4 0 0 0 8 0V7a4 4 0 0 0-4-4zM5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span><p>Ещё <a href="#/opps">гранты, стипендии и школы</a> на весь учебный год</p></li>
        <li><span class="ico"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg></span><p>В ваших заявках: <b>${Object.keys(tracker).length}</b>${Object.keys(matches).length ? ` · под тему подходит <b>${Object.keys(matches).filter(id => byId(id)?.open).length}</b>` : ""}</p></li>
      </ul></div>
      ${next ? `<aside class="next" aria-label="Ближайший дедлайн"><div class="next-h">Ближайший дедлайн</div>${dateBlock(next)}
        <h2 class="next-t">${esc(next.title)}</h2><div class="o">${esc(next.org || next.city || "")}</div>
        <div class="next-a"><button class="btn pri sm" data-open="${esc(next.id)}">Открыть</button><button class="btn sm" data-mark="${esc(next.id)}">${tracker[next.id] ? "✓ В заявках" : "+ В заявки"}</button></div></aside>` : ""}
    </div>
  </section>
  <div class="feed-layout">
    <details class="fpanel"${innerWidth > 980 || fpOpen ? " open" : ""}><summary>Фильтры${active ? ` <b>${active}</b>` : ""}</summary>
      <div class="fp-g"><h4>Показать</h4>${[["open", "Приём открыт"], ["upcoming", "Скоро пройдут"], ["past", "Архив"], ["all", "Всё"]].map(([v, l]) => rad("scope", v, l, ui.scope, scopeN(v))).join("")}</div>
      <div class="fp-g"><h4>Для кого</h4>${chk("fit", "Для бакалавров")}${chk("fa", "Финансовый университет")}</div>
      <div class="fp-g"><h4>Условия</h4>${chk("free", "Без оргвзноса")}${chk("award", "Есть награда")}${chk("remote", "Дистанционно")}</div>
      <div class="fp-g"><h4>Данные</h4>${chk("isNew", "Недавно добавлены")}${chk("verified", "Проверены")}</div>
      <div class="fp-g"><h4>Направление</h4><select class="sel" id="fTopic" aria-label="Направление"><option value="">Любое</option>${Object.entries(L.topic).map(([k, v]) => `<option value="${k}"${ui.topic === k ? " selected" : ""}>${v}</option>`).join("")}</select>
        <select class="sel" id="fKind" aria-label="Вид"><option value="">Любой вид</option>${Object.entries(L.kind).map(([k, v]) => `<option value="${k}"${ui.kind === k ? " selected" : ""}>${v}</option>`).join("")}</select></div>
      ${active || ui.scope !== "open" ? '<button class="btn sm" id="reset">Сбросить всё</button>' : ""}
    </details>
    <div class="feed-main">
      <div class="toolbar"><div class="count"><b>${list.length}</b> ${plural(list.length, "событие", "события", "событий")}</div>
        <label class="sr" for="fSort">Сортировка</label><select class="sel" id="fSort"><option value="deadline"${ui.sort === "deadline" ? " selected" : ""}>Сначала ближайший срок</option><option value="start"${ui.sort === "start" ? " selected" : ""}>Сначала ближайшее проведение</option></select></div>
      ${list.length ? groups.map(g => `<section class="grp"><h2 class="grp-h">${g.k}<span>${g.items.length}</span></h2><div class="cards">${g.items.map(card2).join("")}</div></section>`).join("")
        : `<div class="empty"><b>Ничего не найдено</b>Снимите часть фильтров или выберите «Всё».<br><br><button class="btn pri" id="reset2">Сбросить</button></div>`}
    </div>
  </div>`;
}

let calM = {y: TODAY.getFullYear(), m: TODAY.getMonth()}, calMode = "all", calSel = iso(TODAY);
function renderCalendar() {
  const list = filtered({scope: "all"});
  const first = new Date(calM.y, calM.m, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
  const cells = [];
  const dls = {}, runs = {};
  list.forEach(x => {
    if (x.deadline && !x.deadlineApprox) (dls[x.deadline] = dls[x.deadline] || []).push(x);
    if (x.st && x.en) for (let d = new Date(x.st); d <= x.en && (x.en - x.st) <= 6 * 864e5; d.setDate(d.getDate() + 1)) (runs[iso(d)] = runs[iso(d)] || []).push(x);
  });
  const show = k => calMode === "all" || calMode === k;
  for (let i = 0; i < 42; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const k = iso(d), D = show("dl") ? dls[k] || [] : [], R = show("ev") ? runs[k] || [] : [];
    const heat = Math.min(3, D.length);
    const pills = [...D.slice(0, 2).map(x => `<span class="pill dl">⏰ ${esc(x.title)}</span>`), ...R.slice(0, Math.max(0, 3 - Math.min(2, D.length))).map(x => `<span class="pill ev">${esc(x.title)}</span>`)];
    const total = D.length + R.length, shown = pills.length;
    cells.push(`<button class="day${d.getMonth() !== calM.m ? " out" : ""}${[0, 6].includes(d.getDay()) ? " we" : ""}${k === iso(TODAY) ? " today" : ""}${k === calSel ? " sel" : ""}${heat ? " h" + heat + "c" : ""}" data-day="${k}" aria-label="${d.getDate()} ${MONTHS_G[d.getMonth()]}: дедлайнов ${D.length}, событий ${R.length}">
      <span class="num">${d.getDate()}</span>${pills.join("")}${total > shown ? `<span class="pill more">+${total - shown}</span>` : ""}
      <span class="dots">${D.slice(0, 3).map(() => '<i class="g"></i>').join("")}${R.slice(0, 3).map(() => "<i></i>").join("")}</span></button>`);
  }
  const sd = pd(calSel), SD = show("dl") ? dls[calSel] || [] : [], SR = show("ev") ? runs[calSel] || [] : [];
  view.innerHTML = `
  <div class="head-row"><div><div class="eyebrow">Календарь</div><h1 class="h1">Дедлайны и события</h1></div>
    <div class="seg" role="group" aria-label="Режим">${[["all","Всё"],["dl","Сроки подачи"],["ev","Проведение"]].map(([v, l]) => `<button data-cmode="${v}" aria-pressed="${calMode === v}">${l}</button>`).join("")}</div></div>
  <div class="cal-wrap"><div class="card cal">
    <div class="cal-h"><button class="btn icon" data-cnav="-1" aria-label="Предыдущий месяц">${I.left}</button><h2>${MONTHS[calM.m]} ${calM.y}</h2><button class="btn icon" data-cnav="1" aria-label="Следующий месяц">${I.right}</button><button class="btn sm" data-cnav="0">Сегодня</button></div>
    <div class="cal-grid">${["Пн","Вт","Ср","Чт","Пт","Сб","Вс"].map(w => `<div class="wd">${w}</div>`).join("")}${cells.join("")}</div>
    <div class="legend"><span><i style="background:var(--gold)"></i>Дедлайн подачи</span><span><i style="background:var(--ink-700)"></i>Проведение</span><span>Золотой фон — день с несколькими дедлайнами</span></div></div>
    <aside class="card dayp" aria-live="polite"><h3>${sd.getDate()} ${MONTHS_G[sd.getMonth()]}</h3><div class="sub">${SD.length} ${plural(SD.length, "дедлайн", "дедлайна", "дедлайнов")} · ${SR.length} ${plural(SR.length, "событие", "события", "событий")}</div>
      ${SD.map(x => mini(x, "dl", "Дедлайн")).join("")}${SR.map(x => mini(x, "ev", "Проходит")).join("")}
      ${!SD.length && !SR.length ? '<div class="hint">В этот день ничего нет. Выберите день с золотой отметкой.</div>' : ""}</aside></div>`;
}
const mini = (x, k, label) => `<button class="mini" data-open="${esc(x.id)}"><span class="k ${k}">${label}</span><b>${esc(x.title)}</b><small>${esc(x.org || x.city || "")}</small></button>`;

function renderMe() {
  const rank = Object.entries(matches).map(([id, m]) => ({x: byId(id), m})).filter(r => r.x).sort((a, b) => (b.x.open - a.x.open) || (b.m.score - a.m.score));
  const openRank = rank.filter(r => r.x.open);
  view.innerHTML = `
  <div class="head-row"><div><div class="eyebrow">Персональный подбор</div><h1 class="h1">Подбор</h1><p class="lead">Напишите тему работы — отсортируем площадки по совпадению. Расчёт идёт в браузере, данные не передаются.</p></div></div>
  <div class="two"><form class="card form" id="profForm">
    <label class="fld">Тема работы<textarea name="topic" placeholder="Например: цифровизация платёжных систем и риски кибермошенничества">${esc(profile.topic)}</textarea></label>
    <label class="fld">ФИО<input name="name" value="${esc(profile.name)}" autocomplete="name" placeholder="Иванов Иван Иванович"></label>
    <label class="fld">Вуз<input name="uni" value="${esc(profile.uni)}" placeholder="Финансовый университет"></label>
    <div style="display:grid;grid-template-columns:90px 1fr;gap:10px"><label class="fld">Курс<select name="course">${[1,2,3,4,5,6].map(c => `<option${String(c) === String(profile.course) ? " selected" : ""}>${c}</option>`).join("")}</select></label>
      <label class="fld">Научный руководитель<input name="advisor" value="${esc(profile.advisor)}" placeholder="к.э.н., доц. Петров П. П."></label></div>
    <button class="btn pri" type="submit">Подобрать</button><div class="hint">ФИО, вуз и руководитель подставляются в черновик заявки.</div></form>
  <div>${!profile.topic ? `<div class="card empty"><b>Пока тема не задана</b>Заполните форму слева — появится рейтинг совпадений.</div>`
    : !rank.length ? `<div class="card empty"><b>Совпадений нет</b>Попробуйте больше ключевых слов: объект, метод, отрасль.</div>`
    : `<div class="count" style="margin-bottom:10px">Нашлось ${rank.length}, из них с открытым приёмом — ${openRank.length}</div><div class="cards">${rank.slice(0, 40).map(r => card2(r.x)).join("")}</div>`}</div></div>`;
}

const COLS = ["want", "prep", "sent", "done"];
function renderTracker() {
  const ids = Object.keys(tracker).filter(id => byId(id));
  const by = s => ids.map(byId).filter(x => tracker[x.id] === s).sort((a, b) => (a.deadline || "9").localeCompare(b.deadline || "9"));
  view.innerHTML = `<div class="head-row"><div><div class="eyebrow">Мои заявки</div><h1 class="h1">Заявки</h1><p class="lead">Передвигайте карточки по этапам. На телефоне этап выбирается в самой карточке.</p></div>
    <div class="count"><b>${ids.length}</b> в работе</div></div>
    ${ids.length ? "" : `<div class="card empty" style="margin-bottom:16px"><b>Заявок пока нет</b>Нажмите «+ В заявки» на любой карточке на <a href="#/feed">главной</a>.</div>`}
    <div class="board">${COLS.map(s => `<section class="col" data-col="${s}"><h3>${L.status[s]}<em>${by(s).length}</em></h3>
      ${by(s).map(x => `<button class="kc" draggable="true" data-open="${esc(x.id)}" data-drag="${esc(x.id)}"><b>${esc(x.title)}</b><small><span class="cd${x.open && x.left <= 3 ? " s" : ""}">${x.dl ? (x.open ? "до " + fmtD(x.deadline) + " · " + cdShort(x.left) : "приём закрыт") : "без даты"}</span><br>${esc(x.org || x.city || "")}</small></button>`).join("")}</section>`).join("")}</div>`;
}

function renderPortfolio() {
  const done = Object.keys(tracker).filter(id => tracker[id] === "done" && byId(id)).map(byId);
  const items = [...done.map(x => ({id: x.id, title: x.title, org: x.org, date: x.deadline, r: results[x.id] || {}, own: false})),
    ...custom.map(c => ({id: c.id, title: c.title, org: c.org, date: c.date, r: c, own: true}))];
  const dipl = items.filter(i => /Диплом|Лауреат|Победитель/.test(i.r.res || "")).length, pubs = items.filter(i => i.r.pub).length;
  view.innerHTML = `<div class="head-row"><div><div class="eyebrow">Научные достижения</div><h1 class="h1">Достижения</h1><p class="lead">Здесь собираются мероприятия с этапом «Участвовал» и ваши записи.</p></div>
    <button class="btn pri" id="addCustom">+ Добавить участие</button></div>
  <div class="kpis"><span><b>${items.length}</b> участий</span><span><b>${dipl}</b> наград</span><span><b>${pubs}</b> публикаций</span><span><b>${Object.values(tracker).filter(v => v === "sent").length}</b> ждут ответа</span></div>
  ${items.length ? items.map(i => `<div class="card pf-item" data-pf="${esc(i.id)}"><div><b>${esc(i.title)}</b><div class="o">${esc(i.org || "")}${i.date ? " · " + fmtDY(i.date) : ""}</div></div>
    <div class="rw"><select data-pfres aria-label="Результат"><option value="">Результат…</option>${RESULTS.map(r => `<option${i.r.res === r ? " selected" : ""}>${r}</option>`).join("")}</select>
    <input data-pftalk placeholder="Тема доклада" value="${esc(i.r.talk || "")}"><input data-pfpub placeholder="Публикация (сборник, DOI)" value="${esc(i.r.pub || "")}">
    ${i.own ? `<button class="btn sm" data-pfdel="${esc(i.id)}">Удалить</button>` : ""}</div></div>`).join("")
    : `<div class="card empty"><b>Пока пусто</b>Отметьте мероприятие статусом «Выступил» или добавьте участие вручную.</div>`}`;
}

let SRC = null, INBOX = null;
async function loadSources() {
  try { SRC = await (await fetch("data/sources.json")).json(); } catch { SRC = []; }
  try { INBOX = await (await fetch("data/inbox.json")).json(); } catch { INBOX = {items: [], fetchedAt: null}; }
  if (ui.view === "sources") render();
}
function renderSources() {
  if (!SRC) { view.innerHTML = '<div class="empty">Загружаю источники…</div>'; loadSources(); return; }
  const items = INBOX.items || [], name = id => SRC.find(x => x.id === id)?.name || id;
  view.innerHTML = `<div class="head-row"><div><div class="eyebrow">Откуда данные</div><h1 class="h1">Источники</h1>
    <p class="lead">Сайты и рассылки, которые мы отслеживаем. Скрипт собирает находки во «входящие» — в календарь они попадают только после проверки.</p></div></div>
  <div class="kpis"><span><b>${SRC.length}</b> источников</span><span><b>${SRC.filter(x => x.status === "работает").length}</b> читаются автоматически</span><span><b>${items.length}</b> находок на проверке</span></div>
  <div class="list">${SRC.map(x => `<div class="card pf-item"><div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap"><span class="src-h">${orgBadge(x.name.replace(/\(.*\)/, ""), true)}<b>${esc(x.name)}</b></span><span class="st-pill">${esc(x.kind)}${x.origin === "новый" ? " · новый" : ""}</span></div>
    <div class="o">${esc(x.scope)}</div><div class="rw" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span class="fact ${x.status === "работает" ? "good" : "hold"}">${esc(x.status)}</span>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">Открыть ↗</a>` : ""}</div></div>`).join("")}</div>
  <div class="month"><h2>Входящие находки</h2><span>${INBOX.fetchedAt ? "собрано " + esc(INBOX.fetchedAt.slice(0, 10)) : ""}</span></div>
  ${items.length ? `<div class="list">${items.slice(0, 60).map(i => `<a class="card pf-item" style="text-decoration:none;color:inherit" href="${esc(i.url)}" target="_blank" rel="noopener noreferrer"><b>${esc(i.title)}</b><div class="o">${esc(name(i.source))}${i.org ? " · " + esc(i.org.slice(0, 90)) : ""}${i.city ? " · " + esc(i.city) : ""}</div><div class="facts">${i.deadline ? `<span class="fact hold">приём до ${fmtD(i.deadline)}</span>` : ""}${i.start ? `<span class="fact">проходит ${fmtD(i.start)}${i.end && i.end !== i.start ? " – " + fmtD(i.end) : ""}</span>` : ""}</div></a>`).join("")}</div>` : '<div class="card empty"><b>Пока пусто</b>Запустите <code>python3 scripts/fetch_sources.py</code>.</div>'}`;
}
function render() {
  const v = ui.view;
  document.title = (VIEWS.find(x => x.id === v)?.name || "") + " · НСО Научный календарь";
  ({sources: renderSources, feed: renderFeed, calendar: renderCalendar, opps: () => renderOpps(), me: renderMe, tracker: renderTracker, portfolio: renderPortfolio}[v] || renderFeed)();
  renderChrome();
}
function renderChrome() {
  const open = EV.filter(x => x.open), hot = open.filter(x => x.left <= 7 && !x.deadlineApprox).length;
  const cnt = {feed: open.length, me: Object.keys(matches).length || "", tracker: Object.keys(tracker).length || "", portfolio: ""};
  $("nav").innerHTML = VIEWS.map(v => `<a href="#/${v.id}" ${ui.view === v.id ? 'aria-current="page"' : ""}>${ic(v.icon)}${v.name}${cnt[v.id] ? `<span class="n${v.id === "feed" && hot ? " hot" : ""}">${cnt[v.id]}</span>` : ""}</a>`).join("");
  $("tabbar").innerHTML = VIEWS.filter(v => v.id !== "sources").map(v => `<a href="#/${v.id}" ${ui.view === v.id ? 'aria-current="page"' : ""}>${ic(v.icon)}${v.name}</a>`).join("");
  $("todayChip").innerHTML = `Сегодня <b>${TODAY.getDate()} ${MONTHS_G[TODAY.getMonth()]}</b>`;
  const up = DATA.meta.updatedAt ? new Date(DATA.meta.updatedAt) : null;
  $("sideCard").innerHTML = `<b>${EV.length} мероприятий</b><br>${open.length} с открытым приёмом.<br>Данные от ${up ? `${up.getDate()} ${MONTHS_G[up.getMonth()]} ${up.getFullYear()}` : "—"}. Сроки сверяйте по ссылке организатора.`;
}

/* ───── карточка мероприятия ───── */
let openId = null, lastFocus = null;
function openDrawer(id) {
  const x = byId(id); if (!x) return;
  lastFocus = document.activeElement; openId = id;
  const st = tracker[id] || "", m = matches[id], stp = steps[id] || {};
  const urgent = x.open && x.left <= 3;
  const trust = x.verified === true ? `<div class="trust ok">${I.check}<div>Проверено по первоисточнику${x.checkedAt ? " · " + fmtDY(x.checkedAt.slice(0, 10)) : ""}.</div></div>`
    : x.verified === false ? `<div class="trust bad">${I.cap}<div><b>Не подтверждено организатором.</b> ${esc(x.check || "Условия и даты нужно уточнить.")}</div></div>`
    : `<div class="trust">${I.link}<div>Данные взяты из информационного письма. Перед подачей сверьте сроки по ссылке.</div></div>`;
  $("drawer").innerHTML = `
  <div class="dr-head"><button class="dr-x" id="drX" aria-label="Закрыть">${I.x}</button><div style="float:left;margin:0 12px 4px 0">${orgBadge(x.org || x.city)}</div>
    <span class="tag">${L.kind[x.kind]}</span>${x.isNew ? '<span class="tag" style="background:#fff">новое</span>' : ""}
    <h2 id="drTitle">${esc(x.title)}</h2><div class="o">${esc([x.org, x.city].filter(Boolean).join(" · ") || "Организатор уточняется")}</div></div>
  <div class="dr-body">
    ${x.dl ? `<div class="cd-big${urgent ? " soon" : x.open ? "" : " past"}"><b>${x.deadlineApprox ? "≈" : ""}${x.left >= 0 ? x.left : "✕"}</b><div><b style="font-size:15px">${x.open ? "до конца приёма " + cdShort(x.left) : "Приём закрыт"}</b><br>${x.deadlineApprox ? "Дедлайн не указан — ориентир: дата проведения " : "Дедлайн: "}${fmtDY(x.deadline)}</div></div>` : ""}
    <div class="sec"><h4>Моя заявка</h4><div class="seg" role="group" aria-label="Статус">${[["", "Нет"], ...Object.entries(L.status)].map(([v, l]) => `<button data-set="${v}" aria-pressed="${st === v}">${l}</button>`).join("")}</div></div>
    ${m ? `<div class="trust" style="background:var(--gold-100);color:var(--gold-600)">★<div><b>Совпадение с темой — ${m.score}%.</b> ${esc(m.why)}</div></div>` : ""}
    <div class="kv">
      <div><small>Проходит</small><span>${esc(x.whenLabel || (x.start ? fmtD(x.start) : "уточняется"))}</span></div>
      <div><small>Формат</small><span>${L.fmt[x.format]}</span></div>
      <div><small>Бакалавры</small><span>${L.el[x.eligibility]}</span></div>
      <div><small>Оргвзнос</small><span>${L.fee[x.fee]}</span></div>
      <div><small>Награда</small><span>${L.aw[x.award]}</span></div>
      <div><small>Уровень</small><span>${esc(x.level || "—")}</span></div>
      <div class="wide"><small>Тема</small><span>${x.topics.map(t => L.topic[t]).join(" · ")}</span></div>
      ${x.theses ? `<div class="wide"><small>Тезисы / публикация</small><span>${esc(x.theses)}</span></div>` : ""}
      ${x.eligText ? `<div class="wide"><small>Кто может участвовать</small><span>${esc(x.eligText)}</span></div>` : ""}
    </div>
    ${x.note ? `<p style="margin:0">${esc(x.note)}</p>` : ""}${trust}
    <div class="sec"><h4>Чек-лист подачи</h4><ul class="steps">${STEPS.map(([k, l]) => `<li><label><input type="checkbox" data-step="${k}"${stp[k] ? " checked" : ""}><span>${l}</span></label></li>`).join("")}</ul></div>
    <div class="sec"><h4>Заметки</h4><textarea class="notes" id="noteArea" placeholder="Контакты оргкомитета, ссылка на форму, идеи…">${esc(notes[id] || "")}</textarea></div>
    <div class="sec"><h4>Шаблон письма</h4><pre class="draft" id="draftPre">${esc(draftText(x))}</pre><button class="btn sm" id="copyDraft">${I.copy}Копировать</button>${profile.name ? "" : ' <span class="hint">Заполните профиль в «Под мою тему» — подставлю ФИО и тему.</span>'}</div>
    <div class="dr-foot">${x.url ? `<a class="btn pri" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${I.ext}Первоисточник</a>` : ""}
      ${x.regUrl ? `<a class="btn" href="${esc(x.regUrl)}" target="_blank" rel="noopener noreferrer">Регистрация</a>` : ""}
      ${x.dl && !x.deadlineApprox ? `<a class="btn" href="${gcal(x)}" target="_blank" rel="noopener noreferrer">${I.cal}В Google Календарь</a>` : ""}
      ${x.dl ? `<button class="btn" id="dlIcs">${I.cal}.ics</button>` : ""}
      <button class="btn" id="shareBtn">${I.link}Ссылка</button></div>
  </div>`;
  $("drawer").classList.add("on"); $("drawer").setAttribute("aria-hidden", "false"); $("scrim").classList.add("on");
  document.body.style.overflow = "hidden";
  if (location.hash !== "#/e/" + id) history.replaceState(null, "", "#/e/" + id);
  setTimeout(() => $("drX")?.focus(), 30);
}
function closeDrawer() {
  if (!openId) return;
  openId = null;
  $("drawer").classList.remove("on"); $("drawer").setAttribute("aria-hidden", "true"); $("scrim").classList.remove("on");
  document.body.style.overflow = "";
  history.replaceState(null, "", "#/" + ui.view);
  lastFocus?.focus?.();
}
function draftText(x) {
  const p = profile, who = p.name || "[ФИО]";
  return `Уважаемый оргкомитет!

Прошу принять заявку на участие в мероприятии «${x.title}»${x.start ? ` (${x.whenLabel || fmtD(x.start)})` : ""}.

Автор: ${who}${p.uni ? `, ${p.uni}` : ""}, ${p.course} курс.
Тема доклада: ${p.topic || "[тема доклада]"}.
${p.advisor ? `Научный руководитель: ${p.advisor}.\n` : ""}Формат участия: ${x.format === "offline" ? "очно" : x.format === "remote" ? "онлайн" : "[очно / онлайн]"}.

Тезисы / статья прилагаются. Согласен(на) на обработку персональных данных.
С уважением, ${who}`;
}
const gcal = x => { const d1 = x.deadline.replace(/-/g, ""), n = new Date(x.dl); n.setDate(n.getDate() + 1);
  return "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent("Дедлайн: " + x.title) + `&dates=${d1}/${iso(n).replace(/-/g, "")}` + "&details=" + encodeURIComponent((x.org || "") + "\n" + (x.url || "")); };

/* ───── статусы ───── */
function setStatus(id, s) {
  if (s) tracker[id] = s; else delete tracker[id];
  lsSet("tracker", tracker); computeMatches(); render();
  if (openId === id) { const sc = $("drawer").querySelector(".dr-body").scrollTop; openDrawer(id); $("drawer").querySelector(".dr-body").scrollTop = sc; }
}
function toast(t) { const e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 2600); }
const copy = async t => { try { await navigator.clipboard.writeText(t); toast("Скопировано"); } catch { toast("Не удалось скопировать"); } };

/* ───── экспорт ───── */
function download(name, mime, text, bom) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([bom ? "\ufeff" + text : text], {type: mime + ";charset=utf-8"}));
  a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const icsEsc = s => String(s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/[,;]/g, m => "\\" + m);
const fold = l => { const o = []; while (l.length > 73) { o.push(l.slice(0, 73)); l = " " + l.slice(73); } o.push(l); return o.join("\r\n"); };
const nextDay = s => { const d = pd(s); d.setDate(d.getDate() + 1); return iso(d).replace(/-/g, ""); };
function ics(list) {
  const L2 = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//NSO//Nauchny kalendar//RU", "CALSCALE:GREGORIAN", "X-WR-CALNAME:Научный календарь", "X-WR-TIMEZONE:Europe/Moscow"];
  const stamp = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
  list.forEach(x => {
    if (x.deadline && !x.deadlineApprox) L2.push("BEGIN:VEVENT", `UID:dl-${x.id}@nso-calendar`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${x.deadline.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${nextDay(x.deadline)}`,
      fold("SUMMARY:" + icsEsc("⏰ Дедлайн: " + x.title)), fold("DESCRIPTION:" + icsEsc([x.org, x.url].filter(Boolean).join("\n"))), "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Дедлайн через 3 дня", "TRIGGER:-P3D", "END:VALARM", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Дедлайн завтра", "TRIGGER:-P1D", "END:VALARM", "END:VEVENT");
    if (x.start) L2.push("BEGIN:VEVENT", `UID:ev-${x.id}@nso-calendar`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${x.start.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${nextDay(x.end || x.start)}`,
      fold("SUMMARY:" + icsEsc(x.title)), fold("LOCATION:" + icsEsc(x.city)), fold("URL:" + (x.url || "")), "END:VEVENT");
  });
  L2.push("END:VCALENDAR"); return L2.join("\r\n");
}
function csv(list) {
  const h = ["Название", "Вид", "Организатор", "Город", "Дедлайн", "Проходит", "Формат", "Бакалавры", "Оргвзнос", "Награда", "Статус", "Ссылка"];
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [h.map(q).join(";"), ...list.map(x => [x.title, L.kind[x.kind], x.org, x.city, x.deadline, x.whenLabel, L.fmt[x.format], L.el[x.eligibility], L.fee[x.fee], L.aw[x.award], L.status[tracker[x.id]] || "", x.url].map(q).join(";"))].join("\r\n");
}
const tracked = () => Object.keys(tracker).map(byId).filter(Boolean);
function exportMenu() {
  const m = $("exportMenu");
  m.innerHTML = [["ics-mine", "Мои заявки → календарь (.ics)", `${tracked().length} событий, с напоминаниями за 3 дня и за день`], ["ics-open", "Все открытые дедлайны → .ics", "Для Google / Apple / Outlook"], ["csv", "Список с фильтрами → таблица (.csv)", "Открывается в Excel"], ["json", "Резервная копия (.json)", "Трекер, заметки, портфолио, профиль"], ["import", "Восстановить из копии…", ""]]
    .map(([k, a, b]) => `<button role="menuitem" data-exp="${k}"><div>${a}<small>${b}</small></div></button>`).join("");
  m.hidden = !m.hidden;
}
function doExport(k) {
  $("exportMenu").hidden = true;
  if (k === "ics-mine") { const l = tracked(); if (!l.length) return toast("Заявок пока нет"); download("nso-tracker.ics", "text/calendar", ics(l)); }
  if (k === "ics-open") download("nso-open-deadlines.ics", "text/calendar", ics(EV.filter(x => x.open)));
  if (k === "csv") download("nso-calendar.csv", "text/csv", csv(filtered()), true);
  if (k === "json") download("nso-backup.json", "application/json", JSON.stringify({v: 1, tracker, notes, steps, results, custom, profile}, null, 1));
  if (k === "import") { const f = document.createElement("input"); f.type = "file"; f.accept = ".json"; f.onchange = async () => { try { const d = JSON.parse(await f.files[0].text());
      tracker = d.tracker || {}; notes = d.notes || {}; steps = d.steps || {}; results = d.results || {}; custom = d.custom || []; profile = Object.assign(profile, d.profile || {});
      lsSet("tracker", tracker); lsSet("notes", notes); lsSet("steps", steps); lsSet("results", results); lsSet("custom", custom); lsSet("profile", profile); computeMatches(); render(); toast("Данные восстановлены"); } catch { toast("Файл не подошёл"); } }; f.click(); }
}

/* ───── палитра команд ───── */
let pal = null;
function openPalette() {
  if (pal) return;
  const cmds = [...VIEWS.map(v => ({g: "Перейти", t: v.name, run: () => go(v.id)})), {g: "Действия", t: "Показать только горящие (≤ 7 дней)", run: () => { ui.view = "feed"; ui.scope = "open"; ui.sort = "deadline"; go("feed"); }}];
  pal = {sel: 0, items: []};
  $("palHost").innerHTML = `<div class="pal" id="pal"><div class="pal-b" role="dialog" aria-label="Поиск"><input id="palIn" placeholder="Название, вуз, город или команда…" autocomplete="off"><ul id="palList" role="listbox"></ul></div></div>`;
  const input = $("palIn");
  const upd = () => {
    const q = input.value.trim().toLowerCase();
    const ev = (q ? EV.filter(x => q.split(/\s+/).every(w => x.hay.includes(w))) : EV.filter(x => x.open).sort((a, b) => a.left - b.left)).slice(0, 8);
    const cm = cmds.filter(c => !q || c.t.toLowerCase().includes(q));
    pal.items = [...ev.map(x => ({x})), ...cm]; pal.sel = Math.min(pal.sel, pal.items.length - 1);
    let last = "";
    $("palList").innerHTML = pal.items.map((it, i) => { const g = it.x ? (q ? "События" : "Ближайшие дедлайны") : it.g; const h = g !== last ? `<li class="grp" role="presentation">${g}</li>` : ""; last = g;
      return h + (it.x ? `<li role="option" data-pi="${i}" aria-selected="${i === pal.sel}"><b>${esc(it.x.title)}</b><small>${it.x.open ? cdShort(it.x.left) : it.x.deadline ? "архив" : ""}</small></li>` : `<li role="option" data-pi="${i}" aria-selected="${i === pal.sel}"><b>${esc(it.t)}</b></li>`); }).join("") || '<li role="presentation" style="color:var(--muted)">Ничего не найдено</li>';
    $("palList").querySelector('[aria-selected="true"]')?.scrollIntoView({block: "nearest"});
  };
  const pick = i => { const it = pal.items[i]; if (!it) return; closePalette(); it.x ? openDrawer(it.x.id) : it.run(); };
  input.addEventListener("input", () => { pal.sel = 0; upd(); });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { pal.sel = (pal.sel + 1) % pal.items.length; upd(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { pal.sel = (pal.sel - 1 + pal.items.length) % pal.items.length; upd(); e.preventDefault(); }
    else if (e.key === "Enter") pick(pal.sel);
  });
  $("pal").addEventListener("mousedown", e => { const li = e.target.closest("[data-pi]"); if (li) { e.preventDefault(); pick(+li.dataset.pi); } else if (e.target.id === "pal") closePalette(); });
  upd(); input.focus();
}
function closePalette() { pal = null; $("palHost").innerHTML = ""; }

/* ───── навигация ───── */
function go(v) { ui.view = v; saveUI(); if (location.hash !== "#/" + v) history.pushState(null, "", "#/" + v); closeDrawerQuiet(); render(); window.scrollTo(0, 0); }
function closeDrawerQuiet() { if (openId) { openId = null; $("drawer").classList.remove("on"); $("scrim").classList.remove("on"); document.body.style.overflow = ""; } }
function route() {
  const h = location.hash.replace(/^#\/?/, "");
  const m = h.match(/^e\/(.+)$/);
  if (m) { if (VIEWS.every(v => v.id !== ui.view)) ui.view = "feed"; render(); openDrawer(decodeURIComponent(m[1])); return; }
  if (VIEWS.some(v => v.id === h)) { ui.view = h; }
  closeDrawerQuiet(); render();
}
window.addEventListener("hashchange", route);

/* ───── события ───── */
document.addEventListener("click", e => {
  const t = e.target;
  const c = s => t.closest(s);
  if (!c(".rel")) $("exportMenu").hidden = true;
  let el;
  if ((el = c("[data-mark]"))) { e.stopPropagation(); const id = el.dataset.mark; setStatus(id, tracker[id] ? "" : "want"); toast(tracker[id] ? "Добавлено в заявки" : "Убрано из заявок"); return; }
  if ((el = c("[data-open]"))) { if (!c(".kc") || !draggedRecently()) openDrawer(el.dataset.open); return; }
    if (c("#reset") || c("#reset2")) { ui.topic = ui.kind = ui.format = ""; ui.chips = {}; if (ui.scope === "past") ui.scope = "open"; saveUI(); render(); return; }
  if ((el = c("[data-cmode]"))) { calMode = el.dataset.cmode; render(); return; }
  if ((el = c("[data-cnav]"))) { const n = +el.dataset.cnav; if (!n) { calM = {y: TODAY.getFullYear(), m: TODAY.getMonth()}; calSel = iso(TODAY); } else { const d = new Date(calM.y, calM.m + n, 1); calM = {y: d.getFullYear(), m: d.getMonth()}; } render(); return; }
  if ((el = c("[data-day]"))) { calSel = el.dataset.day; render(); if (innerWidth < 1100) document.querySelector(".dayp")?.scrollIntoView({behavior: "smooth", block: "nearest"}); return; }
  if (c("#drX") || t.id === "scrim") return closeDrawer();
  if ((el = c("[data-set]"))) return setStatus(openId, el.dataset.set);
  if (c("#copyDraft")) return copy($("draftPre").textContent);
  if (c("#shareBtn")) return copy(location.origin + location.pathname + "#/e/" + openId);
  if (c("#dlIcs")) return download("nso-event.ics", "text/calendar", ics([byId(openId)]));
  if (c("#searchBtn")) return openPalette();
  if (c("#helpBtn")) return toast("⌘K / Ctrl+K или / — поиск · Esc — закрыть · 1–6 — разделы");
  if (c("#exportBtn")) return exportMenu();
  if ((el = c("[data-exp]"))) return doExport(el.dataset.exp);
  if (c("#addCustom")) { const title = prompt("Название конференции / конкурса"); if (!title) return; custom.push({id: "c" + Date.now(), title, org: prompt("Организатор (необязательно)") || "", date: iso(TODAY)}); lsSet("custom", custom); render(); return; }
  if ((el = c("[data-pfdel]"))) { custom = custom.filter(x => x.id !== el.dataset.pfdel); lsSet("custom", custom); render(); return; }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.scope) { ui.scope = t.dataset.scope; saveUI(); render(); return; }
  if (t.dataset.chip) { ui.chips[t.dataset.chip] = t.checked; saveUI(); render(); return; }
  if (t.id === "fSort") { ui.sort = t.value; saveUI(); render(); }
  else if (t.id === "fTopic") { ui.topic = t.value; saveUI(); render(); }
  else if (t.id === "fKind") { ui.kind = t.value; saveUI(); render(); }
  else if (t.id === "fFmt") { ui.format = t.value; saveUI(); render(); }
  else if (t.dataset.step) { const s = steps[openId] = steps[openId] || {}; s[t.dataset.step] = t.checked; lsSet("steps", steps); }
  else if (t.closest("[data-pf]")) pfSave(t);
});
document.addEventListener("input", e => {
  if (e.target.id === "noteArea") { notes[openId] = e.target.value; lsSet("notes", notes); }
  else if (e.target.closest("[data-pf]") && e.target.tagName === "INPUT") pfSave(e.target);
});
function pfSave(t) {
  const box = t.closest("[data-pf]"), id = box.dataset.pf;
  const patch = {res: box.querySelector("[data-pfres]").value, talk: box.querySelector("[data-pftalk]").value, pub: box.querySelector("[data-pfpub]").value};
  const c = custom.find(x => x.id === id);
  if (c) { Object.assign(c, patch); lsSet("custom", custom); } else { results[id] = patch; lsSet("results", results); }
}
document.addEventListener("submit", e => {
  if (e.target.id === "profForm") { e.preventDefault(); profile = Object.assign(profile, Object.fromEntries(new FormData(e.target))); lsSet("profile", profile); computeMatches(); render(); toast(Object.keys(matches).length ? `Найдено совпадений: ${Object.keys(matches).length}` : "Профиль сохранён"); }
});
document.addEventListener("keydown", e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal ? closePalette() : openPalette(); return; }
  if (e.key === "Escape") { if (pal) closePalette(); else if (openId) closeDrawer(); else $("exportMenu").hidden = true; return; }
  if (e.key === "Enter" && document.activeElement?.classList.contains("row")) return openDrawer(document.activeElement.dataset.open);
  if (typing || pal || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === "/") { e.preventDefault(); openPalette(); }
  else if (/^[1-7]$/.test(e.key)) go(VIEWS[+e.key - 1].id);
  else if (openId && e.key === "ArrowRight" || openId && e.key === "ArrowLeft") {}
});
/* drag & drop трекера */
let dragTs = 0; const draggedRecently = () => Date.now() - dragTs < 300;
document.addEventListener("dragstart", e => { const k = e.target.closest?.("[data-drag]"); if (k) { e.dataTransfer.setData("text/plain", k.dataset.drag); k.classList.add("drag"); } });
document.addEventListener("dragend", e => { dragTs = Date.now(); e.target.classList?.remove("drag"); document.querySelectorAll(".col.over").forEach(c => c.classList.remove("over")); });
document.addEventListener("dragover", e => { const c = e.target.closest?.("[data-col]"); if (c) { e.preventDefault(); document.querySelectorAll(".col.over").forEach(x => x !== c && x.classList.remove("over")); c.classList.add("over"); } });
document.addEventListener("drop", e => { const c = e.target.closest?.("[data-col]"); if (c) { e.preventDefault(); const id = e.dataTransfer.getData("text/plain"); if (id) { dragTs = Date.now(); setStatus(id, c.dataset.col); } } });

/* ───── старт ───── */
computeMatches();
const h0 = location.hash.replace(/^#\/?/, "");
if (!h0 && ui.view) history.replaceState(null, "", "#/" + ui.view);
/* Календарь возможностей: гранты, стипендии, форумы, школы, конкурсы (дополняет научный календарь) */
const OP = window.__OPPS__ || {items: []};
const OCATS = ["Грант", "Стипендия", "Форум", "Школа и программа", "Конкурс и премия", "Кейс чемпионат"];
const OPERIOD = Array.from({length: 12}, (_, i) => { const m = (8 + i) % 12; return {m, y: m >= 8 ? 2026 : 2027}; });  // сен 2026 … авг 2027
let ofav = ls("opps-fav", {});
let oui = Object.assign({cat: "", month: -1, q: "", hideClosed: true, hideNo: true, high: false, confirmed: false, fav: false}, ls("opps-ui", {}));
const oSave = () => { lsSet("opps-ui", oui); lsSet("opps-fav", ofav); };
const oState = x => x.deadline ? (pd(x.deadline) >= TODAY ? "open" : "closed") : "soon";
const oLeft = x => x.deadline ? diff(pd(x.deadline)) : null;
const oMonth = x => x.deadline ? pd(x.deadline).getMonth() : (x.months && x.months[0] != null ? x.months[0] - 1 : -1);
const oOrder = x => { const m = oMonth(x); return m < 0 ? 99 : (m + 4) % 12; };   // сен=0 … авг=11
const oFit = x => ({"Подходит": "good", "Условно": "hold", "Не подходит": "bad"}[x.fit] || "hold");
function oFiltered() {
  const q = oui.q.trim().toLowerCase();
  return OP.items.filter(x => {
    if (oui.cat && x.category !== oui.cat) return false;
    if (oui.hideClosed && oState(x) === "closed") return false;
    if (oui.hideNo && x.fit === "Не подходит") return false;
    if (oui.high && x.priority !== "Высокий") return false;
    if (oui.confirmed && x.status !== "Подтверждено 2026/27") return false;
    if (oui.fav && !ofav[x.id]) return false;
    if (oui.month >= 0 && oMonth(x) !== oui.month) return false;
    if (q && !(x.name + " " + x.organizer + " " + x.description + " " + (x.benefits || "")).toLowerCase().includes(q)) return false;
    return true;
  });
}
function oTile(x) {
  const st = oState(x);
  if (x.deadline) { const d = pd(x.deadline), n = oLeft(x); const cls = st === "closed" ? "" : n <= 3 ? "soon" : n <= 10 ? "warn" : "";
    return `<div class="dt ${cls}"><div class="d">${d.getDate()}</div><div class="m">${MSHORT[d.getMonth()]}</div><div class="l">${st === "closed" ? "закрыто" : cdShort(n)}</div></div>`; }
  const m = oMonth(x);
  return `<div class="dt none"><div class="d" style="font-size:30px">${m >= 0 ? MSHORT[m] : "—"}</div><div class="m">ожидается</div><div class="l">срок не объявлен</div></div>`;
}
function oCard(x) {
  const st = oState(x), n = oLeft(x);
  return `<article class="c2${st === "closed" ? " past" : ""}${st === "open" && n <= 3 ? " hot" : ""}" data-opp="${esc(x.id)}" tabindex="0" role="button" aria-label="${esc(x.name)}">
    <div class="c2-top">${oTile(x)}<div class="c2-meta"><span class="c2-kind">${esc(x.category)}</span>
      <span class="c2-date">${x.deadline ? "приём до " + fmtD(x.deadline) : esc(x.status)}</span></div></div>
    <h3 class="c2-t">${esc(x.name)}</h3><div class="o">${esc(x.organizer)}</div>
    ${x.amount ? `<div class="c2-when">${esc(x.amount)}</div>` : x.benefits ? `<div class="c2-when">${esc(x.benefits)}</div>` : ""}
    <div class="facts"><span class="fact ${oFit(x)}">${esc(x.fit)}</span>${x.priority === "Высокий" ? '<span class="fact good">Высокий приоритет</span>' : ""}${x.status === "Подтверждено 2026/27" ? '<span class="fact">Подтверждено</span>' : ""}</div>
    <div class="c2-foot"><span></span><button class="add${ofav[x.id] ? " on" : ""}" data-ofav="${esc(x.id)}" aria-pressed="${!!ofav[x.id]}">${ofav[x.id] ? "★ В избранном" : "☆ Сохранить"}</button></div></article>`;
}
function renderOpps() {
  const all = OP.items, list = oFiltered();
  const openN = all.filter(x => oState(x) === "open").length, soonN = all.filter(x => oState(x) === "soon").length, goodN = all.filter(x => x.fit === "Подходит" && oState(x) !== "closed").length;
  const groups = [];
  const put = (k, x) => { let g = groups.find(g => g.k === k); if (!g) { g = {k, items: []}; groups.push(g); } g.items.push(x); };
  list.slice().sort((a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999")).forEach(x => {
    const s = oState(x);
    if (s === "open") put(oLeft(x) <= 7 ? "В ближайшие 7 дней" : oLeft(x) <= 30 ? "В течение месяца" : "Позже", x);
    else if (s === "closed") put("Закрыто", x); else put("Срок пока не объявлен — ориентир по прошлому сезону", x);
  });
  const order = ["В ближайшие 7 дней", "В течение месяца", "Позже", "Срок пока не объявлен — ориентир по прошлому сезону", "Закрыто"];
  groups.sort((a, b) => order.indexOf(a.k) - order.indexOf(b.k));
  groups.forEach(g => g.items.sort((a, b) => g.k.startsWith("Срок") ? oOrder(a) - oOrder(b) : 0));
  const base = all.filter(x => (!oui.cat || x.category === oui.cat));
  const cntM = i => base.filter(x => oMonth(x) === OPERIOD[i].m && !(oui.hideClosed && oState(x) === "closed") && !(oui.hideNo && x.fit === "Не подходит")).length;
  const maxM = Math.max(1, ...OPERIOD.map((_, i) => cntM(i)));
  const curM = TODAY.getMonth();
  const rad = (v, l, n) => `<label class="ck"><input type="radio" name="ocat" data-ocat="${esc(v)}"${oui.cat === v ? " checked" : ""}><span>${l}</span><em>${n}</em></label>`;
  const chk = (k, l) => `<label class="ck"><input type="checkbox" data-oflag="${k}"${oui[k] ? " checked" : ""}><span>${l}</span></label>`;
  const active = (oui.cat ? 1 : 0) + (oui.month >= 0 ? 1 : 0) + (oui.q ? 1 : 0) + ["high", "confirmed", "fav"].filter(k => oui[k]).length;
  view.innerHTML = `
  <section class="hero2"><div class="hero2-l"><div class="eyebrow">Сентябрь 2026 — август 2027</div><h1 class="h1">Календарь возможностей</h1>
    <p class="lead">Гранты, стипендии, форумы, школы и конкурсы на весь учебный год: что открыто сейчас и когда ждать следующий приём.</p>
    <div class="hero2-k"><span><b>${openN}</b> открыто</span><span><b>${soonN}</b> ждём объявления</span><span><b>${goodN}</b> точно подходят</span><span><b>${Object.keys(ofav).length}</b> в избранном</span></div></div></section>
  <div class="mstrip" role="group" aria-label="Месяцы">${OPERIOD.map((p, i) => `<button class="mon${oui.month === p.m ? " on" : ""}${p.m === curM && p.y === TODAY.getFullYear() ? " now" : ""}" data-omon="${p.m}" aria-pressed="${oui.month === p.m}"><span>${MSHORT[p.m]}</span><i style="--h:${Math.round(cntM(i) / maxM * 100)}%"></i><b>${cntM(i)}</b></button>`).join("")}</div>
  <div class="feed-layout">
    <details class="fpanel"${innerWidth > 980 || fpOpen ? " open" : ""}><summary>Фильтры${active ? ` <b>${active}</b>` : ""}</summary>
      <div class="fp-g"><h4>Поиск</h4><input class="sel" id="oQ" type="search" placeholder="Название, организатор…" value="${esc(oui.q)}"></div>
      <div class="fp-g"><h4>Тип</h4>${rad("", "Все", all.length)}${OCATS.map(c => rad(c, c, all.filter(x => x.category === c).length)).join("")}</div>
      <div class="fp-g"><h4>Показывать</h4>${chk("hideClosed", "Скрыть закрытые")}${chk("hideNo", "Скрыть «не подходит»")}${chk("high", "Только высокий приоритет")}${chk("confirmed", "Только подтверждённые")}${chk("fav", "Только избранное")}</div>
      ${active ? '<button class="btn sm" id="oReset">Сбросить</button>' : ""}
    </details>
    <div class="feed-main"><div class="toolbar"><div class="count"><b>${list.length}</b> ${plural(list.length, "возможность", "возможности", "возможностей")}</div>
      <span class="hint">Проверено ${fmtDY(OP.checked)} · данные обновлены ${fmtDY(OP.updated)}</span></div>
      ${list.length ? groups.map(g => `<section class="grp"><h2 class="grp-h">${g.k}<span>${g.items.length}</span></h2><div class="cards">${g.items.map(oCard).join("")}</div></section>`).join("")
        : `<div class="empty"><b>Ничего не найдено</b>Снимите часть фильтров.<br><br><button class="btn pri" id="oReset2">Сбросить</button></div>`}
    </div></div>`;
}
function openOpp(id) {
  const x = OP.items.find(o => o.id === id); if (!x) return;
  lastFocus = document.activeElement; openId = "opp:" + id;
  const st = oState(x), n = oLeft(x);
  const srcs = [x.sourceUrl && [x.sourceTitle || "Официальный источник", x.sourceUrl], ...(x.additionalSources || []).map(s => typeof s === "string" ? [s, s] : [s.title || s.url, s.url])].filter(Boolean);
  $("drawer").innerHTML = `
  <div class="dr-head"><button class="dr-x" id="drX" aria-label="Закрыть">${I.x}</button><span class="tag">${esc(x.category)}</span><span class="tag" style="background:#fff">${esc(x.fit)}</span>
    <h2 id="drTitle">${esc(x.name)}</h2><div class="o">${esc(x.organizer)}</div></div>
  <div class="dr-body">
    <div class="cd-big${st === "open" && n <= 3 ? " soon" : st === "closed" ? " past" : ""}"><b>${x.deadline ? (st === "closed" ? "✕" : n) : "≈"}</b><div><b style="font-size:15px">${x.deadline ? (st === "closed" ? "приём завершён" : "до конца приёма " + cdShort(n)) : esc(x.status)}</b><br><span>${esc(x.dateLabel || "")}</span></div></div>
    <p style="margin:0">${esc(x.description)}</p>
    <div class="kv">
      <div><small>Кто подаёт</small><span>${esc(x.applicant)}</span></div>
      <div><small>Приоритет</small><span>${esc(x.priority)}</span></div>
      ${x.amount ? `<div class="wide"><small>Сумма</small><span>${esc(x.amount)}</span></div>` : ""}
      ${x.benefits ? `<div class="wide"><small>Что даёт</small><span>${esc(x.benefits)}</span></div>` : ""}
      <div class="wide"><small>Требования</small><span>${esc(x.eligibility)}</span></div>
      <div class="wide"><small>Вам подходит?</small><span>${esc(x.reason)}</span></div>
      ${x.actions ? `<div class="wide"><small>Что сделать</small><span>${esc(x.actions)}</span></div>` : ""}
    </div>
    <div class="trust">${I.link}<div>Основа данных — сезон ${esc(x.basisYear)}, проверено ${fmtDY(x.checked)}. Перед подачей сверьте сроки по ссылке.</div></div>
    <div class="dr-foot">${srcs.map((s, i) => `<a class="btn${i ? "" : " pri"}" href="${esc(s[1])}" target="_blank" rel="noopener noreferrer">${i ? "" : I.ext}${i ? "Ещё источник" : "Первоисточник"}</a>`).join("")}
      <button class="btn" data-ofav="${esc(x.id)}">${ofav[x.id] ? "★ В избранном" : "☆ Сохранить"}</button></div>
  </div>`;
  $("drawer").classList.add("on"); $("drawer").setAttribute("aria-hidden", "false"); $("scrim").classList.add("on");
  document.body.style.overflow = "hidden"; setTimeout(() => $("drX")?.focus(), 30);
}
document.addEventListener("click", e => {
  const c = s => e.target.closest(s); let el;
  if ((el = c("[data-ofav]"))) { e.stopPropagation(); const id = el.dataset.ofav; ofav[id] ? delete ofav[id] : (ofav[id] = 1); oSave(); toast(ofav[id] ? "Сохранено в избранное" : "Убрано из избранного");
    const sc = window.scrollY; const wasOpen = openId === "opp:" + id; if (ui.view === "opps") renderOpps(); if (wasOpen) openOpp(id); window.scrollTo(0, sc); return; }
  if ((el = c("[data-opp]"))) { openOpp(el.dataset.opp); return; }
  if ((el = c("[data-omon]"))) { const m = +el.dataset.omon; oui.month = oui.month === m ? -1 : m; oSave(); renderOpps(); return; }
  if (c("#oReset") || c("#oReset2")) { Object.assign(oui, {cat: "", month: -1, q: "", high: false, confirmed: false, fav: false}); oSave(); renderOpps(); }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.ocat !== undefined) { oui.cat = t.dataset.ocat; oSave(); renderOpps(); }
  else if (t.dataset.oflag) { oui[t.dataset.oflag] = t.checked; oSave(); renderOpps(); }
});
document.addEventListener("input", e => { if (e.target.id === "oQ") { oui.q = e.target.value; oSave(); const p = e.target.selectionStart; renderOpps(); const n = $("oQ"); n.focus(); n.setSelectionRange(p, p); } });
document.addEventListener("keydown", e => { if (e.key === "Enter" && document.activeElement?.dataset?.opp) openOpp(document.activeElement.dataset.opp); });

route();
if ("serviceWorker" in navigator && location.protocol.startsWith("http") && false) navigator.serviceWorker.register("sw.js");
})();
