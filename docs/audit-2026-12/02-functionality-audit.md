# Deliverable 2: Website functionality audit

**What was tested:** 48 routes and pages at three phone, tablet and desktop widths (390, 768 and 1366 px), plus extra passes at 320 px, in Spanish, Korean and Chinese, and in dark mode. Every calculator input was exercised. Four decision walkthroughs, the checkup, My plan, the video player, all nine Campus help situations and a smoke run of each game were all clicked through. Every calculator formula was re-derived independently, and the figures were checked against their official sources.

**What was not tested:** the live host (the sandbox blocks it, but the code is the same commit), external link health (49 outside links, all blocked by the sandbox, so they are *unverified*, not broken), real iPhones or Safari, screen readers, a full 48-month Slug College run through the UI (the CI harness covers full runs headlessly) and five of the six On Hold calls.

Detailed evidence: [evidence/qa-report.md](evidence/qa-report.md) has the bug IDs B-01 to B-24. [evidence/finance-report.md](evidence/finance-report.md) has the calculator findings, IDs B1–R4 and T1–T10.

**Overall:** the site is in much better shape than a typical "partially completed" project. There were no console errors on any page, no horizontal overflow on index routes, and no NaN or Infinity from any calculator input. Translations are complete on all 32 index routes, and axe found no colour-contrast failures. The problems are concentrated in a few places: two calculators that give misleading answers in common situations, accessibility basics (captions, skip link, focus, titles), a flaky CI test, and gaps in the teaching content.

## Page by page

### Home (`#home`)
- **Works:** the hero, "Find where to start" and "Play the simulators" buttons, the "Coming up at UCSC" dates (none of them past as of 20 Dec), the try-it slider demo, the decision cards, the game cards and the footer.
- **Issues:**
  - The page title is the same on every route (B-04).
  - There's no skip link (B-03).
  - The demo slider and the "All dates" link are smaller than 32 px tap targets on phones (B-21).
- **Product observation (Recommendation):** the header has 7 nav items, plus My plan, the language picker and a CTA. The content is organized by **format** (Decisions, Calculators, Simulators, Videos) rather than by **student need**. A student who wants to "deal with my credit card" has to work out which of four sections holds the answer. The checkup partly fixes this, but only for students who take it.

### Find where to start (`#checkup`)
- **Works:** 5 questions lead to a recommended decision, with "also" links. Tested end to end.
- **Issues:**
  - "Yes, and I carry a balance" sends students to "Get my first credit card". There is no content for students already in card debt (finance T2, **Verified**).
  - Question screens have no `<h1>` (B-11).
  - The steps aren't added to browser history, so the Back button leaves the quiz (B-13).

### Decisions (`#paths` plus 6 walkthroughs: aid, credit, paycheck, lease, quarter, habit)
- **Works:** guess, then confidence, then tool, then decide, then plan. Progress saves to localStorage and shows in My plan. Four of the six were walked end to end. Paycheck and habit were loaded but not clicked through.
- **Issues:**
  - The credit walkthrough presents "free hoodie for signing up at a campus table" as a normal choice. Federal law (12 CFR 1026.57(c)) bans card issuers from offering gifts to students on or near campus. The same scene appears in all three games (finance T1, **Verified**).
  - "No grace period while in school" is wrong wording: cards do have a purchase grace period (T6).
  - The quarter decision says "10-week quarter" and then "11 weeks" (T4).
  - The paycheck decision tells a student earning $6,000 they're under the standard deduction. It doesn't mention that grant money spent on rent and food can be taxable (T3, **Potential**, needs a CPA).
  - Steps aren't in browser history (B-13).

### Calculators (`#tools` plus 6 tools)

| Tool | Status | Issues |
|---|---|---|
| Quarter Budget | Works, math correct for its model | **High, Verified (B1):** it charges only about 2.5 months of rent per quarter. A student on a 12-month lease has to cover about 4 months from each refund. With $4,500 aid and $1,150 rent it shows **$1,716 left**; the realistic answer is about **$37**. The site's own budget video uses 3 months. There's no field for one-time costs such as books or parking. "11 weeks" understates the real gap between refunds (Potential). |
| Loan Cost | Correct | Separates subsidized and unsubsidized loans, applies the fee, uses the 2025-law repayment tiers. |
| Credit Card Payoff | Arithmetic correct | **Medium, Verified (C1):** a payment below the required minimum is treated as a valid plan with no warning; in reality it's a missed payment. The "goal" payment can fall below any real minimum (C2). |
| Paycheck | Correct, and the withholding method matches IRS Pub 15-T for 2027 | **Medium, Verified:** it treats UC campus jobs as always exempt from Social Security and Medicare. Students not enrolled at least half-time (usually in summer) have 7.5% UC retirement (DCP) plus 1.45% Medicare withheld. Needs UCSC payroll to confirm. |
| Savings Goal | Correct | Says "in 1 weeks" (B-19, Low). |
| Off-Campus Move | Correct for normal inputs | **Medium, Verified (B-02/R2):** when the lease is shorter than the months in town (for example a 6-month lease and 12 months here), it shows a "true cost" below the rent and says "Your lease matches the time you're here". |

All tools: share link, Save to My plan, Reset and reload-from-URL work. There's no upper limit on typed inputs or URL parameters (B-14, Low).

### Simulators (`#play`, `slug-college.html`, `slug-life.html`, `college-sim.html`, `on-hold.html`)
- **Works:** every game loads with no console errors at all three widths and accepts keyboard input. Slug College was played to month 5 through the UI, with full runs headless. Slug Life was played about 13 in-game years. The Workshop aid offer and its gating work. On Hold's first call was played through 5 replies.
- **Issues:**
  - **High, Verified (B-01):** the Slug College CI playtest fails intermittently ("daily run is not repeatable"), so the daily-run feature isn't really the same for everyone.
  - The game pages have no `lang` attribute (B-05).
  - Credits on Slug Life and Slug College still say only Sungjun.
  - **Games use stale figures:** $16.90 minimum wage, 1.3% SDI and the 2025 California deduction (Verified).
  - Slug College takes a flat 8% tax and refunds 90% of it, which implies Social Security and Medicare come back (Verified).
  - Slug College reports a missed card payment to the credit bureaus immediately, when that happens only after 30 or more days (Verified).
  - Slug Life and Slug College overlap heavily for students. Slug Life is now the weaker product, and it's still listed as a full game (Recommendation: decide its future).
  - On Hold's scripted parser answered "Sorry, I'm not following" to a reasonable question (Potential limitation of scripted mode).

### Videos (`#videos`, `#video-1` to `#video-9`)
- **Works:** posters, chapter seeking, the language swap (video and poster), and fallbacks for bad IDs.
- **Issues:**
  - **No captions or transcripts on any of the 36 videos** (B-06; Verified missing, WCAG 1.2.2).
  - About 2 MB of video downloads before anyone presses play (B-15).
  - A deep link downloads the default video and then aborts it (B-16).
  - The aid video says unpaid interest "is added to the loan", which contradicts the Loan Cost calculator (Verified).

### Campus help (`#resources`, `#help-<situation>` x 9)
- **Works:** all 9 situations and their copy-to-clipboard buttons. Reminders and dates are current: they're refreshed daily and none are past.
- **Issues:**
  - On phones, deep links don't scroll to the details (B-09).
  - The chosen situation carries over when you go back to `#resources` (B-10).
  - The calendar export for an event already under way includes a reminder date that has passed (B-18).

### About (`#why`)
- **Works:** founder cards with photos and LinkedIn links, and both founders are credited.

### My plan (`#plan`)
- **Works:** add, tick, remove, copy-as-text, clear (with a confirmation), the counter badge, the empty state, and saved calculations that reopen with their numbers.
- **Gaps (Recommendation):** the plan only exists in this browser. There's no print or PDF export, no reminder or calendar export for plan items, and no way to move it to another device. This is the first feature that will want an account (see Deliverable 5).

### Sources, Privacy, Terms
- **Works:** the sources ledger, the in-page table of contents and the privacy controls (sharing status, erase data).
- **Issues:** `#privacy-controls` opened directly lands on Home (B-08). The On Hold logo link points to `index.html#games`, which also lands on Home (B-07).

### Results dashboard (`results.html`)
- **Works:** the "Not set up yet" state, and `?demo` with filters and CSV download.
- **Issues:** the demo overflows at 390 px or narrower (B-17). The CSV needs protection against spreadsheet formula injection before real data arrives (security T9).

## Cross-cutting

| Area | Status |
|---|---|
| Mobile responsiveness | Good. No overflow at 320–1366 px in any language. A few tap targets are under 32 px (B-21), and range sliders are 16 px tall. |
| Accessibility | Contrast passes, alt text is present and reduced motion is respected. **Missing:** captions, a skip link, focus management after navigation, per-route titles, `lang` on the games, Escape/outside-tap closing the mobile menu (B-12), and a `<noscript>` message (B-22). |
| Loading and error states | Pages don't crash when storage is blocked or full, but saves then fail with no message (B-24). When video is offline, students see the browser's native error. There are no loading states because everything is local. |
| Links | 42 of 44 internal hash links resolve, and the other 2 silently land on Home (B-07, B-08). Every internal file link returns 200. **External links weren't verified** because the sandbox blocks them. |
| Performance | Most pages are 0.15–0.9 MB. `#videos` is 2.9 MB. `index.html` is 363 KB (136 KB gzipped). Nothing loads from third parties. |
| Languages | es, ko and zh are complete on the main site. The games are English only, and the site labels them that way. |

## Bug list (prioritized)

| ID | Severity | Summary | Label |
|---|---|---|---|
| Budget B1 | High | Quarter Budget undercounts rent by 15–36% | Verified |
| QA B-01 | High | CI playtest flaky on main (unseeded randomness) | Verified |
| QA B-06 | High (a11y) | No captions or transcripts on 36 videos | Verified |
| QA B-02 | Medium | Off-Campus Move wrong when lease < months in town | Verified |
| Card C1 | Medium | Card payoff accepts payments below the minimum | Verified |
| Paycheck | Medium | Campus-job FICA exemption assumed year-round | Verified (needs UCSC payroll confirmation) |
| T1 | Medium | Illegal campus card-gift scene presented as normal, in 4 places | Verified |
| T2 | Medium | Checkup sends card-debt students to "first card" | Verified |
| Games | Medium | Stale figures, flat 8% tax with 90% refund, instant credit reporting | Verified |
| QA B-03, B-04, B-05 | Medium | Skip link and focus, page titles, game `lang` | Verified |
| QA B-15 | Medium | 2 MB of video preloaded on `#videos` | Verified |
| Credits | Medium | 6 places break the two-founder credit rule (PR #10 has merge conflicts) | Verified |
| Rest | Low | B-07 to B-24, `#constructor` crash, wording T4/T6/T7 | Verified |
