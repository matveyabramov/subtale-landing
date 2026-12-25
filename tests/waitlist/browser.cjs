// Playwright routes every request to local files or synthetic API responses.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const playwright = require("playwright");
const sizes = [[1440,900], [1440,810], [1280,800], [1120,830], [960,760], [768,1024], [390,844], [320,680]];

async function check(browser, engine, [width, height], mode) {
  const hasTouch = width <= 768;
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch, serviceWorkers: "block",
    reducedMotion: width === 960 ? "reduce" : "no-preference"
  });
  page.setDefaultTimeout(6000);
  const errors = [];
  const requests = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", e => { if (e.type() === "error") errors.push(e.text()); });
  const origin = mode === "pages" ? "https://matveyabramov.github.io" : "https://subtale.ru";
  const base = origin + (mode === "pages" ? "/subtale-landing/" : "/");
  await page.context().route("**/*", route => {
    const req = route.request();
    const url = new URL(req.url());
    assert.equal(url.origin, origin);
    assert(req.url().startsWith(base));
    const relative = url.pathname.slice(new URL(base).pathname.length);
    const file = !relative || relative.endsWith("/") ? relative + "index.html" : relative;
    if (file === "api/waitlist.php") {
      assert.equal(mode, "production");
      assert.equal(req.method(), "POST");
      requests.push(req.postDataJSON());
      return route.fulfill({ json: { status: requests.length === 1 ? "unavailable" : "received" } });
    }
    assert.equal(req.method(), "GET");
    assert.match(file, /^(index\.html|favicon\.(svg|png)|apple-touch-icon\.png|[a-z]+\.css|(consent|privacy|assets|motion|wireframe)\/[\w./-]+)$/);
    if (file === "motion/analytics.js" || (file === "motion/waitlist-submit.js" && mode === "closed")) {
      const body = fs.readFileSync(file, "utf8")
        .replace("const approved = true", "const approved = false")
        .replace("const registrationOpen = true", "const registrationOpen = false");
      return route.fulfill({ body, contentType: "text/javascript" });
    }
    return route.fulfill({ path: file });
  });
  try {
    await page.goto(base + (width === 1120 ? "?static=1" : "?waitlist=preview"));
    await page.evaluate(() => document.fonts.ready);
    const cta = "Записаться на бета-тест";
    const labels = await page.locator("[data-beta]").allTextContents();
    assert.deepEqual(labels.map(text => text.trim().replaceAll("\u00a0", " ")), Array(4).fill(cta));
    const trigger = page.locator(".hero [data-beta]");
    if (hasTouch) await trigger.tap();
    else {
      await trigger.focus();
      await page.keyboard.press("Enter");
    }
    await page.waitForSelector("dialog[open]");
    assert.equal(await page.locator(".demo-note").count(), 0);
    assert(await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth &&
      document.querySelector("dialog").scrollWidth <= document.querySelector("dialog").clientWidth &&
      [...document.images].every(img => !img.complete || img.naturalWidth > 0) &&
      document.querySelectorAll("h1").length === 1));
    if ([1440,390].includes(width)) {
      await page.screenshot({path: `screenshots/approved-form/${engine}-${width}x${height}-${mode}.png`});
    }
    const submit = page.locator("dialog [type=submit]");
    assert.equal((await submit.textContent()).trim(), cta);
    assert.doesNotMatch(await page.innerText("dialog"), /вымышлен|демо|проверить форму/i);
    if (mode === "production") {
      await submit.click();
      assert.equal(await page.evaluate(() => document.activeElement.id), "beta-name");
    } else assert(await submit.isDisabled());
    await page.fill("#beta-name", "Тест");
    await page.fill("#beta-email", "fixture@example.invalid");
    assert.equal(await page.isChecked("#beta-consent"), false);
    assert.equal(await page.locator("dialog [type=checkbox]").count(), 1);
    assert.doesNotMatch(await page.innerText("dialog"), /18 лет|18\+/);
    const consent = "Даю согласие на обработку персональных данных и ознакомлен с политикой конфиденциальности";
    assert.equal(await page.getByRole("checkbox", { name: consent, exact: true }).count(), 1);
    assert.equal(await page.locator("#consent-info a").count(), 2);
    assert(await page.locator("#consent-info").evaluate(el => {
      const styles = [...el.children].map(node => getComputedStyle(node));
      const links = [...el.querySelectorAll("a")].map(node => getComputedStyle(node));
      return styles.every(s => s.fontSize === styles[0].fontSize && s.fontWeight === styles[0].fontWeight &&
        s.color === styles[0].color) && links.every(s => s.textDecorationLine === "underline" &&
        s.textUnderlineOffset === links[0].textUnderlineOffset);
    }));
    if (mode !== "production") {
      await page.check("#beta-consent");
      await page.press("#beta-email", "Enter");
      await page.evaluate(() => document.querySelector("dialog form").requestSubmit());
      assert(await submit.isDisabled());
      assert(await page.isVisible("dialog form"));
      assert(await page.isHidden(".beta-result"));
      assert.equal(requests.length, 0);
      for (const slug of ["consent", "privacy"]) {
        const link = page.locator(`#consent-info a[href="${slug}/"]`);
        assert.equal(await page.locator(`.credits a[href="${slug}/"]`).count(), 1);
        const popup = page.waitForEvent("popup");
        if (hasTouch) await link.tap();
        else { await link.focus(); await page.keyboard.press("Enter"); }
        const doc = await popup;
        await doc.waitForLoadState();
        assert.equal(doc.url(), base + slug + "/");
        assert(await doc.evaluate(async () => {
          await document.fonts.ready;
          return document.documentElement.scrollWidth <= innerWidth && document.images[0].naturalWidth &&
            document.querySelectorAll("h1").length === 1 && document.querySelector("header a").href === new URL("../", location).href;
        }));
        if (mode === "pages") await doc.screenshot({path: `screenshots/approved-form/${engine}-${width}-${slug}.png`,fullPage:true});
        await doc.close();
        assert.equal(await page.inputValue("#beta-email"), "fixture@example.invalid");
      }
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.activeElement.matches(".hero [data-beta]"));
      assert.deepEqual(errors, []);
      return;
    }
    await submit.click();
    assert.equal(await page.evaluate(() => document.activeElement.id), "beta-consent");
    assert.equal(requests.length, 0);
    await page.keyboard.press("Space");
    assert(await page.isChecked("#beta-consent"));
    await page.fill("#beta-name", "123");
    await page.fill("#beta-social", "@bad name");
    await submit.click();
    assert.equal(await page.evaluate(() => document.activeElement.id), "beta-name");
    await page.fill("#beta-name", "Тест");
    await submit.click();
    assert.equal(await page.evaluate(() => document.activeElement.id), "beta-social");
    assert(await page.isVisible("#social-error"));
    assert.equal(requests.length, 0);
    await page.fill("#beta-social", "");
    if (mode === "production") {
      await submit.click();
      await page.waitForSelector("#submit-error:not(:empty)");
      assert.equal(await page.locator("#beta-email").inputValue(), "fixture@example.invalid");
      assert.equal(await page.locator(".beta-result").isVisible(), false);
    }
    await submit.click();
    await page.waitForSelector(".beta-result");
    if (mode === "production") {
      assert.equal(requests.length, 2);
      assert.deepEqual(requests[0], { name: "Тест", social: "", email: "fixture@example.invalid",
        website: "", consent: true, consentVersion: "1.0" });
    } else assert.equal(requests.length, 0);
    await page.keyboard.press("Escape");
    await page.waitForSelector("dialog:not([open])", {state:"attached"});
    await page.waitForFunction(() => document.activeElement.matches(".hero [data-beta]"));
    assert.deepEqual(errors, []);
  } finally { await page.context().close(); }
}

(async () => {
  for (const engine of ["chromium","webkit"]) {
    const browser = await playwright[engine].launch(engine === "chromium" ? {channel: "chrome"} : {});
    try {
      const smoke = process.argv.includes("--smoke");
      for (const size of smoke ? [sizes[0],sizes[6]] : sizes) await check(browser, engine, size, "closed");
      for (const mode of ["production", "pages"]) {
        for (const size of [[1440,900],[390,844]]) await check(browser, engine, size, mode);
      }
      console.log(engine, "PASS", smoke ? "smoke" : "8 sizes", "closed, CTA, consent links, production retry, Pages blocked");
    } finally { await browser.close(); }
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
