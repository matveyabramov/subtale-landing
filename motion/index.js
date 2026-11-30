import { silverScratch } from "./scene.js";
import { magneticCinema } from "./hero.js";
import { staticMode } from "./shared.js";

if (!staticMode) {
  document.documentElement.classList.add("motion-enabled");
  magneticCinema();
  silverScratch();
}
