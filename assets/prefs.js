/* Slugonomics display settings, shared-computer mode and data tools. Loaded first in <head> on every page,
   before anything reads localStorage or paints.
   - Display settings (text size, contrast, motion, links, font, theme) become data-* attributes on <html>;
     assets/a11y.css does the styling. They are set on index.html#accessibility and apply to the games too.
   - Shared-computer mode: while it is on, everything Slugonomics would save in localStorage goes to
     sessionStorage instead, so it goes away when the tab closes or "End and clear" is pressed.
   - Nothing here sends anything anywhere. */
(function () {
  "use strict";
  var root = document.documentElement;
  var K_A11Y = "slugo:a11y", K_LANG = "slugo:lang", K_PRIV = "slugonomics.private", PRE = "slugonomics.p:";
  // Our own keys only: other projects on the same github.io address keep theirs.
  var OURS = /^(slugo:|slugShare\.|slug[A-Z]|sc[A-Z])/;
  var ls = null, ss = null;
  try { ls = window.localStorage; } catch (e) { /* storage blocked */ }
  try { ss = window.sessionStorage; } catch (e) { /* storage blocked */ }
  var P = window.Storage && Storage.prototype;
  var real = P ? { get: P.getItem, set: P.setItem, del: P.removeItem } : null;

  /* ---------- shared-computer mode ---------- */
  var priv = false;
  try { priv = !!ss && real.get.call(ss, K_PRIV) === "1"; } catch (e) { /* off */ }
  function redirect(store, k) { return priv && store === ls && OURS.test(k); }
  if (P && ls && ss) {
    P.getItem = function (k) { k = String(k); return redirect(this, k) ? real.get.call(ss, PRE + k) : real.get.call(this, k); };
    P.setItem = function (k, v) { k = String(k); if (redirect(this, k)) real.set.call(ss, PRE + k, v); else real.set.call(this, k, v); };
    P.removeItem = function (k) { k = String(k); if (redirect(this, k)) real.del.call(ss, PRE + k); else real.del.call(this, k); };
  }
  function startPrivate() {
    if (!ls || !ss) return false;
    // Language and display settings carry over; saved plans, numbers and games do not.
    var keep = [K_LANG, K_A11Y].map(function (k) { return [k, real.get.call(ls, k)]; });
    real.set.call(ss, K_PRIV, "1"); priv = true;
    keep.forEach(function (x) { if (x[1] != null) real.set.call(ss, PRE + x[0], x[1]); });
    return true;
  }
  function wipeSession() { if (ss) Object.keys(ss).forEach(function (k) { if (k.indexOf(PRE) === 0) real.del.call(ss, k); }); }
  function endPrivate() { wipeSession(); if (ss) real.del.call(ss, K_PRIV); priv = false; }

  /* ---------- what is saved, export, erase ---------- */
  // Keys saved right now, as the pages see them (the session copies while shared-computer mode is on).
  function keys() {
    try {
      return priv ? Object.keys(ss).filter(function (k) { return k.indexOf(PRE) === 0; }).map(function (k) { return k.slice(PRE.length); })
        : Object.keys(ls).filter(function (k) { return OURS.test(k); });
    } catch (e) { return []; }
  }
  function erase(test) {
    var n = 0;
    keys().forEach(function (k) { if (!test || test(k)) { try { ls.removeItem(k); n++; } catch (e) { /* skip */ } } });
    if (!test && priv) { // "Erase everything" also clears what was saved here before the mode was turned on
      try { Object.keys(ls).forEach(function (k) { if (OURS.test(k)) { real.del.call(ls, k); n++; } }); } catch (e) { /* skip */ }
    }
    loadPrefs(); apply();
    return n;
  }
  function exportAll() {
    var out = {};
    keys().sort().forEach(function (k) { var v = ls.getItem(k); try { out[k] = JSON.parse(v); } catch (e) { out[k] = v; } });
    return { site: "Slugonomics", exported: new Date().toISOString(), note: "Everything Slugonomics has saved in this browser. This file was made on your device and was not sent anywhere.", data: out };
  }

  /* ---------- display settings ---------- */
  var DEF = { text: "100", contrast: "auto", motion: "auto", theme: "auto", links: false, font: false };
  var OPT = { text: ["100", "115", "130", "150"], contrast: ["auto", "more"], motion: ["auto", "reduce"], theme: ["auto", "light", "dark"] };
  var prefs = {};
  function loadPrefs() {
    var v = null; try { v = JSON.parse(ls.getItem(K_A11Y)); } catch (e) { /* first visit */ }
    v = v && typeof v === "object" ? v : {};
    prefs = {};
    Object.keys(DEF).forEach(function (k) { prefs[k] = OPT[k] ? (OPT[k].indexOf(v[k]) >= 0 ? v[k] : DEF[k]) : v[k] === true; });
  }
  var mm = window.matchMedia ? window.matchMedia.bind(window) : null;
  function attr(name, v) { if (v) root.setAttribute(name, v); else root.removeAttribute(name); }
  function apply() {
    attr("data-text", prefs.text !== "100" && prefs.text);
    attr("data-contrast", (prefs.contrast === "more" || (mm && mm("(prefers-contrast: more)").matches)) && "more");
    attr("data-motion", prefs.motion === "reduce" && "reduce");
    attr("data-links", prefs.links && "underline");
    attr("data-font", prefs.font && "readable");
    attr("data-theme", prefs.theme !== "auto" && prefs.theme);
  }
  function set(k, v) { if (!(k in DEF)) return; prefs[k] = v; try { ls.setItem(K_A11Y, JSON.stringify(prefs)); } catch (e) { /* not kept */ } loadPrefsIfSaved(k, v); apply(); }
  function loadPrefsIfSaved(k, v) { loadPrefs(); prefs[k] = v; }   // storage blocked: still apply for this page
  function reset() { try { ls.removeItem(K_A11Y); } catch (e) { /* nothing saved */ } loadPrefs(); apply(); }
  loadPrefs(); apply();
  // Scripts on every page ask matchMedia about reduced motion; answer with the visitor's own setting too.
  if (mm) window.matchMedia = function (q) {
    if (prefs.motion === "reduce" && /prefers-reduced-motion/.test(q)) {
      return { matches: !/no-preference/.test(q), media: q, onchange: null, addListener: function () {}, removeListener: function () {}, addEventListener: function () {}, removeEventListener: function () {}, dispatchEvent: function () { return false; } };
    }
    return mm(q);
  };
  window.addEventListener("storage", function (e) { if (e.key === K_A11Y || e.key === null) { loadPrefs(); apply(); } });

  /* ---------- outgoing links don't say where the visitor came from ---------- */
  function strip(e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a && /^https?:$/.test(a.protocol) && a.origin !== location.origin) a.relList.add("noopener", "noreferrer");
  }
  document.addEventListener("click", strip, true);
  document.addEventListener("auxclick", strip, true);

  /* ---------- the bar shown on every page while shared-computer mode is on ---------- */
  var T = {
    en: ["Shared-computer mode is on. Nothing is kept after you finish.", "End and clear"],
    es: ["El modo de computadora compartida está activado. No se guarda nada cuando terminas.", "Terminar y borrar"],
    ko: ["공용 컴퓨터 모드가 켜져 있어요. 끝내면 아무것도 남지 않아요.", "끝내고 지우기"],
    zh: ["共用电脑模式已开启。结束后不会保留任何内容。", "结束并清除"]
  };
  function lang() { try { var l = JSON.parse(ls.getItem(K_LANG)); return T[l] ? l : "en"; } catch (e) { return "en"; } }
  function bar() {
    var old = document.getElementById("privbar"); if (old) old.remove();
    if (!priv || !document.body) return;
    var l = lang(), d = document.createElement("div"), p = document.createElement("p"), b = document.createElement("button");
    d.id = "privbar"; d.setAttribute("role", "region"); d.setAttribute("aria-label", T[l][0]); d.lang = l === "zh" ? "zh-CN" : l;
    p.textContent = T[l][0]; b.type = "button"; b.textContent = T[l][1];
    b.onclick = function () { endPrivate(); location.replace(location.pathname.replace(/[^/]*$/, "") + "index.html"); if (/(\/|index\.html)$/.test(location.pathname)) location.reload(); };
    d.appendChild(p); d.appendChild(b);
    var skip = document.getElementById("skip");
    if (skip && skip.parentNode === document.body) skip.insertAdjacentElement("afterend", d); else document.body.insertBefore(d, document.body.firstChild);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bar); else bar();

  window.SlugPrefs = {
    get: function (k) { return prefs[k]; }, set: set, reset: reset, options: OPT,
    isPrivate: function () { return priv; }, startPrivate: startPrivate, endPrivate: endPrivate, paintBar: bar,
    keys: keys, erase: erase, exportAll: exportAll
  };
})();
