const version = "2.0";
const preview = ["localhost", "127.0.0.1"].includes(location.hostname) &&
  new URLSearchParams(location.search).get("cookies") === "preview";

export function initCookieConsent(analytics = null) {
  const live = analytics && location.origin === "https://subtale.ru";
  if (!preview && !live) return;

  const key = preview ? "subtale.cookies.preview" : "subtale.cookies";
  const banner = document.querySelector("#cookie-banner");
  const settings = document.querySelector("#cookie-settings");
  let fromFooter = false;
  let running;

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved?.version === version && ["granted", "denied"].includes(saved.choice)) return saved.choice;
    } catch { /* Storage may be blocked or malformed. */ }
    return null;
  }

  function show(visible) {
    banner.hidden = !visible;
    settings.setAttribute("aria-expanded", String(visible));
    if (!visible && fromFooter && banner.contains(document.activeElement)) settings.focus({ preventScroll: true });
    if (!visible) fromFooter = false;
  }

  function apply(choice) {
    show(!choice);
    const allowed = choice === "granted";
    if (!live || running === allowed) return;
    if (allowed) analytics.start();
    else analytics.stop();
    running = allowed;
  }

  settings.hidden = false;
  settings.onclick = () => {
    fromFooter = true;
    show(true);
    banner.querySelector("#cookie-title").focus({ preventScroll: true });
  };
  banner.querySelector(".cookie-close").onclick = () => show(false);
  banner.addEventListener("keydown", event => {
    if (event.key === "Escape") show(false);
  });
  for (const button of banner.querySelectorAll("[data-choice]")) {
    button.onclick = () => {
      const choice = button.dataset.choice;
      try {
        localStorage.setItem(key, JSON.stringify({ version, choice }));
      } catch {
        // A failed write must not leave an earlier grant in storage.
        try { localStorage.removeItem(key); } catch { /* Session only. */ }
      }
      apply(choice);
    };
  }
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) apply(read());
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) apply(read());
  });
  apply(read());
}
