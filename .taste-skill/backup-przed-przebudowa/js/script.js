const menu = document.querySelector('.menu');
const burger = document.querySelector('.burger');

// otwieranie/zamykanie menu mobilnego
burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', open);
});

// zamykanie menu mobilnego po kliknięciu w link
document.querySelectorAll('.menu a').forEach(a =>
  a.addEventListener('click', () => {
    menu.classList.remove('open');
    burger.setAttribute('aria-expanded', false);
  })
);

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

filters.forEach(btn =>
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return;
    filters.forEach(b => b.setAttribute('aria-pressed', b === btn));
    applyFilter(btn.dataset.filter);
  })
);
