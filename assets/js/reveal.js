/**
 * Reveal elements on scroll.
 *
 * Replaces the template's AOS library. AOS measured every element's position
 * once, when the page loaded, and never measured again. Because the images are
 * lazy-loaded the page kept getting taller after that, so the cached positions
 * went stale and whole sections stayed invisible until the visitor scrolled far
 * past them. IntersectionObserver reads the real position at the moment the
 * visitor scrolls, so no section can be missed.
 */
(function () {
  'use strict';

  var SELECTOR = '[data-aos]';
  var observer = null;

  function show(el) {
    el.classList.add('aos-animate');
  }

  function watch(el) {
    if (observer) observer.observe(el);
    else show(el);
  }

  function init() {
    var nodes = document.querySelectorAll(SELECTOR);

    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(nodes, show);
      return;
    }

    observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          show(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });

    Array.prototype.forEach.call(nodes, function (el) {
      // Already scrolled past (page reopened at an offset): show, don't wait.
      if (el.getBoundingClientRect().bottom < 0) show(el);
      else watch(el);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Anything on screen when the page finishes loading is shown straight away,
  // whatever the lazy images did to the layout in the meantime.
  window.addEventListener('load', function () {
    Array.prototype.forEach.call(document.querySelectorAll(SELECTOR + ':not(.aos-animate)'), function (el) {
      var box = el.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) show(el);
    });
  });

  // Safety net: if a scroll jump skips over an element, IntersectionObserver can
  // miss it. Once scrolling settles, show anything that is on screen.
  var sweepTimer = null;
  function sweep() {
    Array.prototype.forEach.call(document.querySelectorAll(SELECTOR + ':not(.aos-animate)'), function (el) {
      var box = el.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) show(el);
    });
  }
  window.addEventListener('scroll', function () {
    clearTimeout(sweepTimer);
    sweepTimer = setTimeout(sweep, 120);
  }, { passive: true });

  // The portfolio grid re-sorts with Isotope; catch whatever it brings back.
  document.addEventListener('expert:grid-filtered', function () {
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll(SELECTOR + ':not(.aos-animate)'), watch);
    }, 50);
  });
})();
