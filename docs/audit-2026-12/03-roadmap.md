# Deliverable 3: Product improvement roadmap

Each item lists the problem, the proposed solution, what students gain, the complexity (S = under a day, M = a few days, L = a week or more), what it depends on, and whether it needs a backend. IDs refer to [02-functionality-audit.md](02-functionality-audit.md) and the evidence reports.

## Critical fixes

These are things that are wrong today or would cause harm, and they are cheap to fix.

| # | Problem | Solution | Student benefit | Cx | Depends on | Backend? |
|---|---|---|---|---|---|---|
| C1 | **Quarter Budget tells off-campus students they'll have money left when they won't** (B1). On realistic inputs it shows $1,716 left instead of about $37. This is the site's core promise ("will it last until finals?") giving a wrong answer. | Add a "months of rent this refund must cover" input (default 4 off campus, 0 if housing is in aid) and a "one-time costs this quarter" field (books, parking). Also update the home demo and the quarter decision text. | Students see the real shortfall before week 8 instead of after it. | S | Calculator tests (C4) recommended first | No |
| C2 | **Off-Campus Move says "your lease matches" when it doesn't** (B-02). | Handle lease < months in town: show the gap months as needing a second lease or housing, and never show a cost below the rent. | Avoids a false "good deal" message on a lease decision. | S | — | No |
| C3 | **Card payoff accepts below-minimum payments as a plan** (C1, C2). | Compute the issuer-style minimum, warn below it ("this counts as a missed payment: late fee, and reported after 30 days"), and floor the goal payment at the minimum. | Teaches the one rule that keeps students out of collections. | S | — | No |
| C4 | **No tests guard the numbers on a finance site**, and the one CI test is flaky (B-01). | (a) Seed the RNG in `exams.js` so CI is green. (b) Move the official figures and `TOOLS[*].calc` into `assets/js/calc.js` with no behaviour change, and add `node --test` golden cases for every tool. (c) Run CI on every PR. | Indirect: stops future wrong answers from shipping. | M | — | No |
| C5 | **Illegal campus card-gift scene shown as normal** (T1) in Decisions and all 3 games. | Keep the scene but add the lesson: "Card companies can't offer you gifts to apply on or near campus. You can report it to the CFPB." | Turns a misleading scene into a teachable consumer-rights moment. | S | — | No |

## High-priority improvements

| # | Problem | Solution | Student benefit | Cx | Depends on | Backend? |
|---|---|---|---|---|---|---|
| H1 | **No captions or transcripts on 36 videos** (B-06). This fails WCAG and excludes Deaf and hard-of-hearing students, and anyone watching on mute. | Generate WebVTT from the existing timed narration in `video/vo/*.json`. Add `<track>` elements and a "Show transcript" toggle. | Videos become usable on mute, in class or in the library, and with screen readers. Also helps SEO. | S–M | — | No |
| H2 | **Students in card debt get sent to "first card"** (T2), and there's no debt-payoff content. | Add a 7th decision, "I'm carrying a card balance": avalanche vs snowball, hardship plans, balance-transfer fees. It reuses the Card Payoff tool. Fix the checkup routing. | Covers one of the most common real student money problems. | M | C3 | No |
| H3 | **Games contradict the main site** with stale figures, a flat 8% tax and instant credit reporting. | Point every game's constants at one shared `figures.js` (the same file C4 creates). Fix the Slug College tax model and late-payment timing. | Students learn one consistent set of rules. | M | C4 | No |
| H4 | **Accessibility basics** (B-03, B-04, B-05, B-11, B-12, B-21). | Skip link, focus on `<h1>` after each route change, a title per route, `lang` on the games, Escape closing the menu, 44 px tap targets. | Works with keyboards, screen readers and small phones. Expected for a UC-facing product. | S | — | No |
| H5 | **Credits break the two-founder rule** in 6 places. PR #10 has merge conflicts. | Rebase or redo PR #10 on main and include README and LICENSE (founder decision on copyright wording). | Accurate credit (founder requirement). | S | Founder answer Q5 | No |
| H6 | **No usage data at all.** We can't tell which features students use, and the investor plan depends on proof. | Turn on GoatCounter (free, no cookies, already wired up and already covered by the Privacy Policy) after creating the account. Optionally add a handful of custom events (checkup done, decision done, calculator saved). | Lets us build what students actually use. | S | Founder creates account (Q2) | No (third-party, free) |
| H7 | **Video files are inflating the repo** (491 MB of history, +210 MB per re-render). | Freeze full re-renders now. Move mp4s to GitHub Release assets (free, no new infrastructure) and keep only posters in git. Optionally purge the history (needs care because it rewrites history). | Indirect: keeps the site deployable and the repo cloneable for new contributors. | M | Founder OK (Q6) | No |
| H8 | **Navigation is organized by format, not need** (Product). Seven sections mean students have to know whether they want a "decision", a "calculator" or a "video". | Keep the pages, but add a **topic hub** layer: Aid & loans · Credit & cards · Jobs & taxes · Housing · Everyday budget. Each hub collects the decision, tool, video, game scene and campus office for that topic. The checkup result lands on a hub. Nav could become Topics · Simulators · Campus help · My plan. Prototype and preview before changing anything live. | Students find "everything about my lease" in one click. This is the biggest navigation improvement available. | M–L | H4. Founder preview approval (Q3) | No |

## Medium-priority improvements

| # | Problem | Solution | Student benefit | Cx | Depends on | Backend? |
|---|---|---|---|---|---|---|
| M1 | **Missing the tax topic students most often get wrong:** taxable grants, 1098-T, AOTC, CalEITC. | A "Taxes as a student" decision and an extended Paycheck tool with a "grant money used for rent and food" input. **Needs CPA review before launch.** | Prevents surprise tax bills and unclaimed credits worth up to $2,500. | M | Expert review (Q7) | No |
| M2 | **Campus-job payroll taxes in summer** are not modelled. | Add an "enrolled at least half-time?" toggle to Paycheck (7.5% DCP + 1.45% Medicare when no). | Correct summer paychecks. | S | UCSC payroll confirmation | No |
| M3 | **Missing topics:** international (F-1) students, health insurance (SHIP waiver, Medi-Cal), the 2025 loan-law changes (Parent PLUS caps, end of hardship deferment), Roth IRA and investing basics, scams beyond fake bank calls. | Add them as Campus help situations or short decisions, in that order. | Covers groups and topics the site misses today. | M each | Expert review for F-1 taxes | No |
| M4 | **The Slug College code is fragile** (patch layers, B-01). | Fold the phase and campus-life wrappers into the base functions one at a time, keeping CI green. | Indirect: faster, safer game updates. | L | C4 | No |
| M5 | **Slug Life duplicates Slug College.** | Founder decision: retire Slug Life (redirect it to Slug College, keeping the "play with your real numbers" mode) or keep it and share a common core. | Less confusion about which game to play. | S (retire) / M (share) | Q4 | No |
| M6 | **`index.html` is a 363 KB monolith.** | Split along its existing section markers into plain `<script defer>` files (no bundler). Lazy-load legal, video data and translations. | About 105 KB less on first load in English, and easier work for new developers. | M | C4 | No |
| M7 | **Remove `'unsafe-inline'` from the CSP** | Possible after M6 and M4 move the inline scripts into files. | Indirect: stronger XSS protection. | S after M6 | M6 | No |
| M8 | **My plan is stuck in one browser.** | Add "Download as PDF/print", "Add reminders to calendar (.ics)" (already built for Campus help) and "Email it to me" (`mailto:` with the plan in the body, no server). | Students keep their plan without needing an account. | S–M | — | No |
| M9 | **Small UX bugs** (B-07 to B-10, B-13, B-15 to B-20, B-22, B-24, `#constructor`). | Batch-fix them. | Polish. | S–M | — | No |
| M10 | **One design system.** | Extract tokens into `assets/tokens.css` and use them in On Hold, results and the video template first. The games keep their own skins on top of the shared tokens. | Consistent feel, and cheaper design changes later. | M | — | No |

## Future enhancements (backend or funding needed)

| # | Feature | Why later | Cx | Backend? |
|---|---|---|---|---|
| F1 | Optional student accounts and cross-device sync of plans, decisions and game progress | Needs auth, a database and privacy work. Design is in Deliverable 5. | L | **Yes** |
| F2 | Opt-in anonymous learning results (pre/post quiz), already coded | Ready, but harden the Firestore rules and CSV first (security T9). Free tier is enough. | S–M | Yes (Firebase free tier) |
| F3 | On Hold live AI characters | Code is ready. Needs Worker hardening (rate limit, turn cap on the server) and a spend budget. | S + ongoing cost | Yes (Worker + API) |
| F4 | Class and club mode for Workshop week: an instructor dashboard with aggregate results | Needs cohorts and auth. | L | Yes |
| F5 | Content admin (edit figures, campus dates and decisions without touching code) | Start with JSON data files edited through GitHub. A headless CMS only if non-developers need it. | M–L | Optional |
| F6 | Custom domain (e.g. slugonomics.org) | Isolates storage from other `github.io` projects and looks more credible. Costs about $12/yr. | S | No |
| F7 | Translating the games (es/ko/zh) | Large string-extraction effort. Do it after M4 and M5. | L | No |
| F8 | Push or email reminders for aid dates and plan items | Needs a sender and consent storage. | M | Yes |
