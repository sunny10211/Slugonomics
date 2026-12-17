/* Money 101 · Episode 5 · "Bank smarter, pay zero fees" (2027 edition)
   Figures (checked Dec 2026, see the site's Sources page):
   Average overdraft fee $26.77 (Bankrate 2025 checking survey) · average savings APY 0.58% and top
   high-yield APYs near 4% (Bankrate, Dec 2026) · banks can't charge overdraft fees on ATM and one-time
   debit card purchases unless you opt in (Regulation E, CFPB) · FDIC and NCUA insure up to $250,000
   per depositor, per institution, per ownership category. Names and balances are fictional. */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, money, rise, lines, cue } = K;
  const D = 82; K.duration(D);

  /* ---------- cold open ---------- */
  const PH = { x: 240, y: 480 };
  const ph = K.phone(PH.x, PH.y, -5, { date: S.ph_date, time: '8:47' });
  const n1 = K.notif(ph.scr, 330, { app: S.ph_app, title: S.ph_t1, body: S.ph_b1, icon: '☕', iconBg: 'var(--paper)' });
  const n2 = K.notif(ph.scr, 500, { app: S.ph_app, title: S.ph_t2, body: S.ph_b2, icon: '!', iconBg: 'var(--bad)', iconInk: '#fff' });

  /* ---------- two accounts ---------- */
  const AC = { x: 2300, y: 420 };
  const acct = (x, r, o) => {
    const s = K.doc(x, AC.y, 720, 700, r, { title: o.title, sub: o.sub, accent: o.color, tsize: 46 });
    K.txt(s, 56, 190, S.ac_bal, { font: '700 15px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)' });
    s.bal = K.txt(s, 56, 220, o.bal, { font: '800 96px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.04em' });
    K.rule(s, 56, 350, 608);
    o.rows.forEach((x, i) => { K.txt(s, 56, 380 + i * 58, '<span style="color:' + o.color + ';margin-right:14px">●</span>' + x, { font: '600 25px/1.2 var(--sans)', color: 'var(--text)', width: '600px' }); });
    return s;
  };
  const chk = acct(AC.x, -1.5, { title: S.ac_chk, sub: S.ac_chk_s, color: 'var(--sea)', bal: '$412.08', rows: S.ac_chk_rows });
  const sav = acct(AC.x + 860, 1.5, { title: S.ac_sav, sub: S.ac_sav_s, color: 'var(--good)', bal: '$0.00', rows: S.ac_sav_rows });
  const arrow = K.pen(K.world, `M ${AC.x + 520} ${AC.y + 760} C ${AC.x + 760} ${AC.y + 900}, ${AC.x + 1000} ${AC.y + 900}, ${AC.x + 1180} ${AC.y + 770} M ${AC.x + 1150} ${AC.y + 735} L ${AC.x + 1182} ${AC.y + 768} L ${AC.x + 1135} ${AC.y + 790}`, 1, 1, 'var(--good)', 8);
  const autoTag = K.txt(K.world, AC.x + 850, AC.y + 900, S.ac_auto, { font: '700 28px/1 var(--sans)', color: '#fff', background: 'var(--good)', padding: '14px 22px', borderRadius: '12px', transform: 'translateX(-50%)', whiteSpace: 'nowrap', opacity: 0 });

  /* ---------- fee settings phone ---------- */
  const FP = { x: 5300, y: 430 };
  const fp = K.phone(FP.x, FP.y, 3, { lock: false, bg: 'var(--paper)' });
  K.appScreen(fp.scr, S.fs_title);
  const fRows = S.fs_rows.map(([l, sub], i) => {
    const e = K.appRow(fp.scr, 160 + i * 150, l, '', { sub });
    e.style.paddingRight = '104px'; e.style.minHeight = '120px';
    e.tg = K.toggle(e, 286, 38); e.tg.style.position = 'absolute';
    return e;
  });
  const feeTag = K.tag(FP.x + 20, FP.y + 230, S.fs_tag, { dir: -1, len: 110, color: 'var(--bad)' });

  /* ---------- insured decals ---------- */
  const DC = { x: 4500, y: 1900 };
  const glass = K.txt(K.world, DC.x, DC.y, '', { width: '1200px', height: '860px', borderRadius: '10px', background: 'linear-gradient(135deg,#2B4A44 0%,#18302A 60%,#223F38 100%)', boxShadow: '0 30px 60px -20px rgba(16,37,31,.5)' });
  K.txt(glass, 0, 0, '', { width: '1200px', height: '860px', background: 'linear-gradient(115deg, transparent 30%, rgba(255,255,255,.10) 38%, transparent 46%)' });
  const decal = (x, y, big, small, color) => {
    const d = K.txt(glass, x, y, `<div style="font:800 78px/1 var(--display);color:${color};letter-spacing:-.02em">${big}</div><div style="font:600 22px/1.3 var(--sans);color:var(--ink);margin-top:10px">${small}</div>`, { width: '440px', padding: '34px 38px', background: '#fff', borderRadius: '18px', boxShadow: '0 4px 12px rgba(0,0,0,.25)' });
    return d;
  };
  const dF = decal(110, 200, 'FDIC', S.dc_fdic, 'var(--sea)'), dN = decal(650, 260, 'NCUA', S.dc_ncua, 'var(--good)');
  const capTag = K.txt(glass, 110, 600, S.dc_cap, { font: '800 60px/1 var(--display)', color: 'var(--slug)', letterSpacing: '-.02em', opacity: 0 });

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 280, 860);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 92);
  const s1a = K.body(c1, S.s1_a, { fontSize: '44px', marginTop: '56px' }), s1b = K.body(c1, S.s1_b, { fontSize: '44px', marginTop: '10px', color: 'var(--bark)', fontWeight: 700 });

  const sc2 = K.scene(13.1, 28.4, { kick: S.ac_kick, h: S.ac_h, size: 84, y: 220, w: 640, body: S.ac_body, bsize: 30, bodyAt: 2.6 });

  const sc4 = K.scene(39.8, 58.2, { kick: S.fs_kick, h: S.fs_h, size: 80, y: 190, w: 880 });
  const fSt = K.stack(sc4.c, 44);
  const fSteps = S.fs_steps.map(([a, b]) => K.inStack(fSt, `<div style="font:800 36px/1.1 var(--display);color:var(--ink);letter-spacing:-.02em">${a}</div><div style="font:500 28px/1.35 var(--sans);color:var(--text);margin-top:12px">${b}</div>`, { width: '820px' }));

  const sc5 = K.scene(58.8, 72.2, { kick: S.dc_kick, h: S.dc_h, size: 80, y: 190, w: 630, body: S.dc_body, bsize: 28, bodyAt: 1.6 });
  const scam = K.F(sc5.c, `<div style="font:800 28px/1.1 var(--display);color:var(--slug)">${S.dc_scam_h}</div><div style="font:500 23px/1.35 var(--sans);color:var(--band-text);margin-top:10px">${S.dc_scam}</div>`, { width: '600px', padding: '24px 28px', borderRadius: '16px', background: 'var(--band)', boxShadow: 'var(--shadow)', marginTop: '36px' });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 12.7, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 150 });
  const yb = K.conceptBand(28.6, 39.6, { kick: S.y_kick, h: S.y_h, size: 88, y: 130 });
  const ybars = [[S.y_avg, 5.8, 'var(--band-muted)'], [S.y_high, 40, 'var(--slug)']].map(([l, v, c], i) => K.bandBar(yb.root, 160, 480 + i * 200, 1600, v / 40, { label: l, value: S.y_val(money(v, 2)), color: c }));
  const yCap = K.BH(yb.root, 160, 900, S.y_cap, { font: '500 28px/1.35 var(--sans)', color: 'var(--band-text)', width: '1500px' });
  K.recapBand(72.4, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  const PHC = { x: PH.x + 215, y: PH.y + 440 };
  const ACC = { x: AC.x + 790, y: AC.y + 480 };
  K.camera([
    { t: 0, x: PHC.x - 330, y: PHC.y - 10, z: 1.0 },
    { t: 7.6, x: PHC.x - 300, y: PHC.y - 10, z: 1.1 },
    { t: 7.61, x: ACC.x - 560, y: ACC.y - 30, z: .68, hold: 1 },
    { t: 28.4, x: ACC.x - 545, y: ACC.y - 25, z: .71 },
    { t: 39.6, x: FP.x - 300, y: FP.y + 440, z: .95, r: .5, hold: 1 },
    { t: 58.0, x: FP.x - 290, y: FP.y + 450, z: 1.0, r: .5 },
    { t: 59.3, x: DC.x + 600 - 470, y: DC.y + 430, z: .86 },
    { t: 72.4, x: DC.x + 600 - 450, y: DC.y + 430, z: .9 },
  ]);
  K.scrims([[13.0, 28.6], [39.8, 58.4], [59.0, 72.4]], []);
  K.quiet([[28.6, 39.6]]);

  /* ---------- sound ---------- */
  cue(1.15, 'ding', .9); cue(3.0, 'ding', 1);
  cue(12.9, 'paper', .9); cue(13.4, 'paper', .8);
  cue(19.4, 'pen', .7); cue(20.6, 'pop', .7); cue(21.4, 'rise', .6); cue(23.4, 'chime', .6);
  cue(31.0, 'rise', .6); cue(32.4, 'pop', .6); cue(33.8, 'chime', .8);
  cue(42.6, 'tick', .8); cue(48.4, 'tick', .8); cue(53.2, 'pop', .6);
  cue(59.0, 'whoosh', .5); cue(61.0, 'pop', .7); cue(61.6, 'pop', .7); cue(63.4, 'chime', .7);

  /* ---------- animation ---------- */
  K.on(t => {
    K.notifIn(n1, t, 1.1); K.notifIn(n2, t, 2.9);
    rise(s1k, t, .3, 7.5); lines(s1h, t, .45, 7.5); rise(s1a, t, 3.4, 7.5); rise(s1b, t, 5.0, 7.5);

    K.dealIn(chk, t, 12.75, -1.5); K.dealIn(sav, t, 13.2, 1.5);
    K.draw(arrow, t, 19.4, 20.6);
    const at = P(t, 20.4, 20.9, E.back); autoTag.style.opacity = P(t, 20.4, 20.7); autoTag.style.transform = `translateX(-50%) scale(${.6 + .4 * at})`;
    sav.bal.textContent = money(K.count(t, 21.4, 23.4, 0, 25));
    chk.bal.textContent = money(K.count(t, 21.4, 23.4, 412.08, 387.08));

    ybars.forEach((g, i) => K.bandBarIn(g, t, 30.8 + i * 1.4, 39.4, i ? 1.6 : .5));
    rise(yCap, t, 35.0, 39.4);

    fRows.forEach((e, i) => { const q = P(t, 40.0 + i * .14, 40.5 + i * .14, E.out5); e.style.opacity = q; e.style.transform = `translateY(${(1 - q) * 20}px)`; });
    const off = P(t, 42.6, 42.9, E.inOut); fRows[0].tg.knob.style.transform = `translateX(${(1 - off) * 30}px)`; fRows[0].tg.style.background = off < .5 ? 'var(--bad)' : 'var(--line)';
    K.toggleOn(fRows[1].tg, t, 48.4); K.toggleOn(fRows[2].tg, t, 53.2);
    K.tagIn(feeTag, t, 42.8, 47.8);
    const fs = [42.4, 48.2, 53.0];
    fSteps.forEach((e, i) => rise(e, t, fs[i], i < 2 ? fs[i + 1] : 58.2, 20));

    [dF, dN].forEach((d, i) => { const q = P(t, 61.0 + i * .6, 61.5 + i * .6, E.back); d.style.opacity = P(t, 61.0 + i * .6, 61.2 + i * .6); d.style.transform = `scale(${.7 + .3 * q}) rotate(${i ? 2 : -2}deg)`; });
    rise(capTag, t, 63.4, 1e9);
    rise(scam, t, 66.0, 72.2);
  });
})();
