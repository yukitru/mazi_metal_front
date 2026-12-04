const menu = document.querySelector('.menu');

// otwieranie/zamykanie menu mobilnego
document.querySelector('.burger').addEventListener('click', () => menu.classList.toggle('open'));

// zamykanie menu mobilnego po kliknięciu w link
document.querySelectorAll('.menu a').forEach(a =>
  a.addEventListener('click', () => menu.classList.remove('open'))
);
