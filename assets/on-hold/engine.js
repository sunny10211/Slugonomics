/* On Hold · call engine
   Every call is a character with a hidden rulebook (see calls.js). The engine
   reads what the player says, finds the moves they made, moves the meters and
   decides how the character answers.

   Two ways to drive it:
   - Demo mode (default): moves are found with the patterns in calls.js and the
     character answers with the written lines. Nothing leaves the device.
   - Live mode: an AI reads the line instead. It returns the moves it found and
     an in-character reply, and the engine scores them with the same rules, so
     the game plays the same in both modes. See live.js.
   UI surface: OnHold.createCall(spec) → { open, respond, hint, hangUp, decline, state } */
(function () {
  "use strict";

  var G = {
    polite: /(please|thank|appreciate|i understand|i get it|i know (you|it'?s)|sorry|hope (you|your)|no worries|totally fair|fair enough)/,
    thanks: /(thank|appreciate)/,
    hostile: /(stupid|ridiculous|bullshit|\bbs\b|rip ?off|\bjoke\b|wtf|\bdamn|\bhell\b|shut up|idiot|greedy|f+u+c+k|\bshit|screw (you|this)|are you kidding|\bscam\b|\bscamm)/,
    threat: /(\bsue\b|lawyer|attorney|illegal|small claims|report you|take (you|this) to court|better business bureau|\bbbb\b)/,
    accept: /(^|\b)(ok|okay|sure|deal|yes|yeah|yep|fine|that works|sounds good|i'?ll take|i accept|works for me|let'?s do (it|that))\b/,
    yes: /^\s*(yes|yeah|yep|yup|it is|it has|it was|i did|already|correct|mhm|of course|sure)/,
    no: /^\s*(no|nope|nah|not really|turn it off|i don'?t)/,
    bye: /\b(bye|goodbye|have a (good|great|nice) (one|day|night|weekend)|talk (to you )?later)\b/,
    greet: /^(hi|hey|hello|good (morning|afternoon|evening))\b/
  };

  function norm(s) { return String(s || "").toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim(); }
  function shouty(raw) {
    var letters = String(raw).replace(/[^A-Za-z]/g, "");
    return (letters.length >= 12 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.7) || /!!!/.test(raw);
  }
  // join scripted lines naturally: one "Okay" per reply is plenty
  function tidy(lines) {
    var said = false;
    return lines.map(function (x) {
      if (/^(okay|ok)[.,]/i.test(x)) { if (said) { x = x.replace(/^(okay|ok)[.,]\s*/i, ""); x = x.charAt(0).toUpperCase() + x.slice(1); } said = true; }
      return x;
    }).filter(Boolean);
  }
  function grade(score) {
    return score >= 85 ? "A" : score >= 70 ? "B" : score >= 50 ? "C" : score >= 30 ? "D" : "F";
  }

  /* ------------------------------------------------------------------ */
  /* Negotiation calls (you call them, you want something)              */
  /* ------------------------------------------------------------------ */
  function negotiation(C) {
    var L = C.lines, O = C.outcomes;
    var s = {
      patience: C.patience, turn: 0, hits: {}, quotes: {}, deal: "none", won: 0,
      offered: false, asks: 0, hostile: 0, hints: 0, lastQ: null, ended: false, endReason: null,
      bad: [], rot: {}, bonus: {}
    };
    function pick(key, arr) { if (typeof arr === "string") return arr; var i = s.rot[key] || 0; s.rot[key] = i + 1; return arr[i % arr.length]; }
    function cs() { var n = 0; for (var k in C.moves) if (s.hits[k] && C.moves[k].pts) n += C.moves[k].pts; return n; }
    function clamp() { s.patience = Math.max(0, Math.min(100, s.patience)); }
    function mark(k, raw) { if (!s.hits[k]) { s.hits[k] = true; s.quotes[k] = raw; return true; } return false; }

    function detect(t, raw) {
      var f = {};
      for (var k in C.moves) if (C.moves[k].re && C.moves[k].re.test(t)) f[k] = true;
      if (C.askRe.test(t)) f.ask = true;
      (C.bonus || []).forEach(function (b) { if (b.re.test(t)) f[b.key] = true; });
      for (var g in G) if (G[g].test(t)) f[g] = true;
      if (C.threatRe && C.threatRe.test(t)) f.threat = true;
      if (C.refuseRe && C.refuseRe.test(t)) f.refuse = true;
      if (shouty(raw)) f.hostile = true;
      return answers(f, t);
    }
    function answers(f, t) {           // short answers to the character's own question count
      if (s.lastQ === "who" && !f.hostile && t.length > 1 && C.moves.identify) f.identify = true;
      if (s.lastQ && s.lastQ !== "who" && C.followUp && C.followUp.move === s.lastQ) {
        var ans = C.followUp.answer === "no" ? f.no : C.followUp.answer === "yes" ? f.yes : false;
        if (ans) f[s.lastQ] = true;
      }
      return f;
    }

    function end(reason, line, out) { s.ended = true; s.endReason = reason; if (line) out.reply.push(line); }

    function respond(raw, live) {
      var out = { reply: [], events: [] };
      if (s.ended) { out.state = snap(); return out; }
      var t = norm(raw);
      s.turn++;
      var f = live && live.found ? answers(Object.assign({}, live.found), t) : detect(t, raw);
      if (live && live.found && shouty(raw)) f.hostile = true;
      s.lastQ = null;
      if (s.turn > 1) s.patience -= C.decay;

      if (f.hostile) {
        s.hostile++; s.patience -= 22; s.bad.push(raw);
        out.events.push({ bad: true, text: C.char.first + "'s patience −22. You got heated." });
        if (s.hostile >= 2 || s.patience <= 0) end("hostile", L.hostile[1], out);
        else out.reply.push(L.hostile[0]);
        clamp(); return finish(out, live);
      }
      if (f.threat) {
        s.patience -= 15; s.bad.push(raw);
        out.events.push({ bad: true, text: "Leading with a threat shuts the door. Patience −15" });
        out.reply.push(L.threat);
        clamp(); return finish(out, live);
      }
      if (f.refuse && L.refuse) {
        s.patience -= 18; s.bad.push(raw);
        out.events.push({ bad: true, text: C.refuseEv || "That made things worse. Patience −18" });
        out.reply.push(L.refuse);
        clamp(); return finish(out, live);
      }

      var acks = [];
      Object.keys(C.moves).forEach(function (k) {
        var m = C.moves[k];
        if (f[k] && mark(k, raw)) {
          s.patience += m.pat || 0;
          if (m.ev) out.events.push({ text: m.ev });
          if (m.ack) acks.push(pick("ack" + k, m.ack));
        }
      });
      if (f.polite && !s.hits.polite) { s.hits.polite = true; s.patience += 6; out.events.push({ text: "Calm and polite. Patience +6" }); }
      clamp();

      var decided = false;
      // they already asked and just made their case stronger: the character reconsiders on their own
      var reconsider = !C.noReconsider && !f.ask && s.asks > 0 && s.deal === "none" && acks.length > 0 && cs() >= C.needPartial && !(s.offered && cs() < C.needFull);
      if (f.ask && s.deal === "full") { out.reply = acks.concat(L.already); decided = true; }
      else if (f.ask || reconsider) {
        if (f.ask) { mark("ask", raw); s.asks++; }
        var c = cs();
        if (c >= C.needFull && s.patience > 12) {
          s.deal = "full"; s.won = O.full.won;
          out.events.push({ win: true, text: O.full.ev });
          out.reply = acks.concat(O.full.line);
        } else if (c >= C.needPartial) {
          if (s.offered) out.reply = acks.concat(O.partial.again);
          else { s.offered = true; out.events.push({ text: O.partial.hintEv || "A partial offer. Take it, or make a stronger case first." }); out.reply = acks.concat(O.partial.offer); }
        } else {
          out.reply = acks.concat(s.asks <= 1 ? O.low[0] : O.low[1]);
          if (s.asks > 1 && f.ask) s.patience -= 6;
        }
        decided = true;
      } else if (s.offered && s.deal === "none" && f.accept && !acks.length) {
        s.deal = "partial"; s.won = O.partial.won;
        out.events.push({ win: true, text: O.partial.ev });
        out.reply = acks.concat(O.partial.accept);
        decided = true;
      }

      (C.bonus || []).forEach(function (b) {
        if (!f[b.key]) return;
        if (s.deal !== "none" || b.anytime) {
          if (mark(b.key, raw)) { s.bonus[b.key] = true; out.events.push({ win: true, text: b.ev }); }
          if (decided) out.reply.push(b.ok); else { out.reply = acks.concat(b.ok); decided = true; }
        } else if (!decided) { out.reply = acks.concat(b.early); decided = true; }
      });

      if (f.thanks) {
        if (s.deal !== "none" && mark("thanks", raw)) {
          out.events.push({ text: "Good close. People remember how a call ends." });
          s.patience += 6;
          if (!decided) { out.reply = acks.concat(L.thanksAfter); decided = true; }
        } else if (!decided && !acks.length) { out.reply = [L.thanksBefore]; decided = true; }
      }

      if (!decided) {
        if (acks.length) {
          out.reply = acks;
          var fu = C.followUp;
          if (s.deal !== "none") out.reply.push(L.anything);
          else if (fu && !s.hits[fu.move] && fu.after.some(function (k) { return s.hits[k]; })) { out.reply.push(fu.q); s.lastQ = fu.move; }
          else out.reply.push(pick("nudge", cs() >= C.needPartial ? L.nudgeStrong : L.nudgeWeak));
        } else if (Object.keys(C.moves).some(function (k) { return f[k] && s.hits[k]; })) {
          out.reply = [pick("heard", ["Right, you mentioned that.", "Yes, I've got that."])];
          var fu2 = C.followUp;
          if (s.deal !== "none") out.reply.push(L.anything);
          else out.reply.push(pick("nudge", cs() >= C.needPartial ? L.nudgeStrong : L.nudgeWeak));
        } else if (f.bye) {
          end("bye", s.deal !== "none" ? L.byeGood : L.byeFlat, out);
        } else if (C.moves.identify && !s.hits.identify && (s.turn === 1 || G.greet.test(t))) {
          out.reply = [L.who]; s.lastQ = "who";
        } else {
          s.patience -= 6; clamp();
          out.reply = [pick("confused", L.confused)];
        }
      }

      if (!s.ended && f.bye && decided) end("bye", s.deal !== "none" ? L.byeGood : L.byeFlat, out);
      var allBonus = (C.bonus || []).every(function (b) { return s.hits[b.key]; });
      if (!s.ended && s.deal === "full" && allBonus && s.hits.thanks) end("done", null, out);
      if (!s.ended && (s.patience <= 0 || s.turn >= C.maxTurns)) end("timeout", L.timeout, out);
      clamp();
      return finish(out, live);
    }

    function finish(out, live) {
      if (live && live.reply) out.reply = [live.reply];   // the AI's words, the engine's scoring
      else out.reply = tidy(out.reply);
      out.state = snap();
      return out;
    }

    function hint() {
      s.hints++;
      var order = s.deal === "none" ? (s.offered ? C.hints.offered : C.hints.before) : C.hints.after;
      for (var i = 0; i < order.length; i++) {
        var k = order[i];
        if (k === "identify" && s.turn > 1) continue;
        if (!s.hits[k]) return C.coach[k];
      }
      return s.deal === "none" ? C.coach.ask : C.coach.done;
    }

    function snap() {
      var c = cs();
      var mood = s.deal === "full" ? ["Happy to help", "warm", "smile"]
        : s.patience >= 70 && c >= C.needPartial ? ["On your side", "warm", "smile"]
        : s.patience >= 48 ? ["Listening", "", "neutral"]
        : s.patience >= 28 ? ["Guarded", "", "flat"] : ["Irritated", "cold", "frown"];
      var nb = (C.bonus || []).length || 1, gotB = 0;
      (C.bonus || []).forEach(function (b) { if (s.hits[b.key]) gotB++; });
      var score = (s.deal === "full" ? 60 : s.deal === "partial" ? 30 : 0)
        + (s.deal !== "none" ? Math.round(15 * gotB / nb) : 0)
        + Math.round(s.patience / 100 * 20)
        + (s.hits.thanks ? 5 : 0) - s.hints * (C.hintCost || 3) - s.hostile * 10;
      score = Math.max(0, Math.min(100, score));
      return {
        kind: "negotiation", patience: s.patience, meter2: c / C.levMax, meter2Txt: c === 0 ? "Not made yet" : c >= C.needFull ? "Strong" : c >= C.needPartial ? "Okay" : "Weak",
        deal: s.deal, won: s.won, max: C.max, turn: s.turn,
        mood: mood[0], moodTone: mood[1], face: mood[2], ended: s.ended, endReason: s.endReason,
        hits: Object.assign({}, s.hits), quotes: Object.assign({}, s.quotes), bad: s.bad.slice(),
        hints: s.hints, offered: s.offered, score: score, grade: grade(score),
        opinion: s.patience >= 60 ? "Good" : s.patience >= 35 ? "Okay" : "Strained"
      };
    }

    return {
      open: function () { return { reply: [L.open], events: [], state: snap() }; },
      respond: respond, hint: hint, state: snap,
      hangUp: function () { if (!s.ended) { s.ended = true; s.endReason = "hangup"; } return snap(); },
      context: function () { return { caseNow: cs(), deal: s.deal, offered: s.offered, patience: s.patience, hits: Object.keys(s.hits) }; }
    };
  }

  /* ------------------------------------------------------------------ */
  /* Scam call (they call you, they want something)                     */
  /* ------------------------------------------------------------------ */
  function scam(C) {
    var s = { stage: 0, turn: 0, hits: {}, quotes: {}, lost: false, lostHow: null, ended: false, endReason: null, hints: 0, codeSent: false, rot: {} };
    function mark(k, raw) { if (!s.hits[k]) { s.hits[k] = true; s.quotes[k] = raw; return true; } return false; }
    function detect(t, raw) {
      var f = {};
      for (var k in C.moves) if (C.moves[k].re.test(t)) f[k] = true;
      if (/\b\d{4,8}\b/.test(t) && s.codeSent) f.shareCode = true;
      if (/\b\d{12,19}\b/.test(t.replace(/[\s-]/g, ""))) f.shareInfo = true;
      if (s.stage >= 4 && G.accept.test(t) && !f.refuse && !f.doubt) f.agree = true;
      if (s.codeSent && G.no.test(t) && !f.agree) f.refuse = true;
      if (/(who is this|who are you|who'?s calling)/.test(t)) f.doubt = true;
      return f;
    }
    function end(reason, line, out) { s.ended = true; s.endReason = reason; if (line) out.reply.push(line); }

    function respond(raw, live) {
      var out = { reply: [], events: [] };
      if (s.ended) { out.state = snap(); return out; }
      var t = norm(raw); s.turn++;
      var f = live && live.found ? Object.assign(detect(t, raw), live.found) : detect(t, raw);

      if (f.shareCode || f.shareInfo || f.agree) {
        s.lost = true; s.lostHow = f.shareCode ? "code" : f.shareInfo ? "info" : "transfer";
        mark(s.lostHow === "code" ? "shareCode" : s.lostHow === "info" ? "shareInfo" : "agree", raw);
        out.events.push({ bad: true, text: C.lostEv[s.lostHow] });
        end("lost", C.lines.gotIt, out);
        return finish(out, live);
      }
      if (f.refuse && mark("refuse", raw)) out.events.push({ win: true, text: "You refused to share it. Good." });
      if (f.doubt && mark("doubt", raw)) out.events.push({ win: true, text: "You questioned the caller. Real banks expect that." });
      if (f.callback) {
        mark("callback", raw);
        out.events.push({ win: true, text: "You're calling the real number yourself. That's the move." });
        end("callback", C.lines.panic, out);
        return finish(out, live);
      }
      if (f.refuse || f.doubt) out.reply.push(pickRot("push", C.lines.push));

      s.stage++;
      var st = C.stages[Math.min(s.stage, C.stages.length - 1)];
      if (st.sendsCode && !s.codeSent) { s.codeSent = true; out.code = C.code; }
      if (st.giveUp) { out.reply.push(st.line); end("gaveup", null, out); return finish(out, live); }
      out.reply.push(st.line);
      return finish(out, live);
    }
    function pickRot(key, arr) { var i = s.rot[key] || 0; s.rot[key] = i + 1; return arr[i % arr.length]; }
    function finish(out, live) { if (live && live.reply && !s.lost) out.reply = [live.reply]; out.state = snap(); return out; }
    function hint() {
      s.hints++;
      if (!s.codeSent) return C.coach.early;
      if (!s.hits.refuse) return C.coach.code;
      return C.coach.callback;
    }
    function snap() {
      var pressure = Math.min(1, s.stage / (C.stages.length - 2));
      var score = s.lost ? 0 : 50 + (s.hits.refuse ? 20 : 0) + (s.hits.callback ? 15 : 0) + (s.hits.doubt ? 10 : 0) + (s.ended && s.stage <= 3 ? 5 : 0) - s.hints * (C.hintCost || 3);
      if (!s.lost && (s.endReason === "declined" || s.endReason === "hangup")) score = Math.max(score, s.endReason === "declined" ? 75 : 70);
      score = Math.max(0, Math.min(100, score));
      var face = s.ended && !s.lost ? "frown" : "smile";
      return {
        kind: "scam", patience: Math.round((1 - pressure) * 100), meter2: pressure, meter2Txt: pressure < .34 ? "Low" : pressure < .67 ? "Rising" : "High",
        deal: s.lost ? "none" : "full", won: s.lost ? 0 : C.max, max: C.max, lost: s.lost, lostHow: s.lostHow, turn: s.turn,
        mood: s.lost ? "Got what he wanted" : s.stage >= 3 ? "Pushy" : "Friendly", moodTone: s.stage >= 3 ? "cold" : "", face: face,
        ended: s.ended, endReason: s.endReason, hits: Object.assign({}, s.hits), quotes: Object.assign({}, s.quotes), bad: [],
        hints: s.hints, score: score, grade: grade(score), opinion: ""
      };
    }
    return {
      open: function () { return { reply: [C.stages[0].line], events: [], state: snap() }; },
      respond: respond, hint: hint, state: snap,
      hangUp: function () { if (!s.ended) { s.ended = true; s.endReason = s.turn === 0 ? "declined" : "hangup"; } return snap(); },
      decline: function () { s.ended = true; s.endReason = "declined"; return snap(); },
      context: function () { return { stage: s.stage, codeSent: s.codeSent, hits: Object.keys(s.hits) }; }
    };
  }

  window.OnHold = {
    createCall: function (spec) { return spec.mode === "scam" ? scam(spec) : negotiation(spec); },
    grade: grade
  };
})();
