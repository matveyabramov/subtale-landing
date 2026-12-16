// Intercept every request, including the simulated release switches, tag and PHP API.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const pw = require("playwright");

async function run(browser, mode) {
  const page = await browser.newPage({ reducedMotion: "reduce", serviceWorkers: "block" });
  page.setDefaultTimeout(4500);
  const errors = [], external = [];
  let tags = 0, posts = 0;
  const origin = mode === "pages" ? "https://matveyabramov.github.io" : "https://subtale.ru";
  page.on("pageerror", e => errors.push(e.message));
  await page.context().route("**/*", route => {
    const req = route.request(), url = new URL(req.url());
    if (url.href === "https://mc.yandex.ru/metrika/tag.js?id=115145809") {
      tags++;
      assert.equal(req.headers().referer, undefined);
      if (mode === "blocked") return route.abort();
      return route.fulfill({ contentType: "application/javascript", body: `
        window.calls = ym.a.map(args => [...args]);
        window.ym = (...args) => {
          calls.push(args);
          if(args[1] === "destruct") sessionStorage.stopped = "yes";
        };` });
    }
    if (url.origin !== origin) { external.push(url.origin); return route.abort(); }
    const file = url.pathname.slice(1) || "index.html";
    if (file === "api/waitlist.php") {
      posts++;
      return route.fulfill({ status: posts === 1 ? 202 : 200,
        json: {status: posts === 2 ? "unavailable" : "received"} });
    }
    assert.equal(req.method(), "GET");
    assert.match(file, /^(index\.html|favicon\.(svg|png)|apple-touch-icon\.png|[a-z]+\.css|(assets|motion|wireframe)\/[\w./-]+)$/);
    if (file.startsWith("motion/")) {
      let body = fs.readFileSync(file, "utf8");
      if (mode !== "off") body = body.replace("const approved = false", "const approved = true");
      if (mode === "open") body = body.replace("const registrationOpen = false","const registrationOpen = true");
      return route.fulfill({body,contentType:"application/javascript"});
    }
    return route.fulfill({path:file});
  });
  const click = selector => page.locator(selector).first().click();
  const ids = () => page.evaluate(() => calls.filter(c => c[1] === "reachGoal").map(c=>c[2]));
  try {
    await page.addInitScript(() => {
      if (!localStorage.getItem("subtale.cookies")) {
        localStorage.setItem("subtale.cookies",JSON.stringify({version:"1.0",choice:"granted"}));
      }
    });
    await page.goto(origin+"/?utm_source=telegram&utm_content=leak%40example.invalid&email=leak&cookies=preview#leak",
      {referer:"https://ref.example.invalid/path?name=leak"});
    assert.equal(tags,0);
    if (mode === "off" || mode === "pages") {
      assert(await page.isHidden("#cookie-banner"));
      await click(".hero [data-beta]");
      assert.equal(tags,0);
      return;
    }
    await click("#term");
    await click('[data-choice="denied"]');
    await page.reload();
    assert.equal(tags,0);
    assert(await page.isHidden("#cookie-banner"));
    await click("#cookie-settings");
    await click('[data-choice="granted"]');
    if (mode === "blocked") {
      await click(".hero [data-beta]");
      assert(await page.isVisible("dialog[open]"));
      assert.equal(tags,1);
      return;
    }
    await page.waitForFunction(()=>window.calls);
    assert.deepEqual(await ids(),[]);
    assert(!JSON.stringify(await page.evaluate(()=>calls)).includes("leak"));
    assert.equal(await page.evaluate(()=>calls[0][2].referrer),"https://ref.example.invalid/");
    assert.equal(tags,1);
    await page.reload();
    await page.waitForFunction(()=>window.calls);
    assert.equal(tags,2);
    assert(await page.isHidden("#cookie-banner"));
    assert.equal(await page.locator("input:not(.ym-disable-keys),.ym-record-keys").count(),0);
    assert.equal(await page.locator("dialog.ym-hide-content").count(),1);
    await click(".hero [data-beta]");
    if (mode === "closed") {
      assert.deepEqual(await ids(),[]);
      assert.equal(posts,0);
      return;
    }
    await page.fill("#beta-name","ИванТест");
    await page.fill("#beta-email","leak@example.invalid");
    await page.check("#beta-consent"); await page.check("#beta-adult");
    for(let i=0;i<3;i++){
      await click("dialog [type=submit]");
      await page.waitForSelector(i===2 ? ".beta-result" : "#submit-error:not(:empty)");
      assert.equal((await ids()).includes("beta_received"),i===2);
    }
    await page.keyboard.press("Escape");
    await click("footer [data-beta]");
    await page.keyboard.press("Escape");
    await click("#memory .switch button:nth-child(2)");
    await click("#flip");
    assert.deepEqual(await ids(),["beta_open","beta_received","beta_open"]);
    await click(".ratings button");
    await click("#recall");
    await click("#term"); await click(".definition .circle"); await click("#term");
    await click(".profile summary");
    await click(".show-explanation");
    await click(".show-explanation"); await click(".show-explanation");
    const count = Number((await page.textContent("#counter")).split("/")[1]);
    for(let i=0;i<count;i++){
      assert(!(await ids()).includes("recap_complete"));
      await page.locator("#known").press("ArrowRight");
    }
    assert.deepEqual((await ids()).sort(),["beta_open","beta_open","beta_received","scratch_complete",
      "film_profile_open","memory_reveal","recap_complete","dictionary_open","practice_rate"].sort());
    await click(".header-beta");
    await page.keyboard.press("Escape");
    await page.setViewportSize({width:390,height:844});
    await click(".menu-toggle");
    await click(".menu-beta");
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
    const calls = await page.evaluate(()=>calls);
    assert(!/ИванТест|leak/.test(JSON.stringify(calls)));
    assert.equal(calls[0][2].url,"https://subtale.ru/?utm_source=telegram");
    assert.deepEqual(calls.filter(c=>c[2]==="beta_open").map(c=>c[3]),[{source:"hero"},{source:"footer"},{source:"header"},{source:"mobile_menu"}]);
    await page.evaluate(()=>{localStorage._ym_uid="1";localStorage._ym115145809_lastHit="1";document.cookie="_ym_uid=1; path=/";});
    await click("#cookie-settings");
    await Promise.all([page.waitForNavigation(),click('[data-choice="denied"]')]);
    assert(await page.evaluate(()=>sessionStorage.stopped==="yes"&&!localStorage._ym_uid&&!localStorage._ym115145809_lastHit&&!document.cookie.includes("_ym_uid")&&!window.ym));
    await click(".hero [data-beta]");
    assert.equal(tags,2);
  } finally {
    await page.close();
    assert.deepEqual(errors,[]);
    assert.deepEqual(external,[]);
  }
}
(async()=>{
  for(const name of ["chromium","webkit"]){
    const browser=await pw[name].launch(name==="chromium"?{channel:"chrome"}:{});
    try {
      for(const mode of ["open","off","closed","blocked","pages"]){
        await run(browser,mode);
        console.log(name,mode,"PASS");
      }
    } finally { await browser.close(); }
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
