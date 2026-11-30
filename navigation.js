const nav = document.querySelector(".site-nav");
const toggle = nav.querySelector(".menu-toggle");
const mobile = window.matchMedia("(width < 480px)");

nav.classList.add("menu-ready");

if (new URLSearchParams(location.search).get("static") === "1") {
  toggle.disabled = true;
} else {
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
  const setOpen = open => toggle.setAttribute("aria-expanded", String(open));

  toggle.addEventListener("click", () => setOpen(!isOpen()));

  nav.addEventListener("click", event => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("click", event => {
    if (isOpen() && !nav.contains(event.target)) setOpen(false);
  });

  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !isOpen()) return;
    event.preventDefault();
    setOpen(false);
    toggle.focus();
  });

  mobile.addEventListener("change", () => setOpen(false));
}
