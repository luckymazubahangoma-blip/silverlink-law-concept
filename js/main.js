/* Shared components, accessible site navigation and concept interactions. */
(function () {
  "use strict";
  const loadFragment = async (id, path) => {
    const target = document.getElementById(id);
    if (!target) return;
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error("Could not load " + path);
      target.innerHTML = await response.text();
    } catch (error) {
      console.error(error);
      target.innerHTML = '<p class="component-fallback">Shared site component could not load. Preview this site through a web server rather than opening the HTML file directly.</p>';
    }
  };
  const init = () => {
    const current = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".primary-nav a.nav-link").forEach((a) => {
      if (a.getAttribute("href") === current) a.setAttribute("aria-current", "page");
    });
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".primary-nav");
    if (toggle && nav) {
      const closeNav = (restoreFocus = false) => {
        nav.hidden = true;
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        toggle.classList.remove("is-active");
        document.body.classList.remove("navigation-open");
        if (restoreFocus) toggle.focus();
      };
      const openNav = () => {
        nav.hidden = false;
        requestAnimationFrame(() => nav.classList.add("is-open"));
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close navigation");
        toggle.classList.add("is-active");
        document.body.classList.add("navigation-open");
        const active = nav.querySelector('[aria-current="page"]') || nav.querySelector("a");
        if (active) active.focus();
      };
      toggle.addEventListener("click", () => {
        toggle.getAttribute("aria-expanded") === "true" ? closeNav() : openNav();
      });
      nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => closeNav()));
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !nav.hidden) closeNav(true); });
      document.addEventListener("click", (e) => {
        if (!nav.hidden && !nav.contains(e.target) && !toggle.contains(e.target)) closeNav();
      });
    }
    document.querySelectorAll("[data-current-year]").forEach((n) => n.textContent = String(new Date().getFullYear()));
    const backdrop = document.getElementById("emergency-modal");
    const trigger = document.querySelector(".emergency-trigger");
    if (backdrop && trigger) {
      let previousFocus = null;
      const close = () => {
        backdrop.hidden = true;
        document.body.classList.remove("modal-open");
        trigger.setAttribute("aria-expanded", "false");
        if (previousFocus) previousFocus.focus();
      };
      trigger.addEventListener("click", () => {
        previousFocus = document.activeElement;
        backdrop.hidden = false;
        document.body.classList.add("modal-open");
        trigger.setAttribute("aria-expanded", "true");
        backdrop.querySelector(".modal-close").focus();
      });
      backdrop.querySelectorAll(".modal-close,.modal-cancel").forEach((b) => b.addEventListener("click", close));
      backdrop.addEventListener("click", (e) => { if (e.target === backdrop) close(); });
      document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !backdrop.hidden) close(); });
    }
  };
  document.addEventListener("DOMContentLoaded", async () => {
    await Promise.all([
      loadFragment("shared-navbar", "shared/navbar.html"),
      loadFragment("shared-footer", "shared/footer.html")
    ]);
    init();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const items = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver((entries, obs) => entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); obs.unobserve(entry.target); }
      }), { threshold: 0.08, rootMargin: "0px 0px -25px 0px" });
      items.forEach((item) => observer.observe(item));
    }
    const form = document.querySelector("[data-demo-form]");
    if (form) form.addEventListener("submit", (e) => {
      e.preventDefault();
      const note = form.querySelector('[role="status"]');
      if (note) { note.hidden = false; note.textContent = "Concept demonstration only. Your information has not been sent or stored."; }
      form.reset();
    });
  });
})();