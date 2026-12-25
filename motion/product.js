import { entranceEffect, goal, pendingGoal, initialize, staticMode, reducedMotion, onEntry, revealOnce } from "./shared.js";

const get = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const still = name => "assets/local/hero-" + name + ".jpg";
const motion = () => !staticMode && !reducedMotion.matches;
const effects = new WeakMap();
const comparisonButton = ["Вспомнить", "Сравнить значения", "Сравнить нюансы"];
const saveLabel = ["Сохранить контекст", "Сохранить новое значение", "Сохранить выражение"];
const savedLabel = ["Контекст сохранён", "Значение сохранено", "Выражение сохранено"];
const watchedMinutes = 35;
const filmTitles = {
  "ted-lasso": "Ted Lasso", severance: "Severance", "the-studio": "The Studio",
  "bad-sisters": "Bad Sisters", coda: "CODA", shrinking: "Shrinking", "fly-me-to-the-moon": "Fly Me to the Moon",
  "shrinking-slack": "Shrinking", "friends-moot": "Friends"
};

// Keep short Russian function words attached to the word that follows.
function typeset(text) {
  return text.replace(/\.$/, "").replace(/(?<![а-яё])(?:[ивксоу]|на|по|от|из|до|за|во|не|без|со) (?=[а-яё])/gi,
    token => token.slice(0, -1) + "\u00a0");
}

function enter(node, duration = 300, delay = 0, transform = "translateY(12px)") {
  effects.get(node)?.cancel();
  if (!motion() || !node.animate) return;
  const effect = entranceEffect(node, [{ opacity: 0, transform }, { opacity: 1, transform: "none" }], {
    duration, delay, easing: "cubic-bezier(.22,1,.36,1)"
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
    phrase: "Cut someone some slack", kind: "Идиома", question: "Знакомо ли тебе это выражение?",
    occurrenceTime: 12, safeExplanationTime: 12,
    meaning: "Не судить человека слишком строго, отнестись с пониманием.",
    example: "Why don’t you just cut him some slack?", image: "shrinking-slack"
  },
  {
    phrase: "It’s my Groundhog Day.", kind: "Культурная отсылка", question: "Понимаешь ли ты эту отсылку?",
    occurrenceTime: 22, safeExplanationTime: 22,
    meaning: "Отсылка к фильму «День сурка». Ситуация повторяется снова и снова.",
    example: "Every Monday feels like Groundhog Day.", image: "severance"
  },
  {
    phrase: "Well, that went brilliantly.", kind: "Ирония", question: "Понимаешь ли ты иронию?",
    occurrenceTime: 30, safeExplanationTime: 30,
    meaning: "Если всё прошло неудачно, реплика может означать противоположное буквальному смыслу.",
    example: "We missed the train. Well, that went brilliantly.", image: "the-studio"
  },
  {
    phrase: "The key was here all along.", kind: "Скрытый смысл", question: "Заметил ли ты подсказку?",
    occurrenceTime: 32, safeExplanationTime: 109,
    meaning: "В финале выяснилось, что ключ всё время был рядом. Ранняя деталь оказалась подсказкой к развязке.",
    example: "I knew it all along.", image: "bad-sisters"
  }
];
const pickup = {
  phrase: "Pick up", meaning: "Заехать за кем-то и забрать на машине.",
  example: "I'll pick you up at eight.", image: "coda"
};

const friendsMoot = {
  phrase: "Moot point", image: "friends-moot", question: "Почему Джоуи говорит «moo point»?",
  meaning: "Вопрос, который уже ничего не решает. Джоуи путает moot с moo — мычанием.",
  example: "This is all a moo point."
};
// Three sample cards are available before the first save. New entries live in this page only.
const eligible = moments.filter(item =>
  item.occurrenceTime <= watchedMinutes && item.safeExplanationTime <= watchedMinutes);
const collection = new Set([friendsMoot, pickup, moments[1]]);
const reviewed = new Set();
const initialCount = Number(get("#repeated")?.textContent);
initialize("stats", () => {
  const hintCounts = [get("#previous-hints"), get("#current-hints")].map(node => Number(node.textContent));
  all(".bars i").forEach((bar, i) => {
    bar.style.setProperty("--ratio", hintCounts[i] / Math.max(...hintCounts));
  });
});

let current = friendsMoot;

function reviewQueue() {
  const queue = [...collection].filter(item => !item.safeExplanationTime || eligible.includes(item));
  return queue;
}
function updatePosition() {
  const queue = reviewQueue();
  const pad = number => String(number).padStart(2, "0");
  get("#practice-count").textContent = pad(queue.indexOf(current) + 1) + " / " + pad(queue.length);
}
function syncTerm() {
  const stored = collection.has(moments[0]);
  get("#save-term").textContent = stored ? "✓ В коллекции" : "＋ Сохранить выражение";
  get("#save-term").setAttribute("aria-disabled", String(stored));
}
function save(item) {
  if (collection.has(item)) return false;
  collection.add(item);
  updatePosition();
  if (item === moments[0]) syncTerm();
  return true;
}

const term = get("#term");
const definition = get(".definition");
function positionDefinitionPointer() {
  if (definition.hidden) return;
  const trigger = term.getBoundingClientRect();
  const panel = definition.getBoundingClientRect();
  const middle = Math.max(12, Math.min(panel.width - 12, trigger.left + trigger.width / 2 - panel.left));
  definition.style.setProperty("--pointer-offset", (middle - panel.width / 2) + "px");
}
function showDefinition(open) {
  term.classList.remove("pulse");
  term.setAttribute("aria-expanded", String(open));
  definition.hidden = !open;
  if (open) {
    goal("dictionary_open");
    positionDefinitionPointer();
    enter(definition, 200);
    definition.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  } else term.focus({ preventScroll: true });
}
initialize("dictionary", () => {
  term.onclick = () => showDefinition(definition.hidden);
  window.addEventListener("resize", positionDefinitionPointer);
  get(".definition .circle").onclick = () => showDefinition(false);
  // WebKit may return focus to the body after a pointer click on a tab.
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || definition.hidden || definition.closest("[inert]")) return;
    if (event.target === document.body || get(".movie").contains(event.target)) showDefinition(false);
  });
  switches(".definition .switch", index => {
    all(".definition p").forEach((text, i) => {
      text.hidden = i !== index;
      if (!text.hidden) enter(text, 150);
    });
  });
  get("#save-term").onclick = () => save(moments[0]);
});

initialize("recap", async () => {
  const { swipeCards } = await import("./recap.js");
  swipeCards(get(".recap"), eligible, (item, unknown) => {
    const added = unknown && save(item);
    if (!collection.has(current)) nextCard();
    else updatePosition();
    return added;
  }, item => {
    collection.delete(item);
    syncTerm();
    if (current === item) nextCard();
    else updatePosition();
  });
});

const flip = get("#flip");
const reverse = get("#reverse");
function practice(item) {
  current = item;
  updatePosition();
  get(".practice-media .stamp").textContent = filmTitles[item.image];
  get("#word").textContent = item.phrase;
  get("#question").textContent = item.question || "Помнишь значение этого выражения?";
  get(".practice-media").style.setProperty("--shot", "url(" + still(item.image) + ")");
  get("#question").hidden = flip.hidden = false;
  reverse.hidden = true;
  reverse.querySelector("p").textContent = typeset(item.meaning);
  reverse.querySelector("[lang]").textContent = typeset(item.example);
}
function nextCard(direction = 1) {
  const queue = reviewQueue();
  practice(queue[(queue.indexOf(current) + direction + queue.length) % queue.length]);
  enter(get(".pair"), 280);
  get("#practice-note").textContent = get("#practice-count").textContent + ". " + current.phrase;
}
initialize("practice", () => {
  get(".practice-nav").hidden = false;
  get("#prev-word").onclick = () => nextCard(-1);
  get("#next-word").onclick = () => nextCard();
  practice(current);
  flip.onclick = () => {
    get("#question").hidden = flip.hidden = true;
    reverse.hidden = false;
    enter(reverse, 240);
    get(".ratings button").focus({ preventScroll: true });
  };
  all(".ratings button").forEach(button => {
    button.onclick = () => {
      if (reverse.hidden) return;
      goal("practice_rate");
      reviewed.add(current.phrase);
      const rating = current.phrase + " · " + button.textContent;
      get("#repeated").textContent = initialCount + reviewed.size;
      get(".latest div").textContent = current.phrase;
      nextCard();
      get("#practice-note").prepend(rating + ". ");
      flip.focus({ preventScroll: true });
    };
  });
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
    previous: { phrase: "Take a rain check", meaning: "Вежливо перенести предложение на другой раз.", example: "I'll take a rain check", image: "ted-lasso" }
  }
];
const frames = all(".frame");
const transitions = new WeakMap();
const stills = new Map();
function prepareStill(name) {
  if (!stills.has(name)) {
    const image = new Image();
    image.src = still(name);
    stills.set(name, { image, ready: image.decode().then(() => true, () => false) });
  }
  return stills.get(name);
}

// Decode the five distinct stills as the section approaches the viewport.
if (motion() && "IntersectionObserver" in window) {
  const preload = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    preload.disconnect();
    if (motion()) cases.forEach(item => {
      prepareStill(item.old[0]);
      prepareStill(item.now[0]);
    });
  }, { rootMargin: "100% 0px" });
  preload.observe(get("#memory"));
}

function replaceFrame(frame, [name, subtitle]) {
  const url = still(name);
  if (frame.dataset.image === name) return;
  frame.dataset.image = name;
  const before = frame.dataset.painted;
  transitions.get(frame)?.();
  const photo = frame.querySelector("img");
  frame.querySelector("p").innerHTML = subtitle;
  function commit() {
    frame.dataset.painted = name;
    if (photo.getAttribute("src") !== url) photo.src = url;
  }
  if (!before || before === name || !motion()) {
    effects.get(frame.querySelector("p"))?.cancel();
    commit();
    return;
  }
  enter(frame.querySelector("p"), 300, 160);
  // Erase the previous cover crop in a deterministic grid above the new still.
  const { image, ready } = prepareStill(before);
  const target = prepareStill(name);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    commit();
    return;
  }
  let request, cancelled = false;
  function cancel() {
    cancelled = true;
    transitions.delete(frame);
    cancelAnimationFrame(request);
    canvas.remove();
  }
  transitions.set(frame, cancel);
  function paint(decoded) {
    if (cancelled) return;
    commit();
    if (!motion() || !decoded.every(Boolean)) return cancel();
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
  Promise.all([ready, target.ready]).then(paint);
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
  const changed = index !== active;
  active = index;
  recalled = false;
  const data = cases[index];
  replaceFrame(frames[0], data.old);
  replaceFrame(frames[1], data.now);
  get(".context h3").textContent = data.item.phrase;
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
  if (motion() && changed) {
    enter(get(".links"), 350, 240);
    enter(get(".context-copy"), 250, 320);
  }
}
initialize("memory", () => {
  switches("#memory .switch", memory);
  memory(0);
  recall.onclick = () => {
    if (active === 0) {
      goal("memory_reveal");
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
      goal("memory_reveal");
      const { previous, item } = cases[active];
      [previous, item].forEach((entry, index) => {
        const column = contrast.children[index];
        column.querySelector("h4").textContent = entry.phrase;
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
});

initialize("animation", () => {
  if (!staticMode) {
    revealOnce(all(".demo"), node => {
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
    revealOnce([get(".progress-copy")], () => {
      all("#progress h2 span").forEach((line, i) => enter(line, 520, i * 90));
      enter(get("#progress p"), 450, 180);
    });
    revealOnce([get(".stats")], () => {
      enter(get(".stats > small"), 400);
      all(".stats article").forEach((card, i) => enter(card, 500, 60 + i * 90));
      enter(get(".levels"), 800, 360);
      enter(get(".latest"), 700, 440);
      all(".bars i").forEach(bar => enter(bar, 800, 260, "scaleY(0)"));
    });
  }
});

initialize("profile", () => {
  let profileOpened;
  get(".profile summary").addEventListener("click", event => {
    profileOpened = event.currentTarget.parentElement.open ? null : pendingGoal("film_profile_open");
  });
  get(".profile details").ontoggle = event => {
    if (event.target.open) {
      profileOpened?.();
      if (!staticMode) enter(get(".scales"), 320);
    }
    profileOpened = null;
  };
});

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
