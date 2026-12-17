# Slugonomics

Financial literacy for UC Santa Cruz students — a UCSC-themed website with:

- **Home** (`index.html`) — decisions, calculators, campus help and the Slugonomics overview
- `assets/` — self-hosted fonts (Bricolage Grotesque, Instrument Sans; SIL Open Font License) and game screenshots
- **Videos** (`index.html#videos`) — animated video lessons; two series: Money 101 (aid, credit, paycheck, taxes, banking, budgeting) and Renting 101 (3 episodes), all in `assets/videos/`
- **Slugonomics v2** (`v2/`) — a from-scratch redesign built around one idea: your UCSC year as a timeline of eight money decisions, each one moving a live "money runway" for your quarter. Includes paycheck, loan and move-in tools, Campus help (reads `assets/campus-updates.js`), videos, simulators and a saved plan, in all four languages. Preview only; the main site is unchanged.
- **Slug Life** (`slug-life.html`) — life sim starting at 18, playable with your real finances
- **Slug College** (`slug-college.html`) — Slug Life version 2, focused on school: four years at UCSC, month by month
- **Slug College · Workshop week** (`college-sim.html`) — the 15-minute version of Slug College for classes and club sessions: one week of Spring quarter, with a before/after check

Languages: English, Spanish, Korean and Simplified Chinese via the picker in the header (homepage, decisions, calculators, Campus help, About, My plan). Decision translations live in `assets/paths-i18n.js`. The games and videos are English for now.

Campus help reminders and upcoming dates live in `assets/campus-updates.js` and are refreshed each morning.

Static site, no build step. Hosted with GitHub Pages.

**Learning results:** students can opt in to share anonymous quiz results; see `SETUP-RESULTS.md` to switch it on and `results.html` to view them.

© 2026 Sungjun (Sunny) Lee. All rights reserved — see [LICENSE](LICENSE).
