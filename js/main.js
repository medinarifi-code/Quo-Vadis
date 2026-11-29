// Navigation, Animationen (Scroll-Reveal, Parallax), Öffnungsstatus, Jahr im Footer
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Header + Parallax ----------
  var heroInner = document.querySelector('.hero-inner');
  var candles = document.querySelector('.candles');
  var embers = document.querySelector('.embers');
  var ticking = false;
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 40);
    if (reduce || ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = Math.min(window.scrollY, window.innerHeight);
      if (heroInner) {
        heroInner.style.transform = 'translate3d(0,' + (y * 0.35) + 'px,0)';
        heroInner.style.opacity = String(Math.max(0, 1 - y / (window.innerHeight * 0.7)));
      }
      if (candles) candles.style.transform = 'translate3d(0,' + (y * 0.15) + 'px,0)';
      if (embers) embers.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      header.classList.toggle('menu-open', open);
      toggle.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        links.classList.remove('open');
        header.classList.remove('menu-open');
        toggle.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ---------- Scroll-Reveal (gestaffelt) ----------
  var groups = [
    '#reservieren .reserve-grid > div:first-child > *',
    '#reservieren .info-list li',
    '#reservation-form .field',
    '#reservation-form .form-actions, #reservation-form .privacy-note',
    '#besuch .visit-grid > div > *',
    '#besuch .hours tr',
    '#besuch .map',
    '.site-footer .footer-grid > *'
  ];
  var targets = [];
  groups.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) {
      if (el.classList.contains('hp')) return;
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--d', Math.min(i, 10) * 0.07 + 's');
      targets.push(el);
    });
  });
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ---------- Öffnungsstatus „Jetzt geöffnet“ ----------
  var OPEN = 10 * 60, CLOSE = 23 * 60 + 30; // täglich 10:00–23:30
  var now = new Date();
  var mins = now.getHours() * 60 + now.getMinutes();
  var openNow = mins >= OPEN && mins < CLOSE;
  var box = document.getElementById('open-now');
  if (box) {
    box.hidden = false;
    box.classList.toggle('is-open', openNow);
    box.querySelector('.txt').textContent = openNow
      ? 'Jetzt geöffnet – heute bis 23:30 Uhr'
      : (mins < OPEN ? 'Derzeit geschlossen – heute ab 10:00 Uhr geöffnet' : 'Derzeit geschlossen – morgen ab 10:00 Uhr geöffnet');
  }
  var rows = document.querySelectorAll('#besuch .hours tr');
  var day = now.getDay(); // 0 = So
  var idx = day === 0 ? 2 : (day === 6 ? 1 : 0);
  if (rows[idx]) rows[idx].classList.add('today');

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
