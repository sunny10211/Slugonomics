/* Money 101 · Episode 3 · "Your first paycheck" (2027 edition)
   Figures (checked Dec 2026, see the site's Sources page):
   CA minimum wage $17.40 from Jan 1 2027 (DIR) · Social Security 6.2% · Medicare 1.45%
   CA SDI 1.4% in 2027 (EDD); UC does not participate in SDI
   2027 federal standard deduction $16,600 (IRS) · UC student FICA exemption at 6+ units
   Tips deduction up to $25,000, 2025-2028 (IRS) · CA overtime: over 8 h/day or 40 h/week (DIR) */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, mix, money, rise, lines, cue, n2 } = K;
  K.duration(102);

  /* ---------- numbers ---------- */
  const HRS = 30, RATE = 17.40, GROSS = +(HRS * RATE).toFixed(2);
  const SS = +(GROSS * .062).toFixed(2), MED = +(GROSS * .0145).toFixed(2), SDI = +(GROSS * .014).toFixed(2);
  const DED = +(SS + MED + SDI).toFixed(2), NET = +(GROSS - DED).toFixed(2);
  const ANNUAL = GROSS * 26, STD = 16600;
  const SHIFTS = [['3:00 PM', '7:00 PM', 4], ['2:00 PM', '7:00 PM', 5], ['2:00 PM', '7:00 PM', 5], ['10:00 AM', '2:00 PM', 4], ['1:00 PM', '7:00 PM', 6], ['1:00 PM', '7:00 PM', 6]];
  const o = 1.6; // everything after the title card starts 1.6 s later than the first cut

  /* ---------- phone ---------- */
  const PH = { x: 240, y: 480 };
  const ph = K.phone(PH.x, PH.y, -5, { date: S.ph_date, time: '8:02' });
  const note = K.notif(ph.scr, 360, { app: S.ph_app, title: S.ph_t, body: S.ph_b });

  /* ---------- day-one forms ---------- */
  const FPOS = [[1880, 470, -4], [2230, 540, 3], [2580, 470, -2], [2930, 560, 4]];
  const forms = S.forms.map(([code, title, sub], i) => {
    const [x, y, r] = FPOS[i];
    const s = K.sheet(x, y, 600, 780, r);
    K.txt(s, 40, 36, code, { font: '800 46px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em' });
    K.txt(s, 40, 96, title, { width: '520px', font: '600 21px/1.25 var(--sans)', color: 'var(--text)' });
    K.txt(s, 40, 128 + (title.length > 38 ? 26 : 0), sub, { font: '500 17px/1 var(--sans)', color: 'var(--muted)' });
    K.rule(s, 40, 180, 520, '3px solid var(--ink)');
    for (let k = 0; k < 5; k++) {
      const y0 = 205 + k * 108;
      if (i === 0) K.txt(s, 40, y0, S.w4_steps[k], { font: '700 18px/1 var(--sans)', color: 'var(--ink)' });
      else K.bar(s, 40, y0 + 2, 180 + (k * 53 % 120), 13, 'var(--line)');
      for (let j = 0; j < 2; j++) K.txt(s, 40 + j * 262, y0 + 34, '', { width: (j ? 258 : 250) + 'px', height: '50px', border: '1.5px solid var(--line)', borderRadius: '3px' });
    }
    K.stamp(s, 400, 30, S.sample, 'var(--bark)', -6, 18, .8);
    return s;
  });
  const w4hl = [0, 4].map(k => K.txt(forms[0], 28, 195 + k * 108, '', { width: '544px', height: '102px', border: '4px solid var(--slug)', borderRadius: '8px', background: 'rgba(244,194,27,.12)', opacity: 0 }));

  /* ---------- timesheet ---------- */
  const TS = { x: 4700, y: 480, w: 660 };
  const ts = K.sheet(TS.x, TS.y, TS.w, 900, 2, { accent: 'var(--sea)' });
  K.txt(ts, 48, 52, S.ts_h, { font: '800 44px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em' });
  K.txt(ts, 48, 108, S.ts_sub, { font: '600 20px/1 var(--sans)', color: 'var(--text)' });
  K.txt(ts, 48, 138, S.ts_per, { font: '500 18px/1 var(--sans)', color: 'var(--muted)' });
  const TSX = [48, 250, 400, 612];
  S.ts_cols.forEach((c, i) => K.txt(ts, TSX[i], 200, c, { font: '700 15px/1 var(--sans)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--muted)', transform: i === 3 ? 'translateX(-100%)' : '' }));
  K.rule(ts, 48, 228, 564, '2px solid var(--ink)');
  const tsRows = SHIFTS.map(([a, b, hr], i) => {
    const row = K.txt(ts, 0, 246 + i * 72, '', { width: TS.w + 'px', height: '60px' });
    K.txt(row, TSX[0], 18, S.ts_days[i], { font: '600 24px/1 var(--sans)', color: 'var(--ink)' });
    K.txt(row, TSX[1], 20, a, { font: '500 22px/1 var(--sans)', color: 'var(--text)' });
    K.txt(row, TSX[2], 20, b, { font: '500 22px/1 var(--sans)', color: 'var(--text)' });
    K.txt(row, TSX[3], 16, hr.toFixed(1), { font: '700 28px/1 var(--display)', color: 'var(--ink)', transform: 'translateX(-100%)' });
    K.rule(row, 48, 66, 564, '1px dashed var(--line)');
    return row;
  });
  K.rule(ts, 48, 700, 564, '3px solid var(--ink)');
  K.txt(ts, 48, 735, S.ts_total, { font: '700 24px/1 var(--sans)', color: 'var(--ink)' });
  const tsTot = K.txt(ts, 612, 716, '0.0', { font: '800 64px/1 var(--display)', color: 'var(--ink)', transform: 'translateX(-100%)', letterSpacing: '-.03em' });
  K.rule(ts, 48, 830, 230, '1.5px solid var(--muted)');

  /* ---------- pay stubs ---------- */
  const ROW = { reg: 365, gross: 430, ss: 565, med: 623, sdi: 681, fed: 739, ca: 797, tot: 862, net: 950 };
  function makeStub(x, y, r, employer, campus) {
    const s = K.sheet(x, y, 980, 1240, r, { accent: campus ? 'var(--good)' : 'var(--sea)' });
    K.txt(s, 64, 58, employer, { font: '800 40px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em' });
    K.txt(s, 64, 110, 'Santa Cruz, CA', { font: '500 19px/1 var(--sans)', color: 'var(--muted)' });
    K.txt(s, 916, 66, S.st_title, { font: '700 17px/1 var(--sans)', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--muted)', transform: 'translateX(-100%)', whiteSpace: 'nowrap' });
    K.txt(s, 916, 104, S.sample, { font: '800 18px/1 var(--sans)', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--bark)', border: '2.5px solid var(--bark)', padding: '7px 12px', borderRadius: '4px', transform: 'translateX(-100%) rotate(-6deg)', opacity: .85 });
    K.rule(s, 64, 178, 852);
    [[S.st_emp, S.st_name, 64], [S.st_per, S.st_pv, 380], [S.st_date, S.st_dv, 690]].forEach(([l, v, xx]) => {
      K.txt(s, xx, 204, l, { font: '700 14px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)' });
      K.txt(s, xx, 230, v, { font: '600 24px/1 var(--sans)', color: 'var(--ink)' });
    });
    const hl = {};
    ['reg', 'ss', 'med', 'sdi', 'fed', 'ca'].forEach(k => { hl[k] = K.hl(s, 48, ROW[k] - 4, 884, 56); });
    const head = (y0, cols, xs) => {
      cols.forEach((c, i) => K.txt(s, xs[i], y0, c, { font: '700 14px/1 var(--sans)', letterSpacing: '.13em', textTransform: 'uppercase', color: 'var(--muted)', transform: i ? 'translateX(-100%)' : '', whiteSpace: 'nowrap' }));
      K.rule(s, 64, y0 + 30, 852, '2px solid var(--ink)');
    };
    const cell = (y0, xs, vals, bold) => vals.forEach((v, i) => v != null && K.txt(s, xs[i], y0 + 14, v, { font: `${bold ? 700 : (i ? 500 : 600)} 24px/1 var(--sans)`, color: i && !bold ? 'var(--text)' : 'var(--ink)', transform: i ? 'translateX(-100%)' : '', whiteSpace: 'nowrap' }));
    const EX = [64, 520, 650, 790, 916], DX = [64, 560, 790, 916];
    head(320, S.st_ecols, EX);
    cell(ROW.reg, EX, [S.st_reg, HRS.toFixed(2), n2(RATE), n2(GROSS), n2(GROSS)]);
    K.rule(s, 64, ROW.gross, 852);
    cell(ROW.gross + 4, EX, [S.st_gross, null, null, n2(GROSS), n2(GROSS)], true);
    head(520, S.st_dcols, DX);
    const d = campus ? [0, 0, 0] : [SS, MED, SDI];
    [['ss', S.st_ss, '6.2%', d[0]], ['med', S.st_med, '1.45%', d[1]], ['sdi', S.st_sdi, '1.4%', d[2]], ['fed', S.st_fed, '', 0], ['ca', S.st_ca, '', 0]]
      .forEach(([k, l, rt, v]) => {
        cell(ROW[k], DX, [l, campus && rt ? '—' : rt, (v ? '−' : '') + n2(v), (v ? '−' : '') + n2(v)]);
        K.rule(s, 64, ROW[k] + 54, 852, '1px dashed var(--line)');
      });
    const td = campus ? 0 : DED, net = GROSS - td;
    cell(ROW.tot, DX, [S.st_tot, null, (td ? '−' : '') + n2(td), (td ? '−' : '') + n2(td)], true);
    const nb = K.txt(s, 48, ROW.net, '', { width: '884px', height: '140px', background: 'var(--good-bg)', borderRadius: '10px' });
    K.txt(nb, 28, 30, S.st_net, { font: '700 30px/1 var(--sans)', color: 'var(--good)' });
    K.txt(nb, 28, 76, S.st_dep, { font: '500 19px/1 var(--sans)', color: 'var(--muted)' });
    K.txt(nb, 856, 30, money(net), { font: '800 76px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.03em', transform: 'translateX(-100%)' });
    K.txt(s, 64, 1150, S.st_keep, { font: '500 18px/1 var(--sans)', color: 'var(--muted)' });
    const circ = K.pen(s, 'M 900 1000 C 880 930, 560 925, 520 990 C 480 1060, 560 1110, 720 1112 C 880 1114, 950 1060, 905 990', 980, 1240);
    const stamps = campus ? [[S.st_exempt, ROW.ss + 26], [S.st_notuc, ROW.sdi + 4]].map(([w, top]) => K.stamp(s, 470, top, w, 'var(--good)', -7, 30, 0, 'rgba(221,239,228,.85)')) : [];
    return { s, hl, circ, stamps };
  }
  const CAFE = { x: 1900, y: 1900 }, CAMP = { x: 3050, y: 1900 };
  const cafe = makeStub(CAFE.x, CAFE.y, -1.2, S.cafe, false);
  const camp = makeStub(CAMP.x, CAMP.y, 1.5, S.campus, true);

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 290, 820);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 92);
  const s1a = K.body(c1, S.s1_a, { fontSize: '44px', marginTop: '56px' }), s1b = K.body(c1, S.s1_b, { fontSize: '44px', marginTop: '8px' }), s1c = K.body(c1, S.s1_c, { fontSize: '44px', marginTop: '26px', color: 'var(--bark)', fontWeight: 700 });

  const c3 = K.col(120, 220, 640);
  const fK = K.kick(c3, S.f_kick), fH = K.head(c3, S.f_h, 70);
  const st3 = K.stack(c3, 48);
  const fList = K.inStack(st3, '', { display: 'flex', flexDirection: 'column', gap: '22px' });
  const fRows = S.f_rows.map(([a, b]) => K.F(fList, `<div style="font:800 30px/1 var(--display);color:var(--ink)">${a}</div><div style="font:500 22px/1.25 var(--sans);color:var(--muted);margin-top:6px">${b}</div>`, { width: '560px', paddingLeft: '22px', borderLeft: '4px solid var(--slug)' }));
  const fTip = K.inStack(st3, S.f_tip, { fontSize: '38px', lineHeight: '1.3', color: 'var(--ink)', width: '600px' }, 'body');

  const c4 = K.col(120, 290, 900);
  const gK = K.kick(c4, S.g_kick), gH = K.head(c4, S.g_h, 104);
  const gEq = K.F(c4, `<span>${HRS} h</span> <span style="color:var(--muted);font-weight:500">×</span> <span>$${n2(RATE)}</span> <span style="color:var(--muted);font-weight:500">=</span> <span class="mark">$522.00</span>`, { font: '800 76px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.03em', whiteSpace: 'nowrap', marginTop: '70px' });
  const gEqParts = [...gEq.querySelectorAll('span')]; gEqParts.forEach(e => e.style.display = 'inline-block');
  const gNote = K.body(c4, S.g_note, { fontSize: '24px', color: 'var(--muted)', marginTop: '22px' });

  const c5 = K.col(1330, 160, 560);
  const dK = K.kick(c5, S.d_kick), dH = K.head(c5, S.d_h, 70);
  const dLeftL = K.F(c5, S.d_left, { font: '700 18px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '46px' });
  const dLeft = K.F(c5, '', { font: '800 124px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.04em', marginTop: '10px', marginLeft: '-4px' });
  const dTrack = K.F(c5, '', { position: 'relative', width: '520px', height: '18px', borderRadius: '9px', background: 'var(--bad-bg)', marginTop: '14px' });
  const dFill = K.F(dTrack, '', { position: 'absolute', inset: 0, borderRadius: '9px', background: 'var(--good)', transformOrigin: '0 50%' });
  const st5 = K.stack(c5, 44);
  const dSteps = S.d_steps.map(([a, b]) => K.inStack(st5, `<div style="font:800 36px/1.1 var(--display);color:var(--ink);letter-spacing:-.02em">${a}</div><div style="font:500 28px/1.35 var(--sans);color:var(--text);margin-top:12px">${b}</div>`, { width: '540px' }));

  const c7 = K.col(110, 190, 520);
  const cK = K.kick(c7, S.c_kick), cH = K.head(c7, S.c_h, 72);
  const cBody = K.body(c7, S.c_body, { fontSize: '27px', marginTop: '34px' });
  const cYear = K.F(c7, `<div style="font:800 96px/1 var(--display);color:var(--good);letter-spacing:-.03em">+${money(DED * 26, 0)}</div><div style="font:600 26px/1.2 var(--sans);color:var(--muted);margin-top:8px">${S.c_year}</div>`, { marginTop: '44px' });

  const c8 = K.col(120, 200, 860);
  const kK = K.kick(c8, S.k_kick), kH = K.head(c8, S.k_h, 80);
  const kItems = K.checks(c8, S.k_items, 44, { size: 32, w: 840, d: 44 });
  const kTip = K.F(c8, `<div style="font:800 30px/1 var(--display);color:var(--slug)">${S.k_tip_h}</div><div style="font:500 24px/1.35 var(--sans);color:var(--band-text);margin-top:10px">${S.k_tip}</div>`, { width: '820px', padding: '26px 30px', borderRadius: '16px', background: 'var(--band)', boxShadow: 'var(--shadow)', marginTop: '40px' });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 11.1 + o, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 150 });
  const wb = K.bandSeg(55.9 + o, 64.6 + o);
  const wc = K.bcol(wb, 160, 160, 1600);
  const wK = K.kick(wc, S.w_kick), wH = K.head(wc, S.w_h, 92);
  const wCalcL = K.F(wc, S.w_calc, { font: '500 34px/1 var(--sans)', color: 'var(--band-muted)', marginTop: '56px' });
  const wCalc = K.F(wc, '', { font: '800 120px/1 var(--display)', color: '#fff', letterSpacing: '-.03em', marginTop: '14px' });
  const TR = { x: 160, y: 760, w: 1600 }, SCALE = 20000;
  const wTrack = K.BH(wb, TR.x, TR.y, '', { width: TR.w + 'px', height: '28px', borderRadius: '14px', background: 'var(--band-2)' });
  const wFill = K.BH(wb, TR.x, TR.y, '', { width: TR.w * ANNUAL / SCALE + 'px', height: '28px', borderRadius: '14px', background: 'var(--slug)', transformOrigin: '0 50%' });
  const wMark = K.BH(wb, TR.x + TR.w * STD / SCALE - 2, TR.y - 40, '', { width: '4px', height: '108px', background: '#fff', transformOrigin: '50% 100%' });
  const wMarkL = K.BH(wb, 0, TR.y - 116, `<div style="font:600 22px/1.2 var(--sans);color:var(--band-muted);text-align:right">${S.w_line}</div><div style="font:800 40px/1.1 var(--display);color:#fff;text-align:right">${money(STD, 0)}</div>`, { left: 'auto', right: (1920 - (TR.x + TR.w * STD / SCALE - 14)) + 'px', whiteSpace: 'nowrap' });
  const wCap = K.BH(wb, 160, 850, S.w_cap, { font: '500 32px/1.35 var(--sans)', color: 'var(--band-text)', width: '1450px' });
  const wMore = K.BH(wb, 160, 975, S.w_more, { font: '500 24px/1.3 var(--sans)', color: 'var(--band-muted)', width: '1450px' });
  K.recapBand(91.9 + o, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  const PHC = { x: PH.x + 215, y: PH.y + 440 };
  const cafeC = { x: CAFE.x + 490, y: CAFE.y + 620 };
  K.camera([
    { t: 0, x: PHC.x - 330, y: PHC.y - 10, z: 1.0 },
    { t: 7.6, x: PHC.x - 300, y: PHC.y - 10, z: 1.1 },
    { t: 7.61, x: 2090, y: 900, z: .8, hold: 1 },
    { t: 18.8 + o, x: 2130, y: 910, z: .83 },
    { t: 20.2 + o, x: 1990, y: 850, z: 1.32, r: -1 },
    { t: 21.6 + o, x: 2010, y: 860, z: 1.36, r: -1 },
    { t: 22.8 + o, x: TS.x, y: TS.y + 450, z: 1.0 },
    { t: 32.4 + o, x: TS.x - 20, y: TS.y + 460, z: 1.04 },
    { t: 34.0 + o, x: cafeC.x + 470, y: cafeC.y, z: .66 },
    { t: 36.4 + o, x: CAFE.x + 740, y: CAFE.y + 690, z: 1.12 },
    { t: 55.6 + o, x: CAFE.x + 740, y: CAFE.y + 760, z: 1.16 },
    { t: 55.61 + o, x: 2380, y: 2540, z: .55, hold: 1 },
    { t: 78.6 + o, x: 2395, y: 2530, z: .56 },
    { t: 80.4 + o, x: cafeC.x - 560, y: cafeC.y, z: .74 },
    { t: 92 + o, x: cafeC.x - 580, y: cafeC.y, z: .77 },
  ]);
  K.scrims([[11.2 + o - 1.4, 19.4 + o], [22.6 + o, 33.4 + o], [79.0 + o, 92 + o]], [[34.0 + o, 56 + o]]);
  K.bugOff([[34.2 + o, 56 + o]]);
  K.quiet([[55.9 + o, 64.6 + o]]);

  /* ---------- sound ---------- */
  cue(1.15, 'ding', 1);
  [0, 1, 2, 3].forEach(i => cue(12.45 + i * 1.3, 'paper', .9));
  cue(19.7 + o, 'marker', .6); cue(21.8 + o, 'whoosh', .5);
  SHIFTS.forEach((_, i) => cue(23.4 + o + i * .42, 'tick', .7));
  cue(28.2 + o, 'pop', .6); cue(29.0 + o, 'pop', .6); cue(29.8 + o, 'chime', .7);
  cue(33.2 + o, 'whoosh', .5);
  [36.8, 40.8, 44.8, 48.8].forEach(x => cue(x + o, 'marker', .7));
  cue(52.6 + o, 'pen', .8);
  cue(55.9 + o, 'whoosh', .8); cue(58.6 + o, 'rise', .7); cue(59.7 + o, 'tick', .8); cue(64.4 + o, 'whoosh', .6);
  [67.6, 68.3].forEach(x => cue(x + o, 'stamp', 1));
  cue(70.0 + o, 'pen', .6); cue(73.4 + o, 'chime', .8);
  cue(78.8 + o, 'whoosh', .5);
  [81.0, 82.3, 83.6, 84.9].forEach(x => cue(x + o, 'check', .8));
  cue(86.6 + o, 'pop', .6);

  /* ---------- animation ---------- */
  const count = (t, a, b, from, to) => mix(from, to, P(t, a, b, E.out));
  K.on(t => {
    K.notifIn(note, t, 1.1);
    rise(s1k, t, .3, 7.5); lines(s1h, t, .45, 7.5); rise(s1a, t, 2.6, 7.5); rise(s1b, t, 3.9, 7.5); rise(s1c, t, 5.3, 7.5);

    forms.forEach((f, i) => {
      const a = 10.75 + o + i * 1.3, k = P(t, a, a + .9, E.out5), r = FPOS[i][2];
      f.style.transform = `translate(${(1 - k) * 260}px, ${(1 - k) * 900}px) rotate(${r + (1 - k) * 14}deg)`;
      f.style.opacity = k > 0 ? 1 : 0;
    });
    K.headIn(fK, fH, t, 10.9 + o, 19.2 + o);
    fRows.forEach((e, i) => rise(e, t, 11.2 + o + i * 1.3, 19.2 + o));
    w4hl.forEach((e, i) => { const k = P(t, 19.9 + o + i * .5, 20.5 + o + i * .5, E.out5); e.style.opacity = k * (1 - P(t, 22 + o, 22.4 + o)); e.style.transform = `scale(${.96 + .04 * k})`; });
    rise(fTip, t, 20.1 + o, 21.8 + o);

    tsRows.forEach((r, i) => { const k = P(t, 23.3 + o + i * .42, 23.8 + o + i * .42, E.out5); r.style.opacity = k; r.style.transform = `translateX(${(1 - k) * -24}px)`; });
    tsTot.textContent = count(t, 23.3 + o, 26.0 + o, 0, HRS).toFixed(1);
    K.headIn(gK, gH, t, 22.9 + o, 33.2 + o);
    gEqParts.forEach((e, i) => { const a = 27.6 + o + i * .4, k = P(t, a, a + .6, E.out5); e.style.opacity = k * (1 - P(t, 32.8 + o, 33.2 + o)); e.style.transform = `translateY(${(1 - k) * 30}px)`; });
    gEqParts[4].textContent = money(count(t, 29.2 + o, 30.4 + o, 0, GROSS));
    rise(gNote, t, 30.4 + o, 33.2 + o);

    const steps = [36.8, 40.8, 44.8, 48.8, 52.4].map(x => x + o);
    ['reg', 'ss', 'med', 'sdi'].forEach((k, i) => K.swipe(cafe.hl[k], t, i ? steps[i - 1] : 35.6 + o, 56 + o));
    ['fed', 'ca'].forEach(k => K.swipe(cafe.hl[k], t, 48.8 + o, 56 + o, .3));
    K.draw(cafe.circ, t, 52.6 + o, 53.6 + o);
    K.headIn(dK, dH, t, 34.4 + o, 55.8 + o);
    rise(dLeftL, t, 35.6 + o, 55.8 + o); rise(dLeft, t, 35.7 + o, 55.8 + o); rise(dTrack, t, 35.8 + o, 55.8 + o);
    let left = GROSS;
    [SS, MED, SDI].forEach((cv, i) => left -= cv * P(t, steps[i] + .2, steps[i] + 1.2, E.out));
    dLeft.textContent = money(left); dFill.style.transform = `scaleX(${left / GROSS})`;
    dSteps.forEach((e, i) => rise(e, t, steps[i], i < 4 ? steps[i + 1] : 55.8 + o, 20));
    dLeft.style.color = t > 52.4 + o ? 'var(--good)' : 'var(--ink)';

    K.headIn(wK, wH, t, 56.3 + o, 64.3 + o);
    rise(wCalcL, t, 57.6 + o, 64.3 + o); rise(wCalc, t, 57.7 + o, 64.3 + o);
    wCalc.innerHTML = money(count(t, 57.8 + o, 59.0 + o, 0, ANNUAL), 0) + ` <span style="font:500 40px/1 var(--sans);color:var(--band-muted);letter-spacing:0">${S.w_per}</span>`;
    rise(wTrack, t, 58.4 + o, 64.3 + o, 0);
    wFill.style.transform = `scaleX(${P(t, 58.6 + o, 59.7 + o, E.out5)})`; wFill.style.opacity = 1 - P(t, 63.95 + o, 64.3 + o);
    wMark.style.transform = `scaleY(${P(t, 59.6 + o, 60.1 + o, E.out5)})`; wMark.style.opacity = 1 - P(t, 63.95 + o, 64.3 + o);
    rise(wMarkL, t, 59.8 + o, 64.3 + o, 16);
    rise(wCap, t, 60.6 + o, 64.3 + o); rise(wMore, t, 62.0 + o, 64.3 + o);

    camp.s.style.visibility = t > 57 + o ? 'visible' : 'hidden';
    K.headIn(cK, cH, t, 64.8 + o, 78.6 + o);
    camp.stamps.forEach((e, i) => K.stampIn(e, t, 67.5 + o + i * .7));
    K.draw(camp.circ, t, 69.9 + o, 70.9 + o);
    rise(cBody, t, 70.4 + o, 78.6 + o); rise(cYear, t, 73.3 + o, 78.6 + o);
    cYear.firstChild.textContent = '+' + money(count(t, 73.4 + o, 74.6 + o, 0, DED * 26), 0);

    K.headIn(kK, kH, t, 79.4 + o, 91.8 + o);
    kItems.forEach((e, i) => K.checkIn(e, t, 80.8 + o + i * 1.3, 91.8 + o));
    rise(kTip, t, 86.5 + o, 91.8 + o);
  });
})();
