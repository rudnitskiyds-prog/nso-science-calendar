/* Сборщик постов сообщества ВК. ВК отдаёт стену только после выполнения JS, поэтому обычный парсер её не видит.
   Как пользоваться: открыть страницу сообщества (например https://vk.ru/nso_ff) в браузере,
   вставить этот код в консоль, скопировать результат в data/vk/<id источника>.json
   (id — из data/sources.json, например vk-nso-ff), затем запустить: python3 scripts/fetch_sources.py */
(async () => {
  for (let i = 0; i < 7; i++) { scrollTo(0, document.body.scrollHeight); await new Promise(r => setTimeout(r, 800)); }
  const seen = new Set(), posts = [];
  document.querySelectorAll('.wall_post_text_wrapper').forEach(w => {
    let p = w, url = '';
    for (let k = 0; k < 10 && p; k++) {
      const a = p.querySelector && p.querySelector('a[href*="wall-"]');
      const h = a && a.href.split('?')[0];
      if (h && /wall-\d+_\d+$/.test(h)) { url = h; break; }
      p = p.parentElement;
    }
    const text = w.innerText.replace(/\s+/g, ' ').trim();
    if (url && !seen.has(url)) { seen.add(url); posts.push({url, text: text.slice(0, 2500)}); }
  });
  copy(JSON.stringify(posts, null, 1));
  console.log('Скопировано постов:', posts.length);
})();
