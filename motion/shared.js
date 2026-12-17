export const staticMode = new URLSearchParams(location.search).get("static") === "1";
export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
export const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function onEntry(elements, threshold, enter) {
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < threshold) continue;
      observer.unobserve(entry.target);
      if (!reducedMotion.matches) enter(entry.target);
    }
  }, { threshold });
  elements.forEach(element => observer.observe(element));
}

// Keep the last frame through WebKit's compositor handoff, then restore CSS.
export function entranceEffect(node, frames, options) {
  const effect = node.animate(frames, { ...options, fill: "both" });
  effect.finished.then(() => effect.cancel(), () => {});
  return effect;
}

// Only prepare offscreen groups. Never rewind content already painted on screen.
export function revealOnce(elements, enter) {
  if (staticMode || reducedMotion.matches || !Element.prototype.animate ||
      !("IntersectionObserver" in window)) return;
  const pending = new Set([...elements].filter(el => el.getBoundingClientRect().top >= innerHeight));
  if (!pending.size) return;
  function show(el, animate) {
    if (!pending.delete(el)) return;
    observer.unobserve(el);
    el.removeEventListener("focusin", focus);
    el.style.removeProperty("opacity");
    if (!pending.size) reducedMotion.removeEventListener("change", finish);
    if (animate && !reducedMotion.matches) enter(el);
  }
  const focus = event => show(event.currentTarget, false);
  const finish = () => pending.forEach(el => show(el, false));
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) show(entry.target, true);
    }
  }, { rootMargin: "0px 0px 32px" });
  reducedMotion.addEventListener("change", finish);
  pending.forEach(el => {
    el.style.opacity = "0";
    el.addEventListener("focusin", focus);
    observer.observe(el);
  });
}

// A missing optional module must not prevent unrelated controls from starting.
export async function initialize(name, start, fallback) {
  try {
    await start();
  } catch (error) {
    console.error(`SUBTALE: ${name}`, error);
    fallback?.();
  }
}

// Live bindings stay inert until the optional analytics module loads.
export let goal = () => {};
export let pendingGoal = () => () => {};
export function bindGoals(adapter) {
  goal = adapter.goal;
  pendingGoal = adapter.pendingGoal;
}
