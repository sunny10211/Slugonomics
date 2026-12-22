/* Money 101 · Episode 6 · "Make your quarter last" (2026-27 edition)
   Figures (checked Dec 2026, see the site's Sources page):
   UCSC 2026-27 tuition and fees $17,439 a year (≈ $5,813 a quarter) · CalFresh maximum $306 a month
   for one person (FFY 2027). Aid, rent and spending amounts are fictional samples. The fall budget runs from the fall aid date (Sep 15)
   to the winter aid date (Dec 28): 15 weeks, as on the site's Quarter Budget. */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, money, rise, lines, cue } = K;
  const D = 90; K.duration(D);
  const m0 = x => money(x, 0);

  const AID = 11700, BILL = 5813, REFUND = AID - BILL;
  const FIXED = [[S.e_rent, 3150, 'var(--bark)'], [S.e_phone, 135, 'var(--sea)'], [S.e_ins, 45, 'var(--sea)'], [S.e_stream, 36, 'var(--sea)'], [S.e_books, 250, 'var(--sea)'], [S.e_buffer, 200, 'var(--good)']];
  const AFTER = REFUND - FIXED.reduce((a, x) => a + x[1], 0), WEEKS = 15, WEEK = Math.floor(AFTER / WEEKS);
  const SPLIT = [[S.w_groc, 70, 'var(--good)'], [S.w_out, 20, 'var(--bark)'], [S.w_move, 15, 'var(--sea)'], [S.w_fun, 20, 'var(--slug)'], [S.w_else, 13, 'var(--muted)']];

  /* ---------- cold open ---------- */
  const PH = { x: 240, y: 480 };
  const ph = K.phone(PH.x, PH.y, -5, { date: S.ph_date, time: '7:58' });
  const note = K.notif(ph.scr, 360, { app: S.ph_app, title: S.ph_t, body: S.ph_b });

  /* ---------- refund statement ---------- */
  const RF = { x: 2300, y: 380 };
  const rf = K.statement(RF.x, RF.y, 900, -1, {
    title: S.rf_title, sub: S.rf_sub, accent: 'var(--sea)', top: 200, rowH: 80, fs: 28,
    rows: [
      { k: 'aid', l: S.rf_aid, sub: S.rf_aid_s, v: m0(AID) },
      { k: 'bill', l: S.rf_bill, sub: S.rf_bill_s, v: '−' + m0(BILL), color: 'var(--bark)' },
    ],
    box: { l: S.rf_ref, sub: S.rf_ref_s, v: m0(REFUND) },
    foot: S.rf_foot,
  });

  /* ---------- envelopes ---------- */
  const EV = { x: 2200, y: 1900 };
  const envs = FIXED.map(([l, v, c], i) => K.envelope(EV.x + (i % 3) * 580, EV.y + Math.floor(i / 3) * 400, [-3, 2, -1.5, 2.5, -2, 1][i], { label: l, amount: m0(v), color: c }));
  const paid = envs.map((e, i) => K.stamp(e, 300, 40, i === 5 ? S.e_set : S.e_paid, i === 5 ? 'var(--good)' : 'var(--bark)', -8, 22, 0));

  /* ---------- week card ---------- */
  const WK = { x: 4700, y: 420 };
  const wk = K.doc(WK.x, WK.y, 1000, 860, 1, { title: S.wk_title, sub: S.wk_sub, accent: 'var(--slug)', tsize: 46 });
  const wkBig = K.txt(wk, 56, 190, m0(WEEK), { font: '800 120px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.04em' });
  const BARW = 888; let acc = 0;
  const segs = SPLIT.map(([l, v, c], i) => {
    const seg = K.bar(wk, 56 + BARW * acc / WEEK, 350, BARW * v / WEEK - 4, 56, c, 6); seg.style.transformOrigin = '0 50%';
    acc += v;
    const row = K.txt(wk, 56, 450 + i * 74, `<span style="display:inline-block;width:22px;height:22px;border-radius:6px;background:${c};margin-right:18px;vertical-align:-3px"></span>${l}`, { font: '600 28px/1.2 var(--sans)', color: 'var(--ink)', width: '888px' });
    K.txt(row, 888, 0, m0(v), { font: '800 30px/1 var(--display)', color: 'var(--ink)', transform: 'translateX(-100%)' });
    K.rule(wk, 56, 450 + i * 74 + 52, 888, '1px dashed var(--line)');
    return { seg, row };
  });

  /* ---------- automation phone ---------- */
  const AP = { x: 5700, y: 1880 };
  const ap = K.phone(AP.x, AP.y, 3, { lock: false, bg: 'var(--paper)' });
  K.appScreen(ap.scr, S.ap_title);
  const apCard = K.appRow(ap.scr, 160, S.ap_rule, m0(WEEK), { sub: S.ap_rule_s, big: true });
  const weeks = K.txt(ap.scr, 22, 330, '', { width: '354px', display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '12px' });
  const dots = Array.from({ length: WEEKS }, (_, i) => K.F(weeks, `<div style="font:700 16px/1 var(--sans);color:var(--muted)">${S.ap_wk}${i + 1}</div>`, { height: '50px', borderRadius: '12px', background: '#fff', display: 'grid', placeItems: 'center', boxShadow: '0 2px 6px rgba(16,37,31,.08)' }));
  const apNote = K.notif(ap.scr, 560, { app: S.ph_app, title: S.ap_n_t, body: S.ap_n_b, icon: '↻', iconBg: 'var(--good)', iconInk: '#fff' });

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 280, 860);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 92);
  const s1a = K.body(c1, S.s1_a, { fontSize: '44px', marginTop: '56px' }), s1b = K.body(c1, S.s1_b, { fontSize: '44px', marginTop: '10px', color: 'var(--sea)', fontWeight: 700 });

  K.scene(13.1, 25.8, { kick: S.rf_kick, h: S.rf_h, size: 84, y: 240, w: 760, body: S.rf_body, bsize: 30, bodyAt: 2.6 });

  const sc3 = K.scene(26.4, 44.2, { kick: S.fx_kick, h: S.fx_h, size: 76, y: 200, w: 580 });
  const leftL = K.F(sc3.c, S.fx_left, { font: '700 18px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '50px' });
  const left = K.F(sc3.c, '', { font: '800 124px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.04em', marginTop: '10px', marginLeft: '-4px' });
  const fxSt = K.stack(sc3.c, 40);
  const fxSteps = S.fx_steps.map(s => K.inStack(fxSt, s, { width: '580px', font: '500 28px/1.35 var(--sans)', color: 'var(--text)' }));

  const sc5 = K.scene(54.6, 68.2, { kick: S.sp_kick, h: S.sp_h, size: 80, y: 220, w: 640, body: S.sp_body, bsize: 28, bodyAt: 1.4 });
  const tip = K.F(sc5.c, `<div style="font:800 28px/1.1 var(--display);color:var(--slug)">${S.sp_tip_h}</div><div style="font:500 23px/1.35 var(--sans);color:var(--band-text);margin-top:10px">${S.sp_tip}</div>`, { width: '600px', padding: '24px 28px', borderRadius: '16px', background: 'var(--band)', boxShadow: 'var(--shadow)', marginTop: '36px' });

  const sc6 = K.scene(68.8, 80.6, { kick: S.au_kick, h: S.au_h, size: 80, y: 200, w: 860 });
  const auChecks = K.checks(sc6.c, S.au_items, 44, { size: 31, w: 840, d: 44 });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 12.7, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 150 });
  const wb = K.conceptBand(44.4, 54.4, { kick: S.n_kick, h: S.n_h, size: 88, y: 140 });
  const eqParts = [[m0(AFTER), '#fff'], ['÷', 'var(--band-muted)'], [S.n_weeks, '#fff'], ['=', 'var(--band-muted)'], [m0(WEEK), 'var(--slug)']];
  const eqRow = K.BH(wb.root, 160, 470, '', { display: 'flex', alignItems: 'baseline', gap: '34px', whiteSpace: 'nowrap' });
  const eq = eqParts.map(([x, c]) => K.F(eqRow, x, { font: `800 ${x.length > 3 ? 130 : 110}px/1 var(--display)`, color: c, letterSpacing: '-.04em' }));
  const nPer = K.BH(wb.root, 160, 640, S.n_per, { font: '600 34px/1.2 var(--sans)', color: 'var(--slug)' });
  const nCap = K.BH(wb.root, 160, 800, S.n_cap, { font: '500 32px/1.35 var(--sans)', color: 'var(--band-text)', width: '1500px' });
  K.recapBand(80.8, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  const PHC = { x: PH.x + 215, y: PH.y + 440 };
  const RFC = { x: RF.x + 450, y: RF.y + rf.hh / 2 };
  const EVC = { x: EV.x + 810, y: EV.y + 360 };
  K.camera([
    { t: 0, x: PHC.x - 330, y: PHC.y - 10, z: 1.0 },
    { t: 7.6, x: PHC.x - 300, y: PHC.y - 10, z: 1.1 },
    { t: 7.61, x: RFC.x - 400, y: RFC.y, z: 1.0, hold: 1 },
    { t: 25.6, x: RFC.x - 385, y: RFC.y, z: 1.05 },
    { t: 27.0, x: EVC.x - 560, y: EVC.y, z: .62 },
    { t: 44.0, x: EVC.x - 545, y: EVC.y + 10, z: .645 },
    { t: 44.5, x: EVC.x - 545, y: EVC.y + 10, z: .645, hold: 1 },
    { t: 54.4, x: WK.x + 500 - 400, y: WK.y + 430, z: .9, hold: 1 },
    { t: 68.0, x: WK.x + 500 - 390, y: WK.y + 440, z: .94 },
    { t: 69.4, x: AP.x - 320, y: AP.y + 440, z: .95, r: .5 },
    { t: 80.6, x: AP.x - 310, y: AP.y + 450, z: 1.0, r: .5 },
  ]);
  K.scrims([[13.0, 26], [26.6, 44.4], [54.6, 68.4], [69.0, 80.8]], []);
  K.quiet([[44.4, 54.4]]);

  /* ---------- sound ---------- */
  cue(1.15, 'ding', 1);
  cue(12.9, 'paper', .9); cue(14.4, 'tick', .6); cue(15.0, 'tick', .6); cue(16.2, 'chime', .7);
  FIXED.forEach((_, i) => cue(27.0 + i * .25, 'paper', .5));
  [29.6, 32.4, 34.4, 36.4, 38.4, 40.6].forEach(x => cue(x, 'tick', .7)); cue(40.6, 'stamp', .7);
  cue(46.6, 'pop', .6); cue(47.4, 'pop', .6); cue(48.2, 'pop', .6); cue(49.0, 'chime', .9);
  cue(54.6, 'paper', .8); SPLIT.forEach((_, i) => cue(56.4 + i * .5, 'tick', .6));
  cue(69.2, 'whoosh', .5); [70.8, 72.8, 74.8].forEach(x => cue(x, 'check', .8)); cue(76.4, 'ding', .7);

  /* ---------- animation ---------- */
  K.on(t => {
    K.notifIn(note, t, 1.1);
    rise(s1k, t, .3, 7.5); lines(s1h, t, .45, 7.5); rise(s1a, t, 3.2, 7.5); rise(s1b, t, 4.8, 7.5);

    K.dealIn(rf.s, t, 12.75, -1);
    K.rowsIn(rf, t, 14.2, .6);
    const bx = P(t, 15.8, 16.4, E.out5); rf.box.style.opacity = bx; rf.box.style.transform = `translateY(${(1 - bx) * 20}px)`;
    rf.box.val.textContent = m0(K.count(t, 15.9, 17.0, 0, REFUND));

    const at = [29.6, 32.4, 34.4, 36.4, 38.4, 40.6];
    envs.forEach((e, i) => {
      K.dealIn(e, t, 26.8 + i * .25, [-3, 2, -1.5, 2.5, -2, 1][i], { dy: 700 });
      K.stampIn(paid[i], t, at[i]);
    });
    let l = REFUND; FIXED.forEach(([, v], i) => l -= v * P(t, at[i] + .1, at[i] + .9, E.out));
    left.textContent = m0(l); left.style.color = t > 41 ? 'var(--good)' : 'var(--ink)';
    rise(leftL, t, 27.6, 44.2); rise(left, t, 27.7, 44.2);
    const fs = [29.4, 33.6, 40.4];
    fxSteps.forEach((e, i) => rise(e, t, fs[i], i < 2 ? fs[i + 1] : 44.2, 20));

    eq.forEach((e, i) => rise(e, t, 46.4 + i * .4, 54.2, 26));
    rise(nPer, t, 49.0, 54.2); rise(nCap, t, 50.2, 54.2);

    K.dealIn(wk, t, 54.45, 1);
    segs.forEach(({ seg, row }, i) => { const a = 56.4 + i * .5; seg.style.transform = `scaleX(${P(t, a, a + .5, E.out5)})`; rise(row, t, a, 1e9, 14); });
    rise(tip, t, 62.4, 68.2);

    const qa = P(t, 69.6, 70.1, E.out5); apCard.style.opacity = qa; apCard.style.transform = `translateY(${(1 - qa) * 20}px)`;
    dots.forEach((d, i) => { const on = t > 71.0 + i * .28; d.style.background = on ? 'var(--good)' : '#fff'; d.firstChild.style.color = on ? '#fff' : 'var(--muted)'; d.style.opacity = P(t, 70.0 + i * .05, 70.4 + i * .05); });
    K.notifIn(apNote, t, 76.4);
    auChecks.forEach((e, i) => K.checkIn(e, t, [70.8, 72.8, 74.8][i], 80.6));
  });
})();
