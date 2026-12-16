// Independent release gate. Publishing the documents must never start collection.
const registrationOpen = false;
const documentLink = document.querySelector("#consent-info a[data-consent-version][href]");
const consentVersion = documentLink?.dataset.consentVersion;
export const production = registrationOpen && location.origin === "https://subtale.ru" &&
  documentLink?.href === "https://subtale.ru/consent/" && /^[0-9][A-Za-z0-9._-]{0,63}$/.test(consentVersion);
let failNext = new URLSearchParams(location.search).get("waitlist") === "error";

export async function submitWaitlist(application, signal) {
  if (production) {
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal.throwIfAborted();
    signal.addEventListener("abort", cancel, { once: true });
    const timer = setTimeout(cancel, 12000);
    try {
      const response = await fetch("/api/waitlist.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        mode: "same-origin",
        redirect: "error",
        signal: controller.signal,
        body: JSON.stringify({ ...application, consentVersion })
      });
      const result = await response.json();
      if (response.status !== 200 || result?.status !== "received") {
        throw new Error(result?.status || "unavailable");
      }
    } finally {
      clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
    }
    return;
  }

  await new Promise(resolve => setTimeout(resolve, 1000));
  signal.throwIfAborted();
  if (failNext) {
    failNext = false;
    throw new Error("Demo failure");
  }
}
