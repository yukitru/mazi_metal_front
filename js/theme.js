// Tryb jasny / nocny: przycisk ze słońcem i księżycem w menu (za "Zapytaj o wycenę").
// Ładowany w <head>, więc tryb jest ustawiony, zanim strona się narysuje. Wybór zapamiętany w przeglądarce;
// bez wyboru strona otwiera się w trybie jasnym.
(function () {
  const KEY = 'mm-mode', root = document.documentElement;
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const saved = get(KEY);
  const dark = saved === 'dark'; // domyślnie jasny; nocny tylko po kliknięciu przełącznika
  // data-tone czyta system.css (ciemna stopka na ciemnej stronie); system.js ustawia go tylko raz przy
  // wczytaniu strony, więc przy przełączaniu trybu trzeba go zmieniać razem z data-theme
  function setMode(isDark) {
    if (isDark) root.setAttribute('data-theme', 'dark'); else root.removeAttribute('data-theme');
    root.dataset.tone = isDark ? 'dark' : 'light';
  }
  setMode(dark);
  // animacja wejścia podstron: klasa tylko na pierwsze ~2 s (js/script.js ją zdejmuje), bez niej nic się nie animuje
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) root.classList.add('is-entering');

  function render(btn) {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const T = { pl: ['Włącz tryb jasny', 'Włącz tryb nocny'], en: ['Switch to light mode', 'Switch to night mode'],
      de: ['Hellen Modus einschalten', 'Nachtmodus einschalten'], nl: ['Lichte modus aanzetten', 'Nachtmodus aanzetten'] };
    const label = (T[get('mm-lang')] || T.pl)[isDark ? 0 : 1];
    btn.setAttribute('aria-label', label); btn.title = label;
    btn.setAttribute('aria-pressed', isDark);
  }
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.mode-toggle').forEach(btn => {
      render(btn);
      btn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        setMode(next === 'dark');
        try { localStorage.setItem(KEY, next); } catch (e) {}
        document.querySelectorAll('.mode-toggle').forEach(render);
      });
    });
    document.addEventListener('click', e => { if (e.target.closest('[data-lang]')) setTimeout(() => document.querySelectorAll('.mode-toggle').forEach(render), 0); });
  });
})();
