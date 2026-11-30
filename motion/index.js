import { staticMode } from "./shared.js";

if (!staticMode) {
  document.documentElement.classList.add("motion-enabled");
}
