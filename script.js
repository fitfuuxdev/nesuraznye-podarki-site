(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Шапка, прогресс, мобильный бар ---------- */

  var header = document.getElementById('header');
  var progress = document.getElementById('scrollProgress');
  var mobileCta = document.getElementById('mobileCta');
  var lastScroll = 0;

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle('is-stuck', y > 24);
    if (progress && docHeight > 0) {
      progress.style.width = Math.min(100, (y / docHeight) * 100) + '%';
    }
    if (mobileCta) {
      mobileCta.classList.toggle('is-visible', y > 600 && y < docHeight - 200);
    }
    lastScroll = y;
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Мобильное меню ---------- */

  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');

  function closeMenu() {
    document.body.classList.remove('menu-open', 'is-locked');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    if (menu) menu.setAttribute('aria-hidden', 'true');
  }

  var menuClose = document.getElementById('menuClose');
  if (menuClose) menuClose.addEventListener('click', closeMenu);

  if (burger && menu) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      document.body.classList.toggle('is-locked', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  /* ---------- Появление блоков ---------- */

  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  if (!('IntersectionObserver' in window) || reduceMotion) {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.02 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });

    // Страховка для переходов по якорям: показываем то, что уже в кадре
    var sweep = function () {
      revealEls.forEach(function (el) {
        if (el.classList.contains('is-visible')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add('is-visible');
        }
      });
    };

    window.addEventListener('load', function () { setTimeout(sweep, 300); });
    window.addEventListener('hashchange', function () { setTimeout(sweep, 500); });
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () { setTimeout(sweep, 600); });
    });

    // Фоновая вкладка: не держим контент скрытым
    if (document.visibilityState === 'hidden') {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') setTimeout(sweep, 120);
    });
  }

  /* ---------- Счётчики ---------- */

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var duration = 1400;
    var start = null;

    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var value = target * eased;
      el.textContent = decimals ? value.toFixed(decimals).replace('.', ',') : Math.round(value).toString();
      if (p < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  var counters = document.querySelectorAll('[data-count]');
  var setFinal = function (el) {
    var d = parseInt(el.getAttribute('data-decimals') || '0', 10);
    el.textContent = d
      ? parseFloat(el.getAttribute('data-count')).toFixed(d).replace('.', ',')
      : el.getAttribute('data-count');
  };

  if (document.visibilityState === 'hidden') {
    counters.forEach(setFinal);
  } else if (reduceMotion) {
    counters.forEach(function (el) {
      var d = parseInt(el.getAttribute('data-decimals') || '0', 10);
      el.textContent = d
        ? parseFloat(el.getAttribute('data-count')).toFixed(d).replace('.', ',')
        : el.getAttribute('data-count');
    });
  } else if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ---------- Полоски рейтинга ---------- */

  var bars = document.getElementById('ratingBars');
  if (bars) {
    var fillBars = function () {
      bars.querySelectorAll('.bar__fill').forEach(function (fill) {
        fill.style.width = fill.getAttribute('data-width') + '%';
      });
    };
    if (!('IntersectionObserver' in window) || reduceMotion) {
      fillBars();
    } else {
      var barObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            fillBars();
            barObserver.disconnect();
          }
        });
      }, { threshold: 0.4 });
      barObserver.observe(bars);
    }
  }

  /* ---------- Табы цен ---------- */

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', t === tab ? 'true' : 'false');
      });

      var panels = document.querySelectorAll('.price-panel');
      panels.forEach(function (panel) {
        var active = panel.id === tab.getAttribute('aria-controls');
        panel.hidden = !active;
        panel.classList.remove('is-entering');
        if (active && !reduceMotion) {
          void panel.offsetWidth;
          panel.classList.add('is-entering');
        }
      });
    });
  });

  /* ---------- Лента отзывов ---------- */

  var rail = document.getElementById('reviewsRail');
  var prevBtn = document.getElementById('railPrev');
  var nextBtn = document.getElementById('railNext');

  function railStep() {
    var card = rail && rail.querySelector('.review');
    if (!card) return 320;
    var gap = parseFloat(getComputedStyle(rail).columnGap || '18') || 18;
    return card.getBoundingClientRect().width + gap;
  }

  function updateRailButtons() {
    if (!rail || !prevBtn || !nextBtn) return;
    var max = rail.scrollWidth - rail.clientWidth - 2;
    prevBtn.disabled = rail.scrollLeft <= 2;
    nextBtn.disabled = rail.scrollLeft >= max;
  }

  if (rail) {
    if (prevBtn) prevBtn.addEventListener('click', function () { rail.scrollBy({ left: -railStep(), behavior: 'smooth' }); });
    if (nextBtn) nextBtn.addEventListener('click', function () { rail.scrollBy({ left: railStep(), behavior: 'smooth' }); });
    rail.addEventListener('scroll', updateRailButtons, { passive: true });
    updateRailButtons();

    // Перетаскивание мышью
    var isDown = false, startX = 0, startLeft = 0;
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      isDown = true; startX = e.clientX; startLeft = rail.scrollLeft;
      rail.style.cursor = 'grabbing';
    });
    window.addEventListener('pointerup', function () {
      isDown = false;
      rail.style.cursor = '';
    });
    window.addEventListener('pointermove', function (e) {
      if (!isDown) return;
      rail.scrollLeft = startLeft - (e.clientX - startX);
    });
  }

  /* ---------- «Читать целиком» в отзывах ---------- */

  document.querySelectorAll('.review__more').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.parentElement.querySelector('.review__text');
      if (!text) return;
      var open = text.classList.toggle('is-open');
      btn.textContent = open ? 'Свернуть' : 'Читать целиком';
    });
  });

  /* ---------- Параллакс ---------- */

  var heroImg = document.querySelector('.js-hero-img');
  var wrapImg = document.querySelector('.wrap__media img');

  if (!reduceMotion) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (heroImg && y < window.innerHeight * 1.2) {
          heroImg.style.transform = 'translate3d(0,' + (y * 0.06).toFixed(2) + 'px,0) scale(1.08)';
        }
        if (wrapImg) {
          var rect = wrapImg.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            var offset = (rect.top - window.innerHeight / 2) * -0.02;
            wrapImg.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0) scale(1.08)';
          }
        }
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- Загрузка героя ---------- */

  if (heroImg) {
    if (heroImg.complete) {
      heroImg.classList.add('is-loaded');
    } else {
      heroImg.addEventListener('load', function () { heroImg.classList.add('is-loaded'); });
    }
  }

  /* ---------- Лайтбокс ---------- */

  var shots = Array.prototype.slice.call(document.querySelectorAll('#galleryGrid .shot'));
  var lightbox = document.getElementById('lightbox');
  var lbImage = document.getElementById('lbImage');
  var lbCount = document.getElementById('lbCount');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');
  var current = 0;
  var lastFocus = null;

  var galleryData = shots.map(function (shot) {
    var img = shot.querySelector('img');
    return { src: img.getAttribute('src'), alt: img.getAttribute('alt') || '' };
  });

  function showSlide(index) {
    if (!galleryData.length) return;
    current = (index + galleryData.length) % galleryData.length;
    var item = galleryData[current];
    lbImage.src = item.src;
    lbImage.alt = item.alt;
    lbCount.textContent = (current + 1) + ' / ' + galleryData.length;
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocus = document.activeElement;
    showSlide(index);
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked', 'lightbox-open');
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked', 'lightbox-open');
    if (lastFocus) lastFocus.focus();
  }

  shots.forEach(function (shot, index) {
    shot.addEventListener('click', function () { openLightbox(index); });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', function () { showSlide(current - 1); });
  if (lbNext) lbNext.addEventListener('click', function () { showSlide(current + 1); });

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showSlide(current - 1);
    if (e.key === 'ArrowRight') showSlide(current + 1);
  });

  /* Проверка поддержки свайпа в лайтбоксе */
  var touchStartX = null;
  if (lightbox) {
    lightbox.addEventListener('touchstart', function (e) {
      touchStartX = e.touches[0].clientX;
    }, { passive: true });

    lightbox.addEventListener('touchend', function (e) {
      if (touchStartX === null) return;
      var dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 60) showSlide(current + (dx < 0 ? 1 : -1));
      touchStartX = null;
    }, { passive: true });
  }

  /* ---------- Активная ссылка в меню ---------- */

  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (section) { sectionObserver.observe(section); });
  }
})();







