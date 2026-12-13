import { staticMode, reducedMotion, onEntry } from "./shared.js";

const get = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const still = name => "assets/local/hero-" + name + ".jpg";
const motion = () => !staticMode && !reducedMotion.matches;
const effects = new WeakMap();
const comparisonButton = ["Вспомнить", "Сравнить значения", "Сравнить нюансы"];
const saveLabel = ["Сохранить контекст", "Сохранить новое значение", "Сохранить выражение"];
const savedLabel = ["Контекст сохранён", "Значение сохранено", "Выражение сохранено"];
const filmEnd = 109;
const partial = 35;

// Keep short Russian function words attached to the word that follows.
function typeset(text) {
  return text.replace(/\.$/, "").replace(/(?<![а-яё])(?:[ивксоу]|на|по|от|из|до|за|во|не|без|со) (?=[а-яё])/gi,
    token => token.slice(0, -1) + "\u00a0");
}

function enter(node, duration = 300, delay = 0, transform = "translateY(12px)") {
  effects.get(node)?.cancel();
  if (!motion() || !node.animate) return;
  const effect = node.animate([{ opacity: 0, transform }, { opacity: 1, transform: "none" }], {
    duration, delay, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards"
  });
  effects.set(node, effect);
}

function resizeCard(card, before) {
  if (!motion()) return;
  const after = card.offsetHeight;
  if (before === after) return;
  effects.set(card, card.animate([
    { height: before + "px", overflow: "clip" },
    { height: after + "px", overflow: "clip" }
  ], { duration: 230, easing: "ease-out" }));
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
  const before = deck.offsetHeight;
  effects.get(deck)?.cancel();
  position = (position + offset + eligible.length) % eligible.length;
  const item = eligible[position];
  get("#kind").textContent = item.kind;
  get("#counter").textContent = (position + 1) + " / " + eligible.length;
  get("#line").textContent = typeset(item.phrase);
  get("#interpretation").hidden = true;
  get("#interpretation").textContent = "";
  get("#judgment").hidden = true;
  explain.hidden = false;
  if (offset || focus) resizeCard(deck, before);
  if (focus) explain.focus({ preventScroll: true });
}
function filterMoments(through) {
  eligible = moments.filter(item => Math.max(item.occurrenceTime, item.safeExplanationTime) <= through);
  position = 0;
  const complete = through === filmEnd;
  get(".watch-progress progress").value = through;
  get("#watch-label").textContent = `Просмотрено ${through} из ${filmEnd} мин`;
  get("#watch-percent").textContent = Math.round(100 * through / filmEnd) + "%";
  get("#safety-status").textContent = complete ? "Весь сюжет открыт" : typeset("Защита от спойлеров");
  get(".safety-shield").toggleAttribute("hidden", complete);
  get(".safety-check").toggleAttribute("hidden", !complete);
  get("#safety-detail").textContent = typeset(complete
    ? "Доступен разбор всего фильма"
    : "Разбор доступен только в пределах просмотренного");
  get("#safety-detail").append(" · " + eligible.length + " материала");
  get("#recap-note").textContent = "";
  present(0);
}
filterMoments(partial);
switches(".recap .switch", index => {
  filterMoments(index ? filmEnd : partial);
  if (!index) {
    if (current.safeExplanationTime > partial) practice(moments[0]);
    get("#practice-note").textContent = "Повторов за сеанс · " + repetitions;
    if (get(".latest div").textContent === moments[3].phrase) get(".latest div").textContent = pickup.phrase;
  }
  updateTotal();
});
explain.onclick = () => {
  const before = deck.offsetHeight;
  effects.get(deck)?.cancel();
  get("#interpretation").textContent = typeset(eligible[position].meaning);
  get("#interpretation").hidden = false;
  explain.hidden = true;
  get("#judgment").hidden = false;
  get("#recap-note").textContent = "";
  resizeCard(deck, before);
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
  get("#word").textContent = typeset(item.phrase);
  get(".practice-shot").style.backgroundImage = "url(" + still(item.image) + ")";
  get("#question").hidden = flip.hidden = false;
  reverse.hidden = true;
  reverse.querySelector("p").textContent = typeset(item.meaning);
  reverse.querySelector("[lang]").textContent = typeset(item.example);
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

const previousRide = ["coda", "I'll <mark>pick</mark> you <mark>up</mark> at eight"];
const cases = [
  {
    old: previousRide, now: ["shrinking", "Can you <mark>pick</mark> me <mark>up</mark> after work?"],
    item: { ...pickup, image: "shrinking", example: "Can you pick me up after work?" }
  },
  {
    old: previousRide, now: ["fly-me-to-the-moon", "I <mark>picked up</mark> some Spanish in Mexico"],
    item: { phrase: "Pick up", image: "fly-me-to-the-moon", meaning: "Освоить постепенно. Герой немного выучил испанский в Мексике.", shortMeaning: "Освоить постепенно", example: "I picked up some Spanish in Mexico" },
    previous: pickup
  },
  {
    old: ["ted-lasso", "I'll take a <mark>rain check</mark>"],
    now: ["bad-sisters", "Can we <mark>put</mark> it <mark>off</mark> until next week?"],
    item: { phrase: "Put off", image: "bad-sisters", meaning: "Перенести дело или событие на более поздний срок.", example: "Can we put it off until next week?" },
    previous: { ...moments[0], example: "I'll take a rain check" }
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
function updateContextActions() {
  const stored = saved.has(active);
  saveContext.hidden = active === 0 && !recalled;
  saveContext.textContent = stored ? "✓ " + savedLabel[active] : saveLabel[active];
  saveContext.setAttribute("aria-disabled", String(stored));
  recall.hidden = active === 0 && recalled;
}
function memory(index) {
  active = index;
  recalled = false;
  const data = cases[index];
  replaceFrame(frames[0], data.old);
  replaceFrame(frames[1], data.now);
  get(".context h4").textContent = data.item.phrase;
  get("#sense").textContent = index ? typeset(data.item.meaning) : "Помнишь значение этого выражения?";
  effects.get(get(".context"))?.cancel();
  get("#contrast").hidden = true;
  recall.textContent = comparisonButton[index];
  if (index) {
    recall.setAttribute("aria-expanded", "false");
    recall.setAttribute("aria-controls", "contrast");
  } else {
    recall.removeAttribute("aria-expanded");
    recall.removeAttribute("aria-controls");
  }
  updateContextActions();
  if (motion()) {
    enter(get(".links"), 350, 400);
    enter(get(".context-copy"), 250, 550);
  }
}
switches("#memory .switch", memory);
memory(0);
recall.onclick = () => {
  if (active === 0) {
    recalled = true;
    get("#sense").textContent = typeset(cases[active].item.meaning);
    updateContextActions();
    saveContext.focus({ preventScroll: true });
    return;
  }
  const contrast = get("#contrast");
  const card = get(".context");
  const before = card.offsetHeight;
  effects.get(card)?.cancel();
  contrast.hidden = !contrast.hidden;
  if (!contrast.hidden) {
    const { previous, item } = cases[active];
    [previous, item].forEach((entry, index) => {
      const column = contrast.children[index];
      column.querySelector("h5").textContent = entry.phrase;
      column.querySelector("p").textContent = typeset(entry.shortMeaning ?? entry.meaning);
      column.querySelector("blockquote").textContent = typeset(entry.example);
    });
  }
  recall.textContent = contrast.hidden ? comparisonButton[active] : "Скрыть сравнение";
  recall.setAttribute("aria-expanded", String(!contrast.hidden));
  resizeCard(card, before);
};
saveContext.onclick = () => {
  if (saveContext.hidden || saved.has(active)) return;
  saved.add(active);
  save(cases[active].item);
  updateContextActions();
};

if (!staticMode) {
  onEntry(all(".demo"), .18, node => {
    if (!node.closest(".depth-stack")) enter(node, 450);
  });
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      all(".product *").forEach(node => effects.get(node)?.cancel());
    }
  });
  onEntry([term], .5, () => {
    if (definition.hidden) term.classList.add("pulse");
  });
  onEntry([get("#progress h2")], .2, () => {
    all("#progress h2 span").forEach((line, i) => enter(line, 520, i * 90));
    enter(get("#progress p"), 450, 180);
    enter(get(".stats > small"), 400, 480);
    all(".stats article").forEach((card, i) => enter(card, 500, 550 + i * 100));
    enter(get(".levels"), 800, 1150);
    enter(get(".latest"), 700, 1250);
    all(".bars i").forEach(bar => enter(bar, 800, 1050, "scaleY(0)"));
  });
  get(".profile details").ontoggle = event => {
    if (event.target.open) enter(get(".scales"), 320);
  };
}

// An optional local data-src enables muted background video on supported devices.
const video = get(".progress-media video");
const playback = get("#progress-video-toggle");
if (video.dataset.src && !staticMode && "IntersectionObserver" in window) {
  let visible = false;
  let manuallyPaused = false;
  let revision = 0;
  async function syncPlayback() {
    const attempt = ++revision;
    if (!motion() || !visible || document.hidden || manuallyPaused) {
      video.pause();
      if (!motion()) {
        video.parentElement.hidden = true;
        playback.hidden = true;
      }
      return;
    }
    if (!video.src) video.src = video.dataset.src;
    try {
      await video.play();
      if (attempt !== revision) return;
      video.parentElement.hidden = false;
      playback.hidden = false;
    } catch {
      if (attempt !== revision) return;
      video.parentElement.hidden = true;
      playback.hidden = true;
    }
  }
  playback.onclick = () => {
    manuallyPaused = !manuallyPaused;
    playback.textContent = manuallyPaused ? "Воспроизвести фон" : "Пауза";
    syncPlayback();
  };
  document.addEventListener("visibilitychange", syncPlayback);
  reducedMotion.addEventListener("change", syncPlayback);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(get("#progress"));
}
