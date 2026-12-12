import { staticMode, reducedMotion, onEntry, clamp } from "./shared.js";

// One canvas pixel represents one square module. The photo stays in CSS.
function preparePhoto(photo, index) {
  const mask = document.createElement("canvas");
  const ctx = mask.getContext("2d");
  if (!ctx) return;
  const w = mask.width = Math.ceil(photo.clientWidth / 7);
  const h = mask.height = Math.ceil(photo.clientHeight / 7);
  const frame = ctx.createImageData(w, h);
  const start = new Float32Array(w * h);
  for (let i = 0; i < start.length; i++) {
    const x = i % w, y = Math.floor(i / w);
    const noise = Math.abs(Math.sin(x * 12.98 + y * 78.23) * 43758.54) % 1;
    const wave = Math.sin(x / 6 + y / 4) + Math.cos(y / 5);
    start[i] = noise * .32 + x / w * .22 + (wave + 2) * .045;
    frame.data.set([31, 26, 23, 255], i * 4);
  }
  ctx.putImageData(frame, 0, 0);
  photo.append(mask);
  const duration = index ? 580 : 800;
  const delay = index === 2 && matchMedia("(min-width:741px)").matches ? 120 : 0;
  let request, began;
  function finish() {
    cancelAnimationFrame(request);
    observer.disconnect();
    mask.remove();
    document.removeEventListener("visibilitychange", finish);
    reducedMotion.removeEventListener("change", finish);
  }
  function draw(time) {
    const progress = (time - began) / duration;
    if (progress >= 1) return finish();
    for (let i = 0; i < start.length; i++) {
      const t = clamp((progress - start[i]) / .28, 0, 1);
      frame.data[i * 4 + 3] = 255 * (1 - t * t * (3 - 2 * t));
    }
    ctx.putImageData(frame, 0, 0);
    request = requestAnimationFrame(draw);
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (began !== undefined && !entry.isIntersecting) return finish();
    if (began !== undefined || entry.intersectionRatio < .2) return;
    if (document.hidden) return finish();
    began = performance.now() + delay;
    document.addEventListener("visibilitychange", finish);
    request = requestAnimationFrame(draw);
  }, { threshold: [0, .2] });
  reducedMotion.addEventListener("change", finish);
  observer.observe(photo);
}

function assemble(group) {
  if (!Element.prototype.animate) return;
  const elements = group.querySelectorAll(".sheet, .connected");
  const animations = Array.from(elements, (element, i) => element.animate([
    { opacity:0, transform:i === 4 ? "translateY(16px)" : "translateY(10%) scale(.94)" },
    { opacity:1, transform:"none" }
  ], { duration:650, delay:i * 110, easing:"cubic-bezier(.22,1,.36,1)", fill:"backwards" }));
  const cancel = () => animations.forEach(animation => animation.cancel());
  reducedMotion.addEventListener("change", cancel);
  Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
    reducedMotion.removeEventListener("change", cancel);
  });
}

if (!staticMode && !reducedMotion.matches && "IntersectionObserver" in window) {
  document.querySelectorAll(".photograph").forEach(preparePhoto);
  onEntry(document.querySelectorAll(".comparison"), .2, assemble);
}
