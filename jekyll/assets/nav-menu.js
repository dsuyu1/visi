// Header dropdowns (disclosure pattern): the button toggles its panel; hover
// opens it on a mouse; Escape, a click elsewhere or focus leaving closes it.
const hoverable = window.matchMedia("(hover: hover) and (pointer: fine)");

for (const menu of document.querySelectorAll("[data-nav-menu]")) {
  const button = menu.querySelector(".nav-trigger");
  const panel = menu.querySelector(".nav-panel");
  let closeTimer = 0;

  const setOpen = (open) => {
    clearTimeout(closeTimer);
    button.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
  };
  const isOpen = () => button.getAttribute("aria-expanded") === "true";

  let hoverOpenedAt = 0;

  // A click right after hover opened the panel would otherwise shut it again.
  button.addEventListener("click", () => {
    if (Date.now() - hoverOpenedAt < 500) return;
    setOpen(!isOpen());
  });
  menu.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse" || !hoverable.matches) return;
    if (!isOpen()) hoverOpenedAt = Date.now();
    setOpen(true);
  });
  menu.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "mouse" || !hoverable.matches) return;
    closeTimer = setTimeout(() => setOpen(false), 180);
  });
  menu.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    setOpen(false);
    button.focus();
  });
  menu.addEventListener("focusout", (event) => {
    if (!menu.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener("click", (event) => {
    if (isOpen() && !menu.contains(event.target)) setOpen(false);
  });
}
