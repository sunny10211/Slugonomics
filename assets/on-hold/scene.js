/* On Hold · places
   One illustrated room per call, drawn on a 400 x 560 canvas (y from -120). The character stands
   between the room (back) and the desk or counter (front).
   Light comes from the upper left in every room.
   OnHoldScene.svg(spec) returns the whole picture, person included. */
(function () {
  "use strict";
  var uid = 0;
  function R(x, y, w, h, f, extra) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (extra || "") + "/>"; }
  function P(d, f, extra) { return '<path d="' + d + '" fill="' + f + '"' + (extra || "") + "/>"; }
  function C(x, y, r, f, extra) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (extra || "") + "/>"; }
  function grad(id, a, b, vertical) { return '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (vertical ? 0 : 1) + '" y2="' + (vertical ? 1 : 0) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
  function blinds(x, y, w, h, c) { var o = ""; for (var i = y + 8; i < y + h; i += 11) o += R(x, i, w, 3.5, c); return o; }
  // a desk or counter: top face, lit front edge, shadowed front panel
  function desk(top, edge, front, y) {
    y = y || 352;
    return R(0, y, 400, 500 - y, front) + R(0, y - 6, 400, 12, top) + R(0, y - 6, 400, 2.5, edge) + R(0, y + 6, 400, 9, "#000", ' opacity=".14"');
  }
  function paper(x, y, w, h, rot, f) { return '<g transform="rotate(' + rot + " " + (x + w / 2) + " " + (y + h / 2) + ')">' + R(x + 2, y + 3, w, h, "#000", ' opacity=".12"') + R(x, y, w, h, f || "#FBFAF7") + R(x + 8, y + 10, w * 0.55, 3, "#C9CED3") + R(x + 8, y + 18, w * 0.75, 2.5, "#DCE0E3") + R(x + 8, y + 25, w * 0.7, 2.5, "#DCE0E3") + "</g>"; }
  function mug(x, y, body, rim) { return R(x, y, 26, 30, body, ' rx="4"') + R(x + 18, y, 8, 30, "#000", ' opacity=".14" rx="3"') + '<path d="M' + (x + 26) + " " + (y + 8) + " q12 0 12 9 q0 9 -12 9" + '" stroke="' + body + '" stroke-width="4" fill="none"/>' + R(x, y, 26, 4, rim, ' rx="2"'); }

  var ROOMS = {
    landlord: function (g) {
      return {
        back: "<defs>" + grad(g + "w", "#EEE2CC", "#D8C4A3") + grad(g + "s", "#9CC3DB", "#D7E7EF", true) + "</defs>" +
          R(0, -140, 400, 640, "url(#" + g + "w)") +
          // window and the light it throws
          R(22, 64, 128, 178, "#F6F0E6") + R(30, 72, 112, 162, "url(#" + g + "s)") +
          P("M30 190 C60 170 90 178 142 160 L142 234 L30 234Z", "#7FA9C4", ' opacity=".55"') +
          blinds(30, 72, 112, 120, "#F6F0E6") + R(16, 240, 140, 9, "#E9DFCF") + R(16, 247, 140, 3, "#000", ' opacity=".1"') +
          P("M150 64 L232 150 L232 330 L150 242Z", "#fff", ' opacity=".16"') +
          // cork board, notes, key hooks
          R(262, 84, 112, 86, "#8E6239") + R(268, 90, 100, 74, "#C2925F") +
          '<g transform="rotate(-4 290 112)">' + R(278, 98, 26, 30, "#FFF8E1") + R(282, 105, 16, 2, "#B9A37A") + R(282, 110, 12, 2, "#B9A37A") + "</g>" +
          '<g transform="rotate(5 336 116)">' + R(320, 100, 32, 26, "#FCE7A2") + R(325, 108, 20, 2, "#B3963E") + "</g>" +
          R(300, 136, 40, 20, "#fff") + R(304, 141, 30, 2, "#9AA4AC") + C(291, 100, 2.4, "#C0392B") + C(336, 102, 2.4, "#2E6DA4") + C(320, 138, 2.4, "#2E7D4F") +
          R(270, 190, 100, 6, "#7A5232") + [282, 302, 322, 342, 360].map(function (x, i) { return C(x, 200, 2, "#5A3B24") + R(x - 2.5, 202, 5, 14 + (i % 2) * 4, i === 2 ? "#D9A929" : "#B7BEC4", ' rx="2"'); }).join("") +
          // plant
          P("M326 346 L346 280 M346 346 L346 272 M362 346 L350 282", "none", ' stroke="#3F6B45" stroke-width="3"') +
          '<g fill="#4F7F52"><ellipse cx="326" cy="276" rx="16" ry="7" transform="rotate(-35 326 276)"/><ellipse cx="350" cy="262" rx="7" ry="18"/><ellipse cx="370" cy="278" rx="16" ry="7" transform="rotate(30 370 278)"/></g>' +
          '<g fill="#3B6A40"><ellipse cx="338" cy="292" rx="13" ry="6" transform="rotate(-20 338 292)"/><ellipse cx="362" cy="296" rx="13" ry="6" transform="rotate(25 362 296)"/></g>' +
          R(328, 318, 44, 34, "#B5643F") + R(356, 318, 16, 34, "#000", ' opacity=".15"'),
        front: desk("#A26C45", "#C58B5F", "#7C4F32") +
          paper(34, 330, 82, 22, -3) + paper(42, 326, 82, 22, 2) +
          R(150, 326, 96, 22, "#3B2A1E", ' rx="2"') + R(150, 326, 96, 4, "#5A4030") + '<text x="198" y="342" text-anchor="middle" font-family="Instrument Sans,Arial,sans-serif" font-size="10" font-weight="600" fill="#E8D9BF">Westside Rentals</text>' +
          mug(300, 318, "#F0EBE3", "#D9D2C6")
      };
    },
    bank: function (g) {
      return {
        back: "<defs>" + grad(g + "w", "#DCE6EC", "#BFCFD9") + "</defs>" +
          R(0, -140, 400, 640, "url(#" + g + "w)") +
          // brand wall
          R(26, 58, 150, 96, "#1D3C57") + R(26, 58, 150, 4, "#2C5878") +
          '<g stroke="#7FB4D6" stroke-width="3" fill="none" stroke-linecap="round"><path d="M44 108 q12 -12 24 0 t24 0"/><path d="M44 120 q12 -12 24 0 t24 0" opacity=".6"/></g>' +
          '<text x="104" y="116" font-family="Instrument Sans,Arial,sans-serif" font-size="22" font-weight="700" fill="#fff">Bayline</text>' +
          // frosted glass partition
          R(262, 30, 138, 330, "#fff", ' opacity=".38"') + R(262, 30, 3, 330, "#fff", ' opacity=".9"') + R(330, 30, 3, 330, "#fff", ' opacity=".7"') + R(262, 150, 138, 26, "#fff", ' opacity=".35"') +
          // pendant lamp
          R(229, -120, 2, 172, "#55616B") + P("M204 72 Q230 40 256 72Z", "#2D3A44") + P("M212 72 L248 72 L246 76 L214 76Z", "#FFE9A8") +
          P("M214 76 L246 76 L300 260 L160 260Z", "#FFF4CF", ' opacity=".16"'),
        front: desk("#F3F6F8", "#FFFFFF", "#B9C7D1") + R(0, 366, 400, 2, "#fff", ' opacity=".5"') +
          R(56, 316, 46, 32, "#2B3238", ' rx="5"') + R(62, 322, 34, 12, "#7FC2A4", ' rx="2"') + R(62, 338, 34, 4, "#4A545C") +
          '<path d="M300 346 C300 330 316 332 318 322" stroke="#8A96A0" stroke-width="1.6" fill="none"/>' + R(306, 314, 34, 5, "#1D3C57", ' rx="2" transform="rotate(-18 323 316)"') +
          paper(150, 330, 70, 20, 3)
      };
    },
    card: function (g) {
      return {
        back: "<defs>" + grad(g + "w", "#34465C", "#25334A") + "</defs>" +
          R(0, -140, 400, 640, "url(#" + g + "w)") +
          R(0, 0, 400, 26, "#1B2636") + [40, 140, 240, 340].map(function (x) { return R(x, 22, 60, 5, "#E9F1FF", ' opacity=".55"'); }).join("") +
          // far rows of colleagues and screens
          [20, 92, 300, 372].map(function (x, i) { return C(x, 180 - (i % 2) * 4, 13, "#1D2838") + R(x - 22, 192, 44, 40, "#1D2838", ' rx="10"') + R(x + (i < 2 ? 14 : -48), 168, 34, 24, "#0F1824", ' rx="2"') + R(x + (i < 2 ? 16 : -46), 170, 30, 19, "#5F9BD0", ' opacity=".55"'); }).join("") +
          R(0, 228, 400, 8, "#1A2433") +
          '<text x="356" y="86" text-anchor="end" font-family="Instrument Sans,Arial,sans-serif" font-size="18" font-weight="700" fill="#9DB4CE" opacity=".8">SUMMIT</text>' + P("M362 86 L374 66 L386 86Z", "#9DB4CE", ' opacity=".8"') +
          // cubicle wall behind the person
          R(0, 250, 400, 110, "#55677E") + R(0, 250, 400, 7, "#8D9CAF") + R(0, 257, 400, 3, "#000", ' opacity=".15"') +
          '<g stroke="#4C5D73" stroke-width="1">' + [270, 290, 310, 330].map(function (y) { return '<path d="M0 ' + y + ' H400"/>'; }).join("") + "</g>",
        front: desk("#C9D0D8", "#E6EBF0", "#8D98A5") +
          R(110, 330, 150, 20, "#2A2F36", ' rx="4"') + '<g fill="#4A515A">' + [0, 1].map(function (r) { var s = ""; for (var k = 0; k < 13; k++) s += R(117 + k * 10.8, 334 + r * 7, 8, 4.5, "#4A515A", ' rx="1"'); return s; }).join("") + "</g>" +
          R(306, 250, 94, 104, "#20252C", ' rx="4"') + R(312, 256, 88, 82, "#6FA8DC", ' opacity=".35"') + R(340, 352, 20, 6, "#20252C") +
          mug(40, 318, "#C0392B", "#A93224")
      };
    },
    aid: function (g) {
      return {
        back: "<defs>" + grad(g + "w", "#E9EBE1", "#CDD2C3") + grad(g + "s", "#CFE3EC", "#EDF3F1", true) + "</defs>" +
          R(0, -140, 400, 640, "url(#" + g + "w)") +
          // window onto the redwoods
          R(238, 50, 140, 200, "#F4F3EE") + R(246, 58, 124, 184, "url(#" + g + "s)") +
          '<g fill="#7A3F2A">' + R(262, 120, 9, 122) + R(300, 100, 11, 142) + R(344, 128, 8, 114) + "</g>" +
          '<g fill="#2F5A3E">' + P("M266 70 L292 150 L240 150Z", "#2F5A3E") + P("M306 58 L340 140 L272 140Z", "#3B6B48") + P("M348 84 L376 160 L322 160Z", "#2F5A3E") + P("M306 110 L346 200 L266 200Z", "#2A5038") + "</g>" +
          R(306, 58, 3, 184, "#F4F3EE") + R(246, 148, 124, 3, "#F4F3EE") + R(232, 248, 152, 8, "#E6E4DC") +
          // filing cabinet
          R(26, 150, 92, 200, "#9EA79E") + R(96, 150, 22, 200, "#000", ' opacity=".12"') + [0, 1, 2].map(function (i) { return R(32, 158 + i * 62, 80, 56, "#AEB6AD") + R(60, 180 + i * 62, 24, 5, "#6E776E", ' rx="2"') + R(64, 166 + i * 62, 16, 9, "#F4F3EE"); }).join("") +
          // poster
          '<g transform="rotate(-2 168 112)">' + R(140, 76, 66, 82, "#FFFFFF") + R(140, 76, 66, 20, "#1E5A7A") + '<text x="173" y="91" text-anchor="middle" font-family="Instrument Sans,Arial,sans-serif" font-size="11" font-weight="700" fill="#fff">FAFSA</text>' + R(148, 104, 50, 3, "#C5CCD1") + R(148, 112, 42, 3, "#C5CCD1") + R(148, 120, 46, 3, "#C5CCD1") + R(148, 134, 30, 12, "#F4C21B") + "</g>",
        front: desk("#C3A57C", "#DCC09A", "#957754") +
          paper(40, 326, 86, 24, -2) + paper(46, 322, 86, 24, 3) + paper(50, 318, 86, 24, -1, "#EAF2F7") +
          R(300, 332, 56, 14, "#3C4650", ' rx="5"') + R(300, 332, 56, 5, "#56626D", ' rx="3"')
      };
    },
    job: function (g) {
      return {
        back: "<defs>" + grad(g + "w", "#D2AC82", "#B78E66") + "</defs>" +
          R(0, -140, 400, 640, "url(#" + g + "w)") +
          // chalkboard menu
          R(24, 40, 190, 130, "#6E4B30") + R(30, 46, 178, 118, "#2C302C") +
          '<text x="119" y="72" text-anchor="middle" font-family="Instrument Sans,Arial,sans-serif" font-size="15" font-weight="700" fill="#F2EFE6">Seabright Coffee</text>' +
          '<g stroke="#E9E5DA" stroke-width="2" stroke-linecap="round" opacity=".7">' + [88, 102, 116, 130, 144].map(function (y, i) { return '<path d="M44 ' + y + " H" + (120 + (i % 3) * 14) + '"/><path d="M168 ' + y + ' H192"/>'; }).join("") + "</g>" +
          // shelf with cups
          R(250, 120, 130, 7, "#5A3D27") + [262, 288, 314, 340].map(function (x) { return R(x, 98, 18, 22, "#F4F1EA", ' rx="3"') + R(x + 12, 98, 6, 22, "#000", ' opacity=".1" rx="2"'); }).join("") +
          R(250, 182, 130, 7, "#5A3D27") + [258, 300, 342].map(function (x, i) { return R(x, 146, 28, 36, ["#8C5A2B", "#3E2A1C", "#B07A3A"][i], ' rx="4" opacity=".9"') + R(x + 4, 140, 20, 8, "#2E2A26", ' rx="2"'); }).join("") +
          // pendant lights
          R(299, -120, 2, 150, "#3A2A1E") + P("M286 44 Q300 26 314 44Z", "#2E2A26") + C(300, 46, 4, "#FFE3A0") +
          // espresso machine
          R(20, 252, 130, 100, "#AEB5BA", ' rx="6"') + R(20, 252, 130, 16, "#D9DEE1", ' rx="6"') + R(120, 252, 30, 100, "#000", ' opacity=".12" rx="6"') +
          R(44, 290, 20, 26, "#2E3236", ' rx="3"') + R(92, 290, 20, 26, "#2E3236", ' rx="3"') + R(34, 270, 100, 4, "#fff", ' opacity=".6"'),
        front: desk("#7E583C", "#9C7252", "#5E4029") +
          R(312, 306, 40, 44, "#DDEBEE", ' rx="5" opacity=".75"') + R(312, 306, 40, 6, "#B9C9CD", ' rx="3"') + R(318, 326, 24, 16, "#3E7A4E", ' opacity=".5"') +
          '<text x="332" y="300" text-anchor="middle" font-family="Instrument Sans,Arial,sans-serif" font-size="9" font-weight="600" fill="#F2E7D8">tips</text>' +
          mug(150, 318, "#F4F1EA", "#E0DACD") + '<path d="M158 312 q-4 -8 2 -14 M168 312 q-4 -8 2 -14" stroke="#fff" stroke-width="2" fill="none" opacity=".5" stroke-linecap="round"/>'
      };
    },
    scam: function (g) {
      return {
        back: "<defs>" + grad(g + "w", "#1F2530", "#12161D") + '<radialGradient id="' + g + 'l" cx=".3" cy=".2" r=".6"><stop offset="0" stop-color="#FFD58A" stop-opacity=".22"/><stop offset="1" stop-color="#FFD58A" stop-opacity="0"/></radialGradient></defs>' +
          R(0, -140, 400, 640, "url(#" + g + "w)") +
          // a crowded room of other callers, far away
          [30, 84, 138, 262, 316, 370].map(function (x, i) { return C(x, 190 + (i % 2) * 6, 11, "#0D1016") + R(x - 18, 200 + (i % 2) * 6, 36, 34, "#0D1016", ' rx="8"') + R(x + 13, 186 + (i % 2) * 6, 22, 15, "#3D6B8F", ' opacity=".45"'); }).join("") +
          // window with street light coming through the blinds
          R(250, 36, 120, 96, "#0B0E13") + blinds(254, 36, 112, 92, "#E0A14A") + R(250, 36, 120, 96, "#000", ' opacity=".35"') +
          R(0, -140, 400, 640, "url(#" + g + "l)"),
        front: '<rect x="0" y="0" width="400" height="360" fill="#000" opacity=".18"/>' + desk("#2A303A", "#3B4350", "#1A1E25") +
          paper(40, 326, 80, 22, -4, "#D9D4C8") + paper(260, 328, 80, 22, 3, "#D9D4C8") +
          R(170, 320, 30, 30, "#0D1016", ' rx="4"') + R(174, 324, 22, 14, "#3D6B8F", ' opacity=".6"')
      };
    }
  };

  function svg(spec) {
    var g = "sc" + (++uid), room = (ROOMS[spec.id] || ROOMS.landlord)(g);
    var person = window.OnHoldFace.svg(spec.char.look, spec.char.name, { bare: true })
      .replace('<svg class="face"', '<svg class="face" x="56" y="112" width="288" height="259"');
    return '<svg class="scene" viewBox="0 -120 400 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + spec.char.name + ", " + spec.char.role + ", " + spec.char.org + '">' +
      room.back + person + room.front + "</svg>";
  }
  window.OnHoldScene = { svg: svg };
})();
