// Progressive enhancement only: every page works without this file.
// 1. Email sign-up: the hub sends people back with ?m=<result>; show what happened.
// 2. Stats count up from zero when they come into view (as on VISI Research).
//    Screen readers get the final number from a hidden copy. Skipped for reduced motion.
// 3. The mobile menu closes on Escape and when a link in it is followed; while
//    open it stops the page scrolling.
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
    menu.addEventListener('toggle', function () { document.documentElement.classList.toggle('menu-open', menu.open); });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menu.open) { close(); menu.querySelector('summary').focus(); }
    });
    menu.addEventListener('click', function (event) { if (event.target.closest('a')) close(); });
  }
})();
