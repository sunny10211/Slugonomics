/* Money 101 · Episode 2 · "Your first credit card" (2027 edition)
   Figures (checked Dec 2026, see the site's Sources page):
   Average student card offer APR 22.54% (LendingTree, Dec 2026) · minimum payment modeled as
   1% of balance + interest, at least $25: $1,000 takes 71 months and $799 of interest; $100 a month
   takes 12 months and $118 · grace period at least 21 days (CARD Act, Reg Z) · FICO score weights
   35/30/15/10/10 (myFICO) · under 21 needs independent income or a co-signer (CARD Act). */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, money, rise, lines, cue } = K;
  const D = 89; K.duration(D);

  /* ---------- numbers ---------- */
  const BAL = 1000, APR = .2254, r = APR / 12;
  const MIN1 = Math.max(25, BAL * .01 + BAL * r);
  const sim = pay => { let b = BAL, m = 0, I = 0; while (b > .005) { const i = b * r; I += i; const p = Math.min(pay(b, i), b + i); b = b + i - p; m++; } return { m, I }; };
  const MIN = sim((b, i) => Math.max(25, b * .01 + i)), HUN = sim(() => 100);

  /* ---------- cold open: card + phone ---------- */
  const card = K.card(250, 560, -7, { name: 'Alex Rivera' });
  const PH = { x: 760, y: 330 };
  const ph = K.phone(PH.x, PH.y, 6, { date: S.ph_date, time: '9:12' });
  const note = K.notif(ph.scr, 360, { app: S.ph_app, title: S.ph_t, body: S.ph_b, icon: '▭', iconBg: 'var(--ink)', iconInk: '#fff' });

  /* ---------- statement ---------- */
  const SX = { x: 2500, y: 300 };
  const st = K.statement(SX.x, SX.y, 960, -1, {
    title: S.st_title, sub: S.st_sub, accent: 'var(--ink)', top: 190, rowH: 70, fs: 27,
    rows: [
      { k: 'prev', l: S.st_prev, v: money(0) },
      { k: 'pur', l: S.st_pur, v: '+' + money(BAL) },
      { k: 'int', l: S.st_int, v: money(0) },
      { k: 'bal', l: S.st_bal, v: money(BAL), bold: true },
      { k: 'min', l: S.st_min, v: money(MIN1), gap: 14 },
      { k: 'due', l: S.st_due, v: S.st_due_v },
      { k: 'apr', l: S.st_apr, v: '22.54%' },
    ],
    box: { l: S.st_warn, sub: S.st_warn_s, v: money(BAL + MIN.I, 0), bg: 'var(--bad-bg)', ink: 'var(--bad)' },
  });
  const STC = { x: SX.x + 480, y: SX.y + st.hh / 2 };
  const boxRing = K.ring(st.s, 690, st.box.y + 62, 210, 70, 960, st.hh);

  /* ---------- score factors ---------- */
  const SF = { x: 2050, y: 1900 };
  const FCT = [[S.f_pay, 35, 'var(--good)'], [S.f_owed, 30, 'var(--good)'], [S.f_len, 15, 'var(--sea)'], [S.f_new, 10, 'var(--sea)'], [S.f_mix, 10, 'var(--sea)']];
  const sf = K.doc(SF.x, SF.y, 1000, 900, 1.2, { title: S.sf_title, sub: S.sf_sub, accent: 'var(--good)', sample: false });
  const sfRows = FCT.map(([l, pct, c], i) => {
    const y0 = 220 + i * 128;
    const g = K.txt(sf, 0, y0, '', { width: '1000px', height: '120px' });
    K.txt(g, 60, 0, l, { font: '700 28px/1.1 var(--sans)', color: 'var(--ink)', width: '700px' });
    K.txt(g, 940, -6, pct + '%', { font: '800 44px/1 var(--display)', color: 'var(--ink)', transform: 'translateX(-100%)' });
    K.bar(g, 60, 52, 880, 26, 'var(--paper)', 13);
    g.fill = K.bar(g, 60, 52, 880 * pct / 35, 26, c, 13); g.fill.style.transformOrigin = '0 50%';
    g.hl = K.hl(sf, 36, y0 - 14, 928, 112);
    return g;
  });

  /* ---------- autopay phone ---------- */
  const AP = { x: 4700, y: 430 };
  const ap = K.phone(AP.x, AP.y, 3, { lock: false, bg: 'var(--paper)' });
  K.appScreen(ap.scr, S.ap_title);
  const aRows = S.ap_rows.map(([l, sub], i) => {
    const e = K.appRow(ap.scr, 160 + i * 150, l, '', { sub });
    e.style.paddingRight = '104px'; e.style.minHeight = '120px';
    e.tg = K.toggle(e, 286, 38); e.tg.style.position = 'absolute';
    return e;
  });
  const apTag = K.tag(AP.x + 20, AP.y + 230, S.ap_tag, { dir: -1, len: 110, color: 'var(--good)' });

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 270, 640);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 84);
  const s1a = K.body(c1, S.s1_a, { fontSize: '40px', marginTop: '52px' }), s1b = K.body(c1, S.s1_b, { fontSize: '40px', marginTop: '10px', color: 'var(--bark)', fontWeight: 700 });

  const sc2 = K.scene(13.1, 31.0, { kick: S.r_kick, h: S.r_h, size: 80, y: 200, w: 700 });
  const rSt = K.stack(sc2.c, 46);
  const rSteps = S.r_steps.map(([a, b]) => K.inStack(rSt, `<div style="font:800 36px/1.1 var(--display);color:var(--ink);letter-spacing:-.02em">${a}</div><div style="font:500 28px/1.35 var(--sans);color:var(--text);margin-top:12px">${b}</div>`, { width: '640px' }));

  const sc4 = K.scene(42.6, 59.8, { kick: S.sc_kick, h: S.sc_h, size: 80, y: 200, w: 700 });
  const scSt = K.stack(sc4.c, 46);
  const scSteps = S.sc_steps.map(([a, b]) => K.inStack(scSt, `<div style="font:800 36px/1.1 var(--display);color:var(--ink);letter-spacing:-.02em">${a}</div><div style="font:500 28px/1.35 var(--sans);color:var(--text);margin-top:12px">${b}</div>`, { width: '640px' }));

  const sc5 = K.scene(60.4, 79.4, { kick: S.ap_kick, h: S.ap_h, size: 80, y: 190, w: 900 });
  const apChecks = K.checks(sc5.c, S.ap_items, 44, { size: 31, w: 880, d: 44 });
  const apTip = K.body(sc5.c, S.ap_tip, { fontSize: '25px', color: 'var(--muted)', marginTop: '34px', width: '820px' });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 12.7, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 150 });
  const mb = K.conceptBand(31.2, 42.4, { kick: S.m_kick, h: S.m_h, size: 88, y: 130 });
  const BW = 1600, MAXM = 72;
  const bars = [[S.m_min, MIN, 'var(--bark)'], [S.m_100, HUN, 'var(--slug)']].map(([l, x, c], i) => {
    const g = K.bandBar(mb.root, 160, 470 + i * 220, BW, x.m / MAXM, { label: l, value: S.m_months(x.m), color: c });
    g.int = K.BH(g, 0, 100, S.m_int(money(x.I, 0)), { font: '600 30px/1.2 var(--sans)', color: i ? 'var(--slug)' : '#F2A48C' });
    return g;
  });
  const mCap = K.BH(mb.root, 160, 940, S.m_cap, { font: '500 28px/1.35 var(--sans)', color: 'var(--band-text)', width: '1500px' });
  K.recapBand(79.6, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  K.camera([
    { t: 0, x: 860 - 480, y: 760, z: .9 },
    { t: 7.6, x: 860 - 450, y: 760, z: .98 },
    { t: 7.61, x: STC.x - 400, y: STC.y, z: .9, hold: 1 },
    { t: 15.4, x: STC.x - 395, y: STC.y, z: .92 },
    { t: 17.0, x: STC.x - 360, y: STC.y + 10, z: .98, r: .5 },
    { t: 30.8, x: STC.x - 352, y: STC.y + 14, z: 1.0, r: .5 },
    { t: 31.3, x: STC.x - 352, y: STC.y + 14, z: 1.0, r: .5, hold: 1 },
    { t: 42.4, x: SF.x + 500 - 400, y: SF.y + 450, z: .9, hold: 1 },
    { t: 59.6, x: SF.x + 500 - 380, y: SF.y + 460, z: .96 },
    { t: 60.9, x: AP.x - 300, y: AP.y + 440, z: .95, r: .5 },
    { t: 79.4, x: AP.x - 290, y: AP.y + 450, z: 1.0, r: .5 },
  ]);
  K.scrims([[13.0, 31], [42.6, 60], [60.6, 79.6]], []);
  K.quiet([[31.2, 42.4]]);

  /* ---------- sound ---------- */
  cue(1.15, 'ding', 1);
  cue(12.9, 'paper', .9);
  [0, 1, 2, 3, 4, 5, 6].forEach(i => cue(14.0 + i * .3, 'tick', .5));
  cue(17.2, 'marker', .7); cue(21.6, 'marker', .7); cue(25.4, 'marker', .7); cue(28.6, 'pen', .8);
  cue(33.4, 'rise', .6); cue(34.8, 'pop', .6); cue(36.4, 'chime', .7);
  cue(42.5, 'paper', .8);
  FCT.forEach((_, i) => cue(44.4 + i * .3, 'tick', .6));
  cue(47.0, 'marker', .7); cue(53.0, 'marker', .7);
  [62.6, 64.6, 66.6].forEach(x => cue(x, 'tick', .7));
  [62.6, 64.6, 66.6, 68.6].forEach(x => cue(x, 'check', .8));
  cue(71.0, 'pop', .6);

  /* ---------- animation ---------- */
  K.on(t => {
    K.notifIn(note, t, 1.1);
    rise(s1k, t, .3, 7.5); lines(s1h, t, .45, 7.5); rise(s1a, t, 3.2, 7.5); rise(s1b, t, 4.8, 7.5);

    K.dealIn(st.s, t, 12.75, -1);
    K.rowsIn(st, t, 14.0, .3);
    const bx = P(t, 16.2, 16.8, E.out5); st.box.style.opacity = bx; st.box.style.transform = `translateY(${(1 - bx) * 20}px)`;
    K.swipe(st.rows.bal.hl, t, 17.2, 21.4); K.swipe(st.rows.due.hl, t, 17.5, 21.4);
    K.swipe(st.rows.min.hl, t, 21.6, 25.2);
    K.swipe(st.rows.apr.hl, t, 25.4, 28.4);
    K.draw(boxRing, t, 28.6, 29.6, 31.2);
    const rs = [17.2, 21.6, 25.4, 28.6];
    rSteps.forEach((e, i) => rise(e, t, rs[i], i < 3 ? rs[i + 1] : 31.0, 20));

    bars.forEach((g, i) => { K.bandBarIn(g, t, 33.2 + i * 1.4, 42.2, 1.4); rise(g.int, t, 34.4 + i * 1.4, 42.2, 12); });
    rise(mCap, t, 37.4, 42.2);

    K.dealIn(sf, t, 42.45, 1.2);
    sfRows.forEach((g, i) => { const q = P(t, 44.4 + i * .3, 45.2 + i * .3, E.out5); g.style.opacity = P(t, 44.2 + i * .3, 44.6 + i * .3); g.fill.style.transform = `scaleX(${q})`; });
    K.swipe(sfRows[0].hl, t, 47.0, 59.8, .35); K.swipe(sfRows[1].hl, t, 53.0, 59.8, .35);
    const ss = [47.0, 53.0];
    scSteps.forEach((e, i) => rise(e, t, ss[i], i < 1 ? ss[i + 1] : 59.8, 20));

    aRows.forEach((e, i) => { const q = P(t, 61.0 + i * .14, 61.5 + i * .14, E.out5); e.style.opacity = q; e.style.transform = `translateY(${(1 - q) * 20}px)`; });
    [62.6, 64.6, 66.6].forEach((a, i) => K.toggleOn(aRows[i].tg, t, a));
    K.tagIn(apTag, t, 62.9, 79.2);
    apChecks.forEach((e, i) => K.checkIn(e, t, [62.6, 64.6, 66.6, 68.6][i], 79.4));
    rise(apTip, t, 71.0, 79.4);
  });
})();
