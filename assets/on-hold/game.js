/* On Hold · game UI
   Screens: hub (title and Recents list), brief (your paperwork), call, debrief (receipt).
   Progress is kept only on this device (localStorage "slugo:onhold:v1"). */
(function () {
  "use strict";
  var CALLS = window.ON_HOLD_CALLS || [];
  var FACE = window.OnHoldFace, SCENE = window.OnHoldScene, ENGINE = window.OnHold, LIVE = window.OnHoldLive, CASES = window.OnHoldCases;
  var app = document.getElementById("app");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KEY = "slugo:onhold:v1", SKEY = "slugo:onhold:sound";
  var WON_WORD = { landlord: "won back", bank: "won back", card: "saved a year", aid: "in possible aid", job: "more this school year", scam: "kept safe" };

  /* ---------------- helpers ---------------- */
  function h(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function byId(id) { for (var i = 0; i < CALLS.length; i++) if (CALLS[i].id === id) return CALLS[i]; return null; }
  function load() {
    var d; try { d = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { d = {}; }
    d.best = d.best || {}; d.lv = d.lv || {};
    for (var id in d.best) if (!d.lv[id]) { d.lv[id] = {}; d.lv[id][1] = d.best[id]; }   // progress from before levels counts as level 1
    return d;
  }
  var RANK = { A: 5, B: 4, C: 3, D: 2, F: 1 };
  function unlocked(d, id) {       // level 2 after a C on level 1, level 3 after a B on level 2
    var l = d.lv[id] || {}, n = 1;
    if (l[1] && RANK[l[1].grade] >= RANK[CASES.LEVELS[2].unlock]) n = 2;
    if (n === 2 && l[2] && RANK[l[2].grade] >= RANK[CASES.LEVELS[3].unlock]) n = 3;
    return n;
  }
  function bars(d, id) {           // signal bars: one per level cleared with the grade that unlocks the next
    var l = d.lv[id] || {}, got = 0;
    [1, 2, 3].forEach(function (n) { if (l[n] && RANK[l[n].grade] >= (n === 3 ? RANK.B : RANK[CASES.LEVELS[n + 1].unlock])) got = n; });
    return '<span class="sig" aria-label="' + got + ' of 3 levels cleared">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= got ? "on" : "") + '" style="height:' + (4 + n * 4) + 'px"></i>'; }).join("") + "</span>";
  }
  var levelPick = {};               // the level chosen for each call this visit
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode: progress just isn't kept */ } }
  function face(spec, cls) { return '<span class="pf ' + (cls || "") + '">' + FACE.svg(spec.char.look, "") + "</span>"; }
  var ICON = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
    hang: '<path d="M10.7 13.3a16 16 0 0 1-2.4-3.1l1.3-1.3a2 2 0 0 0 .5-2.1 11 11 0 0 1-.7-2.7A2 2 0 0 0 7.4 2.4h-3a2 2 0 0 0-2 2.2 19.8 19.8 0 0 0 3.1 8.6"/><path d="M22 2 2 22"/>',
    send: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
    on: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
    off: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="m22 9-6 6"/><path d="m16 9 6 6"/>',
    bulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    dot: '<circle cx="12" cy="12" r="4"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    plus: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8"/><path d="M8 12h8"/>',
    minus: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1.1 1.7 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5"/><path d="M12 6.5V8"/><path d="M12 16v1.5"/>',
    flag: '<path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/>',
    msg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    share: '<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
    vm: '<circle cx="6" cy="12" r="4"/><circle cx="18" cy="12" r="4"/><path d="M6 16h12"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    shuffle: '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>',
    papers: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6"/><path d="M9 17h6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'
  };
  function ic(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + "</svg>"; }
  // each call's wall colour carries over to the brief and the result
  function orgName(spec) { return spec.char.org.replace(/\s*\(.*\)$/, ""); }
  var WALL = { landlord: "#D9C6A6", bank: "#C3D2DB", card: "#33455B", aid: "#CFD4C5", job: "#C29C74", scam: "#1C222B" };
  var NIGHT = { card: true, scam: true };
  var STAKE = { landlord: "Late fee", bank: "Two overdraft fees", card: "High APR", aid: "Aid review", job: "Job offer", scam: "Unknown" };
  var UNKNOWN = '<span class="pf"><svg viewBox="0 0 120 120" aria-hidden="true"><rect width="120" height="120" fill="#8E9894"/><circle cx="60" cy="50" r="20" fill="#E6EAE8"/><path d="M22 120c2-26 18-38 38-38s36 12 38 38z" fill="#E6EAE8"/></svg></span>';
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
  function soundBtn(btn, short) {
    function paint() { btn.setAttribute("aria-pressed", Sound.on ? "true" : "false"); btn.setAttribute("aria-label", "Sound " + (Sound.on ? "on" : "off")); btn.innerHTML = ic(Sound.on ? "on" : "off") + (short ? "" : "<span>Sound " + (Sound.on ? "on" : "off") + "</span>"); }
    btn.addEventListener("click", function () { Sound.toggle(); paint(); }); paint();
  }
  soundBtn(document.getElementById("soundTop"));

  /* ---------------- hub: the title screen, with the calls as a phone's Recents list ---------------- */
  function hub() {
    var d = load(), total = 0, played = 0;
    CALLS.forEach(function (c) { if (d.best[c.id]) { played++; total += d.best[c.id].won; } });
    var next = CALLS.filter(function (c) { return !d.best[c.id]; })[0] || CALLS[0];
    var live = LIVE && LIVE.enabled();
    var rows = CALLS.map(function (c) {
      var b = d.best[c.id];
      var right = b ? '<strong>' + bars(d, c.id) + '<span class="grade" aria-label="best grade ' + b.grade + '">' + b.grade + "</span></strong>" + esc(c.title)
                    : "<strong>" + esc(STAKE[c.id] || "") + "</strong>" + esc(c.title);
      var who = c.inbound ? "<b>" + esc(orgName(c)) + "</b><small>" + (b ? "Incoming call" : "Missed call") + "</small>" : "<b>" + esc(c.char.name) + "</b><small>" + esc(c.char.org) + "</small>";
      return '<li><button type="button" data-id="' + c.id + '"' + (c.inbound && !b ? ' class="miss"' : "") + ">" + (c.inbound ? UNKNOWN : face(c)) + "<span>" + who + '</span><span class="rt">' + right + "</span></button></li>";
    }).join("");
    var el = h('<main class="hub">' +
      '<section class="title"><div class="intro">' +
        "<h1>On Hold</h1>" +
        '<p class="sub">Six money calls nobody teaches you to make: a late fee, an overdraft, a high interest rate, an aid appeal, a job offer and a scammer. Say it in your own words and find out what the other side was allowed to give you.</p>' +
        '<a class="btn primary" href="#' + next.id + '">' + ic("phone") + (played ? (played === CALLS.length ? "Play again" : "Next call: " + esc(next.title)) : "Make your first call") + "</a>" +
        (played ? '<p class="tally">You\'ve made ' + played + " of " + CALLS.length + ' calls and won back <b class="num" id="statWon">$0</b>.</p>' : "") +
      "</div>" +
      '<div class="device"><div class="screen"><div class="sbar" aria-hidden="true"><span>9:41</span><span>5G</span></div>' +
        '<details class="vm"' + '><summary><span class="vmic" aria-hidden="true">' + ic("vm") + '</span><span><b>Voicemail</b><small>Slugonomics, 0:34</small></span><span class="vmt">' + (played ? "Replay" : "New") + "</span></summary>" +
          "<p>“Hey, it's Slugonomics. Six calls are waiting for you. There are no answer buttons: you type what you'd really say. Everyone you call has a rulebook you can't see, and you find out what they were allowed to give you after you hang up.</p>" +
          "<p>Every time you dial, the case is new: different amounts, different dates. So read your paperwork. Get a C to open level 2, and a B on level 2 to open level 3.”</p>" +
          '<p class="vmnote">' + (live ? "The people you call are played by AI. What you type goes to our AI provider to write their replies, so don't type real personal details." : "The characters follow a written script that reacts to what you say. Your words and scores stay on this device.") + "</p>" +
        "</details>" +
        '<h2 id="calls">Recents</h2><ol class="recents">' + rows + "</ol></div></div>" +
      "</section></main>");
    [].forEach.call(el.querySelectorAll(".recents button"), function (b) { b.addEventListener("click", function () { location.hash = b.getAttribute("data-id"); }); });
    swap(el);
    var sw = el.querySelector("#statWon"); if (sw) countUp(sw, total, 900);
  }

  /* ---------------- brief: your paperwork on the desk ---------------- */
  function sheet(f) {
    var note = /note|text from/i.test(f.h[0]);
    var body;
    if (f.rows) {
      body = "<table>" + f.rows.map(function (r) {
        var parts = String(r[0]).split(" · "), date = parts.length > 1 ? parts.shift() : "", memo = parts.join(" ");
        return '<tr class="' + (r[2] || "") + '">' + (date ? '<td class="d">' + esc(date) + "</td>" : "") + '<td class="m"' + (date ? "" : ' colspan="2"') + ">" + esc(memo) + '</td><td class="a">' + esc(r[1]) + "</td></tr>";
      }).join("") + "</table>";
    } else body = f.html;
    return '<article class="sheet' + (note ? " note" : "") + '"><header><b>' + esc(f.h[0].replace(/ · /g, ", ")) + "</b><span>" + esc(String(f.h[1]).replace(/^··/, "Account ending ")) + "</span></header>" + body + "</article>";
  }
  function papers(spec) {
    return spec.file.map(sheet).join("") +
      '<article class="sheet contact">' + (spec.inbound ? UNKNOWN : face(spec)) + "<div><b>" + esc(spec.inbound ? orgName(spec) : spec.char.name) + "</b><small>" + (spec.inbound ? "Caller ID says it's your bank." : esc(spec.char.role) + ", " + esc(spec.char.org) + ". " + esc(spec.char.blurb)) + (spec.record ? " You: " + esc(String(spec.record).replace(/\.+$/, "")) + "." : "") + "</small></div></article>";
  }
  function levelTag(spec) { return "Case " + spec.caseNo + " · Level " + spec.level + ", " + spec.levelName; }
  function brief(base, keep) {
    var d = load(), maxL = unlocked(d, base.id);
    var lvl = Math.min(levelPick[base.id] || maxL, maxL);
    var spec = keep || CASES.make(base, lvl);
    var live = LIVE && LIVE.enabled();
    var lv = [1, 2, 3].map(function (n) {
      var L = CASES.LEVELS[n], open = n <= maxL, mine = (d.lv[base.id] || {})[n];
      return '<button type="button" role="radio" aria-checked="' + (n === spec.level) + '" data-l="' + n + '"' + (open ? "" : " disabled") + ">" +
        "<b>" + (open ? "" : ic("lock")) + "Level " + n + (mine ? ' <span class="g">' + mine.grade + "</span>" : "") + "</b><span>" + esc(L.name) + "</span>" +
        "<small>" + (open ? esc(L.line) : "Get a " + L.unlock + " or better on level " + (n - 1) + " to open.") + "</small></button>";
    }).join("");
    var el = h('<main class="brief" style="--wall:' + WALL[spec.id] + '">' +
      '<section class="words"><a class="link" href="#">' + ic("back") + "All calls</a>" +
        "<h1>" + spec.headline + '</h1><p class="lead">' + esc(spec.lead) + "</p>" +
        '<p class="goal">' + ic("flag") + "<span>" + spec.goal + "</span></p>" +
        '<div class="levels" role="radiogroup" aria-label="Level">' + lv + "</div>" +
        '<div class="go"><button class="btn primary" id="dial">' + ic("phone") + (spec.inbound ? "Pick up your phone" : "Call " + esc(spec.char.first)) + '</button><button class="link" type="button" id="reroll">' + ic("shuffle") + "New case</button></div>" +
        '<p class="fine">' + (live ? esc(spec.char.first) + " is played by AI in this version. What you type is sent to our AI provider to write the replies, so don't type real personal details." : esc(spec.char.first) + "'s replies come from a written script that reacts to what you say. Nothing you type leaves your device.") + " " + (spec.inbound ? "Read what's on your screen first." : "Read your paperwork first. The numbers change every time you dial, and you can open these papers during the call.") + "</p>" +
      "</section>" +
      '<section class="desk' + (NIGHT[spec.id] ? " night" : "") + '" aria-label="Your paperwork"><p class="caseno">' + esc(levelTag(spec)) + "</p>" + papers(spec) + "</section></main>");
    el.querySelector("#dial").addEventListener("click", function () { startCall(spec); });
    el.querySelector("#reroll").addEventListener("click", function () { brief(base); });
    [].forEach.call(el.querySelectorAll(".levels button"), function (b) {
      b.addEventListener("click", function () { levelPick[base.id] = +b.getAttribute("data-l"); brief(base); var f = document.querySelector('.levels [data-l="' + levelPick[base.id] + '"]'); if (f) f.focus(); });
    });
    swap(el);
  }

  /* ---------------- call ---------------- */
  function startCall(spec) {
    var eng = ENGINE.createCall(spec);
    var transcript = [];
    var useLive = !!(LIVE && LIVE.enabled());
    var scam = spec.mode === "scam";
    var busy = false, t0 = 0, clockT = null, done = false;
    var shownName = spec.inbound ? orgName(spec) : spec.char.name;
    var call = h('<div class="call ringing" role="dialog" aria-modal="true" aria-label="Call with ' + esc(shownName) + '">' +
      '<section class="stage' + (spec.inbound ? " dim" : "") + '"><div class="pic">' + SCENE.svg(spec) + '</div>' +
        '<div class="plate"><div class="row"><h2 id="who">' + esc(shownName) + '</h2><span class="clock num" id="clock">' + (spec.inbound ? "Incoming" : "Calling") + "</span></div>" +
          "<p>" + (spec.inbound ? "Caller ID" : esc(spec.char.role) + ", " + esc(spec.char.org)) + '</p><p class="lvl">Level ' + spec.level + ", " + esc(spec.levelName) + "</p>" +
          '<div class="gauge"><div class="lab"><span>' + (scam ? "Pressure on you" : "Patience") + '</span><b id="m1t"></b></div><div class="track"><span id="m1"></span></div></div>' +
        "</div>" +
        '<div class="papers" id="papers" hidden><div class="ph"><b>Your papers</b><span>' + esc(levelTag(spec)) + '</span><button type="button" class="iconbtn" id="papersX" aria-label="Close your papers">' + ic("x") + "</button></div>" + papers(spec) + "</div>" +
      "</section>" +
      '<section class="talk"><div class="sms" id="sms" role="status"></div>' +
        '<div class="head"><h3>' + spec.goal + '</h3><div class="won"><b class="num" id="wonAmt">' + (scam ? money(spec.max) : "$0") + "</b><span>" + esc(WON_WORD[spec.id] || "won back") + "</span></div>" +
          '<div class="case"><div class="lab"><span>' + (scam ? "Your money" : "Your case") + '</span><b id="m2t"></b></div><div class="track"><span id="m2"></span></div></div></div>' +
        '<div class="log" id="log" aria-live="polite" aria-label="Call transcript"></div>' +
        '<form class="say" id="say"><label class="sr" for="line">What you say</label><textarea id="line" rows="1" placeholder="Say it in your own words" autocomplete="off" disabled></textarea>' +
          '<button class="send" id="send" aria-label="Send" disabled>' + ic("send") + "</button></form>" +
        '<div class="tools"><div class="l"><button type="button" class="iconbtn" id="hint" disabled>' + ic("bulb") + '<span>Hint<span class="hint-long"> (costs ' + spec.hintCost + " points)</span></span></button>" + '<button type="button" class="iconbtn" id="papersB" aria-expanded="false" aria-controls="papers">' + ic("papers") + "<span>Papers</span></button>" + '<span class="mode' + (useLive ? " live" : "") + '" id="modeTag">' + (useLive ? "Live AI" : "Scripted") + "</span></div>" +
          '<div class="r"><button type="button" class="iconbtn" id="soundCall"></button><button type="button" class="hang" id="hang">' + ic("hang") + "Hang up</button></div></div>" +
      "</section></div>");
    document.body.appendChild(call);
    document.body.style.overflow = "hidden";
    soundBtn(call.querySelector("#soundCall"), true);
    requestAnimationFrame(function () { call.classList.add("show"); });
    var log = call.querySelector("#log"), line = call.querySelector("#line"), send = call.querySelector("#send"), hintB = call.querySelector("#hint"), hang = call.querySelector("#hang");
    var stage = call.querySelector(".stage");
    var pp = call.querySelector("#papers"), ppB = call.querySelector("#papersB");
    function togglePapers(on) {
      pp.hidden = !on; ppB.setAttribute("aria-expanded", on ? "true" : "false"); call.classList.toggle("reading", on);
      if (on) pp.querySelector("#papersX").focus(); else ppB.focus();
    }
    ppB.addEventListener("click", function () { togglePapers(pp.hidden); });
    call.querySelector("#papersX").addEventListener("click", function () { togglePapers(false); });
    call.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pp.hidden) { e.preventDefault(); togglePapers(false); } });
    active = { el: call, stop: function () { clearInterval(clockT); Sound.stop(); done = true; call.remove(); document.body.style.overflow = ""; active = null; } };

    function add(cls, html) { var m = h('<div class="msg ' + cls + '">' + html + "</div>"); log.appendChild(m); log.scrollTop = log.scrollHeight; return m; }
    function meters(st) {
      var m1 = call.querySelector("#m1"), m2 = call.querySelector("#m2");
      if (scam) {
        var p = Math.round(st.meter2 * 100);
        m1.style.width = Math.max(4, p) + "%"; m1.style.background = p > 66 ? "#F2937F" : p > 33 ? "#F0BC57" : "#71CC9B";
        call.querySelector("#m1t").textContent = st.meter2Txt;
        m2.style.width = st.lost ? "4%" : "100%"; m2.style.background = st.lost ? "var(--bad)" : "var(--good)";
        call.querySelector("#m2t").textContent = st.lost ? "Gone" : money(spec.max) + " safe";
      } else {
        m1.style.width = Math.max(3, st.patience) + "%";
        m1.style.background = st.patience >= 55 ? "#71CC9B" : st.patience >= 30 ? "#F0BC57" : "#F2937F";
        call.querySelector("#m1t").textContent = st.mood || (st.patience + "%");
        m2.style.width = Math.max(4, Math.round(st.meter2 * 100)) + "%";
        call.querySelector("#m2t").textContent = st.meter2Txt;
      }
      FACE.set(stage, st.face, st.moodTone === "warm");
      var w = call.querySelector("#wonAmt"); var target = scam ? (st.lost ? 0 : spec.max) : st.won;
      if (parseInt(w.textContent.replace(/[^0-9]/g, ""), 10) !== target) countUp(w, target, 700);
    }
    function clock() { var s = Math.floor((Date.now() - t0) / 1000), c = call.querySelector("#clock"); c.textContent = Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); c.className = "clock num live"; }
    function enable(on) { line.disabled = !on; send.disabled = !on || !line.value.trim(); hintB.disabled = !on; if (on) line.focus(); }
    function typing() { return add("them", '<span class="dots" aria-label="' + esc(spec.char.first) + ' is talking"><i></i><i></i><i></i></span>'); }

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
        add("ev" + (e.win ? " win" : e.bad ? " bad" : ""), ic(e.win ? "coin" : e.bad ? "minus" : "plus") + "<span>" + esc(e.text) + "</span>");
        if (e.win) Sound.win(); else if (e.bad) Sound.bad();
      }
    }
    function showSms(code) {
      var s = call.querySelector("#sms");
      s.innerHTML = '<span class="app">' + ic("msg") + '</span><div><small><span>Bayline Bank</span><span>now</span></small><p><span>Your Bayline sign-in code is </span><b>' + esc(code) + "</b><span>. Don't share this code with anyone. We will never call you to ask for it.</span></p></div>";
      s.classList.add("show"); Sound.sms();
      setTimeout(function () { s.classList.add("mini"); }, reduce ? 4000 : 7000);
    }

    async function pickup() {
      if (done) return;
      call.classList.remove("ringing"); stage.classList.remove("dim"); Sound.pickup();
      t0 = Date.now(); clockT = setInterval(clock, 1000); clock();
      var first = eng.open();
      meters(first.state);
      await say(first.reply, []);
      transcript.push({ who: "them", text: first.reply.join(" ") });
      enable(true);
    }

    if (spec.inbound) {
      Sound.ringtone();
      var inc = h('<div class="incoming"><p>Incoming call</p><h3>' + esc(orgName(spec)) + "</h3><p>" + esc(spec.tokens.phone || "") + '</p><div class="btns"><button class="no" type="button"><i>' + ic("hang") + '</i>Decline</button><button class="yes" type="button"><i>' + ic("phone") + "</i>Answer</button></div></div>");
      call.querySelector(".talk").appendChild(inc);
      inc.querySelector(".yes").focus();
      inc.querySelector(".yes").addEventListener("click", function () { inc.remove(); pickup(); });
      inc.querySelector(".no").addEventListener("click", function () { Sound.stop(); var st = eng.decline(); finish(st); });
    } else {
      Sound.ringback();
      meters(eng.state()); call.querySelector("#m1t").textContent = "";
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
          var tag = call.querySelector("#modeTag"); tag.textContent = "Scripted"; tag.className = "mode";
          add("end", "The live character isn't available right now, so this call continues with the script.");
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
    hintB.addEventListener("click", function () { add("coach", "<b>Hint:</b> " + esc(eng.hint())); meters(eng.state()); line.focus(); });
    hang.addEventListener("click", function () { if (busy) return; Sound.stop(); finish(eng.hangUp()); });

    function finish(st) {
      if (done) return; done = true; active = null;
      clearInterval(clockT); Sound.hangup();
      add("end", "Call ended");
      enable(false);
      setTimeout(function () {
        call.classList.remove("show");
        setTimeout(function () { call.remove(); document.body.style.overflow = ""; debrief(spec, st, transcript); }, reduce ? 0 : 320);
      }, reduce ? 0 : 700);
    }
  }

  /* ---------------- debrief: a receipt for the call, then what was really going on ---------------- */
  function debrief(spec, st) {
    var d = load(), prev = d.best[spec.id], before = unlocked(d, spec.id);
    var won = spec.mode === "scam" ? (st.lost ? 0 : spec.max) : st.won;
    var isBest = !prev || st.score > prev.score;
    if (isBest) d.best[spec.id] = { won: won, score: st.score, grade: st.grade };
    d.lv[spec.id] = d.lv[spec.id] || {};
    var prevL = d.lv[spec.id][spec.level];
    if (!prevL || st.score > prevL.score) d.lv[spec.id][spec.level] = { won: won, score: st.score, grade: st.grade };
    save(d);
    var nowOpen = unlocked(d, spec.id), opened = nowOpen > before ? nowOpen : 0;
    prev = prevL; isBest = !prevL || st.score > prevL.score;
    var first = spec.char.first;

    var title, lead;
    if (spec.mode === "scam") {
      title = st.lost ? "He got in." : st.endReason === "callback" ? "Scam stopped." : st.endReason === "declined" ? "You let it ring." : st.endReason === "gaveup" ? "He gave up." : "You hung up. Smart.";
      lead = st.lost ? "Your " + money(spec.max) + " is gone. In real life, call your bank right away using the number on your card, and report it." : "Your " + money(spec.max) + " is safe. " + first + " was never from your bank.";
    } else {
      var O = spec.outcomes;
      title = st.deal === "full" ? O.full.title : st.deal === "partial" ? O.partial.title : O.none.title;
      lead = st.deal === "full" ? "That's the best result this call allowed." : st.deal === "partial" ? "You got part of it. The full deal was possible." : "Nothing changed this time. Below is what " + first + " could have done.";
      if (st.endReason === "hostile") lead = first + " ended the call. Getting heated closed the door.";
      if (st.endReason === "timeout") lead += " " + first + " ran out of patience before you finished.";
      lead += " " + ({ Good: "You left " + first + " on good terms.", Okay: first + " was fine with how it went.", Strained: first + " was glad to get off the phone." }[st.opinion] || "");
    }

    var labels = spec.debrief.labels, keys;
    if (spec.mode === "scam") keys = ["refuse", "doubt", "callback"];
    else keys = Object.keys(spec.moves).concat(["ask"], (spec.bonus || []).map(function (b) { return b.key; }), ["thanks"]);
    // moves made in the same line share one quote, so the list doesn't repeat itself
    var groups = [], byQuote = {};
    keys.forEach(function (k) {
      var lab = labels[k]; if (!lab) return;
      var q = st.hits[k] ? st.quotes[k] : null;
      if (q && byQuote[q]) { byQuote[q].labs.push(lab[0]); return; }
      var g = { used: !!st.hits[k], labs: [lab[0]], why: lab[1], q: q };
      if (q) byQuote[q] = g;
      groups.push(g);
    });
    groups.sort(function (x, y) { return (y.used ? 1 : 0) - (x.used ? 1 : 0); });
    var moves = groups.map(function (g) {
      return '<li class="' + (g.used ? "y" : "n") + '">' + ic(g.used ? "check" : "dot") + "<div><strong>" + esc(g.labs.map(function (x, i) { return i ? x.charAt(0).toLowerCase() + x.slice(1) : x; }).join(", ")) + "</strong>" + (g.q ? "<q>" + esc(g.q) + "</q>" : "<small>" + (g.used ? "" : "Missed. ") + esc(g.why) + "</small>") + "</div></li>";
    }).join("");
    if (spec.mode === "scam" && (st.endReason === "hangup" || st.endReason === "declined")) moves += '<li class="y">' + ic("check") + "<div><strong>" + esc(labels.hangup[0]) + "</strong><small>" + esc(labels.hangup[1]) + "</small></div></li>";
    if (st.lost) moves += '<li class="x">' + ic("x") + "<div><strong>" + esc(spec.lostEv[st.lostHow]) + "</strong>" + (st.quotes.shareCode || st.quotes.shareInfo || st.quotes.agree ? "<q>" + esc(st.quotes.shareCode || st.quotes.shareInfo || st.quotes.agree) + "</q>" : "") + "</div></li>";
    (st.bad || []).forEach(function (b) { moves += '<li class="x">' + ic("x") + "<div><strong>This cost you</strong><q>" + esc(b) + "</q></div></li>"; });
    if (st.hints) moves += '<li class="n">' + ic("bulb") + "<div><strong>Hints used: " + st.hints + "</strong><small>Each hint cost " + spec.hintCost + " points on this level.</small></div></li>";

    var now = new Date(), stamp = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) + "  " + now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    var gradeCol = { A: "#1F7048", B: "#1E5A7A", C: "#8A5B00", D: "#A3361F", F: "#A3361F" }[st.grade] || "#1F7048";
    var receipt = '<div class="receipt" aria-label="Call receipt"><p class="org">' + esc(spec.inbound ? "Your phone" : orgName(spec)) + '</p><p class="sub">' + esc(stamp) + "</p>" +
      '<div class="ln"><span>Call with</span><span>' + esc(spec.inbound ? "Unknown" : spec.char.name) + "</span></div>" +
      '<div class="ln"><span>Case</span><span>' + esc(spec.caseNo) + "</span></div>" +
      '<div class="ln"><span>Level</span><span>' + spec.level + " " + esc(spec.levelName) + "</span></div>" +
      '<div class="ln"><span>At stake</span><span>' + esc(spec.stakeLabel) + "</span></div>" +
      '<div class="ln"><span>Hints</span><span>' + (st.hints || 0) + "</span></div>" +
      '<div class="ln"><span>Score</span><span>' + st.score + "/100</span></div>" +
      (prev && !isBest ? '<div class="ln"><span>Your best</span><span>' + prev.score + "/100</span></div>" : "") +
      '<hr><div class="tot"><span>' + esc(WON_WORD[spec.id] || "won back") + '</span><b class="num" id="dAmt">$0</b></div><hr>' +
      '<div class="stamp" style="--st:' + gradeCol + '" role="img" aria-label="Grade ' + st.grade + (isBest && prev ? ", new best" : "") + '"><span><small>GRADE</small><b>' + st.grade + "</b>" + (isBest && prev ? "<small>NEW BEST</small>" : "") + "</span></div>" +
      '<div class="bars" aria-hidden="true"></div><p class="thanks">Thank you for calling</p></div>';

    var idx = CALLS.indexOf(byId(spec.id)), nextSpec = CALLS[(idx + 1) % CALLS.length];
    var el = h('<main class="debrief" tabindex="-1">' +
      '<section class="verdict' + (NIGHT[spec.id] ? " night" : "") + '" style="--wall:' + WALL[spec.id] + '">' + receipt +
        '<div class="words"><h1>' + esc(title) + "</h1><p>" + esc(lead) + "</p>" +
          (opened ? '<p class="unlock">' + ic("flag") + "<span><b>Level " + opened + " is open: " + esc(CASES.LEVELS[opened].name) + ".</b> " + esc(CASES.LEVELS[opened].line) + "</span></p>" : "") +
          '<div class="acts">' + (opened ? '<button class="btn primary" type="button" id="up">' + ic("phone") + "Try level " + opened + '</button><a class="btn quiet" href="#' + nextSpec.id + '">Next call</a>'
            : '<a class="btn primary" href="#' + nextSpec.id + '">' + ic("phone") + "Next call</a>") +
          '<button class="btn quiet" type="button" id="again">' + ic("shuffle") + "New case</button></div>" +
          '<p class="share"><button class="link" type="button" id="share">' + ic("share") + "Share your result</button></p></div>" +
      "</section>" +
      '<div class="learn">' +
        "<section><h2>" + (spec.mode === "scam" ? "What was really going on" : "What " + esc(first) + " was allowed to do") + '</h2><p class="intro">' + (spec.mode === "scam" ? "The playbook behind the call." : "The rulebook you couldn't see during the call.") + "</p>" +
          '<div class="memo">' + spec.debrief.rule + '</div><h2>How you played it</h2><ul class="moves">' + moves + "</ul></section>" +
        "<section><h2>" + (spec.mode === "scam" ? "Say this next time" : "Say this on a real call") + '</h2><p class="intro">' + (spec.mode === "scam" ? "Two lines that end any scam call." : "A script you can use on the real thing.") + "</p>" +
          '<div class="script">' + spec.debrief.script.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + '</div><button class="link copy" type="button" id="copy">' + ic("copy") + "Copy the script</button>" +
          '<h2 style="margin-top:32px">Know this</h2><div class="facts">' + spec.debrief.facts.map(function (f) { return "<p>" + f + "</p>"; }).join("") + '</div><p class="asof">' + spec.debrief.asof + "</p></section>" +
        '<section class="wide"><h2>Free help</h2><p class="intro">People who will make this call with you, or for you.</p><ul class="help">' + spec.debrief.help.map(function (x) { return '<li><a href="' + x[1] + '" rel="noopener">' + esc(x[0]) + "</a><small>" + esc(x[2]) + "</small></li>"; }).join("") + "</ul></section>" +
      "</div>" +
      '<section class="nextup"><div class="who">' + (nextSpec.inbound ? UNKNOWN : face(nextSpec)) + "<div><h2>" + esc(nextSpec.title) + "</h2><p>" + esc(nextSpec.tagline) + '</p></div></div><div class="go" style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn primary" href="#' + nextSpec.id + '">' + (nextSpec.inbound ? "Pick up" : "Call " + esc(nextSpec.char.first)) + '</a><a class="btn quiet" href="#">All calls</a></div></section>' +
      "</main>");
    swap(el);
    window.scrollTo(0, 0); el.focus({ preventScroll: true });
    countUp(el.querySelector("#dAmt"), won, 1100);
    el.querySelector("#again").addEventListener("click", function () { levelPick[spec.id] = spec.level; brief(byId(spec.id)); window.scrollTo(0, 0); });
    var up = el.querySelector("#up"); if (up) up.addEventListener("click", function () { levelPick[spec.id] = opened; brief(byId(spec.id)); window.scrollTo(0, 0); });
    el.querySelector("#copy").addEventListener("click", function (e) {
      var btn = e.currentTarget, txt = spec.debrief.script.join("\n");
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { btn.lastChild.textContent = "Copied"; }, function () { btn.lastChild.textContent = "Select the text above to copy it"; });
    });
    el.querySelector("#share").addEventListener("click", function (e) {
      var url = location.href.split("#")[0] + "#" + spec.id;
      var text = "On Hold, " + spec.title + ", level " + spec.level + ": I got " + (st.grade === "A" || st.grade === "F" ? "an " : "a ") + st.grade + " and " + money(won) + " " + (WON_WORD[spec.id] || "won back") + ". Can you beat it?";
      var btn = e.currentTarget;
      function copy() { if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(function () { btn.lastChild.textContent = "Link copied"; }, function () {}); }
      if (navigator.share) navigator.share({ title: "On Hold", text: text, url: url }).catch(function (err) { if (!err || err.name !== "AbortError") copy(); });
      else copy();
    });
  }

  /* ---------------- routing ---------------- */
  var active = null;                // the open call, so Back or a link can close it cleanly
  function swap(el) { app.innerHTML = ""; app.appendChild(el); }
  function route() {
    if (active) active.stop();
    var id = location.hash.replace("#", "");
    var spec = byId(id);
    if (spec) { brief(spec); window.scrollTo(0, 0); }
    else { hub(); if (id === "calls") { var c = document.getElementById("calls"); if (c) c.scrollIntoView(); } else window.scrollTo(0, 0); }
  }
  window.addEventListener("hashchange", route);
  route();
})();
