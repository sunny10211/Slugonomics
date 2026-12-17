/* Renting 101 · Episode 2 · "Reading the lease, line by line" (2027 edition)
   Rules (checked Dec 2026, see the site's Sources page):
   Deposit returned within 21 days with an itemized statement (Civil Code 1950.5) · deposit capped at
   one month's rent for most landlords (AB 12) · 24 hours' written notice to enter except emergencies
   (Civil Code 1954) · a landlord must try to re-rent if a tenant leaves early (Civil Code 1951.2).
   The lease, names, address and amounts are fictional samples. */
(function () {
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = Object.assign({}, COMMON[lang], STR[lang]);
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;
  const K = Kit(S), { P, E, money, rise, lines, cue } = K;
  const D = 90; K.duration(D);
  const m0 = x => money(x, 0);

  /* ---------- cold open: stack of pages ---------- */
  const ST = { x: 300, y: 420 };
  const pages = [0, 1, 2, 3, 4].map(i => {
    const p = K.sheet(ST.x + i * 6, ST.y - i * 6, 700, 900, [-5, -3, -4, -2, -3][i]);
    if (i === 4) {
      K.txt(p, 56, 56, S.le_title, { font: '800 44px/1 var(--display)', color: 'var(--ink)' });
      K.txt(p, 56, 112, S.le_sub, { font: '500 20px/1.2 var(--sans)', color: 'var(--muted)' });
      for (let k = 0; k < 12; k++) K.bar(p, 56, 190 + k * 52, 420 + (k * 83 % 170), 12, 'var(--line)');
      K.txt(p, 56, 840, S.le_page, { font: '600 18px/1 var(--sans)', color: 'var(--muted)' });
    }
    return p;
  });
  const clip = K.txt(K.world, ST.x + 520, ST.y - 60, '', { width: '70px', height: '150px', border: '8px solid #8E9AA0', borderRadius: '36px', transform: 'rotate(8deg)' });

  /* ---------- the lease ---------- */
  const L = { x: 2300, y: 300, w: 1040 };
  const SEC_H = 236, TOP = 230;
  const lease = K.sheet(L.x, L.y, L.w, TOP + SEC_H * 9 + 60, .8, { accent: 'var(--ink)' });
  K.txt(lease, 60, 56, S.le_title, { font: '800 50px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em' });
  K.txt(lease, 60, 118, S.le_sub, { font: '500 21px/1.2 var(--sans)', color: 'var(--muted)' });
  K.stamp(lease, L.w - 230, 56, S.sample, 'var(--bark)', -6, 18, .85);
  K.rule(lease, 60, 180, L.w - 120, '3px solid var(--ink)');
  const secs = S.secs.map(([hd, body], i) => {
    const y0 = TOP + i * SEC_H;
    const hl = K.hl(lease, 40, y0 - 14, L.w - 80, SEC_H - 22, 'var(--slug)');
    K.txt(lease, 60, y0, `${i + 1}. ${hd}`, { font: '800 30px/1.1 var(--display)', color: 'var(--ink)', letterSpacing: '-.01em' });
    K.txt(lease, 60, y0 + 50, body, { font: '500 24px/1.42 var(--sans)', color: 'var(--text)', width: (L.w - 120) + 'px' });
    return { hl, y: y0 };
  });
  const js = lease.querySelector('.js');
  if (js) K.css(js, { backgroundImage: 'linear-gradient(rgba(164,67,42,.28), rgba(164,67,42,.28))', backgroundRepeat: 'no-repeat', backgroundSize: '0% 100%', borderRadius: '4px', fontWeight: 700, color: 'var(--ink)' });
  const secY = i => L.y + TOP + i * SEC_H + SEC_H / 2;

  /* ---------- sticky with questions ---------- */
  const NT = { x: 4700, y: 1900 };
  const sticky = K.txt(K.world, NT.x, NT.y, '', { width: '760px', height: '760px', background: 'linear-gradient(180deg,#FBE38A,#F4D35E)', boxShadow: '0 2px 2px rgba(0,0,0,.12), 0 20px 40px -12px rgba(16,37,31,.35)', transform: 'rotate(-2deg)', borderRadius: '4px' });
  K.txt(sticky, 56, 56, S.q_title, { font: '800 50px/1.05 var(--display)', color: '#2A2008', letterSpacing: '-.02em', width: '650px' });
  const qs = S.q_items.map((q, i) => K.txt(sticky, 56, 170 + i * 112, `<span style="font:800 34px/1 var(--display);color:var(--bark);margin-right:16px">${i + 1}</span>${q}`, { font: '600 28px/1.3 var(--sans)', color: '#2A2008', width: '650px', display: 'flex', alignItems: 'baseline' }));

  /* ---------- HUD ---------- */
  const c1 = K.col(120, 280, 860);
  const s1k = K.kick(c1, S.s1_kick), s1h = K.head(c1, S.s1_h, 92);
  const s1a = K.body(c1, S.s1_a, { fontSize: '44px', marginTop: '56px' }), s1b = K.body(c1, S.s1_b, { fontSize: '44px', marginTop: '10px', color: 'var(--bark)', fontWeight: 700 });

  const mkScene = (a, b, kick, h, steps, at) => {
    const sc = K.scene(a, b, { kick, h, size: 78, y: 200, w: 660 });
    const st = K.stack(sc.c, 46);
    const els = steps.map(([x, y]) => K.inStack(st, `<div style="font:800 34px/1.1 var(--display);color:var(--ink);letter-spacing:-.02em">${x}</div><div style="font:500 27px/1.38 var(--sans);color:var(--text);margin-top:12px">${y}</div>`, { width: '620px' }));
    K.on(t => els.forEach((e, i) => rise(e, t, at[i], i < at.length - 1 ? at[i + 1] : b, 20)));
  };
  const A1 = [15.0, 18.6, 22.2], A2 = [30.4, 34.4], A3 = [41.2, 44.8, 48.4];
  mkScene(13.1, 26.8, S.m_kick, S.m_h, S.m_steps, A1);
  mkScene(27.2, 38.2, S.tm_kick, S.tm_h, S.tm_steps, A2);
  mkScene(38.6, 52.4, S.lv_kick, S.lv_h, S.lv_steps, A3);
  K.scene(64.4, 79.6, { kick: S.q_kick, h: S.q_h, size: 80, y: 260, w: 760, body: S.q_body, bsize: 29, bodyAt: 1.4 });

  /* ---------- bands ---------- */
  K.titleBand(7.5, 12.7, { kick: S.t_kick, h: S.t_h, sub: S.t_sub, terms: S.t_terms, size: 140 });
  const jb = K.conceptBand(52.6, 64.2, { kick: S.j_kick, h: S.j_h, size: 84, y: 110 });
  const names = ['Alex', 'Sam', 'Jo', 'Kai'];
  const blocks = names.map((n, i) => {
    const b = K.BH(jb.root, 160 + i * 410, 440, `<div style="font:700 28px/1 var(--sans);color:var(--band-text)">${n}</div><div class="v" style="font:800 64px/1 var(--display);color:#fff;letter-spacing:-.03em;margin-top:16px">${m0(1050)}</div>`, { width: '380px', height: '190px', padding: '30px', borderRadius: '20px', background: 'var(--band-2)', boxSizing: 'border-box' });
    return b;
  });
  const jNote = K.BH(jb.root, 160, 690, '', { font: '500 32px/1.35 var(--sans)', color: 'var(--band-text)', width: '1560px' });
  const jCap = K.BH(jb.root, 160, 860, S.j_cap, { font: '600 30px/1.35 var(--sans)', color: 'var(--slug)', width: '1560px' });
  K.recapBand(80.0, { kick: S.o_kick, h: S.o_h, items: S.o_items, action: S.o_action, help: S.o_help, legal: S.o_legal });

  /* ---------- camera ---------- */
  const LX = L.x + L.w / 2 - 420;
  K.camera([
    { t: 0, x: ST.x + 350 - 380, y: ST.y + 440, z: .95 },
    { t: 7.6, x: ST.x + 350 - 350, y: ST.y + 440, z: 1.03 },
    { t: 7.61, x: LX, y: (secY(2) + secY(4)) / 2, z: .82, hold: 1 },
    { t: 26.6, x: LX + 10, y: (secY(2) + secY(4)) / 2 + 20, z: .86 },
    { t: 27.8, x: LX, y: (secY(1) + secY(8)) / 2, z: .48 },
    { t: 38.0, x: LX, y: (secY(1) + secY(8)) / 2, z: .5 },
    { t: 39.2, x: LX, y: secY(6), z: .82 },
    { t: 52.4, x: LX + 10, y: secY(6) + 10, z: .86 },
    { t: 52.9, x: LX + 10, y: secY(6) + 10, z: .86, hold: 1 },
    { t: 64.2, x: NT.x + 380 - 420, y: NT.y + 380, z: .95, hold: 1 },
    { t: 79.8, x: NT.x + 380 - 400, y: NT.y + 380, z: 1.0 },
  ]);
  K.scrims([[13.0, 52.6], [64.4, 80.0]], []);
  K.quiet([[52.6, 64.2]]);

  /* ---------- sound ---------- */
  cue(.6, 'paper', 1); cue(3.4, 'paper', .7);
  cue(15.0, 'marker', .7); cue(18.6, 'marker', .7); cue(22.2, 'marker', .7);
  cue(27.4, 'whoosh', .5); cue(30.4, 'marker', .7); cue(34.4, 'marker', .7);
  cue(38.8, 'whoosh', .5); cue(41.2, 'marker', .7); cue(44.8, 'marker', .7); cue(48.4, 'marker', .7);
  cue(55.0, 'pop', .5); cue(55.3, 'pop', .5); cue(55.6, 'pop', .5); cue(55.9, 'pop', .5); cue(58.0, 'whoosh', .5); cue(59.0, 'rise', .7);
  qs.forEach((_, i) => cue(66.0 + i * 1.1, 'pen', .5));

  /* ---------- animation ---------- */
  K.on(t => {
    pages.forEach((p, i) => K.dealIn(p, t, .2 + i * .12, [-5, -3, -4, -2, -3][i], { dy: 600 }));
    clip.style.opacity = P(t, 1.0, 1.3);
    rise(s1k, t, .4, 7.5); lines(s1h, t, .55, 7.5); rise(s1a, t, 3.2, 7.5); rise(s1b, t, 4.8, 7.5);

    K.dealIn(lease, t, 12.75, .8, { dy: 400 });
    [[2, A1[0]], [3, A1[1]], [4, A1[2]]].forEach(([k, a]) => K.swipe(secs[k].hl, t, a, 26.8, .35));
    [[1, A2[0]], [8, A2[1]]].forEach(([k, a]) => K.swipe(secs[k].hl, t, a, 38.2, .35));
    [[5, A3[0]], [6, A3[1]], [7, A3[2]]].forEach(([k, a]) => K.swipe(secs[k].hl, t, a, 52.6, .35));
    if (js) js.style.backgroundSize = `${P(t, 24.6, 25.3, E.out) * 100}% 100%`;

    blocks.forEach((b, i) => {
      rise(b, t, 54.9 + i * .3, 64.0, 20);
      if (i === 3) b.style.opacity = (1 - .75 * P(t, 58.0, 58.6)) * b.style.opacity;
      const v = b.querySelector('.v'); v.textContent = i === 3 ? (t > 58.3 ? m0(0) : m0(1050)) : m0(K.count(t, 59.0, 60.0, 1050, 1400));
      if (i < 3) v.style.color = t > 59.0 ? 'var(--slug)' : '#fff';
    });
    jNote.innerHTML = t < 58.0 ? S.j_n1 : S.j_n2; rise(jNote, t, 56.0, 64.0);
    rise(jCap, t, 60.6, 64.0);

    K.dealIn(sticky, t, 64.3, -2, { dy: 600, dx: 120, dr: 8 });
    qs.forEach((q, i) => rise(q, t, 66.0 + i * 1.1, 1e9, 14));
  });
})();
