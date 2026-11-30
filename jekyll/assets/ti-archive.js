// Threat Intelligence archive: search and filter the digests and reports
// already on the page, a page of results at a time. Without JavaScript every
// item simply stays listed. The search is kept in the URL (?q=&type=&month=)
// so a filtered view can be shared.
const PAGE = 20;
const form = document.querySelector("[data-ti-filters]");
const list = document.querySelector("[data-ti-archive]");

if (form && list) {
  const count = document.querySelector("[data-ti-count]");
  const empty = document.querySelector("[data-ti-empty]");
  const more = document.querySelector("[data-ti-more]");
  const items = [...list.querySelectorAll("[data-archive-item]")];
  let shown = PAGE;

  // Newest first across both kinds.
  items.sort((a, b) => b.dataset.date.localeCompare(a.dataset.date)).forEach((item) => list.append(item));

  const params = new URLSearchParams(location.search);
  for (const name of ["q", "type", "month"]) {
    if (params.has(name) && form.elements[name]) form.elements[name].value = params.get(name);
  }

  const render = () => {
    const words = form.elements.q.value.toLowerCase().split(/\s+/).filter(Boolean);
    const type = form.elements.type.value;
    const month = form.elements.month.value;
    const matches = items.filter((item) =>
      (!type || item.dataset.kind === type) &&
      (!month || item.dataset.month === month) &&
      words.every((w) => item.dataset.search.includes(w)));

    items.forEach((item) => { item.hidden = true; });
    matches.slice(0, shown).forEach((item) => { item.hidden = false; });

    const filtered = words.length || type || month;
    count.textContent = filtered
      ? `${matches.length} of ${items.length} ${items.length === 1 ? "item" : "items"} match`
      : `${items.length} ${items.length === 1 ? "item" : "items"}, newest first`;
    empty.hidden = matches.length > 0;
    more.hidden = matches.length <= shown;
    more.textContent = `Show ${Math.min(PAGE, matches.length - shown)} more`;

    const next = new URLSearchParams();
    if (words.length) next.set("q", form.elements.q.value.trim());
    if (type) next.set("type", type);
    if (month) next.set("month", month);
    const query = next.toString();
    history.replaceState(null, "", `${location.pathname}${query ? `?${query}` : ""}${location.hash}`);
  };

  const reset = () => { shown = PAGE; render(); };
  form.addEventListener("input", reset);
  form.addEventListener("change", reset);
  form.addEventListener("submit", (event) => event.preventDefault());
  more.addEventListener("click", () => { shown += PAGE; render(); });

  form.hidden = false;
  render();
}

// "On this page": mark the section in view.
const toc = document.querySelector(".ti-toc");
if (toc && "IntersectionObserver" in window) {
  const links = new Map([...toc.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      links.forEach((a) => a.removeAttribute("aria-current"));
      links.get(entry.target.id)?.setAttribute("aria-current", "true");
    }
  }, { rootMargin: "-20% 0px -70% 0px" });
  links.forEach((_, id) => { const el = document.getElementById(id); if (el) observer.observe(el); });
}

// Stats count up from zero when they come into view. Screen readers get the
// final number from a hidden copy; the moving one is aria-hidden. Skipped for
// reduced motion, so the page shows the plain numbers.
const stats = [...document.querySelectorAll(".ti-stats dt")];
if (stats.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const format = new Intl.NumberFormat("en-US");
  const DURATION = 1400;
  const easeOut = (t) => 1 - (1 - t) ** 4;

  const run = (dt) => {
    const target = Number(dt.dataset.target);
    const shown = dt.querySelector("[data-count]");
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / DURATION);
      shown.textContent = format.format(Math.round(target * easeOut(t)));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      run(entry.target);
    }
  }, { threshold: 0.6 });

  for (const dt of stats) {
    const final = dt.textContent.trim();
    const target = Number(final.replace(/,/g, ""));
    if (!Number.isFinite(target)) continue;
    dt.dataset.target = String(target);
    dt.innerHTML = `<span class="sr-only"></span><span aria-hidden="true" data-count>0</span>`;
    dt.firstChild.textContent = final;
    observer.observe(dt);
  }
}
