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
