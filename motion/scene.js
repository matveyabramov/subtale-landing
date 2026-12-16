import { goal } from "./analytics.js";
import { clamp, reducedMotion, staticMode, onEntry } from "./shared.js";

export function silverScratch() {
  const scene = document.querySelector(".scene");
  const foil = scene.querySelector(".foil");
  const image = foil.querySelector("img");
  const answer = foil.querySelector(".scratch-answer");
  const status = scene.querySelector(".scratch-status");
  const result = answer.querySelector(".scratch-result");
  const correctMarker = scene.querySelector(".correct-marker");
  const correctChoice = correctMarker.closest("label").querySelector("input");

  const button = scene.querySelector(".show-explanation");
  const buttonLabel = button.querySelector("span");
  const choices = [...scene.querySelectorAll('input[name="scene-choice"]')];
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const flecks = document.createElement("div");
  canvas.className = "scratch-canvas";
  flecks.className = "scratch-flecks";
  canvas.setAttribute("aria-hidden", "true");
  flecks.setAttribute("aria-hidden", "true");

  const maskSize = 192;
  const mask = new Uint8Array(maskSize * maskSize);
  let cells, width, height, cols, rows, unit;
  let removed = 0;
  let pointerId;
  let previous;
  let open = false;

  function clearCell(col, row) {
    context.clearRect(col * unit, row * unit, unit + .1, unit + .1);
  }

  function drawCover() {
    if (!context || open) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(devicePixelRatio, 2);
    const step = width < 400 ? 12 : 15;
    cols = Math.ceil(width / step);
    rows = Math.ceil(height / step);
    unit = step;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    const gradient = context.createLinearGradient(0, 0, width * .42, height);
    [[0, "#a5a5a5"], [.26, "#c7c7c7"], [.48, "#d7d7d7"], [.68, "#bdbdbd"], [1, "#a7a7a7"]]
      .forEach(([stop, color]) => gradient.addColorStop(stop, color));
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
    if (image.complete && image.naturalWidth) context.drawImage(image, 0, 0, width, height);
    foil.classList.add("has-canvas");
    removed = 0;
    cells = new Uint8Array(cols * rows);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const mx = Math.min(maskSize - 1, Math.floor((col + .5) * unit / width * maskSize));
        const my = Math.min(maskSize - 1, Math.floor((row + .5) * unit / height * maskSize));
        if (!mask[my * maskSize + mx]) continue;
        cells[row * cols + col] = 1;
        removed++;
        clearCell(col, row);
      }
    }
    previous = null;
  }

  function remember(col, row) {
    const left = Math.floor(col * unit / width * maskSize);
    const right = Math.min(maskSize, Math.ceil((col + 1) * unit / width * maskSize));
    const top = Math.floor(row * unit / height * maskSize);
    const bottom = Math.min(maskSize, Math.ceil((row + 1) * unit / height * maskSize));
    for (let y = top; y < bottom; y++) mask.fill(1, y * maskSize + left, y * maskSize + right);
  }

  function fleck(x, y) {
    if (staticMode || reducedMotion.matches || flecks.childElementCount >= 55 || !flecks.animate) return;
    const particle = document.createElement("i");
    particle.className = "scratch-fleck";
    particle.style.left = x + "px";
    particle.style.top = y + "px";
    flecks.append(particle);
    const dx = (Math.random() - .5) * 68;
    const dy = -15 - Math.random() * 35;
    particle.animate([
      { transform: "none", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${(Math.random() - .5) * 100}deg)`, opacity: 0 },
    ], { duration: 480, easing: "cubic-bezier(.15,.55,.3,1)" }).onfinish = () => particle.remove();
  }

  function erase(x, y) {
    const radius = unit * 2.4;
    for (let row = Math.max(0, Math.floor((y - radius) / unit)); row < Math.min(rows, Math.ceil((y + radius) / unit)); row++) {
      for (let col = Math.max(0, Math.floor((x - radius) / unit)); col < Math.min(cols, Math.ceil((x + radius) / unit)); col++) {
        const index = row * cols + col;
        if (cells[index] || Math.hypot((col + .5) * unit - x, (row + .5) * unit - y) >= radius) continue;
        cells[index] = 1;
        remember(col, row);
        clearCell(col, row);
        if (++removed % 3 === 0) fleck(col * unit, row * unit);
      }
    }
    if (removed) foil.classList.add("is-scratched");
    if (removed / cells.length >= .60) reveal();
  }

  function move(event) {
    if (open) return;
    if (pointerId !== event.pointerId) {
      const hover = pointerId === undefined && event.pointerType === "mouse" && !event.buttons;
      if (!hover || !choices.some(input => input.checked)) return;
    }
    if (!cells) drawCover();
    if (!cells) return;
    const rect = canvas.getBoundingClientRect();
    const x = clamp(event.clientX - rect.left, 0, width);
    const y = clamp(event.clientY - rect.top, 0, height);
    const start = previous || { x, y };
    const steps = Math.max(1, Math.ceil(Math.hypot(x - start.x, y - start.y) / (unit * .5)));
    for (let i = 1; i <= steps && !open; i++) {
      erase(start.x + (x - start.x) * i / steps, start.y + (y - start.y) * i / steps);
    }
    previous = { x, y };
  }

  function endStroke() {
    if (pointerId !== undefined && canvas.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId);
    pointerId = undefined;
    previous = null;
  }

  function reveal() {
    open = true;
    goal("scratch_complete");
    endStroke();
    foil.classList.add("is-revealed");
    answer.setAttribute("aria-hidden", "false");
    button.setAttribute("aria-expanded", "true");
    buttonLabel.textContent = "Попробовать ещё раз";
    const selected = choices.find(input => input.checked);
    const outcome = selected === correctChoice ? "correct" : selected ? "other" : "skipped";
    const feedback = result.querySelector(`[data-answer="${outcome}"]`);
    feedback.classList.add("is-current");
    correctMarker.hidden = false;
    const correctText = correctChoice.labels[0].querySelector(".choice-text").textContent;
    status.textContent = [feedback.textContent, "Верный вариант: " + correctText, answer.querySelector(".meaning-text").textContent.trim()].join(". ");
    choices.forEach(input => { input.disabled = true; });
    flecks.replaceChildren();
  }

  function reset() {
    open = false;
    endStroke();
    foil.classList.remove("is-scratched", "is-revealed");
    answer.setAttribute("aria-hidden", "true");
    button.setAttribute("aria-expanded", "false");
    buttonLabel.textContent = "Показать объяснение";
    status.textContent = "";
    result.querySelector(".is-current")?.classList.remove("is-current");
    correctMarker.hidden = true;
    choices.forEach(input => { input.checked = false; input.disabled = false; });
    mask.fill(0);
    drawCover();
    flecks.replaceChildren();
  }

  scene.classList.add("scratch-ready");
  button.disabled = false;
  reset();
  button.addEventListener("click", () => open ? reset() : reveal());
  if (!context) return;

  foil.append(canvas, flecks);
  drawCover();
  image.addEventListener("load", drawCover);
  if (!staticMode) onEntry([foil], .3, () => {
    if (!foil.classList.contains("used")) foil.classList.add("hint");
  });
  const dismiss = () => {
    foil.classList.remove("hint");
    foil.classList.add("used");
  };
  scene.addEventListener("pointerdown", dismiss, { once: true });
  scene.addEventListener("keydown", dismiss, { once: true });
  const resize = new ResizeObserver(drawCover);
  resize.observe(foil);
  canvas.addEventListener("pointerdown", event => {
    if (open || pointerId !== undefined || (event.pointerType === "mouse" && event.button !== 0)) return;
    pointerId = event.pointerId;
    previous = null;
    canvas.setPointerCapture(pointerId);
    move(event);
  });
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", event => {
    if (pointerId === undefined && event.pointerType === "mouse") previous = null;
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) canvas.addEventListener(name, event => {
    if (event.pointerId === pointerId) endStroke();
  });
  reducedMotion.addEventListener("change", () => flecks.replaceChildren());
}
