// Progressive enhancement only: every page works without this file.
// 1. Email sign-up: the hub sends people back with ?m=<result>; show what happened.
// 2. Stats count up from zero when they come into view (as on VISI Research).
//    Screen readers get the final number from a hidden copy. Skipped for reduced motion.
// 3. The mobile menu closes on Escape, when a link in it is followed and when the
//    window grows past the mobile layout; while open it stops the page scrolling
//    and makes the page behind it inert.
// 4. The footer sign-up loads Cloudflare Turnstile only when someone focuses it.
(function () {
  'use strict';

  /* 1. sign-up result */
  var messages = {
    sent: 'Check your inbox. We sent a link to confirm your address; nothing is mailed until you click it.',
    invalid: "That address doesn't look right. Check it and try again.",
    busy: 'Too many sign-ups just now. Try again in an hour.',
    off: "Sign-up opens soon. Email isn't sending yet.",
    check: "We couldn't confirm you're a person. Wait for the check above the button to finish, then try again.",
  };
  var result = messages[new URLSearchParams(location.search).get('m')];
  if (result) {
    var statuses = document.querySelectorAll('[data-nl-status]');
    statuses.forEach(function (s) { s.textContent = result; s.hidden = false; });
    if (statuses[0] && !location.hash) statuses[0].closest('form').scrollIntoView({ block: 'center' });
  }

  /* 2. count up */
  var cells = Array.prototype.slice.call(document.querySelectorAll('.stats dt'));
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (cells.length && 'IntersectionObserver' in window && !still) {
    var format = new Intl.NumberFormat('en-US');
    var DURATION = 1400;
    var easeOut = function (t) { return 1 - Math.pow(1 - t, 4); };
    var run = function (el) {
      var target = Number(el.getAttribute('data-target'));
      var shown = el.querySelector('[data-count]');
      var start = performance.now();
      var step = function (now) {
        var t = Math.min(1, (now - start) / DURATION);
        shown.textContent = format.format(Math.round(target * easeOut(t)));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        run(entry.target);
      });
    }, { threshold: 0.6 });
    cells.forEach(function (el) {
      var final = el.textContent.trim();
      if (!/^\d[\d,]*$/.test(final)) return;
      el.setAttribute('data-target', final.replace(/,/g, ''));
      el.textContent = '';
      var hidden = document.createElement('span');
      hidden.className = 'sr-only';
      hidden.textContent = final;
      var moving = document.createElement('span');
      moving.setAttribute('aria-hidden', 'true');
      moving.setAttribute('data-count', '');
      moving.textContent = '0';
      el.appendChild(hidden);
      el.appendChild(moving);
      observer.observe(el);
    });
  }

  /* 3. mobile menu */
  var menu = document.querySelector('details.menu');
  if (menu) {
    var close = function () { menu.open = false; };
    var behind = [document.querySelector('main'), document.querySelector('.site-foot')].filter(Boolean);
    menu.addEventListener('toggle', function () {
      document.documentElement.classList.toggle('menu-open', menu.open);
      // The open menu covers the page, so keep focus and screen readers out of what is behind it.
      behind.forEach(function (el) { el.inert = menu.open; });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.open) { close(); menu.querySelector('summary').focus(); }
    });
    menu.addEventListener('click', function (event) { if (event.target.closest('a')) close(); });
    // The menu is hidden from 1280px up; close it there so the page doesn't stay locked.
    var desktop = window.matchMedia && window.matchMedia('(min-width: 1280px)');
    if (desktop) {
      var onWide = function () { if (desktop.matches && menu.open) close(); };
      if (desktop.addEventListener) desktop.addEventListener('change', onWide); else desktop.addListener(onWide);
    }
  }

  /* 4. footer sign-up: load Turnstile only once someone starts using the form */
  var lazy = document.querySelector('form[data-turnstile-lazy]');
  if (lazy) {
    var load = function () {
      lazy.removeEventListener('focusin', load);
      if (document.querySelector('script[src*="challenges.cloudflare.com/turnstile"]')) return;
      var script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      document.head.appendChild(script);
    };
    lazy.addEventListener('focusin', load);
  }
})();
