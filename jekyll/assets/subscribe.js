// Email sign-up (IoC digest on Threat Intelligence, VISI Daily on /newsletter/):
// the hub sends people back here with ?m=<result> after the form posts. Shows what happened.
(() => {
  const messages = {
    sent: 'Check your inbox. We sent a link to confirm your address; nothing is mailed until you click it.',
    invalid: "That address doesn't look right. Check it and try again.",
    busy: 'Too many sign-ups just now. Try again in an hour.',
    off: "Sign-up opens soon. Email isn't sending yet.",
    check: "We couldn't confirm you're a person. Wait for the check above the button to finish, then try again.",
  };
  const status = document.querySelector('[data-nl-status]');
  const text = messages[new URLSearchParams(location.search).get('m')];

  if (!status || !text) return;
  status.textContent = text;
  status.hidden = false;
})();
