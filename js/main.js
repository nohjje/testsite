/* ============================================================
   SLIDE
   ============================================================ */
(function () {
  const items = document.querySelectorAll('.slide-item');
  const dots  = document.querySelectorAll('.dot');
  const btnPrev = document.querySelector('.slide-btn.prev');
  const btnNext = document.querySelector('.slide-btn.next');

  if (!items.length) return;

  let current = 0;
  let timer = null;
  const INTERVAL = 4000;

  function goTo(index) {
    items[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (index + items.length) % items.length;
    items[current].classList.add('active');
    dots[current].classList.add('active');
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() {
    timer = setInterval(next, INTERVAL);
  }

  function resetAuto() {
    clearInterval(timer);
    startAuto();
  }

  btnNext.addEventListener('click', function () { next(); resetAuto(); });
  btnPrev.addEventListener('click', function () { prev(); resetAuto(); });

  dots.forEach(function (dot, i) {
    dot.addEventListener('click', function () { goTo(i); resetAuto(); });
  });

  startAuto();
})();
