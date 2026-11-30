import { reducedMotion } from "./shared.js";
import { inlinePixels, play } from "./pixels.js";

export function questionMark() {
  const faq = document.querySelector(".faq");
  const originalMark = faq.querySelector(".faq-intro img");
  const items = [...faq.querySelectorAll(".faq-item")].map((item, index) => {
    const heading = item.querySelector("h3");
    const answer = item.querySelector("p");
    const button = document.createElement("button");
    button.className = "faq-toggle";
    button.type = "button";
    button.append(...heading.childNodes);
    heading.append(button);

    const panel = document.createElement("div");
    panel.className = "faq-panel";
    panel.id = `faq-answer-${index + 1}`;
    button.setAttribute("aria-controls", panel.id);
    answer.before(panel);
    panel.append(answer);
    return { button, panel, animation: null, open: false };
  });

  function setOpen(item, open, animate = true) {
    const { button, panel } = item;
    const from = panel.getBoundingClientRect().height;
    const previous = item.animation;
    item.animation = null;
    previous?.cancel();
    item.open = open;
    button.setAttribute("aria-expanded", String(open));
    panel.setAttribute("aria-hidden", String(!open));
    if (!animate || reducedMotion.matches || !panel.animate) {
      panel.hidden = !open;
      return;
    }

    panel.hidden = false;
    const animation = play(panel, [
      { height: `${from}px` },
      { height: `${open ? panel.scrollHeight : 0}px` },
    ], { duration: 270, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" });
    item.animation = animation;
    const settle = () => {
      if (item.animation !== animation) return;
      item.animation = null;
      panel.hidden = !item.open;
      animation.cancel();
    };
    animation.addEventListener("finish", settle, { once: true });
    animation.addEventListener("cancel", settle, { once: true });
  }

  let markPromise;
  let toggles = 0;
  async function react() {
    if (reducedMotion.matches) return;
    const turn = ++toggles;
    markPromise ||= inlinePixels(originalMark);
    const pixels = await markPromise;
    if (!pixels) {
      markPromise = null;
      return;
    }
    if (turn !== toggles || reducedMotion.matches) return;
    pixels.svg.getAnimations({ subtree: true }).forEach(animation => animation.cancel());
    const ratio = pixels.svg.getBoundingClientRect().width / 462;
    const amplitude = Math.min(1, .45 + ratio) * 9;
    pixels.cells.forEach((cell, index) => {
      const x = ((index * 7) % 3 - 1) * amplitude;
      const y = ((index * 5) % 3 - 1) * amplitude * 7 / 9;
      play(cell, [
        { transform: "none" },
        { transform: `translate(${x}px, ${y}px)`, offset: .42 },
        { transform: "none" },
      ], { duration: 460, delay: index % 5 * 15, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
  }

  items.forEach((item, index) => {
    setOpen(item, index === 0, false);
    item.button.addEventListener("click", () => {
      const open = !item.open;
      for (const other of items) {
        const next = other === item && open;
        if (other.open !== next) setOpen(other, next);
      }
      react();
    });
    item.button.addEventListener("keydown", event => {
      const indices = {
        ArrowDown: (index + 1) % items.length,
        ArrowUp: (index + items.length - 1) % items.length,
        Home: 0,
        End: items.length - 1,
      };
      if (!Object.hasOwn(indices, event.key)) return;
      event.preventDefault();
      items[indices[event.key]].button.focus();
    });
  });
}
