/* Keyboard and screen-reader support for pages that redraw themselves with innerHTML (index.html and the games).
   - Redrawing deletes the focused button. This puts focus back on the same control, or on the new screen's heading.
   - Dialogs in the games: focus moves in, the page behind is inert, Escape closes the ones that can be closed,
     and focus returns to the control that opened it.
   - Pop-up messages (.toast) are read out through one live region that is always in the page.
   index.html calls SlugFocus itself; games add <html data-page="game">. */
(function () {
  "use strict";
  var doc = document;
  function text(el) { return (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80); }
  function sig(el) {
    if (!el || el === doc.body || !el.tagName) return null;
    var d = {}; for (var k in el.dataset) d[k] = el.dataset[k];
    return { tag: el.tagName, id: el.id, data: d, text: text(el), cls: (el.getAttribute("class") || "").split(" ")[0] };
  }
  function usable(el) { return el && !el.disabled && el.getClientRects().length > 0; }
  function find(s, root) {
    if (!s) return null;
    if (s.id) { var e = doc.getElementById(s.id); if (e && root.contains(e) && usable(e)) return e; }
    var best = null, top = 0, keys = Object.keys(s.data);
    [].forEach.call(root.querySelectorAll(s.tag), function (el) {
      if (!usable(el)) return;
      // data-h is a per-draw number in the games, so a match on it alone means nothing
      var stable = keys.filter(function (k) { return k !== "h"; });
      var same = stable.length > 0 && stable.every(function (k) { return el.dataset[k] === s.data[k]; });
      var sameText = text(el) === s.text && s.text !== "";
      var score = (same ? 4 : 0) + (sameText ? 2 : 0) + (keys.length && keys.every(function (k) { return el.dataset[k] === s.data[k]; }) ? 1 : 0);
      if (!same && !sameText) score = 0;
      if (score > top) { top = score; best = el; }
    });
    return best;
  }
  function focusEl(el, scroll) {
    if (!el) return false;
    if (el.tabIndex < 0 && !el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: !scroll }); return doc.activeElement === el;
  }
  function heading(root) { return root.querySelector("h1") || root.querySelector("h2") || root; }
  function lost() { var a = doc.activeElement; return !a || a === doc.body || !a.isConnected; }

  /* one live region for pop-up messages */
  var live = null;
  function say(msg) {
    if (!live) { live = doc.createElement("div"); live.className = "a11y-sr"; live.setAttribute("role", "status"); live.setAttribute("aria-live", "polite"); doc.body.appendChild(live); }
    live.textContent = ""; setTimeout(function () { live.textContent = msg; }, 60);
  }
  window.SlugFocus = { sig: sig, find: find, focus: focusEl, heading: heading, lost: lost, say: say };

  if (doc.documentElement.getAttribute("data-page") !== "game") return;

  function start() {
    var app = doc.getElementById("app"); if (!app) return;
    say("");
    var skip = doc.getElementById("skip");
    if (skip) skip.addEventListener("click", function (e) { e.preventDefault(); focusEl(mainHeading(), true); });
    function mainHeading() {
      var hs = [].filter.call(app.querySelectorAll("h1,h2"), function (h) { return usable(h) && !h.closest("header,[role=dialog]"); });
      return hs[0] || app;
    }
    var last = null, dialog = null, opener = null, dialogName = "";
    doc.addEventListener("focusin", function (e) { last = sig(e.target); });

    function currentDialog() { var all = doc.querySelectorAll('[role="dialog"]'); for (var i = all.length - 1; i >= 0; i--) if (usable(all[i]) && !all[i].closest("#slugshare")) return all[i]; return null; }
    function behind(on) {                       // everything except the dialog's own branch
      [].forEach.call(doc.body.children, function (el) {
        if (/^(SCRIPT|STYLE|LINK)$/.test(el.tagName) || el === live || el.id === "slugshare" || el.classList.contains("toast")) return;
        el.inert = !!on && !el.contains(dialog) && el !== dialog;
      });
      // a drawer drawn inside #app: make its siblings inert instead
      var inside = on && app.contains(dialog);
      [].forEach.call(app.children, function (el) { el.inert = !!inside && !el.contains(dialog); });
    }
    // Screens put headings where they look right. For screen readers, start each one at level 1 and never skip a level.
    function levels(scope, first) {
      var prev = first;
      [].forEach.call(scope.querySelectorAll("h1,h2,h3,h4,h5"), function (h) {
        if (scope === app && h.closest("[role=dialog]")) return;
        var n = +h.tagName[1], want = Math.min(n, prev + 1);
        if (want !== n) h.setAttribute("aria-level", want); else if (h.hasAttribute("aria-level")) h.removeAttribute("aria-level");
        prev = want;
      });
    }
    function sync() {
      levels(app, 0);
      var d = currentDialog();
      if (d) levels(d, 1);
      if (d) {
        var name = text(d.querySelector("h2,h3") || d) + "|" + (d.getAttribute("aria-label") || ""), fresh = !dialog || name !== dialogName;
        if (!dialog) opener = last;
        dialog = d; dialogName = name;
        d.setAttribute("aria-modal", "true");
        behind(true);
        if (d.contains(doc.activeElement)) return;
        if (!fresh) { var same = find(last, d); if (same && focusEl(same)) return; }
        focusEl(d); if (!d.hasAttribute("tabindex")) { d.setAttribute("tabindex", "-1"); d.focus({ preventScroll: true }); }
        return;
      }
      if (dialog) {
        dialog = null; dialogName = ""; behind(false);
        if (lost()) focusEl(find(opener, doc.body) || mainHeading());
        opener = null; return;
      }
      if (last && lost()) focusEl(find(last, doc.body) || mainHeading());
    }
    // One pass after each redraw. It runs before the next paint, and never overrides focus the game set itself.
    var queued = false;
    new MutationObserver(function (list) {
      list.forEach(function (m) { [].forEach.call(m.addedNodes, function (n) {
        if (n.nodeType === 1 && n.classList.contains("toast")) { n.removeAttribute("role"); n.setAttribute("aria-hidden", "true"); say(n.textContent); }
      }); });
      if (queued) return; queued = true;
      Promise.resolve().then(function () { queued = false; sync(); });
    }).observe(doc.body, { childList: true, subtree: true });
    if (currentDialog()) sync();

    doc.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !dialog || e.defaultPrevented) return;
      if (!doc.getElementById("ov")) return;    // events and results need an answer, so they stay open
      var b = dialog.querySelector("#closesheet,#close,#r-cancel,[data-close]");
      if (b) b.click(); else doc.getElementById("ov").click();
    });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
})();
