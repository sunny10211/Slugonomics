/* On Hold · cases and levels
   Every time you dial, the call gets a fresh case: new amounts, dates and
   details on your paperwork, so a replay is never the same call twice and you
   have to read the papers, not remember the last answer. The character's
   rulebook keeps the same shape, so the lesson holds; the numbers move.

   Levels make the same call harder: the other side starts with less patience,
   loses it faster, needs a stronger case for the full deal, and hints cost more.
   Level 2 opens after a C or better on level 1; level 3 after a B on level 2.

   OnHoldCases.make(baseSpec, level, seed) → a playable spec (calls.js shape)
   with every {token} in its text filled in. */
(function () {
  "use strict";

  var LEVELS = [
    null,
    { n: 1, name: "Warm-up", line: "They're in a good mood and have time for you.", pat: 0, decay: 0, need: 0, hint: 3, unlock: null },
    { n: 2, name: "Busy day", line: "Less patience, and they won't reconsider unless you ask again.", pat: -8, decay: 1, need: 0, hint: 5, unlock: "C" },
    { n: 3, name: "Tough line", line: "Short patience, and the full deal needs your whole case.", pat: -16, decay: 2, need: 1, hint: 8, unlock: "B" }
  ];

  /* ---------- seeded random (mulberry32), so a case can be replayed from its number ---------- */
  function rng(seed) {
    var a = seed >>> 0;
    var r = function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    r.int = function (lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); };
    r.pick = function (arr) { return arr[Math.floor(r() * arr.length)]; };
    return r;
  }
  function usd(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function usdC(n) { return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function rate(n) { return "$" + (Math.round(n * 100) % 100 ? n.toFixed(2) : String(n)); }
  function th(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var NUMW = ["zero", "one", "two", "three", "four", "five"];

  /* ---------- each call's case generator: returns { t: tokens, o: overrides(spec) } ---------- */
  var GEN = {
    landlord: function (r) {
      var rent = r.pick([1050, 1095, 1150, 1190, 1225, 1280]);
      var fee = Math.round(rent * r.pick([0.04, 0.05, 0.06]) / 5) * 5;     // a fee near 5% of rent is common; CA requires it to be reasonable
      var cutTo = Math.round(fee * 0.55 / 5) * 5;
      var m = r.int(0, 2), mon = [["Oct", "October"], ["Jan", "January"], ["Apr", "April"]][m];   // aid lands at the start of each quarter
      var aidDay = r.int(6, 9), payDay = aidDay + r.int(0, 1);
      var aid = r.int(2400, 3300) + r.int(0, 99) / 100;
      return {
        t: { rent: usd(rent), rentC: usdC(rent), fee: usd(fee), feeC: usdC(fee), cut: usd(cutTo), cutWon: usd(fee - cutTo),
          mon: mon[0], monthLong: mon[1], aidDay: aidDay, payDay: payDay, aidDayTh: th(aidDay), payDayTh: th(payDay),
          payWhen: payDay === aidDay ? "the same day" : "the next day",
          months: r.int(7, 14), last4: r.int(1000, 9999), bal1: usdC(r.int(120, 340) + r.int(0, 99) / 100), aidAmt: usdC(aid) },
        o: function (s) { s.max = fee; s.outcomes.full.won = fee; s.outcomes.partial.won = fee - cutTo; }
      };
    },
    bank: function (r) {
      var od = r.pick([32, 34, 35]);
      var sub = r.pick([["TextbookPlus", 54.99], ["StreamBox", 22.99], ["FitHub gym", 39.99], ["Tunely music", 11.99], ["CloudDrive storage", 29.99]]);
      var bal = Math.max(1.5, +(sub[1] - r.int(4, 10) - r.int(0, 99) / 100).toFixed(2));
      var small = r.pick([["Coffee", 6.25, "a $6 coffee"], ["Bus pass reload", 15, "a $15 bus pass reload"], ["Lunch", 11.4, "an $11 lunch"], ["Laundry card", 10, "a $10 laundry reload"]]);
      var d1 = r.int(8, 18), years = r.int(1, 3), mo = r.int(0, 2), mon = [["Oct", "October"], ["Nov", "November"], ["Feb", "February"]][mo];
      return {
        t: { od: usd(od), odC: usdC(od), od2: usd(od * 2), subName: sub[0], subAmt: usdC(sub[1]), bal: usdC(bal), smallName: small[0], smallAmt: usdC(small[1]), smallWhat: small[2],
          subWhen: r.pick(["two days", "three days", "the day"]), d1: d1, d2: d1 + 1, d3: d1 + 3, d3Th: th(d1 + 3), mon: mon[0], monthLong: mon[1],
          pay: usdC(r.int(180, 340) + r.int(0, 99) / 100), last4: r.int(1000, 9999), since: 2026 - years, yearsW: years === 1 ? "a year" : NUMW[years] + " years", ref: r.int(10000, 99999) },
        o: function (s) { s.max = od * 2; s.outcomes.full.won = od * 2; s.outcomes.partial.won = od; }
      };
    },
    card: function (r) {
      var bal = r.int(28, 52) * 50, apr = r.pick([27.99, 28.99, 29.49]);
      var full = +(apr - 7).toFixed(2), part = +(apr - 3).toFixed(2);
      var interest = bal * apr / 100 / 12;
      var min = Math.max(35, Math.round(bal * 0.01 + interest));      // a common formula: 1% of the balance plus interest
      var save = Math.round(bal * 0.07), savePart = Math.round(bal * 0.03);
      return {
        t: { balC: usd(bal), balCC: usdC(bal), apr: apr.toFixed(2), aprFull: full.toFixed(2), aprPart: part.toFixed(2), intC: usdC(+interest.toFixed(2)), intR: usd(interest),
          minC: usdC(min), save: usd(save), savePart: usd(savePart), months: r.int(9, 24), btMonths: r.pick([12, 15, 18]), btFee: r.pick([3, 5]) },
        o: function (s) { s.max = save; s.outcomes.full.won = save; s.outcomes.partial.won = savePart; }
      };
    },
    aid: function (r) {
      var mom = r() < 0.5, day = r.int(3, 26), edd = r.int(12, 28);
      var lm = r.int(8, 9);      // laid off in September or October; EDD approval follows within weeks
      var inc = r.int(48, 82) * 1000, grants = r.int(70, 110) * 100, up = r.int(22, 42) * 100;
      return {
        t: { parent: mom ? "mom" : "dad", parentCap: mom ? "Mom" : "Dad", their: mom ? "her" : "his", they: mom ? "she" : "he",
          layMonth: MONTHS[lm], layLong: MONTHS[lm] + " " + day, layShort: MONTHS[lm].slice(0, 3) + " " + day, eddShort: MONTHS[lm + 1].slice(0, 3) + " " + edd,
          inc: usd(inc), grants: usd(grants), short: usd(r.int(9, 14) * 100), now: usd(r.int(19, 26) * 100), grantUp: usd(up), nextQ: "winter" },
        o: function (s) { s.max = up; s.outcomes.full.won = up; }
      };
    },
    job: function (r) {
      var base = r.pick([17.75, 18, 18.25]), top = base + 1.25, mid = base + 0.5;
      var hrs = r.pick([12, 15, 18]), start = r.pick([[4, 22], [6, 22], [11, 21]]), weeks = start[1];
      var exp = r.pick(["a year", "eight months", "two summers"]);
      var up = Math.round((top - base) * hrs * weeks / 5) * 5, upMid = Math.round((mid - base) * hrs * weeks / 5) * 5;
      var ask = base + 1.5;
      var numRe = function (t) {      // any specific hourly number above the offer counts
        t = String(t);
        var m = t.match(/\$\s?\d{2}(\.\d{1,2})?|\b\d{2}\.\d{1,2}\b|\b\d{2}(?= ?(an hour|\/ ?hr|per hour|dollars|bucks))/g) || [];
        var words = /(nineteen|twenty)( dollars| an hour|\b)/.test(t) && !/(nineteen|twenty) hours/.test(t);
        return words || m.some(function (x) { var v = parseFloat(x.replace(/[^\d.]/g, "")); return v > base && v <= 30; });
      };
      return {
        t: { base: rate(base), baseC: usdC(base), top: rate(top), mid: rate(mid), hrs: hrs, startDay: start[0], startDayTh: th(start[0]), weeks: weeks,
          exp: exp, expCap: exp.charAt(0).toUpperCase() + exp.slice(1), mktLo: rate(base + 0.5), mktHi: rate(base + 2), askEx: rate(ask), jobUp: usd(up), jobMid: usd(upMid) },
        o: function (s) {
          s.max = up; s.outcomes.full.won = up; s.outcomes.partial.won = upMid;
          s.moves.number.re = { test: numRe };
          var baseAsk = s.askRe, asky = /(would|could|how about|can (you|we) do|what about|is .{0,12}possible|able to (do|go|offer|pay))/;
          s.askRe = { test: function (t) { return baseAsk.test(t) || (asky.test(t) && numRe(t)); } };
        }
      };
    },
    scam: function (r) {
      var bal = r.int(9, 24) * 100 + r.pick([0, 40, 65, 80]);
      var name = r.pick(["Kevin", "Brian", "Jason", "Mike", "Daniel"]);
      var hook = r.pick([
        "We just flagged a ${amt} charge at an electronics store in Fresno. Did you make that purchase?",
        "We're seeing a ${amt} Zelle payment to someone named Tyler going out right now. Is that you?",
        "Someone just tried to change the phone number on your account and send ${amt}. Was that you?"
      ]).replace("{amt}", String(r.int(3, 9) * 60));
      return {
        t: { balS: usd(bal), balSC: usdC(bal), scammer: name, code: String(r.int(100000, 999999)), last4: r.int(1000, 9999),
          phone: "(800) 555-01" + r.int(10, 99), lastBuy: r.pick(["Grocery store · $23.18", "Gas · $41.06", "Bookstore · $18.40", "Pharmacy · $12.79"]),
          scamOpen: "Hi, this is " + name + " from Bayline Bank's fraud department. Am I speaking with the account holder?", scamHook: hook },
        o: function (s) { s.max = bal; }
      };
    }
  };

  /* ---------- fill {tokens} through the whole spec, leaving patterns and functions alone ---------- */
  function fill(v, t) {
    if (typeof v === "string") return v.replace(/\{([A-Za-z0-9]+)\}/g, function (m, k) { return Object.prototype.hasOwnProperty.call(t, k) ? String(t[k]) : m; });
    if (Array.isArray(v)) return v.map(function (x) { return fill(x, t); });
    if (v && typeof v === "object" && !(v instanceof RegExp) && typeof v.test !== "function") {
      var o = {}; for (var k in v) o[k] = fill(v[k], t); return o;
    }
    return v;
  }

  function make(base, level, seed) {
    level = Math.max(1, Math.min(3, level || 1));
    seed = (seed >>> 0) || (Math.floor(Math.random() * 9000) + 1000);
    var g = GEN[base.id] ? GEN[base.id](rng(seed * 7919 + base.n)) : { t: {}, o: function () {} };
    var s = fill(base, g.t);
    g.o(s);
    var L = LEVELS[level];
    if (s.mode !== "scam") {
      s.patience = Math.max(30, s.patience + L.pat);
      s.decay = s.decay + L.decay;
      var most = 0; for (var k in s.moves) most += s.moves[k].pts || 0;      // never ask for more than the call can give
      s.needFull = Math.min(most, s.needFull + L.need);
      s.noReconsider = level >= 2;
    } else {
      // harder levels: the caller sounds more legit (level 3 knows your card's last four) and gives up the "I can't help you" beat
      if (level === 3) s.stages[0] = { line: s.stages[0].line.replace("Am I speaking with the account holder?", "For your security, I'll verify myself first: your debit card ends in " + g.t.last4 + ". Am I speaking with the account holder?") };
      if (level >= 2) s.stages.splice(5, 1);
    }
    s.level = level; s.levelName = L.name; s.hintCost = L.hint; s.seed = seed; s.caseNo = String(seed).padStart(4, "0");
    s.tokens = g.t;
    return s;
  }

  window.OnHoldCases = { LEVELS: LEVELS, make: make, fill: fill };
})();
