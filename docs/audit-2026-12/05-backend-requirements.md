# Deliverable 5: Future backend requirements

**Principle:** the site keeps working with no backend. Every backend feature is optional and opt-in. Local storage stays the source of truth until a student signs in. Nothing below should be built until there's funding and a measured need (Milestone 3 analytics).

## 1. What needs a backend, and what doesn't

| Feature | Today | Needs backend? |
|---|---|---|
| Decisions, calculators, checkup, videos, campus help, My plan | localStorage | No |
| All four games, including saves and local leaderboards | localStorage | No |
| Page counts | GoatCounter (off) | Third-party, free |
| Anonymous learning results (pre/post quiz) | Firestore REST, coded (off) | Yes, Firebase free tier |
| On Hold live AI characters | Cloudflare Worker plus the Anthropic API, coded (off) | Yes, pay per use |
| Accounts, cross-device plan, saved progress | — | **Yes** |
| Global or class leaderboards, instructor dashboards | — | **Yes** |
| Reminders by email or push | — | **Yes** |
| Content editing without code | — | Optional |

## 2. Recommended stack (lowest cost, closest to what exists)

**Firebase**, using Auth plus Firestore on the Spark (free) tier. Requests go through plain REST or the modular SDK, with the SDK files self-hosted to keep the "no CDN" rule. Reasons:

- `share.js`, `results.html`, `firestore.rules` and `SETUP-RESULTS.md` already target Firebase. That's sunk work, and the setup is already documented.
- The free tier (50k reads and 20k writes a day) covers a single-campus pilot many times over.
- It needs no server code. The security rules carry the logic.

Alternative: **Supabase** (Postgres, row-level security). It fits better if we expect relational reporting for partners, such as cohorts, classes and term-by-term comparisons. Switching later is possible if all data access goes through the storage adapter (§5).

**Keep the Cloudflare Worker** only for On Hold's AI calls, because the API key must never reach the browser.

## 3. Authentication

- **Methods:** passwordless email link, with Google sign-in as a second option. UCSC CruzID through SSO would need campus IT approval, so treat it as a later partnership item.
- **Account is optional.** The site never requires sign-in. Signing in offers "Keep my plan on all my devices".
- **Age:** the Terms already say 13+. Accounts follow the same rule.
- **Owner/admin:** a separate `admins` claim set through the Firebase Admin SDK or console. Don't rely on email matching: the current `results` rule needs `email_verified` at least.

## 4. Data model (Firestore collections; same shape as tables in Postgres)

```
users/{uid}
  createdAt, lang ('en'|'es'|'ko'|'zh'), college? , year? , consent {results:bool, reminders:bool, at}
  // no legal name required; display name optional

users/{uid}/plan/{itemId}
  pathId ('aid'|'credit'|...), text, done:bool, due?:date, createdAt, updatedAt

users/{uid}/paths/{pathId}
  step, done, guess, confidence, decidedOption, updatedAt        // mirrors slugo:state.paths

users/{uid}/calcs/{calcId}
  tool ('budget'|'loancost'|...), params {…numbers}, savedAt        // mirrors "Saved calculations"

users/{uid}/games/{gameId}
  bestScore, runs, lastRunAt, progress {…}                          // NOT the save blob; no real-finance data

results/{autoId}            // existing anonymous collection, unchanged contract (v:1)
  v, game, anon, day, phase, score, of, ans, right, learn, rec, change

cohorts/{cohortId}          // class/club mode (F4)
  name, ownerUid, joinCode, term, createdAt
cohorts/{cohortId}/members/{uid}   joinedAt
cohorts/{cohortId}/aggregates/{day} counts only, written by a Cloud Function or scheduled job

content/figures             // F5: the official numbers, one versioned doc
  version, checkedAt, values {LOAN_RATE, ORIG_FEE, FED_STD, ...}, sources {key: {url, period}}
content/campusUpdates       // replaces assets/campus-updates.js when an admin UI exists
```

**Never synced:** `scReal_*` and `slugReal_*` (students' real budget numbers), and anything typed into calculators unless the student saves it explicitly. The Privacy Policy promises this. Changing it means changing the policy first and asking for consent again.

## 5. API and integration shape

There's no custom REST API at first: the client talks to Firestore under security rules. The seams in our own code are:

- **`assets/store.js` storage adapter** (designed in the frontend report §9). It has a synchronous read API backed by localStorage and an optional write-behind `remote` adapter. Calls are `SlugStore.ns('slugo:').get/set`, `useRemote(adapter)` and `eraseAll()`. A key registry marks each key's sensitivity, and anything marked `pii:'financial'` is never sent. **This can be built now, with no backend**, and it makes adding a backend later a one-file change.
- **Sync rules:** on sign-in, merge local into remote (newest `updatedAt` wins per item). Afterwards, writes go to local first, then to remote. Offline keeps working.
- **Server-side functions needed:** (1) cohort aggregates, (2) account deletion, which cascades `users/{uid}/**` (required by the policy's 30-day deletion promise), (3) the yearly purge of `results` older than 3 years (another policy promise, done by hand today). These run as Cloud Functions on the Blaze plan or as a scheduled GitHub Action calling the Admin API. The Action stays free.
- **Worker (`/on-hold`):** enforce the turn cap on the server (keyed by a signed session token, not by browser-supplied history). Make the rate limit mandatory. Use a per-day global budget counter in KV or Durable Objects that switches back to scripted mode when it's spent. Limit the CSP to the exact Worker host.

## 6. Analytics

- **Phase 1 (free, no backend):** GoatCounter page views plus about 6 named events: checkup completed, decision completed, calculator saved, video played to 75%, game started and game finished. Respect GPC/DNT, as the current code does.
- **Phase 2:** learning outcomes from `results` (pre/post quiz gains by game), reported as totals only, per the policy.
- **Not planned:** session replay, ad pixels or fingerprinting. These would contradict the Privacy Policy.

## 7. Administrative content management

- **Step 1 (no backend):** move figures, campus dates, decision copy and video metadata into JSON files under `assets/data/`. Editing them on GitHub with PR preview is the "CMS". Tests validate the JSON (every figure has a source and a period).
- **Step 2 (if non-developers edit often):** a small admin page behind the `admin` claim that writes `content/*` docs, with the site reading them at runtime and falling back to the bundled JSON. Only worth it if campus partners update content themselves.

## 8. Security and privacy requirements before any backend feature goes live

1. Update `assets/legal.js` (all 4 languages) and bump `LEGAL.updated` **before** collecting anything new. Rename the consent key so everyone is asked again.
2. Harden the Firestore rules: type-check list elements, cap sizes, require `email_verified` or an admin claim for reads, and turn on App Check.
3. Neutralise spreadsheet formulas in the CSV export.
4. Restrict the API key to the site's domain, and turn on 2FA for every owner account.
5. Use a custom domain (F6) so storage isn't shared with other `github.io` projects.
6. Make deletion requests self-serve for signed-in users.

## 9. Cost estimate (assumptions to confirm)

| Item | Pilot (≤ 2,000 students) | Notes |
|---|---|---|
| Firebase Spark | $0 | Within free limits. The Blaze plan is needed only for Cloud Functions, and is pay as you go with a budget alert. |
| GoatCounter | $0 | Free for non-commercial use. Confirm it still applies if the project becomes a business. |
| Custom domain | ~$12/yr | |
| On Hold live AI | Variable | Set a monthly cap in the Anthropic Console and in the Worker. Price it per conversation before launch. |
| Video hosting (Release assets) | $0 | Watch GitHub bandwidth: about 15k full plays a month at 6.5 MB each. |
