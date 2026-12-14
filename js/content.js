// Treści edytowane w panelu Decap CMS (folder content/): dane kontaktowe, nagłówek strony głównej, galeria.
// HTML zawiera te same teksty jako zapas, więc strona wygląda tak samo, nawet gdy JSON się nie wczyta.
// i18n.js czeka na window.contentReady, żeby tłumaczenia widziały już teksty z JSON.
window.contentReady = (() => {
  const script = document.currentScript;
  const root = new URL('../', script.src);              // katalog główny strony (js/ leży w nim)
  const base = new URL('content/', root);
  const get = name => fetch(new URL(name + '.json', base), { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : null)).catch(() => null);
  const $$ = sel => document.querySelectorAll(sel);
  const setText = (key, value) => { if (value) $$(`[data-cms="${key}"]`).forEach(el => { el.textContent = value; }); };
  const telHref = n => 'tel:' + String(n).replace(/[^\d+]/g, '');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const kontakt = k => {
    if (!k) return;
    setText('ulica', k.ulica);
    setText('miasto', k.miasto);
    setText('telefon_etykieta', k.telefon_etykieta);
    if (k.email) {
      // każdy odnośnik mailto: dostaje nowy adres (temat wiadomości zostaje), a widoczny adres się podmienia
      $$('a[href^="mailto:"]').forEach(a => {
        const h = a.getAttribute('href'), q = h.indexOf('?');
        a.setAttribute('href', 'mailto:' + k.email + (q > -1 ? h.slice(q) : ''));
        if (a.textContent.includes('@')) a.textContent = k.email;
      });
    }
    if (k.telefon) {
      const main = telHref(k.telefon);
      // numer główny i numery wewnętrzne (tel:+48...,231) dzwonią przez ten sam numer
      $$('a[href^="tel:"]').forEach(a => {
        const ext = a.getAttribute('href').split(',')[1];
        a.setAttribute('href', main + (ext ? ',' + ext : ''));
      });
      setText('telefon', k.telefon);
    }
    const list = document.querySelector('[data-cms="wewnetrzne"]');
    if (list && Array.isArray(k.wewnetrzne) && k.wewnetrzne.length) {
      const main = telHref(k.telefon || '+48825763038');
      list.innerHTML = k.wewnetrzne.map(w =>
        `<li><span class="rows__name">${esc(w.dzial)}</span><a class="rows__value" href="${main},${esc(w.numer)}" aria-label="${esc(w.dzial)}: wew. ${esc(w.numer)}">${esc(w.numer)}</a></li>`
      ).join('');
      list.style.setProperty('--rows', Math.ceil(k.wewnetrzne.length / 2));
    }
  };

  const home = h => {
    if (!h) return;
    setText('naglowek', h.naglowek);
    setText('opis', h.opis);
  };

  const galeria = g => {
    const box = document.querySelector('[data-cms="galeria"]');
    if (!box || !g || !Array.isArray(g.zdjecia)) return;
    const photos = g.zdjecia.filter(z => z && z.plik);
    if (!photos.length) return;                        // brak zdjęć: zostaje obecna zapowiedź
    const src = p => (/^(https?:)?\/\//.test(p) ? p : new URL(p.replace(/^\//, ''), root).href);
    const grid = document.createElement('div');
    grid.className = 'gallery-grid';
    grid.innerHTML = photos.map(z =>
      `<figure class="gallery-item"><img src="${esc(src(z.plik))}" alt="" loading="lazy" decoding="async">${z.podpis ? `<figcaption>${esc(z.podpis)}</figcaption>` : ''}</figure>`
    ).join('');
    box.replaceWith(grid);
  };

  const jobs = [get('kontakt').then(kontakt)];
  if (document.querySelector('[data-cms="naglowek"], [data-cms="opis"]')) jobs.push(get('strona-glowna').then(home));
  if (document.querySelector('[data-cms="galeria"]')) jobs.push(get('galeria').then(galeria));
  return Promise.all(jobs).catch(() => {});
})();
