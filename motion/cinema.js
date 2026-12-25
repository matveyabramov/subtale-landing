import { entranceEffect, staticMode, reducedMotion, initialize, bindGoals } from "./shared.js";

document.documentElement.classList.toggle("static", staticMode);
// Static exports capture the full page without scrolling through it.
if (staticMode) document.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = "eager"; });
const dialog = document.querySelector("dialog");

function initHeader() {
  const siteHeader = document.querySelector(".site-header");
  const headerCta = siteHeader.querySelector(".header-beta");
  const menuToggle = siteHeader.querySelector(".menu-toggle");
  const headerNavigation = siteHeader.querySelector("nav");
  const compactHeader = matchMedia("(max-width: 860px)");
  const anchors = [...headerNavigation.querySelectorAll("a")].map(link => ({
    link, section: document.querySelector(link.hash)
  })).reverse();
  const anchorGap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--anchor-gap"));
  let pendingHeaderUpdate = false;

  function setHeaderMenu(open) {
    siteHeader.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    headerNavigation.inert = compactHeader.matches && !open;
  }

  menuToggle.addEventListener("click", () => {
    setHeaderMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  compactHeader.addEventListener("change", () => setHeaderMenu(false));
  siteHeader.addEventListener("click", event => {
    if (compactHeader.matches && event.target.closest("a[href^='#']")) setHeaderMenu(false);
  });
  function closeOutsideMenu(event) {
    if (siteHeader.classList.contains("menu-open") && !siteHeader.contains(event.target) && !dialog?.open) {
      setHeaderMenu(false);
    }
  }
  document.addEventListener("pointerdown", closeOutsideMenu);
  document.addEventListener("focusin", closeOutsideMenu);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && siteHeader.classList.contains("menu-open") && !dialog?.open) {
      setHeaderMenu(false);
      menuToggle.focus();
    }
  });
  setHeaderMenu(false);
  document.documentElement.classList.add("header-menu-ready");

  function updateHeader() {
    pendingHeaderUpdate = false;
    const headerBottom = siteHeader.getBoundingClientRect().bottom;
    const boundary = headerBottom + anchorGap + 1;
    const active = anchors.find(({ section }) => section?.getBoundingClientRect().top <= boundary);
    headerCta.hidden = !active;
    for (const anchor of anchors) {
      if (anchor === active) anchor.link.setAttribute("aria-current", "location");
      else anchor.link.removeAttribute("aria-current");
    }
  }

  function queueHeaderUpdate() {
    if (pendingHeaderUpdate) return;
    pendingHeaderUpdate = true;
    requestAnimationFrame(updateHeader);
  }

  window.addEventListener("scroll", queueHeaderUpdate, { passive: true });
  window.addEventListener("resize", queueHeaderUpdate);
  window.addEventListener("pageshow", queueHeaderUpdate);
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(queueHeaderUpdate);
    document.querySelectorAll("main > section").forEach(section => observer.observe(section));
  }
  updateHeader();
}

function fallbackDialog() {
  if (!dialog) return;
  dialog.querySelector("form").onsubmit = event => event.preventDefault();
  dialog.querySelector(".circle").onclick = () => dialog.close();
  for (const button of document.querySelectorAll("[data-beta]")) {
    button.classList.add("ready");
    button.onclick = () => dialog.showModal();
  }
}

initialize("header", initHeader);
initialize("scratch", async () => {
  const { silverScratch } = await import("./scene.js");
  silverScratch();
});
initialize("waitlist", async () => {
  const { initWaitlist } = await import("./waitlist.js");
  initWaitlist(dialog);
}, fallbackDialog);
initialize("cookies", async () => {
  const [{ initCookieConsent }, adapter] = await Promise.all([
    import("./cookies.js"), import("./analytics.js")
  ]);
  bindGoals(adapter);
  initCookieConsent(adapter.analytics);
});

const pendingIntro = document.documentElement.classList.contains("intro-pending");
document.documentElement.classList.remove("intro-pending");
if (pendingIntro && !reducedMotion.matches && Element.prototype.animate) {
  const entrance = [];
  function enter(selector, delay, duration, from = { transform: "translateY(12px)" }, stagger = 0) {
    document.querySelectorAll(selector).forEach((el, i) => {
      const final = { opacity: 1 };
      if (from.clipPath) final.clipPath = "inset(-5% round 0px)";
      entrance.push(entranceEffect(el, [{ opacity: 0, ...from }, final], {
        duration, delay: delay + i * stagger, easing: "cubic-bezier(.22,1,.36,1)"
      }));
    });
  }
  enter(".header-inner", 0, 300);
  enter("h1 span", 100, 370, { transform: "translateY(26%)", clipPath: "inset(-10% -5% 90%)" }, 60);
  enter(".portrait", 200, 700, { clipPath: "inset(0 0 100% round 24px)" });
  enter(".intro p, .actions", 400, 450);
  enter(".cue", 650, 400);
  enter("#benefits", 850, 350);
  const cancel = () => entrance.forEach(effect => effect.cancel());
  reducedMotion.addEventListener("change", cancel, { once: true });
  document.addEventListener("focusin", cancel, { once: true });
}
