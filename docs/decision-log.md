# Development decision log

This is the record of changes made under the December 2026 audit baseline (`docs/audit-2026-12/`, PR #14).
Each entry gives the reason for the change, the files it touched, the testing done and the risks that remain.
New entries go at the top.

---

## Privacy and accessibility (22 December 2026)

**Reason:** the founder asked for extensive privacy protection and accessibility "for ADA and compliance", covering the main site and all games. It covers audit roadmap H4 (B-03, B-04, B-05, B-08, B-11, B-12, B-21), the results-dashboard security gaps (S7, S8), and problems found inside the games that the audit's first-screen checks could not see. Not deployed until the founder approves.

**Target:** WCAG 2.2 AA, which includes the WCAG 2.1 AA standard in the ADA Title II web rule (compliance date for large public entities: 26 April 2027, 91 FR, 20 Apr 2026) and UC policy IMT-1300. That rule binds public bodies. Slugonomics is an independent student project, so nobody has certified or required this, and the site must not claim "ADA compliant".

**Accessibility changes**
- `assets/focus.js` (new): the games redraw the whole screen after every click, which dropped keyboard focus to the top of the page each time. Focus now stays on the same control or moves to the new screen. Dialogs hold focus, close with Escape where they can be closed, and return focus. Pop-up messages are read out.
- `index.html`: skip link, a title per route, focus on the new heading after navigation and on feedback after an answer, Escape and outside click close the menu, heading order, `<noscript>`, `#privacy-controls` opens directly, `#constructor` no longer blanks the page.
- `assets/a11y.css` (new): two-colour focus ring (the yellow one alone was too faint on light pages), 24 px targets, clearer field outlines, display settings.
- Games: `lang`, `<main>`, skip link, page headings, darker red and green text in Slug Life, faded text replaced with readable text, right/wrong marks said in words.
- `index.html#accessibility` (new, `assets/accessibility.js`): display settings for every page and game, and a statement that lists what doesn't work yet.

**Privacy changes**
- `assets/prefs.js` (new): shared-computer mode (saves to the tab only, cleared with "End and clear"; no sharing prompt, no page count), a list of what is saved with per-item erase, and a download of everything saved.
- `assets/share.js`: **with page counts on, the address sent would have included the numbers typed into a calculator** (`#budget?rent=1200`). Counts are still off, so nothing was ever sent. Only the part before "?" is counted now.
- `firestore.rules`: the owner is matched by user ID instead of email, and quiz answers can only hold small whole numbers. `results.html`: a comment that starts with `=`, `+`, `-` or `@` can't run as a spreadsheet formula.
- `on-hold.html`: the CSP no longer allows every `workers.dev` address. Add the exact one if the live mode is switched on.
- Links out no longer send a referrer. Browsers no longer store the money amounts typed into the simulators for autofill.
- `assets/legal.js`: the policy describes all of this in four languages, and corrects one claim: storage is readable by pages on the same web address (`sunny10211.github.io`), not by this site alone.

**Testing:** `tests/a11y.js` (new, in CI): axe on 22 pages in 3 modes, keyboard focus, 150% text, shared-computer mode, page-count path. Also done by hand-written scripts, not in CI: axe on every tab, about 14 events and the ending of Slug Life and Slug College, a full On Hold call, random keyboard-only play in 3 games with no lost focus, and all settings in 4 languages at 390 px. The calculator, smoke and playtest suites pass.

**Remaining risk**
- No one who uses a screen reader daily has tested it, and nothing was tested in Safari or on a real phone.
- Six of the nine video lessons have no spoken narration yet, only music and on-screen text (captions and a text version shipped with PR #18). **When narration is added, change "What doesn't work well yet" in `assets/accessibility.js`.**
- The CSP still needs `'unsafe-inline'` until the page scripts move into files (roadmap M6, M7).
- The Firestore rules are not deployed anywhere and were not run against an emulator. Test them when Firebase is set up.
- axe reports the Slug College "Next month" button because of month names drawn inside its hidden calendar picture. The spoken name is correct.
- Accessibility reports go to the project inbox, so someone has to check it. The page gives no reply time (the founder removed the draft one-week promise on 22 December 2026).
- Spanish, Korean and Chinese text needs a native reader, like the earlier translations.

---

## Videos: captions, transcripts and the 15-week budget video (22 December 2026)

**Asked by the founder (22 Dec 2026):** start on captions and transcripts for the videos, and bring any video that is not on the current version up to it. Narration for the remaining 6 videos waits for funding, so no ElevenLabs calls were made.

### V1. Budget video now matches the Quarter Budget (15-week fall quarter)
- **Reason:** Milestone 1 (F1, founder-confirmed) made the budget period run from aid date to aid date: fall is 15 weeks (Sep 15 to Dec 28). The "Make your quarter last" video still said 11 weeks and $188 a week.
- **Change:** same sample ($5,887 refund, rent Oct/Nov/Dec $3,150, other fixed costs unchanged, $2,071 left). $2,071 ÷ 15 = **$138 a week** (was ÷ 11 = $188). Weekly split now groceries $70, eating out $20, getting around $15, fun $20, everything else $13 (sums to $138). 15 week dots on the autopay screen. The refund card now says the deposit has to last until winter aid, winter break included. All four languages, on-screen text and narration script.
- **Files:** `video/episodes/budget.js`, `video/episodes/budget.str.js`, `video/vo/*.json`, re-rendered `assets/videos/money101-budget-2027-<lang>.mp4/.webp`, `assets/videos-data.js`.
- **Testing:** stills checked in en/es/ko before the full render; new test asserts no "11 weeks"/"$188" remains in the budget video's page data.
- **Remaining risk:** each re-render adds about 5–6 MB per language (about 22 MB for this video in 4 languages) to the repository history (moving videos to release assets is still an open founder question). The other 8 videos were checked against Milestone 1 figures and needed no change.

### V2. Captions (WebVTT) for all 36 videos
- **Reason:** the December audit found no captions on any video (WCAG 2.1 1.2.2, ADA Title II web rule).
- **Change:** `video/site-data.mjs` now writes `assets/videos/captions/<name>-2027-<lang>.vtt`. Narrated videos (aid, credit, paycheck in all 4 languages) get the spoken words at their real recorded times. The other 24 have music and on-screen text only, so their captions describe the sound ("[Upbeat music. No narration: the words are on screen.]", "[Music ends]") and never invent speech. Real timings are now committed in `video/vo/timing/`, and `voice.py` writes them on every real run, so captions update when narration is added.
- **Files:** `video/site-data.mjs`, `video/voice.py`, `video/narrate.sh`, `video/vo/timing/*.json`, `assets/videos/captions/*.vtt`, `index.html` (`<track kind="captions">`, label in the site language).
- **Testing:** `tests/captions.test.mjs` (every file exists, valid WebVTT, cues ordered and inside the video, narrated captions match the script word for word, silent videos show only sound tags). Browser: captions load and display in all 4 languages; no CSP errors (`media-src 'self'` covers same-origin tracks).
- **Remaining risk:** captions are off by default (the viewer turns on CC), which is the usual pattern. The narration scripts were machine-assisted translations; a native review (X5) still applies.

### V3. Transcript / text version under every player
- **Reason:** WCAG 1.2.1 and 1.2.3 (text alternative for media), and screen-reader users cannot read on-screen text inside a video.
- **Change:** a collapsible panel under each player: "Transcript" for narrated videos, "Text version" (with a note that there is no narration yet) for the rest. Lines are grouped by chapter; each time is a button that jumps the video there, and the line playing now is highlighted. Strings in en/es/ko/zh; the "How these videos work" text now mentions captions and transcripts.
- **Files:** `index.html` (STR keys `vid_tx`, `vid_txt`, `vid_tx_s`, `vid_txt_s`, `vid_jump`, `vid_cc_label`, updated `vid_how`; `vidTx`, `.vtx` styles; transcript sync in `bindVideos`), `assets/videos-data.js` (`tr`, `vo`, `cc` fields).
- **Testing:** browser QA in en/es/ko/zh, light and dark, 390/900/1024/1366 px; transcript buttons seek and highlight; keyboard focus visible; `tests/smoke.js` passes.
- **Remaining risk:** numbers in the transcript are written as spoken words ("fifteen weeks"), as in the narration.

---

## Milestone 2, first maintenance release: broken links (20 December 2026)

**Approved scope (founder, 20 Dec 2026):** D1, D2 and D3 from the Milestone 1 outstanding-issues register, plus R7 (gameplay check of the three card-table scenes, no code). Branch `claude/m2-maintenance-links` from `main` @ `682d68b`, the verified Milestone 1 deployment. No calculator, formula, approved value, translation or game behavior changed.

| Item | Change | File | Why |
|---|---|---|---|
| D1 | Undocumented Student Services link → https://belong.ucsc.edu/diverse-pathways/undocumented/ ; phone (831) 459-4055 → (831) 459-2296 | `index.html` (`HC.uss`) | The old EOP page returns 404. The new page is the program's current official home, and it lists (831) 459-2296 (checked 20 Dec 2026) |
| D2 | UCSC ITS link → https://its.ucsc.edu/get-support/it-guides/cybersecurity-for-students/ | `index.html` (`HC.its`) | The old `security/scams.html` returns 404. The student guide is ITS's current page for students and links to its phishing and scam articles. phishing@ucsc.edu is still the reporting address |
| D3 | On Hold logo → `index.html#play` (Simulators), as the other game pages already do | `on-hold.html` | `#games` is not a route, so the logo landed on Home (audit B-07) |
| D3 | Removed the B-07 line from `KNOWN_BAD_LINKS`, which is now empty | `tests/smoke.js` | The smoke test now checks this link like every other one |

**Testing:**
- `node --test tests/*.test.mjs`: 62 tests, 62 pass, 0 fail, 0 todo (unchanged).
- `node tests/playtest/ci.js 40`: PASSED.
- `node tests/smoke.js`: all 168 route loads and all links pass. On the maintainer's Mac (Playwright 1.66.1), the run is reported FAILED only for `.webp` images aborted (`net::ERR_ABORTED`) when the test navigates away mid-load. The baseline `682d68b` shows the same thing on that machine, so it is not caused by this change. The GitHub "Tests" run on the pull request is the reference result.
- Browser QA (`qa.js`, 154 records) against this branch served locally: 153 pass. The one failure is the informational external-link check, caused by sites that block automated browsers (details in the pull request). D1 and D2 links, the D1 phone number and the D3 logo checked in en, es, ko and zh on desktop and mobile.

**Follow-up in the same PR (founder approved, 22 Dec 2026, "link fix: fix what you need to do"):** the On Hold game had its own copy of the dead ITS link, in its resources list (`assets/on-hold/calls.js`, line 492: "UCSC ITS: scams and phishing"). It now points to the same ITS student guide as D2 (https://its.ucsc.edu/get-support/it-guides/cybersecurity-for-students/). Only the URL changed; the label, description and game behavior are unchanged. The guide says to contact the ITS Service Desk about anything that looks like a scam and links to ITS's phishing and online-scam articles (checked 22 Dec 2026). Tests after this change: `node --test` 62/62 pass, smoke PASSED, playtest 40 PASSED, and no copy of `security/scams.html` is left in the site.

**Still open:** R7 (gameplay evidence) and R1–R6, R8, R9 as listed in the Milestone 1 closure record.

---

## Milestone 1: financial accuracy (started 20 December 2026)

**Current state (pre-merge review, 20 Dec 2026):**
- `main` is `149860b`: the merge commit of PR #15 (Milestone 0), merged on 20 Dec 2026 at 11:38 AM PT with the founder's approval. GitHub Pages deployed it (Milestone 0 has no student-facing change).
- Branch `claude/milestone-1-financial-accuracy` is based directly on `main` @ `149860b`. PR #16 targets `main`. It is **not merged and not deployed**; students still see `main` without any Milestone 1 change.
- The current head commit, its test results and its CI run are in "Pre-merge review" below.

**History (kept for the record; none of this is current):** when Milestone 1 started, PR #15 was still open and `main` was `49f68c9`. Milestone 1 needs `assets/js/calc.js` and the test files, which then existed only on the Milestone 0 branch, so this branch was first created from `claude/milestone-0-safety-net` @ `157f1c7` and PR #16 targeted that branch (a stacked PR). After PR #15 was merged, this branch was rebased onto `149860b` with no conflicts and no other change, and PR #16 was retargeted to `main`. The rebase gave this branch's commits new hashes; Milestone 0's commits kept theirs, because PR #15 was merged with a merge commit.

**Approved baseline:** the revised Milestone 1 acceptance test plan (founder authorization, 20 Dec 2026, 12:03 AM PT), plan doc https://claude.ai/artifact/1gHiMZmNDinSFL1sUHuLnv. Expected values come from that plan and from an independent checker written from the plan's rules (`/mnt/project-files/milestone-1/scratch/verify.py`, project files), never from this code.
**Order:** A Quarter Budget, B Off-Campus Move, C Card Payoff, D Loan Cost, E card-gift scenes (founder's order).

### Pre-merge review (20 December 2026)

The founder asked for a final cleanup before deciding on the merge. This round changed only this log and the header comment of `tests/calc.test.mjs`, which still described the five Milestone 0 todos as open. No application code, calculation, expected value or test assertion changed.

**Results on the commit that adds this section** (its hash and the GitHub CI run are recorded in PR #16):

| Check | Result |
|---|---|
| `node --test tests/*.test.mjs` | 62 tests: 62 pass, 0 fail, 0 todo |
| `node tests/smoke.js` | PASSED: 168 route loads (42 routes × 4 languages), 43 links |
| `node tests/playtest/ci.js 40` | PASSED on all 5 runs: 0 money mismatches, 0 forced lates, daily runs repeatable, normal play untouched. Two of the 5 printed the warning "careful play did not beat random tapping". That is a warning, not a failure: the 40 normal runs are not seeded, so the averages move between runs, and `main` printed the same warning on 1 of 5 runs. |
| Independent checker (`verify.py`) re-run | Reproduces every A–D expected value. Its output is identical to the saved output, plus the C2 recheck block added during the build. |

**Loan Cost assumptions, reconfirmed (no change to the model or to any expected value):**
- It is an **educational model, not a federal loan-servicing calculation**. `assets/js/calc.js` says so above `loanPay`, and the page says so under every result in 4 languages (`l_model`).
- **One disbursement a year.** Each year's loan builds simple interest from the start of that year until repayment starts (unsubsidized only; subsidized loans build none).
- **No capitalization.** Interest built up in school is owed separately and is **not added to the principal** when repayment starts.
- **Interest first.** Each payment goes to unpaid interest first, then to principal (34 CFR 685.211(a)).
- **Monthly interest** at the yearly rate ÷ 12, not daily interest.
- **Payment:** the exact level payment that clears principal and interest over the Tiered Standard term (10, 15, 20, 25 or 30 years by amount borrowed), **rounded up to the cent** so the loan is repaid within the term. The last payment is smaller. Total paid = the sum of the actual payments.
- **Not modelled:** capitalization, daily interest, per-term disbursements, RAP or other income-driven plans. On the default case, daily interest adds about $0.98 and per-term disbursement lowers in-school interest by about $95.63.
- **Re-checked today:** the code and `verify.py` agree. Default ($5,500, 1 year, 4 years in school, 6.52%): exact $77.50769, shown **$77.51**, last payment $77.13, total $9,300.82. D4 $288.43, D5 $280.33, D6 $1,466.12.

**Tests that remain conditional:**

| Test | Rests on | If the assumption changes |
|---|---|---|
| D2 | No capitalization (F9 / X1) | Becomes $78.81 a month, $9,457.08 total (in the approved plan) |
| D4, D5, D6 | No capitalization (F9 / X1) | For reference only, not approved values: $290.79, $284.03, $1,676.27 (level payment on principal + in-school interest, rounded up) |
| A0 (spring line only), A5 | Spring aid window ends Sun Jun 13, 2027 (F2, assumed) | Spring weeks, due weeks and A5's balances would be recomputed by the checker first |

They are named CONDITIONAL (D) or "window end assumed, F2" (A5) in the test file. They pass today, so a change in either answer shows up as a failing test, not a silent change. The other tests rest on founder-approved choices rather than open questions: the estimated card minimum (F7) and the $50 utility setup estimate (F6).

**Content review still needed (nothing here blocks the tests; each needs a person who can confirm it):**

| Item | Where | Who | Status |
|---|---|---|---|
| Spring aid-window end date (F2 / X3) | `AID_WINDOWS.spring.end` in `assets/js/calc.js` (Jun 14, 2027, exclusive). It sets spring Quarter Budget's 12 weeks and rent in weeks 2, 6, 11. Fall and winter use UCSC's published aid dates. | UCSC Financial Aid calendar | Assumed |
| Consumer-credit legal wording (X4) | The card-gift sentence in 4 places (credit decision in `index.html`, `college-sim.html`, `slug-college.html`, `slug-life.html`). Card Payoff warnings `c_below`, `c_belowbig`, `c_belowey`, `c_missed` (late fee capped at the minimum due; reported after 30 days, stays up to 7 years). Estimate wording `c_estmin`, `c_min`, `c_goalmin`. Loan note `l_model`. | Consumer-credit reviewer or CPA | Written from the plan's sources, not reviewed |
| Spanish, Korean and Chinese (X5) | `index.html`: 26 new strings (`nextaid`, `b_window`, `b_summer`, `b_legend_away`, `b_due_sr`, `b_legend_due`, `f_/h_budget_term/summer/once/away`, `l_model`, `c_estmin`, `c_belowbig`, `c_belowey`, `c_below`, `c_missed`, `c_goalmin`, `f_/h_rent_after`, `r_year_gap`, `r_awayall`, `r_gaprow`, `r_gap`) and 11 changed (`trail_h`, `trail_given`, `res_ok`, `res_short2`, `b_eyebrow`, `b_all`, `b_spend`, `b_left`, `b_good`, `c_min`, `h_savegoal_weeks`). `assets/paths-i18n.js`: the credit-decision feedback and the "Make it through the quarter" decision (guess question, learn card, scenario, first plan step). | Native speakers | Written by Claude; not reviewed by a native speaker |
| Videos still say 11 weeks | `video/episodes/budget.str.js` (headline, refund line, outro in 4 languages; `n_weeks` in ko and zh), the transcript in `assets/videos-data.js`, and the rendered budget video files. The text, the video and its captions have to change together, so this waits for the planned re-render. | Re-render | Not done |

Other founder items still open: F6 (keep the $50 utility setup estimate?), F8 (show the 124-month payoff time inside the below-minimum warning?) and F9 / X1 above.

### Milestone 1 verification (after the rebase onto `main` @ `149860b`, 20 December 2026)

| Check | Result |
|---|---|
| `node --test tests/*.test.mjs` | 62 tests: 62 pass, 0 fail, 0 todo (was 25 pass, 5 todo). No test removed; all 5 Milestone 0 todos are now real tests (A3, B6, C7, C10, D2). |
| `node tests/smoke.js` | PASSED: 168 route loads (42 routes × 4 languages) |
| `node tests/playtest/ci.js 40` | PASSED: 0 money mismatches, 0 forced lates, daily runs repeatable |
| Same inputs through `main` and this branch (6 calculators, 29 cases, 4 languages) | 80 outputs differ, all in Quarter Budget, Off-Campus Move, Card Payoff and Loan Cost; Paycheck, Savings and the two Off-Campus cases with no months away or gap (9/9, 12/12) are identical (36 outputs) |
| 2,400 random calculator inputs in the page | 0 outputs with NaN, undefined, Infinity or null; no page errors |
| 5,000 random cases through `calc.js` | 0 invariant failures (budget totals = last balance, short week = first negative week, goal ≥ minimum) |
| Screenshots: all 6 calculators at 1366, 820 and 390 px in 4 languages, home demo, decision page | no page errors, no horizontal overflow (`/mnt/project-files/milestone-1/qa/`) |
| Accessibility spot checks | every calculator input labelled, radio groups labelled, results announced in the live region, new chart states named in screen-reader text and the legend |
| Independent values | every A–D expected value matches `verify.py` (exact fractions), written before the code; one plan value corrected (C2, see C) |

**Still conditional or open:** D2, D4–D6 (capitalization, F9/X1); A0/A5 spring end date (F2); es/ko/zh wording (X5); card and card-gift wording review (X4); videos still say 11 weeks (need re-render).

### Baseline before any change (Milestone 0 branch head `157f1c7`, now part of `main`)

| Check | Result |
|---|---|
| `node --test tests/*.test.mjs` | 30 tests: 25 pass, 0 fail, 5 todo |
| `node tests/smoke.js` | PASSED: 168 route loads (42 routes × 4 languages), 43 links |
| `node tests/playtest/ci.js 40` | PASSED: 0 money mismatches, daily runs repeatable |
| GitHub CI "Tests" on `157f1c7` | success |

### Approved formulas and rules (from the plan)

- **Money:** calculator math for A, B and C is done in integer cents. Rounding is stated per value below; nothing is rounded mid-calculation unless stated.
- **A. Quarter Budget:** the period runs from one UCSC aid date to the next (fall Sep 15 to Dec 27, 2026: 104 days, 15 weeks; winter Dec 28 to Mar 21: 84 days, 12 weeks; spring Mar 22 to Jun 13, 2027: 84 days, 12 weeks). Week k covers days 7(k−1) to 7k−1 after the aid date. Rent, phone and family money land in the week holding the 1st of each month (fall weeks 3, 7, 12; winter 1, 6, 10; spring 2, 6, 11). Opening balance = aid + checking − one-time costs − one rent set aside for summer when the lease runs through summer. Each week: on a due week, − rent − phone + family; then, if in town, + job pay − weekly costs. "Short" = the first week whose ending balance is below $0.00 ($0.00 is not short). Weeks away: the last N weeks in fall, the first N in winter and spring. Break-even food + fun per week = (money in − rent − monthly bills − summer rent − one-time) ÷ weeks in town − transport, rounded half up to the cent.
- **B. Off-Campus Move:** total = (rent + utilities + insurance) × lease months + transport × months here + (rent + utilities + insurance) × max(0, months here − lease months). Per month = total ÷ months here, rounded half up to the cent. Away cost = (rent + utilities + insurance) × max(0, lease − months here).
- **C. Card Payoff:** estimated minimum (an educational estimate, not any issuer's formula): new balance N = balance + this month's interest; if N ≤ $25, the minimum is N; otherwise max($25, 1% × N + interest), rounded up to the cent. Three payment states: at or above the minimum; between the interest and the minimum ("below the minimum"); at or below the interest ("doesn't cover the interest"). The goal payment is never below the first month's estimated minimum.
- **D. Loan Cost (educational model, not a servicing calculation):** in-school interest is simple interest by year of borrowing, **not capitalized**; payments go to unpaid interest first, then principal (34 CFR 685.211); one disbursement per year; level monthly payment over the Tiered Standard term, rounded up to the cent so the loan is repaid within the term. **D2 ($77.51) stays conditional** until the no-capitalization reading is verified or approved; if capitalized, the expected values are $78.81 and $9,457.08.
- **E. Card-gift scenes:** 12 CFR 1026.57(c) bars the issuer from offering a tangible item to a student to apply on or near campus. The student does nothing unlawful. Scenes show the rule and the CFPB complaint link; gift rewards are removed.

### Unresolved questions carried into implementation (not silently decided)

| # | Question | What this branch does until answered |
|---|---|---|
| F1 | Refund-window period instead of 11 weeks | Implemented in the calculator; **confirmed by the founder** (20 Dec 2026), so the home demo and other "11 weeks" text were updated too (see "A follow-up"). |
| F2 | Spring window end | Sunday Jun 13, 2027 (assumed); A5 marked conditional |
| F3 | One summer rent set aside per quarter on a 12-month lease | Implemented as a yes/no field, default yes |
| F5 | Optional "rent after your lease" field (B9) | Built as recommended, defaulting to the current rent |
| F6 | $50 utility setup | Kept unchanged, labelled as an estimate |
| F7, F8 | Estimated minimum; 124-month figure in the warning | Implemented as recommended |
| F9 / X1 | Capitalization when repayment starts | $77.51 used; D2 conditional |
| F10, X4, X5 | Card-gift sentence; translations | Implemented as written in the plan; es/ko/zh await native review |
| F11 | Five PRs or one | One PR with one commit per section, so each can be reviewed or reverted alone. (Reason at the time: Milestone 0 was not merged yet, so five separate PRs would each have been stacked on it.) |

*The section entries below (A to E, then the A follow-up) were written as each section was built. Test counts in them are as of that section's commit; the current totals are in "Pre-merge review".*

### A. Quarter Budget: aid date to next aid date

- **Why:** the 11-week tool spread rent over 4.33 weeks a month, so a 12-month lease paid only about 2.54 months of rent per quarter. With $4,500 aid and $1,150 rent it showed $1,716 left; the real answer is short in week 13 (A3).
- **Files and functions:**
  - `assets/js/calc.js`: new `AID_WINDOWS` (2026-27 aid dates) and `budgetWindow(term)` (days, weeks, due weeks from the calendar); `CALC.budget(v)` rewritten in integer cents with the approved weekly order.
  - `index.html`: `budget:TOOL` gets four new fields (which aid payment, lease runs through summer, one-time costs, weeks away); the chart draws one bar per week of the window, underlines due weeks, dims away weeks, and its screen-reader text names due and away weeks. Text changed in 4 languages: `b_eyebrow`, `b_all`, `b_spend`, `b_left`, `b_good`; `b_q11` ("Quarter = 11 weeks") replaced by `b_window`; new `b_summer`, `b_due_sr`, `b_away_sr`, `b_legend_due`, field labels and hints. CSS: the chart's fixed 11 columns now come from the window; due-week and away-week styles; the "$0" axis label no longer wraps.
  - `tests/calc.test.mjs`: tests A0–A12.
- **Rounding:** all money in integer cents; break-even rounded half up to the cent; nothing else is rounded.
- **Changed expected values (from Milestone 0):** defaults: in $3,850 → $4,450, left $1,937.58 → $1,870.00, break-even $321.14 → $269.67, 11 → 15 balances. $800 with no job: short week 5 (unchanged), left −$1,112.42 → −$1,780.00. The Milestone 0 todo ("left < $200") is now A3 with exact values. All values match the plan and `verify.py`, which was written before this code.
- **Unchanged:** existing field defaults and ranges, money formatting, chart look, every other calculator. A share link or saved plan without the new fields opens with their defaults (fall, lease through summer, $0, 0 weeks).
- **Not changed in this commit (later done, see "A follow-up"; founder question F1):** the home-page demo, the decision trail ("11 weeks including finals"), the quarter path's "10-week quarter" quiz and the savings hint ("a quarter is about 11 weeks") still describe 11 weeks.
- **Testing:** `node --test`: 40 tests, 36 pass, 0 fail, 4 todo (the remaining todos belong to B, C, D). Smoke: PASSED (168 loads). Playtest 40: PASSED. Comparison with `main` (same inputs, 4 languages, all six calculators): only Quarter Budget output differs (12 of 116 outputs). Screenshots at 1366, 820 and 390 px in 4 languages: no page errors, no horizontal overflow (`/mnt/project-files/milestone-1/qa/A/`).
- **Remaining risks:** spring end date is assumed (F2, A5 conditional); rent is assumed due on the 1st; the new es/ko/zh text needs native review (X5); 15 bars are narrower on phones (checked at 390 px, readable).

### B. Off-Campus Move: a gap after the lease is never free

- **Why:** when the lease was shorter than the months in Santa Cruz, the tool divided the lease cost by all months here and counted the gap months as $0 (6-month lease, 12 months here: $642.50 a month) and told the student "your lease matches the time you're here".
- **Files and functions:**
  - `assets/js/calc.js` `CALC.rent(v)`: integer cents; gap months priced at (rent after the lease, or the same rent if 0) + utilities + insurance; new outputs `awayMonths`, `awayCost`, `gapMonths`, `gapCost`. `monthly`, `empty`, `moveIn` and the deposit flags keep their Milestone 0 meaning.
  - `index.html` `rent:TOOL`: new field "Rent after your lease ends (0 = same as now)" with hint; new rows "Same months with utilities and insurance" (when months away) and "Housing for the N months after your lease" (when there's a gap); the year row says "including housing after the lease" when there's a gap; a new warning replaces the wrong "your lease matches" message for gaps. 4 languages.
  - `tests/calc.test.mjs`: tests B1–B9 (Milestone 0's three rent tests kept as B1, B6 (was todo) and B7).
- **Rounding:** integer cents; per month rounded half up to the cent.
- **Changed expected values:** none of Milestone 0's passing values changed (B1: 1,285 / 15,330 / 1,703.33 / 3,450 / 2,350). The todo became B6 with exact values ($642.50 → $1,285.00 plus a $7,530 gap).
- **Founder decisions applied:** F5 (the optional field, defaulting to the same rent) and F6 (the $50 utility setup kept unchanged; the test labels it an estimate).
- **Testing:** `node --test`: 46 tests, 43 pass, 0 fail, 3 todo (C and D). Smoke and playtest 40: PASSED. Comparison with `main`: rent outputs differ only where the plan allows: cases with months away gain the new utilities-and-insurance row (defaults, 10/9, deposit case), and the gap cases (9/12, 6/12) show the corrected cost; 9/9 and 12/12 are identical. Screenshots in 4 languages at 1366, 820 and 390 px: no errors, no overflow (`/mnt/project-files/milestone-1/qa/B/`).
- **Remaining risks:** the gap is priced at the student's current utilities and insurance; real short-term housing (sublets, hotels) can cost more, which is why the field exists. es/ko/zh text awaits native review.

### C. Card Payoff: estimated minimum, payment states, goal floor

- **Why:** the tool accepted a payment below any real minimum as a normal plan ($25 on $1,200 at 22.5% showed a payoff time), computed the minimum-only line from the balance before interest, and could suggest a goal payment below the minimum ($3.62 a month on $100 at 36%).
- **Files and functions:**
  - `assets/js/calc.js` `CALC.cardpayoff(v)`: `estMin` (the approved estimate, rounded up to the cent), `state` ('ok' / 'below' / 'interest'), `belowMinimum`, `coversInterest`, `minFirst`, `goalRaw`, and `goalPay` floored at the first month's estimated minimum. The minimum-only run pays `estMin` each month.
  - `index.html` `cardpayoff:TOOL`: every result shows "Estimated minimum this month" with how it's estimated and that the statement shows the real minimum; "Minimum only" is now "Estimated minimum only"; a below-minimum payment gets a warning (missed payment, late fee capped at the minimum due, reported after 30 days for up to 7 years) with the payoff time only inside the warning (F8); a payment that doesn't cover the interest also says it's below the minimum; a floored goal explains why. 4 languages.
  - `tests/calc.test.mjs`: tests C1–C14 (Milestone 0's five card tests kept as C1/C2/C11, C14, C12, and the two todos as C7 and C10).
- **Rounding:** each month's estimated minimum and the goal payment are rounded up to the cent. Interest inside the month-by-month loops stays unrounded, as in Milestone 0 (integer-cent interest would change the approved C1 values; not done).
- **Correction to the approved plan (disclosed, not silent):** the plan's C2 value, 89 months / **$1,159.61**, came from the plan checker's loop, which paid the minimum *without* rounding it up to the cent each month. The approved rule rounds it up. Re-running the independent checker with the rule applied (exact fractions, new block at the end of `verify.py`) gives 89 months / **$1,159.28**, which is what the code produces. The month count is unchanged. The same fix moves the $3,000 at 24% minimum-only interest from $4,801.71 to $4,800.41 (not an acceptance test).
- **Changed expected values from Milestone 0:** minimum-only 88 months / $1,138.36 → 89 / $1,159.28. Everything else in the Milestone 0 card tests is unchanged (45 months, $580.16, $112.61, 12 months, never at $20, 0% case).
- **Testing:** `node --test`: 52 tests, 51 pass, 0 fail, 1 todo (D). Smoke and playtest 40: PASSED. Comparison with `main`: every Card Payoff result differs because each now shows the estimated minimum (allowed); Quarter Budget and Off-Campus Move differ as before; Loan Cost, Paycheck and Savings are identical. Screenshots (`/mnt/project-files/milestone-1/qa/C/`): no errors or overflow in 4 languages at 1366, 820 and 390 px.
- **Remaining risks:** real minimums vary by issuer (stated on the page); the warning's legal points need the consumer-credit reviewer (X4); es/ko/zh await native review.

### D. Loan Cost: a payment that actually repays the loan (educational model)

- **Why:** `loanPay`'s bisection ceiling was below the real answer whenever there was in-school interest, so it returned a payment that doesn't repay the loan (default $75.46, which leaves $336.19 after 120 months).
- **Files and functions:**
  - `assets/js/calc.js`: `loanPay` now searches between pmt(principal) and pmt(principal + in-school interest) and returns the exact level payment; new `loanSchedule` (pays the rounded payment, interest first, last payment smaller); `CALC.loancost` returns `exact`, `m` (rounded up to the cent), `total` (what paying `m` really costs), `last`, `payments`, `left`. The model comment states it is educational, not a servicing calculation.
  - `index.html` `loancost:TOOL`: the monthly payment shows cents ($77.51); a new note in 4 languages says it's an estimate, not the servicer's bill, and names the assumptions (one disbursement a year, in-school interest not added to the balance when repayment starts, interest paid first, monthly not daily interest).
  - `tests/calc.test.mjs`: tests D1–D9.
- **Rounding:** the payment is rounded up to the cent so the loan is repaid within the term; totals are the sum of the actual payments.
- **Conditional (founder question F9 / expert question X1):** D2, D4, D5 and D6 assume **no capitalization** when repayment starts. They are labelled CONDITIONAL in the test names and don't count toward acceptance until the reading is verified or approved. If capitalization applies, the default becomes $78.81 a month and $9,457.08 total, with the same code path.
- **Changed expected values from Milestone 0:** the todo became D2 ($75.46 → $77.51). Milestone 0's check "total = m × 120" is replaced by "total = 119 × m + last payment", because the last payment is now smaller (on the default, $77.51 × 120 would be $9,301.20; the real total is $9,300.82; `main` showed $9,055 from the too-small $75.46). Fee, cash received, in-school interest, term tiers, the subsidized and no-school cases are unchanged.
- **Testing:** `node --test`: 56 tests, 56 pass, 0 fail, 0 todo. Smoke and playtest 40: PASSED. Comparison with `main`: every Loan Cost result differs (the new note on every case; payment and totals when there is in-school interest); Paycheck and Savings are identical. Screenshots (`/mnt/project-files/milestone-1/qa/D/`): no errors or overflow, 4 languages, 3 widths.
- **Remaining risks:** daily interest and per-term disbursements differ from the model (about +$0.98 and about $95.63 of in-school interest on the default, stated as model differences); RAP is mentioned but not modeled.

### E. Campus card-gift scenes: the rule, no gift reward

- **Why:** four scenes showed a card issuer offering a gift (hoodie, T-shirt) for applying on campus, which 12 CFR 1026.57(c) prohibits, and two games rewarded the student for taking it (+2 social, +1 happiness). The issuer's conduct is what's prohibited; the student does nothing unlawful by applying, so the card, its limit and the APR lesson stay.
- **Exact sentence (approved in the plan):** "Card companies aren't allowed to offer you a gift for applying on or near campus. That's federal law (the Credit CARD Act). If you see it, you can report it to the CFPB." The decision page links the last words to https://www.consumerfinance.gov/complaint/; the games (which print plain text) add "(consumerfinance.gov/complaint)".
- **Files:**
  - `index.html` credit decision: the "hoodie card" feedback now leads with the rule and the complaint link, then keeps the APR point. `assets/paths-i18n.js`: the same in Spanish, Korean and Chinese (file rewritten by a script that checks the JSON round-trips unchanged; only those three strings differ).
  - `college-sim.html` Workshop week: the rule in the intro and in both outcomes; "Apply and take the hoodie" → "Apply for the card"; `fx:{social:2}` → `fx:{}`; "and a new hoodie" removed; the $500 card still opens.
  - `slug-college.html` card table: the rule in the scene and both outcomes; `fx({happy:1})` removed; "free shirt" removed from the choice and outcome; `C.card=true`, the $1,500 limit and `teach("apr")` unchanged.
  - `slug-life.html` card table: the rule in the scene and both outcomes; $2,000 limit unchanged.
  - New `tests/scenes.test.mjs`: E1–E6 (source checks, label "check").
- **Testing:** `node --test`: 62 tests, 62 pass, 0 fail, 0 todo. Smoke: PASSED. Playtest 40: PASSED (0 errors, daily runs repeatable). The decision page renders the rule and the working link in all four languages after picking the risky option (`/mnt/project-files/milestone-1/qa/E/`); college-sim, slug-college, slug-life and on-hold load with no page errors.
- **Remaining risks:** the games are English-only, so the rule is English there; removing +2 social / +1 happiness shifts those scores slightly; the wording awaits the consumer-credit reviewer (X4) and native review of the translations (X5).

### A follow-up. Quarter-length text and the home demo (founder confirmed F1)

- **Why:** the founder confirmed the aid-date-to-aid-date period (decision card, 20 Dec 2026, 12:18 AM PT: "Confirm, update those too"). Without this, the home page said 11 weeks while the calculator said 15.
- **Changes (`index.html`, `assets/paths-i18n.js`, all 4 languages):**
  - Home demo (`bindHome`): 15 weeks from `budgetWindow('fall')`, last tick "Next aid" (just the number on phones, so labels don't collide); headline "Will it last until the next one?"; the given line names Sep 15 to Dec 28, 15 weeks including finals and winter break; results say "your next aid payment". The demo's own math is unchanged ($2,200 ÷ weeks); at $240 a week it still runs out in week 10, and break-even is now $147 a week (was $200 over 11).
  - Decisions-by-year card: "11 weeks one aid payment has to cover" → "15 weeks fall aid has to cover, Sep 15 to Dec 27" (from `budgetWindow`).
  - "Make it through the quarter" decision: the guess question now uses the real fall window (answer $1,800 ÷ 15 = $120, was "$1,800 ÷ 11 ≈ $164" with a "10-week quarter" question); the learn card, the week-6 scenario (now week 10 of 15, five weeks to go, so the numbers still add up) and the first plan step divide by the weeks until the next aid payment.
  - Savings Goal hint: "Fall aid has to last 15 weeks; winter and spring aid, 12 each."
- **Not changed:** the videos and their transcripts (`assets/videos-data.js`, `video/episodes/budget.str.js`) still say 11 weeks; changing their text without re-rendering would make captions disagree with the video. Listed as a follow-up with the planned video re-render.
- **Also:** the budget chart legend says "Faded bars are weeks you're away" when there are weeks away (4 languages), so away weeks aren't shown by shade alone.
- **Testing:** 62/62 tests, smoke and playtest 40 PASSED. Home demo checked at 1366, 820 and 390 px in 4 languages, two slider values each: no errors, no overflow (`/mnt/project-files/milestone-1/qa/A2/`).

---

## Milestone 0 corrections after the independent review (20 December 2026)

*Written before PR #15 was merged; "`main` is untouched" below describes that time. PR #15 has since been merged into `main` as `149860b`.*

**Why:** an independent review of PR #15 (`/mnt/project-files/milestone-0/independent-review.md`, project files) found two problems. The founder approved fixing both on the same branch (founder message, 19 Dec 2026, 11:09 PM PT):
- **M-1:** D1 didn't fix daily runs for real players.
- **M-2:** D3 overstated how independent the tests' expected values were.

The Loan Cost bug is still **not fixed**, as instructed. Nothing in `index.html` or `assets/js/calc.js` changed in this round, and `main` is untouched.

### C1. Seed the autopilot midterm roll where every path meets (fixes review M-1)

- **Problem (verified):** D1 only seeded one route to the autopilot grade: `nextMonth()` auto-grading a skipped midterm. That's the route the CI bot takes, but a real player can't reach it, because the midterm sheet opens first (`campus-life.js:83`).
  - The route players actually use is the "Take it on autopilot" button (`campus-life.js:77` after this change; `:73` before). It called `gradeExam(null,true)` outside the daily seed.
  - With the same seed and the same choices, 3 runs through the button gave 3 different GPAs: 2.482, 2.473 and 2.624.
  - So D1's claim that the daily-run promise was restored was **wrong** for players.
- **Change:** the seed now applies inside `gradeExam` itself, the one shared function behind the button, Next month and `LIFE.grade`. The new line is `gradeExam=(window.scSeeded||(f=>f))(gradeExam);`, right after the function. D1's `nextMonth` wrapper went back to its original form, since `gradeExam` now covers that path too. Only the comment on `phase3.js`'s `window.scSeeded` line changed.
- **Normal (non-daily) play:** unaffected. `seeded()` (`phase3.js:22`) calls the function unchanged when there's no daily seed. The new test below also proves this directly.
- **New test, `tests/playtest/ci.js`.** The daily check plays the same seeded run twice, two ways:
  - **"next":** skipping each midterm, so Next month auto-grades it.
  - **"button":** opening the midterm sheet with `render()` and clicking the real "Take it on autopilot" `<button>` in the page, the way a player does. That's 12 clicks per run.
  - Both pairs must match exactly on score, cash, GPA to 4 decimals, every midterm's right-answer count and the events seen.
  - A **normal** run that also clicks the button must leave the daily seed counter untouched and `Math.random` native.
- **The test fails on the old code:**

| Code | "next" path | "button" path |
|---|---|---|
| `main` | not repeatable (3 of 3 runs) | not repeatable (3 of 3 runs) |
| D1 (`f4f8ca6`) | repeatable | **not repeatable (3 of 3 runs)** |
| This branch | repeatable | **repeatable (20 of 20 runs)** |

- **Files:** `assets/college-shop/campus-life.js` (+4 lines including a comment; the D1 `nextMonth` line restored), `assets/college-shop/phase3.js` (comment only), `tests/playtest/ci.js` (daily check rewritten, normal-play check added).
- **Remaining risk:** daily runs are now repeatable for the midterm autopilot and for everything inside the five seeded functions. **Other click handlers that roll dice outside those functions can still differ between players in a daily run.** For example, adding a roommate calls `pick()` (`campus-life.js:226`). That predates Milestone 0, isn't fixed here and isn't covered by a test. So daily repeatability is **fixed for the midterm, not for every possible action**.

### C2. Honest labels on the calculator tests, plus the missing gig federal-tax test (fixes review M-2)

- **Problem (verified):** D3 and the header of `tests/calc.test.mjs` said every expected value came from a hand calculation or an independent formula. In fact several values had been read off the code's output (card interest, budget totals, gig set-aside), and a few assertions just re-typed the code's formula.
- **Change:**
  - Every value assertion now goes through one of three labelled helpers, and the label appears in any failure message:
    - **`hand(…)`:** worked out by hand from an official rule, a textbook formula or the calculator's stated rule, with the arithmetic in the comment. **60 assertions.** Values that had been read off the code were redone by hand (and in a separate Python script) before being labelled `hand`. For example: budget left = 3,850 − 11 × 173.857 = 1,937.58; break-even = (3,850 − 60 × 11 ÷ 4.33) ÷ 11 − 15 = 321.14; part-year refund = 1,195.38 + 410.98 = 1,606.36. Re-typed formulas became plain numbers with their arithmetic.
    - **`snapshot(…)`:** taken from the code's output and **not** independently re-derived. **5 assertions**, all in the card-payoff test: months and interest for "your payment" and "minimum only", plus months for the goal payment. They're 45–88-month loops. The audit's finance review got the same 45 months / $580 from its own script, but the exact cents come from the code.
    - **`check(…)`:** consistency between two outputs. **3 assertions.**
  - The header says plainly that a `hand` value proves the code does its rule's arithmetic correctly, **not** that the rule is right. Quarter Budget's rent rule is the example.
  - **New test, gig income above the standard deduction (the QBI branch, `assets/js/calc.js:69`)**, worked out by hand for $30/h × 30 h × 52 weeks:

| Item | Working | Result |
|---|---|---|
| Self-employment tax | 46,800 × 92.35% × 15.3% | 6,612.63 |
| Adjusted income | 46,800 − 6,612.63 ÷ 2 | 43,493.69 |
| Taxable before the QBI deduction | 43,493.69 − 16,600 | 26,893.69 |
| QBI deduction | 20% × min(43,493.69, 26,893.69) | 5,378.74 |
| Federal tax | 1,280 + (21,514.95 − 12,800) × 12% | **2,325.79** |
| California tax (no QBI deduction) | taxable 37,593.69, after the 158 credit | **688.05** |
| Set-aside every 2 weeks | | **370.25** |

The code matches all of these.

  - All useful regression tests are kept. None was removed.
- **Files:** `tests/calc.test.mjs` (relabelled, gig QBI test added), `docs/decision-log.md` (this entry; D1 and D3 corrected in place, below).
- **Remaining risk:** the 5 snapshots still only catch changes. Hand-deriving the card loops (or checking them against a published payoff table) is follow-up work.

### Verification of this round (all on this branch)

| Check | Result |
|---|---|
| `node --test tests/*.test.mjs` | **30 tests: 25 pass, 5 todo, 0 fail**, exit 0 (5 runs in a row, same result) |
| `node tests/smoke.js` | **PASSED**: 168 route loads (42 routes × 4 languages), 43 distinct links (5 runs in a row) |
| `node tests/playtest/ci.js 40`: 40 normal runs, plus daily "next" ×2, daily "button" ×2 and a normal-play check | **PASSED 25 of 25 runs** (20 in a row, then 5 more with the full suite). Money mismatches 0, forced lates 0, daily repeatable true (next: true; autopilot button: true, 12 clicks), normal play untouched true. |
| Standalone daily check (3 runs per path, same seed) | next: 3 identical (score 46, GPA 2.602); autopilot: 3 identical (score 46, GPA 2.602) |
| Calculator extraction unchanged | `index.html` and `assets/js/calc.js` unchanged since `f4f8ca6`. The differential test against `main` was re-run: **0 differences in 9,800 comparisons**, no page errors. |

---

## Milestone 0: test safety net (20 December 2026)

**Status now (updated 20 Dec 2026):** merged into `main` as `149860b` (PR #15, 11:38 AM PT, founder approved) and deployed. The rest of this entry was written before the merge and describes the branch as it was then.
**Branch / PR:** `claude/milestone-0-safety-net`, based on `main` @ `49f68c9` (the deployed commit at the time). Not merged or deployed at the time of writing.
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

> **Corrected by C1 above.** This change only fixed the path the CI bot takes. Players using "Take it on autopilot" still got different results, so the daily-run claim below was wrong when first written. C1 replaced this approach.

- **Reason:** with the same daily seed and the same choices, a run gave a different GPA. That made CI fail at random. (First written as "breaks the 'everyone gets the same daily run' promise". That was true, but D1 alone didn't restore the promise; see C1.)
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
> **Corrected by C2 above.** As first written, this said every expected value was independent. Several were read off the code. Every assertion is now labelled `hand`, `snapshot` or `check`, and the counts below are from the first version.

- **Change:** 29 tests run with Node's built-in runner (`node --test tests/*.test.mjs`), with no packages. Most expected values were hand calculations or independent formulas, but some were snapshots of the code's output (see C2). They cover the official figures, the federal and California tax helpers, `pmt`, Tiered Standard terms, and every calculator's main and edge cases.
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
