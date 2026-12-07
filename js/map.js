// Mapa połączeń (mapa/index.html): łuki rysują się, gdy mapa pojawi się na ekranie.
// Przy ograniczeniu animacji w systemie wszystko jest od razu narysowane, a ruchome kropki stoją.
(function () {
  const map = document.querySelector('.xmap');
  if (!map) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still && map.pauseAnimations) map.pauseAnimations();
  const on = () => map.classList.add('is-on');
  if (!('IntersectionObserver' in window)) return on();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { on(); io.disconnect(); } }, { threshold: .25 });
  io.observe(map);
})();
