/* On Hold · live mode (off until an endpoint is set)
   When assets/config.js has onHoldEndpoint, each player line goes to the
   On Hold Worker (workers/on-hold), which asks Claude to play the character.
   The Worker returns { moves: [...], reply: "..." }. The engine scores the
   moves with the same rules as the scripted version, so both modes play alike.
   Each call sends its case sheet (this play's amounts and dates) and the
   level's thresholds, so the live character uses the same numbers as the papers.
   Any error, timeout or spending cap → the game quietly switches to the script. */
(function () {
  "use strict";
  var GENERAL = ["ask", "accept", "yes", "no", "thanks", "polite", "hostile", "threat", "refuse", "bye"];
  function endpoint() { var c = window.SLUGO_CONFIG || {}; return (c.onHoldEndpoint || "").trim(); }
  function allowed(spec) {
    var keys = Object.keys(spec.moves || {});
    if (spec.mode === "scam") return keys.concat(["shareCode", "shareInfo", "agree"]);
    return keys.concat(GENERAL, (spec.bonus || []).map(function (b) { return b.key; }));
  }
  window.OnHoldLive = {
    enabled: function () { return /^https:\/\//.test(endpoint()); },
    turn: function (spec, transcript, ctx, text) {
      var ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 12000);
      return fetch(endpoint(), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ call: spec.id, text: String(text).slice(0, 600), history: transcript.slice(-20), state: ctx, sheet: spec.tokens || {}, need: { full: spec.needFull, partial: spec.needPartial } }),
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error("live " + r.status);
        return r.json();
      }).then(function (j) {
        if (!j || typeof j.reply !== "string" || !Array.isArray(j.moves)) throw new Error("bad live reply");
        var ok = allowed(spec), found = {};
        j.moves.forEach(function (m) { if (ok.indexOf(m) !== -1) found[m] = true; });
        return { found: found, reply: j.reply.slice(0, 600) };
      });
    }
  };
})();
