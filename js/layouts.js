// Dwa przełączniki w lewym dolnym rogu:
//  - Układ (15 wersji z css/layouts.css): inne kolory, fonty i rozkład; strzałki ‹ › albo Alt + ← / →
//  - Struktura (6 wersji): oryginalne kolory i font, całkiem inny układ stron; strzałki ‹ › albo Alt + ↑ / ↓
//  - Maszyny (5 widoków, tylko w parku maszyn): sam sposób wyświetlania kafelków maszyn
// Wybranie układu wyłącza strukturę i odwrotnie (wraca do oryginału), żeby się nie mieszały.
// Ładowany w <head>, więc wybór jest ustawiony, zanim strona się narysuje. Zapamiętany w przeglądarce.
(function () {
  const LAYOUTS = [
    { id: '',        pl: 'Oryginalny',      en: 'Original',       dpl: 'obecny układ',                        den: 'current layout',                 bg: '#f3f4f4', accent: '#1eb8cb', font: null },
    { id: 'katalog', pl: 'Katalog',         en: 'Catalogue',      dpl: 'wyśrodkowany, logo nad menu',         den: 'centred, logo above the menu',   bg: '#f6f1e7', accent: '#a3472b', font: 'family=Source+Serif+4:opsz,wght@8..60,400..600&family=Libre+Franklin:wght@400..700' },
    { id: 'plan',    pl: 'Plan techniczny', en: 'Blueprint',      dpl: 'menu z boku, siatka, numery',         den: 'side menu, grid, numbers',       bg: '#e4e3df', accent: '#2456d6', font: 'family=Work+Sans:wght@400..700&family=JetBrains+Mono:wght@400..600' },
    { id: 'las',     pl: 'Las',             en: 'Forest',         dpl: 'pływające menu, zaokrąglone kafle',   den: 'floating menu, rounded tiles',   bg: '#efe9e0', accent: '#2e5b44', font: 'family=Hanken+Grotesk:wght@400..700' },
    { id: 'ochra',   pl: 'Magazyn',         en: 'Magazine',       dpl: 'ogromne nagłówki, numery',            den: 'huge headlines, numbers',        bg: '#f4efe5', accent: '#a87414', font: 'family=Archivo:wght@500..800&family=Figtree:wght@400..700' },
    { id: 'stal',    pl: 'Stal nocą',       en: 'Steel at night', dpl: 'ciemna, zdjęcie na cały ekran',       den: 'dark, full-screen photo',        bg: '#0f1113', accent: '#ff7a1a', font: 'family=Rethink+Sans:wght@400..700' },
    { id: 'beton',   pl: 'Beton',           en: 'Concrete',       dpl: 'grube ramki, żółty, twarde cienie',   den: 'thick frames, yellow, hard shadows', bg: '#d9d9d6', accent: '#ffd400', font: 'family=Space+Grotesk:wght@400..700' },
    { id: 'biel',    pl: 'Biel',            en: 'White',          dpl: 'minimalny, cienkie litery, cz-b',     den: 'minimal, thin type, b&w photos', bg: '#ffffff', accent: '#111111', font: 'family=Inter+Tight:wght@300..600' },
    { id: 'granat',  pl: 'Granat',          en: 'Navy',           dpl: 'korporacyjny, granat i złoto',        den: 'corporate, navy and gold',       bg: '#0f2a4d', accent: '#e2c15a', font: 'family=IBM+Plex+Sans:wght@400;500;600' },
    { id: 'rdza',    pl: 'Rdza',            en: 'Rust',           dpl: 'ciemny, skośny panel, wąskie litery', den: 'dark, slanted panel, condensed', bg: '#1b1512', accent: '#d0602f', font: 'family=Oswald:wght@500..700&family=Barlow:wght@400;500;600' },
    { id: 'kafle',   pl: 'Kafle',           en: 'Tiles',          dpl: 'wszystko w zaokrąglonych kaflach',    den: 'everything in rounded tiles',    bg: '#e9eef1', accent: '#0e7c86', font: 'family=Manrope:wght@400..700' },
    { id: 'duoton',  pl: 'Duoton',          en: 'Duotone',        dpl: 'morski, ogromny napis na zdjęciu',    den: 'sea blue, huge headline over the photo', bg: '#eef4f5', accent: '#0e8796', font: 'family=Sora:wght@400..700' },
    { id: 'tryptyk', pl: 'Tryptyk',         en: 'Triptych',       dpl: 'trzy zdjęcia naraz, koral',           den: 'three photos at once, coral',    bg: '#faf8f4', accent: '#e4572e', font: 'family=DM+Sans:opsz,wght@9..40,400..700' },
    { id: 'lustro',  pl: 'Lustro',          en: 'Mirror',         dpl: 'odbity układ, grafit i limonka',      den: 'mirrored layout, graphite and lime', bg: '#ecece8', accent: '#8fb31d', font: 'family=Bricolage+Grotesque:opsz,wght@12..96,400..800' },
    { id: 'panorama',pl: 'Panorama',        en: 'Panorama',       dpl: 'zdjęcie na całą szerokość, bursztyn', den: 'edge-to-edge photo, amber',      bg: '#f4f2ee', accent: '#f08c00', font: 'family=Outfit:wght@400..700' },
  ];
  const STRUCTS = [
    { id: '',        pl: 'Oryginalna',      en: 'Original',       dpl: 'obecny układ stron',                  den: 'current page layout' },
    { id: 'pelny',   pl: 'Pełny ekran',     en: 'Full screen',    dpl: 'zdjęcie na cały ekran, tekst na dole', den: 'full-screen photo, text at the bottom' },
    { id: 'centrum', pl: 'Wyśrodkowana',    en: 'Centred',        dpl: 'wszystko w jednej osi, duże okno',    den: 'one axis, one big window' },
    { id: 'slowo',   pl: 'Wielkie słowo',   en: 'Big word',       dpl: 'ogromny nagłówek na całą szerokość',  den: 'huge full-width headline' },
    { id: 'kolaz',   pl: 'Kolaż',           en: 'Collage',        dpl: 'trzy zdjęcia ułożone na sobie',       den: 'three stacked photos' },
    { id: 'kino',    pl: 'Kino',            en: 'Cinema',         dpl: 'ciemna, kadr filmowy',                den: 'dark, film frame' },
  ];
  const MVIEWS = [
    { id: '',        pl: 'Oryginalne',      en: 'Original',       dpl: 'obecne kafelki maszyn',               den: 'current machine tiles' },
    { id: 'duze',    pl: 'Duże zdjęcia',    en: 'Big photos',     dpl: 'dwie kolumny, duże zdjęcia',          den: 'two columns, big photos' },
    { id: 'poziome', pl: 'Poziome karty',   en: 'Wide cards',     dpl: 'zdjęcie z lewej, opis z prawej',      den: 'photo left, text right' },
    { id: 'male',    pl: 'Małe kafle',      en: 'Small tiles',    dpl: 'dużo maszyn naraz, sam obraz i nazwa', den: 'many at once, photo and name' },
    { id: 'nakladka',pl: 'Nakładka',        en: 'Overlay',        dpl: 'nazwa na ciemnym pasku na zdjęciu',   den: 'name on a dark strip over the photo' },
  ];
  const root = document.documentElement;
  const get = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } };
  const put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  try { localStorage.removeItem('mm-theme'); } catch (e) {}
  const lang = () => (get('mm-lang') === 'en' ? 'en' : 'pl');

  function loadFont(t) {
    if (!t.font || document.querySelector(`link[data-layout-font="${t.id}"]`)) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.layoutFont = t.id;
    l.href = `https://fonts.googleapis.com/css2?${t.font}&display=swap`;
    document.head.appendChild(l);
  }

  const SW = {
    layout: { list: LAYOUTS, key: 'mm-layout', attr: 'data-layout', cls: '', keys: ['ArrowLeft', 'ArrowRight'],
      label: { pl: 'Układ: ', en: 'Layout: ' }, all: { pl: 'Wszystkie układy, teraz: ', en: 'All layouts, now: ' },
      prev: { pl: 'Poprzedni układ', en: 'Previous layout' }, next: { pl: 'Następny układ', en: 'Next layout' } },
    struct: { list: STRUCTS, key: 'mm-struct', attr: 'data-struct', cls: 'theme-switch--struct', keys: ['ArrowDown', 'ArrowUp'],
      label: { pl: 'Struktura: ', en: 'Structure: ' }, all: { pl: 'Wszystkie struktury, teraz: ', en: 'All structures, now: ' },
      prev: { pl: 'Poprzednia struktura', en: 'Previous structure' }, next: { pl: 'Następna struktura', en: 'Next structure' } },
    mview: { list: MVIEWS, key: 'mm-mview', attr: 'data-mview', cls: 'theme-switch--mview', keys: [],
      label: { pl: 'Maszyny: ', en: 'Machines: ' }, all: { pl: 'Widoki maszyn, teraz: ', en: 'Machine views, now: ' },
      prev: { pl: 'Poprzedni widok maszyn', en: 'Previous machine view' }, next: { pl: 'Następny widok maszyn', en: 'Next machine view' } },
  };
  const idx = (sw, id) => Math.max(0, sw.list.findIndex(t => t.id === id));
  const current = sw => idx(sw, root.getAttribute(sw.attr) || '');
  function set(sw, i) {
    const t = sw.list[(i + sw.list.length) % sw.list.length];
    if (t.id) root.setAttribute(sw.attr, t.id); else root.removeAttribute(sw.attr);
    loadFont(t); put(sw.key, t.id);
  }
  function apply(sw, i) {
    set(sw, i);
    if (sw !== SW.mview && root.getAttribute(sw.attr)) set(sw === SW.layout ? SW.struct : SW.layout, 0);   // jeden albo drugi
  }
  // start: zapisany wybór (gdyby oba były zapisane, wygrywa struktura)
  set(SW.layout, idx(SW.layout, get(SW.layout.key)));
  set(SW.struct, idx(SW.struct, get(SW.struct.key)));
  if (root.getAttribute('data-struct')) set(SW.layout, 0);
  set(SW.mview, idx(SW.mview, get(SW.mview.key)));

  const swatchOf = (sw, t) => sw === SW.layout
    ? `background: linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)`
    : sw === SW.mview ? 'background: repeating-linear-gradient(90deg, #2b2b2b 0 4px, #f3f4f4 4px 7px), #f3f4f4; background-size: 100% 50%; background-repeat: no-repeat; background-position: center'
    : 'background: conic-gradient(#2b2b2b 0 25%, #f3f4f4 0 50%, #1eb8cb 0 75%, #f3f4f4 0)';
  const renders = [];
  const renderAll = () => renders.forEach(r => r());

  function build(sw) {
    const box = document.createElement('div');
    box.className = ('theme-switch ' + sw.cls).trim();
    box.innerHTML = `<div class="theme-switch__bar">
        <button type="button" class="theme-switch__arrow" data-step="-1">&#8249;</button>
        <button type="button" class="theme-switch__btn" aria-haspopup="true" aria-expanded="false">
          <span class="theme-switch__dot"></span><span class="theme-switch__label"></span><span class="theme-switch__count"></span></button>
        <button type="button" class="theme-switch__arrow" data-step="1">&#8250;</button>
      </div>
      <ul class="theme-switch__menu" role="menu" hidden>${sw.list.map((t, i) =>
        `<li role="none"><button type="button" role="menuitemradio" class="theme-switch__opt" data-index="${i}">
          <span class="theme-switch__dot" style="${swatchOf(sw, t)}"></span><span><span class="theme-switch__name"></span><small></small></span></button></li>`).join('')}</ul>`;
    document.body.appendChild(box);
    const btn = box.querySelector('.theme-switch__btn'), menu = box.querySelector('.theme-switch__menu');
    const [prev, next] = box.querySelectorAll('.theme-switch__arrow');

    function render() {
      const i = current(sw), t = sw.list[i], l = lang();
      btn.querySelector('.theme-switch__dot').setAttribute('style', swatchOf(sw, t));
      btn.querySelector('.theme-switch__label').textContent = sw.label[l] + t[l];
      btn.querySelector('.theme-switch__count').textContent = `${i + 1}/${sw.list.length}`;
      btn.setAttribute('aria-label', sw.all[l] + t[l]);
      prev.setAttribute('aria-label', sw.prev[l]); next.setAttribute('aria-label', sw.next[l]);
      prev.title = sw.prev[l]; next.title = sw.next[l];
      box.querySelectorAll('.theme-switch__opt').forEach(o => {
        const ot = sw.list[+o.dataset.index];
        o.querySelector('.theme-switch__name').textContent = ot[l];
        o.querySelector('small').textContent = l === 'en' ? ot.den : ot.dpl;
        o.setAttribute('aria-checked', +o.dataset.index === i);
      });
    }
    renders.push(render);
    const open = v => { menu.hidden = !v; btn.setAttribute('aria-expanded', v); };
    const step = d => { apply(sw, current(sw) + d); renderAll(); };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    btn.addEventListener('click', () => open(menu.hidden));
    box.querySelectorAll('.theme-switch__opt').forEach(o => o.addEventListener('click', () => {
      apply(sw, +o.dataset.index); renderAll(); open(false); btn.focus();
    }));
    document.addEventListener('click', e => { if (!box.contains(e.target)) open(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); }
      if (e.altKey && sw.keys.includes(e.key)) { e.preventDefault(); step(e.key === sw.keys[0] ? -1 : 1); }
    });
  }
  function init() {
    build(SW.layout); build(SW.struct);
    if (document.querySelector('.mgrid')) build(SW.mview);   // tylko w parku maszyn
    renderAll();
    document.addEventListener('click', e => { if (e.target.closest('[data-lang]')) setTimeout(renderAll, 0); });   // PL / EN
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
