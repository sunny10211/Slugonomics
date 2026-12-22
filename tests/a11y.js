/* Accessibility and privacy check (runs on every pull request; see .github/workflows/playtest.yml).
   1. axe WCAG 2.2 A/AA rules on every kind of page and the first screen of each game: desktop light and dark, and phone.
   2. Keyboard: the skip link works, a route change moves focus to the new heading, and focus is never dropped in the games.
   3. Large text: nothing scrolls sideways at 150% on a phone.
   4. Shared-computer mode keeps plans and numbers out of localStorage, and page counts never include calculator numbers.
   axe finds only part of what can go wrong, so a pass is not proof of conformance.
   Run locally: npm i --no-save playwright axe-core && npx playwright install chromium && node tests/a11y.js */
const { chromium } = require("playwright");
const fs = require("fs"), http = require("http"), path = require("path");
const AXE = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const ROOT = path.resolve(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2" };
const SITE = "home paths aid checkup budget rent play videos resources help-food why plan sources privacy terms accessibility".split(" ").map(r => "index.html#" + r);
const GAMES = ["slug-college.html", "slug-life.html", "college-sim.html", "on-hold.html", "on-hold.html#landlord"];
const fail = [];

(async () => {
  const srv = await new Promise(res => { const s = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r);
  }).listen(0, "127.0.0.1", () => res(s)); });
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch();
  const open = async (o, prefs) => {
    const c = await b.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 }, ...o });
    await c.route(/\.mp4(\?|$)/, r => r.abort());
    if (prefs) await c.addInitScript(p => { try { localStorage.setItem("slugo:a11y", p); } catch (e) { /* about:blank */ } }, JSON.stringify(prefs));
    return c.newPage();
  };
  const settle = p => p.waitForFunction(() => document.getElementById("app").children.length > 0).then(() => p.waitForTimeout(250));

  const modes = [["desktop light", { viewport: { width: 1366, height: 900 } }], ["desktop dark", { viewport: { width: 1366, height: 900 }, colorScheme: "dark" }], ["phone", {}]];
  await Promise.all(modes.map(async ([name, o]) => {
    const p = await open(o);
    for (const r of [...SITE, ...GAMES, "results.html?demo"]) {
      await p.goto("about:blank"); await p.goto(base + r); await settle(p); await p.evaluate(AXE);
      const v = await p.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] } })).violations.map(x => `${x.id} (${x.nodes.length}): ${x.nodes[0].html.slice(0, 120)}`));
      v.forEach(x => fail.push(`${name}, ${r}: ${x}`));
    }
  }));

  const active = p => p.evaluate(() => document.activeElement.tagName);
  {
    const p = await open(); await p.goto(base + "index.html"); await settle(p);
    await p.keyboard.press("Tab");
    if (await p.evaluate(() => document.activeElement.id) !== "skip") fail.push("the first Tab stop is not the skip link");
    await p.keyboard.press("Enter"); if (await active(p) !== "H1") fail.push("the skip link does not move focus to the page heading");
    await p.evaluate(() => { location.hash = "budget"; }); await p.waitForTimeout(150);
    if (await active(p) !== "H1") fail.push("a route change does not move focus to the new heading");
    if (!/^(?!Slugonomics).+ · Slugonomics$/.test(await p.title())) fail.push("the route has no title of its own: " + await p.title());
    for (const g of GAMES.slice(0, 3)) {
      await p.goto(base + g); await settle(p);
      for (let i = 0; i < 25; i++) {
        const did = await p.evaluate(i => {
          const d = [...document.querySelectorAll('[role="dialog"]')].filter(e => e.getClientRects().length).pop();
          const c = [...(d || document.getElementById("app")).querySelectorAll("button")].filter(e => !e.disabled && e.getAttribute("aria-disabled") !== "true" && e.getClientRects().length);
          if (!c.length) return ""; const e = c[(i * 7) % c.length]; e.focus(); return e.textContent.trim().slice(0, 40) || e.getAttribute("aria-label") || "button";
        }, i);
        if (!did) break;
        await p.keyboard.press("Enter"); await p.waitForTimeout(25);
        if (!p.url().includes(g)) { await p.goto(base + g); await settle(p); continue; }
        if (await active(p) === "BODY") fail.push(`${g}: focus was lost after "${did}"`);
      }
    }
  }
  {
    const p = await open({}, { text: "150" });
    for (const r of [...SITE, ...GAMES]) {
      await p.goto("about:blank"); await p.goto(base + r); await settle(p);
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 1) fail.push(`${r}: scrolls sideways by ${over}px with 150% text on a phone`);
    }
  }
  {
    const p = await open(); await p.goto(base + "index.html#privacy"); await settle(p);
    await p.click("#pv-toggle"); await p.waitForSelector("#privbar");
    await p.goto(base + "index.html#budget"); await settle(p); await p.click('[data-act="save"]');
    if (await p.evaluate(() => S.calcs.length) !== 1) fail.push("shared-computer mode: saving a calculator did not work");
    const kept = await p.evaluate(() => Object.keys(localStorage));
    if (kept.length) fail.push("shared-computer mode wrote to localStorage: " + kept.join(", "));
    await p.click("#privbar button"); await p.waitForTimeout(400);
    if (await p.evaluate(() => Object.keys(sessionStorage).length)) fail.push("End and clear left data behind");

    // Page counts, switched on with a stand-in counter: the calculator's numbers must not be in the counted path
    const q = await open(); const hits = [];
    await q.route("**/assets/config.js", r => r.fulfill({ contentType: "text/javascript", body: 'window.SLUGO_CONFIG={goatcounterCode:"test"}' }));
    await q.route("https://gc.zgo.at/**", r => r.fulfill({ contentType: "text/javascript", body: "window.goatcounter.count=o=>window.countHit(o.path)" }));
    await q.exposeFunction("countHit", x => hits.push(x));
    await q.goto(base + "index.html#budget?rent=1234"); await settle(q);
    await q.evaluate(() => { location.hash = "rent?rent=4321"; }); await q.waitForTimeout(150);
    if (hits.length !== 2 || hits.some(h => h.includes("?"))) fail.push("page counts: expected two paths without numbers, got " + JSON.stringify(hits));
  }
  await b.close(); srv.close();
  if (fail.length) { console.error("FAILED\n- " + fail.slice(0, 40).join("\n- ")); process.exit(1); }
  console.log(`Accessibility and privacy check: ${SITE.length + GAMES.length + 1} pages x ${modes.length} modes\nPASSED`);
})().catch(e => { console.error(e); process.exit(1); });
