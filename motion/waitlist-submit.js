import { pendingGoal } from "./analytics.js";
// Independent release gate. Publishing the documents must never start collection.
const registrationOpen = false;
const documentLink = document.querySelector("#consent-info a[data-consent-version][href]");
const consentVersion = documentLink?.dataset.consentVersion;
export const production = registrationOpen && location.origin === "https://subtale.ru" &&
  documentLink?.href === "https://subtale.ru/consent/" && consentVersion === "1.0";
export const closed = !production && !["localhost", "127.0.0.1", "matveyabramov.github.io"].includes(location.hostname);
let failNext = new URLSearchParams(location.search).get("waitlist") === "error";

export async function submitWaitlist(application, signal) {
  if (closed) throw new Error("closed");
  if (production) {
    const received = pendingGoal("beta_received");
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
      if (!signal.aborted) received();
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
