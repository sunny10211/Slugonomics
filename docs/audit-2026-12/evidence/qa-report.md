# Slugonomics QA audit (2026-12-20)

Tested by: QA Engineer (automated Playwright and Chromium, plus manual review of the screenshots)
Build under test: `/home/user/Slugonomics` (same as the live GitHub Pages deploy; HEAD `49f68c9 Campus updates 2026-12-19`). I did not change anything in the repo.
Servers: `http://127.0.0.1:8765/` (python `http.server`, given). I also ran a byte-range-capable read-only node server on `:8766` (`/tmp/audit/qa/scripts/rangeserver.js`) because python's server ignores `Range`. Without range support, video seeking fails in the test browser, which says nothing about GitHub Pages.
Scripts: `/tmp/audit/qa/scripts/`. Screenshots: `/tmp/audit/qa/shots/` (155 PNGs, deviceScaleFactor 1). Raw data: `/tmp/audit/qa/*.json`, `*.log`.

---

## 1. Summary

Overall the site is in good shape. I loaded 48 routes/pages at 3 viewports (144 loads). None of them logged a console error or warning, threw a page error, or had a failed request other than intentionally aborted video loads. All index routes had zero horizontal overflow at 390, 768, 1366 and 320. All 6 calculators recompute on every input and handle 0, max, over-max, negative, empty and non-numeric typing without NaN or Infinity. Share link, save to plan, reset and URL persistence all work. I walked 4 decision paths end to end; completion is saved to localStorage and shown in My plan. Plan add, remove, tick, copy, clear and empty state all work. The checkup routes to the top path. Campus help copy buttons work for all 9 situations, and no reminders or dates are in the past for 2026-12-20. Language switching (es/ko/zh) works on all 32 index routes with no overflow; html `lang` updates and persists across reload. axe-core found **no colour-contrast violations** in light or dark mode on the index routes. localStorage blocked or full causes no crashes. Config values are empty, so the site makes **no third-party requests**.

Most important problems:
1. **High: the repo's own CI playtest fails on main** (`node tests/playtest/ci.js 5` and `40`): "daily run is not repeatable". The cause is that grades/GPA use unseeded randomness. Every PR that touches Slug College will fail the workflow.
2. **Medium: Off-Campus Move calculator gives misleading results when lease < months in Santa Cruz.** For example, a 6-month lease with 12 months here shows "True cost $643/mo vs $1,150 listing" and "Your lease matches the time you're here".
3. **Medium (a11y):** no skip link. Focus is dropped to `<body>` after every in-app navigation. `document.title` is the same on every route. The game pages (`slug-college`, `slug-life`, `college-sim`) have no `<html lang>`. Videos have no captions track or transcript.
4. **Medium (perf):** `#videos` downloads about 2 MB of MP4 (two `preload="metadata"` players, about 1 MB each) before anything is played. `#video-N` deep links start loading the default video, then abort it. `index.html` is 363 KB raw / 136 KB gzip.
5. Several Low issues: two internal links land silently on Home (`index.html#games` from On Hold, `#privacy-controls` when opened directly). Decision steps and checkup steps are not in browser history. The mobile menu doesn't close on Escape or outside click. Help deep links don't scroll to the details on mobile. `results.html?demo` overflows at ≤390 px. Tap targets are under 32 px in a few spots. There is no `<noscript>`.

Totals: 1 High, 6 Medium, 17 Low. 22 are Verified and 2 are Potential (B-13 and B-20).

---

## 2. Test matrix (route × viewport)

What I checked per cell: console errors or warnings, page errors, failed requests (HTTP ≥400 or network failure), `scrollWidth > innerWidth`, unclipped elements outside the viewport, and tap targets under 32 px at 390. I took viewport screenshots at 390 and 1366 for every route (`/tmp/audit/qa/shots/<route>-<w>.png`).
Legend: **P** = pass. **P\*** = pass, but has tap targets under 32 px (details in B-21). **F** = fail. "abort" = an MP4 request aborted by the player re-render (see B-16), with no user-visible error.

| Route | 390×844 | 768×1024 | 1366×900 | Notes |
|---|---|---|---|---|
| #home | P\* | P | P | demo slider 28px tall; "All dates" link 23px |
| #paths | P\* | P | P | |
| #aid #credit #paycheck #lease #quarter #habit | P\* | P | P | "All decisions" back link 23px tall |
| #checkup | P\* | P | P | no `<h1>` on question screens (B-11) |
| #tools #budget #loancost #cardpayoff #paycalc #savegoal #rent | P\* | P | P | range inputs 16px tall |
| #play | P\* | P | P | |
| #videos | P\* | P | P | 2 MP4s start downloading on load (B-15) |
| #video-1 … #video-9 | P\* (abort) | P (abort) | P (abort) | default video aborted when the deep-linked one is selected |
| #resources | P\* | P | P | date links 20px tall |
| #help-food … #help-stress (9) | P\* | P | P | mobile: detail not scrolled into view (B-9) |
| #why | P\* | P | P | |
| #plan | P\* | P | P | |
| #sources | P\* | P | P | inline source links 18px (in table cells) |
| #privacy #terms | P\* | P | P | |
| slug-college.html | P\* | P | P | footer Privacy/Terms 14px tall |
| slug-life.html | P\* | P | P | 20×20 checkbox |
| college-sim.html | P\* | P | P | footer links 14px |
| on-hold.html | P\* | P | P | |
| results.html | P | P | P | |
| results.html?demo | **F** | P | P | layout viewport expands to 411px (B-17) |

Extra passes:
- **320 px** (16 routes × en/ko): only `results.html?demo` overflows.
- **es/ko/zh at 390**: all 32 index routes pass with no overflow (see §8).
- **Dark mode** (`colorScheme: 'dark'`) at 1366: 12 pages, no axe contrast violations.

Header and nav: at 390 the Menu button toggles `#navlinks`, `aria-expanded` goes false/true/false correctly, and `aria-controls="navlinks"` is set. Choosing a link closes the menu. Escape and outside click do **not** close it (B-12). `fitNav()` switches to the compact (menu) header at ≤1024 px in Spanish and at ≤880 px otherwise, with no overflow at 900/1024/1100/1366 in es.

Sticky elements: the header is sticky (65 px) and jump targets have `scroll-margin-top` (privacy-controls and legal TOC land at 90 px, not covered). On mobile, the calculator result dock (`.dock`, fixed at the bottom) overlays the bottom slider while you scroll. That is by design and content stays reachable (`shots/budget-scrolled-390.png`).

---

## 3. Bugs

### B-01: CI playtest fails on main: Slug College daily run is not repeatable. **High** (Verified)
- Page: `slug-college.html`, `tests/playtest/ci.js`, `.github/workflows/playtest.yml`
- Steps: `cd /home/user/Slugonomics && node tests/playtest/ci.js 5` (also `40`). I ran it 4 times and it failed every time.
- Expected: `PASSED`. The same seed (20270101) with the same choices should give the same result.
- Actual: `FAILED - daily run is not repeatable: [45,6065,[...]] vs [46,6065,[...]]`. Exit code 1. Cash and the event sequence are identical; only the score differs.
- Diagnosis (`/tmp/audit/qa/scripts/daily.js`): 3 identical daily runs gave GPA 2.483 / 2.468 / 2.488, so `acad` was 8 / 7 / 8. Finance, wellbeing and lessons were identical. Grade calculation draws from native `Math.random`. Likely place: `assets/college-shop/exams.js:8 const R=()=>Math.random()` is called outside the `seeded()` wrapper from `assets/college-shop/phase3.js:22` (this root cause is my inference, not proven).
- Impact: every PR touching `slug-college.html`, `assets/college-shop/**`, `assets/campus-updates.js` or `tests/playtest/**` fails the workflow. The daily campus-updates commits touch `campus-updates.js`, but they go straight to the branch, so they don't trigger the PR workflow. The in-game promise "everyone who plays today gets the same events" holds for events but not for grades or score, so daily-run leaderboards aren't comparable. The harness also printed `Warning: careful play (48.9) did not beat random tapping (49.4)` in the 40-run test.

### B-02: Off-Campus Move calculator is wrong when lease is shorter than months in Santa Cruz. **Medium** (Verified)
- Route: `#rent` (also the decision path `#lease`, step 3)
- Steps: open `index.html#rent?lease=6&school=12`, or drag "Months on the lease" to 6 and "Months you're actually in Santa Cruz" to 12.
- Expected: the true cost should account for the months not covered by the lease, or at least warn that you need housing for 6 more months.
- Actual: "True cost per month you're here **$643** vs. $1,150 on the listing … Rent for months you're not here $0 … **Your lease matches the time you're here. No summer rent wasted.**" With lease 9 and school 12 it shows $964 and the same "matches" message. Code: `TOOLS.rent.calc`, where `perSchoolMonth=year/v.school` and `empty=v.rent*Math.max(0,v.lease-v.school)`.
- Evidence: `/tmp/audit/qa/calc.log` (lines starting `URL #rent?lease=6&school=12` and `URL #rent?lease=9&school=12`).

### B-03: No skip link; focus dropped to `<body>` after in-app navigation. **Medium** (Verified)
- Route: all `index.html` routes
- Steps: Tab from the top of `#home`. The first stop is the brand link, and there is no "Skip to content". At 390, open Menu, Tab to "Calculators" and press Enter.
- Expected: a skip link to `<main id="app">`. After a route change, move focus to `<main>` or the new `<h1>` (or announce the change).
- Actual: no skip link anywhere (`grep -i skip index.html` finds only copy text). After navigating, `document.activeElement` is `BODY` because the menu closed and hid the link that had focus. On desktop, focus stays on the nav link. Either way, screen-reader users get no announcement of the new page.
- Evidence: `/tmp/audit/qa/scripts/focus.js` output: `after route: hash #budget activeElement BODY`.

### B-04: Same `document.title` on every index route. **Medium** (Verified)
- Route: all `index.html#…`
- Expected: a per-route title, for example "Calculators · Slugonomics" or "Accept my financial aid offer · Slugonomics".
- Actual: always "Slugonomics: practice the money decisions of college" (translated per language). `applyChrome()` sets `document.title=t('title')`. This hurts screen-reader context, browser history and tab names.
- Evidence: `/tmp/audit/qa/sweep.json`, `title` field.

### B-05: Game pages have no `lang` attribute. **Medium** (Verified)
- Pages: `slug-college.html`, `slug-life.html`, `college-sim.html` (`<html>` with no `lang`). `on-hold.html` and `results.html` are OK.
- axe: `html-has-lang` (serious) on all three, at both viewports. The pages also lack a `<main>` landmark (`landmark-one-main`, `region`), and `college-sim.html` has no `<h1>`.
- Evidence: `/tmp/audit/qa/axe.json`.

### B-06: Videos have no captions track and no transcript. **Medium** (Verified that it's missing; the impact is Potential)
- Route: `#videos`, `#video-N`
- Actual: 0 `<track>` elements and no transcript. There are no `.vtt` files in `assets/videos/`. The page says every word is on screen ("works with the sound off"). I did **not** check frame by frame that all narration is on screen. If narration adds anything beyond the on-screen text, this fails WCAG 1.2.2 (Captions, prerecorded).
- Evidence: `/tmp/audit/qa/scripts/video.js` output `tracks 0 transcript elems 0`.

### B-07: `index.html#games` (On Hold header brand link) silently lands on Home. **Low** (Verified)
- Page: `on-hold.html:356` `<a class="brand" href="index.html#games">`
- Expected: a real route; it probably should be `#play` (Simulators).
- Actual: `render()` has no `games` route, so it falls back to Home.
- Evidence: `/tmp/audit/qa/hash-res.json` (`games: isHome true`).

### B-08: `#privacy-controls` links land on Home when opened directly. **Low** (Verified)
- Route: `#privacy`. The legal text and TOC contain `href="#privacy-controls"`. `bindLegal()` intercepts normal clicks and scrolls correctly. But open in new tab, copy link, or a click before binding all go to `index.html#privacy-controls`, which is not a route, so you land on Home.
- Suggestion: route `privacy-controls` to `#privacy` plus a scroll.
- Evidence: `/tmp/audit/qa/hash-res.json`.

### B-09: Campus help deep links don't show the details on mobile. **Low** (Verified)
- Route: `#help-<id>` at 390
- Steps: from any page, go to `index.html#help-rent` (as a link or fresh load) on a phone.
- Expected: scrolled to the situation's details (render() calls `#hdet.scrollIntoView` when `innerWidth<=900`).
- Actual: the page stays at `scrollY 0` and `#hdet` starts at 1165 px. The `hashchange` handler's `window.scrollTo({top:0})` runs after render and undoes the scroll. Clicking a situation inside `#resources` scrolls correctly.
- Evidence: `/tmp/audit/qa/shots/help-deeplink-390.png`.

### B-10: Situation selection leaks into `#resources`. **Low** (Verified)
- Steps (390): open `#help-rent`, then choose Menu → Campus help (`#resources`).
- Expected: the situation list.
- Actual: the Rent detail is still shown and the list is hidden (`helpSel` is never reset). Also, choosing a situation in `#resources` doesn't update the URL to `#help-<id>`, so it can't be shared, and Back doesn't return to the list.
- Evidence: `/tmp/audit/qa/shots/resources-after-helprent-390.png`.

### B-11: Checkup question screens have no `<h1>`; heading order skips. **Low** (Verified)
- `#checkup` questions use `<h2>` with no `<h1>` (axe `page-has-heading-one`). `#paths`, `#play` and `#plan` go from h1 to h3 (axe `heading-order`). `#videos` has two "Put it into practice" landmarks with the same label (`landmark-unique`). `#why` has an empty `<th>` (`empty-table-header`), and on mobile its scrollable table can't be focused (`scrollable-region-focusable`, serious).
- Evidence: `/tmp/audit/qa/axe.json`.

### B-12: Mobile menu doesn't close on Escape or outside tap. **Low** (Verified)
- At 390: open Menu. Pressing Escape leaves `aria-expanded="true"`, and tapping outside leaves it `true`. Only the Menu button or a nav link closes it. Focus also isn't moved into the menu.
- Evidence: `/tmp/audit/qa/paths.log` (`after Escape expanded true`, `after outside click expanded true`), `shots/menu-open-390.png`.

### B-13: Decision path and checkup steps aren't in browser history. **Low** (Verified behaviour; whether it's a bug is a UX call, so I'm listing it as Potential)
- Steps: `#paths` → `#aid` → go to step 3 → press browser Back.
- Actual: Back goes to `#paths`, not to step 2 (Forward returns to `#aid` step 3, which is fine). In the checkup, Back from question 3 goes to the previous page. If you reach the checkup result, follow "Start with …" and then press Back, you get question 1 again, not the result page (the `hashchange` handler resets `ck` when `ck.i>=CHECK.length`). The ranking is still saved in `S.checkup`.
- Evidence: `/tmp/audit/qa/paths.log` (`BACK from step3 -> #paths`, `back to checkup shows Where do you live this year?`).

### B-14: Calculator inputs have no upper bound; URL params aren't clamped to max. **Low** (Verified)
- Route: all tools
- Typing past the slider max raises the slider max permanently, with no cap. For example, Loan Cost "Years in school" accepts 1,234.5. URL params are only clamped to `min`: `#cardpayoff?apr=999` is accepted as 999% APR, and `#budget?aid=1e9` gives $1,000,000,000. No NaN appears; outputs stay finite.
- Typing `-50` sets min on blur, and `abc` or an empty box resets to min. Both are fine.
- Evidence: `/tmp/audit/qa/calc.log`.

### B-15: `#videos` preloads about 2 MB of video on page load. **Medium** (Verified)
- Both series players use `<video preload="metadata">`. Chromium fetched about 1 MB of each default MP4 (aid 6.6 MB, renting ep1 5.6 MB) as soon as the page loaded, before any play. Total page weight was 2.9 MB vs 0.8 MB for `#home` (measured over a byte-range server like GitHub Pages; `perf.js`). On phones this costs cellular data.
- The MP4s are faststart (`moov` at byte 36), so `preload="none"` plus the poster would cost almost nothing to switch to.

### B-16: `#video-N` deep links download and then abort the default video. **Low** (Verified)
- Steps: load `index.html#video-3`.
- Actual: `renting101-ep1-2027-en.mp4` (or `money101-aid…`) starts downloading, and then `net::ERR_ABORTED` when `selectVid()` replaces the player. The other series' default video also loads. In total, 3 MP4 requests for one video.
- Evidence: `/tmp/audit/qa/sweep.json` (`fails`, `mp4` fields for `#video-*`).

### B-17: `results.html?demo` overflows horizontally at ≤390 px. **Low** (Verified)
- At 390 the layout viewport grows to 411 px. The right column of stat tiles (`DIV.card.tile`) ends at x=411, and at 320 the page is 411 px wide. This is an admin-only page.
- Evidence: `/tmp/audit/qa/shots/results-demo-390-crop.png`, `w320-en-results_html_demo.png`.

### B-18: Calendar (.ics) export for an event already in progress. **Low** (Verified)
- Route: `#resources` → the first date's "add to calendar" button (`data-ics="0"`)
- Actual: exports "All UCSC Dining halls … closed" with DTSTART 2026-12-12, which is before today, and a `VALARM TRIGGER:-P7D`, so the reminder would have fired on Dec 5. SUMMARY lines longer than 75 octets aren't folded (RFC 5545 §3.1). Most clients tolerate that.
- Evidence: `/tmp/audit/qa/scripts/help.js` output (ICS body).

### B-19: Savings Goal says "in 1 weeks". **Low** (Verified)
- `#savegoal?weeks=1` (or the slider at 1) shows "to reach $50 in 1 weeks." The `sg_for` string isn't pluralised.

### B-20: Clipboard fallback gives no feedback. **Low** (Potential)
- In Campus help, if `navigator.clipboard.writeText` throws, the code selects the text but shows no message. (`#plan` copy has a textarea fallback with a note.) Also, after a successful copy the button stays "Copied" for good. I verified the success path only; I didn't simulate a clipboard failure.

### B-21: Tap targets under 32 px on mobile. **Low** (Verified)
At 390 (sizes in px, from `sweep.json`):
- Header brand link: 144×29. Footer brand: 354×31.
- Decision "All decisions" back link: 115×23. Campus help "All situations": 131×26. "Details →": 75×26. Upcoming-date links: about 20 tall.
- Home "All dates and campus help": 202×23. Home demo slider: 284×28.
- Calculator range inputs: 304×16 (all tools; the number boxes next to them are 31 px).
- Slug College footer "Privacy"/"Terms": 39×14 and 32×14. "About & sources": 92×19. College-sim footer links: 14 tall. Slug Life checkbox: 20×20.
- Toast "Answer every question first" in a Slug College quiz overlaps the "Take it on autopilot" button for about 2 s (`shots/sc-quiz-390.png`).

### B-22: No `<noscript>` fallback. **Low** (Verified)
- With JS off, `index.html` shows only the header nav and footer button, about 100 characters. `#app` is empty and there's no message. The game pages show only "← Slugonomics". `on-hold.html` and `results.html` show static text.
- Evidence: `/tmp/audit/qa/shots/nojs-*.png`.

### B-23: `index.html` is larger than the 300 KB guideline. **Low** (Verified)
- `index.html` is 363,235 B raw and 135,957 B gzip-9. `slug-college.html` is 320,927 B (103 KB gz). The upkeep guideline says to propose splitting data out past about 300 KB.

### B-24: Saved progress fails silently when storage is unavailable. **Low** (Verified behaviour)
- With `localStorage` throwing (blocked cookies or private mode) or full (QuotaExceeded), there are no crashes on any of the 11 pages tested. The decision path still advances in memory and the language switch works. But "Saved to My plan" toasts still appear and nothing persists, and the user isn't told.
- Evidence: `/tmp/audit/qa/scripts/errstates.js` output.

---

## 4. What passed (functional detail)

**Calculators** (`calc.js`, 328 checks, 209 output changes confirmed):
- Every slider and number box in budget (9 fields), loancost (5), cardpayoff (4), paycalc (4), savegoal (4) and rent (7) updates the output and the URL hash.
- Yes/No and job-type radio groups work with click and arrow keys.
- Reload keeps the values from the hash. "Copy link" copies the exact URL to the clipboard, and the toast reads "Link copied. It opens with these numbers."
- "Save to My plan" adds a row to My plan → "Saved calculations". "Open" restores the numbers and "Remove" deletes the row.
- Reset restores defaults and clears the query.
- Edge cases: `apr=999&pay=1` shows "never" and a warning. A payment barely above interest gives a correct 20.7 yrs. `job=bogus` falls back to campus. `wage=1` clamps to $17.40.

**Decisions** (`paths.js`): I walked aid, credit, lease and quarter at 390 (habit and paycheck were only loaded).
- Continue stays disabled until a guess and confidence are given (step 1) or a pick is made (step 4). Feedback appears.
- Step 3 mounts the tool without share or save buttons.
- Finish without a plan item shows "Pick at least one step first". With items it shows "Saved to My plan" and goes to `#plan`.
- localStorage: `aid/credit/lease/quarter done:true`, with 8 plan items.
- My plan summary: "4 of 6 decisions finished, 0 of 8 steps done, 2.0 to 5.0 confidence, 4 of 4 first guesses right".
- Ticking an item updates `#planct` from 8 to 7. Revisiting a finished path opens at step 5 with "Update my plan", and unchecking there removes the item.
- "Copy my plan" produces a readable text plan with links. There is no print or export button; copy is the only export.
- Plan survives reload. "Clear" asks for confirmation, then shows the empty state with checkup/browse CTAs and hides the counter.

**Checkup:** 5 questions. The result is "Start with: Accept my financial aid offer", with the CTA going to `#aid` step 1 and "also" links to quarter, lease and credit. "Find where to start" appears in the header and the home hero.

**Videos** (`video.js`/`video2.js`):
- 9 posters load (1280 w, `loading="lazy"`).
- Chapter buttons seek: 7.5 → 7.76 s, 12.7 → 13.04 s, 89.6 → 89.84 s, with playback starting on a range-capable server. Over python `http.server` the seeks fail, which is a server limitation.
- Tiles switch the video.
- Switching es/ko/zh swaps both `src` and `poster` to `-es/-ko/-zh` and keeps the selected episode.
- `#video-0` and `#video-99` fall back to the videos page.
- Offline (MP4 blocked): `networkState 3` with the browser's native error UI and no site message (`shots/video-offline-1366.png`). Acceptable.

**Campus help** (`help.js`, clock fixed to 2026-12-20 10:00 PT):
- Reminders shown: winter-aid (until 12-31), break-closure (until 12-23), fafsa-open (until 2027-03-02).
- Dates shown (11): 12-12…01-01 (in progress), 12-24…01-03, 12-28, 01-02, 01-04, 01-07…01-11, 01-25, 02-01, 02-24, 03-02, 04-15. **None are in the past** as of 2026-12-20. `updated: 2026-12-19`, one day old; it's bumped daily.
- All 9 situations open, and "Copy" puts exactly the "what to say" text on the clipboard.

**Simulators** (all at 390 with touch; no console errors on any):
- **Slug College:** the start form needs a college (it shows "Pick your UCSC college to continue."). I played month 0 to 5 through the UI: events, "Continue"/"Got it", a midterm quiz with typed answers, and Next month. Money, Shop, Diary and Decorate panels open at 390 and 1366 with no overflow (`shots/sc-panels-montage-390.png`). I did not finish a 48-month run through the UI; the CI harness plays full runs headlessly.
- **college-sim:** profile, the 5-question knowledge check, then Monday's aid offer. "Accept this offer" stays disabled with the message "You don't have $600 in checking…" until you borrow or pick the installment plan, and then it works. I did not play the full week; my generic auto-clicker got diverted into the Lessons/tools tab.
- **Slug Life:** profile, skip check, Quick start, then about 13 in-game years through the UI (events, +1 Age).
- **On Hold:** called Dana Reyes (late fee) and typed 5 replies with Enter. Each got a scripted reply plus coaching ("Calm and polite. Patience +6", "In writing. Now it's on the record."). One reply ("Can you check what my lease says about late fees…") got "Sorry, I'm not following", which is a parser limitation. No network requests outside localhost with `onHoldEndpoint` empty.
- Keyboard: Tab works through the Slug College start page and focus outlines are visible.

**Config empty by design:** `results.html` shows "Not set up yet … Follow SETUP-RESULTS.md". The demo works, filters work, and "Download CSV" downloads a CSV. Privacy controls show sharing "isn't switched on for this site yet" and page counts "Off". The footer share toggle is hidden and the contact link is the `mailto:` from config. "Erase my data" confirms, then removes all `slugo:*` keys and resets in-memory state. Every key the games wrote in my tests (`slugHowto`, `slugWelcomeOff`) matches the erase regex. No GoatCounter, Firestore or workers.dev requests on any page.

---

## 5. Link report

I collected `<a href>` from the DOM on every index route, plus decision steps 0–4 for all 6 paths (forced through localStorage), plus all 6 standalone pages: **2,038 anchors** in total (`/tmp/audit/qa/links-raw.json`). I also scanned the source for every `http(s)://` URL (86 unique, `/tmp/audit/qa/src-urls.txt`).

**Internal hash routes:** 44 distinct hashes, each loaded and checked for whether it silently fell back to Home (`hash-res.json`). **42 resolve correctly. 2 land on Home:** `index.html#games` (B-07) and `#privacy-controls` when opened directly (B-08).

**Internal file links (HTTP status):** `index.html`, `slug-college.html`, `slug-life.html`, `college-sim.html`, `on-hold.html`, `results.html` and `results.html?demo` all return **200**. `on-hold.html#landlord` (On Hold's own hash router) works. No asset request failed on any page load.

**target=_blank without rel=noopener: 0.** Every external `http(s)` link opens in a new tab with `rel="noopener"`. `mailto:` and `tel:` links open in the same tab, as expected.

**External links:** 49 unique http(s) URLs in the rendered DOM across 31 hosts, plus 16 `mailto:`/`tel:` links. I tried every one with `curl -I -L --max-time 10`. **All 49 returned 000.** The sandbox proxy refuses these hosts (`connect_rejected, HTTP 403 … network settings don't allow this host`). **Status: blocked by sandbox, unverified.** None should be called broken on this evidence. Full list: `/tmp/audit/qa/ext-status.txt`.

| Host | URLs | Where it appears |
|---|---|---|
| fsapartners.ed.gov | 4 | #home, #sources |
| financialaid.ucsc.edu | 3 | #home, #resources, #help-* |
| www.irs.gov | 3 | #home, #sources, #resources, #help-* |
| registrar.ucsc.edu | 3 | #resources, #help-* |
| basicneeds.ucsc.edu | 3 | #resources, #help-* |
| news.ucsc.edu | 2 | #home, #resources (campus updates) |
| studentaid.gov | 2 | #resources, #help-* |
| www.csac.ca.gov | 2 | #resources, #help-* |
| www.consumerfinance.gov | 2 | #resources, #help-* |
| deanofstudents.ucsc.edu | 2 | #help-food/rent/bill, #quarter |
| slugcents.ucsc.edu | 2 | #help-aid/bill/taxes/debt |
| www.linkedin.com | 2 | #why |
| housing.ucsc.edu | 1 | #home, #resources |
| dir.ca.gov, cdss.ca.gov | 1 each | #home, #sources |
| www.getcalfresh.org, www.annualcreditreport.com | 1 each | #resources, #help-*, #credit plan |
| tenantsanctuary.org | 1 | #help-rent, #help-landlord |
| eop.ucsc.edu, communityrentals.ucsc.edu, its.ucsc.edu, reportfraud.ftc.gov, caps.ucsc.edu | 1 each | #help-* |
| www.ed.gov, www.ftb.ca.gov, edd.ca.gov, hr.ucdavis.edu, bfs.ucsb.edu, www.lendingtree.com, selfhelp.courts.ca.gov | 1 each | #sources |
| docs.github.com | 1 | #privacy |

A few URLs exist only in source and weren't in the DOM I rendered (games, On Hold call sources, decision plan rows). For example: careers.ucsc.edu, consumer.ftc.gov, dre.ca.gov, federalreserve.gov, sbs.ucsc.edu/financial-literacy/slug-cents, financialaid.ucsc.edu/appeals/…, www.dir.ca.gov/IWC/MW-2027.pdf. These were also unverifiable here.

Notes for the content owner, not bugs:
- `#sources` links to `hr.ucdavis.edu` and `bfs.ucsb.edu` (other UC campuses).
- SlugCents is linked under both `slugcents.ucsc.edu` and `sbs.ucsc.edu/financial-literacy/slug-cents`.
- Both `tenantsanctuary.org` and `www.tenantsanctuary.org` appear.

---

## 6. Accessibility report

Tooling: axe-core 4.x, installed in `/tmp/audit/qa/node_modules`, run with the WCAG 2.0/2.1 A/AA and best-practice tags. I ran it on 21 routes at 1366 and 390, and ran the colour-contrast rule on 12 pages in dark mode. Raw results: `/tmp/audit/qa/axe.json`.

| Check | Result |
|---|---|
| Colour contrast | **0 violations** in light (e.g. 194 passing nodes on #home) or dark mode. 1–33 "incomplete" nodes per page (text over gradients or images) that need a manual check. |
| `<html lang>` | index: `en`/`es`/`ko`/`zh-CN`, **updates on switch and persists across reload**. on-hold and results: `en`. **slug-college, slug-life, college-sim: missing** (B-05). |
| Skip link | **None** (B-03). |
| Landmarks | index has `header`, `nav`, `main#app` and `footer` (footer nav labelled). Games and results: no `<main>` (B-05). `#videos`: duplicate landmark label (B-11). |
| Headings | One `<h1>` per index route, except `#checkup` question screens. h1→h3 skips on #paths, #play, #plan. College-sim has no h1 (B-11). |
| Form labels | All calculator inputs labelled (`<label for>` on the number box, `aria-label` on the range). Language `<select>` has `aria-label`. Seg buttons are `role=radio` in a labelled `radiogroup` with roving tabindex. axe found no label violations. |
| Images | All `<img>` have `alt` (decorative posters use `alt=""`, game screenshots and the founder photo have text). No broken images. |
| Focus visible | `:focus-visible` outline (3 px) on all nav and CTA elements. The language select shows focus through `.langpick:focus-within`. Tab order is logical (brand, nav, select, CTA, hero). |
| Focus management on route change | **Lost to `<body>`** on mobile (B-03). |
| Live regions | `#toast` is `role=status aria-live=polite`. Calculators announce results through `[data-live]` after 700 ms. |
| Keyboard | Calculators: sliders take arrow keys and radio groups take arrow keys. Mobile menu: no Escape (B-12). Video chapters are buttons. Decisions: all controls are buttons or checkboxes. |
| prefers-reduced-motion | With `reducedMotion:'reduce'`, `#home` runs 0 animations (3 `rise` animations without it). Slug College and On Hold run 0 animations. Smooth scrolling switches to `auto`. |
| Video captions | None (B-06). |
| Page titles | Not unique per route (B-04). |
| Tap targets | See B-21. |

---

## 7. Performance report

Measured with Chromium and CDP (`Network.dataReceived`) on the local range-capable server, cold cache, 1366×900, uncompressed (GitHub Pages serves gzip, so the real transfer for HTML/JS is about 35–40% of these numbers). "Load" is the local `loadEventEnd`, which is not representative of real networks.

| Page | Requests | Bytes received | DCL / load | Largest assets |
|---|---|---|---|---|
| index.html#home | 13 | 0.80 MB | 116 / 117 ms | index.html 355 KB, bricolage-grotesque.woff2 75 KB, screens/on-hold-home.webp 73 KB, life-money.webp 68 KB |
| index.html#videos | 27 | **2.90 MB** | 103 / 114 ms | money101-aid-en.mp4 about 1 MB, renting101-ep1-en.mp4 about 1 MB, index.html 355 KB |
| index.html#video-6 | 28 | **3.15 MB** | 104 / 115 ms | as above + paycheck mp4 260 KB |
| index.html#play | 13 | 0.80 MB | 69 / 72 ms | |
| index.html#why | 12 | 0.70 MB | 82 / 84 ms | founder/sungjun-lee.webp 47 KB |
| slug-college.html | 34 | 0.87 MB | 226 / 226 ms | slug-college.html 313 KB, fraunces 61 KB, shop.js 52 KB, room.js 41 KB |
| slug-life.html | 7 | 0.29 MB | 104 ms | slug-life.html 236 KB |
| college-sim.html | 8 | 0.35 MB | 70 ms | college-sim.html 203 KB, bricolage 76 KB |
| on-hold.html | 11 | 0.22 MB | 51 ms | instrument-sans 56 KB, calls.js 52 KB, game.js 38 KB |
| results.html (and ?demo) | 4 | 0.15 MB | 30–49 ms | fonts |

- HTML sizes (raw / gzip-9): index.html **363 KB / 136 KB**, slug-college 321 / 103, slug-life 241 / 77, college-sim 208 / 71, on-hold 28 / 8, results 22 / 8. Biggest JS: shop.js 53 KB, calls.js 53 KB, paths-i18n.js 44 KB, legal.js 41 KB.
- Videos: 36 MP4s, 4.5–9.3 MB each (207 MB total in `assets/videos/`), all faststart. Not preloaded on any page except `#videos`/`#video-N`, where `preload="metadata"` still pulls about 1 MB per player (B-15, B-16). Posters are WebP, 1280 px wide, lazy.
- No third-party requests, no render-blocking CDN, fonts self-hosted.

---

## 8. Language switching

- I loaded all 32 index routes in es, ko and zh at 390 and compared each visible text node of 12 or more characters (plus aria-label, title and alt values) with the English render of the same route.
- **No untranslated UI copy found.** The only leftovers are intentional proper nouns: "Slug College", "Hahn Student Services", "205 Hahn Student Services", "Social Security (6.2%)" / "Social Security + Medicare" (program names, kept in English by policy), "Dutch Turner" (alt text and name), and "UC Santa Cruz, Business Economics".
- Short strings under 12 characters weren't compared. The games are English by design (README).
- Layout: no horizontal overflow and no out-of-viewport elements in any language at 390 (and ko at 320). Screenshots: `shots/lang-{ko,zh}-{home,budget,resources,plan,why}-390.png` and `lang-{es,ko,zh}-home-1366.png`. Korean date ranges wrap onto 2 lines in "Coming up" ("12월 12일 / – 1월 1일"), which reads fine. The Spanish header switches to the menu button at ≤1024 px with no overflow.
- Persistence: the selection is stored as `slugo:lang` and restored on reload (select value, nav labels and `<html lang>` all match). The video source and poster switch with the language.

---

## 9. What I could NOT test, and why

- **External link health:** every external host is blocked by the sandbox proxy (HTTP 403 connect_rejected), so 49 URLs are unverified, not broken. I didn't check that they are still the official pages.
- **Live site behaviour** (sunny10211.github.io isn't reachable): GitHub Pages gzip and cache headers, real network timings, and HTTP/2. Local load times aren't representative.
- **Video playback with sound, and caption completeness:** I didn't watch the videos, so I can't say whether all narration appears on screen (B-06 impact is Potential). Seeking was only verified on my range-capable server; on python `http.server` the seeks fail because of the server.
- **Real touch devices, iOS Safari and Firefox:** only Chromium was used, with mobile emulation (`isMobile`, `hasTouch`). iOS `playsinline`, Safari private-mode storage and real clipboard permission prompts weren't tested.
- **Screen readers** (VoiceOver/NVDA): not available. The a11y results come from axe plus DOM inspection.
- **Full game completion through the UI:** I didn't finish a full 48-month Slug College run or a full college-sim week through the UI. Slug College full runs were covered headlessly by `tests/playtest/ci.js` (40 runs, failing only the determinism check). On Hold: one call (Dana) and one level only; the other 5 callers were only listed.
- **Decision paths `paycheck` and `habit`** were loaded (all 5 steps, for links) but not walked by clicking.
- **Firebase / GoatCounter / onHoldEndpoint enabled modes:** empty by design. I only verified the "off" behaviour and that nothing is sent.
- **Print styles:** there is no print or export button. I didn't test `window.print()` output.
- **Accuracy of financial figures, tax math and translation quality** (tone, 해요 style, full-width punctuation): outside this QA pass, beyond the spot checks above.
