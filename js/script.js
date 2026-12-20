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
  const DELAY = 6000, MAP_DELAY = 9000;   // zdjęcia 6 s, mapy 9 s (żeby dało się im przyjrzeć)
  const dotsBox = document.querySelector('.hero-dots');
  const delayOf = n => (heroSlides[n].dataset.copy ? MAP_DELAY : DELAY);
  dotsBox.style.setProperty('--hero-delay', DELAY + 'ms');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0, timer = null;

  // Każda zmiana to nowa warstwa (kopia zdjęcia) nakładana NA to, co akurat widać, i płynnie odsłaniana.
  // Starsze warstwy znikają dopiero, gdy nowa jest w pełni widoczna, więc nawet przy szybkim klikaniu
  // obraz zawsze przechodzi płynnie z bieżącego stanu, bez przeskoków i prześwitów tła.
  const media = heroSlides[0].parentElement;
  const card = media.querySelector('.hero-card');

  // slajd z mapą: dopasuj widok mapy do wolnego miejsca obok karty z tekstem (desktop: po prawej, telefon: nad nią)
  const fitMap = kind => {
    const maps = media.querySelectorAll(`[data-copy="${kind}"] .hero-map`);
    if (!maps.length) return;
    const fr = media.getBoundingClientRect(), W = fr.width, H = fr.height;
    const cr = (card || media).getBoundingClientRect();
    const pad = W < 640 ? 28 : 48, gap = 24;
    const [kx, ky, kw, kh] = maps[0].dataset.key.split(' ').map(Number);
    const fits = [
      { x: cr.right - fr.left + gap, y: pad, w: fr.right - cr.right - gap - pad, h: H - 2 * pad - 40 },
      { x: pad, y: pad + (W < 1024 ? 36 : 0), w: W - 2 * pad, h: cr.top - fr.top - gap - pad - (W < 1024 ? 36 : 0) },
    ].map(f => ({ ...f, s: f.w > 0 && f.h > 0 ? Math.min(f.w / kw, f.h / kh) : 0 }));
    let f = fits[0].s >= fits[1].s ? fits[0] : fits[1];
    if (f.s <= 0) f = { x: 0, y: 0, w: W, h: H, s: Math.min(W / kw, H / kh) };
    const s = f.s, vx = kx + kw / 2 - (f.x + f.w / 2) / s, vy = ky + kh / 2 - (f.y + f.h / 2) / s;
    maps.forEach(svg => {
      svg.setAttribute('viewBox', `${vx.toFixed(1)} ${vy.toFixed(1)} ${(W / s).toFixed(1)} ${(H / s).toFixed(1)}`);
      svg.querySelectorAll('.hm-pin').forEach(g => g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${(1 / s).toFixed(4)})`));
      svg.querySelectorAll('.hm-u').forEach(c => c.setAttribute('r', (c.dataset.r / s).toFixed(2)));
      svg.querySelectorAll('.hm-w').forEach(p => p.style.strokeWidth = (2 / s).toFixed(2));
    });
  };
  let copyKind = 'main';
  const setCopy = kind => {
    if (!card || kind === copyKind) return;
    copyKind = kind; card.dataset.show = kind;
    card.querySelectorAll('.hero-copy').forEach(c => {
      const on = c.dataset.copy === kind;
      c.hidden = !on; c.classList.remove('is-new');
      if (on) { void c.offsetWidth; c.classList.add('is-new'); }
    });
  };

  // Każda zmiana to nowa warstwa (kopia slajdu) nakładana NA to, co akurat widać, i płynnie odsłaniana.
  // Starsze warstwy znikają dopiero, gdy nowa jest w pełni widoczna, więc nawet przy szybkim klikaniu
  // obraz zawsze przechodzi płynnie z bieżącego stanu, bez przeskoków i prześwitów tła.
  const makeLayer = n => {
    const src = heroSlides[n], isMap = src.tagName !== 'IMG';
    const layer = src.cloneNode(isMap);
    layer.className = isMap ? 'hero-layer hero-layer--map' : 'hero-layer';
    layer.setAttribute('aria-hidden', 'true'); layer.removeAttribute('role'); layer.removeAttribute('aria-label');
    if (!isMap) { layer.alt = ''; layer.removeAttribute('fetchpriority'); }
    media.insertBefore(layer, dotsBox);
    return layer;
  };
  // Widoczna mapa to kopia slajdu, a tłumaczenie podmienia napisy tylko w oryginale,
  // więc po zmianie języka przepisujemy napisy z oryginału do kopii.
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-lang]')) return;
    setTimeout(() => media.querySelectorAll('.hero-layer--map').forEach(layer => {
      const src = media.querySelector(`.hero-slide--map[data-copy="${layer.dataset.copy}"]`);
      if (!src) return;
      const from = src.querySelectorAll('text'), to = layer.querySelectorAll('text');
      to.forEach((t, i) => { if (from[i]) t.textContent = from[i].textContent; });
    }), 0);
  });

  const fadeTo = n => {
    if (!media.classList.contains('is-layered')) {
      // pierwsza zmiana po wczytaniu: zamroź widoczny slajd jako stałą warstwę, żeby nic nie prześwitywało
      const base = makeLayer(current);
      base.classList.add('is-in'); base.style.transition = 'none';
      base.querySelector('.hero-map')?.classList.add('is-on');
      media.classList.add('is-layered');
    }
    const layer = makeLayer(n);
    const reveal = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      layer.classList.add('is-in');
      layer.querySelector('.hero-map')?.classList.add('is-on');   // łuki rysują się od nowa przy każdym pokazaniu
    }));
    layer.tagName !== 'IMG' || layer.complete ? reveal() : layer.addEventListener('load', reveal, { once: true });
    let done = false;
    const settle = () => {
      if (done || !layer.isConnected) return; done = true;
      media.classList.add('is-layered');   // oryginalne slajdy chowa CSS; widać już tylko warstwy
      let prev = layer.previousElementSibling;
      while (prev && prev.classList.contains('hero-layer')) { const p = prev.previousElementSibling; prev.remove(); prev = p; }
    };
    layer.addEventListener('transitionend', e => { if (e.target === layer && e.propertyName === 'opacity') settle(); });
    setTimeout(settle, 2200);   // na wypadek, gdyby transitionend nie przyszedł
  };

  const show = i => {
    const next = (i + heroSlides.length) % heroSlides.length;
    setCopy(heroSlides[next].dataset.copy || 'main');
    if (heroSlides[next].dataset.copy) fitMap(heroSlides[next].dataset.copy);
    if (next !== current) fadeTo(next);
    current = next;
    heroSlides.forEach((img, n) => img.classList.toggle('is-active', n === current));
    heroDots.forEach(dot => dot.setAttribute('aria-pressed', 'false'));
    dotsBox.style.setProperty('--hero-delay', delayOf(current) + 'ms');
    void dotsBox.offsetWidth; // pasek postępu startuje od zera
    heroDots[current].setAttribute('aria-pressed', 'true');
  };
  let rz;
  window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (copyKind !== 'main') fitMap(copyKind); }, 120); });
  const tick = () => { show(current + 1); timer = setTimeout(tick, delayOf(current)); };
  const start = () => { if (still) return; clearTimeout(timer); timer = setTimeout(tick, delayOf(current)); dotsBox.classList.remove('is-paused'); };
  const stop = () => { clearTimeout(timer); timer = null; dotsBox.classList.add('is-paused'); };

  heroDots.forEach((dot, n) => dot.addEventListener('click', () => { show(n); start(); }));
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}

// Kontakt: powiększenie obrazka trasy (kopia w oknie dialogowym)
(() => {
  const btn = document.querySelector('.route-zoom'), dlg = document.querySelector('.route-dialog');
  if (!btn || !dlg) return;
  const body = dlg.querySelector('.route-dialog__body');
  btn.addEventListener('click', () => {
    const img = btn.querySelector('img').cloneNode();
    img.removeAttribute('loading');
    body.replaceChildren(img);
    dlg.showModal();
  });
  dlg.querySelector('.route-dialog__close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
})();

// Kontakt: zwijany dojazd dla ciężarówek (otwiera się sam pod adresem #dojazd)
(() => {
  const tg = document.querySelector('.route-bar__toggle'), body = document.getElementById('route-body');
  if (!tg || !body) return;
  const set = open => { tg.setAttribute('aria-expanded', open); body.hidden = !open; };
  const go = smooth => requestAnimationFrame(() => document.getElementById('dojazd').scrollIntoView({ block: 'start', behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' }));
  tg.addEventListener('click', () => { const open = body.hidden; set(open); if (open) go(true); });
  const fromHash = () => {
    if (location.hash !== '#dojazd') return;
    set(true);
    go(false);
  };
  fromHash();
  addEventListener('hashchange', fromHash);
})();

// Telefon: pływający przycisk dojazdu - po pierwszym przewinięciu zostaje sama ikona
(() => {
  const fab = document.querySelector('.truck-fab');
  if (!fab) return;
  const upd = () => fab.classList.toggle('is-compact', scrollY > 40);
  upd();
  addEventListener('scroll', upd, { passive: true });
})();

// Telefon: tło-rysunek ma stałą wysokość w pikselach (pełny ekran), więc nie przeskakuje,
// gdy przeglądarka chowa lub pokazuje pasek adresu podczas przewijania
(() => {
  const set = () => document.documentElement.style.setProperty('--bg-h', Math.max(screen.height, innerHeight) + 'px');
  set();
  addEventListener('orientationchange', () => setTimeout(set, 300));
})();

// Galeria: podgląd pełnoekranowy - strzałki, klawiatura (←/→/Home/End, Esc), przesuwanie palcem, podpis
(() => {
  const all = [...document.querySelectorAll('.gallery-item')], dlg = document.querySelector('.gallery-dialog');
  if (!all.length || !dlg) return;
  let items = all;
  // układ w rzędach: zmienna liczba zdjęć w rzędzie (rytm), wysokość rzędu tak, by wypełnił szerokość
  const grid = document.querySelector('.gal-grid');
  all.forEach(it => it.style.setProperty('--r', '1.5')); // miniatury zawsze 3:2 (przycięte), pełne zdjęcie w podglądzie
  const layout = () => {
    if (!grid || grid.closest('[hidden]')) return;
    const W = grid.clientWidth, gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    const pat = W >= 1000 ? [2, 3, 4, 3] : W >= 560 ? [2, 3] : [1, 2, 2];
    let i = 0, p = 0;
    while (i < items.length) {
      const row = items.slice(i, i + pat[p++ % pat.length]);
      const rs = row.reduce((a, it) => a + parseFloat(it.style.getPropertyValue('--r')), 0);
      let h = (W - 1 - gap * (row.length - 1)) / rs;
      if (i + row.length >= items.length && row.length < 2 && W >= 560) h = Math.min(h, W / 3 / rs * 1.5);
      row.forEach(it => { const w = h * parseFloat(it.style.getPropertyValue('--r')); it.style.width = w.toFixed(2) + 'px'; it.style.height = h.toFixed(2) + 'px'; });
      i += row.length;
    }
    grid.classList.add('is-laid');
  };
  layout();
  new ResizeObserver(layout).observe(grid);
  // albumy: kliknięcie w spis lub kafelek (#id w adresie) rozwija pod spodem tylko ten album
  const albumSec = document.getElementById('album'), albumH = document.getElementById('album-h');
  const links = [...document.querySelectorAll('[data-album]:not(.gallery-item)')];
  const catName = c => { const l = links.find(x => x.dataset.album === c); return l ? (l.querySelector('.gal-card__t') || l).textContent : ''; };
  const open = (id, scroll) => {
    if (!albumSec) return;
    if (!all.some(it => it.dataset.album === id)) { albumSec.hidden = true; links.forEach(l => l.classList.remove('is-active')); return; }
    albumSec.hidden = false;
    albumH.textContent = catName(id);
    links.forEach(l => l.classList.toggle('is-active', l.dataset.album === id));
    const ids = [...new Set(all.map(it => it.dataset.album))], nx = ids[(ids.indexOf(id) + 1) % ids.length], next = albumSec.querySelector('.gal-next');
    if (next) {
      next.href = '#' + nx; next.querySelector('.gal-next__name').textContent = catName(nx); next.parentElement.hidden = ids.length < 2;
      const cover = links.find(l => l.dataset.album === nx)?.querySelector('img'), pic = next.querySelector('.gal-next__pic');
      if (cover) pic.replaceChildren(Object.assign(document.createElement('img'), { src: cover.getAttribute('src'), alt: '', width: 720, height: 478, loading: 'lazy', decoding: 'async' }));
    }
    items = all.filter(it => { const on = it.dataset.album === id; it.hidden = !on; it.classList.remove('is-in'); return on; });
    layout();
    items.forEach((it, i) => { it.style.setProperty('--i', i); void it.offsetWidth; it.classList.add('is-in'); });
    albumSec.dispatchEvent(new Event('gal:open'));
    if (scroll) { albumSec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); albumH.focus({ preventScroll: true }); }
  };
  // pływający przycisk „Albumy”: widoczny tylko, gdy album wypełnia ekran (nie przy kafelkach);
  // po kliknięciu chowa się od razu i przewija do kafelków (album zostaje otwarty)
  const back = document.querySelector('.gal-back'), cardsSec = document.getElementById('albumy');
  if (back && albumSec && cardsSec) {
    back.hidden = false;
    let hold = false, tick = 0;
    const upd = () => {
      tick = 0;
      const r = albumSec.getBoundingClientRect(), c = cardsSec.getBoundingClientRect();
      back.classList.toggle('is-on', !hold && !albumSec.hidden && r.top < innerHeight * .2 && r.bottom > innerHeight * .5 && c.bottom < innerHeight * .2);
    };
    addEventListener('scroll', () => { if (!tick) tick = requestAnimationFrame(upd); }, { passive: true });
    addEventListener('resize', upd);
    back.addEventListener('click', () => {
      hold = true; back.classList.remove('is-on');
      cardsSec.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      const a = links.find(l => l.classList.contains('is-active'));
      if (a) a.focus({ preventScroll: true });
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      setTimeout(() => { hold = false; upd(); }, 1200);
    });
    albumSec.addEventListener('gal:open', () => setTimeout(upd, 900));
  }
  const fromHash = scroll => open(decodeURIComponent(location.hash.slice(1)), scroll);
  addEventListener('hashchange', () => fromHash(true));
  links.forEach(l => l.addEventListener('click', () => { if (location.hash === '#' + l.dataset.album) open(l.dataset.album, true); }));
  if (location.hash) fromHash(true);
  const img = Object.assign(document.createElement('img'), { className: 'gallery-dialog__img', alt: '' });
  dlg.querySelector('.gallery-dialog__fig').prepend(img); // tworzony w JS: pusty <img> w HTML byłby oznaczony jako brakujący
  const title = dlg.querySelector('.gallery-dialog__title'),
    count = dlg.querySelector('.gallery-dialog__count');
  let cur = 0;
  const show = i => {
    cur = (i + items.length) % items.length;
    const it = items[cur], th = it.querySelector('img');
    img.classList.remove('is-swap'); void img.offsetWidth; img.classList.add('is-swap');
    img.src = it.dataset.full; img.alt = th.alt;
    title.textContent = catName(it.dataset.album);
    count.textContent = `${cur + 1} / ${items.length}`;
    [cur + 1, cur - 1].forEach(j => { new Image().src = items[(j + items.length) % items.length].dataset.full; });
  };
  all.forEach(it => it.addEventListener('click', () => { show(items.indexOf(it)); dlg.showModal(); }));
  dlg.querySelector('.gallery-dialog__prev').addEventListener('click', () => show(cur - 1));
  dlg.querySelector('.gallery-dialog__next').addEventListener('click', () => show(cur + 1));
  dlg.querySelector('.gallery-dialog__close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.classList.contains('gallery-dialog__fig')) dlg.close(); });
  dlg.addEventListener('keydown', e => {
    const k = { ArrowLeft: cur - 1, ArrowRight: cur + 1, Home: 0, End: items.length - 1 }[e.key];
    if (k !== undefined) { e.preventDefault(); show(k); }
  });
  // po zamknięciu myszką/palcem bez obwódki fokusu; klawiaturą fokus wraca na zdjęcie (z obwódką)
  let byKey = false;
  addEventListener('keydown', () => { byKey = true; }, true);
  addEventListener('pointerdown', () => { byKey = false; }, true);
  dlg.addEventListener('close', () => { if (byKey) items[cur].focus(); else setTimeout(() => document.activeElement?.blur()); });
  let x0 = null, y0 = 0;
  dlg.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  dlg.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
  });
})();

// Park maszynowy: filtr z adresu (np. #spawanie z tagów w galerii)
(() => {
  const btns = [...document.querySelectorAll('.filter[data-filter]')];
  if (!btns.length) return;
  const fromHash = () => { const b = btns.find(b => '#' + b.dataset.filter === location.hash); if (b) b.click(); };
  fromHash(); addEventListener('hashchange', fromHash);
})();

// Animacja wejścia podstron: po jej zakończeniu zdejmujemy klasę, żeby ukrywane później elementy (np. filtr maszyn) nie animowały się ponownie
setTimeout(() => document.documentElement.classList.remove('is-entering'), 2000);

// Animacja przy przewijaniu (raz): sekcje oznaczone data-reveal (O firmie: lista zasad, Mapa: lista krajów).
// Elementy wjeżdżają po kolei; bez JS albo przy ograniczonym ruchu wszystko jest widoczne od razu.
(() => {
  const boxes = document.querySelectorAll('[data-reveal]');
  if (!boxes.length || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  boxes.forEach(box => {
    box.querySelectorAll('h2, h3, li').forEach((el, i) => { el.classList.add('reveal-item'); el.style.setProperty('--i', i); });
    box.classList.add('reveal-wait');
  });
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.replace('reveal-wait', 'reveal-in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -12% 0px' });
  boxes.forEach(b => io.observe(b));
})();

// O firmie: statystyki - liczby odliczają od zera, oś czasu, słupki i obrazki rosną, gdy blok wejdzie na ekran
document.querySelectorAll('.about-stats').forEach(box => {
  // jednostki obrazków (ludziki, kwadraty, bloczki, kropki) i kolejność warstw stosu blach
  box.querySelectorAll('.viz--units').forEach(v => {
    const key = v.querySelector('.viz__key');
    for (let i = 0; i < +v.dataset.n; i++) { const u = document.createElement('i'); u.style.setProperty('--i', i); v.insertBefore(u, key); }
  });
  box.querySelectorAll('.viz--sheets i').forEach((u, i) => u.style.setProperty('--i', i));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const nums = [...box.querySelectorAll('.about-num')].map(el => {
    const m = el.textContent.match(/^([\d\u00a0 ]+)(.*)$/);
    return m ? { el, n: parseInt(m[1].replace(/[\u00a0 ]/g, ''), 10), rest: m[2], text: el.textContent } : null;
  }).filter(Boolean);
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  box.classList.add('is-wait');
  const io = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    box.classList.add('is-in'); requestAnimationFrame(() => box.classList.remove('is-wait'));
    if (!nums.length) return;
    const t0 = performance.now(), dur = 1400;
    const step = t => {
      const k = Math.min(1, (t - t0) / dur), ease = 1 - Math.pow(1 - k, 3);
      nums.forEach(o => { o.el.textContent = k < 1 ? fmt(Math.round(o.n * ease)) + o.rest : o.text; });
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { rootMargin: '0px 0px -15% 0px' });
  io.observe(box);
});
