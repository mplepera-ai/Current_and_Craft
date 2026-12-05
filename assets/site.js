/* Small, progressive enhancement for the public website navigation. */
(() => {
  "use strict";

  // This script runs in the head so the first paint uses the collapsed mobile layout.
  document.documentElement.dataset.navEnhanced = "";

  document.addEventListener("DOMContentLoaded", () => {
    const header = document.querySelector(".site-header");
    const toggle = header?.querySelector(".nav-toggle");
    const nav = document.getElementById("primary-navigation");
    if (!toggle || !nav) {
      delete document.documentElement.dataset.navEnhanced;
      return;
    }

    const mobile = window.matchMedia("(max-width: 960px)");
    const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
    const setOpen = open => toggle.setAttribute("aria-expanded", String(open));

    toggle.addEventListener("click", () => setOpen(!isOpen()));
    header.addEventListener("keydown", event => {
      if (event.key === "Escape" && isOpen() && mobile.matches) {
        event.preventDefault();
        setOpen(false);
        toggle.focus();
      }
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a[href]") && mobile.matches) setOpen(false);
    });
    document.addEventListener("click", event => {
      if (isOpen() && !header.contains(event.target)) setOpen(false);
    });
    mobile.addEventListener("change", () => {
      const focusInMenu = nav.contains(document.activeElement);
      setOpen(false);
      if (mobile.matches && focusInMenu) toggle.focus();
    });
  }, { once: true });
})();
