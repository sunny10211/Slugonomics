/* Renting 101 · Episode 3 · "Red flags & your rights" (2027 edition)
   Rules (checked Dec 2026, see the site's Sources page):
   Deposits are refundable; returned within 21 days with an itemized statement; receipts needed for
   repair or cleaning charges of $125 or more; normal wear and tear can't be deducted (Civil Code 1950.5)
   · deposit cap of one month's rent for most landlords since July 1, 2024 (AB 12) · 24 hours' written
   notice to enter (Civil Code 1954) · habitability can't be waived (Civil Code 1942.1, 1953) · no
   retaliation for using tenant rights (Civil Code 1942.5). Clauses are fictional samples. */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, rise, lines, cue } = K;
  const D = 90; K.duration(D);

  const VCOL = { red: 'var(--bad)', ok: 'var(--good)', ask: 'var(--sea)' };
  const clauseCard = (x, y, r, text, n) => {
    const s = K.sheet(x, y, 960, 540, r, { accent: 'var(--ink)' });
    K.txt(s, 60, 54, n, { font: '700 18px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)' });
    K.txt(s, 60, 100, `“${text}”`, { font: '800 50px/1.12 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em', width: '840px' });
    return s;
  };

  /* ---------- cold open card ---------- */
  const c0 = clauseCard(400, 520, -4, S.c0, S.clause_n(0));
  const c0Stamp = K.stamp(c0, 560, 400, S.v_red, VCOL.red, -8, 40, 0, 'rgba(255,255,255,.9)');

  /* ---------- the game ---------- */
  const G = { x: 2300, y: 470 };
  const T0 = 13.2, STEP = 7.0;
  const cards = S.cards.map(([text, v], i) => {
    const s = clauseCard(G.x + (i % 2 ? 20 : -10), G.y + (i % 3) * 12, [-2, 1.5, -1, 2, -1.5, 1][i], text, S.clause_n(i + 1));
    s.stamp = K.stamp(s, 600, 410, S['v_' + v], VCOL[v], -8, 40, 0, 'rgba(255,255,255,.92)');
    s.style.zIndex = i + 1;
    return s;
  });

  /* ---------- help card ---------- */
  const HC = { x: 4700, y: 380 };
  const help = K.statement(HC.x, HC.y, 980, 1, {
    title: S.h_title, sub: S.h_sub, accent: 'var(--good)', top: 190, rowH: 108, fs: 30, sample: false,
    rows: S.h_rows.map(([l, sub], i) => ({ k: 'r' + i, l, sub })),
  });

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 260, 780);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 88);
  const s1a = K.body(c1, S.s1_a, { fontSize: '42px', marginTop: '52px' }), s1b = K.body(c1, S.s1_b, { fontSize: '42px', marginTop: '10px', color: 'var(--bark)', fontWeight: 700 });

  const gc = K.col(120, 210, 720);
  const gk = K.kick(gc, S.g_kick);
  const gScore = K.F(gc, '', { font: '700 24px/1 var(--sans)', color: 'var(--muted)', marginTop: '18px', display: 'flex', gap: '10px' });
  const pips = S.cards.map(() => K.F(gScore, '', { width: '56px', height: '14px', borderRadius: '7px', background: 'var(--line)' }));
  const gSt = K.stack(gc, 44);
  const verdicts = S.cards.map(([, v, why, rule]) => K.inStack(gSt, `<div style="font:800 64px/1 var(--display);color:${VCOL[v]};letter-spacing:-.03em">${S['h_' + v]}</div><div style="font:600 31px/1.3 var(--sans);color:var(--ink);margin-top:20px">${why}</div><div style="font:500 23px/1.35 var(--sans);color:var(--muted);margin-top:14px">${rule}</div>`, { width: '700px' }));
  const gq = K.inStack(gSt, `<div style="font:800 64px/1 var(--display);color:var(--ink);letter-spacing:-.03em">${S.g_q}</div><div style="font:600 31px/1.3 var(--sans);color:var(--muted);margin-top:20px">${S.g_opts}</div>`, { width: '700px' });
  const gq2 = S.cards.map(() => gq);

  const sc5 = K.scene(67.4, 80.0, { kick: S.r_kick, h: S.r_h, size: 78, y: 200, w: 700 });
  const rChecks = K.checks(sc5.c, S.r_items, 40, { size: 29, w: 680, d: 42 });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 12.9, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 150 });
  const nb = K.conceptBand(55.3, 67.2, { kick: S.n_kick, h: S.n_h, size: 84, y: 110 });
  const nums = S.nums.map(([big, l], i) => K.BH(nb.root, 160 + (i % 2) * 800, 390 + Math.floor(i / 2) * 290, `<div style="font:800 110px/1 var(--display);color:var(--slug);letter-spacing:-.04em">${big}</div><div style="font:500 29px/1.35 var(--sans);color:var(--band-text);margin-top:14px">${l}</div>`, { width: '740px' }));
  K.recapBand(80.2, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  const GC = { x: G.x + 480, y: G.y + 280 };
  const HCC = { x: HC.x + 490, y: HC.y + help.hh / 2 };
  K.camera([
    { t: 0, x: 400 + 480 - 420, y: 520 + 270, z: .96 },
    { t: 7.6, x: 400 + 480 - 390, y: 520 + 270, z: 1.02 },
    { t: 7.61, x: GC.x - 430, y: GC.y, z: .9, hold: 1 },
    { t: 55.0, x: GC.x - 400, y: GC.y + 10, z: .98 },
    { t: 55.5, x: GC.x - 400, y: GC.y + 10, z: .98, hold: 1 },
    { t: 67.2, x: HCC.x - 450, y: HCC.y, z: .98, hold: 1 },
    { t: 80.0, x: HCC.x - 435, y: HCC.y, z: 1.02 },
  ]);
  K.scrims([[13.0, 55.3], [67.4, 80.2]], []);
  K.quiet([[55.3, 67.2]]);

  /* ---------- sound ---------- */
  cue(.5, 'paper', 1); cue(4.6, 'stamp', 1);
  cards.forEach((_, i) => { const a = T0 + i * STEP; cue(a, 'paper', .8); cue(a + 3.0, 'stamp', 1); });
  nums.forEach((_, i) => cue(57.6 + i * .9, 'pop', .7)); cue(61.4, 'chime', .7);
  cue(67.4, 'paper', .8); rChecks.forEach((_, i) => cue(69.2 + i * 1.3, 'check', .8));

  /* ---------- animation ---------- */
  K.on(t => {
    K.dealIn(c0, t, .2, -4, { dy: 600 });
    K.stampIn(c0Stamp, t, 4.6);
    rise(s1k, t, .4, 7.5); lines(s1h, t, .55, 7.5); rise(s1a, t, 3.0, 7.5); rise(s1b, t, 4.6, 7.5);

    rise(gk, t, 13.4, 55.2); rise(gScore, t, 13.6, 55.2);
    cards.forEach((c, i) => {
      const a = T0 + i * STEP;
      K.dealIn(c, t, a, [-2, 1.5, -1, 2, -1.5, 1][i], { dx: 500, dy: 700, dr: 10 });
      K.stampIn(c.stamp, t, a + 3.0);
      const v = S.cards[i][1];
      pips[i].style.background = t > a + 3.0 ? VCOL[v] : (t > a ? 'var(--ink)' : 'var(--line)');
      rise(verdicts[i], t, a + 3.0, i < cards.length - 1 ? a + STEP : 55.2, 20);
    });
    const qOn = S.cards.some((_, i) => { const a = T0 + i * STEP; return t >= a - .1 && t < a + 3.0; });
    const qi = S.cards.findIndex((_, i) => { const a = T0 + i * STEP; return t >= a - .1 && t < a + 3.0; });
    if (qOn) { const a = T0 + qi * STEP; rise(gq, t, a + .3, a + 3.0, 16); } else gq.style.opacity = 0;

    nums.forEach((e, i) => rise(e, t, 57.6 + i * .9, 67.0, 24));

    K.dealIn(help.s, t, 67.3, 1);
    K.rowsIn(help, t, 68.6, .5);
    rChecks.forEach((e, i) => K.checkIn(e, t, 69.2 + i * 1.3, 80.0));
  });
})();
