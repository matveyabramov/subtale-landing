import { clamp, onEntry, reducedMotion } from "./shared.js";
import { inlinePixels, play } from "./pixels.js";

export function linkedPatterns() {
  for (const [selector, negative] of [[".lifestyle-pixels", true], [".comparison-pixels", false]]) {
    const pattern = document.querySelector(selector);
    onEntry([pattern], .18, async image => {
      const pixels = await inlinePixels(image);
      pixels?.cells.forEach(cell => {
        const x = Number(cell.getAttribute("x")) / 50;
        const y = Number(cell.getAttribute("y")) / 50;
        const delay = x / 27 * 470 + (negative ? 2 - y : y) * 70 + (x * 13 + y * 7) % 5 * 13;
        const duration = 620 + (x * 7 + y * 11) % 4 * 45;
        const start = `translateY(${50 * (negative ? 3.45 - y : -1.45 - y)}px)`;
        play(cell, [
          { opacity: 0, transform: start },
          { opacity: 1, transform: "none" },
        ], { duration, delay, easing: "cubic-bezier(.2,.75,.3,1)" });
      });
    });
  }

  const rows = [...document.querySelectorAll(".comparison tbody tr")];
  onEntry(rows, .35, row => {
    for (const image of row.querySelectorAll(".table-icon img")) {
      inlinePixels(image).then(pixels => {
        pixels?.cells.forEach((cell, index) => play(cell,
          [{ opacity: 0, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }],
          { duration: 420, delay: index * 16, easing: "ease-out" }));
      });
    }
  });

  if (!("IntersectionObserver" in window)) return;
  const shot = document.querySelector(".lifestyle-shot");
  const photo = shot.querySelector(".lifestyle-image");
  let visible = false;
  let frame = 0;

  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    photo.style.removeProperty("transform");
  }
  function schedule() {
    if (!visible || reducedMotion.matches || document.hidden || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = shot.getBoundingClientRect();
      const shift = (clamp((innerHeight - box.top) / (innerHeight + box.height), 0, 1) - .5) * 16;
      photo.style.transform = `translateY(${shift}px) scale(${1 + 16 / box.height})`;
    });
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else settle();
  });
  observer.observe(shot);
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  for (const [target, event] of [[document, "visibilitychange"], [reducedMotion, "change"]]) {
    target.addEventListener(event, () => {
      if (document.hidden || reducedMotion.matches) settle();
      else schedule();
    });
  }
}
