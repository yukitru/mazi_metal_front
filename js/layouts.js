// Przełącznik układu strony (15 wersji: oryginalna + 14 z css/layouts.css).
// Strzałki ‹ › zmieniają układ po kolei (też klawisze Alt + ← / →), kliknięcie w nazwę otwiera listę wszystkich.
// Ładowany w <head>, więc wybrany układ jest ustawiony, zanim strona się narysuje. Wybór zapamiętany w przeglądarce.
(function () {
  const KEY = 'mm-layout';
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
  const root = document.documentElement;
  const index = id => Math.max(0, LAYOUTS.findIndex(t => t.id === id));
  const read = () => { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  try { localStorage.removeItem('mm-theme'); } catch (e) {}

  function loadFont(t) {
    if (!t.font || document.querySelector(`link[data-layout-font="${t.id}"]`)) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.dataset.layoutFont = t.id;
    l.href = `https://fonts.googleapis.com/css2?${t.font}&display=swap`;
    document.head.appendChild(l);
  }
  function apply(i) {
    const t = LAYOUTS[(i + LAYOUTS.length) % LAYOUTS.length];
    if (t.id) root.setAttribute('data-layout', t.id); else root.removeAttribute('data-layout');
    loadFont(t);
    try { localStorage.setItem(KEY, t.id); } catch (e) {}
    return t;
  }
  const saved = LAYOUTS[index(read())];
  if (saved.id) root.setAttribute('data-layout', saved.id);
  loadFont(saved);

  const lang = () => { try { return localStorage.getItem('mm-lang') === 'en' ? 'en' : 'pl'; } catch (e) { return 'pl'; } };
  const current = () => index(root.getAttribute('data-layout') || '');
  const swatch = t => `background: linear-gradient(135deg, ${t.bg} 50%, ${t.accent} 50%)`;

  function build() {
    const box = document.createElement('div');
    box.className = 'theme-switch';
    box.innerHTML = `<div class="theme-switch__bar">
        <button type="button" class="theme-switch__arrow" data-step="-1">&#8249;</button>
        <button type="button" class="theme-switch__btn" aria-haspopup="true" aria-expanded="false">
          <span class="theme-switch__dot"></span><span class="theme-switch__label"></span><span class="theme-switch__count"></span></button>
        <button type="button" class="theme-switch__arrow" data-step="1">&#8250;</button>
      </div>
      <ul class="theme-switch__menu" role="menu" hidden>${LAYOUTS.map((t, i) =>
        `<li role="none"><button type="button" role="menuitemradio" class="theme-switch__opt" data-index="${i}">
          <span class="theme-switch__dot" style="${swatch(t)}"></span><span><span class="theme-switch__name"></span><small></small></span></button></li>`).join('')}</ul>`;
    document.body.appendChild(box);
    const btn = box.querySelector('.theme-switch__btn'), menu = box.querySelector('.theme-switch__menu');
    const [prev, next] = box.querySelectorAll('.theme-switch__arrow');

    function render() {
      const i = current(), t = LAYOUTS[i], l = lang(), en = l === 'en';
      btn.querySelector('.theme-switch__dot').setAttribute('style', swatch(t));
      btn.querySelector('.theme-switch__label').textContent = (en ? 'Layout: ' : 'Układ: ') + t[l];
      btn.querySelector('.theme-switch__count').textContent = `${i + 1}/${LAYOUTS.length}`;
      btn.setAttribute('aria-label', (en ? 'All layouts, now: ' : 'Wszystkie układy, teraz: ') + t[l]);
      prev.setAttribute('aria-label', en ? 'Previous layout' : 'Poprzedni układ');
      next.setAttribute('aria-label', en ? 'Next layout' : 'Następny układ');
      prev.title = prev.getAttribute('aria-label'); next.title = next.getAttribute('aria-label');
      box.querySelectorAll('.theme-switch__opt').forEach(o => {
        const ot = LAYOUTS[+o.dataset.index];
        o.querySelector('.theme-switch__name').textContent = ot[l];
        o.querySelector('small').textContent = en ? ot.den : ot.dpl;
        o.setAttribute('aria-checked', +o.dataset.index === i);
      });
    }
    const open = v => { menu.hidden = !v; btn.setAttribute('aria-expanded', v); };
    const step = d => { apply(current() + d); render(); };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    btn.addEventListener('click', () => open(menu.hidden));
    box.querySelectorAll('.theme-switch__opt').forEach(o => o.addEventListener('click', () => {
      apply(+o.dataset.index); render(); open(false); btn.focus();
    }));
    document.addEventListener('click', e => { if (!box.contains(e.target)) open(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); }
      if (e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1); }
    });
    document.addEventListener('click', e => { if (e.target.closest('[data-lang]')) setTimeout(render, 0); });   // PL / EN
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
