import { repelWordmark } from "./footer.js";
import { questionMark } from "./faq.js";
import { linkedPatterns } from "./patterns.js";
import { pixelJourney } from "./journey.js";
import { silverScratch } from "./scene.js";
import { magneticCinema } from "./hero.js";
import { staticMode } from "./shared.js";

if (!staticMode) {
  document.documentElement.classList.add("motion-enabled");
  magneticCinema();
  silverScratch();
  pixelJourney();
  linkedPatterns();
  questionMark();
  repelWordmark();
}
