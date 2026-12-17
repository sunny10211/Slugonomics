/* Renting 101 · Episode 1 · "Your first lease, start to keys" (2027 edition)
   Rules (checked Dec 2026, see the site's Sources page):
   California security deposits capped at one month's rent since July 1, 2024 (AB 12; some small
   landlords may charge two) · landlords must photograph the unit at move-in for tenancies starting
   on or after July 1, 2025 (AB 2801) · deposits are refundable (Civil Code 1950.5).
   Rent, income and listing details are fictional. */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, money, rise, lines, cue } = K;
  const D = 90; K.duration(D);
  const m0 = x => money(x, 0);
  const RENT = 1250, INS = 15, MOVE = 300, TOTAL = RENT * 2 + INS + MOVE;

  /* ---------- cold open: listing ---------- */
  const PH = { x: 240, y: 480 };
  const ph = K.phone(PH.x, PH.y, -5, { lock: false, bg: 'var(--paper)' });
  K.appScreen(ph.scr, S.ls_app);
  const photo = K.txt(ph.scr, 22, 140, '', { width: '354px', height: '250px', borderRadius: '20px', overflow: 'hidden', background: 'linear-gradient(180deg,#BFD8E6 0%,#DCE9EF 55%,#C9B79A 56%,#B59C78 100%)' });
  K.txt(photo, 40, 60, '', { width: '120px', height: '110px', background: 'rgba(255,255,255,.85)', border: '6px solid #8C7556', borderRadius: '4px' });
  K.txt(photo, 210, 40, '', { width: '110px', height: '160px', background: '#7E9A8C', borderRadius: '4px 4px 0 0' });
  K.txt(photo, 14, 14, S.sample, { font: '800 14px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: '#fff', background: 'var(--bark)', padding: '6px 10px', borderRadius: '6px' });
  K.txt(ph.scr, 26, 410, S.ls_title, { font: '800 30px/1.1 var(--display)', color: 'var(--ink)', width: '340px', letterSpacing: '-.01em' });
  K.txt(ph.scr, 26, 486, S.ls_where, { font: '500 20px/1.2 var(--sans)', color: 'var(--muted)', width: '340px' });
  K.txt(ph.scr, 26, 530, `${m0(RENT)}<small style="font:600 20px/1 var(--sans);color:var(--muted)">${S.ls_mo}</small>`, { font: '800 50px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.03em' });
  const lsBtn = K.txt(ph.scr, 26, 620, S.ls_btn, { width: '346px', textAlign: 'center', font: '700 24px/1 var(--sans)', color: 'var(--slug-ink)', background: 'var(--slug)', padding: '22px 0', borderRadius: '18px' });

  /* ---------- application ---------- */
  const AP = { x: 2300, y: 380 };
  const app = K.statement(AP.x, AP.y, 900, -1, {
    title: S.ap_title, sub: S.ap_sub, accent: 'var(--sea)', top: 200, rowH: 82, fs: 28,
    rows: [
      { k: 'rent', l: S.ap_rent, v: m0(RENT) + S.ls_mo },
      { k: 'need', l: S.ap_need, sub: S.ap_need_s, v: m0(RENT * 3) + S.ls_mo },
      { k: 'have', l: S.ap_have, sub: S.ap_have_s, v: m0(1600) + S.ls_mo, color: 'var(--bark)' },
      { k: 'g', l: S.ap_g, sub: S.ap_g_s, v: '' },
    ],
  });
  const gStamp = K.stamp(app.s, 520, app.rows.g.y + 10, S.ap_g_stamp, 'var(--good)', -6, 26, 0, 'rgba(221,239,228,.9)');

  /* ---------- documents fan ---------- */
  const DF = { x: 2150, y: 1950 };
  const docs = S.dc_docs.map(([a, b], i) => {
    const d = K.doc(DF.x + i * 400, DF.y + [0, 40, 10, 50][i], 520, 640, [-6, -2, 2, 6][i], { title: a, sub: b, accent: ['var(--sea)', 'var(--good)', 'var(--bark)', 'var(--slug)'][i], tsize: 34, sample: false });
    [0, 1, 2, 3, 4].forEach(k => K.bar(d, 56, 230 + k * 62, 240 + (k * 71 % 160), 14, 'var(--line)'));
    return d;
  });
  const scamStamp = K.stamp(K.world, DF.x + 700, DF.y + 520, S.dc_scam_stamp, 'var(--bad)', -8, 40, 0, 'rgba(255,255,255,.9)');

  /* ---------- lease + signature ---------- */
  const LS = { x: 4700, y: 360 };
  const lease = K.doc(LS.x, LS.y, 920, 1100, 1.5, { title: S.le_title, sub: S.le_sub, accent: 'var(--ink)', tsize: 46 });
  S.le_secs.forEach((x, i) => { K.txt(lease, 56, 196 + i * 88, `<b style="font:800 22px/1 var(--display);color:var(--ink)">${i + 1}. ${x}</b>`, { width: '800px' }); K.bar(lease, 56, 232 + i * 88, 600 + (i * 97 % 200), 12, 'var(--line)'); K.bar(lease, 56, 252 + i * 88, 400 + (i * 61 % 300), 12, 'var(--line)'); });
  K.rule(lease, 56, 1040, 480, '2px solid var(--ink)');
  K.txt(lease, 56, 1052, S.le_sign, { font: '600 16px/1 var(--sans)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--muted)' });
  const sig = K.pen(lease, 'M 70 1025 C 100 965, 130 1040, 160 1000 S 210 960, 230 1010 C 245 1040, 270 985, 300 995 S 360 1035, 400 990 L 470 1000', 920, 1100, 'var(--sea)', 5);
  const leaseHl = K.hl(lease, 40, 186 + 3 * 88, 840, 80);

  /* ---------- move-in photos ---------- */
  const MP = { x: 5700, y: 1900 };
  const mp = K.phone(MP.x, MP.y, 3, { lock: false, bg: '#111' });
  const PHO = [['#C9B79A', S.mp_shots[0]], ['#D9DDE0', S.mp_shots[1]], ['#B7A48A', S.mp_shots[2]], ['#E4E0D8', S.mp_shots[3]], ['#9FB3A8', S.mp_shots[4]], ['#CDB8A0', S.mp_shots[5]]];
  K.txt(mp.scr, 24, 76, S.mp_album, { font: '800 32px/1 var(--display)', color: '#fff' });
  const shots = PHO.map(([c, l], i) => {
    const e = K.txt(mp.scr, 24 + (i % 2) * 180, 140 + Math.floor(i / 2) * 210, `<div style="position:absolute;left:10px;bottom:10px;font:700 15px/1.2 var(--sans);color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.6)">${l}</div><div style="position:absolute;right:10px;top:10px;font:600 12px/1 var(--sans);color:#fff;background:rgba(0,0,0,.45);padding:4px 7px;border-radius:5px">${S.mp_date}</div>`, { width: '168px', height: '196px', borderRadius: '12px', background: `linear-gradient(160deg, ${c} 0%, rgba(0,0,0,.25) 100%), ${c}`, opacity: 0 });
    return e;
  });
  const flash = K.txt(mp.scr, 0, 0, '', { width: '100%', height: '100%', background: '#fff', opacity: 0 });

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 280, 860);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 92);
  const s1a = K.body(c1, S.s1_a, { fontSize: '44px', marginTop: '56px' }), s1b = K.body(c1, S.s1_b, { fontSize: '44px', marginTop: '10px', color: 'var(--bark)', fontWeight: 700 });

  K.scene(13.1, 28.0, { kick: S.af_kick, h: S.af_h, size: 80, y: 220, w: 760, body: S.af_body, bsize: 29, bodyAt: 2.2 });

  const sc3 = K.scene(40.2, 55.6, { kick: S.dc_kick, h: S.dc_h, size: 80, y: 190, w: 640 });
  const dcChecks = K.checks(sc3.c, S.dc_items, 40, { size: 29, w: 620, d: 42 });
  const dcScam = K.F(sc3.c, `<div style="font:800 28px/1.1 var(--display);color:var(--slug)">${S.dc_scam_h}</div><div style="font:500 23px/1.35 var(--sans);color:var(--band-text);margin-top:10px">${S.dc_scam}</div>`, { width: '600px', padding: '24px 28px', borderRadius: '16px', background: 'var(--band)', boxShadow: 'var(--shadow)', marginTop: '34px' });

  K.scene(56.2, 66.2, { kick: S.le_kick, h: S.le_h, size: 80, y: 240, w: 760, body: S.le_body, bsize: 29, bodyAt: 1.6 });
  K.scene(66.8, 80.2, { kick: S.mp_kick, h: S.mp_h, size: 80, y: 240, w: 820, body: S.mp_body, bsize: 29, bodyAt: 1.6 });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 12.7, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 140 });
  const mb = K.conceptBand(28.2, 40.0, { kick: S.mi_kick, h: S.mi_h, size: 84, y: 110 });
  const MI = [[S.mi_rent, RENT], [S.mi_dep, RENT], [S.mi_ins, INS], [S.mi_move, MOVE]];
  const miRows = MI.map(([l, v], i) => K.BH(mb.root, 160, 400 + i * 92, `<span style="flex:1">${l}</span><span style="font:800 44px/1 var(--display);color:#fff">${m0(v)}</span>`, { width: '1000px', display: 'flex', alignItems: 'baseline', font: '500 32px/1.2 var(--sans)', color: 'var(--band-text)', borderBottom: '1.5px solid rgba(255,255,255,.14)', paddingBottom: '20px' }));
  const miTot = K.BH(mb.root, 160, 790, `<span style="flex:1;font:700 26px/1 var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--slug)">${S.mi_total}</span><span style="font:800 110px/1 var(--display);color:var(--slug);letter-spacing:-.04em">${m0(TOTAL)}</span>`, { width: '1000px', display: 'flex', alignItems: 'baseline' });
  const miNote = K.BH(mb.root, 1260, 410, `<div style="font:800 30px/1.1 var(--display);color:var(--slug)">${S.mi_law_h}</div><div style="font:500 25px/1.4 var(--sans);color:var(--band-text);margin-top:12px">${S.mi_law}</div>`, { width: '500px', padding: '30px', borderRadius: '18px', background: 'var(--band-2)' });
  K.recapBand(80.4, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  const PHC = { x: PH.x + 215, y: PH.y + 440 };
  const APC = { x: AP.x + 450, y: AP.y + app.hh / 2 };
  K.camera([
    { t: 0, x: PHC.x - 330, y: PHC.y - 10, z: 1.0 },
    { t: 7.6, x: PHC.x - 300, y: PHC.y - 10, z: 1.1 },
    { t: 7.61, x: APC.x - 420, y: APC.y, z: .95, hold: 1 },
    { t: 27.8, x: APC.x - 400, y: APC.y, z: 1.0 },
    { t: 28.3, x: APC.x - 400, y: APC.y, z: 1.0, hold: 1 },
    { t: 40.0, x: DF.x + 860 - 610, y: DF.y + 360, z: .66, hold: 1 },
    { t: 55.4, x: DF.x + 860 - 590, y: DF.y + 370, z: .69 },
    { t: 56.6, x: LS.x + 460 - 400, y: LS.y + 560, z: .8 },
    { t: 66.0, x: LS.x + 460 - 390, y: LS.y + 565, z: .86 },
    { t: 67.2, x: MP.x - 330, y: MP.y + 440, z: .95, r: .5 },
    { t: 80.2, x: MP.x - 320, y: MP.y + 450, z: 1.0, r: .5 },
  ]);
  K.scrims([[13.0, 28.2], [40.2, 55.8], [56.4, 66.4], [67.0, 80.4]], []);
  K.quiet([[28.2, 40.0]]);

  /* ---------- sound ---------- */
  cue(2.8, 'pop', .7);
  cue(12.9, 'paper', .9); [0, 1, 2, 3].forEach(i => cue(14.2 + i * .45, 'tick', .5));
  cue(17.0, 'marker', .7); cue(20.0, 'marker', .7); cue(23.6, 'stamp', 1);
  [30.4, 31.2, 32.0, 32.8].forEach(x => cue(x, 'tick', .7)); cue(33.8, 'chime', .9); cue(35.4, 'pop', .6);
  [40.4, 40.7, 41.0, 41.3].forEach(x => cue(x, 'paper', .6));
  [42.4, 43.6, 44.8, 46.0].forEach(x => cue(x, 'check', .8)); cue(48.6, 'stamp', 1);
  cue(56.6, 'paper', .8); cue(59.0, 'marker', .6); cue(61.4, 'pen', .9);
  PHO.forEach((_, i) => cue(68.6 + i * .9, 'tick', .9));

  /* ---------- animation ---------- */
  K.on(t => {
    const bq = P(t, 2.6, 2.9, E.out) * (1 - P(t, 2.9, 3.3)); lsBtn.style.transform = `scale(${1 - .06 * bq})`;
    rise(s1k, t, .3, 7.5); lines(s1h, t, .45, 7.5); rise(s1a, t, 3.4, 7.5); rise(s1b, t, 4.8, 7.5);

    K.dealIn(app.s, t, 12.75, -1);
    K.rowsIn(app, t, 14.2, .45);
    K.swipe(app.rows.need.hl, t, 17.0, 28.4, .5); K.swipe(app.rows.have.hl, t, 20.0, 28.4, .35);
    K.stampIn(gStamp, t, 23.6);

    miRows.forEach((e, i) => rise(e, t, 30.4 + i * .8, 39.8, 18));
    rise(miTot, t, 33.8, 39.8, 24); rise(miNote, t, 35.4, 39.8, 18);

    docs.forEach((d, i) => K.dealIn(d, t, 40.3 + i * .3, [-6, -2, 2, 6][i], { dx: 200, dy: 800 }));
    dcChecks.forEach((e, i) => K.checkIn(e, t, [42.4, 43.6, 44.8, 46.0][i], 55.6));
    K.stampIn(scamStamp, t, 48.6, 55.8);
    rise(dcScam, t, 48.4, 55.6);

    K.dealIn(lease, t, 56.3, 1.5);
    K.swipe(leaseHl, t, 59.0, 66.4, .4);
    K.draw(sig, t, 61.4, 62.8);

    shots.forEach((e, i) => { const a = 68.6 + i * .9, q = P(t, a, a + .35, E.out5); e.style.opacity = q; e.style.transform = `scale(${.85 + .15 * q})`; });
    flash.style.opacity = PHO.reduce((m, _, i) => Math.max(m, V.env(t, 68.55 + i * .9, 68.85 + i * .9, .03, .25)), 0) * .7;
  });
})();
