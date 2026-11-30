import { onEntry } from "./shared.js";
import { inlinePixels, play } from "./pixels.js";

export function pixelJourney() {
  const steps = [...document.querySelectorAll(".journey-step")];
  onEntry(steps.map(step => step.querySelector(".step-description")), .18, async description => {
    const pixels = await inlinePixels(description.querySelector(".step-index img"));
    pixels?.cells.forEach((cell, index) => play(cell, [
      { opacity: 0, transform: "translate(-1px, 1px)" },
      { opacity: 1, transform: "none" },
    ], { duration: 240, delay: index * 18, easing: "ease-out" }));
  });

  onEntry(steps.map(step => step.querySelector(".mockup")), .18, mockup => {
    mockup.querySelectorAll(".timeline img, .moment-tag img, .expression-label img").forEach(marker => {
      play(marker, [{ opacity: .15, scale: .5 }, { opacity: 1, scale: 1 }],
        { duration: 400, delay: 120, easing: "cubic-bezier(.2,.8,.2,1)" });
    });
    play(mockup.querySelector(".expression-corner"),
      [{ opacity: .15, transform: "translate(5px, 5px)" }, { opacity: 1, transform: "none" }],
      { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)" });
  });
}
