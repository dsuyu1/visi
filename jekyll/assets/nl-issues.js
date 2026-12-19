// VISI Daily issues on /newsletter/: the list comes from the hub
// (hub.visiutrgv.org/newsletter/issues.json), newest first, ten at a time.
// Opening an issue loads its stories from /newsletter/<day>.json and shows
// them in place. /newsletter/#2026-12-18 opens that day's issue; the newest
// is open when no day is given. Without JavaScript the page links to the hub.
(() => {
  const list = document.querySelector('[data-nl-issues]');
  if (!list) return;

  const hub = (list.dataset.hub || 'https://hub.visiutrgv.org').replace(/\/+$/, '');
  const empty = document.querySelector('[data-nl-empty]');
  const loading = document.querySelector('[data-nl-loading]');
  const count = document.querySelector('[data-nl-count]');
  const more = document.querySelector('[data-nl-more]');
  const PAGE = 10;
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const LONG = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' };
  let shown = PAGE;
  let rows = [];

  const el = (tag, attrs = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') node.textContent = v;
      else node.setAttribute(k, v);
    }
    node.append(...kids.filter(Boolean));
    return node;
  };
  // Only http(s) links from the feed become hrefs.
  const safe = (url) => (/^https?:\/\//i.test(String(url)) ? String(url) : '#');
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
  const longDay = (day) => new Date(`${day}T12:00:00Z`).toLocaleDateString('en-US', LONG);

  function storyItem(s) {
    const outlets = s.outlets?.length > 1 ? `Covered by ${s.outlets.length} outlets: ${s.outlets.slice(0, 4).join(', ')}${s.outlets.length > 4 ? ' and more' : ''}` : s.source;
    return el('li', {},
      el('a', { class: 'text-link', href: safe(s.url), rel: 'noopener', text: s.title }),
      el('p', { class: 'meta', text: outlets || '' }),
      s.summary ? el('p', { text: s.summary }) : null);
  }

  function linkItem(a) {
    return el('li', {},
      el('a', { class: 'text-link', href: safe(a.url), rel: 'noopener', text: a.title }),
      el('p', { class: 'meta', text: a.source || '' }));
  }

  function issueBody(issue) {
    const body = el('div', { class: 'nl-issue' });
    const section = (title, items, make, tag) => {
      if (!items?.length) return;
      body.append(el('h4', { text: title }), el(tag, {}, ...items.map(make)));
    };
    section('Top stories', issue.stories, storyItem, 'ol');
    section('Advisories', issue.advisories, linkItem, 'ul');
    section('From the labs', issue.research, linkItem, 'ul');
    return body;
  }

  async function open(row, button, holder) {
    const isOpen = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!isOpen));
    button.textContent = isOpen ? 'Read the issue' : 'Hide the issue';
    holder.hidden = isOpen;
    if (isOpen || holder.childElementCount) return;

    holder.append(el('p', { class: 'meta', text: 'Loading…' }));
    try {
      const r = await fetch(`${hub}/newsletter/${row.day}.json`);
      if (!r.ok) throw new Error(String(r.status));
      holder.replaceChildren(issueBody(await r.json()));
    } catch {
      holder.replaceChildren(el('p', {}, 'This issue could not be loaded. ', el('a', { class: 'text-link', href: `${hub}/newsletter/${row.day}`, text: 'Read it on VISI Hub' }), '.'));
    }
  }

  function rowEl(row) {
    const [, m, d] = row.day.split('-');
    const holder = el('div', { id: `issue-${row.day}`, hidden: '' });
    const button = el('button', { class: 'button ghost small', type: 'button', 'aria-expanded': 'false', 'aria-controls': `issue-${row.day}`, text: 'Read the issue' });
    const parts = [plural(row.stories, 'story', 'stories'), row.advisories ? plural(row.advisories, 'advisory', 'advisories') : '', row.research ? plural(row.research, 'research post', 'research posts') : ''].filter(Boolean);
    const article = el('article', { class: 'event-row', id: row.day },
      el('div', { class: 'date-tile pastel', 'aria-hidden': 'true' }, el('span', { text: MONTHS[Number(m) - 1] }), el('strong', { text: String(Number(d)) })),
      el('div', { class: 'event-copy' },
        el('p', { class: 'meta meta-parts' }, el('span', { text: longDay(row.day) }), ...parts.map((t) => el('span', { text: t }))),
        el('h3', {}, el('a', { href: safe(row.lead.url), rel: 'noopener', text: row.lead.title })),
        row.also?.length ? el('p', { text: `Also: ${row.also.join('. ')}.`.replace(/\.\./g, '.') }) : null,
        el('div', {}, button),
        holder));
    button.addEventListener('click', () => open(row, button, holder));
    return { article, button, holder };
  }

  function render() {
    rows.forEach((r, i) => { r.el.article.hidden = i >= shown; });
    more.hidden = rows.length <= shown;
    more.textContent = `Show ${Math.min(PAGE, rows.length - shown)} more`;
  }

  more.addEventListener('click', () => { shown += PAGE; render(); });

  fetch(`${hub}/newsletter/issues.json`)
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
    .then(({ issues = [] }) => {
      rows = issues.filter((i) => /^\d{4}-\d{2}-\d{2}$/.test(i.day) && i.lead?.title).map((i) => ({ ...i, el: rowEl(i) }));
      list.append(...rows.map((r) => r.el.article));
      if (!rows.length) { loading.textContent = 'No issues yet.'; return; }
      empty.hidden = true;
      count.textContent = `${plural(rows.length, 'issue', 'issues')}, newest first`;
      count.hidden = false;

      const want = location.hash.slice(1);
      const index = Math.max(0, rows.findIndex((r) => r.day === want));
      shown = Math.max(PAGE, Math.ceil((index + 1) / PAGE) * PAGE);
      render();
      const pick = rows[index].el;
      open(rows[index], pick.button, pick.holder);
      if (want === rows[index].day) pick.article.scrollIntoView();
    })
    .catch(() => {
      loading.replaceChildren('The issues could not be loaded just now. ', el('a', { class: 'text-link', href: `${hub}/newsletter/archive`, text: 'Read them on VISI Hub' }), '.');
    });
})();
