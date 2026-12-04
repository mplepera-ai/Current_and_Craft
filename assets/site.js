/* Small, progressive enhancement for the public website navigation. */
(() => {
  "use strict";
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-navigation");
  if (!header || !toggle || !nav) return;

  const mobile = window.matchMedia("(max-width: 960px)");
  let open = false;
  header.dataset.navEnhanced = "true";

  function render() {
    toggle.hidden = !mobile.matches;
    nav.hidden = mobile.matches && !open;
    toggle.setAttribute("aria-expanded", String(mobile.matches && open));
  }
  function close(returnFocus) {
    open = false;
    render();
    if (returnFocus && mobile.matches) toggle.focus();
  }
  toggle.addEventListener("click", () => { open = !open; render(); });
  header.addEventListener("keydown", event => {
    if (event.key === "Escape" && open && mobile.matches) {
      event.preventDefault();
      close(true);
    }
  });
  nav.addEventListener("click", event => {
    if (event.target.closest("a[href]") && mobile.matches) close(false);
  });
  document.addEventListener("click", event => {
    if (open && mobile.matches && !header.contains(event.target)) close(false);
  });
  mobile.addEventListener("change", () => {
    const focusInMenu = nav.contains(document.activeElement);
    open = false;
    render();
    if (mobile.matches && focusInMenu) toggle.focus();
  });
  render();
})();
