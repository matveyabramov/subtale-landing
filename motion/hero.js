import { clamp, finePointer, reducedMotion } from "./shared.js";

export function magneticCinema() {
  const hero = document.querySelector(".hero");
  const stills = [...hero.querySelectorAll(".collage-still")];
  const states = new Map();
  let bounds = [];
  let pointer;
  let range = 0;
  let targetsDirty = false;
  let frame = 0;

  function stateFor(still) {
    if (states.has(still)) return states.get(still);
    const image = still.firstElementChild;
    const visual = document.createElement("div");
    visual.className = "cinema-visual";
    visual.append(...still.children);
    still.append(visual);

    const corner = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    corner.setAttribute("viewBox", "0 0 56 42");
    corner.setAttribute("aria-hidden", "true");
    corner.setAttribute("class", "cinema-pixels collage-corner");
    // The four cells use the coordinates of hero-pixel-corner.svg.
    for (const [x, y] of [[42, 0], [28, 14], [42, 28], [14, 28]]) {
      const cell = document.createElementNS(corner.namespaceURI, "rect");
      cell.setAttribute("x", x);
      cell.setAttribute("y", y);
      cell.setAttribute("width", 14);
      cell.setAttribute("height", 14);
      corner.append(cell);
    }
    visual.append(corner);

    const state = { visual, image, x: 0, y: 0, scale: 1, target: [0, 0, 1] };
    states.set(still, state);
    return state;
  }

  function showColor(state) {
    if (state.color) return;
    const color = new Image();
    state.color = color;
    color.alt = "";
    color.className = "cinema-color";
    color.addEventListener("load", () => color.classList.add("is-ready"), { once: true });
    state.visual.insertBefore(color, state.visual.children[1]);
    color.src = state.image.src.replace(/-static\.png$/, ".jpg");
  }

  function measure() {
    range = hero.clientWidth * .62;
    bounds = stills.flatMap(still => {
      const rect = still.getBoundingClientRect();
      return rect.width && rect.height ? [{ still, rect, x: 32, y: 32 }] : [];
    });
    // Allocate each pair a separating axis. Both tiles stay within 35% of
    // its original gap, including any expansion from scaling.
    bounds.forEach((a, i) => {
      for (const b of bounds.slice(i + 1)) {
        const x = Math.max(a.rect.left - b.rect.right, b.rect.left - a.rect.right);
        const y = Math.max(a.rect.top - b.rect.bottom, b.rect.top - a.rect.bottom);
        const axis = x >= y ? "x" : "y";
        const room = Math.max(x, y, 0) * .35;
        a[axis] = Math.min(a[axis], room);
        b[axis] = Math.min(b[axis], room);
      }
    });
  }

  function updateTargets() {
    const hit = pointer && bounds.find(({ rect }) =>
      pointer.x >= rect.left && pointer.x <= rect.right && pointer.y >= rect.top && pointer.y <= rect.bottom);
    if (!hit) {
      for (const state of states.values()) {
        state.visual.classList.remove("cinema-active", "cinema-dim");
        state.target = [0, 0, 1];
      }
      return;
    }

    const centerX = hit.rect.left + hit.rect.width / 2;
    const centerY = hit.rect.top + hit.rect.height / 2;
    for (const tile of bounds) {
      const state = stateFor(tile.still);
      const active = tile === hit;
      let scale = 1;
      let dx = tile.rect.left + tile.rect.width / 2 - centerX;
      let dy = tile.rect.top + tile.rect.height / 2 - centerY;
      if (active) {
        showColor(state);
        scale += Math.min(.025, tile.x / tile.rect.width, tile.y / tile.rect.height);
        dx = (pointer.x - centerX) * .36;
        dy = (pointer.y - centerY) * .36;
      } else {
        const distance = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 1 - distance / range) * 32 * .62 / distance;
        dx *= force;
        dy *= force;
      }
      const roomX = tile.x - tile.rect.width * (scale - 1) / 2;
      const roomY = tile.y - tile.rect.height * (scale - 1) / 2;
      state.target = [clamp(dx, -roomX, roomX), clamp(dy, -roomY, roomY), scale];
      state.visual.classList.toggle("cinema-active", active);
      state.visual.classList.toggle("cinema-dim", !active);
    }
  }

  function paint() {
    frame = 0;
    if (targetsDirty) {
      if (pointer && !bounds.length) measure();
      updateTargets();
      targetsDirty = false;
    }
    let moving = false;
    for (const state of states.values()) {
      ["x", "y", "scale"].forEach((key, i) => {
        const difference = state.target[i] - state[key];
        if (Math.abs(difference) > (key === "scale" ? .00015 : .015)) {
          state[key] += difference * .13;
          moving = true;
        } else state[key] = state.target[i];
      });
      state.visual.style.transform = state.x || state.y || state.scale !== 1
        ? `translate(${state.x}px, ${state.y}px) scale(${state.scale})` : "";
    }
    if (moving) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = null;
    targetsDirty = false;
    bounds = [];
    for (const state of states.values()) {
      state.visual.classList.remove("cinema-active", "cinema-dim");
      state.visual.style.removeProperty("transform");
      Object.assign(state, { x: 0, y: 0, scale: 1, target: [0, 0, 1] });
    }
  }

  hero.addEventListener("pointermove", event => {
    if (!finePointer.matches || reducedMotion.matches || event.pointerType === "touch") return;
    pointer = event.target.closest(".hero-header, .hero-features, h1, .signup") ? null
      : { x: event.clientX, y: event.clientY };
    targetsDirty = true;
    schedule();
  });
  hero.addEventListener("pointerleave", () => {
    pointer = null;
    targetsDirty = true;
    schedule();
  });
  hero.addEventListener("pointercancel", reset);
  addEventListener("scroll", reset, { passive: true });
  addEventListener("resize", reset);
  document.addEventListener("visibilitychange", reset);
  finePointer.addEventListener("change", reset);
  reducedMotion.addEventListener("change", reset);
}
