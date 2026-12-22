# Slugonomics audit, December 2026: start here

Audit of the live site (`main` @ `49f68c9`, the commit GitHub Pages last deployed) done on 20 December 2026. **No production code was changed.** These documents are the only additions.

| Deliverable | File |
|---|---|
| 1. Technical audit | [01-technical-audit.md](01-technical-audit.md) |
| 2. Website functionality audit | [02-functionality-audit.md](02-functionality-audit.md) |
| 3. Product improvement roadmap | [03-roadmap.md](03-roadmap.md) |
| 4. Development plan | [04-development-plan.md](04-development-plan.md) |
| 5. Future backend requirements | [05-backend-requirements.md](05-backend-requirements.md) |
| Evidence: QA test report (bugs B-01 to B-24) | [evidence/qa-report.md](evidence/qa-report.md) |
| Evidence: frontend code review | [evidence/frontend-report.md](evidence/frontend-report.md) |
| Evidence: financial accuracy review | [evidence/finance-report.md](evidence/finance-report.md) |

The evidence reports mention scratch paths under `/tmp/audit/`. The test scripts and screenshots were copied to the project's shared files (`audit-2026-12/`). They aren't in this repo.

## How the audit was done

The work was split into three parallel specialist reviews: QA, frontend engineering and financial education. The lead developer did the product and UX review, resolved conflicting findings and wrote these deliverables.

- **QA:** 48 routes at 3 widths, every calculator input, 4 decisions end to end, a smoke run of every game, axe accessibility checks, link crawl and page weight.
- **Frontend:** a review of the code and structure, storage keys, security probes (XSS injection through full game runs), duplication analysis and performance under CPU throttling.
- **Finance:** every calculator formula re-derived in independent scripts, and every headline figure checked against its official source (studentaid.gov, IRS, FTB, DIR, EDD, UCSC and others).

**One conflict was resolved.** The frontend review found the CI playtest passing, and QA found it failing. The lead re-ran it on `main` and it failed. GitHub's CI passed it on PR #11, so the test is **flaky**, not permanently broken.

**What we could not verify:** the live host (blocked from the sandbox, but it's the same commit), 49 external links, real iPhones or Safari, screen readers, and five of the six On Hold calls.

## Executive summary

Slugonomics is further along than "partially completed" suggests. It's a static, dependency-free site with:

- 6 calculators, 6 decision walkthroughs, a checkup, 36 videos in 4 languages, Campus help that's refreshed daily, and 4 games.
- Full Spanish, Korean and Chinese on the main site.
- A Sources page tying every figure to an official link. **Every headline figure we checked was correct.**
- No console errors anywhere, and no layout overflow from 320 px to 1366 px.

The weaknesses are concentrated, not spread out:

1. **Two calculators give wrong answers in common cases.** The Quarter Budget, the site's signature tool, undercounts rent for off-campus students: it shows $1,716 left when the realistic answer is about $37. Off-Campus Move calls a short lease "a match".
2. **Nothing tests the numbers.** A finance site has zero calculator tests, and its one CI test is flaky.
3. **Accessibility basics are missing.** No video captions or transcripts, no skip link or focus handling, and the same page title on every route.
4. **Teaching gaps:** students already in card debt get routed to "get your first card"; taxable grant income isn't covered; and the games use stale figures and a tax model that contradicts the main site. A scene in every game normalizes a practice that's illegal near campus (card-signup gifts).
5. **Engineering debt that will slow every future change:** a 363 KB `index.html`, Slug College built from patch layers, Slug Life duplicating Slug College, five design systems, and 491 MB of video in git history.
6. **No usage data.** Analytics are wired up but off, so no priority (including this roadmap) is backed by real student behaviour yet.

No backend is needed for anything in the first four milestones.

## The five most important improvements

1. **Fix the wrong answers:** Quarter Budget rent, the Off-Campus Move lease gap, card minimum warnings, and the campus card-gift lesson. (Roadmap C1, C2, C3, C5)
2. **Add a test safety net:** move the calculator math into one file with golden tests, fix the flaky CI and run CI on every PR. (C4)
3. **Add captions and transcripts for all 36 videos, plus the basic accessibility fixes.** The timed text already exists. (H1, H4)
4. **Turn on privacy-friendly analytics** so we learn what students actually use. (H6)
5. **Organize by student need:** topic hubs that gather the decision, calculator, video, game scene and campus office for each topic, plus a "carrying a card balance" decision. (H8, H2)

## Recommended first development task

**Milestone 0, the safety net** ([04-development-plan.md](04-development-plan.md)):

1. Seed the random grades so CI passes every time.
2. Move the figures and calculator math out of `index.html` into `assets/js/calc.js`, with no behaviour change.
3. Add `node --test` golden cases for all 6 calculators and a route smoke test.
4. Run CI on every PR.

It changes nothing students see, it unblocks every later fix, and it's low risk. Then Milestone 1 fixes the wrong answers under test.

## Estimated implementation complexity

| Milestone | Effort (one developer) | Backend |
|---|---|---|
| M0 Safety net | 2–3 days | No |
| M1 Correct answers | 3–4 days | No |
| M2 Accessibility and polish | 3–4 days | No |
| M3 Analytics | 1 day + founder setup | Free third-party |
| M4 Topic hubs, debt decision, plan export | 1–2 weeks | No |
| M5 Content expansion | Ongoing, gated by expert review | No |
| M6 Maintainability (videos out of git, split index, fold patches) | ~2 weeks | No |
| M7 Accounts and sync | 2–4 weeks when funded | Yes |

## Questions requiring founder approval

1. **Go-ahead for M0 and M1?** These are the first code changes. They'd go to a branch and a preview first, and nothing merges without your OK.
2. **Analytics:** will you create the GoatCounter account (free, about 2 minutes) so we can switch on page counts? The Privacy Policy already allows it.
3. **Navigation:** may we build a *preview* of topic hubs (Aid & loans, Credit & cards, Jobs & taxes, Housing, Everyday budget) that would eventually replace the format-based nav?
4. **Slug Life:** retire it into Slug College (keeping "play with your real numbers"), or keep both and share code?
5. **Credits and copyright:** PR #10 has merge conflicts. Should LICENSE, README and the copyright lines say "Sungjun Lee & Dutch Turner" too, or stay "Sungjun (Sunny) Lee" as legal owner? Close or redo PR #10?
6. **Videos:** OK to move mp4s out of git into GitHub Release assets? Separately, should we purge them from git history? That rewrites history, so open PRs would need redoing.
7. **Expert review:** can you get time with the UCSC Financial Aid / Payroll office and a CPA or VITA volunteer? There are 11 specific questions in the finance report, and the tax content (M1) shouldn't launch without them.
8. **PR #2 (v2 redesign draft):** you said it was worse than the current site. OK to close it?
9. **Custom domain:** buy one (about $12/yr)? It makes the site look more credible and stops it sharing browser storage with other `github.io` projects.

## Handover notes for the next person

- **Live site:** <https://sunny10211.github.io/Slugonomics/> deploys automatically from `main`. Never push straight to `main`: use a branch, a PR and a founder preview.
- **Project rules:** these live in the repo README and the project's "slugonomics" skill: figures with sources, 4 languages, privacy promises, and the credit rule "Sungjun Lee & Dutch Turner".
- **Run locally:** run `python3 -m http.server` in the repo root, then open `http://localhost:8000/`. Playtest: `node tests/playtest/ci.js 40` (needs Playwright).
- **Where things are:**
  - Figures: the "official figures" block near `index.html:1400`, plus the `SRC` table for the Sources page.
  - Calculators: `TOOLS` near `index.html:1515`.
  - Decisions: `PATHS` near `index.html:1707`, with translations in `assets/paths-i18n.js`.
  - Router: `render()` at the end of `index.html`.
- **Open PRs:** #10 (credits, has conflicts) and #2 (v2 draft).
