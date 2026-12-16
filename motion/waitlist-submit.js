const mode = "demo";
let failNext = new URLSearchParams(location.search).get("waitlist") === "error";

export async function submitWaitlist(application, signal) {
  // Production stays closed until a verified API and consent document are available.
  if (mode !== "demo") throw new Error("Waitlist API unavailable");

  await new Promise(resolve => setTimeout(resolve, 1000));
  signal.throwIfAborted();
  if (failNext) {
    failNext = false;
    throw new Error("Demo failure");
  }
}
