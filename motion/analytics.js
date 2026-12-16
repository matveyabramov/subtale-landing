// Separate release decision. Neither a URL parameter nor stored consent enables this gate.
const approved = false;
const counter = 115145809;
const origin = "https://subtale.ru";
const product = new Set(["scratch_complete", "film_profile_open", "dictionary_open",
  "recap_complete", "practice_rate", "memory_reveal"]);
const sources = new Set(["hero", "header", "mobile_menu", "footer"]);
const sent = new Set();
let active = false;
let tag;

function attribution() {
  const page = new URL(origin);
  const query = new URLSearchParams(location.search);
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const value = query.get(key);
    if (value && /^[a-z][a-z0-9_-]{0,47}$/i.test(value) && !/\d{7}/.test(value.replace(/[-_]/g, ""))) {
      page.searchParams.set(key, value);
    }
  }
  const ref = document.referrer && new URL(document.referrer);
  const referrer = ref && ref.protocol === "https:" ? ref.origin + "/" : "";
  // The recorder can also read location directly. Keep only known section fragments.
  const hash = /^#(top|example|journey|memory|faq|beta|progress|lifestyle)$/.test(location.hash) ? location.hash : "";
  history.replaceState(history.state, "", page.href + hash);
  return { url: page.href, referrer };
}

function clearTracking() {
  for (const store of ["localStorage", "sessionStorage"]) {
    try {
      const storage = window[store];
      for (const key of Object.keys(storage)) {
        if (key.startsWith("_ym_") || key.startsWith("_ym" + counter + "_") || key === "zz") {
          storage.removeItem(key);
        }
      }
    } catch { /* Storage may be disabled. */ }
  }
  try {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.trim().split("=")[0];
      if (!/^_ym_/.test(name) && name !== "gdpr") continue;
      for (const scope of ["", "; Domain=subtale.ru"]) {
        document.cookie = name + "=; Max-Age=0; Path=/" + scope;
      }
    }
  } catch { /* Cookies may be disabled. */ }
}

export const analytics = approved && location.origin === origin ? {
  start() {
    if (tag || location.origin !== origin || !["/", "/index.html"].includes(location.pathname)) return;
    try {
      const context = attribution();
      window.ym = function () { (window.ym.a ||= []).push(arguments); };
      window.ym.l = Date.now();
      tag = document.createElement("script");
      tag.async = true;
      tag.referrerPolicy = "no-referrer";
      tag.src = "https://mc.yandex.ru/metrika/tag.js?id=" + counter;
      tag.onerror = () => { active = false; window.ym.a = []; };
      window.ym(counter, "init", { ssr: true, webvisor: true, clickmap: true,
        accurateTrackBounce: true, trackLinks: true, ...context });
      document.head.append(tag);
      active = true;
    } catch { active = false; }
  },
  stop() {
    active = false;
    if (tag) {
      tag.remove();
      try {
        if (window.ym.a) window.ym.a.length = 0;
        window.ym(counter, "destruct");
      } catch { /* Reload also unloads the recorder. */ }
    }
    clearTracking();
    if (tag) location.reload();
  }
} : null;

// Do not attribute an action begun before consent to a later asynchronous result.
export function pendingGoal(id) {
  return active ? () => goal(id) : () => {};
}

export function goal(id, source) {
  if (!active || !approved || location.origin !== origin) return;
  if (id === "beta_open") {
    if (!sources.has(source)) return;
  } else if (product.has(id)) {
    if (sent.has(id)) return;
    sent.add(id);
  } else if (id !== "beta_received") return;
  try {
    if (id === "beta_open") window.ym(counter, "reachGoal", id, { source });
    else window.ym(counter, "reachGoal", id);
  } catch { /* Analytics must not interrupt the interaction. */ }
}
