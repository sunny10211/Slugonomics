/* On Hold · character portraits
   Flat, hand-tuned SVG faces built from a small "look" object in calls.js.
   The face changes with the character's mood: OnHoldFace.set(svg, face, warm). */
(function () {
  "use strict";
  var MOUTH = {
    smile: "M53.5 66 Q60 72 66.5 66",
    neutral: "M54.5 67 Q60 69.5 65.5 67",
    flat: "M55 68 L65 68",
    frown: "M55 69.5 Q60 65.5 65 69.5"
  };
  var BROW = {
    smile: ["M48.5 44.5 Q53 41 57 43.5", "M63 43.5 Q67 41 71.5 44.5"],
    neutral: ["M48.5 45 Q53 43 57 44.5", "M63 44.5 Q67 43 71.5 45"],
    flat: ["M48.5 45.5 Q53 44.5 57 45", "M63 45 Q67 44.5 71.5 45.5"],
    frown: ["M48.5 44 Q53 44.5 57.5 47", "M62.5 47 Q67 44.5 71.5 44"]
  };
  var HAIR_BACK = {
    bun: '<circle cx="60" cy="26" r="9.5"/>',
    long: '<path d="M38 52 C36 30 48 26 60 26 C73 26 84 30 82 52 L87 94 C76 99 44 99 33 94Z"/>',
    bob: '<path d="M38.5 52 C37 31 49 27 60 27 C72 27 83 31 81.5 52 L82.5 71 C76 75.5 44 75.5 37.5 71Z"/>'
  };
  var HAIR_FRONT = {
    bun: '<path d="M41 50 C39 32 50 29 60 29 C71 29 81 33 79 50 C75 41 67 37.5 59 38 C51 38.5 45 42 41 50Z"/>',
    long: '<path d="M41 50 C41 32 52 28.5 61 29.5 C70 30 79 35 79 49 C72 39 62 36.5 52 41.5 C47 44 43 47 41 50Z"/>',
    short: '<path d="M41 47.5 C40 31 51 27 61 27.5 C71 28 80.5 33 79 47.5 C76 40 70 36.5 60 37 C52 37.5 45 41 41 47.5Z"/>',
    bob: '<path d="M41 51 C40 33 50 28 61 29 C71 29 80 34 79 50 C74 40.5 64 34.5 56 37.5 C50 39.5 45 44.5 41 51Z"/>',
    curly: '<circle cx="44" cy="41" r="7"/><circle cx="50" cy="34" r="8"/><circle cx="60" cy="31" r="8.5"/><circle cx="70" cy="34" r="8"/><circle cx="76" cy="41" r="7"/><circle cx="41.5" cy="48" r="4.5"/><circle cx="78.5" cy="48" r="4.5"/>',
    buzz: '<path d="M42 46 C42 32 52 29.5 60 29.5 C69 29.5 78 32 78 46 C74 40.5 68 38 60 38 C52 38 46 40.5 42 46Z" opacity=".92"/>'
  };
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function c(v) { return Math.max(0, Math.min(255, Math.round(v + amt * 255))); }
    return "#" + ((1 << 24) + (c(r) << 16) + (c(g) << 8) + c(b)).toString(16).slice(1);
  }
  var uid = 0;
  function svg(look, label) {
    var id = "pf" + (++uid), L = look, bg = L.bg || ["#2B5D4E", "#1E5A7A"], skinD = shade(L.skin, -0.12);
    var o = [];
    o.push('<svg class="face" viewBox="0 0 120 120" role="img" aria-label="' + (label || "") + '">');
    o.push('<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + bg[0] + '"/><stop offset="1" stop-color="' + bg[1] + '"/></linearGradient><clipPath id="' + id + 'c"><circle cx="60" cy="60" r="60"/></clipPath></defs>');
    o.push('<g clip-path="url(#' + id + 'c)"><rect width="120" height="120" fill="url(#' + id + 'g)"/>');
    o.push('<circle cx="60" cy="60" r="46" fill="#fff" opacity=".06"/><g transform="translate(60 57) scale(1.4) translate(-60 -56)">');
    if (HAIR_BACK[L.style]) o.push('<g fill="' + L.hair + '">' + HAIR_BACK[L.style] + '</g>');
    o.push('<path d="M12 126 C14 97 35 85 60 85 C85 85 106 97 108 126Z" fill="' + L.shirt + '"/>');
    o.push('<path d="M51 85 L60 97 L69 85Z" fill="' + skinD + '"/>');
    if (L.apron) o.push('<path d="M45 94 L75 94 L78 126 L42 126Z" fill="#EADFCB"/><path d="M47 94 L52 85 M73 94 L68 85" stroke="#EADFCB" stroke-width="2.5" stroke-linecap="round"/><rect x="54" y="104" width="12" height="7" rx="2" fill="#D6C7AC"/>');
    o.push('<rect x="51.5" y="64" width="17" height="24" rx="7" fill="' + L.skin + '"/><rect x="51.5" y="64" width="17" height="10" rx="5" fill="' + skinD + '" opacity=".6"/>');
    o.push('<ellipse cx="41.5" cy="54" rx="3.6" ry="5.2" fill="' + skinD + '"/><ellipse cx="78.5" cy="54" rx="3.6" ry="5.2" fill="' + skinD + '"/>');
    o.push('<ellipse cx="60" cy="52" rx="18.5" ry="21.5" fill="' + L.skin + '"/>');
    o.push('<g fill="' + L.hair + '">' + (HAIR_FRONT[L.style] || "") + '</g>');
    o.push('<circle class="cheek" cx="48" cy="61" r="3.6" fill="#E8735E" opacity="0"/><circle class="cheek" cx="72" cy="61" r="3.6" fill="#E8735E" opacity="0"/>');
    o.push('<g class="brows" stroke="' + shade(L.hair, 0.04) + '" stroke-width="2.2" stroke-linecap="round" fill="none"><path class="brow l" d="' + BROW.neutral[0] + '"/><path class="brow r" d="' + BROW.neutral[1] + '"/></g>');
    o.push('<g class="eyes" fill="#18120F"><circle cx="53" cy="52" r="2.2"/><circle cx="67" cy="52" r="2.2"/></g>');
    o.push('<path d="M60 54 Q58.3 60 60.6 61.2" stroke="' + shade(L.skin, -0.25) + '" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".55"/>');
    o.push('<path class="mouth" d="' + MOUTH.neutral + '" stroke="#6B2E26" stroke-width="2.1" fill="none" stroke-linecap="round"/>');
    if (L.glasses) o.push('<g stroke="#111" stroke-width="1.6" fill="#ffffff14"><rect x="45.5" y="46.5" width="13" height="10" rx="3.5"/><rect x="61.5" y="46.5" width="13" height="10" rx="3.5"/><path d="M58.5 50.5 L61.5 50.5" fill="none"/></g>');
    if (L.earrings) o.push('<circle cx="41.5" cy="61.5" r="2" fill="#F4C21B"/><circle cx="78.5" cy="61.5" r="2" fill="#F4C21B"/>');
    if (L.headset) o.push('<path d="M39.5 51 C39.5 25 80.5 25 80.5 51" stroke="#1C1C1C" stroke-width="3" fill="none"/><rect x="36" y="47" width="7" height="13" rx="3.5" fill="#1C1C1C"/><rect x="77" y="47" width="7" height="13" rx="3.5" fill="#1C1C1C"/><path d="M40 59 Q42 70 53 70.5" stroke="#1C1C1C" stroke-width="2" fill="none"/><circle cx="54.5" cy="70.5" r="2.2" fill="#1C1C1C"/>');
    o.push('</g></g></svg>');
    return o.join("");
  }
  function set(el, face, warm) {
    if (!el) return;
    var root = el.tagName === "svg" ? el : el.querySelector("svg.face");
    if (!root) return;
    var m = root.querySelector(".mouth"), b = BROW[face] || BROW.neutral;
    if (m) m.setAttribute("d", MOUTH[face] || MOUTH.neutral);
    var l = root.querySelector(".brow.l"), r = root.querySelector(".brow.r");
    if (l) l.setAttribute("d", b[0]); if (r) r.setAttribute("d", b[1]);
    [].forEach.call(root.querySelectorAll(".cheek"), function (c) { c.setAttribute("opacity", warm ? ".28" : "0"); });
  }
  window.OnHoldFace = { svg: svg, set: set };
})();
