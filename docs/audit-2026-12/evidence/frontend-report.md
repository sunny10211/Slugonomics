# Slugonomics: frontend technical audit

Auditor: Frontend Engineer. Date: 2026-12-20. Target: `/home/user/Slugonomics` @ `49f68c9` (same as origin/main). Read-only; nothing in the repo was changed.
Method: static reading plus runtime checks in headless Chrome (Playwright 1.63) against a local static server. Scratch scripts are in `/tmp/audit/fe-scratch/`.
Labels: **Verified** means I checked it in code or ran it (file:line given). **Potential** means it is inferred or I could not confirm it. The live host `sunny10211.github.io` is blocked from this sandbox, so live response headers are not verified.

---

## 0. Executive summary

- The site is plain hand-written HTML, CSS and JS with no build step, no package manager at the root and no CDN. Four of the six pages are single 200–360 KB files whose code is mostly inline. On Hold (`on-hold.html` with `assets/on-hold/*.js`) is the cleanest example of how the rest could be organised.
- Nothing that needs a server is switched on. Firebase, GoatCounter and the On Hold AI Worker are all off because their values in `assets/config.js` are empty. Today the whole product runs on localStorage.
- The biggest risks are **repo growth from committed videos**, **no captions on 36 narrated videos**, **credits that break the "Sungjun Lee & Dutch Turner" rule**, a **monkey-patch layer in Slug College**, and **index.html as a 363 KB monolith with no tests**.
- Security is reasonable for a static site. I found no XSS: user text is escaped, and I probed it at runtime. Every page has a CSP. The gaps are `'unsafe-inline'`, write-only Firestore rules without per-element type checks, and a Worker that depends on an optional rate limiter.

---

## 1. Languages, libraries, hosting, CI

| Area | Finding | Label |
|---|---|---|
| Languages | HTML5, CSS (custom properties, `color-mix`, container-free), vanilla JS. index and games use ES2020 (arrow functions, template strings, `?.`, `??`). On Hold uses ES5-style IIFEs with `"use strict"`. | Verified |
| Frameworks/libs (runtime) | **None.** No React, Vue or jQuery. Views are template strings assigned with `innerHTML`. | Verified |
| CDN usage | None at load time. The only third-party script is GoatCounter `https://gc.zgo.at/count.js`, injected on demand when `goatcounterCode` is set (`assets/share.js:164-174`). It is off. | Verified |
| package.json | Only `workers/on-hold/package.json`: `@anthropic-ai/sdk: "latest"`, `wrangler: "latest"` (lines 11, 14). No lockfile. Nothing at the root. | Verified |
| video/ deps (undeclared) | Node with `playwright` resolved through NODE_PATH (`video/render.mjs:9`), `ffmpeg` (`render.mjs:31,48`), Python 3 with `numpy` (`video/audio.py`), optional ElevenLabs TTS through `ELEVENLABS_API_KEY` (`video/voice.py:13,40-43`), and `npm pack @fontsource/noto-sans-kr|sc` (`video/fetch-fonts.sh`). There is no manifest or lockfile for any of them. | Verified |
| Fonts | All self-hosted woff2 under OFL. That is about **10 families**: Bricolage Grotesque, Instrument Sans and IBM Plex Mono (index); Lilita One, Figtree and DM Mono (Slug Life/College, `assets/fonts/games/life.css`); Fraunces and Silkscreen (Slug College overlays); Bagel Fat One, Atkinson Hyperlegible, Bricolage and Plex Mono (college-sim, `workshop.css`); Instrument Sans and Plex Mono (On Hold). **Duplicates:** Bricolage exists twice (`assets/fonts/bricolage-grotesque.woff2` 77 KB and `assets/fonts/games/bricolage-grotesque-var-latin.woff2` 78 KB), and IBM Plex Mono exists twice (`fonts/games/ibm-plex-mono-*` and `fonts/on-hold/plex-mono-*`). | Verified |
| Hosting | GitHub Pages with no CNAME. `.nojekyll` is present, and canonical URLs are `https://sunny10211.github.io/Slugonomics/…`. There is no Pages deploy workflow, so it is served by "deploy from branch" (main, root). The Pages branch setting itself could not be read: the API was blocked. | Verified (files) / Potential (branch setting) |
| Repo | Public. GitHub reports size 474,268 KB. Local pack is 463 MB. | Verified |
| CI | One workflow, `.github/workflows/playtest.yml`. It runs only on PRs touching `slug-college.html`, `assets/college-shop/**`, `assets/campus-updates.js` or `tests/playtest/**`, plus manual dispatch. It installs `playwright@1` unpinned and plays 40 Slug College runs (`tests/playtest/ci.js`). I ran 6 runs locally and they **PASSED**. Not covered: index.html, slug-life, college-sim, on-hold, the worker, firestore.rules. No lint, no link check, no Dependabot. | Verified |
| Campus updates | `assets/campus-updates.js` is refreshed by daily commits ("Campus updates 2026-12-19"). No GitHub Action does it, so it is done by a scheduled agent or by hand. | Verified (no workflow) |

---

## 2. Structure map and entry points

```
index.html            363 KB  Hash-routed SPA: home, decisions, calculators, checkup, videos, campus help, plan, about, sources, privacy, terms
slug-life.html        241 KB  Life sim (one page, 1 inline <script> of 198 KB + inline CSS 40 KB)
slug-college.html     321 KB  College sim base (3 inline scripts, 272 KB) + 17 external patch/feature scripts + 6 CSS overlays
college-sim.html      208 KB  "Workshop week" 15-minute sim (1 inline script, 174 KB)
on-hold.html           28 KB  Phone-call game shell (CSS + markup only; code in assets/on-hold/)
results.html           22 KB  Owner dashboard: Firebase email/password sign-in + Firestore REST read (noindex)
assets/
  config.js            Feature switches (Firebase, GoatCounter, contactEmail, onHoldEndpoint). All empty except contactEmail.
  share.js             Opt-in anonymous result sharing (Firestore REST), consent dialog, GoatCounter loader, erase-local helper
  legal.js             Privacy/Terms text in 4 languages (41 KB)
  paths-i18n.js        es/ko/zh translations of the 6 decision walkthroughs (44 KB, a single line)
  videos-data.js       Generated by video/site-data.mjs: 9 episodes, chapters, takeaways (20 KB)
  campus-updates.js    Daily campus reminders and dates (also used by Slug College phase3 calendar export)
  college-shop/        Slug College add-ons: catalog, shop, art/*.js (SVG painters), events-more, exams, retro, phase2, phase3, campus-life + 6 CSS files + retro/*.png
  on-hold/             calls.js (scripts/rulebooks), cases.js, portrait.js, scene.js, engine.js, live.js (Worker client), game.js (UI)
  fonts/, icons/, og/, founder/, screens/, videos/ (36 mp4 + 36 webp posters = 207 MB)
video/                 Offline render pipeline (episode.html + lib + episodes/*.js + *.str.js, render.mjs, audio.py, voice.py, narrate.sh, vo/*.json)
workers/on-hold/       Cloudflare Worker that calls the Anthropic API for live On Hold characters (not deployed per config)
tests/playtest/ci.js   Headless Slug College balance/consistency test
firestore.rules        Write-only results collection, owner read
README.md, SETUP-RESULTS.md, LICENSE
```

**Entry points and routing**
- `index.html`: `render()` (`index.html:2757-2779`) reads `location.hash`, split at `?`. It checks `PATH[h]` (decision walkthrough), then `TOOLS[h]` (calculator, with query params prefilled and validated in `mountTool`, `index.html:1677+`), `tools`, `checkup`, `video-N`, `help-<id>`, any key of `V` (`home, paths, checkup, play, resources, plan, why, videos, sources, privacy, terms`), and falls back to home. Each change re-renders the whole `#app` (`app.innerHTML=html`). (Verified)
- Games are separate documents with no router. They use their own `UI.screen`/`UI.tab` state machines and `render()` (Verified). college-sim reads a hash tab (`play|learn|lab`, `college-sim.html:1925`).
- `on-hold.html` loads 8 scripts in order; `game.js` builds screens with `h()` and template elements (Verified).
- `results.html?demo` renders sample data without Firebase (Verified at runtime).
- **Bug (Verified, runtime):** prototype keys are not guarded in the router. `index.html#constructor` throws `Cannot read properties of undefined (reading 'q')` because `PATH['constructor']` is truthy (`index.html:2761`, `2767`), and the page stays blank. Low impact.

---

## 3. Code organization

### 3.1 State: every storage key (Verified)

Every page has its own `try/catch` JSON wrapper: `store` (`index.html:979`), `lsGet/lsSet` (copied into `slug-life.html:591`, `slug-college.html:1357`, `college-sim.html:1536`), `LS` (`assets/share.js:12`), and raw calls in `assets/on-hold/game.js:19,37`.

| Key | Page/file | Stores |
|---|---|---|
| `slugo:state` | index.html:980 | `{paths:{id:{step,view,done,…}}, plan:[…], checkup}`: decision progress, "My plan" items, checkup answers |
| `slugo:lang` | index.html (store.set('lang')) | UI language |
| `slugo:vw` | index.html:2470 | watched video ids |
| `slugo:onhold:v1` | assets/on-hold/game.js:10 | `{best, lv:{callId:{1..3:{grade…}}}}` progress per call/level |
| `slugo:onhold:sound` | game.js:10 | "on"/"off" |
| `slugShare.consent` / `.sent` / `.device` / `.when` | assets/share.js:16 | consent yes/no, sent row keys, random device id, consent timestamp |
| `slugProfiles`, `slugActive` | slug-life.html:1213-1218 | student profiles (name, college, look…), active id |
| `slugLife_<pid>`, `slugBest_<pid>` | slug-life.html:1215-1216 | saved life, best score |
| `slugStudy_<pid>` | slug-life.html (stKey) | pre/post quiz + survey (what share.js sends) |
| `slugReal_<pid>` | slug-life.html:1473 | **the player's real budget numbers** ("play with your real finances") |
| `slugBoardLocal`, `slugHowto`, `slugWelcomeOff`, `slugBig` | slug-life.html | local top-50 board, tutorial flags, large-text |
| `slugLife`, `slugBest` (legacy) | slug-life.html:1290 | pre-profile saves, migrated once |
| `scProfiles`, `scActive`, `scGame_<pid>`, `scBest_<pid>`, `scStudy_<pid>`, `scReal_<pid>`, `scBoardLocal`, `scHowto`, `scWelcomeOff`, `scBig` | slug-college.html | same shape as Slug Life with an `sc` prefix |
| `scLast_<pid>` | slug-college.html:2004 | previous run score |
| `scSeenCur_`, `scSeenPrev_`, `scRuns_`, `scLastRun_`, `scTwist_<pid>` | assets/college-shop/phase3.js:13 | event memory, run count, last run, twist |
| `scDaily_<date>` | phase3.js:104,117 | daily-run state |
| `slugLearn` | college-sim.html:1538 | `{done:[]}` lesson progress |
| sessionStorage `slugRes` | results.html:108 | Firebase ID token, email, expiry (owner only) |

- "Erase everything" uses the prefix regex `/^(slugo:|slugShare\.|slug[A-Z]|sc[A-Z])/` (`share.js:155`, duplicated at `index.html:2745`). It covers every key above. (Verified)
- **Potential:** every Pages project under `sunny10211.github.io` shares one origin, so they share localStorage. The `slug[A-Z]|sc[A-Z]` regex could delete another project's keys, and any XSS in a sibling project could read `slugReal_*`.
- `window.claude?.hot` and `window.claude.use("db")` leaderboard/study sync (`slug-life.html:1343,1382`; `slug-college.html:1526,1556`; `college-sim.html:1926-1927`) come from the Claude artifact runtime. They never run on GitHub Pages, so this is **dead code**. (Verified)

### 3.2 i18n (Verified)
- index uses `STR` (`index.html:996-1350`, about 90 KB) with entries of the form `key:[en,es,ko,zh]` or nested arrays. `t(k,…)` falls back to English (`index.html:995`), and `tx()` handles `{en,es,…}` objects. I checked at runtime: **511 keys, 0 missing es/ko/zh strings** (the 5 zh "misses" my script flagged are nested-array keys). Decision walkthroughs: English stays in `PATHS` (index.html:1707), and other languages live in `assets/paths-i18n.js`. Legal text is in `legal.js`, and video strings are in `videos-data.js`.
- All 4 languages are downloaded on every visit, about 90 KB of STR plus 44 KB plus 41 KB.
- Dead keys: `us_h`/`us_p` (`index.html:1349`) are never referenced. `us_p` still says "created by Sungjun Lee".
- Games (slug-life, slug-college, college-sim, on-hold) are English-only, with strings hard-coded inside templates. `share.js` has its own 4-language table (`share.js:97-102`). Videos ship in all 4 languages.

### 3.3 Views/components (Verified)
- Everything is template-literal functions returning HTML strings, followed by `innerHTML`, followed by imperative `bind*()` functions that attach `onclick`. There are no components with lifecycle. Every hash change re-renders the full view.
- Globals: index puts about 284 names on `window` (function declarations). The games rely on implicit globals (`G`, `C`, `UI`, `PROF`, `render`, `newRun`, `monthStart`…), and both the patch layers and the CI test depend on them.
- Inline vs files: inline JS is 238 KB in index, 198 KB in slug-life, 272 KB in slug-college, 174 KB in college-sim and 14 KB in results. On Hold has **0** inline JS. Only 2 inline event-handler attributes exist (`index.html` About CTA `onclick`, `slug-college.html` `oninput` for the savings slider).

### 3.4 Styling: design systems (Verified)
I count 5 separate token sets and visual languages. The "one design system" commit (`7268562`, #13) changed `index.html` only.

| # | System | Where | Tokens / fonts |
|---|---|---|---|
| 1 | Site "fog/redwood ink + slug yellow" | index.html (CSS 72 KB, 27 `:root` blocks, 34 vars), results.html (own 14 vars), on-hold.html (own 21 vars, same palette, but only 4 CSS rules identical to index), video/lib/style.css | `#10251F`, `#F4C21B`; Bricolage + Instrument Sans + Plex Mono |
| 2 | Games navy/gold | slug-life.html and slug-college.html inline CSS | `#0B1F33`, `#FDC700`; Lilita One/Figtree/DM Mono |
| 3 | Slug College "Fog and Redwood" overlay | `assets/college-shop/theme.css`, `game-v3.css` (24 vars, forces light mode over the inline dark theme), `shop.css`, `phase2.css`, `campus-life.css` | Fraunces; 20 `!important` in game-v3.css |
| 4 | Slug College retro front | `retro.css` + `retro/*.png` | Silkscreen, pixel art |
| 5 | Workshop | college-sim.html | `#06182A`/`#FDC700`, Bagel Fat One/Atkinson/Plex Mono; 82 distinct hex colours |

- index.html CSS is itself layered: a Dec-2026 "design system" block (`index.html:569+`) redefines 47 selectors from the original 505.
- **Duplicated CSS:** all **493** CSS rules of slug-life appear verbatim in slug-college's inline CSS (100%).
- Dark-mode CSS in slug-college's inline block is dead, because game-v3.css forces light mode with `:root[data-theme="dark"]{color-scheme:light…}`.

---

## 4. Duplication, dead and outdated code

| Finding | Evidence | Label |
|---|---|---|
| slug-life ↔ slug-college are a fork | CSS: 493/493 slug-life rules repeated verbatim. JS: 30% of slug-life's 8-token shingles appear in slug-college. Of 95 top-level functions with the same name, 26 are identical and 29 are more than 90% similar. Shared verbatim: profile system, study/quiz/consent flow, local leaderboard, `lsGet/lsSet/esc/firstName/lastName`, sheets/toast. | Verified |
| college-sim is independent | Only about 2–3% overlap with either game; it shares only `clamp/esc/lsGet/lsSet`. | Verified |
| Monkey-patch layers in Slug College | Scripts load in order (`slug-college.html:2615`) and each reassigns globals after saving the original. **`render` is wrapped 3×** (retro, phase2, phase3). **`newRun` 3×** (shop, phase3, campus-life). **`monthStart`, `fixState`, `summary` 3× each.** campus-life.js alone replaces 19 functions (`nextMonth`, `sheet`, `lifeTab`, `moneyTab`…). Behaviour depends on `<script>` order, and a reader of the base file cannot see the final behaviour. phase2/phase3 bail out silently if globals are missing (`phase2.js:8`, `phase3.js:11`). | Verified |
| Dead runtime code | `window.claude` leaderboard/study-sync/hot-reload (§3.1). Slug College dark theme CSS. `us_h/us_p` STR keys. Legacy `slugLife/slugBest` migration (harmless). | Verified |
| Unused assets (≈ 0.9 MB) | `assets/screens/` college-diary, college-event, college-money, life-diary, life-event, on-hold-call, on-hold-debrief (7 webp, ~420 KB; index uses only on-hold-home, college-front, life-money at `index.html:2105-2107`). `assets/icons/icon-192.png`, `icon-512.png` (no web manifest exists, although CSP declares `manifest-src`). `assets/college-shop/retro/slime-trail.png`, `slug-idle.png`. Founder `.jpg/.webp` are used (`index.html:1860`). All 72 video files are referenced. | Verified |
| Very long lines | Only **1** line is over 4,000 chars in index (`index.html:1862`, 4,262 chars, an inline SVG `TOPO`). 16 lines exceed 1,000 chars and 107 exceed 500. `assets/paths-i18n.js` is effectively one 44 KB line. | Verified |
| Credits rule ("Sungjun Lee & Dutch Turner") broken | `slug-life.html:2044` and `:2075` ("Created by Sungjun Lee"), `slug-college.html:2292` and `:2524` (same), `README.md:25` and `LICENSE:1` ("© 2026 Sungjun (Sunny) Lee"), `index.html:1349` (dead `us_p`). `college-sim.html` and `results.html` have no credit. index About, footer and on-hold already credit both. PR #10 may fix some of this; I did not check it. | Verified |
| README accuracy | Mostly accurate: 9 episodes × 4 languages = 36 mp4 confirmed, and "no CDN" is true. Inaccurate: "CSP only allows this site plus Firestore and GoatCounter". In fact on-hold allows `https://*.workers.dev`, results allows `identitytoolkit.googleapis.com`, and on-hold has no Firestore. Also the credits above. LICENSE names "Slug Life, College Sim" only. | Verified |
| SETUP-RESULTS.md | Still accurate for the current share.js/results.html code paths (REST endpoints, `OWNER_EMAIL` placeholder, domain). It is stale only in the sense that the feature has never been switched on. | Verified |
| No root `.gitignore` | Only `video/.gitignore` exists. Running `npm install` in `workers/on-hold` would leave `node_modules/` and `.wrangler/` ready to be committed. | Verified |

---

## 5. Security

| # | Finding | Label |
|---|---|---|
| S1 | **CSP present on all 6 pages** as `<meta http-equiv>` (index.html:5, slug-life/slug-college/college-sim line 1, on-hold.html:5, results.html:5). Common policy: `default-src 'self'; script-src 'self' 'unsafe-inline' https://gc.zgo.at; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-src 'none'; upgrade-insecure-requests`. `connect-src` varies: Firestore + GoatCounter (index, games), plus identitytoolkit (results), and `https://*.workers.dev` (on-hold, which is **any** Worker on that domain). `video/episode.html` has no CSP; it is local only and not linked. | Verified |
| S2 | `'unsafe-inline'` in script-src removes most of the XSS protection the CSP could give. It is needed only because the code is inline; there are just 2 inline handler attributes. A meta CSP also cannot set `frame-ancestors`, and GitHub Pages cannot send headers, so there is no clickjacking protection (low impact: no state-changing actions worth framing). | Verified |
| S3 | **XSS: none found.** Free-text inputs are escaped at render: profile names (`esc` 92× in slug-life, 98× in slug-college), On Hold player lines and LLM replies (`game.js:256,303` `esc(text)`, `esc(replies[i])`), results comments (`results.html:223` `esc(x.change)`). Calculator URL params are parsed with `parseFloat` or whitelisted (`mountTool`). I ran a runtime probe: a profile named `Zed<img … class=pwn>` through a full Slug College run (118 renders) and a full Slug Life life (184 renders), and nothing was injected. results tooltips put `esc(label)` inside `data-tip`, which is decoded and assigned to `innerHTML` (`results.html:238`), but the labels are static constants, so it is safe today and fragile later. | Verified |
| S4 | `target=_blank`: 27 occurrences across HTML and JS, **all** with `rel="noopener"`. | Verified |
| S5 | **Secrets:** none committed. I grepped the working tree and git history for `AIza…`, `sk-ant-`, `ghp_`, private keys: only placeholders. The Firebase web key is public by design and empty today. The Worker key goes through `wrangler secret`. | Verified |
| S6 | **share.js writes:** unauthenticated REST `POST` to `/documents/results?key=…` with `keepalive` (`share.js:40-45`). It is gated by `ON` (config) plus explicit consent, and skipped under GPC/DNT (`share.js:17,50,93`). Free-text `change` is scrubbed of emails, URLs and phone numbers and capped at 300 chars (`share.js:63-67`). The anon id is `sha256(deviceId|profileId)` truncated to 80 bits. This is sound. | Verified |
| S7 | **firestore.rules** is write-only plus owner read, with key whitelist, enums, regexes and size caps (`firestore.rules:15-45`). Gaps: (a) **list elements are not type-checked**. `ans`/`right` allow up to 20 elements of any type, so one row can approach the 1 MiB doc limit. With unauthenticated create and no App Check, a script can flood storage, and `results.html` downloads **every** doc into the browser (`results.html:118-128`), so the dashboard can be DoS'd. (b) `day` accepts any date and `anon` any 20-hex value, so data can be forged (an integrity problem for any "students learned X" claim). (c) The owner check is email only (`request.auth.token.email == 'OWNER_EMAIL'`) with no `email_verified`. With Email/Password enabled, anyone can create accounts with the public key; they cannot read data unless they control the owner email. Add `email_verified` or pin `request.auth.uid`. | Verified (rules) / Potential (exploit cost) |
| S8 | **CSV export** in results.html (`results.html:229-233`) quotes fields but does not neutralise `=,+,-,@`-prefixed values. `change`, `college` and `year` are attacker-writable, so this is a formula-injection risk when the owner opens the file in Excel or Sheets. | Verified (code) / Potential (impact) |
| S9 | **Worker** (`workers/on-hold/src/index.js`), not deployed: CORS is an exact-match allow-list (`:9-20`), and disallowed origins get 403. But `Origin` is trivially spoofed by non-browser clients, so it is not abuse protection. Rate limiting is **optional** and absent from `wrangler.toml` (`:36-41`). `MAX_TURNS` is enforced on **client-supplied** history (`:49-51`), so sending `history:[]` bypasses it. The default model is `claude-opus-5-5` at `effort:"low"`, with server-side fallbacks (`:78-82`). The only spend ceiling is the Anthropic Console limit the README tells you to set. Prompt handling is careful: the player line goes in `<line>` with an instruction, the case sheet is regex-whitelisted, and returned `moves` are filtered against the call's allowed list client-side (`assets/on-hold/live.js:34-36`). Forged `history`/`state` can only distort that caller's own game. `ALLOWED_ORIGINS` includes `http://localhost:8765` in the production config. Deps are `latest` with no lockfile. | Verified |
| S10 | results.html keeps the Firebase ID token in sessionStorage (`results.html:108`), so the owner session is exposed to any XSS on the shared origin. Acceptable for a single-owner tool. | Verified |

---

## 6. Performance

| Item | Numbers | Label |
|---|---|---|
| Page weights (raw / gzip -9) | index 363 / 136 KB; slug-college 321 / 103 KB (+ 17 scripts ≈ 408 KB raw + 6 CSS 48 KB); slug-life 241 / 77 KB; college-sim 208 / 71 KB; on-hold 28 / 8 KB (+ 7 scripts 156 KB); results 22 / 8 KB | Verified |
| index first view | 10 requests. Besides index it loads config, share, campus-updates, **paths-i18n (44 KB), legal (41 KB), videos-data (20 KB)** on every route, plus 3 fonts (Bricolage 77 KB, Instrument 57 KB, Plex Mono 15 KB). About 640 KB uncompressed in total; estimated ~340 KB over the wire with Pages gzip. | Verified (local) / Potential (wire size) |
| index anatomy | CSS 72 KB, STR i18n 90 KB, views 96 KB, tools 36 KB, paths 19 KB, sources 19 KB, legal/router 15 KB | Verified |
| Parse/exec cost | Headless Chrome with **6× CPU throttle**, no network: DOMContentLoaded index **706 ms**, slug-college **809 ms**, slug-life 281 ms, college-sim 140 ms, on-hold 167 ms. On mid-range phones index and slug-college will feel slow on first paint, because all JS is parser-blocking at the end of `<body>` and the whole view is rendered by JS. | Verified (synthetic) |
| Videos | 36 mp4 = 214.8 MB (5.9–9.3 MB each, 80–105 s, 1920×1080 H.264 at ~576 kbps + AAC 128 kbps, `+faststart`), 36 webp posters (1.2 MB). Already efficiently encoded. `<video preload="metadata" playsinline poster>` (`index.html:2472`), and only 2 `<video>` elements are mounted on #videos, so this is fine. **No `<track>` captions** (0 in index.html). | Verified |
| Repo growth | Git history holds **70 mp4 blobs = 491 MB** (36 current + 34 superseded), inside a 463 MB pack. Each full re-render of all 9×4 episodes adds about 210 MB of permanent history. GitHub recommends repos under 1 GB, and **Pages published sites must be ≤ 1 GB** (the current site is about 215 MB, fine). The 100 MB per-file limit is far away (largest file is 9.3 MB). Bandwidth soft limit is 100 GB/month, about 15k full video plays/month at ~6.5 MB each. Clone time for new contributors is already about 0.5 GB. | Verified (sizes) / Potential (limits as published by GitHub) |
| Caching | GitHub Pages sends `Cache-Control: max-age=600` with ETags. There is no cache-busting, so file names are stable and clients revalidate every 10 minutes. This is fine for a static site; long-lived immutable caching of videos and fonts would need different hosting. | Potential (live headers not reachable) |
| Images | Founder photos use `<picture>` webp+jpg with `loading=lazy` and width/height; game screens use webp with `loading=lazy` (`index.html:1860,2110`). | Verified |
| Fonts | Duplicate Bricolage and Plex Mono files (§1). Every page uses `font-display:swap`. No preload hints. | Verified |
| Misc | `results.html` has no favicon link, so it 404s on `/favicon.ico`. This is the only 404 across all pages in my smoke run; there were no console errors elsewhere. | Verified |

---

## 7. Maintainability risks for a new developer

1. **Onboarding:** to change a calculator you edit one 363 KB file whose code is spread across template strings, an i18n table at the top and a `SRC` sources table near the bottom. Constants live in "official figures" (`index.html:1400-1416`) but are also repeated in walkthrough prose and in 4 languages. No architecture doc exists except README bullets. (Verified)
2. **Slug College behaviour is spread** across the inline base plus 17 scripts that re-wrap the same functions. You must read the files in load order to know what `render()` actually does. (Verified)
3. **Two forks** (Life/College) mean every bug fix in profiles, quizzes, consent or the leaderboard has to be made twice, and drift has already started (26 identical vs 40 diverged shared functions). (Verified)
4. **No tests for index.html calculators, decisions or i18n**, which carry the site's financial numbers; that is the highest correctness risk for a finance site. No tests for slug-life, college-sim or on-hold scoring. The worker and firestore.rules have no emulator tests. The CI test only runs on Slug College paths. (Verified)
5. **No lint or format config** (.eslintrc, prettier, editorconfig) and no type checking. ESLint 10 is available in this sandbox, so adding it is cheap. (Verified)
6. **Global namespace coupling:** the CI test reaches into `C`, `monthStart`, `newRun`, `resolveEvent` (`tests/playtest/ci.js:17-55`). Any module refactor of slug-college has to keep these globals or update the test. (Verified)
7. **Unpinned tooling:** `playwright@1` in CI, `latest` in the worker, undeclared video deps. (Verified)
8. **Dev-harness leftovers** (`window.claude`) confuse readers about whether a leaderboard backend exists. (Verified)

---

## 8. External services: on/off and what depends on what

| Service | Used by | State now | Notes |
|---|---|---|---|
| GitHub Pages | everything | **On** | static hosting |
| Firebase Firestore (REST) | share.js (write), results.html (read) | **Off** (`firebaseApiKey/ProjectId` empty, `config.js:6-7`) | consent-gated; rules file not yet published per SETUP |
| Firebase Auth (Identity Toolkit REST) | results.html sign-in | **Off** | owner email/password |
| GoatCounter | share.js `counts()` | **Off** (`goatcounterCode` empty) | not loaded on on-hold.html at all (share.js not included), so On Hold would not be counted even when on |
| Cloudflare Worker + Anthropic API | on-hold live mode (`assets/on-hold/live.js`) | **Off** (`onHoldEndpoint` empty) | falls back to scripted characters on any error or timeout (12 s) |
| ElevenLabs TTS | video/voice.py (build time) | optional | key from env, never in the browser |
| npm registry (@fontsource) | video/fetch-fonts.sh | build time | |
| `window.claude` artifact runtime | games' leaderboard/study sync | **Never present on Pages** | dead |
| Outbound links | UCSC, IRS, FSA, LinkedIn, mailto `slugonomics@gmail.com` | content only | |

**Pure frontend/local today:** all decisions, calculators, checkup, plan, videos, campus help, all four games, the privacy controls. **Would need a DB/API:** anonymous result sharing and the results dashboard (Firestore), page counts (GoatCounter), live AI calls (Worker + Anthropic). Global leaderboards do not exist; they are local only.

---

## 9. Recommendations (ranked)

Complexity: S = under a day, M = a few days, L = a week or more. All options avoid new infrastructure unless noted.

### Critical
Nothing is critically exposed **today**, because every data and AI path is off. Two items **become Critical the day a switch is flipped**: S9 (Worker abuse) and S7 (Firestore flooding). Treat items H4 and M2 as release blockers for turning those features on.

### High
| # | Recommendation | Why | Cx |
|---|---|---|---|
| H1 | **Stop growing git with video.** Short term: freeze re-renders, or re-render only changed episodes and languages. Medium term: host mp4s as GitHub Release assets (no new infra, served from github.com) or a free object store, and keep only posters in the repo. Point `videos-data.js` `src` at the new base URL. Optionally purge old blobs with `git filter-repo`; that needs coordination because it rewrites history and open PRs #2/#10. | 491 MB of mp4 history already; +~210 MB per re-render; a 0.5 GB clone for every contributor | M |
| H2 | **Add captions.** Generate WebVTT from `video/vo/<lang>.json`, which already holds `[startSec, text]` cues. Add a small script to `video/site-data.mjs`, a `captions` field in `videos-data.js`, and `<track kind="captions" srclang=…>` in `vidStage` (`index.html:2472`). | 36 narrated videos with no captions fails WCAG 1.2.2, which matters for a UC-facing education site | S–M |
| H3 | **Fix credits everywhere** to "Sungjun Lee & Dutch Turner": slug-life.html:2044, 2075; slug-college.html:2292, 2524; README.md:25; LICENSE:1 (copyright holder wording is a founder decision); add a credit to college-sim and results; delete the dead `us_h/us_p`. Check against PR #10 first. | project rule | S |
| H4 | **Harden the Worker before deploying:** make `RATE_LIMITER` mandatory (fail closed if missing) and add the binding to `wrangler.toml`; narrow on-hold CSP `connect-src` to the exact Worker host; drop `localhost` from prod `ALLOWED_ORIGINS`; pin `@anthropic-ai/sdk` and `wrangler` and commit `package-lock.json`; document that `MAX_TURNS` is advisory; consider a cheaper model if spend matters (owner's call). | Origin is spoofable and turn caps are client-controlled; the only real cap is the Console spend limit | S |
| H5 | **Test the calculators.** Move `TOOLS[*].calc` and the "official figures" constants (`index.html:1400-1705`) into `assets/js/calc.js` (plain script that sets `window.CALC`, or an ES module). Add `tests/calc.test.mjs` run with `node --test`, with golden cases per tool (loan cost, rent, paycheck, savings goal, card payoff, budget). Add an index smoke test: every route × 4 languages renders with no page error, reusing the Playwright pattern from `ci.js`. Run CI on **all** PRs. | the site's credibility depends on these numbers; there are zero tests today | M |

### Medium
| # | Recommendation | Cx |
|---|---|---|
| M1 | **Drop `'unsafe-inline'` from script-src.** Move each page's inline `<script>` into `assets/<page>/*.js` (same code, no bundler) and replace the 2 inline handlers with `addEventListener`. Keep `style-src 'unsafe-inline'`, since template strings use `style=""` heavily. | M |
| M2 | **Tighten firestore.rules** before enabling: element types (rules have no loops, so either check `d.ans[i] is int` per index behind size guards, or simpler: store `ans`/`right` as compact strings validated by regex, e.g. `^[0-9,-]{0,60}$`), `email_verified == true` or a `uid` pin for read, enable App Check (README §7 already describes this). In results.html, cap pages loaded and use aggregate queries; sanitise the CSV (prefix `'` to cells starting with `=+-@`). | S |
| M3 | **Thin storage adapter** (see design below) used by all pages and share.js, plus a single key registry that drives "Erase everything" instead of a regex. | S–M |
| M4 | **Split index.html along its existing seams** (`/* ==== */` markers): `i18n.js` (STR), `figures.js`, `tools.js`, `paths.js`, `views/*.js`, `sources.js`, `legal-views.js`, `router.js`, plus `index.css`. Option A (lowest risk): classic `<script defer>` files that keep today's globals, which is a pure cut-and-paste with no behaviour change. Option B: native ES modules (`<script type="module">`) with explicit `import/export` and no bundler. Risks for B: module scripts are deferred and strict, so implicit globals break; tests and console snippets that rely on `window.*` break; every module is a separate request (fine on HTTP/2 with ~10 files; add `<link rel="modulepreload">`); `file://` opening stops working, which `ci.js` relies on for slug-college, so serve via `npx http-server` in tests. Recommendation: do A now, then B file by file. Also lazy-load `legal.js` (only #privacy/#terms), `videos-data.js` (only #videos) and `paths-i18n.js` (only when LANG≠en), which saves ~105 KB raw on the default English home view. | M |
| M5 | **Collapse Slug College patch layers.** Fold `retro.js`, `phase2.js`, `phase3.js` and `campus-life.js` wrappers into the base functions one at a time, keeping `ci.js` green after each fold. Then extract the base into `assets/college/*.js`. | L |
| M6 | **Shared game core** for slug-life and slug-college: `assets/games/common.js` (storage, `esc`, names, profiles, study quiz + consent, local board, sheet/toast) and `assets/games/common.css` (the 493 shared rules). Do it after M3 and M5. | M |
| M7 | Add **ESLint** (flat config: browser globals, `no-undef`, `no-unused-vars`, `eqeqeq` off) plus a link checker in CI on all PRs. Add a root `.gitignore` (`node_modules/`, `.wrangler/`, `video/out/`). | S |

### Low
| # | Recommendation | Cx |
|---|---|---|
| L1 | Router: use `Object.hasOwn(PATH,h)` / `Object.hasOwn(V,h)` / `Object.hasOwn(TOOLS,h)` (`index.html:2761-2767`) to fix the `#constructor` blank page. | S |
| L2 | Delete dead code and assets: `window.claude` blocks, slug-college dark-mode CSS, 7 unused screenshots, 2 unused retro PNGs, icon-192/512 (or add a web manifest that uses them). | S |
| L3 | De-duplicate fonts (one Bricolage, one Plex Mono) and add `<link rel=preload>` for the 1–2 above-the-fold faces. | S |
| L4 | Correct README (CSP hosts, credits) and add a short ARCHITECTURE section: pages, load order, storage keys, how to run tests. | S |
| L5 | Add `assets/share.js` to on-hold.html so page counts are consistent once GoatCounter is on (also add Firestore only if On Hold ever shares results). Add a favicon link to results.html. | S |
| L6 | Design-system convergence: extract the site tokens from index (`:root` at index.html:569+) into `assets/tokens.css` and import them in on-hold, results and video/lib/style.css first. The games can keep their own skins, built on the shared tokens. | M |

### Storage adapter design (M3), sized for a future backend

```js
// assets/store.js  (classic script → window.SlugStore; or export as ES module later)
const KEYS = {               // single registry: owner page, shape version, sensitivity
  'slugo:state':   {page:'index',  v:1, pii:false},
  'slugReal_*':    {page:'life',   v:1, pii:'financial'},   // real budget numbers
  'scReal_*':      {page:'college',v:1, pii:'financial'},
  // …every key from §3.1
};
function ns(prefix){
  return {
    get(k, d)   { try { const v = localStorage.getItem(prefix+k); return v==null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v)   { try { localStorage.setItem(prefix+k, JSON.stringify(v)); } catch {} emit(prefix+k, v); },
    remove(k)   { try { localStorage.removeItem(prefix+k); } catch {} emit(prefix+k, undefined); },
    keys()      { return Object.keys(localStorage).filter(k => k.startsWith(prefix)); },
  };
}
// Backend seam: optional, async, write-behind. Pages never await it.
let remote = null;                       // {put(key,val), del(key), pull(keys)→Promise<obj>}
function useRemote(adapter){ remote = adapter; }
function emit(key, val){ if (remote && !KEYS_match(key).pii) queue(key, val); }  // never sync 'financial' keys
function eraseAll(){ /* iterate registry patterns instead of regex */ }
window.SlugStore = { ns, useRemote, eraseAll, KEYS };
```
- Keep the **read API synchronous** (every game reads state synchronously during render). The backend is a write-behind mirror plus an explicit `pull()` at boot, so a Firestore/Supabase/Worker adapter can be added later without touching game code.
- Version each value (`{v:1, data}`) so schema migrations live in one place. The legacy `slugLife`→`slugLife_<pid>` migration shows the need.
- Route `share.js`'s `LS` and On Hold's raw `localStorage` through it, and make the Privacy page's "erase" use the registry.

---

## Appendix: commands and probes run
- Similarity: line, function and 8-token-shingle comparison scripts (inline Python). CSS rule-set intersection.
- Runtime: `/tmp/audit/fe-scratch/smoke.js` (all pages: errors, requests, video preload), `xss.js` / `xss2.js` (name-injection probes, 0 hits), `i18n.js` (STR coverage, 6× CPU timings), `ci-copy.js` (repo playtest, 6 runs, PASSED).
- Git: `git rev-list --objects --all | git cat-file --batch-check` for blob sizes; `gh api repos/sunny10211/Slugonomics` for repo size (the Pages API path was blocked).
