/* Money 101 · Episode 4 · "Filing taxes as a student" (tax year 2026, filed in 2027)
   Figures (checked Dec 2026, see the site's Sources page):
   Dependent standard deduction for 2026 = earned income + $450, up to the regular $16,100 (IRS)
   W-2s due to workers by Jan 31 · returns due April 15, 2027 · American Opportunity Tax Credit up
   to $2,500, up to $1,000 refundable (IRS) · IRS Free File (income limits apply), CalFile (FTB),
   VITA free help (IRS). IRS Direct File is not offered. Wages and withholding are fictional. */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, money, rise, lines, cue, n2 } = K;
  const D = 82; K.duration(D);

  const WAGES = 6000, FED = 240, SS = WAGES * .062, MED = WAGES * .0145, STD = WAGES + 450;

  /* ---------- cold open: envelope ---------- */
  const env = K.envelope(300, 620, -6, { label: S.env_label, amount: 'W-2', color: 'var(--bark)' });
  const envStamp = K.stamp(env, 230, 46, S.env_stamp, 'var(--bark)', -8, 20, 0);

  /* ---------- W-2 ---------- */
  const W = { x: 2400, y: 330, w: 1080 };
  const w2 = K.sheet(W.x, W.y, W.w, 820, -1, { accent: 'var(--bark)' });
  K.txt(w2, 56, 46, 'Form W-2', { font: '800 46px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em' });
  K.txt(w2, 56, 102, S.w2_sub, { font: '600 20px/1.2 var(--sans)', color: 'var(--muted)' });
  K.txt(w2, W.w - 56, 52, '2026', { font: '800 46px/1 var(--display)', color: 'var(--bark)', transform: 'translateX(-100%)' });
  K.stamp(w2, W.w - 330, 50, S.sample, 'var(--bark)', -6, 17, .85);
  K.txt(w2, 56, 150, S.w2_emp, { font: '500 19px/1.2 var(--sans)', color: 'var(--text)' });
  const BOX = [['1', S.b1, n2(WAGES)], ['2', S.b2, n2(FED)], ['3', S.b3, n2(WAGES)], ['4', S.b4, n2(SS)], ['5', S.b5, n2(WAGES)], ['6', S.b6, n2(MED)], ['16', S.b16, n2(WAGES)], ['17', S.b17, n2(0)]];
  const bw = (W.w - 112) / 2, bh = 128;
  const boxes = BOX.map(([n, l, v], i) => {
    const b = K.txt(w2, 56 + (i % 2) * bw, 200 + Math.floor(i / 2) * (bh + 14), '', { width: (bw - 12) + 'px', height: bh + 'px', border: '2px solid var(--ink)', borderRadius: '4px', background: '#fff' });
    K.txt(b, 16, 14, `<b style="font:800 20px/1 var(--display);color:var(--ink);margin-right:10px">${n}</b>${l}`, { font: '600 18px/1.2 var(--sans)', color: 'var(--muted)', width: (bw - 50) + 'px' });
    K.txt(b, bw - 36, 70, v, { font: '700 38px/1 var(--display)', color: 'var(--ink)', transform: 'translateX(-100%)' });
    b.hl = K.hl(b, 0, 0, bw - 16, bh - 4, 'var(--slug)');
    return b;
  });
  const t1098 = K.doc(W.x + 560, W.y + 560, 640, 400, 4, { title: 'Form 1098-T', sub: S.t1098_sub, accent: 'var(--sea)', tsize: 40 });
  K.txt(t1098, 56, 200, S.t1098_body, { font: '500 22px/1.35 var(--sans)', color: 'var(--text)', width: '520px' });

  /* ---------- 1040 dependent box ---------- */
  const F = { x: 2400, y: 1900 };
  const f1040 = K.sheet(F.x, F.y, 1100, 780, 1, { accent: 'var(--ink)' });
  K.txt(f1040, 56, 44, 'Form 1040', { font: '800 50px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em' });
  K.txt(f1040, 56, 106, S.f_sub, { font: '600 20px/1.2 var(--sans)', color: 'var(--muted)' });
  K.stamp(f1040, 860, 44, S.sample, 'var(--bark)', -6, 17, .85);
  K.rule(f1040, 56, 160, 988, '3px solid var(--ink)');
  [0, 1, 2].forEach(i => { K.bar(f1040, 56, 196 + i * 70, 260 + i * 90, 14, 'var(--line)'); K.txt(f1040, 560, 186, '', { width: '480px', height: '44px', border: '1.5px solid var(--line)', borderRadius: '3px', top: (186 + i * 70) + 'px' }); });
  const depRow = K.txt(f1040, 40, 410, '', { width: '1020px', height: '130px', borderRadius: '10px' });
  const cb = K.txt(depRow, 24, 30, '', { width: '64px', height: '64px', border: '4px solid var(--ink)', borderRadius: '8px', background: '#fff' });
  const ck = K.txt(cb, 6, -14, '✓', { font: '800 72px/1 var(--sans)', color: 'var(--good)', opacity: 0 });
  K.txt(depRow, 116, 26, S.f_dep, { font: '700 30px/1.25 var(--sans)', color: 'var(--ink)', width: '880px' });
  const depHl = K.hl(f1040, 40, 410, 1020, 130, 'var(--slug)');
  [0, 1].forEach(i => K.bar(f1040, 56, 600 + i * 60, 400 + i * 140, 14, 'var(--line)'));

  /* ---------- free filing options ---------- */
  const O = { x: 4600, y: 380 };
  const OPTS = S.opts.map(([a, b, c], i) => {
    const s = K.sheet(O.x + (i % 2) * 620, O.y + Math.floor(i / 2) * 470, 580, 420, [-2, 2, 1.5, -1.5][i], { accent: ['var(--sea)', 'var(--good)', 'var(--bark)', 'var(--slug)'][i] });
    K.txt(s, 44, 50, a, { font: '800 44px/1.05 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em', width: '500px' });
    K.txt(s, 44, 118, b, { font: '700 19px/1.2 var(--sans)', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--muted)', width: '500px' });
    K.txt(s, 44, 170, c, { font: '500 25px/1.38 var(--sans)', color: 'var(--text)', width: '490px' });
    return s;
  });
  const dueStamp = K.stamp(OPTS[3], 40, 300, S.due_stamp, 'var(--bad)', -5, 30, 0, 'rgba(255,255,255,.85)');

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 280, 860);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 92);
  const s1a = K.body(c1, S.s1_a, { fontSize: '44px', marginTop: '56px' }), s1b = K.body(c1, S.s1_b, { fontSize: '44px', marginTop: '10px', color: 'var(--good)', fontWeight: 700 });

  const sc2 = K.scene(13.1, 30.0, { kick: S.fm_kick, h: S.fm_h, size: 84, y: 200, w: 720 });
  const fmRows = S.fm_rows.map(([a, b]) => K.F(sc2.c, `<div style="font:800 32px/1 var(--display);color:var(--ink)">${a}</div><div style="font:500 24px/1.3 var(--sans);color:var(--text);margin-top:8px">${b}</div>`, { width: '600px', paddingLeft: '22px', borderLeft: '5px solid var(--slug)', marginTop: '30px' }));

  const sc4 = K.scene(41.8, 56.4, { kick: S.dp_kick, h: S.dp_h, size: 80, y: 200, w: 620, body: S.dp_body, bsize: 28, bodyAt: 2.4 });
  const dpNote = K.F(sc4.c, `<div style="font:800 28px/1.1 var(--display);color:var(--slug)">${S.dp_tip_h}</div><div style="font:500 23px/1.35 var(--sans);color:var(--band-text);margin-top:10px">${S.dp_tip}</div>`, { width: '600px', padding: '24px 28px', borderRadius: '16px', background: 'var(--band)', boxShadow: 'var(--shadow)', marginTop: '36px' });

  const sc5 = K.scene(57.0, 72.4, { kick: S.ff_kick, h: S.ff_h, size: 80, y: 220, w: 640 });
  const ffChecks = K.checks(sc5.c, S.ff_items, 40, { size: 29, w: 620, d: 42 });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 12.7, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 150 });
  const rb = K.conceptBand(30.2, 41.6, { kick: S.r_kick, h: S.r_h, size: 84, y: 120 });
  const EQ = [[S.r_wages, money(WAGES, 0), '#fff'], [S.r_std, '−' + money(STD, 0), 'var(--band-muted)'], [S.r_taxable, money(0, 0), '#fff'], [S.r_with, money(FED, 0), 'var(--band-muted)'], [S.r_refund, money(FED, 0), 'var(--slug)']];
  const eq = EQ.map(([l, v, c], i) => K.BH(rb.root, 160 + i * 330, 480, `<div style="font:600 24px/1.25 var(--sans);color:var(--band-muted);height:62px">${l}</div><div style="font:800 76px/1 var(--display);color:${c};letter-spacing:-.03em;margin-top:12px">${v}</div>`, { width: '300px', borderTop: `4px solid ${i === 4 ? 'var(--slug)' : 'rgba(255,255,255,.2)'}`, paddingTop: '20px' }));
  const rNote = K.BH(rb.root, 160, 720, S.r_note, { font: '500 30px/1.35 var(--sans)', color: 'var(--band-text)', width: '1560px' });
  const rCap = K.BH(rb.root, 160, 880, S.r_cap, { font: '600 30px/1.35 var(--sans)', color: 'var(--slug)', width: '1560px' });
  K.recapBand(72.6, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  const WC = { x: W.x + 540, y: W.y + 410 };
  K.camera([
    { t: 0, x: 560 - 330, y: 790, z: 1.0 },
    { t: 7.6, x: 560 - 300, y: 790, z: 1.08 },
    { t: 7.61, x: WC.x - 380, y: WC.y + 60, z: .78, hold: 1 },
    { t: 15.6, x: WC.x - 370, y: WC.y + 60, z: .8 },
    { t: 17.2, x: WC.x - 360, y: WC.y + 60, z: .86, r: -.4 },
    { t: 29.8, x: WC.x - 350, y: WC.y + 70, z: .88, r: -.4 },
    { t: 30.3, x: WC.x - 350, y: WC.y + 70, z: .88, r: -.4, hold: 1 },
    { t: 41.6, x: F.x + 550 - 420, y: F.y + 390, z: .92, hold: 1 },
    { t: 56.2, x: F.x + 550 - 400, y: F.y + 400, z: .98 },
    { t: 57.6, x: O.x + 600 - 380, y: O.y + 450, z: .9, r: .4 },
    { t: 72.4, x: O.x + 600 - 370, y: O.y + 460, z: .93, r: .4 },
  ]);
  K.scrims([[13.0, 30], [41.8, 56.6], [57.2, 72.6]], []);
  K.quiet([[30.2, 41.6]]);

  /* ---------- sound ---------- */
  cue(1.0, 'paper', 1); cue(4.4, 'stamp', .9);
  cue(12.9, 'paper', .9); cue(13.6, 'paper', .7);
  cue(15.4, 'marker', .7); cue(18.6, 'marker', .7); cue(22.4, 'paper', .7); cue(25.8, 'tick', .6);
  [32.6, 33.4, 34.2, 35.0, 35.8].forEach(x => cue(x, 'tick', .7)); cue(35.9, 'chime', .8);
  cue(41.8, 'paper', .8); cue(44.6, 'marker', .7); cue(45.4, 'check', 1);
  [57.4, 57.7, 58.0, 58.3].forEach(x => cue(x, 'paper', .6));
  [59.6, 61.4, 63.2, 65.0].forEach(x => cue(x, 'check', .8)); cue(67.0, 'stamp', 1);

  /* ---------- animation ---------- */
  K.on(t => {
    K.dealIn(env, t, .2, -6, { dy: 500, dx: -200, dr: -10 });
    K.stampIn(envStamp, t, 4.4);
    rise(s1k, t, .4, 7.5); lines(s1h, t, .55, 7.5); rise(s1a, t, 3.0, 7.5); rise(s1b, t, 4.6, 7.5);

    K.dealIn(w2, t, 12.75, -1); K.dealIn(t1098, t, 22.4, 4, { dx: 400, dy: 700 });
    boxes.forEach((b, i) => { const q = P(t, 13.8 + i * .15, 14.3 + i * .15); b.style.opacity = q; });
    K.swipe(boxes[0].hl, t, 15.4, 30.4, .45); K.swipe(boxes[1].hl, t, 18.6, 30.4, .45);
    fmRows.forEach((e, i) => rise(e, t, [15.4, 22.4, 25.8][i], 30.0));

    eq.forEach((e, i) => rise(e, t, 32.4 + i * .8, 41.4, 22));
    rise(rNote, t, 36.8, 41.4); rise(rCap, t, 38.6, 41.4);

    K.dealIn(f1040, t, 41.65, 1);
    K.swipe(depHl, t, 44.6, 56.6, .35);
    const kq = P(t, 45.4, 45.7, E.back); ck.style.opacity = kq; ck.style.transform = `scale(${.4 + .6 * kq})`;
    rise(dpNote, t, 50.4, 56.4);

    OPTS.forEach((s, i) => K.dealIn(s, t, 57.2 + i * .3, [-2, 2, 1.5, -1.5][i], { dx: 300, dy: 800 }));
    K.stampIn(dueStamp, t, 67.0);
    ffChecks.forEach((e, i) => K.checkIn(e, t, [59.6, 61.4, 63.2, 65.0][i], 72.4));
  });
})();
