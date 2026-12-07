// Strona Park maszynowy: rozwijanie kart i filtrowanie (menu i reszta interakcji: assets/system.js)

// karty maszyn: kliknięcie rozwija szczegóły i duże zdjęcie (otwarta jest tylko jedna karta)
const machineCards = document.querySelectorAll('.mcard[data-cat]');
const setOpen = (card, open) => {
  card.classList.toggle('open', open);
  card.querySelector('.mcard-toggle').setAttribute('aria-expanded', open);
  card.querySelector('.mcard-more').hidden = !open;
};
machineCards.forEach(card =>
  card.querySelector('.mcard-toggle').addEventListener('click', () => {
    const open = !card.classList.contains('open');
    machineCards.forEach(c => c !== card && setOpen(c, false));
    setOpen(card, open);
    if (open) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  })
);

// filtrowanie kart maszyn po kategorii - z płynnym przejściem:
// 1) widoczne karty znikają, 2) siatka płynnie zmienia wysokość, 3) nowe karty pojawiają się po kolei
const filters = document.querySelectorAll('.filter[data-filter]');
const mgrid = document.querySelector('.mgrid');
if (mgrid) {
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let filterRun = 0;

function applyFilter(cat) {
  const run = ++filterRun;
  const matches = card => cat === 'all' || card.dataset.cat === cat;
  const swap = () => machineCards.forEach(card => {
    card.getAnimations().forEach(an => an.cancel());
    card.hidden = !matches(card);
    if (card.hidden) setOpen(card, false);
  });

  if (reduceMotion.matches || !mgrid.animate) { swap(); return; }

  mgrid.getAnimations().forEach(an => an.cancel());
  const startH = mgrid.offsetHeight;
  const visible = [...machineCards].filter(c => !c.hidden);
  const fadeOut = visible.map(c => c.animate(
    [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.96)' }],
    { duration: 160, easing: 'ease-in', fill: 'forwards' }
  ).finished.catch(() => {}));

  Promise.all(fadeOut).then(() => {
    if (run !== filterRun) return; // w międzyczasie kliknięto inny filtr
    swap();
    const endH = mgrid.offsetHeight;
    mgrid.style.overflow = 'hidden'; // karty nie wychodzą poza siatkę, gdy ta rośnie
    mgrid.animate([{ height: startH + 'px' }, { height: endH + 'px' }],
      { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' })
      .finished.catch(() => {}).then(() => { if (run === filterRun) mgrid.style.overflow = ''; });
    [...machineCards].filter(c => !c.hidden).forEach((c, i) => c.animate(
      [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: 300, delay: Math.min(i, 8) * 45, easing: 'ease-out', fill: 'backwards' }
    ));
  });
}

// przełącznik widoku: siatka albo lista (wybór zapamiętany w przeglądarce)
const viewBtns = document.querySelectorAll('.view-btn[data-view]');
const setView = (view, animate) => {
  const apply = () => {
    mgrid.classList.toggle('is-list', view === 'list');
    viewBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  };
  if (!animate || reduceMotion.matches || !mgrid.animate) { apply(); return; }
  mgrid.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in' }).finished.then(() => {
    apply();
    mgrid.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out' });
  });
};
try { if (localStorage.getItem('mm-view') === 'list') setView('list', false); } catch (e) {}
viewBtns.forEach(b => b.addEventListener('click', () => {
  if (b.getAttribute('aria-pressed') === 'true') return;
  setView(b.dataset.view, true);
  try { localStorage.setItem('mm-view', b.dataset.view); } catch (e) {}
}));

filters.forEach(btn =>
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return;
    filters.forEach(b => b.setAttribute('aria-pressed', b === btn));
    applyFilter(btn.dataset.filter);
  })
);
}

// Strona główna: zdjęcia w hero - same zmieniają się co kilka sekund, kropki pozwalają przełączyć ręcznie
const heroSlides = document.querySelectorAll('.hero-slide');
const heroDots = document.querySelectorAll('.hero-dot');
if (heroSlides.length > 1 && heroDots.length === heroSlides.length) {
  const DELAY = 6000;
  const dotsBox = document.querySelector('.hero-dots');
  dotsBox.style.setProperty('--hero-delay', DELAY + 'ms');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0, timer = null;

  // Każda zmiana to nowa warstwa (kopia zdjęcia) nakładana NA to, co akurat widać, i płynnie odsłaniana.
  // Starsze warstwy znikają dopiero, gdy nowa jest w pełni widoczna, więc nawet przy szybkim klikaniu
  // obraz zawsze przechodzi płynnie z bieżącego stanu, bez przeskoków i prześwitów tła.
  const media = heroSlides[0].parentElement;
  const fadeTo = n => {
    if (!media.classList.contains('is-layered')) {
      // pierwsza zmiana po wczytaniu: zamroź widoczne zdjęcie jako stałą warstwę, żeby nic nie prześwitywało
      const base = heroSlides[current].cloneNode(false);
      base.className = 'hero-layer is-in';
      base.style.transition = 'none';
      base.alt = ''; base.setAttribute('aria-hidden', 'true'); base.removeAttribute('fetchpriority');
      media.insertBefore(base, dotsBox);
      media.classList.add('is-layered');
    }
    const layer = heroSlides[n].cloneNode(false);
    layer.className = 'hero-layer';
    layer.alt = ''; layer.setAttribute('aria-hidden', 'true'); layer.removeAttribute('fetchpriority');
    media.insertBefore(layer, dotsBox);
    const reveal = () => requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('is-in')));
    layer.complete ? reveal() : layer.addEventListener('load', reveal, { once: true });
    let done = false;
    const settle = () => {
      if (done || !layer.isConnected) return; done = true;
      media.classList.add('is-layered');   // oryginalne zdjęcia chowa CSS; widać już tylko warstwy
      let prev = layer.previousElementSibling;
      while (prev && prev.classList.contains('hero-layer')) { const p = prev.previousElementSibling; prev.remove(); prev = p; }
    };
    layer.addEventListener('transitionend', e => { if (e.propertyName === 'opacity') settle(); });
    setTimeout(settle, 2200);   // na wypadek, gdyby transitionend nie przyszedł
  };

  const show = i => {
    const next = (i + heroSlides.length) % heroSlides.length;
    if (next !== current) fadeTo(next);
    current = next;
    heroSlides.forEach((img, n) => img.classList.toggle('is-active', n === current));
    heroDots.forEach(dot => dot.setAttribute('aria-pressed', 'false'));
    void dotsBox.offsetWidth; // pasek postępu startuje od zera
    heroDots[current].setAttribute('aria-pressed', 'true');
  };
  const start = () => { if (still) return; clearInterval(timer); timer = setInterval(() => show(current + 1), DELAY); dotsBox.classList.remove('is-paused'); };
  const stop = () => { clearInterval(timer); timer = null; dotsBox.classList.add('is-paused'); };

  heroDots.forEach((dot, n) => dot.addEventListener('click', () => { show(n); start(); }));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}
