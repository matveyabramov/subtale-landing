// Run against a packaged frontend. Intercept every request, including the production origin.
const assert = require("node:assert/strict");
const path = require("node:path");
const pw = require("playwright");
const root = process.argv[2];
const engines = process.argv.slice(3);
if (!engines.length) engines.push("chromium", "webkit");
const origin = "https://subtale.ru";
const sizes = [[320,568],[375,812],[390,844],[430,932],[768,1024],[1024,768],
  [834,1194],[1194,834],[1024,1366],[1366,1024],[1280,800],[1440,810],[1440,900],[1920,1080]];

async function check(browser, engine, [width,height], index) {
  const touch = index < 10;
  const id = engine + "-" + width + "x" + height;
  const page = await browser.newPage({viewport:{width,height},hasTouch:touch,serviceWorkers:"block"});
  page.setDefaultTimeout(4500);
  const errors = [];
  let step = "load", version;
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type()==="error") errors.push(m.text()); });
  await page.route("**/*", route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin !== origin || req.method() !== "GET" || url.pathname.startsWith("/api/")) {
      errors.push(req.url());
      return route.abort();
    }
    if (/\.(css|js)$/.test(url.pathname)) {
      version ??= url.search;
      if (!/^\?v=[0-9a-f]{16}$/.test(version) || url.search!==version) errors.push(url.href);
    }
    return route.fulfill({path:path.join(root,url.pathname === "/" ? "index.html" : url.pathname)});
  });
  const loc = s => page.locator(s).first();
  const click = async s => {
    step = s;
    // Locator auto-scroll can move the sticky stack to a different stage.
    if (await loc(s).evaluate(e=>!!e.closest(".depth-stack"))) {
      await visible(s);
      await page.waitForFunction(sel=>{
        const el=document.querySelector(sel), box=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)) &&
          !el.getAnimations({subtree:false}).some(a=>a.playState==="running");
      },s);
      const box = await loc(s).boundingBox();
      const x=box.x+box.width/2, y=box.y+box.height/2;
      if(touch) await page.touchscreen.tap(x,y);
      else await page.mouse.click(x,y);
    } else if (touch) await loc(s).tap();
    else await loc(s).click();
  };
  const visible = (s,yes=true) => loc(s).waitFor({state:yes?"visible":"hidden"});
  const frame = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(()=>resolve(true)))));
  const scroll = async s => {
    await page.evaluate(sel => scrollTo(0,sel ? document.querySelector(sel).getBoundingClientRect().top+scrollY+4 : 0),s);
    await frame();
  };
  const dialog = async s => {
    await click(s);
    await visible("dialog[open]");
    assert(await page.isVisible("#beta-name"));
    assert(await page.isEnabled("dialog [type=submit]"));
    await page.evaluate(()=> {
      window.closedEvent = new Promise(resolve=>document.querySelector("dialog").addEventListener("close",()=>resolve(true),{once:true}));
    });
    await click("dialog .circle");
    await page.evaluate(()=>window.closedEvent);
    await visible("dialog",false);
  };
  const stage = async i => {
    step = "stage " + i;
    await page.evaluate(n => {
      const area = document.querySelector("#journey"), pin = area.querySelector(".wrap");
      if (area.classList.contains("depth-stack")) {
        scrollTo(0,scrollY+area.getBoundingClientRect().top-parseFloat(getComputedStyle(pin).top)+(n+.06)*Math.round(innerHeight*.98));
      } else area.querySelectorAll(".stage")[n].querySelector(".demo").scrollIntoView({block:"center"});
    },i);
    await frame();
  };
  try {
    await page.goto(origin+"/");
    await page.evaluate(()=>document.fonts.ready);
    await visible("#cookie-banner");
    if (width >= 960 || height >= 800) {
      assert(await loc(".hero [data-beta]").evaluate(button => {
        const box = button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(box.x + box.width/2, box.y + box.height/2));
      }), "Cookie notice covers the hero action");
    }
    await click('[data-choice="denied"]');
    await visible(".hero .beta-action");
    await visible(".show-explanation");
    await visible(".header-beta",false);
    await visible(".menu-toggle",width<=860);
    await visible(".site-header nav",width>860);
    await dialog(".hero [data-beta]");
    if (width<=860) {
      await click(".menu-toggle");
      await visible(".site-header nav");
      await loc(".menu-beta").focus();
      await page.keyboard.press("Tab");
      await visible(".site-header nav",false);
      await click(".menu-toggle");
      await dialog(".menu-beta");
      await page.keyboard.press("Escape");
      await visible(".site-header nav",false);
    }
    await scroll("#example");
    await visible(".header-beta");
    assert.equal(await page.getAttribute("nav [aria-current]","href"),"#example");
    if ([390,1440].includes(width)) await page.screenshot({path:"screenshots/regression/"+id+".png"});
    await dialog(".header-beta");
    await scroll(null);
    await visible(".header-beta",false);
    await scroll("#example");
    await visible(".header-beta");
    step="scratch";
    await loc(".foil").evaluate(e=>e.scrollIntoView({block:"center"}));
    await frame();
    const box=await loc(".scratch-canvas").boundingBox();
    if (touch) {
      await page.touchscreen.tap(box.x+14,box.y+14);
      await visible(".foil.is-scratched");
    }
    const mouse=page.mouse;
    await mouse.move(box.x+8,box.y+10);
    await mouse.down();
    for(let y=10,dir=1;y<box.height;y+=31,dir*=-1){
      await mouse.move(box.x+(dir>0?box.width-8:8),box.y+y,{steps:4});
    }
    await mouse.up();
    await visible(".foil.is-revealed");
    await click(".show-explanation");
    await click(".quiz label:nth-of-type(2)");
    const foilTop = () => loc(".foil").evaluate(el => el.offsetTop);
    const beforeAnswer = await foilTop();
    await click(".show-explanation");
    await visible('[data-answer="correct"].is-current');
    assert.equal(await foilTop(),beforeAnswer);
    await click(".show-explanation");
    await stage(0);
    await click(".profile summary");
    await visible(".profile details[open]");
    await page.evaluate(()=>Promise.allSettled(document.querySelector(".profile").getAnimations({subtree:true}).map(a=>a.finished)));
    await click(".profile summary");
    await stage(1);
    await click("#term");
    await visible(".definition");
    for (const n of [2,3,1]) {
      await click(".definition .switch button:nth-child("+n+")");
      assert.equal(await page.getAttribute(".definition .switch button:nth-child("+n+")","aria-pressed"),"true");
    }
    await click("#save-term");
    assert.equal(await page.getAttribute("#save-term","aria-disabled"),"true");
    await click(".definition .circle");
    await visible(".definition",false);
    await stage(2);
    await click("#explain");
    await visible("#explain",false);
    await click("#unknown");
    await click("#undo");
    await visible("#undo",false);
    const total = Number((await page.textContent("#counter")).split("/")[1]);
    assert(total>1);
    for(let i=0;i<total;i++) {
      await click("#known");
      if(i+1<total) await page.waitForFunction(n=>parseInt(document.querySelector("#counter").textContent)===n,i+2);
    }
    await click("#repeat-words");
    await visible("#next-word");
    await stage(3);
    const word = await page.textContent("#word");
    await click("#next-word");
    assert.notEqual(await page.textContent("#word"),word);
    await click("#prev-word");
    assert.equal(await page.textContent("#word"),word);
    const before = Number(await page.textContent("#repeated"));
    await click("#flip");
    await click(".ratings button");
    assert.equal(Number(await page.textContent("#repeated")),before+1);
    await scroll("#memory");
    for(const n of [1,2,3]){
      await click("#memory .switch button:nth-child("+n+")");
      await click("#recall");
      if(n>1) await visible("#contrast");
      await click("#save-context");
      assert.equal(await page.getAttribute("#save-context","aria-disabled"),"true");
    }
    await dialog("footer [data-beta]");
    await scroll("#faq");
    await page.waitForSelector('nav [aria-current][href="#faq"]',{state:"attached"});
    step="resize";
    for(const w of [860,861,width]){
      await page.setViewportSize({width:w,height});
      await frame();
      await visible(".menu-toggle",w<=860);
      await visible(".site-header nav",w>860);
      await visible(".header-beta");
      if(w===860) await click(".menu-toggle");
    }
    await scroll(null);
    await visible(".header-beta",false);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth &&
      [...document.images].every(img=>!img.complete||img.naturalWidth>0)));
    assert.deepEqual(errors,[]);
    console.log(id,"PASS");
  } catch(e) {
    console.error(id,"FAIL",step,e.message.slice(0,530),errors);
    await page.screenshot({path:"screenshots/regression/"+id+"-failure.png"}).catch(()=>{});
    process.exitCode=1;
  } finally { await page.close(); }
}

// Missing exports and blocked optional scripts should not tear down the page.
async function isolate(browser, name, failed) {
  const page = await browser.newPage({viewport:{width:390,height:844},serviceWorkers:"block"});
  const errors = [];
  page.setDefaultTimeout(5000);
  page.on("pageerror", e=>errors.push(e.message));
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if (url.origin!==origin || route.request().method()!=="GET") {
      errors.push(url.href);
      return route.abort();
    }
    if (url.pathname==="/motion/"+failed+".js") {
      if (failed==="waitlist-submit") return route.fulfill({
        contentType:"text/javascript", body:"export const production=false; export function submitWaitlist(){}"
      });
      return route.abort();
    }
    return route.fulfill({path:path.join(root,url.pathname==="/"?"index.html":url.pathname)});
  });
  try {
    await page.goto(origin+"/");
    await page.waitForSelector(".menu-toggle");
    if (!["cookies", "analytics"].includes(failed)) await page.click('[data-choice="denied"]');
    await page.evaluate(()=>scrollTo(0,document.querySelector("#example").offsetTop+5));
    await page.click(".header-beta");
    await page.waitForSelector("dialog[open]");
    assert(await page.isVisible("#beta-name"));
    assert.equal(await page.isDisabled("dialog [type=submit]"),failed==="waitlist-submit");
    await page.keyboard.press("Escape");
    if (failed!=="scene") {
      await page.click(".show-explanation");
      await page.waitForSelector(".foil.is-revealed");
    }
    await page.click("#term");
    await page.waitForSelector(".definition");
    await page.waitForSelector("#next-word");
    assert.deepEqual(errors,[]);
    console.log(name,failed,"isolated");
  } finally {await page.close();}
}

(async()=>{
  for(const name of engines){
    const browser=await pw[name].launch(name==="chromium"?{channel:"chrome"}:{});
    try{
      for(const module of ["waitlist-submit","cookies","analytics","scene","recap"]) {
        await isolate(browser,name,module);
      }
      const jobs=sizes.flatMap((size,i)=>process.env.SIZES && !process.env.SIZES.split(",").includes(size.join("x"))
        ? [] : [()=>check(browser,name,size,i)]);
      await Promise.all(Array.from({length:3},async()=>{while(jobs.length)await jobs.shift()();}));
    } finally {await browser.close();}
  }
})().catch(e=>{console.error(e);process.exitCode=1;});
