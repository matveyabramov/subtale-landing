import { inlinePixels } from "./pixels.js";
import { clamp, finePointer, reducedMotion } from "./shared.js";

export function repelWordmark() {
  const footer = document.querySelector(".footer");
  const image = footer.querySelector(".footer-wordmark");
  const moving = new Set();
  let pixels;
  let pending;
  let pointer;
  let bounds;
  let dirty = false;
  let frame = 0;

  const enabled = () => finePointer.matches && !reducedMotion.matches && !document.hidden;

  function settle(cell) {
    cell.node.removeAttribute("transform");
    cell.x = cell.y = cell.vx = cell.vy = cell.tx = cell.ty = 0;
  }

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    pointer = bounds = null;
    dirty = false;
    moving.forEach(settle);
    moving.clear();
  }

  function prepare() {
    if (pending || pixels) return;
    pending = inlinePixels(image).then(result => {
      pending = null;
      if (!result) return;
      if (!enabled()) {
        result.svg.replaceWith(image);
        return;
      }
      const view = result.svg.viewBox.baseVal;
      pixels = {
        svg: result.svg, width: view.width, height: view.height,
        cells: result.cells.map(node => {
          const box = node.getBBox();
          return {
            node, box, cx: box.x + box.width / 2, cy: box.y + box.height / 2,
            x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0,
          };
        }),
      };
      bounds = null;
      if (pointer) schedule();
    });
  }

  function updateTargets() {
    moving.forEach(cell => { cell.tx = cell.ty = 0; });
    if (!pointer) return;
    const { left, top, width, height } = bounds;
    const sx = width / pixels.width;
    const sy = height / pixels.height;
    const radius = clamp(88 * sx, 38, 88);
    const maximum = clamp(1.8 * sx / .09, 6, 20);
    for (const cell of pixels.cells) {
      const dx = cell.cx * sx - (pointer.x - left);
      const dy = cell.cy * sy - (pointer.y - top);
      const distance = Math.hypot(dx, dy);
      if (distance >= radius) continue;
      const force = (1 - distance / radius) * maximum;
      const { x, y, width: w, height: h } = cell.box;
      cell.tx = clamp(distance ? dx / distance * force : force, -x * sx, (pixels.width - x - w) * sx);
      cell.ty = clamp(distance ? dy / distance * force : 0, -y * sy, (pixels.height - y - h) * sy);
      moving.add(cell);
    }
  }

  function paint() {
    frame = 0;
    if (!enabled() || !pixels) return;
    bounds ||= pixels.svg.getBoundingClientRect();
    if (!bounds.width || !bounds.height || bounds.bottom < 0 || bounds.top >= innerHeight) {
      reset();
      return;
    }
    if (dirty) {
      updateTargets();
      dirty = false;
    }

    const sx = bounds.width / pixels.width;
    const sy = bounds.height / pixels.height;
    let active = false;
    for (const cell of moving) {
      cell.vx = (cell.vx + (cell.tx - cell.x) * .09) * .84;
      cell.vy = (cell.vy + (cell.ty - cell.y) * .09) * .84;
      cell.x += cell.vx;
      cell.y += cell.vy;
      if (Math.abs(cell.x - cell.tx) + Math.abs(cell.y - cell.ty) + Math.abs(cell.vx) + Math.abs(cell.vy) < .03) {
        cell.x = cell.tx;
        cell.y = cell.ty;
        cell.vx = cell.vy = 0;
        if (!cell.x && !cell.y) {
          settle(cell);
          moving.delete(cell);
          continue;
        }
      } else active = true;
      cell.node.setAttribute("transform", `translate(${(cell.x / sx).toFixed(3)} ${(cell.y / sy).toFixed(3)})`);
    }
    if (active && !frame) frame = requestAnimationFrame(paint);
  }

  function schedule() {
    dirty = true;
    if (pixels && !frame) frame = requestAnimationFrame(paint);
  }

  function leave() {
    if (!pointer) return;
    pointer = null;
    schedule();
  }

  footer.addEventListener("pointermove", event => {
    if (!enabled() || event.pointerType === "touch") return;
    bounds ||= (pixels?.svg || image).getBoundingClientRect();
    const { left, right, top, bottom } = bounds;
    const near = 12;
    if (event.clientX < left - near || event.clientX > right + near ||
        event.clientY < top - near || event.clientY > bottom + near) {
      leave();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    prepare();
    schedule();
  });
  footer.addEventListener("pointerleave", leave);
  footer.addEventListener("pointercancel", reset);
  addEventListener("scroll", reset, { passive: true });
  addEventListener("resize", reset);
  document.addEventListener("visibilitychange", reset);
  for (const media of [finePointer, reducedMotion]) {
    media.addEventListener("change", () => {
      reset();
      if (pixels && !enabled()) {
        pixels.svg.replaceWith(image);
        pixels = null;
      }
    });
  }
}
