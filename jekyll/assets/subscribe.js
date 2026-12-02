// IoC digest email sign-up on the Threat Intelligence page: a dialog that
// opens by itself on someone's first visit (remembered in localStorage, so
// it never nags), from the "Get it by email" links, and again when the hub
// sends people back with ?m=<result> after the form posts.
(() => {
  const dialog = document.getElementById('subscribe');

  if (!dialog?.showModal) return;

  const messages = {
    sent: 'Check your inbox. We sent a link to confirm your address; nothing is mailed until you click it.',
    invalid: "That address doesn't look right. Check it and try again.",
    busy: 'Too many sign-ups just now. Try again in an hour.',
    off: "Sign-up opens soon. Email isn't sending yet.",
  };
  const KEY = 'visi-ioc-signup-seen';
  const seen = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return true; } };
  const remember = () => { try { localStorage.setItem(KEY, '1'); } catch { /* private window */ } };
  const open = () => { if (!dialog.open) dialog.showModal(); remember(); };

  document.querySelectorAll('[data-signup-open]').forEach((a) => a.addEventListener('click', (event) => { event.preventDefault(); open(); }));
  dialog.querySelector('[data-signup-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  const result = new URLSearchParams(location.search).get('m');
  const status = dialog.querySelector('[data-nl-status]');

  if (messages[result]) {
    status.textContent = messages[result];
    status.toggleAttribute('data-ok', result === 'sent');
    status.hidden = false;
    open();
  } else if (location.hash === '#subscribe') {
    open();
  } else if (!seen()) {
    setTimeout(open, 4000);
  }
})();
