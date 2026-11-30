import { reducedMotion } from "./shared.js";

const templates = new Map();
const running = new Set();
const namespace = "http://www.w3.org/2000/svg";

async function readPixels(source) {
  const response = await fetch(source);
  if (!response.ok) return null;
  const document = new DOMParser().parseFromString(await response.text(), "image/svg+xml");
  const svg = document.documentElement;
  if (svg.namespaceURI !== namespace || svg.localName !== "svg") return null;

  // Figma combines rectangular cells into compound paths. Split at the move
  // commands while retaining the original coordinates, fill, and opacity.
  const cells = [...svg.querySelectorAll("path, rect")].filter(node => !node.closest("defs")).flatMap(node => {
    if (node.localName === "rect") return [node];
    return (node.getAttribute("d")?.match(/[Mm][^Mm]+/g) || []).map(d => {
      const cell = node.cloneNode(false);
      cell.removeAttribute("id");
      cell.setAttribute("d", d);
      return cell;
    });
  });
  return { svg, cells };
}

export async function inlinePixels(image) {
  if (!image || reducedMotion.matches) return null;
  const source = image.currentSrc || image.src;
  if (!templates.has(source)) templates.set(source, readPixels(source).catch(() => null));
  const template = await templates.get(source);
  if (!template?.cells.length || !image.isConnected || reducedMotion.matches) return null;

  const svg = document.createElementNS(namespace, "svg");
  for (const attribute of ["viewBox", "preserveAspectRatio", "fill"]) {
    if (template.svg.hasAttribute(attribute)) svg.setAttribute(attribute, template.svg.getAttribute(attribute));
  }
  for (const attribute of ["width", "height"]) {
    svg.setAttribute(attribute, image.getAttribute(attribute) || template.svg.getAttribute(attribute));
  }
  svg.setAttribute("class", image.className + " motion-pixels");
  if (image.alt) {
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", image.alt);
  } else svg.setAttribute("aria-hidden", "true");
  const cells = template.cells.map(cell => document.importNode(cell, true));
  svg.append(...cells);
  image.replaceWith(svg);
  return { svg, cells };
}

export function play(element, keyframes, options) {
  if (!element?.animate || reducedMotion.matches) return;
  const animation = element.animate(keyframes, { fill: "backwards", ...options });
  running.add(animation);
  const forget = () => running.delete(animation);
  animation.addEventListener("finish", forget, { once: true });
  animation.addEventListener("cancel", forget, { once: true });
  return animation;
}

reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches) {
    for (const animation of running) animation.cancel();
    running.clear();
  }
});
