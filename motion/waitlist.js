import { goal } from "./shared.js";
import { closed, production, submitWaitlist } from "./waitlist-submit.js";

function failureMessage(error) {
  if (!production) return "Не удалось проверить форму. Попробуй ещё раз.";
  switch (error.message) {
    case "limited": return "Слишком много попыток. Попробуй через 10 минут.";
    case "closed": return "Запись пока закрыта.";
    case "invalid": return "Проверь имя и контакты. Для соцсети укажи @username или ссылку на профиль.";
    default: return "Не удалось подтвердить запись. Попробуй ещё раз.";
  }
}

function validate({ name, social, email, consent }, invalidEmail) {
  return {
    name: name ? "" : "Введи имя.",
    contact: social || email ? "" : "Укажи соцсеть или электронную почту.",
    email: email && (invalidEmail || !email.split("@")[1]?.includes("."))
      ? "Проверь адрес почты, например example@mail.com." : "",
    consent: consent ? "" : production ? "Подтверди согласие на обработку данных." : "Отметь согласие, чтобы проверить форму."
  };
}

export function initWaitlist(dialog) {
  const form = dialog.querySelector("form");
  const fields = form.elements;
  const submit = form.querySelector('[type="submit"]');
  const failure = form.querySelector("#submit-error");
  const result = dialog.querySelector(".beta-result");
  const title = result.querySelector("h2");
  const viewport = window.visualViewport;
  const submitLabel = submit.firstChild.textContent;
  if (closed) {
    const heading = form.querySelector("#beta-title");
    heading.textContent = "Запись на бета-тест скоро откроется";
    form.replaceChildren(heading);
  } else if (!production) {
    const note = document.createElement("p");
    note.className = "demo-note";
    note.id = "beta-demo";
    note.textContent = "Запись пока закрыта. Используй вымышленные контакты. Данные не отправляются.";
    form.querySelector("h2 + p").after(note);
    dialog.setAttribute("aria-describedby", note.id);
    title.firstChild.textContent = "Форма заполнена, ";
    const disclaimer = result.querySelector("h2 + p");
    disclaimer.className = "demo-note";
    disclaimer.id = "beta-disclaimer";
    disclaimer.textContent = "Запись пока закрыта. Мы не сохранили данные и не отправим уведомление.";
    title.setAttribute("aria-describedby", disclaimer.id);
  }
  let opener;
  let pageTop;
  let pending;
  let attempted = false;

  function application() {
    return {
      name: fields.name.value.trim(),
      social: fields.social.value.trim(),
      email: fields.email.value.trim(),
      consent: fields.consent.checked,
      website: fields.website.value
    };
  }

  function showErrors(data) {
    const errors = validate(data, fields.email.validity.typeMismatch);
    for (const [key, message] of Object.entries(errors)) {
      form.querySelector("#" + key + "-error").textContent = message;
    }
    for (const input of form.querySelectorAll("input")) {
      const contact = input === fields.email || input === fields.social;
      if (errors[input.name] || (contact && errors.contact)) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
    return form.querySelector("[aria-invalid]");
  }

  function busy(value) {
    form.setAttribute("aria-busy", String(value));
    for (const input of form.querySelectorAll("input")) input.disabled = value;
    submit.disabled = value;
    submit.firstChild.textContent = value ? (production ? "Отправляем…" : "Проверяем…") : submitLabel;
  }

  function fitViewport() {
    dialog.style.setProperty("--visible-height", viewport.height + "px");
    dialog.style.top = viewport.offsetTop + "px";
    if (form.contains(document.activeElement) && document.activeElement.matches("input")) {
      document.activeElement.scrollIntoView({ block: "nearest" });
    }
  }

  for (const button of document.querySelectorAll("[data-beta]")) {
    button.classList.add("ready");
    button.addEventListener("click", () => {
      opener = button;
      pageTop = window.scrollY;
      dialog.showModal();
      if (production) goal("beta_open", button.dataset.source);
      dialog.scrollTop = 0;
      if (viewport) {
        fitViewport();
        viewport.addEventListener("resize", fitViewport);
        viewport.addEventListener("scroll", fitViewport);
      }
    });
  }

  function onBackdrop(event) {
    if (event.target !== dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX >= rect.right ||
      event.clientY < rect.top || event.clientY >= rect.bottom;
  }

  let startedOutside = false;
  dialog.addEventListener("pointerdown", event => {
    startedOutside = !pending && onBackdrop(event);
  });
  dialog.addEventListener("click", event => {
    if (startedOutside && !pending && onBackdrop(event)) dialog.close();
    startedOutside = false;
  });

  dialog.querySelector(".circle").onclick = result.querySelector("button").onclick = () => dialog.close();
  dialog.addEventListener("close", () => {
    viewport?.removeEventListener("resize", fitViewport);
    viewport?.removeEventListener("scroll", fitViewport);
    pending?.abort();
    pending = null;
    if (!closed) busy(false);
    startedOutside = false;
    attempted = false;
    for (const input of form.querySelectorAll("[aria-invalid]")) input.removeAttribute("aria-invalid");
    for (const node of form.querySelectorAll(".error")) node.textContent = "";
    result.hidden = true;
    title.querySelector("span").textContent = "";
    form.hidden = false;
    dialog.setAttribute("aria-labelledby", "beta-title");
    if (!production && !closed) dialog.setAttribute("aria-describedby", "beta-demo");
    opener.focus({ preventScroll: true });
    if (window.scrollY !== pageTop) window.scrollTo({ top: pageTop, behavior: "instant" });
  });

  if (closed) return;

  form.addEventListener("input", () => {
    failure.textContent = "";
    if (attempted) showErrors(application());
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (pending) return;
    attempted = true;
    const data = application();
    const invalid = showErrors(data);
    if (invalid) {
      invalid.focus();
      return;
    }

    failure.textContent = "";
    pending = new AbortController();
    const { signal } = pending;
    busy(true);
    try {
      await submitWaitlist(data, signal);
    } catch (error) {
      if (signal.aborted || !dialog.open) return;
      pending = null;
      busy(false);
      failure.textContent = failureMessage(error);
      submit.focus();
      return;
    }
    if (signal.aborted || !dialog.open) return;
    pending = null;
    form.reset();
    title.querySelector("span").textContent = data.name;
    dialog.setAttribute("aria-labelledby", title.id);
    if (!production && !closed) dialog.setAttribute("aria-describedby", "beta-disclaimer");
    form.hidden = true;
    result.hidden = false;
    dialog.scrollTop = 0;
    title.focus({ preventScroll: true });
  });
}
