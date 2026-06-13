/**
 * dep-explorer — landing page
 * Minimal module for interactive enhancements.
 */

(function () {
  'use strict';

  const doc = document;
  const win = window;

  /**
   * Smooth scroll for internal anchor links.
   * Gracefully degrades if the browser doesn't support scroll-behavior.
   */
  function initSmoothScroll() {
    const links = doc.querySelectorAll('a[href^="#"]:not([href="#"])');

    links.forEach(function (link) {
      link.addEventListener('click', function (e) {
        const targetId = link.getAttribute('href');
        if (!targetId) return;

        const target = doc.querySelector(targetId);
        if (!target) return;

        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Update focus for assistive tech
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      });
    });
  }

  /**
   * Intersection Observer for fade-in animations.
   * Enhances the perceived performance on scroll.
   */
  function initScrollReveal() {
    if (!('IntersectionObserver' in win)) return;

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    const targets = doc.querySelectorAll(
      '.feature-card, .step, .usage-card, .usage-example'
    );

    targets.forEach(function (el) {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /**
   * Keyboard shortcut: Escape closes any focused element.
   */
  function initKeyboardSupport() {
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        const active = doc.activeElement;
        if (active && active !== doc.body) {
          active.blur();
        }
      }
    });
  }

  // Boot
  initSmoothScroll();
  initScrollReveal();
  initKeyboardSupport();

  // Expose for debugging
  win.__depExplorer = { version: '1.0.0' };
})();
