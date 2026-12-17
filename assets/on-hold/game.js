/* On Hold · game UI
   Screens: hub (all calls) → brief (your file) → call → debrief.
   Progress is kept only on this device (localStorage "slugo:onhold:v1"). */
(function () {
  "use strict";
  var CALLS = window.ON_HOLD_CALLS || [];
  var FACE = window.OnHoldFace, ENGINE = window.OnHold, LIVE = window.OnHoldLive;
  var app = document.getElementById("app");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KEY = "slugo:onhold:v1", SKEY = "slugo:onhold:sound";
  var WON_WORD = { landlord: "won back", bank: "won back", card: "saved a year", aid: "in possible aid", job: "more this school year", scam: "kept safe" };

  /* ---------------- helpers ---------------- */
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function byId(id) { for (var i = 0; i < CALLS.length; i++) if (CALLS[i].id === id) return CALLS[i]; return null; }
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { best: {} }; } catch (e) { return { best: {} }; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode: progress just isn't kept */ } }
  function face(spec, cls) { return '<div class="pf ' + (cls || "") + '">' + FACE.svg(spec.char.look, spec.char.name) + "</div>"; }
  function countUp(el, to, ms) {
    if (reduce || !ms) { el.textContent = money(to); return; }
    var from = parseInt(String(el.textContent).replace(/[^0-9]/g, ""), 10) || 0, t0 = performance.now();
    (function step(t) { var k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = money(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, reduce ? Math.min(ms, 200) : ms); }); }

  /* ---------------- sound (synthesized, no files) ---------------- */
  var Sound = (function () {
    var ctx = null, on = (function () { try { return localStorage.getItem(SKEY) !== "off"; } catch (e) { return true; } })(), loop = null;
    function ac() { if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); } if (ctx && ctx.state === "suspended") ctx.resume(); return ctx; }
    function tone(freqs, start, dur, vol, type) {
      var c = ac(); if (!c || !on) return;
      var g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime + start);
      g.gain.linearRampToValueAtTime(vol, c.currentTime + start + 0.015);
      g.gain.setValueAtTime(vol, c.currentTime + start + dur - 0.03);
      g.gain.linearRampToValueAtTime(0, c.currentTime + start + dur);
      g.connect(c.destination);
      freqs.forEach(function (f) { var o = c.createOscillator(); o.type = type || "sine"; o.frequency.value = f; o.connect(g); o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.02); });
    }
    return {
      get on() { return on; },
      toggle: function () { on = !on; try { localStorage.setItem(SKEY, on ? "on" : "off"); } catch (e) {} if (!on) this.stop(); return on; },
      ringback: function () { tone([440, 480], 0, 1.6, 0.05); },
      ringtone: function () { var self = this; self.stop(); function burst() { tone([660, 880], 0, 0.18, 0.05, "triangle"); tone([660, 880], 0.25, 0.18, 0.05, "triangle"); tone([660, 880], 0.5, 0.18, 0.05, "triangle"); } burst(); loop = setInterval(burst, 1700); },
      stop: function () { if (loop) { clearInterval(loop); loop = null; } },
      pickup: function () { this.stop(); tone([520], 0, 0.06, 0.05, "square"); tone([780], 0.07, 0.08, 0.04); },
      msg: function () { tone([660], 0, 0.06, 0.025); tone([880], 0.07, 0.07, 0.02); },
      sms: function () { tone([1046], 0, 0.09, 0.05, "triangle"); tone([1318], 0.11, 0.12, 0.05, "triangle"); },
      win: function () { tone([523], 0, 0.1, 0.05, "triangle"); tone([659], 0.1, 0.1, 0.05, "triangle"); tone([784], 0.2, 0.22, 0.05, "triangle"); },
      bad: function () { tone([330], 0, 0.14, 0.04, "sawtooth"); tone([247], 0.15, 0.2, 0.04, "sawtooth"); },
      hangup: function () { this.stop(); [0, 0.22, 0.44].forEach(function (s) { tone([480, 620], s, 0.14, 0.04); }); }
    };
  })();
  function soundBtn(btn) {
    function paint() { btn.setAttribute("aria-pressed", Sound.on ? "true" : "false"); btn.innerHTML = (Sound.on ? "🔊" : "🔇") + " <span>Sound " + (Sound.on ? "on" : "off") + "</span>"; }
    btn.addEventListener("click", function () { Sound.toggle(); paint(); }); paint();
  }
  soundBtn(document.getElementById("soundTop"));

  function topSteps(n) {
    var el = document.getElementById("topSteps");
    if (!n) { el.innerHTML = ""; el.removeAttribute("aria-label"); return; }
    el.setAttribute("aria-label", "Call " + n + " of " + CALLS.length);
    el.innerHTML = "<span>Call " + n + " of " + CALLS.length + "</span>" + CALLS.map(function (c) { return '<i class="' + (c.n <= n ? "on" : "") + '"></i>'; }).join("");
  }

  /* ---------------- hub ---------------- */
  function hub() {
    topSteps(0);
    var d = load(), total = 0, played = 0, possible = 0;
    CALLS.forEach(function (c) { possible += c.max; if (d.best[c.id]) { played++; total += d.best[c.id].won; } });
    var next = CALLS.filter(function (c) { return !d.best[c.id]; })[0] || CALLS[0];
    var heroFace = CALLS[0];
    var live = LIVE && LIVE.enabled();
    var el = h('<main class="hub">' +
      '<section class="hero"><div class="in"><div>' +
        '<p class="tag">A Slugonomics game · ' + CALLS.length + ' calls</p>' +
        '<h1>On Hold <span class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i></span></h1>' +
        '<p class="sub">The money calls nobody teaches you to make. <b>Use your own words.</b> Every character has a rulebook you can\'t see, and real dollars on the line.</p>' +
        '<div class="stats"><div class="stat"><b id="statWon">$0</b><span>won or kept so far</span></div><div class="stat"><b>' + played + ' / ' + CALLS.length + '</b><span>calls made</span></div><div class="stat"><b>' + money(possible) + '</b><span>on the line</span></div></div>' +
        '<div class="go"><a class="btn slug" href="#' + next.id + '">' + (played ? "Next call: " + esc(next.title) : "Start with call 1") + '</a><a class="btn ghost" style="color:#fff;box-shadow:inset 0 0 0 1.5px #ffffff40" href="#calls">See all calls</a></div>' +
      '</div>' +
      '<div class="phone" aria-hidden="true"><span class="cid">Westside Rentals</span>' + face(heroFace) + '<span class="nm">' + esc(heroFace.char.name) + '</span><span class="og">' + esc(heroFace.char.role) + '</span>' +
        '<div class="btns"><span class="no"><i><svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08a.996.996 0 0 1 0-1.41C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.39.39.39 1.02 0 1.41l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28a11.27 11.27 0 0 0-2.67-1.85.996.996 0 0 1-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"/></svg></i>Decline</span><span class="yes"><i><svg width="26" height="26" viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></i>Answer</span></div></div>' +
      '</div></section>' +
      '<div class="wrap"><section class="sect" id="calls"><div class="hd"><h2>Your calls</h2><p>Start anywhere. Each call takes 3 to 5 minutes, and you can replay any of them to beat your score.</p></div><div class="calls"></div></section>' +
      '<section class="sect"><div class="hd"><h2>How it works</h2></div><div class="steps3">' +
        '<div><b>01</b><h3>Read your file</h3><p>A lease, a statement, an offer. Everything you can use is in there.</p></div>' +
        '<div><b>02</b><h3>Make the call</h3><p>Type what you\'d really say. There are no answers to pick from, and patience runs out.</p></div>' +
        '<div><b>03</b><h3>See the rulebook</h3><p>After you hang up, see what they were allowed to give you and the exact words that get it.</p></div>' +
      '</div></section>' +
      '<p class="modebar">' + (live
        ? '<span>🟢</span><span><b>Live characters.</b> The people you call are played by AI, so they answer anything you say. What you type is sent to our AI provider to write their replies and is not stored by Slugonomics. Please don\'t type real personal details.</span>'
        : '<span>📝</span><span><b>Scripted characters.</b> In this version, each character follows a written script that reacts to what you say. Nothing you type leaves your device. Your scores are saved only on this device.</span>') + '</p>' +
      '</div></main>');
    var grid = el.querySelector(".calls");
    CALLS.forEach(function (c) {
      var b = d.best[c.id];
      var card = h('<button class="callcard' + (c.inbound ? " inbound" : "") + '" type="button">' +
        '<div class="top2">' + face(c) + '<div class="who2"><span class="n">' + (c.inbound ? "INCOMING" : "CALL 0" + c.n) + '</span><b>' + esc(c.char.name) + '</b><small>' + esc(c.char.org) + '</small></div></div>' +
        '<h3>' + esc(c.title) + '</h3><p>' + esc(c.tagline) + '</p>' +
        '<div class="foot2"><span class="stake">' + esc(c.stakeLabel) + '</span>' +
        (b ? '<span class="status"><span class="gr">' + b.grade + '</span>Best: ' + money(b.won) + '</span>' : '<span class="status new">New</span>') + '</div></button>');
      card.addEventListener("click", function () { location.hash = c.id; });
      grid.appendChild(card);
    });
    swap(el);
    countUp(el.querySelector("#statWon"), total, 900);
  }

  /* ---------------- brief ---------------- */
  function brief(spec) {
    topSteps(spec.n);
    var docs = spec.file.map(function (f) {
      var body = f.rows ? f.rows.map(function (r) { return '<div class="row ' + (r[2] || "") + '"><span>' + esc(r[0]) + '</span><span>' + esc(r[1]) + '</span></div>'; }).join("") : f.html;
      return '<div class="doc ' + f.cls + '"><h4><span>' + esc(f.h[0]) + '</span><span>' + esc(f.h[1]) + '</span></h4>' + body + '</div>';
    }).join("");
    var live = LIVE && LIVE.enabled();
    var el = h('<main class="brief">' +
      '<section><p class="tag">On Hold · ' + (spec.inbound ? "Incoming" : "Call " + spec.n) + ' · ' + esc(spec.title) + '</p>' +
        '<h1>' + spec.headline + '</h1><p class="lead">' + esc(spec.lead) + '</p>' +
        '<ul class="how">' + (spec.inbound
          ? '<li><b>1</b><div><strong>Answer, or don\'t.</strong> It\'s your phone.</div></li><li><b>2</b><div><strong>Talk like you would.</strong> Type what you\'d really say.</div></li><li><b>3</b><div><strong>See what was really going on.</strong> After the call, you\'ll see the playbook.</div></li>'
          : '<li><b>1</b><div><strong>Read your file.</strong> Everything you can use is on the right.</div></li><li><b>2</b><div><strong>Make the call.</strong> Type what you\'d actually say. ' + esc(spec.char.first) + '\'s patience drops a little every time you talk, so make each line count.</div></li><li><b>3</b><div><strong>See what was possible.</strong> After you hang up, you\'ll see what ' + esc(spec.char.first) + ' was allowed to give you.</div></li>') + '</ul>' +
        '<div class="go"><button class="btn slug" id="dial"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>' + (spec.inbound ? "Pick up your phone" : "Call " + esc(spec.char.first)) + '</button><a class="btn ghost" href="#">All calls</a></div>' +
        '<p class="fine">' + (live ? "Live: " + esc(spec.char.first) + " is played by AI. What you type is sent to our AI provider to write the replies. Don't type real personal details." : "Scripted: " + esc(spec.char.first) + " follows a written script that reacts to what you say. Nothing you type leaves your device.") + ' Names, places and amounts are made up.</p>' +
      '</section>' +
      '<section class="file" aria-label="Your file"><span class="stamp">' + esc(spec.stamp) + '</span>' + docs +
        '<div class="doc person">' + face(spec) + '<div><b>' + esc(spec.char.name) + '</b><small>' + esc(spec.char.role) + ', ' + esc(spec.char.org) + '. ' + esc(spec.char.blurb) + (spec.record ? ' You: <b style="display:inline;font-size:inherit">' + esc(spec.record) + '</b>' : "") + '</small></div></div>' +
      '</section></main>');
    el.querySelector("#dial").addEventListener("click", function () { startCall(spec); });
    swap(el);
  }

  /* ---------------- call ---------------- */
  function startCall(spec) {
    var eng = ENGINE.createCall(spec);
    var transcript = [];
    var useLive = !!(LIVE && LIVE.enabled());
    var scam = spec.mode === "scam";
    var busy = false, t0 = 0, clockT = null;
    var call = h('<div class="call ringing" role="dialog" aria-modal="true" aria-label="Call with ' + esc(spec.char.name) + '">' +
      '<aside class="side"><div class="bar"><i></i>On Hold · ' + (spec.inbound ? "Incoming" : "Call " + spec.n + " of " + CALLS.length) + '</div>' +
        '<div class="who"><div class="ring">' + face(spec) + '<span class="mood" id="mood">' + (spec.inbound ? "Incoming…" : "Calling…") + '</span></div>' +
          '<h2>' + esc(spec.char.name) + '</h2><p>' + esc(spec.char.role) + ' · ' + esc(spec.char.org) + '</p><div class="clock" id="clock">● ' + (spec.inbound ? "Incoming call" : "Calling…") + '</div></div>' +
        '<div class="meters">' +
          '<div class="meter"><div class="lab"><span>' + (scam ? "Pressure" : esc(spec.char.first) + "'s patience") + '</span><b id="m1t"></b></div><div class="track"><span id="m1"></span></div></div>' +
          '<div class="meter"><div class="lab"><span>' + (scam ? "Your money" : "Your case") + '</span><b id="m2t"></b></div><div class="track"><span id="m2"></span></div></div>' +
          '<div class="note"><b>Tip</b>' + (scam ? "Not every caller is who caller ID says." : "Talk like you would on a real call. Short and specific beats long and emotional.") + '</div>' +
        '</div></aside>' +
      '<section class="main"><div class="sms" id="sms" role="status"></div>' +
        '<div class="goal"><h3>' + spec.goal + '</h3><div class="won"><b id="wonAmt">' + (scam ? money(spec.max) : "$0") + '</b><span>' + esc(WON_WORD[spec.id] || "won back") + '</span></div></div>' +
        '<div class="log" id="log" aria-live="polite" aria-label="Call transcript"></div>' +
        '<form class="say" id="say"><label class="sr" for="line">What you say</label><textarea id="line" rows="1" placeholder="Say it in your own words…" autocomplete="off" disabled></textarea>' +
          '<button class="send" id="send" aria-label="Send" disabled><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#231B00" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
        '<div class="tools"><span style="display:flex;gap:14px;align-items:center"><button type="button" id="hint" disabled>Stuck? <span class="long">Get a </span>coach tip</button><span class="live' + (useLive ? " on" : "") + '" id="modeTag">' + (useLive ? "● Live AI" : "Scripted") + '</span></span><span style="display:flex;gap:10px;align-items:center"><button type="button" class="sound" id="soundCall"></button><button type="button" class="hang" id="hang">Hang up</button></span></div>' +
      '</section></div>');
    document.body.appendChild(call);
    document.body.style.overflow = "hidden";
    soundBtn(call.querySelector("#soundCall"));
    requestAnimationFrame(function () { call.classList.add("show"); });
    var log = call.querySelector("#log"), line = call.querySelector("#line"), send = call.querySelector("#send"), hintB = call.querySelector("#hint"), hang = call.querySelector("#hang");
    var pf = call.querySelector(".ring .pf");

    function add(cls, html) { var m = h('<div class="msg ' + cls + '">' + html + '</div>'); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
    function meters(st) {
      var m1 = call.querySelector("#m1"), m2 = call.querySelector("#m2");
      if (scam) {
        var p = Math.round(st.meter2 * 100);
        m1.style.width = Math.max(4, p) + "%"; m1.style.background = p > 66 ? "#E0614A" : p > 33 ? "#F0BC57" : "#6CCB98";
        call.querySelector("#m1t").textContent = st.meter2Txt;
        m2.style.width = st.lost ? "4%" : "100%"; m2.style.background = st.lost ? "#E0614A" : "#6CCB98";
        call.querySelector("#m2t").textContent = st.lost ? "Gone" : money(spec.max) + " safe";
      } else {
        m1.style.width = Math.max(3, st.patience) + "%";
        m1.style.background = st.patience >= 55 ? "linear-gradient(90deg,#2E7D4F,#6CCB98)" : st.patience >= 30 ? "linear-gradient(90deg,#B98C00,#F4C21B)" : "linear-gradient(90deg,#A4432A,#E0614A)";
        call.querySelector("#m1t").textContent = st.patience + "%";
        m2.style.width = Math.max(4, Math.round(st.meter2 * 100)) + "%"; m2.style.background = "var(--slug)";
        call.querySelector("#m2t").textContent = st.meter2Txt;
      }
      var mood = call.querySelector("#mood"); mood.textContent = st.mood; mood.className = "mood " + (st.moodTone || "");
      FACE.set(pf, st.face, st.moodTone === "warm");
      var w = call.querySelector("#wonAmt"); var target = scam ? (st.lost ? 0 : spec.max) : st.won;
      if (parseInt(w.textContent.replace(/[^0-9]/g, ""), 10) !== target) countUp(w, target, 700);
    }
    function clock() { var s = Math.floor((Date.now() - t0) / 1000); call.querySelector("#clock").textContent = "● " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + " on the line"; }
    function enable(on) { line.disabled = !on; send.disabled = !on || !line.value.trim(); hintB.disabled = !on; if (on) line.focus(); }
    function typing() { return add("them", '<span class="dots" aria-label="' + esc(spec.char.first) + ' is typing"><i></i><i></i><i></i></span>'); }

    async function say(replies, events, code) {
      for (var i = 0; i < replies.length; i++) {
        var dots = typing();
        await wait(Math.min(2300, 520 + replies[i].length * 14));
        dots.remove(); add("them", esc(replies[i])); Sound.msg();
      }
      if (code) { await wait(500); showSms(code); }
      for (var j = 0; j < (events || []).length; j++) {
        var e = events[j];
        await wait(260);
        add("sys" + (e.bad ? " bad" : ""), (e.bad ? "✕ " : "✦ ") + esc(e.text));
        if (e.win) Sound.win(); else if (e.bad) Sound.bad();
      }
    }
    function showSms(code) {
      var s = call.querySelector("#sms");
      s.innerHTML = '<small><span>💬 Messages · Bayline Bank</span><span>now</span></small><p><span>Your Bayline sign-in code is </span><b>' + esc(code) + '</b><span>. Don\'t share this code with anyone. We will never call you to ask for it.</span></p>';
      s.classList.add("show"); Sound.sms();
      setTimeout(function () { s.classList.add("mini"); }, reduce ? 4000 : 7000);
    }

    async function pickup() {
      call.classList.remove("ringing"); Sound.pickup();
      t0 = Date.now(); clockT = setInterval(clock, 1000); clock();
      var first = eng.open();
      meters(first.state);
      await say(first.reply, []);
      transcript.push({ who: "them", text: first.reply.join(" ") });
      enable(true);
    }

    // ringing
    if (spec.inbound) {
      Sound.ringtone();
      var inc = h('<div class="incoming"><button class="no" type="button"><i><svg width="28" height="28" viewBox="0 0 24 24" fill="#fff"><path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08a.996.996 0 0 1 0-1.41C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.39.39.39 1.02 0 1.41l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28a11.27 11.27 0 0 0-2.67-1.85.996.996 0 0 1-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z"/></svg></i>Decline</button><button class="yes" type="button"><i><svg width="28" height="28" viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg></i>Answer</button></div>');
      call.querySelector(".main").appendChild(inc);
      call.querySelector(".say").style.visibility = "hidden"; call.querySelector(".tools").style.visibility = "hidden";
      inc.querySelector(".yes").focus();
      inc.querySelector(".yes").addEventListener("click", function () { inc.remove(); call.querySelector(".say").style.visibility = ""; call.querySelector(".tools").style.visibility = ""; pickup(); });
      inc.querySelector(".no").addEventListener("click", function () { Sound.stop(); var st = eng.decline(); finish(st); });
    } else {
      Sound.ringback();
      var st0 = eng.state(); meters(st0); call.querySelector("#mood").textContent = "Calling…";
      wait(2300).then(pickup);
    }

    line.addEventListener("input", function () { send.disabled = !line.value.trim() || line.disabled; line.style.height = "auto"; line.style.height = Math.min(140, line.scrollHeight) + "px"; });
    line.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); call.querySelector("#say").requestSubmit(); } });
    call.querySelector("#say").addEventListener("submit", async function (e) {
      e.preventDefault();
      var text = line.value.trim(); if (!text || busy) return;
      busy = true; enable(false); line.value = ""; line.style.height = "auto";
      add("me", esc(text)); transcript.push({ who: "me", text: text });
      var out = null;
      if (useLive) {
        try {
          var ai = await LIVE.turn(spec, transcript, eng.context(), text);
          out = eng.respond(text, ai);
        } catch (err) {
          useLive = false;
          var tag = call.querySelector("#modeTag"); tag.textContent = "Scripted"; tag.className = "live";
          add("sys", "The live character isn't available right now, so this call continues with the script.");
        }
      }
      if (!out) out = eng.respond(text);
      meters(out.state);
      await say(out.reply, out.events, out.code);
      transcript.push({ who: "them", text: out.reply.join(" ") });
      meters(out.state);
      busy = false;
      if (out.state.ended) { await wait(900); finish(out.state); }
      else enable(true);
    });
    hintB.addEventListener("click", function () { add("coach", "<b>Coach:</b> " + esc(eng.hint())); meters(eng.state()); line.focus(); });
    hang.addEventListener("click", function () { if (busy) return; Sound.stop(); finish(eng.hangUp()); });

    var done = false;
    function finish(st) {
      if (done) return; done = true;
      clearInterval(clockT); Sound.hangup();
      add("sys" + (st.lost ? " bad" : ""), "Call ended");
      enable(false);
      setTimeout(function () {
        call.classList.remove("show");
        setTimeout(function () { call.remove(); document.body.style.overflow = ""; debrief(spec, st, transcript); }, reduce ? 0 : 320);
      }, reduce ? 0 : 700);
    }
  }

  /* ---------------- debrief ---------------- */
  function debrief(spec, st, transcript) {
    topSteps(spec.n);
    var d = load(), prev = d.best[spec.id];
    var won = spec.mode === "scam" ? (st.lost ? 0 : spec.max) : st.won;
    var isBest = !prev || st.score > prev.score;
    if (isBest) { d.best[spec.id] = { won: won, score: st.score, grade: st.grade }; save(d); }

    var title, lead;
    if (spec.mode === "scam") {
      title = st.lost ? "He got in." : st.endReason === "callback" ? "Scam stopped." : st.endReason === "declined" ? "You let it ring." : st.endReason === "gaveup" ? "He gave up." : "You hung up. Smart.";
      lead = st.lost ? "Your $1,340 is gone. In real life, call your bank right away using the number on your card, and report it." : "Your $1,340 is safe. Kevin was never from your bank.";
    } else {
      var O = spec.outcomes;
      title = st.deal === "full" ? O.full.title : st.deal === "partial" ? O.partial.title : O.none.title;
      var dot = function (x) { return /[.!?]$/.test(x) ? x : x + "."; };
      lead = st.deal === "full" ? "That's the best result possible on this call." : st.deal === "partial" ? "You got part of it. The full deal was possible." : "Nothing changed this time. The rulebook below shows what was possible.";
      if (st.endReason === "hostile") lead = spec.char.first + " ended the call. Getting heated closed the door.";
      if (st.endReason === "timeout") lead += " " + spec.char.first + " ran out of patience before you finished.";
      lead += " " + spec.char.first + "'s opinion of you: " + st.opinion + ".";
    }

    var labels = spec.debrief.labels, keys;
    if (spec.mode === "scam") keys = ["refuse", "doubt", "callback"];
    else keys = Object.keys(spec.moves).concat(["ask"], (spec.bonus || []).map(function (b) { return b.key; }), ["thanks"]);
    var moves = keys.map(function (k) {
      var lab = labels[k]; if (!lab) return "";
      var used = st.hits[k];
      return '<li class="' + (used ? "y" : "n") + '"><span class="ic">' + (used ? "✓" : "○") + '</span><div><strong>' + esc(lab[0]) + '</strong>' + (used && st.quotes[k] ? "<q>" + esc(st.quotes[k]) + "</q>" : "<small>" + esc(lab[1]) + "</small>") + '</div></li>';
    }).join("");
    if (spec.mode === "scam" && (st.endReason === "hangup" || st.endReason === "declined")) moves += '<li class="y"><span class="ic">✓</span><div><strong>' + esc(labels.hangup[0]) + '</strong><small>' + esc(labels.hangup[1]) + '</small></div></li>';
    if (st.lost) moves += '<li class="x"><span class="ic">✕</span><div><strong>' + esc(spec.lostEv[st.lostHow]) + '</strong>' + (st.quotes.shareCode || st.quotes.shareInfo || st.quotes.agree ? "<q>" + esc(st.quotes.shareCode || st.quotes.shareInfo || st.quotes.agree) + "</q>" : "") + '</div></li>';
    (st.bad || []).forEach(function (b) { moves += '<li class="x"><span class="ic">✕</span><div><strong>This cost you</strong><q>' + esc(b) + '</q></div></li>'; });
    if (st.hints) moves += '<li class="n"><span class="ic">?</span><div><strong>Coach tips used: ' + st.hints + '</strong><small>Each tip costs 3 points.</small></div></li>';

    var idx = CALLS.indexOf(spec), nextSpec = CALLS[(idx + 1) % CALLS.length];
    var el = h('<main class="debrief" tabindex="-1">' +
      '<section class="result"><div><p class="tag">' + (spec.inbound ? "Incoming" : "Call " + spec.n) + ' · ' + esc(spec.title) + ' · Debrief</p><h1>' + esc(title) + '</h1><p>' + esc(lead) + '</p></div>' +
        '<div class="big"><span class="grade" aria-label="Grade ' + st.grade + '">' + st.grade + '</span><b id="dAmt">$0</b><span>' + esc(WON_WORD[spec.id] || "won back") + ' · score ' + st.score + (isBest && prev ? " · new best!" : prev ? " · best " + prev.score : "") + '</span>' +
          '<div class="shareRow"><button type="button" id="share">Share result</button><button type="button" id="again">Call again</button></div></div>' +
      '</section>' +
      '<div class="cols"><section class="card"><h2>' + (spec.mode === "scam" ? "What was really going on" : "What " + esc(spec.char.first) + " was allowed to do") + '</h2><p>' + (spec.mode === "scam" ? "The playbook behind the call." : "Every character has a rulebook you can't see during the call.") + '</p>' +
        '<div class="rule">' + spec.debrief.rule + '</div><ul class="moves">' + moves + '</ul></section>' +
        '<section class="card"><h2>' + (spec.mode === "scam" ? "Say this next time" : "Say this on a real call") + '</h2><p>' + (spec.mode === "scam" ? "Two lines that end any scam call." : "A script you can use on the real thing.") + '</p>' +
          '<div class="script">' + spec.debrief.script.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div><button class="copy" type="button" id="copy">Copy script</button>' +
          '<h2 style="margin-top:28px">Know this</h2><div class="facts">' + spec.debrief.facts.map(function (f) { return "<p>" + f + "</p>"; }).join("") + '</div><p class="asof">' + spec.debrief.asof + '</p></section></div>' +
      '<section class="card" style="margin-top:28px"><h2>Free help</h2><ul class="help">' + spec.debrief.help.map(function (x) { return '<li><a href="' + x[1] + '" rel="noopener">' + esc(x[0]) + '</a><small>' + esc(x[2]) + '</small></li>'; }).join("") + '</ul></section>' +
      '<section class="next"><div><h3>Next: ' + esc(nextSpec.title) + '</h3><p>' + esc(nextSpec.tagline) + '</p></div><div class="acts"><a class="btn slug" href="#' + nextSpec.id + '">' + (nextSpec.inbound ? "Pick up" : "Call " + esc(nextSpec.char.first)) + '</a><a class="btn ghost" href="#">All calls</a></div></section>' +
      '</main>');
    swap(el);
    window.scrollTo(0, 0); el.focus({ preventScroll: true });
    countUp(el.querySelector("#dAmt"), won, 1100);
    el.querySelector("#again").addEventListener("click", function () { startCall(spec); });
    el.querySelector("#copy").addEventListener("click", function (e) {
      var txt = spec.debrief.script.join("\n");
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { e.target.textContent = "Copied"; }, function () { e.target.textContent = "Select and copy the text above"; });
    });
    el.querySelector("#share").addEventListener("click", function (e) {
      var url = location.href.split("#")[0] + "#" + spec.id;
      var text = "On Hold · " + spec.title + ": I got a " + st.grade + " and " + money(won) + " " + (WON_WORD[spec.id] || "won back") + ". Can you beat it?";
      var btn = e.target;
      function copy() { if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(function () { btn.textContent = "Link copied"; }, function () {}); }
      if (navigator.share) navigator.share({ title: "On Hold · Slugonomics", text: text, url: url }).catch(function (err) { if (!err || err.name !== "AbortError") copy(); });
      else copy();
    });
  }

  /* ---------------- routing ---------------- */
  function swap(el) { app.innerHTML = ""; app.appendChild(el); }
  function route() {
    var id = location.hash.replace("#", "");
    var spec = byId(id);
    if (spec) { brief(spec); window.scrollTo(0, 0); }
    else { hub(); if (id === "calls") { var c = document.getElementById("calls"); if (c) c.scrollIntoView(); } else window.scrollTo(0, 0); }
  }
  window.addEventListener("hashchange", route);
  route();
})();
