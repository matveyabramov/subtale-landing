import { pendingGoal } from "./analytics.js";
import { clamp, reducedMotion, staticMode } from "./shared.js";

const plural = new Intl.PluralRules("ru");
function summary(total, added) {
  const materials = { one: "материал", few: "материала", many: "материалов" };
  const expressions = { one: "новое выражение", few: "новых выражения", many: "новых выражений" };
  return `Ты разобрал ${total} ${materials[plural.select(total)]} и добавил ${added} ${expressions[plural.select(added)]} в свою коллекцию`;
}

export function swipeCards(recap, items, decide, undoDecision) {
  const find = selector => recap.querySelector(selector);
  const stack = find(".deck-stack");
  const deck = find(".deck");
  const line = find("#line");
  const prompt = find("#interpretation");
  const explain = find("#explain");
  const repeat = find("#repeat-words");
  const undo = find("#undo");
  const history = [];
  let drag, effect, leaving = false;

  function present(focus = false) {
    const item = items[history.length];
    const added = history.filter(entry => entry.added).length;
    const remaining = items.length - history.length;
    stack.dataset.layers = Math.min(2, Math.max(0, remaining - 1));
    find("#kind").textContent = item?.kind ?? "";
    find("#counter").textContent = Math.min(history.length + 1, items.length) + " / " + items.length;
    find(".bar").hidden = !item;
    find(".recap-check").toggleAttribute("hidden", !!item);
    repeat.hidden = !!item;
    line.lang = item ? "en" : "ru";
    line.textContent = item?.phrase ?? "Разбор завершён";
    prompt.textContent = item?.question ?? summary(history.length, added);
    explain.textContent = item ? "Посмотреть значение" : "Пройти ещё раз";
    explain.hidden = false;
    find("#judgment").hidden = !item;
    find("#recap-note").textContent = item ? "Добавлено в коллекцию — " + added : "";
    undo.hidden = !history.length;
    if (focus) (item ? explain : repeat).focus({ preventScroll: true });
  }

  function animate(from, to, duration) {
    effect?.cancel();
    if (staticMode || reducedMotion.matches || !deck.animate) return;
    effect = deck.animate([from, to], { duration, easing: "cubic-bezier(.22,1,.36,1)" });
    return effect;
  }

  function judge(unknown) {
    const item = items[history.length];
    if (!item || leaving || drag) return;
    leaving = true;
    const added = decide(item, unknown);
    history.push({ item, added });
    const completed = history.length === items.length && pendingGoal("recap_complete");
    const sign = unknown ? -1 : 1;
    const slide = animate({ transform: deck.style.transform || "none" }, {
      transform: `translateX(${sign * 114}%) rotate(${sign * 10}deg)`, opacity: 0
    }, 215);
    function finish() {
      leaving = false;
      deck.style.removeProperty("transform");
      present(recap.contains(document.activeElement));
      if (completed) completed();
      animate({ transform: "translateY(-7px) scale(.96)", opacity: .8 }, { transform: "none", opacity: 1 }, 165);
    }
    if (slide) slide.finished.then(finish, finish);
    else finish();
  }

  explain.addEventListener("click", () => {
    if (leaving || drag) return;
    const item = items[history.length];
    if (!item) {
      history.length = 0;
      present(true);
      return;
    }
    prompt.textContent = item.meaning;
    explain.hidden = true;
    find("#unknown").focus({ preventScroll: true });
  });
  undo.addEventListener("click", () => {
    if (!history.length || leaving || drag) return;
    const entry = history.pop();
    if (entry.added) undoDecision(entry.item);
    present(true);
    animate({ transform: "translateY(-8px)", opacity: .5 }, { transform: "none", opacity: 1 }, 200);
  });
  find("#unknown").addEventListener("click", () => judge(true));
  find("#known").addEventListener("click", () => judge(false));
  recap.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    if (!event.repeat) judge(event.key === "ArrowLeft");
  });

  // Capture only the card surface. Buttons keep native clicks, vertical gestures scroll the page.
  deck.addEventListener("pointerdown", event => {
    if (drag || leaving || !items[history.length] || !event.isPrimary ||
        event.button !== 0 || event.target.closest("button")) return;
    effect?.cancel();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    deck.setPointerCapture(drag.id);
  });
  deck.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    if (Math.abs(dx) <= Math.abs(event.clientY - drag.y) && !deck.style.transform) return;
    deck.style.transform = `translateX(${dx}px) rotate(${clamp(dx / 25, -9, 9)}deg)`;
  });
  function drop(event) {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    drag = null;
    if (event.type === "pointerup" && Math.abs(dx) > Math.max(Math.abs(dy), Math.min(95, deck.offsetWidth * .23))) {
      judge(dx < 0);
    } else if (deck.style.transform) {
      animate({ transform: deck.style.transform }, { transform: "none" }, 230);
      deck.style.removeProperty("transform");
    }
  }
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) deck.addEventListener(type, drop);
  reducedMotion.addEventListener("change", () => effect?.cancel());
  present();
}
