import { clamp, finePointer, reducedMotion, staticMode } from "./shared.js";

// Keep the document as the only scroll container. Integrate wheel distance
// in CSS pixels, with a shorter tail for small, frequent trackpad samples.
function balancedWheel() {
  let frame, target, position, lastTime, decay;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function tick(time) {
    if (Math.abs(scrollY - position) > 1 || document.hidden) return stop();
    const dt = clamp(time - lastTime, 1, 50);
    lastTime = time;
    position += (target - position) * (1 - Math.exp(-dt / decay));
    if (Math.abs(target - position) < .5) position = target;
    window.scrollTo({ top: position, behavior: "instant" });
    frame = position === target ? 0 : requestAnimationFrame(tick);
  }

  function wheel(event) {
    if (event.defaultPrevented ||
        !event.cancelable || event.ctrlKey || event.shiftKey || event.metaKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
        event.target.closest("dialog, .definition, .menu-open nav, .cookie-banner") ||
        document.querySelector("dialog[open]")) return stop();

    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    const delta = event.deltaY * unit;
    const limit = document.documentElement.scrollHeight - innerHeight;
    if (frame && (Math.abs(scrollY - position) > 1 || (target - position) * delta < 0)) stop();
    if (!frame) {
      position = target = scrollY;
      lastTime = performance.now() - 12;
    }
    target = clamp(target + delta, 0, limit);
    if (target === position) return;
    event.preventDefault();
    decay = Math.abs(delta) < 40 ? 42 : 86;
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function syncWheel() {
    stop();
    if (finePointer.matches && !reducedMotion.matches) {
      window.addEventListener("wheel", wheel, { passive: false });
    } else window.removeEventListener("wheel", wheel);
  }

  syncWheel();
  finePointer.addEventListener("change", syncWheel);
  for (const type of ["pointerdown", "touchstart", "keydown", "hashchange", "pagehide", "resize"]) {
    window.addEventListener(type, stop, { capture: true, passive: true });
  }
  document.addEventListener("visibilitychange", stop);
  reducedMotion.addEventListener("change", syncWheel);
}

let showStage = stage => stage.querySelector(".demo").scrollIntoView({ block: "center" });
document.querySelector("#repeat-words").addEventListener("click", () => {
  const nextWord = document.querySelector("#next-word");
  showStage(nextWord.closest(".stage"));
  nextWord.focus({ preventScroll: true });
});

function depthStack() {
  const section = document.querySelector("#journey");
  const pin = section.querySelector(".wrap");
  const stages = [...pin.querySelectorAll(".stage")];
  const desktop = matchMedia("(min-width: 960px) and (min-height: 760px)");
  const hold = .19;
  let stacked = false;
  let travel, step, inset, rise, active, previous;
  let flowIndex = -1;

  function render() {
    if (!stacked) {
      // Remember the row in view before switching from the narrow layout.
      flowIndex = stages.findIndex(stage => {
        const rect = stage.getBoundingClientRect();
        return rect.top <= innerHeight / 2 && rect.bottom > innerHeight / 2;
      });
      return;
    }
    const distance = clamp(inset - section.getBoundingClientRect().top, 0, travel);
    if (distance === previous) return;
    previous = distance;

    // Leave room to read each stage. The incoming sheet travels almost
    // linearly, easing out in the last third without a time-based tween.
    const beat = distance / step;
    const index = Math.min(Math.floor(beat), stages.length - 1);
    const progress = clamp((beat - index - hold) / (1 - hold), 0, 1);
    const reveal = progress * (1 + progress * (1 - progress));
    const depth = index + (index < stages.length - 1 ? reveal : 0);
    // Transfer interaction as the sheet reaches the outgoing controls.
    const demo = stages[index].lastElementChild;
    const bottom = (stages[index].offsetHeight + demo.offsetHeight) / 2;
    active = index < stages.length - 1 && (1 - reveal) * rise < bottom ? index + 1 : index;

    stages.forEach((stage, i) => {
      const behind = Math.max(0, depth - i);
      const ahead = clamp(i - depth, 0, 1);
      const y = ahead * rise - behind * 11;
      stage.style.transform = `translate3d(0,${y}px,0) scale(${1 - behind * .032})`;
      stage.toggleAttribute("inert", i !== active);
    });
  }

  function release() {
    stacked = false;
    section.classList.remove("depth-stack");
    section.style.removeProperty("--travel");
    for (const stage of stages) {
      stage.style.removeProperty("transform");
      stage.inert = false;
    }
  }

  function layout() {
    const allowed = desktop.matches && !reducedMotion.matches;
    const current = stages[active];
    const top = current?.getBoundingClientRect().top;
    const pinned = stacked && previous > 0 && previous < travel;
    if (allowed) {
      section.classList.add("depth-stack");
      inset = parseFloat(getComputedStyle(pin).top);
      if (pin.offsetHeight + inset <= innerHeight + 1) {
        const returning = !stacked && flowIndex > 0;
        const fraction = pinned ? previous / step : returning ? flowIndex + hold / 2 : null;
        step = Math.round(innerHeight * .98);
        travel = Math.round(step * (stages.length - 1 + .21));
        rise = innerHeight - inset - stages[0].offsetTop + 26;
        section.style.setProperty("--travel", travel + "px");
        stacked = true;
        previous = null;
        if (fraction !== null) {
          window.scrollBy({ top: section.getBoundingClientRect().top - inset + fraction * step, behavior: "instant" });
        }
        render();
        return;
      }
    }
    release();
    if (pinned) window.scrollBy({ top: current.getBoundingClientRect().top - top, behavior: "instant" });
    render();
  }

  const showInFlow = showStage;
  showStage = stage => {
    if (!stacked) return showInFlow(stage);
    const next = stages.indexOf(stage);
    window.scrollBy({ top: section.getBoundingClientRect().top - inset + (next + hold / 2) * step, behavior: "instant" });
    render();
  };

  // Inert rows cannot be native Tab targets. At a row boundary move the
  // document and focus together. Everywhere else keep normal tab order.
  pin.addEventListener("keydown", event => {
    if (!stacked || event.key !== "Tab" || event.defaultPrevented) return;
    const next = active + (event.shiftKey ? -1 : 1);
    if (!stages[next]) return;
    const controls = stage => [...stage.querySelectorAll("summary, button:enabled")]
      .filter(node => node.getClientRects().length);
    if (event.target !== controls(stages[active]).at(event.shiftKey ? 0 : -1)) return;
    event.preventDefault();
    showStage(stages[next]);
    controls(stages[next]).at(event.shiftKey ? -1 : 0)?.focus({ preventScroll: true });
  });

  window.addEventListener("scroll", render, { passive: true });
  // WebKit can deliver resize before updating its media query matches.
  let layoutFrame;
  function queueLayout() {
    cancelAnimationFrame(layoutFrame);
    layoutFrame = requestAnimationFrame(layout);
  }
  window.addEventListener("resize", queueLayout);
  desktop.addEventListener("change", queueLayout);
  window.addEventListener("pageshow", render);
  reducedMotion.addEventListener("change", layout);
  new ResizeObserver(() => {
    if (stacked && pin.offsetHeight + inset > innerHeight + 1) queueLayout();
  }).observe(pin);
  layout();
  document.fonts.ready.then(() => {
    if (!stacked && desktop.matches && !reducedMotion.matches) layout();
  });
}

if (!staticMode) {
  // Scope native smooth behavior to anchor activation. Focus changes inside
  // a sticky demo must not start a second scroll behind the controls.
  document.addEventListener("click", event => {
    if (!event.target.closest('a[href^="#"]')) return;
    const root = document.documentElement;
    root.classList.add("smooth-links");
    requestAnimationFrame(() => root.classList.remove("smooth-links"));
  });
  balancedWheel();
  if ("inert" in HTMLElement.prototype && "ResizeObserver" in window) depthStack();
}
