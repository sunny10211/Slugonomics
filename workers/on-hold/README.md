# On Hold · live characters (optional)

The On Hold game works without this. By default every character follows a
written script in the browser and nothing is sent anywhere.

This Worker lets Claude play the characters instead, so they can answer
anything a player says. The game's scoring doesn't change: Claude reports
which moves the player made, and the game scores them with the same rules.
If the Worker is down, slow, over its limit or out of budget, the call keeps
going on the script.

## Turn it on (about 15 minutes)

1. **Before going live:** update the Privacy Policy (`assets/legal.js`) to say
   that On Hold sends what players type to Anthropic to write replies, that
   Slugonomics stores none of it, and set an age rule for this feature
   (18+, or follow Anthropic's requirements for minors). The game already shows
   a "don't type real personal details" note in live mode.
2. Create an API key in the Anthropic Console and **set a monthly spend limit**
   there (Settings → Limits).
3. Install Node 20+, then in this folder:
   ```
   npm install
   npx wrangler login            # free Cloudflare account
   npx wrangler secret put ANTHROPIC_API_KEY
   npx wrangler deploy
   ```
   Wrangler prints the address, like `https://on-hold.<you>.workers.dev`.
4. Paste that address into `assets/config.js` as `onHoldEndpoint` and publish
   the site. The game switches to live characters on its own.

To switch back to scripts at any time, empty `onHoldEndpoint`.

## Settings (`wrangler.toml`)

- `MODEL`: `claude-opus-5-5` by default. A cheaper model works too.
- `ALLOWED_ORIGINS`: the sites allowed to call the Worker.
- `MAX_TURNS`: longest call, in player lines.
- Optional: add a Cloudflare rate-limiting binding named `RATE_LIMITER`
  (see Cloudflare's "Rate Limiting" docs for Workers) to cap calls per visitor.

## Cost

Each player line is one short request with a cached system prompt. A whole
call is roughly 8 to 12 requests. Check real usage in the Console after a few
test calls before sharing widely.

## Status

Written to the Claude API docs, but **not yet run against the live API**
(there was no key when it was built). Test a call end to end with
`npx wrangler dev` before turning it on for everyone.
