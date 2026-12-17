/* Money 101 · Episode 1 · "Financial aid, decoded" (2027-28 edition)
   Figures (checked Dec 2026, see the site's Sources page):
   Pell Grant max $7,395 (2026-27, studentaid.gov) · Direct Loan rate 6.52% for loans first disbursed
   Jul 1 2026–Jun 30 2027, origination fee 1.057% (Oct 1 2026–Oct 1 2027) · dependent first-year limit
   $5,500 with up to $3,500 subsidized · UCSC 2026-27 cost of attendance, CA resident living off campus
   $49,047 (financialaid.ucsc.edu) · Cal Grant deadline March 2 (csac.ca.gov).
   Cal Grant and UC Grant amounts are fictional samples. */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, money, rise, lines, cue } = K;
  const D = 98; K.duration(D);

  /* ---------- numbers ---------- */
  const PELL = 7395, CALG = 14000, UCG = 8000, FWS = 2500, SUB = 3500, UNSUB = 2000;
  const GIFT = PELL + CALG + UCG, LOANS = SUB + UNSUB, TOTAL = GIFT + FWS + LOANS, COA = 49047, NET = COA - GIFT;
  const RATE = .0652, FEE = .01057, YEARS = 4.5, INT = UNSUB * RATE * YEARS, RECEIVED = SUB * (1 - FEE);
  const m0 = x => money(x, 0);

  /* ---------- cold open: phone ---------- */
  const PH = { x: 240, y: 480 };
  const ph = K.phone(PH.x, PH.y, -5, { date: S.ph_date, time: '4:15' });
  const note = K.notif(ph.scr, 360, { app: S.ph_app, title: S.ph_t, body: S.ph_b, icon: '✉', iconBg: 'var(--sea)', iconInk: '#fff' });

  /* ---------- aid offer ---------- */
  const OF = { x: 1900, y: 360 };
  const GC = 'rgba(31,122,77,.28)', WC = 'rgba(30,90,122,.26)', LC = 'rgba(164,67,42,.26)';
  const offer = K.statement(OF.x, OF.y, 940, 1.2, {
    title: S.of_title, sub: S.of_sub, accent: 'var(--sea)', cols: S.of_cols, top: 200, rowH: 76, fs: 27,
    rows: [
      { k: 'pell', l: S.of_pell, sub: S.of_pell_s, v: m0(PELL), hl: GC },
      { k: 'calg', l: S.of_calg, sub: S.of_calg_s, v: m0(CALG), hl: GC },
      { k: 'ucg', l: S.of_ucg, sub: S.of_ucg_s, v: m0(UCG), hl: GC },
      { k: 'fws', l: S.of_fws, sub: S.of_fws_s, v: m0(FWS), hl: WC },
      { k: 'sub', l: S.of_sub_l, sub: S.of_sub_s, v: m0(SUB), hl: LC },
      { k: 'unsub', l: S.of_unsub, sub: S.of_unsub_s, v: m0(UNSUB), hl: LC },
      { k: 'tot', l: S.of_total, v: m0(TOTAL), bold: true, gap: 10 },
    ],
    foot: S.of_foot,
  });
  const OFC = { x: OF.x + 470, y: OF.y + offer.hh / 2 };
  const offTotRing = K.ring(offer.s, 760, offer.rows.tot.y + 32, 150, 46, 940, offer.hh);

  /* ---------- loans ---------- */
  const LN = { y: 1950 };
  const loanDoc = (x, r, title, amt, sub) => {
    const s = K.doc(x, LN.y, 760, 760, r, { title, sub, accent: 'var(--bark)', tsize: 40 });
    K.rule(s, 56, 200, 648, '2px solid var(--ink)');
    K.txt(s, 56, 232, S.ln_amt, { font: '700 15px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)' });
    K.txt(s, 56, 262, m0(amt), { font: '800 92px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.04em' });
    K.txt(s, 56, 390, S.ln_rate, { font: '700 15px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)' });
    K.txt(s, 56, 418, '6.52%', { font: '700 40px/1 var(--display)', color: 'var(--ink)' });
    K.txt(s, 380, 390, S.ln_fee, { font: '700 15px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)' });
    K.txt(s, 380, 418, '1.057%', { font: '700 40px/1 var(--display)', color: 'var(--ink)' });
    K.rule(s, 56, 500, 648);
    K.txt(s, 56, 530, S.ln_school, { font: '700 15px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)' });
    return s;
  };
  const subDoc = loanDoc(1900, -1.5, S.of_sub_l, SUB, S.ln_sub_sub);
  const unsDoc = loanDoc(2760, 1.2, S.of_unsub, UNSUB, S.ln_uns_sub);
  const subVal = K.txt(subDoc, 56, 562, m0(0), { font: '800 64px/1 var(--display)', color: 'var(--good)', letterSpacing: '-.03em' });
  const unsVal = K.txt(unsDoc, 56, 562, m0(0), { font: '800 64px/1 var(--display)', color: 'var(--bark)', letterSpacing: '-.03em' });
  K.txt(subDoc, 56, 645, S.ln_sub_note, { font: '500 20px/1.3 var(--sans)', color: 'var(--muted)', width: '640px' });
  K.txt(unsDoc, 56, 645, S.ln_uns_note, { font: '500 20px/1.3 var(--sans)', color: 'var(--muted)', width: '640px' });
  const subStamp = K.stamp(subDoc, 400, 560, S.ln_paid, 'var(--good)', -6, 26, 0, 'rgba(221,239,228,.9)');
  const feeTag = K.tag(1900 + 330, LN.y + 300, S.ln_fee_tag(m0(RECEIVED)), { dir: 1, len: 60, color: 'var(--ink)', size: 30 });

  /* ---------- accept screen ---------- */
  const AP = { x: 4700, y: 430 };
  const ap = K.phone(AP.x, AP.y, 3, { lock: false, bg: 'var(--paper)' });
  K.appScreen(ap.scr, S.ap_title);
  const AROWS = [[S.of_pell, m0(PELL)], [S.of_calg, m0(CALG)], [S.of_ucg, m0(UCG)], [S.of_fws, m0(FWS)], [S.of_sub_l, m0(SUB)], [S.of_unsub, m0(UNSUB)]];
  const aRows = AROWS.map(([l, v], i) => {
    const e = K.appRow(ap.scr, 150 + i * 106, l, v);
    e.style.paddingRight = '104px';
    e.tg = K.toggle(e, 286, 22); e.tg.style.position = 'absolute';
    return e;
  });
  const unsAmt = aRows[5].querySelectorAll(':scope > span')[1];
  const reduceTag = K.tag(AP.x + 20, AP.y + 150 + 5 * 106 + 50, S.ap_reduce, { dir: -1, len: 110, color: 'var(--bark)' });

  /* ---------- sticky note: every year ---------- */
  const NT = { x: 4650, y: 1950 };
  const sticky = K.txt(K.world, NT.x, NT.y, '', { width: '620px', height: '600px', background: 'linear-gradient(180deg,#FBE38A,#F4D35E)', boxShadow: '0 2px 2px rgba(0,0,0,.12), 0 20px 40px -12px rgba(16,37,31,.35)', transform: 'rotate(-3deg)', borderRadius: '4px' });
  K.txt(sticky, 50, 56, S.nt_h, { font: '800 52px/1.05 var(--display)', color: '#2A2008', letterSpacing: '-.02em', width: '520px' });
  const ntRows = S.nt_rows.map(([a, b], i) => K.txt(sticky, 50, 230 + i * 110, `<div style="font:800 36px/1 var(--display);color:#2A2008">${a}</div><div style="font:600 23px/1.25 var(--sans);color:#4A3B12;margin-top:6px">${b}</div>`, { width: '520px' }));
  const ntRing = K.ring(sticky, 128, 248, 112, 30, 620, 600, 'var(--bark)', 6);

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 280, 860);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 92);
  const s1a = K.body(c1, S.s1_a, { fontSize: '44px', marginTop: '56px' }), s1b = K.body(c1, S.s1_b, { fontSize: '44px', marginTop: '10px', color: 'var(--bark)', fontWeight: 700 });

  const sc2 = K.scene(13.1, 30.0, { kick: S.so_kick, h: S.so_h, size: 84, y: 200, w: 680 });
  const legend = [[S.so_gift, m0(GIFT), S.so_gift_d, 'var(--good)'], [S.so_work, m0(FWS), S.so_work_d, 'var(--sea)'], [S.so_loan, m0(LOANS), S.so_loan_d, 'var(--bark)']]
    .map(([a, v, d, c]) => K.F(sc2.c, `<div style="display:flex;align-items:baseline;gap:16px"><span style="font:800 36px/1 var(--display);color:var(--ink)">${a}</span><span style="font:800 36px/1 var(--display);color:${c};margin-left:auto">${v}</span></div><div style="font:500 25px/1.3 var(--sans);color:var(--text);margin-top:8px">${d}</div>`, { width: '640px', borderLeft: `8px solid ${c}`, paddingLeft: '24px', marginTop: '34px' }));

  const sc4 = K.scene(41.2, 61.4, { kick: S.ln_kick, h: S.ln_h, size: 76, y: 200, w: 580 });
  const lnSt = K.stack(sc4.c, 46);
  const lnSteps = S.ln_steps.map(([a, b]) => K.inStack(lnSt, `<div style="font:800 34px/1.1 var(--display);color:var(--ink);letter-spacing:-.02em">${a}</div><div style="font:500 27px/1.35 var(--sans);color:var(--text);margin-top:12px">${b}</div>`, { width: '560px' }));

  const sc5 = K.scene(62.0, 79.8, { kick: S.ap_kick, h: S.ap_h, size: 80, y: 190, w: 900 });
  const apChecks = K.checks(sc5.c, S.ap_items, 44, { size: 31, w: 880, d: 44 });
  const apTip = K.body(sc5.c, S.ap_tip, { fontSize: '25px', color: 'var(--muted)', marginTop: '34px', width: '820px' });

  const sc6 = K.scene(80.4, 89.6, { kick: S.nt_kick, h: S.nt_hh, size: 80, y: 260, w: 820, body: S.nt_body, bsize: 30, bodyAt: 1.6 });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 12.7, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 150 });
  const nb = K.conceptBand(30.2, 40.9, { kick: S.np_kick, h: S.np_h, size: 84, y: 130 });
  const BW = 1600;
  const bCoa = K.bandBar(nb.root, 160, 470, BW, 1, { label: S.np_coa, value: m0(COA), color: 'var(--band-text)' });
  const bGift = K.bandBar(nb.root, 160, 610, BW, GIFT / COA, { label: S.np_gift, value: '−' + m0(GIFT), color: 'var(--good)' });
  const bNet = K.BH(nb.root, 160 + BW * GIFT / COA, 660, '', { width: (BW * NET / COA) + 'px', height: '34px', borderRadius: '17px', background: 'var(--slug)', transformOrigin: '0 50%' });
  const netL = K.BH(nb.root, 160, 760, `<div style="font:700 20px/1 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--slug)">${S.np_net}</div><div style="font:800 120px/1 var(--display);color:#fff;letter-spacing:-.04em;margin-top:12px">${m0(NET)}</div>`, {});
  const netCap = K.BH(nb.root, 820, 800, S.np_cap, { font: '500 30px/1.35 var(--sans)', color: 'var(--band-text)', width: '940px' });
  K.recapBand(89.6, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  const PHC = { x: PH.x + 215, y: PH.y + 440 };
  K.camera([
    { t: 0, x: PHC.x - 330, y: PHC.y - 10, z: 1.0 },
    { t: 7.6, x: PHC.x - 300, y: PHC.y - 10, z: 1.1 },
    { t: 7.61, x: OFC.x - 430, y: OFC.y, z: .74, hold: 1 },
    { t: 15.6, x: OFC.x - 420, y: OFC.y, z: .76 },
    { t: 17.4, x: OFC.x - 400, y: OFC.y + 20, z: .9, r: -.6 },
    { t: 29.8, x: OFC.x - 392, y: OFC.y + 26, z: .93, r: -.6 },
    { t: 30.3, x: OFC.x - 392, y: OFC.y + 26, z: .93, r: -.6, hold: 1 },
    { t: 40.9, x: 2280 + 140, y: LN.y + 380, z: .62, hold: 1 },
    { t: 43.0, x: 2210, y: LN.y + 390, z: .7 },
    { t: 61.2, x: 2200, y: LN.y + 395, z: .73 },
    { t: 62.4, x: AP.x - 300, y: AP.y + 440, z: .95, r: .5 },
    { t: 79.6, x: AP.x - 290, y: AP.y + 450, z: 1.0, r: .5 },
    { t: 80.9, x: NT.x - 180, y: NT.y + 300, z: 1.0, r: -.5 },
    { t: 89.6, x: NT.x - 170, y: NT.y + 300, z: 1.04, r: -.5 },
  ]);
  K.scrims([[13.0, 30], [41.0, 61.5], [62.2, 80], [80.6, 89.6]], []);
  K.quiet([[30.2, 40.9]]);

  /* ---------- sound ---------- */
  cue(1.15, 'ding', 1);
  cue(12.9, 'paper', .9);
  [0, 1, 2, 3, 4, 5, 6].forEach(i => cue(14.2 + i * .32, 'tick', .5));
  cue(18.0, 'marker', .7); cue(21.6, 'marker', .7); cue(24.6, 'marker', .7); cue(27.4, 'pen', .7);
  cue(32.6, 'rise', .6); cue(34.0, 'pop', .6); cue(35.6, 'chime', .7);
  cue(41.0, 'paper', .8); cue(41.6, 'paper', .8);
  cue(45.6, 'stamp', 1); cue(50.0, 'rise', .6); cue(56.0, 'pop', .7);
  cue(62.4, 'whoosh', .5);
  [64.6, 65.0, 65.4, 66.8, 69.0].forEach(x => cue(x, 'tick', .7));
  [64.8, 66.6, 68.4, 70.2].forEach(x => cue(x, 'check', .8));
  cue(72.2, 'pop', .6);
  cue(80.6, 'paper', .8); cue(83.6, 'pen', .7);

  /* ---------- animation ---------- */
  K.on(t => {
    K.notifIn(note, t, 1.1);
    rise(s1k, t, .3, 7.5); lines(s1h, t, .45, 7.5); rise(s1a, t, 3.0, 7.5); rise(s1b, t, 4.6, 7.5);

    K.dealIn(offer.s, t, 12.75, 1.2);
    K.rowsIn(offer, t, 14.1, .32);
    const gk = ['pell', 'calg', 'ucg'];
    gk.forEach((k, i) => K.swipe(offer.rows[k].hl, t, 17.9 + i * .18, 30.6, .9));
    K.swipe(offer.rows.fws.hl, t, 21.5, 30.6, .9);
    ['sub', 'unsub'].forEach((k, i) => K.swipe(offer.rows[k].hl, t, 24.5 + i * .18, 30.6, .9));
    K.draw(offTotRing, t, 27.4, 28.3, 30.6);
    legend.forEach((e, i) => rise(e, t, [17.9, 21.5, 24.5][i], 30.0));

    bCoa && K.bandBarIn(bCoa, t, 32.4, 40.7);
    K.bandBarIn(bGift, t, 33.8, 40.7);
    bNet.style.transform = `scaleX(${P(t, 35.3, 36.3, E.out5)})`; bNet.style.opacity = 1 - P(t, 40.35, 40.7);
    rise(netL, t, 35.6, 40.7); rise(netCap, t, 37.0, 40.7);

    K.dealIn(subDoc, t, 40.95, -1.5); K.dealIn(unsDoc, t, 41.45, 1.2);
    const st = [43.4, 49.6, 55.6];
    lnSteps.forEach((e, i) => rise(e, t, st[i], i < 2 ? st[i + 1] : 61.4, 20));
    K.stampIn(subStamp, t, 45.6);
    unsVal.textContent = '+' + m0(K.count(t, 50.0, 53.2, 0, INT));
    subVal.textContent = m0(0);
    K.tagIn(feeTag, t, 56.0, 61.3);

    aRows.forEach((e, i) => { const q = P(t, 62.6 + i * .12, 63.1 + i * .12, E.out5); e.style.opacity = q; e.style.transform = `translateY(${(1 - q) * 20}px)`; });
    [0, 1, 2].forEach(i => K.toggleOn(aRows[i].tg, t, 64.6 + i * .4));
    K.toggleOn(aRows[3].tg, t, 66.8); K.toggleOn(aRows[4].tg, t, 69.0); K.toggleOn(aRows[5].tg, t, 71.6);
    unsAmt.textContent = m0(Math.round(K.count(t, 70.4, 71.3, UNSUB, 1000) / 50) * 50);
    K.tagIn(reduceTag, t, 70.2, 79.6);
    apChecks.forEach((e, i) => K.checkIn(e, t, [64.6, 66.6, 68.4, 70.2][i], 79.8));
    rise(apTip, t, 72.2, 79.8);

    K.dealIn(sticky, t, 80.5, -3, { dy: 600, dx: 120, dr: 8 });
    ntRows.forEach((e, i) => rise(e, t, 81.6 + i * .5, 1e9, 14));
    K.draw(ntRing, t, 83.6, 84.6);
  });
})();
