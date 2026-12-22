# Turning on anonymous results (about 10 minutes)

Until these steps are done, result sharing stays **off**: students never see the
sharing prompt, nothing is sent, and the site works exactly as before.

What gets collected once it's on (only from students who tap **Share anonymously**):
which game, quiz answers before and after, survey ratings, optional comment,
and the date. Never names, emails, real budgets or anything typed into the calculators.

## 1. Create the Firebase project
1. Go to <https://console.firebase.google.com> → **Add project** → name it `slugonomics` (Google Analytics: off).
2. **Build → Firestore Database → Create database** → *Production mode* → location `us-west2` (Los Angeles).
3. **Build → Authentication → Get started → Email/Password → Enable**.
4. **Authentication → Users → Add user**: your own email + a strong password. This is the only account that can read results.

## 2. Publish the security rules
1. Open `firestore.rules` from this repo and replace `OWNER_UID` with the owner's **User UID**
   (Authentication → Users → the "User UID" column, next to the email from step 1.4).
2. Firebase console → **Firestore → Rules** → paste the whole file → **Publish**.

These rules let anyone *add* a well-formed result but never read, change or delete one.
Only your account can read.

## 3. Connect the site
1. Firebase console → ⚙ **Project settings → General → Your apps → Web (`</>`)** → register an app.
2. Copy `apiKey` and `projectId` into `assets/config.js`:
   ```js
   firebaseApiKey: "AIza...",
   firebaseProjectId: "slugonomics-xxxx",
   ```
   (A Firebase web API key is meant to be public; the rules above are what protect the data.)
3. **Authentication → Settings → Authorized domains** → add `sunny10211.github.io`.

## 4. Page counts (optional, 2 minutes)
1. Sign up at <https://www.goatcounter.com> (free for non-commercial sites, no cookies, no personal data).
2. Put your site code in `assets/config.js` → `goatcounterCode: "slugonomics"`.

## 5. Check it
- Open the site, play a game, finish the first quiz → the sharing prompt appears → **Share anonymously**.
- Open `results.html` on the site, sign in with your owner account → your row shows up.
- `results.html?demo` previews the page with sample data any time.
- Students can switch sharing on or off from the site footer.

## 6. Privacy promises you must keep
The Privacy Policy (`index.html#privacy`, text in `assets/legal.js`) makes these promises. Keep them, or change the policy first.
- **Contact:** set `contactEmail` in `assets/config.js` to a project inbox you check (not a personal address). Until then the policy shows the LinkedIn link.
- **Deletion requests within 30 days:** a student sends their anonymous code from the Privacy page.
  Firebase console → **Firestore → Data → results** → filter `anon == <code>` → delete each row. Reply when done.
- **Delete results after three years at most.** Put a yearly reminder on your calendar.
- **Report totals only**, never individual rows or comments that could identify someone.
- **Anything new to collect?** Update `assets/legal.js` and bump `LEGAL.updated` *before* shipping it, and ask for consent again
  (change the `slugShare.consent` key name in `assets/share.js` so everyone is asked fresh).

## 7. Extra hardening (optional, recommended once results are on)
- Firebase console → **App Check** → register the web app with reCAPTCHA Enterprise and enforce it for Firestore, so only your site can write rows. (Add `https://www.google.com` and `https://www.gstatic.com` to the Content-Security-Policy `script-src` and `frame-src` in each page if you do.)
- Google Cloud console → **APIs & Services → Credentials** → your browser API key → *Application restrictions: Websites* → `https://sunny10211.github.io/*`.
- Turn on **two-step verification** for the Google account that owns the Firebase project and for GitHub.
