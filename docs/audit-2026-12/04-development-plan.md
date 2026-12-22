# Deliverable 4: Development plan

How we'll work: each milestone happens on its own branch and pull request. The founder sees a preview before anything merges, because merging to `main` deploys to the live site immediately. Nothing ships without the tests listed for it. Two people (or agents) never edit the same file in parallel. `index.html` and `slug-college.html` are single-owner files during a milestone.

## Milestone 0: Safety net (first task, about 2–3 days)

**Goal:** make it safe to change the numbers.

1. Seed the random grades in `assets/college-shop/exams.js` (use the game's seeded RNG when a daily seed is set), so `tests/playtest/ci.js` passes every time.
2. Move the "official figures" block and every `TOOLS[*].calc` out of `index.html` into `assets/js/calc.js`. This is a plain script that sets `window.CALC`, so the behaviour stays the same and nothing needs bundling.
3. Add `tests/calc.test.mjs` (Node's built-in `node --test`, no new dependency) with golden cases for all 6 tools. These include today's known-wrong cases, marked as expected failures, so the fixes in M1 flip them to passing.
4. Add `tests/smoke.js` (Playwright, the same pattern as `ci.js`): every index route in 4 languages renders with no page errors, and no internal link lands on Home by mistake.
5. Change the workflow to run on every PR.

**Tests:** all of the above green 5 times in a row. A visual diff of every calculator at 390 and 1366 px, before and after, shows no changes.
**Risk:** low. It's a cut-and-paste refactor guarded by tests.

## Milestone 1: Correct answers (about 3–4 days, depends on M0)

- C1 Quarter Budget rent months and one-time costs, plus the home demo and quarter decision text.
- C2 Off-Campus Move lease gap.
- C3 Card payoff minimum warning and goal floor.
- C5 Campus card-gift lesson in Decisions and all 3 games.
- T2 checkup routing (a temporary route to Campus help "debt" until H2 exists), plus wording fixes T4, T6 and T7.
- H3 (part 1): point the game constants at `calc.js` figures. Fix the Slug College flat tax and the instant credit reporting.

**Tests:** new golden cases pass. The playtest stays green, and its average score is re-checked so the balance doesn't drift by more than ±3 points. The finance specialist re-runs the scripts in the finance report. Every changed English string has its es, ko and zh versions updated.
**Founder gate:** preview link, then approval, then merge.

## Milestone 2: Accessible and polished (about 3–4 days, after M1, because both milestones edit `index.html`)

- H1 captions and transcripts. This adds a `captions` step to `video/site-data.mjs` that writes `.vtt` files from `video/vo/*.json` without re-rendering any video.
- H4 skip link, focus, titles, game `lang`, menu Escape, tap targets.
- M9 batch of small bugs (B-07 to B-24, `#constructor`).
- H5 credits (after the founder answers Q5).

**Tests:** axe passes on every route with no serious or critical issues. A keyboard-only walkthrough of one decision and one calculator. A VoiceOver check on an iPhone by a founder (we can't do it here). The smoke test passes.

## Milestone 3: Measure (about 1 day of dev, plus founder setup)

- H6 GoatCounter on (founder creates the account; we add the code and a few named events).
- Confirm the Privacy Policy text already covers it. It does for page counts; check again for any custom events.

**Tests:** no requests leave the site before the GoatCounter script loads. GPC/DNT turns counting off. Page counts show up in the dashboard.

## Milestone 4: Find things faster (about 1–2 weeks, depends on M2 and the founder approving the preview)

- H8 topic hubs: build a clickable preview first (no changes to `main`) and test it on 5 real students if possible. Then implement.
- H2 "I'm carrying a card balance" decision, and fix the checkup routing for real.
- M8 My plan: print/PDF, .ics reminders, email-to-self.

**Tests:** route smoke test with the new hubs. Every old URL (`#aid`, `#budget` and so on) still works, because students and partners already share them.

## Milestone 5: Content expansion (ongoing, depends on expert review)

- M1 taxes as a student (CPA review first), M2 summer payroll toggle (UCSC payroll confirmation first), M3 missing topics in priority order.

**Tests:** every new figure gets a row on the Sources page with its period and an official link (the project's existing rule).

## Milestone 6: Maintainability (about 2 weeks, can interleave with M5)

- H7 move videos to Release assets.
- M6 split `index.html`, then M7 drop `'unsafe-inline'`.
- M4 fold the Slug College patch layers.
- M5 Slug Life decision.
- M10 shared tokens.
- Add ESLint and a root `.gitignore`. Pin the Worker dependencies.

**Tests:** the whole suite plus playtest after every fold. Compare page weight before and after.

## Milestone 7: Backend groundwork (only when funded, see Deliverable 5)

- Thin storage adapter `assets/store.js` with a key registry. This step **needs no backend** and can happen earlier, during M6.
- Harden the Firestore rules and CSV, then (optionally) turn on anonymous results.
- Harden the Worker, then (optionally) turn on On Hold live mode behind a spend cap.

## Testing standards for every PR

1. `node --test tests/` (calculators) and `node tests/smoke.js` (routes, links, errors) pass.
2. `node tests/playtest/ci.js 40` passes when any Slug College file changes.
3. Screenshots at 390 and 1366 px of every changed page, attached to the PR.
4. Changed copy updated in all 4 languages. Changed figures updated on the Sources page.
5. The founder approves a preview before merge. Never push straight to `main`.

## Rough timeline (one developer, part time)

| Weeks | Milestones |
|---|---|
| 1 | M0, M1 |
| 2 | M2, M3 |
| 3–4 | M4 |
| 5+ | M5 and M6 interleaved, M7 when funded |
