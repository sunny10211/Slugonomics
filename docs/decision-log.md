# Development decision log

This is the record of changes made under the December 2026 audit baseline (`docs/audit-2026-12/`, PR #14).
Each entry gives the reason for the change, the files it touched, the testing done and the risks that remain.
New entries go at the top.

---

## Milestone 0: test safety net (20 December 2026)

**Branch / PR:** `claude/milestone-0-safety-net`, based on `main` @ `49f68c9` (the deployed commit). Not merged, not deployed.
**Approved scope:** Milestone 0 only (founder message, 19 Dec 2026, 10:32 PM PT). Milestone 1 doesn't start until this PR has been reviewed.
**Students see no change:** every calculator, route and language renders byte-for-byte the same as `main` (evidence under D2).

### Baseline before any change

| Check | Result on `main` @ 49f68c9 |
|---|---|
| `node tests/playtest/ci.js 5` × 5 | **5 of 5 failed**: "daily run is not repeatable" |
| `node tests/playtest/ci.js 40` × 20 | **13 of 20 failed**, same message. GitHub CI passed it on PR #11, so it fails intermittently. |
| Calculator tests | None existed |
| Route smoke test | None existed. The audit's QA run had found 0 page errors on 48 routes. |
| CI scope | One workflow, and it only ran when Slug College files changed |

### Evidence re-checked before implementation

| Audit finding | Re-checked | Result |
|---|---|---|
| B-01 flaky playtest | Reproduced 13 of 20 runs. Then traced the call path. | **Correction to the audit.** The audit guessed `assets/college-shop/exams.js:8`. The real cause is `assets/college-shop/campus-life.js:81`. That script loads after `phase3.js`, wraps `nextMonth` again, and grades a skipped midterm (`gradeExam(null,true)`, a random roll) *before* calling the seeded version, so the roll uses the unseeded `Math.random`. `exams.js` itself runs inside the seeded call and is fine. |
| Figures live in `index.html:1400-1416`, calculators in `TOOLS` from about line 1515 | Read the code | Confirmed. The figures are also used outside the calculators: by the home paycheck stub (`stubHTML`), the decision ledger (`DEC_YEAR`) and calculator field defaults. |
| Calculator outputs in the finance report (budget $1,938 / $321, card 45 mo / $580, savings $34.83 / $945, rent $1,703 / $3,450 / $2,350) | Re-ran each through the moved code | All reproduced exactly. |
| Known wrong answers C1–C3 (budget rent months, rent lease gap, card minimum) | Reproduced | Confirmed. Recorded as `todo` tests (see D3). |

### D1. Seed the skipped-midterm roll in daily runs

- **Reason:** with the same daily seed and the same choices, a run gave a different GPA. That breaks the "everyone gets the same daily run" promise and made CI fail at random.
- **Change:** `phase3.js` exposes its existing `seeded()` wrapper as `window.scSeeded` (one line). `campus-life.js:81` wraps its `nextMonth` with it, so the midterm roll uses the daily seed like the rest of the month. Outside daily runs `seeded()` calls the function unchanged, so normal play is unaffected.
- **Files:** `assets/college-shop/phase3.js` (+2 lines), `assets/college-shop/campus-life.js` (1 line changed, 1 comment).
- **Testing:** `node tests/playtest/ci.js 40` passed 20 of 20 runs (baseline: 13 of 20 failed). Money mismatches 0, forced lates 0.
- **Remaining risk:** low.
  - Daily runs played after this ships will roll differently from daily runs started before it, so a run saved mid-way on the same day could change its midterm outcome once.
  - The playtest still warns now and then that "careful play didn't beat random tapping". That's an existing game-balance warning, not a failure, and it's out of scope.

### D2. Move the official figures and calculator math into `assets/js/calc.js`

- **Reason:** the numbers had no tests because they were buried in a 363 KB page that only runs in a browser. Moving them into one plain file makes them testable in Node with no tools, and gives every figure a single home.
- **Change:**
  - **Moved word for word** from `index.html`: the figures block (`LOAN_RATE`, `ORIG_FEE`, `FED_STD`, `CA_STD`, `CA_CREDIT`, `SDI_R`, `MIN_WAGE`, `FED_BR`, `CA_BR`) and the helpers (`brTax`, `fedTax`, `caTax`, `pmt`, `tierTerm`, `loanPay`).
  - **New in `assets/js/calc.js`:** a `CALC` object with one function per calculator (`budget`, `loancost`, `cardpayoff`, `paycalc`, `savegoal`, `rent`). Each holds the same arithmetic, in the same order, that used to sit at the top of `TOOLS[id].calc`, and returns numbers only.
  - **Unchanged in `index.html`:** the HTML templates, which now read their numbers from `CALC`.
  - **How it loads:** as a plain `<script>` right before `index.html`'s own script, so the figures stay global for the rest of the page. There's no bundler, no modules and no new dependency, and the CSP needs no change (`'self'`).
  - **Left in place:** the home demo slider's math stays in `bindHome`. It's not one of the 6 calculators, and Milestone 1 changes it anyway.
- **Files:** `assets/js/calc.js` (new), `index.html` (63 lines removed, 19 added: the figures and calculator arithmetic replaced by `CALC` calls, plus one `<script>` tag), `README.md` (where to update a figure).
- **Testing:**
  1. **Differential test** (`main` vs branch, same inputs): 404 input sets per calculator (defaults, minimums, maximums, zeros, 400 random sets including values typed above the slider maximum) × 6 calculators × 4 languages, comparing the full output HTML and summary text. **0 differences in 9,696 comparisons.** I also compared the full rendered page for 26 routes × 4 languages: 0 differences.
  2. **Screenshots:** full-page captures of the 6 calculators and Home at 390 px and 1366 px in all 4 languages, `main` vs branch, came out byte-identical in 55 of 56 cases. The odd one (Home, Chinese, 1366 px) also differs between two captures of `main` itself: it's a lazy-loaded image timing flake, not this change.
  3. Smoke test (D4): 0 page errors.
- **Remaining risk:**
  - **(a)** A future edit that reintroduces a figure in `index.html` with `const` would throw "already declared" and blank the page. The smoke test catches that.
  - **(b)** The games (`slug-college.html`, `college-sim.html`, `slug-life.html`) still keep their own copies of figures, some of them stale. Moving those is roadmap H3 (Milestone 1), deliberately not done here.
  - **(c)** The `slugonomics` project skill and older notes may still say "update the constant in index.html". The README now says `assets/js/calc.js`.

### D3. Golden tests for the calculator math (`tests/calc.test.mjs`)

- **Reason:** the most important numbers on the site had no protection against regressions.
- **Change:** 29 tests run with Node's built-in runner (`node --test tests/*.test.mjs`), with no packages. The expected values come from hand calculations or independent formulas, not from copying the code's output. Each test's comment says how. They cover the official figures, the federal and California tax helpers, `pmt`, Tiered Standard terms, and every calculator's main and edge cases.
  - **24 pass.**
  - **5 are marked `todo`.** These are known wrong answers. They're reported but don't fail the run, and Milestone 1 turns them into passing tests:
    1. Budget counts about 2.5 months of rent per quarter (roadmap C1).
    2. Card payoff accepts a payment below the required minimum (C3).
    3. The card "goal" payment can fall below any real minimum (C3).
    4. Off-Campus Move shows a cost below the rent when the lease is shorter than your time in town (C2).
    5. **New finding (see below):** the Loan Cost monthly payment doesn't clear the loan.
- **New finding: Loan Cost understates the monthly payment for unsubsidized loans.** The independent payoff check in the tests showed that `loanPay` (`assets/js/calc.js`, moved from `index.html`) returns too small a payment whenever there's unpaid in-school interest. It searches between a lower and an upper guess, but the upper guess is too low, so the search ends at that ceiling and never reaches a payment that clears the loan. Under the tool's own model (unpaid interest paid first, not capitalized):
  - **Default** ($5,500, 4 years in school): it shows **$75.46/mo**; **$77.51** is needed. Paying $75.46 for 120 months leaves **$336 unpaid**, and the total is understated by about $246.
  - **$28,000 over four years:** $270.57 shown vs $280.32 needed.
  - **$150,000:** $1,342 shown vs $1,466 needed.
  - **Subsidized loans and 0 years in school are correct.**
  - The finance review in the audit called the loan math correct and missed this. Fixing it changes numbers students see, so it waits for Milestone 1 approval. The underlying federal-repayment model (interest first, not capitalized) should also go on the list for the UCSC Financial Aid / CPA review.
- **Files:** `tests/calc.test.mjs` (new).
- **Testing:** 24 pass, 5 todo, 0 fail. Exit code 0.
- **Remaining risk:** the tests cover the math, not the wording or the HTML. The smoke test and differential test cover rendering.

### D4. Route smoke test (`tests/smoke.js`)

- **Reason:** nothing checked that the site's 42 routes still open in each language after a change.
- **Change:** a Playwright script that serves the repo with Node's own `http` module (no packages beyond Playwright, which CI already installs). It makes a fresh load of every route the router knows, in en, es, ko and zh (168 loads at 390 px). It fails on:
  - a page error or console error;
  - a failed or 4xx/5xx request to the site (videos are skipped);
  - a page that doesn't render, or opens in the wrong language;
  - a `#link` or `index.html#link` (also from the game pages) that the router doesn't know and would silently send to Home.
  - **Known exception:** audit B-07 (On Hold's logo link to `index.html#games`) is listed in `KNOWN_BAD_LINKS` until Milestone 2 fixes it. `#privacy-controls` is treated as an in-page jump: it works in-page, and only a direct open fails (B-08, Milestone 2).
- **Files:** `tests/smoke.js` (new).
- **Testing:** passes on the branch (168 loads, 43 distinct links). **Fault-planting check:** on a scratch copy I added a fake `#nope` link, a missing script and a deliberate error in Korean only. The test reported each one: "link #nope is not a route", the HTTP 404, and "ko #home: page did not render" plus the page error.
- **Remaining risk:** Chromium only, one viewport. It doesn't click through calculators or decisions; the audit's QA scripts did that once. It doesn't cover the game pages beyond their links into `index.html`.

### D5. Run the tests on every pull request

- **Reason:** CI only ran when Slug College files changed, so an `index.html` change was never tested.
- **Change:** `.github/workflows/playtest.yml`:
  - It's now called "Tests".
  - It runs on every pull request (the paths filter is gone).
  - It runs three steps: calculator tests, then the smoke test, then the 40-run playtest.
  - The file name, Node 20 and the Playwright install step are unchanged.
- **Files:** `.github/workflows/playtest.yml`.
- **Testing:** the same three commands passed 5 times in a row locally (Node 22). GitHub Actions runs them on this PR with Node 20.
- **Remaining risk:**
  - Every PR now waits about 2–3 minutes for CI, including docs-only PRs.
  - The check is now called "Tests / test" instead of "Slug College playtest / playtest". If a branch-protection rule names the old check, it needs updating. None is known.
  - Playwright is still unpinned (`playwright@1`), as before.

### What this milestone did not do (stays on the roadmap)

- It didn't fix any wrong answer (C1–C3, or the new Loan Cost finding), any game figure (H3), any accessibility issue (H1, H4) or the other QA bugs. All of that is Milestone 1 and later.
- No redesign, no new dependency and no change to deployment settings or `main`.
