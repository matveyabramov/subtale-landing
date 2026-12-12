import { staticMode, reducedMotion, onEntry } from "./shared.js";

const get = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const still = name => "assets/local/hero-" + name + ".jpg";
const motion = () => !staticMode && !reducedMotion.matches;
const effects = new WeakMap();

function enter(node, duration = 300, delay = 0, transform = "translateY(12px)") {
  effects.get(node)?.cancel();
  if (!motion() || !node.animate) return;
  const effect = node.animate([{ opacity: 0, transform }, { opacity: 1, transform: "none" }], {
    duration, delay, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards"
  });
  effects.set(node, effect);
}

function switches(selector, change) {
  const buttons = all(selector + " button");
  buttons.forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === 0));
    button.onclick = () => {
      if (button.getAttribute("aria-pressed") === "true") return;
      buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
      change(index);
    };
    button.onkeydown = event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = buttons[(index + direction + buttons.length) % buttons.length];
      next.focus();
      next.click();
    };
  });
}

const moments = [
  {
    phrase: "Take a rain check", kind: "Идиома", occurrenceTime: 12, safeExplanationTime: 12,
    meaning: "Вежливо перенести предложение на другой раз.",
    example: "Can I take a rain check on dinner?", image: "ted-lasso"
  },
  {
    phrase: "It’s my Groundhog Day.", kind: "Культурная отсылка", occurrenceTime: 22, safeExplanationTime: 22,
    meaning: "Отсылка к фильму «День сурка». Ситуация повторяется снова и снова.",
    example: "Every Monday feels like Groundhog Day.", image: "severance"
  },
  {
    phrase: "Well, that went brilliantly.", kind: "Ирония", occurrenceTime: 30, safeExplanationTime: 30,
    meaning: "Если всё прошло неудачно, реплика может означать противоположное буквальному смыслу.",
    example: "We missed the train. Well, that went brilliantly.", image: "the-studio"
  },
  {
    phrase: "The key was here all along.", kind: "Скрытый смысл", occurrenceTime: 32, safeExplanationTime: 109,
    meaning: "В финале выяснилось, что ключ всё время был рядом. Ранняя деталь оказалась подсказкой к развязке.",
    example: "I knew it all along.", image: "bad-sisters"
  }
];
const pickup = {
  phrase: "Pick up", meaning: "Заехать за кем-то и забрать на машине.",
  example: "I'll pick you up at eight.", image: "coda"
};

// Two sample cards are available before the first save. New entries live in this page only.
const collection = new Set([pickup, moments[1]]);
const reviewed = new Set();
const initialCount = Number(get("#repeated").textContent);
const hintCounts = [get("#previous-hints"), get("#current-hints")].map(node => Number(node.textContent));
all(".bars i").forEach((bar, i) => {
  bar.style.height = (88 * hintCounts[i] / Math.max(...hintCounts)) + "px";
});
let current = moments[0];

function reviewQueue() {
  return [...collection].filter(item => !item.safeExplanationTime || eligible.includes(item));
}
function updateTotal() {
  get("#total").textContent = collection.has(current)
    ? "Сохранено · " + reviewQueue().length
    : "Пример повторения";
}
function save(item) {
  collection.add(item);
  updateTotal();
  if (item === moments[0]) {
    get("#save-term").textContent = "✓ В коллекции";
    get("#save-term").setAttribute("aria-disabled", "true");
  }
}

const term = get("#term");
const definition = get(".definition");
function showDefinition(open) {
  term.classList.remove("pulse");
  term.setAttribute("aria-expanded", String(open));
  definition.hidden = !open;
  if (open) {
    enter(definition, 200);
    definition.querySelector(".circle").focus({ preventScroll: true });
  } else term.focus({ preventScroll: true });
}
term.onclick = () => showDefinition(definition.hidden);
get(".definition .circle").onclick = () => showDefinition(false);
get(".movie").onkeydown = event => {
  if (event.key === "Escape" && !definition.hidden) showDefinition(false);
};
switches(".definition .switch", index => {
  all(".definition p").forEach((text, i) => {
    text.hidden = i !== index;
    if (!text.hidden) enter(text, 150);
  });
});
get("#save-term").onclick = () => save(moments[0]);

let eligible;
let position = 0;
const deck = get(".deck");
const explain = get("#explain");
function present(offset, focus = false) {
  position = (position + offset + eligible.length) % eligible.length;
  const item = eligible[position];
  get("#kind").textContent = item.kind;
  get("#counter").textContent = (position + 1) + " / " + eligible.length;
  get("#line").textContent = item.phrase;
  get("#interpretation").hidden = true;
  get("#interpretation").textContent = "";
  get("#judgment").hidden = true;
  explain.hidden = false;
  if (offset) enter(deck, 280, 0, "translateX(" + Math.sign(offset) * 20 + "px) rotate(1deg)");
  if (focus) explain.focus({ preventScroll: true });
}
function filterMoments(through) {
  eligible = moments.filter(item => Math.max(item.occurrenceTime, item.safeExplanationTime) <= through);
  position = 0;
  get("#recap-note").textContent = "«Упустил» добавит выражение в коллекцию";
  present(0);
}
filterMoments(35);
switches(".recap .switch", index => {
  filterMoments(index ? 109 : 35);
  if (!index) {
    if (current.safeExplanationTime > 35) practice(moments[0]);
    get("#practice-note").textContent = "Повторов за сеанс · " + repetitions;
    if (get(".latest div").textContent === moments[3].phrase) get(".latest div").textContent = pickup.phrase;
  }
  updateTotal();
});
explain.onclick = () => {
  get("#interpretation").textContent = eligible[position].meaning;
  get("#interpretation").hidden = false;
  explain.hidden = true;
  get("#judgment").hidden = false;
  get("#judgment button").focus({ preventScroll: true });
};
all("#judgment button").forEach((button, index) => {
  button.onclick = () => {
    if (!index) save(eligible[position]);
    get("#recap-note").textContent = index ? "Отмечено как понятное" : "Выражение в коллекции";
    present(1, true);
  };
});
all(".arrows button").forEach((button, i) => button.onclick = () => present(i ? 1 : -1));
get(".recap").addEventListener("keydown", event => {
  if (event.defaultPrevented) return;
  if (["ArrowLeft","ArrowRight"].includes(event.key)) {
    event.preventDefault();
    present(event.key === "ArrowRight" ? 1 : -1, deck.contains(document.activeElement));
  }
});
let start;
deck.onpointerdown = event => {
  start = { x: event.clientX, y: event.clientY };
};
deck.onpointercancel = () => { start = null; };
deck.onpointerup = event => {
  if (!start) return;
  const dx = event.clientX - start.x;
  if (Math.abs(dx) > Math.max(45, Math.abs(event.clientY - start.y))) {
    present(dx < 0 ? 1 : -1);
    deck.addEventListener("click", e => e.stopPropagation(), { capture: true, once: true, signal: AbortSignal.timeout(200) });
  }
  start = null;
};

const flip = get("#flip");
const reverse = get("#reverse");
function practice(item) {
  current = item;
  updateTotal();
  get("#word").textContent = item.phrase;
  get(".practice-shot").style.backgroundImage = "url(" + still(item.image) + ")";
  get("#question").hidden = flip.hidden = false;
  reverse.hidden = true;
  reverse.querySelector("p").textContent = item.meaning;
  reverse.querySelector("[lang]").textContent = item.example;
}
function nextCard() {
  const queue = reviewQueue();
  practice(queue[(queue.indexOf(current) + 1) % queue.length]);
  enter(get(".pair"), 280);
}
get("#next-word").onclick = nextCard;
practice(current);
flip.onclick = () => {
  get("#question").hidden = flip.hidden = true;
  reverse.hidden = false;
  enter(reverse, 240);
  get(".ratings button").focus({ preventScroll: true });
};
let repetitions = 0;
all(".ratings button").forEach(button => {
  button.onclick = () => {
    if (reverse.hidden) return;
    repetitions++;
    reviewed.add(current.phrase);
    get("#practice-note").textContent = current.phrase + " · " + button.textContent + " · Повторов за сеанс " + repetitions;
    get("#repeated").textContent = initialCount + reviewed.size;
    get(".latest div").textContent = current.phrase;
    nextCard();
    flip.focus({ preventScroll: true });
  };
});

const previousRide = ["coda", "I'll <mark>pick</mark> you <mark>up</mark> at eight."];
const cases = [
  {
    old: previousRide, now: ["shrinking", "Can you <mark>pick</mark> me <mark>up</mark> after work?"],
    item: { ...pickup, image: "shrinking", example: "Can you pick me up after work?" },
    comparison: "В первой сцене герой предлагает заехать в восемь. Во второй его просят забрать кого-то после работы."
  },
  {
    old: previousRide, now: ["fly-me-to-the-moon", "I <mark>picked up</mark> some Spanish in Mexico."],
    item: { phrase: "Pick up", image: "fly-me-to-the-moon", meaning: "Освоить постепенно. Герой немного выучил испанский в Мексике.", example: "I picked up some Spanish in Mexico." },
    comparison: "Раньше pick up означало «забрать на машине». Здесь речь о языке, который герой освоил в общении."
  },
  {
    old: ["ted-lasso", "I'll take a <mark>rain check</mark>."],
    now: ["bad-sisters", "Can we <mark>put</mark> it <mark>off</mark> until next week?"],
    item: { phrase: "Put off", image: "bad-sisters", meaning: "Перенести дело или событие на более поздний срок.", example: "Can we put it off until next week?" },
    comparison: "Take a rain check — вежливо отклонить приглашение сейчас. Put off — отложить дело. В этой сцене предлагают перенести его на следующую неделю."
  }
];
const frames = all(".frame");
const transitions = new WeakMap();
function replaceFrame(frame, [name, subtitle]) {
  const url = still(name);
  if (frame.dataset.image === name) return;
  const before = frame.dataset.image;
  frame.dataset.image = name;
  transitions.get(frame)?.();
  const background = "url(" + url + ")";
  frame.querySelector("p").innerHTML = subtitle;
  if (!before || !motion()) {
    frame.style.backgroundImage = background;
    return;
  }
  enter(frame.querySelector("p"), 300, 350);
  // Erase the previous cover crop in a deterministic grid above the new still.
  const image = new Image();
  image.src = still(before);
  const target = new Image();
  target.src = url;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    frame.style.backgroundImage = background;
    return;
  }
  let request, cancelled = false;
  function cancel() {
    cancelled = true;
    cancelAnimationFrame(request);
    canvas.remove();
  }
  transitions.set(frame, cancel);
  function paint() {
    if (cancelled) return;
    frame.style.backgroundImage = background;
    if (!motion()) return;
    const w = canvas.width = frame.clientWidth;
    const h = canvas.height = frame.clientHeight;
    const scale = Math.max(w / image.width, h / image.height);
    const iw = image.width * scale, ih = image.height * scale;
    ctx.drawImage(image, (w-iw)/2, (h-ih)/2, iw, ih);
    frame.append(canvas);
    const buckets = Array.from({length:36}, () => []);
    for (let x=0; x<w; x+=7) {
      for (let y=0; y<h; y+=7) {
        const noise = Math.abs(Math.sin(x * 12.98 + y * 78.23) * 43758.54) % 1;
        buckets[Math.floor((noise * .72 + x / w * .28) * 36)].push([x,y]);
      }
    }
    const startTime = performance.now();
    let next = 0;
    function tick(time) {
      if (!motion() || time - startTime >= 600) return cancel();
      while (next < (time - startTime) * 36 / 600) {
        for (const [x,y] of buckets[next++]) ctx.clearRect(x,y,7,7);
      }
      request = requestAnimationFrame(tick);
    }
    request = requestAnimationFrame(tick);
  }
  Promise.all([image.decode(), target.decode()]).then(paint).catch(() => {
    if (!cancelled) frame.style.backgroundImage = background;
    cancel();
  });
}
const saved = new Set();
const recall = get("#recall");
const saveContext = get("#save-context");
let active = 0;
let recalled = false;
function updateContexts() {
  const stored = saved.has(active);
  saveContext.textContent = stored ? "✓ Контекст сохранён" : "Сохранить контекст";
  saveContext.setAttribute("aria-disabled", String(stored));
  const count = [...saved].filter(i => cases[i].old === cases[active].old).length;
  get("#contexts").textContent = count ? "Сохранено новых контекстов · " + count : "Новый контекст";
}
function memory(index) {
  active = index;
  recalled = false;
  const data = cases[index];
  replaceFrame(frames[0], data.old);
  replaceFrame(frames[1], data.now);
  get(".context h4").textContent = data.item.phrase;
  get("#sense").textContent = index ? data.item.meaning : "Помнишь значение этого выражения?";
  get("#contrast").hidden = true;
  get("#contrast").textContent = "";
  recall.textContent = index ? "Сравнить" : "Вспомнить";
  recall.setAttribute("aria-expanded", "false");
  updateContexts();
  if (motion()) {
    enter(get(".links"), 350, 400);
    enter(get(".context-copy"), 250, 550);
  }
}
switches("#memory .switch", memory);
memory(0);
recall.onclick = () => {
  if (active === 0 && !recalled) {
    recalled = true;
    get("#sense").textContent = cases[active].item.meaning;
    recall.textContent = "Сравнить";
    return;
  }
  const contrast = get("#contrast");
  contrast.hidden = !contrast.hidden;
  contrast.textContent = contrast.hidden ? "" : cases[active].comparison;
  recall.textContent = contrast.hidden ? "Сравнить" : "Скрыть сравнение";
  recall.setAttribute("aria-expanded", String(!contrast.hidden));
};
saveContext.onclick = () => {
  if (saved.has(active)) return;
  saved.add(active);
  save(cases[active].item);
  updateContexts();
};

if (!staticMode) {
  onEntry(all(".demo"), .18, node => enter(node, 450));
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      all(".product *").forEach(node => effects.get(node)?.cancel());
    }
  });
  onEntry([term], .5, () => {
    if (definition.hidden) term.classList.add("pulse");
  });
  onEntry([get(".stats")], .15, () => {
    all(".stats article").forEach((card, i) => enter(card, 500, i * 100));
    all(".bars i").forEach(bar => enter(bar, 800, 200, "scaleY(0)"));
  });
  onEntry([get("#progress h2")], .2, node => {
    enter(node, 700);
    enter(get("#progress p"), 450, 180);
  });
  get(".profile details").ontoggle = event => {
    if (event.target.open) enter(get(".scales"), 320);
  };
}
