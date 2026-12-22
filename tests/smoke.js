/* Route smoke test for index.html (runs on every pull request; see .github/workflows/tests.yml).
   Serves the repo on a local port and opens every route in all four languages. Fails if:
   - a page throws an error or logs a console error;
   - a request for a file on this site fails (videos are skipped: they're large and covered by their own page);
   - an internal link (#route, index.html#route) points to a route the router doesn't know, so it would
     silently show Home instead.
   Run locally: npm i --no-save playwright && npx playwright install chromium && node tests/smoke.js */
const { chromium } = require("playwright");
const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const LANGS = ["en", "es", "ko", "zh"];
/* Known problems from the December 2026 audit, fixed in a later milestone. Remove each line when it's fixed. */
const KNOWN_BAD_LINKS = new Set([
  "on-hold.html → index.html#games", // audit B-07: the On Hold logo link lands on Home (Milestone 2)
]);
/* in-page jumps, not routes: the Privacy/Terms pages handle the first (bindLegal), the skip link is the second */
const IN_PAGE = new Set(["privacy-controls", "app"]);

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".webp": "image/webp",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json", ".mp4": "video/mp4" };
function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname));
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, "127.0.0.1", () => res(srv));
  });
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route(/\.mp4(\?|$)/, r => r.abort());
  const p = await ctx.newPage();
  const fail = [];
  let where = "";
  p.on("pageerror", e => fail.push(`${where}: page error: ${e.message}`));
  p.on("console", m => { if (m.type() === "error" && !/mp4|ERR_FAILED|net::/.test(m.text())) fail.push(`${where}: console error: ${m.text()}`); });
  p.on("requestfailed", r => { if (r.url().startsWith(base) && !/\.mp4/.test(r.url())) fail.push(`${where}: request failed: ${r.url()}`); });
  p.on("response", r => { if (r.url().startsWith(base) && r.status() >= 400) fail.push(`${where}: HTTP ${r.status()} ${r.url()}`); });

  await p.goto(base + "index.html");
  await p.waitForFunction(() => typeof TOOLS === "object" && typeof CALC === "object");
  /* every route the router knows (render() at the end of index.html) */
  const known = await p.evaluate(() => {
    const r = new Set(["home", "tools", "checkup", ...Object.keys(PATH), ...Object.keys(TOOLS), ...Object.keys(V)]);
    VIDEOS.forEach((_, i) => r.add("video-" + (i + 1)));
    SIT.forEach(s => r.add("help-" + s.id));
    return [...r];
  });
  const isRoute = h => known.includes(h) && !Object.prototype.hasOwnProperty.call(Object.prototype, h);

  let loads = 0;
  const links = new Map(); // href → first route it was seen on
  for (const lang of LANGS) {
    await p.evaluate(l => localStorage.setItem("slugo:lang", JSON.stringify(l)), lang);
    for (const route of known) {
      where = `${lang} #${route}`;
      /* a fresh load each time, the way a shared link or a bookmark opens */
      await p.goto("about:blank");
      await p.goto(base + "index.html#" + route);
      try { await p.waitForFunction(() => document.getElementById("app").children.length > 0, null, { timeout: 10000 }); }
      catch (e) { fail.push(`${where}: page did not render`); continue; }
      const got = await p.evaluate(() => [LANG, document.documentElement.lang]);
      if (got[0] !== lang) fail.push(`${where}: page opened in ${got[0]}, not ${lang}`);
      loads++;
      const hrefs = await p.$$eval("a[href]", as => as.map(a => a.getAttribute("href")));
      hrefs.forEach(h => { if (h.startsWith("#") && !links.has(h)) links.set(h, where); });
    }
  }
  /* links from the other pages into index.html */
  for (const f of ["on-hold.html", "slug-college.html", "slug-life.html", "college-sim.html", "results.html"]) {
    const src = fs.readFileSync(path.join(ROOT, f), "utf8");
    for (const m of src.matchAll(/index\.html#([a-z0-9-]+)/gi)) {
      const key = `${f} → index.html#${m[1]}`;
      if (!isRoute(m[1]) && !KNOWN_BAD_LINKS.has(key)) fail.push(`${key}: not a route (would show Home)`);
    }
  }
  for (const [h, seen] of links) {
    const id = h.slice(1).split("?")[0];
    if (!id || IN_PAGE.has(id) || isRoute(id)) continue;
    fail.push(`${seen}: link ${h} is not a route (would show Home)`);
  }

  await b.close();
  srv.close();
  console.log(`Smoke test: ${loads} route loads (${known.length} routes × ${LANGS.length} languages) · ${links.size} distinct # links checked`);
  if (fail.length) { console.error("FAILED\n- " + [...new Set(fail)].slice(0, 40).join("\n- ")); process.exit(1); }
  console.log("PASSED");
})().catch(e => { console.error(e); process.exit(1); });
