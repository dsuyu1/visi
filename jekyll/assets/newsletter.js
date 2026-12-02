// VISI Daily sign-up: the hub sends people back here with ?m=<result>
// after the form posts. Shows what happened above the form.
(() => {
  const messages = {
    sent: 'Check your inbox. We sent a link to confirm your address; nothing is mailed until you click it.',
    invalid: "That address doesn't look right. Check it and try again.",
    busy: 'Too many sign-ups just now. Try again in an hour.',
    off: "Sign-up opens soon. The newsletter isn't sending yet.",
  };
  const status = document.querySelector('[data-nl-status]');
  const text = messages[new URLSearchParams(location.search).get('m')];

  if (!status || !text) return;
  status.textContent = text;
  status.hidden = false;
})();
