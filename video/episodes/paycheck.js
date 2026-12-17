/* Money 101 · Episode 3 · "Your first paycheck" (2027 edition)
   Figures (checked Dec 2026, see the site's Sources page):
   CA minimum wage $17.40 from Jan 1 2027 · Social Security 6.2% · Medicare 1.45%
   CA SDI 1.4% in 2027 (UC does not participate) · 2027 federal standard deduction $16,600
   UC student FICA exemption at 6+ units · tips deduction up to $25,000, 2025-2028. */
(function () {
  const { P, E, mix, env, camAt, grain, money, h, css, rise, lines, splitLines, cue } = V;
  const lang = new URLSearchParams(location.search).get('lang') || 'en';
  const S = STR[lang];
  document.documentElement.lang = { zh: 'zh-CN' }[lang] || lang;

  /* ---------- numbers ---------- */
  const HRS = 30, RATE = 17.40, GROSS = +(HRS * RATE).toFixed(2);
  const SS = +(GROSS * .062).toFixed(2), MED = +(GROSS * .0145).toFixed(2), SDI = +(GROSS * .014).toFixed(2);
  const DED = +(SS + MED + SDI).toFixed(2), NET = +(GROSS - DED).toFixed(2);
  const ANNUAL = GROSS * 26, STD = 16600;
  const SHIFTS = [['3:00 PM', '7:00 PM', 4], ['2:00 PM', '7:00 PM', 5], ['2:00 PM', '7:00 PM', 5], ['10:00 AM', '2:00 PM', 4], ['1:00 PM', '7:00 PM', 6], ['1:00 PM', '7:00 PM', 6]];
  const n2 = x => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const DUR = 100;
  window.EP = { duration: DUR, fps: 30 };

  /* ---------- scaffolding ---------- */
  const G = grain();
  const frame = document.getElementById('frame');
  const desk = h('div', '', null, frame); desk.id = 'desk';
  const world = h('div', '', null, frame); world.id = 'world';
  h('div', 'grain', null, frame).style.background = `url(${G})`;
  h('div', '', null, frame).id = 'vignette';
  const scrimL = h('div', '', null, frame), scrimR = h('div', '', null, frame);
  css(scrimL, { position: 'absolute', left: 0, top: 0, bottom: 0, width: '1100px', background: 'linear-gradient(90deg, rgba(237,241,238,.96) 0%, rgba(237,241,238,.9) 45%, rgba(237,241,238,0) 100%)', opacity: 0 });
  css(scrimR, { position: 'absolute', right: 0, top: 0, bottom: 0, width: '900px', background: 'linear-gradient(270deg, rgba(237,241,238,.97) 0%, rgba(237,241,238,.92) 55%, rgba(237,241,238,0) 100%)', opacity: 0 });
  const hud = h('div', '', null, frame); hud.id = 'hud';
  const bug = h('div', '', `<i></i>Slugonomics<small>${S.bug}</small>`, frame); bug.id = 'bug';
  const prog = h('div', '', null, frame); prog.id = 'progress';
  const at = (el, x, y, w, hh) => css(el, { position: 'absolute', left: x + 'px', top: y + 'px', width: w ? w + 'px' : '', height: hh ? hh + 'px' : '' });
  const sheet = (x, y, w, hh, r = 0) => { const s = h('div', 'sheet', null, world); at(s, x, y, w, hh); s.style.transform = `rotate(${r}deg)`; h('div', 'grain', null, s).style.background = `url(${G})`; return s; };
  const txt = (parent, x, y, html, style = {}) => { const e = h('div', '', html, parent); at(e, x, y); css(e, style); return e; };

  /* ---------- phone ---------- */
  const PH = { x: 240, y: 480, w: 430, hh: 880 };
  const phone = h('div', '', null, world); at(phone, PH.x, PH.y, PH.w, PH.hh);
  css(phone, { borderRadius: '68px', background: '#000', padding: '16px', transform: 'rotate(-5deg)',
    boxShadow: '0 2px 2px rgba(0,0,0,.25), 0 20px 40px rgba(16,37,31,.25), 0 60px 90px -20px rgba(16,37,31,.35)' });
  const scr = h('div', '', null, phone);
  css(scr, { position: 'relative', width: '100%', height: '100%', borderRadius: '54px', overflow: 'hidden',
    background: 'radial-gradient(120% 70% at 80% 0%, #2B6F92 0%, var(--sea) 35%, var(--band) 100%)' });
  h('div', '', null, scr).style.cssText = 'position:absolute;left:50%;top:14px;width:118px;height:34px;margin-left:-59px;border-radius:20px;background:#000';
  txt(scr, 0, 120, S.ph_date, { width: '100%', textAlign: 'center', color: 'rgba(255,255,255,.85)', font: '600 24px/1 var(--sans)' });
  txt(scr, 0, 150, '8:02', { width: '100%', textAlign: 'center', color: '#fff', font: '300 148px/1 var(--display)', letterSpacing: '-.04em' });
  const note = h('div', '', `<div style="display:flex;align-items:center;gap:12px;font:600 17px/1 var(--sans);color:var(--muted);letter-spacing:.02em">
      <span style="width:40px;height:40px;border-radius:10px;background:var(--slug);color:var(--slug-ink);display:grid;place-items:center;font:800 24px/1 var(--display)">$</span>
      <span style="flex:1">${S.ph_app.toUpperCase()}</span><span>${S.ph_now}</span></div>
      <div style="font:700 22px/1.25 var(--sans);color:var(--ink);margin-top:14px">${S.ph_t}</div>
      <div style="font:500 21px/1.3 var(--sans);color:var(--text);margin-top:4px">${S.ph_b}</div>`, scr);
  css(note, { position: 'absolute', left: '18px', right: '18px', top: '360px', padding: '18px 20px 20px', borderRadius: '28px',
    background: 'rgba(255,255,255,.88)', boxShadow: '0 10px 30px rgba(0,0,0,.25)' });
  h('div', '', null, scr).style.cssText = 'position:absolute;left:50%;bottom:14px;width:150px;height:6px;margin-left:-75px;border-radius:3px;background:rgba(255,255,255,.75)';

  /* ---------- day-one forms ---------- */
  const FPOS = [[1880, 470, -4], [2230, 540, 3], [2580, 470, -2], [2930, 560, 4]];
  const forms = S.forms.map(([code, title, sub], i) => {
    const [x, y, r] = FPOS[i];
    const s = sheet(x, y, 600, 780, r);
    txt(s, 40, 36, `<div style="font:800 46px/1 var(--display);color:var(--ink);letter-spacing:-.02em">${code}</div>`);
    txt(s, 40, 96, title, { width: '520px', font: '600 21px/1.25 var(--sans)', color: 'var(--text)' });
    txt(s, 40, 128 + (title.length > 38 ? 26 : 0), sub, { font: '500 17px/1 var(--sans)', color: 'var(--muted)' });
    h('div', '', null, s).style.cssText = 'position:absolute;left:40px;right:40px;top:180px;border-top:3px solid var(--ink)';
    const steps = i === 0 ? S.w4_steps : null;
    for (let k = 0; k < 5; k++) {
      const y0 = 205 + k * 108;
      if (steps) txt(s, 40, y0, steps[k], { font: '700 18px/1 var(--sans)', color: 'var(--ink)' });
      else h('div', '', null, s).style.cssText = `position:absolute;left:40px;top:${y0 + 2}px;width:${180 + (k * 53 % 120)}px;height:13px;border-radius:3px;background:var(--line)`;
      for (let j = 0; j < 2; j++) h('div', '', null, s).style.cssText = `position:absolute;left:${40 + j * 262}px;top:${y0 + 34}px;width:${j ? 258 : 250}px;height:50px;border:1.5px solid var(--line);border-radius:3px`;
    }
    const st = txt(s, 400, 30, S.sample, { font: '800 18px/1 var(--sans)', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--bark)', border: '2.5px solid var(--bark)', padding: '8px 12px', borderRadius: '4px', transform: 'rotate(-6deg)', opacity: .8 });
    return s;
  });
  /* W-4 call-outs: Step 1 and Step 5 */
  const w4hl = [0, 4].map(k => { const e = h('div', '', null, forms[0]); css(e, { position: 'absolute', left: '28px', top: (195 + k * 108) + 'px', width: '544px', height: '102px', border: '4px solid var(--slug)', borderRadius: '8px', background: 'rgba(244,194,27,.12)' }); return e; });

  /* ---------- timesheet ---------- */
  const TS = { x: 4700, y: 480, w: 660, hh: 900 };
  const ts = sheet(TS.x, TS.y, TS.w, TS.hh, 2);
  ts.style.background = 'var(--surface)';
  h('div', '', null, ts).style.cssText = 'position:absolute;left:0;right:0;top:0;height:12px;background:var(--sea)';
  txt(ts, 48, 52, S.ts_h, { font: '800 44px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em' });
  txt(ts, 48, 108, S.ts_sub, { font: '600 20px/1 var(--sans)', color: 'var(--text)' });
  txt(ts, 48, 138, S.ts_per, { font: '500 18px/1 var(--sans)', color: 'var(--muted)' });
  const TSX = [48, 250, 400, 612];
  S.ts_cols.forEach((c, i) => txt(ts, TSX[i], 200, c, { font: '700 15px/1 var(--sans)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--muted)', transform: i === 3 ? 'translateX(-100%)' : '' }));
  h('div', '', null, ts).style.cssText = 'position:absolute;left:48px;right:48px;top:228px;border-top:2px solid var(--ink)';
  const tsRows = SHIFTS.map(([a, b, hr], i) => {
    const row = h('div', '', null, ts); at(row, 0, 246 + i * 72, TS.w, 60);
    txt(row, TSX[0], 18, S.ts_days[i], { font: '600 24px/1 var(--sans)', color: 'var(--ink)' });
    txt(row, TSX[1], 20, a, { font: '500 22px/1 var(--sans)', color: 'var(--text)' });
    txt(row, TSX[2], 20, b, { font: '500 22px/1 var(--sans)', color: 'var(--text)' });
    txt(row, TSX[3], 16, hr.toFixed(1), { font: '700 28px/1 var(--display)', color: 'var(--ink)', transform: 'translateX(-100%)' });
    h('div', '', null, row).style.cssText = 'position:absolute;left:48px;right:48px;bottom:-6px;border-top:1px dashed var(--line)';
    return row;
  });
  h('div', '', null, ts).style.cssText = 'position:absolute;left:48px;right:48px;top:700px;border-top:3px solid var(--ink)';
  txt(ts, 48, 735, S.ts_total, { font: '700 24px/1 var(--sans)', color: 'var(--ink)' });
  const tsTot = txt(ts, 612, 716, '0.0', { font: '800 64px/1 var(--display)', color: 'var(--ink)', transform: 'translateX(-100%)', letterSpacing: '-.03em' });
  const tsSig = h('div', '', null, ts); tsSig.style.cssText = 'position:absolute;left:48px;top:830px;width:230px;border-top:1.5px solid var(--muted)';

  /* ---------- pay stubs ---------- */
  const STUB = { w: 980, hh: 1240 };
  const ROW = { reg: 365, gross: 430, ss: 565, med: 623, sdi: 681, fed: 739, ca: 797, tot: 862, net: 950 };
  function makeStub(x, y, r, employer, campus) {
    const s = sheet(x, y, STUB.w, STUB.hh, r);
    h('div', '', null, s).style.cssText = `position:absolute;left:0;right:0;top:0;height:12px;background:${campus ? 'var(--good)' : 'var(--sea)'}`;
    txt(s, 64, 58, employer, { font: '800 40px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.02em' });
    txt(s, 64, 110, 'Santa Cruz, CA', { font: '500 19px/1 var(--sans)', color: 'var(--muted)' });
    txt(s, 916, 66, S.st_title, { font: '700 17px/1 var(--sans)', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--muted)', transform: 'translateX(-100%)', whiteSpace: 'nowrap' });
    txt(s, 916, 104, S.sample, { font: '800 18px/1 var(--sans)', letterSpacing: '.18em', textTransform: 'uppercase', color: 'var(--bark)', border: '2.5px solid var(--bark)', padding: '7px 12px', borderRadius: '4px', transform: 'translateX(-100%) rotate(-6deg)', opacity: .85 });
    h('div', '', null, s).style.cssText = 'position:absolute;left:64px;right:64px;top:178px;border-top:1.5px solid var(--line)';
    [[S.st_emp, S.st_name, 64], [S.st_per, S.st_pv, 380], [S.st_date, S.st_dv, 690]].forEach(([l, v, xx]) => {
      txt(s, xx, 204, l, { font: '700 14px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)' });
      txt(s, xx, 230, v, { font: '600 24px/1 var(--sans)', color: 'var(--ink)' });
    });
    const hl = {};
    const mkHL = (k, top) => { const e = h('div', '', null, s); css(e, { position: 'absolute', left: '48px', top: (top - 4) + 'px', width: '884px', height: '56px', background: 'var(--slug)', opacity: .5, mixBlendMode: 'multiply', transformOrigin: '0 50%', transform: 'scaleX(0)', borderRadius: '3px' }); hl[k] = e; };
    ['reg', 'ss', 'med', 'sdi', 'fed', 'ca'].forEach(k => mkHL(k, ROW[k]));
    const head = (y0, cols, xs) => {
      cols.forEach((c, i) => txt(s, xs[i], y0, c, { font: '700 14px/1 var(--sans)', letterSpacing: '.13em', textTransform: 'uppercase', color: 'var(--muted)', transform: i ? 'translateX(-100%)' : '', whiteSpace: 'nowrap' }));
      h('div', '', null, s).style.cssText = `position:absolute;left:64px;right:64px;top:${y0 + 30}px;border-top:2px solid var(--ink)`;
    };
    const cell = (y0, xs, vals, bold) => vals.forEach((v, i) => v != null && txt(s, xs[i], y0 + 14, v, { font: `${bold ? 700 : (i ? 500 : 600)} 24px/1 var(--sans)`, color: i && !bold ? 'var(--text)' : 'var(--ink)', transform: i ? 'translateX(-100%)' : '', whiteSpace: 'nowrap' }));
    const EX = [64, 520, 650, 790, 916], DX = [64, 560, 790, 916];
    head(320, S.st_ecols, EX);
    cell(ROW.reg, EX, [S.st_reg, HRS.toFixed(2), n2(RATE), n2(GROSS), n2(GROSS)]);
    h('div', '', null, s).style.cssText = `position:absolute;left:64px;right:64px;top:${ROW.gross}px;border-top:1.5px solid var(--line)`;
    cell(ROW.gross + 4, EX, [S.st_gross, null, null, n2(GROSS), n2(GROSS)], true);
    head(520, S.st_dcols, DX);
    const d = campus ? [0, 0, 0] : [SS, MED, SDI];
    [['ss', S.st_ss, '6.2%', d[0]], ['med', S.st_med, '1.45%', d[1]], ['sdi', S.st_sdi, '1.4%', d[2]], ['fed', S.st_fed, '', 0], ['ca', S.st_ca, '', 0]]
      .forEach(([k, l, rt, v]) => {
        cell(ROW[k], DX, [l, campus && rt ? '—' : rt, (v ? '−' : '') + n2(v), (v ? '−' : '') + n2(v)]);
        h('div', '', null, s).style.cssText = `position:absolute;left:64px;right:64px;top:${ROW[k] + 54}px;border-top:1px dashed var(--line)`;
      });
    const td = campus ? 0 : DED, net = GROSS - td;
    cell(ROW.tot, DX, [S.st_tot, null, (td ? '−' : '') + n2(td), (td ? '−' : '') + n2(td)], true);
    const nb = h('div', '', null, s); css(nb, { position: 'absolute', left: '48px', right: '48px', top: ROW.net + 'px', height: '140px', background: 'var(--good-bg)', borderRadius: '10px' });
    txt(nb, 28, 30, S.st_net, { font: '700 30px/1 var(--sans)', color: 'var(--good)' });
    txt(nb, 28, 76, S.st_dep, { font: '500 19px/1 var(--sans)', color: 'var(--muted)' });
    txt(nb, 856, 30, money(net), { font: '800 76px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.03em', transform: 'translateX(-100%)' });
    txt(s, 64, 1150, S.st_keep, { font: '500 18px/1 var(--sans)', color: 'var(--muted)' });
    /* pen circle around net pay */
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 980 1240'); css(svg, { position: 'absolute', inset: 0, width: '980px', height: '1240px', overflow: 'visible' });
    const circ = document.createElementNS(ns, 'path');
    circ.setAttribute('d', 'M 900 1000 C 880 930, 560 925, 520 990 C 480 1060, 560 1110, 720 1112 C 880 1114, 950 1060, 905 990');
    css(circ, { fill: 'none', stroke: 'var(--bark)', strokeWidth: '6', strokeLinecap: 'round' });
    svg.appendChild(circ); s.appendChild(svg);
    const L = circ.getTotalLength ? 1400 : 1400; circ.style.strokeDasharray = L;
    /* exempt stamps (campus only) */
    const stamps = campus ? [[S.st_exempt, ROW.ss + 26], [S.st_notuc, ROW.sdi + 4]].map(([w, top]) => {
      const e = txt(s, 470, top, w, { font: '800 30px/1 var(--display)', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--good)', border: '4px solid var(--good)', padding: '8px 18px', borderRadius: '6px', background: 'rgba(221,239,228,.85)' });
      return e;
    }) : [];
    return { s, hl, circ, L, stamps };
  }
  const CAFE = { x: 1900, y: 1900 }, CAMP = { x: 3050, y: 1900 };
  const cafe = makeStub(CAFE.x, CAFE.y, -1.2, S.cafe, false);
  const camp = makeStub(CAMP.x, CAMP.y, 1.5, S.campus, true);

  /* ---------- HUD (screen space) ----------
     Each scene's text is one flex column, so longer translations push
     content down instead of overlapping it. */
  const col = (x, y, w, parent = hud) => { const e = h('div', '', null, parent); css(e, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }); return e; };
  const F = (parent, html, style = {}, cls = '') => { const e = h('div', cls, html, parent); css(e, style); return e; };
  const K = (p, s) => F(p, `<b></b>${s}`, {}, 'kick');
  const HL = (p, arr, size, mt = 18) => F(p, splitLines(arr), { fontSize: size + 'px', marginTop: mt + 'px', alignSelf: 'stretch' }, 'hl');
  const B = (p, s, style = {}) => F(p, s, style, 'body');
  const stack = (p, mt) => F(p, '', { display: 'grid', marginTop: mt + 'px', alignSelf: 'stretch' });
  const inStack = (st, html, style = {}, cls = '') => F(st, html, Object.assign({ gridArea: '1 / 1' }, style), cls);

  // S1
  const c1 = col(120, 290, 820);
  const s1k = K(c1, S.s1_kick), s1h = HL(c1, S.s1_h, 92);
  const s1a = B(c1, S.s1_a, { fontSize: '44px', marginTop: '56px' }), s1b = B(c1, S.s1_b, { fontSize: '44px', marginTop: '8px' }), s1c = B(c1, S.s1_c, { fontSize: '44px', marginTop: '26px', color: 'var(--bark)', fontWeight: 700 });

  // bands
  const band = h('div', 'band', null, frame); h('div', 'grain', null, band).style.background = `url(${G})`;
  const bandIn = (t, a, b, dur = .55) => { const i = P(t, a, a + dur, E.inOut), o = P(t, b - dur, b, E.inOut); return [i, o]; };
  const tb = h('div', '', null, band); css(tb, { position: 'absolute', inset: 0 });
  const BH = (parent, x, y, html, style) => { const e = h('div', '', html, parent); at(e, x, y); css(e, style || {}); return e; };
  const tK = BH(tb, 160, 330, `<b></b>${S.t_kick}`); tK.className = 'kick';
  const tH = BH(tb, 152, 380, splitLines(S.t_h), { fontSize: '190px', width: '1600px' }); tH.className = 'hl';
  const tBar = BH(tb, 160, 800, '', { height: '10px', width: '520px', background: 'var(--slug)', transformOrigin: '0 50%' });
  const tSub = BH(tb, 160, 840, S.t_sub, { font: '500 36px/1.3 var(--sans)', color: 'var(--band-text)' });

  // why-$0 band
  const wb = h('div', '', null, band); css(wb, { position: 'absolute', inset: 0 });
  const wK = BH(wb, 160, 170, `<b></b>${S.w_kick}`); wK.className = 'kick';
  const wH = BH(wb, 152, 220, splitLines(S.w_h), { fontSize: '96px', width: '1600px' }); wH.className = 'hl';
  const wCalcL = BH(wb, 160, 500, S.w_calc, { font: '500 34px/1 var(--sans)', color: 'var(--band-muted)' });
  const wCalc = BH(wb, 160, 548, '', { font: '800 120px/1 var(--display)', color: '#fff', letterSpacing: '-.03em' });
  const TR = { x: 160, y: 740, w: 1600 }, SCALE = 20000;
  const wTrack = BH(wb, TR.x, TR.y, '', { width: TR.w + 'px', height: '28px', borderRadius: '14px', background: 'var(--band-2)' });
  const wFill = BH(wb, TR.x, TR.y, '', { width: TR.w * ANNUAL / SCALE + 'px', height: '28px', borderRadius: '14px', background: 'var(--slug)', transformOrigin: '0 50%' });
  const wMark = BH(wb, TR.x + TR.w * STD / SCALE - 2, TR.y - 40, '', { width: '4px', height: '108px', background: '#fff', transformOrigin: '50% 100%' });
  const wMarkL = BH(wb, TR.x + TR.w * STD / SCALE - 14, TR.y - 116, `<div style="font:600 22px/1.2 var(--sans);color:var(--band-muted);text-align:right">${S.w_line}</div><div style="font:800 40px/1.1 var(--display);color:#fff;text-align:right">${money(STD, 0)}</div>`, { transform: 'translateX(-100%)', whiteSpace: 'nowrap' });
  const wCap = BH(wb, 160, 830, S.w_cap, { font: '500 34px/1.35 var(--sans)', color: 'var(--band-text)', width: '1450px' });
  const wMore = BH(wb, 160, 960, S.w_more, { font: '500 24px/1.3 var(--sans)', color: 'var(--band-muted)', width: '1450px' });

  // outro band
  const ob = h('div', '', null, band); css(ob, { position: 'absolute', inset: 0 });
  const oc = col(160, 170, 1600, ob);
  const oK = K(oc, S.o_kick), oH = HL(oc, S.o_h, 140);
  const orow = F(oc, '', { display: 'flex', gap: '70px', marginTop: '56px' });
  const oItems = S.o_items.map((x, i) => F(orow, `<div style="font:800 54px/1 var(--display);color:var(--slug);letter-spacing:-.02em">0${i + 1}</div><div style="font:500 29px/1.3 var(--sans);color:var(--band-text);margin-top:16px">${x}</div>`, { width: '480px' }));
  const oCta = F(oc, `${S.o_cta} <span style="color:var(--slug)">→</span>`, { font: '700 28px/1 var(--sans)', color: '#fff', padding: '20px 30px', borderRadius: '999px', border: '2px solid rgba(255,255,255,.25)', marginTop: '56px' });
  const oLegal = BH(ob, 160, 990, S.o_legal, { font: '500 19px/1.3 var(--sans)', color: 'var(--band-muted)', width: '1340px' });
  const oBrand = BH(ob, 0, 990, 'Slugonomics', { left: 'auto', right: '160px', font: '800 26px/1 var(--display)', color: '#fff', letterSpacing: '-.03em' });

  // S3 forms
  const c3 = col(120, 220, 640);
  const fK = K(c3, S.f_kick), fH = HL(c3, S.f_h, 70);
  const st3 = stack(c3, 48);
  const fList = inStack(st3, '', { display: 'flex', flexDirection: 'column', gap: '22px' });
  const fRows = S.f_rows.map(([a, b]) => F(fList, `<div style="font:800 30px/1 var(--display);color:var(--ink)">${a}</div><div style="font:500 22px/1.25 var(--sans);color:var(--muted);margin-top:6px">${b}</div>`, { width: '560px', paddingLeft: '22px', borderLeft: '4px solid var(--slug)' }));
  const fTip = inStack(st3, S.f_tip, { fontSize: '38px', lineHeight: '1.3', color: 'var(--ink)', width: '600px', alignSelf: 'start' }, 'body');

  // S4 gross
  const c4 = col(120, 290, 900);
  const gK = K(c4, S.g_kick), gH = HL(c4, S.g_h, 104);
  const gEq = F(c4, '', { font: '800 76px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.03em', whiteSpace: 'nowrap', marginTop: '70px' });
  gEq.innerHTML = `<span class="e1">${HRS} h</span> <span class="e2" style="color:var(--muted);font-weight:500">×</span> <span class="e3">$${n2(RATE)}</span> <span class="e4" style="color:var(--muted);font-weight:500">=</span> <span class="e5 mark">$522.00</span>`;
  const gEqParts = [...gEq.querySelectorAll('span')]; gEqParts.forEach(e => e.style.display = 'inline-block');
  const gNote = B(c4, S.g_note, { fontSize: '24px', color: 'var(--muted)', marginTop: '22px' });

  // S5 deductions (right column)
  const c5 = col(1330, 160, 560);
  const dK = K(c5, S.d_kick), dH = HL(c5, S.d_h, 70);
  const dLeftL = F(c5, S.d_left, { font: '700 18px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--muted)', marginTop: '46px' });
  const dLeft = F(c5, '', { font: '800 124px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.04em', marginTop: '10px', marginLeft: '-4px' });
  const dTrack = F(c5, '', { position: 'relative', width: '520px', height: '18px', borderRadius: '9px', background: 'var(--bad-bg)', marginTop: '14px' });
  const dFill = F(dTrack, '', { position: 'absolute', inset: 0, borderRadius: '9px', background: 'var(--good)', transformOrigin: '0 50%' });
  const st5 = stack(c5, 44);
  const dSteps = S.d_steps.map(([a, b]) => inStack(st5, `<div style="font:800 36px/1.1 var(--display);color:var(--ink);letter-spacing:-.02em">${a}</div><div style="font:500 28px/1.35 var(--sans);color:var(--text);margin-top:12px">${b}</div>`, { width: '540px' }));

  // S7 campus
  const c7 = col(110, 190, 520);
  const cK = K(c7, S.c_kick); cK.style.lineHeight = '1.3';
  const cH = HL(c7, S.c_h, 72);
  const cBody = B(c7, S.c_body, { fontSize: '27px', marginTop: '34px' });
  const cYear = F(c7, `<div style="font:800 96px/1 var(--display);color:var(--good);letter-spacing:-.03em">+${money(DED * 26, 0)}</div><div style="font:600 26px/1.2 var(--sans);color:var(--muted);margin-top:8px">${S.c_year}</div>`, { marginTop: '44px' });

  // S8 checklist
  const c8 = col(120, 200, 860);
  const kK = K(c8, S.k_kick), kH = HL(c8, S.k_h, 80);
  const kList = F(c8, '', { display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '44px' });
  const kItems = S.k_items.map(x => F(kList, `<span class="ck" style="display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--good);color:#fff;font:800 24px/1 var(--sans);margin-right:20px;flex:none">✓</span><span style="font:600 32px/1.2 var(--sans);color:var(--ink)">${x}</span>`, { width: '840px', display: 'flex', alignItems: 'center' }));
  const kTip = F(c8, `<div style="font:800 30px/1 var(--display);color:var(--slug)">${S.k_tip_h}</div><div style="font:500 24px/1.35 var(--sans);color:var(--band-text);margin-top:10px">${S.k_tip}</div>`, { width: '820px', padding: '26px 30px', borderRadius: '16px', background: 'var(--band)', boxShadow: 'var(--shadow)', marginTop: '40px' });

  /* ---------- camera ---------- */
  const PHC = { x: PH.x + PH.w / 2, y: PH.y + PH.hh / 2 };
  const cafeC = { x: CAFE.x + 490, y: CAFE.y + 620 };
  const CAM = [
    { t: 0, x: PHC.x - 330, y: PHC.y - 10, z: 1.0, r: 0 },
    { t: 7.6, x: PHC.x - 300, y: PHC.y - 10, z: 1.1, r: 0 },
    { t: 7.61, x: 2090, y: 900, z: .8, r: 0, hold: 1 },
    { t: 18.8, x: 2130, y: 910, z: .83, r: 0 },
    { t: 20.2, x: 1990, y: 850, z: 1.32, r: -1 },
    { t: 21.6, x: 2010, y: 860, z: 1.36, r: -1 },
    { t: 22.8, x: TS.x + 330 - 330, y: TS.y + 450, z: 1.0, r: 0 },
    { t: 32.4, x: TS.x + 330 - 350, y: TS.y + 460, z: 1.04, r: 0 },
    { t: 34.0, x: cafeC.x + 470, y: cafeC.y, z: .66, r: 0 },
    { t: 36.4, x: CAFE.x + 740, y: CAFE.y + 690, z: 1.12, r: 0 },
    { t: 55.6, x: CAFE.x + 740, y: CAFE.y + 760, z: 1.16, r: 0 },
    { t: 55.61, x: 2380, y: 2540, z: .55, r: 0, hold: 1 },
    { t: 78.6, x: 2395, y: 2530, z: .56, r: 0 },
    { t: 80.4, x: cafeC.x - 560, y: cafeC.y, z: .74, r: 0 },
    { t: 92, x: cafeC.x - 580, y: cafeC.y, z: .77, r: 0 },
  ];

  /* ---------- sound cues ---------- */
  cue(1.15, 'ding', 1);
  [7.5, 55.9, 91.9].forEach(t => cue(t, 'whoosh', .8));
  [11.0, 64.4].forEach(t => cue(t, 'whoosh', .6));
  [0, 1, 2, 3].forEach(i => cue(10.85 + i * 1.3, 'paper', .9));
  cue(19.7, 'marker', .6);
  cue(21.8, 'whoosh', .5);
  SHIFTS.forEach((_, i) => cue(23.4 + i * .42, 'tick', .7));
  cue(28.2, 'pop', .6); cue(29.0, 'pop', .6); cue(29.8, 'chime', .7);
  cue(33.2, 'whoosh', .5);
  [36.8, 40.8, 44.8, 48.8].forEach(t => cue(t, 'marker', .7));
  cue(52.6, 'pen', .8);
  cue(58.6, 'rise', .7); cue(59.7, 'tick', .8);
  [67.6, 68.3].forEach(t => cue(t, 'stamp', 1));
  cue(70.0, 'marker', .6); cue(73.4, 'chime', .8);
  cue(78.8, 'whoosh', .5);
  [81.0, 82.3, 83.6, 84.9].forEach(t => cue(t, 'check', .8));
  cue(86.6, 'pop', .6);
  cue(95.6, 'chime', .8);

  /* ---------- seek ---------- */
  const show = (el, v) => { el.style.opacity = v; };
  const countUp = (t, a, b, from, to) => mix(from, to, P(t, a, b, E.out));

  window.seek = function (t) {
    const c = camAt(CAM, t);
    const drift = Math.sin(t * .35) * 6;
    world.style.transform = `translate(960px,540px) rotate(${c.r}deg) scale(${c.z}) translate(${-c.x - drift}px,${-c.y}px)`;
    prog.style.width = (t / DUR * 100) + '%';
    scrimL.style.opacity = Math.max(env(t, 11.2, 19.4, .6, .4), env(t, 22.6, 33.4, .6, .5), env(t, 79.0, 92, .8, .3)) * .9;
    scrimR.style.opacity = env(t, 34.0, 56, .8, .3);

    /* bands: title 7.5-11.1, why 55.9-64.6, outro 91.9-end */
    const segs = [[7.5, 11.1, tb], [55.9, 64.6, wb], [91.9, 1e9, ob]];
    let cover = 0, active = null;
    for (const [a, b, el] of segs) {
      const [i, o] = bandIn(t, a, b);
      if (t >= a && t < b) { active = el; cover = i * (1 - o); band.style.clipPath = o > 0 ? `inset(0 0 ${o * 100}% 0)` : `inset(${(1 - i) * 100}% 0 0 0)`; }
      el.style.display = t >= a && t < b ? 'block' : 'none';
    }
    band.style.display = active ? 'block' : 'none';
    bug.style.opacity = ((1 - cover) * (1 - env(t, 34.2, 56, .5, .4))).toFixed(3);
    if (t > 99.2) band.style.opacity = 1 - P(t, 99.2, 100, E.inOut) * .0; // hold on last card

    /* S1 phone */
    const n = P(t, 1.1, 1.75, E.back);
    note.style.transform = `translateY(${(1 - n) * -140}px) scale(${.9 + .1 * n})`; note.style.opacity = P(t, 1.1, 1.4);
    rise(s1k, t, .3, 7.5); lines(s1h, t, .45, 7.5); rise(s1a, t, 2.6, 7.5); rise(s1b, t, 3.9, 7.5); rise(s1c, t, 5.3, 7.5);

    /* title */
    rise(tK, t, 7.9, 10.9); lines(tH, t, 8.0, 10.95, .12);
    tBar.style.transform = `scaleX(${P(t, 8.6, 9.6, E.out5) * (1 - P(t, 10.6, 11, E.inOut))})`; rise(tSub, t, 8.9, 10.9);

    /* forms deal in */
    forms.forEach((f, i) => {
      const a = 10.75 + i * 1.3, k = P(t, a, a + .9, E.out5);
      const r = FPOS[i][2];
      f.style.transform = `translate(${(1 - k) * 260}px, ${(1 - k) * 900}px) rotate(${r + (1 - k) * 14}deg)`;
      f.style.opacity = k > 0 ? 1 : 0;
    });
    rise(fK, t, 10.9, 19.2); lines(fH, t, 11.0, 19.2);
    fRows.forEach((e, i) => rise(e, t, 11.2 + i * 1.3, 19.2));
    w4hl.forEach((e, i) => { const k = P(t, 19.9 + i * .5, 20.5 + i * .5, E.out5); e.style.opacity = k * (1 - P(t, 22, 22.4)); e.style.transform = `scale(${.96 + .04 * k})`; });
    rise(fTip, t, 20.1, 22.2);

    /* timesheet */
    tsRows.forEach((r, i) => { const k = P(t, 23.3 + i * .42, 23.8 + i * .42, E.out5); r.style.opacity = k; r.style.transform = `translateX(${(1 - k) * -24}px)`; });
    tsTot.textContent = countUp(t, 23.3, 26.0, 0, HRS).toFixed(1);
    rise(gK, t, 22.9, 33.2); lines(gH, t, 23.0, 33.2);
    gEqParts.forEach((e, i) => { const a = 27.6 + i * .4; const k = P(t, a, a + .6, E.out5); e.style.opacity = k * (1 - P(t, 32.8, 33.2)); e.style.transform = `translateY(${(1 - k) * 30}px)`; });
    gEqParts[4].textContent = money(countUp(t, 29.2, 30.4, 0, GROSS));
    rise(gNote, t, 30.4, 33.2);

    /* deductions */
    const steps = [36.8, 40.8, 44.8, 48.8, 52.4];
    ['reg', 'ss', 'med', 'sdi'].forEach((k, i) => { const a = i ? steps[i - 1] : 35.6; cafe.hl[k].style.transform = `scaleX(${P(t, a, a + .55, E.out)})`; cafe.hl[k].style.opacity = .5 * (1 - P(t, 55.6, 56)); });
    ['fed', 'ca'].forEach(k => { cafe.hl[k].style.transform = `scaleX(${P(t, 48.8, 49.35, E.out)})`; cafe.hl[k].style.opacity = .3 * (1 - P(t, 55.6, 56)); });
    cafe.circ.style.strokeDashoffset = cafe.L * (1 - P(t, 52.6, 53.6, E.inOut));
    rise(dK, t, 34.4, 55.8); lines(dH, t, 34.5, 55.8);
    rise(dLeftL, t, 35.6, 55.8); rise(dLeft, t, 35.7, 55.8); rise(dTrack, t, 35.8, 55.8); rise(dFill, t, 35.8, 55.8);
    let left = GROSS; const cuts = [SS, MED, SDI];
    cuts.forEach((cv, i) => left -= cv * P(t, steps[i] + .2, steps[i] + 1.2, E.out));
    dLeft.textContent = money(left);
    dFill.style.transform = `translate(0,0) scaleX(${left / GROSS})`;
    dSteps.forEach((e, i) => rise(e, t, steps[i], i < 4 ? steps[i + 1] : 55.8, 20));
    dLeft.style.color = t > 52.4 ? 'var(--good)' : 'var(--ink)';

    /* why $0 */
    rise(wK, t, 56.3, 64.3); lines(wH, t, 56.4, 64.3);
    rise(wCalcL, t, 57.6, 64.3); rise(wCalc, t, 57.7, 64.3);
    wCalc.textContent = money(countUp(t, 57.8, 59.0, 0, ANNUAL), 0) + ' ';
    wCalc.innerHTML += `<span style="font:500 40px/1 var(--sans);color:var(--band-muted);letter-spacing:0">${S.w_per}</span>`;
    rise(wTrack, t, 58.4, 64.3, 0);
    wFill.style.transform = `scaleX(${P(t, 58.6, 59.7, E.out5)})`; wFill.style.opacity = 1 - P(t, 63.95, 64.3);
    wMark.style.transform = `scaleY(${P(t, 59.6, 60.1, E.out5)})`; wMark.style.opacity = 1 - P(t, 63.95, 64.3);
    rise(wMarkL, t, 59.8, 64.3, 16); wMarkL.style.transform += ' translateX(-100%)';
    rise(wCap, t, 60.6, 64.3); rise(wMore, t, 62.0, 64.3);

    camp.s.style.visibility = t > 57 ? 'visible' : 'hidden';
    /* campus vs cafe */
    rise(cK, t, 64.8, 78.6); lines(cH, t, 64.9, 78.6);
    camp.stamps.forEach((e, i) => { const a = 67.5 + i * .7, k = P(t, a, a + .25, E.out); e.style.opacity = k; e.style.transform = `rotate(-7deg) scale(${2.2 - 1.2 * k})`; });
    ['ss', 'med', 'sdi'].forEach(k => { camp.hl[k].style.transform = 'scaleX(0)'; });
    camp.circ.style.strokeDashoffset = camp.L * (1 - P(t, 69.9, 70.9, E.inOut));
    cafe.circ.style.opacity = 1;
    rise(cBody, t, 70.4, 78.6); rise(cYear, t, 73.3, 78.6);
    cYear.firstChild.textContent = '+' + money(countUp(t, 73.4, 74.6, 0, DED * 26), 0);

    /* checklist */
    rise(kK, t, 79.4, 91.8); lines(kH, t, 79.5, 91.8);
    kItems.forEach((e, i) => { rise(e, t, 80.8 + i * 1.3, 91.8, 18); const ck = e.querySelector('.ck'), k = P(t, 81.0 + i * 1.3, 81.4 + i * 1.3, E.back); ck.style.transform = `scale(${k})`; });
    rise(kTip, t, 86.5, 91.8);

    /* outro */
    rise(oK, t, 92.3, 1e9); lines(oH, t, 92.4, 1e9);
    oItems.forEach((e, i) => rise(e, t, 93.3 + i * .45, 1e9));
    rise(oCta, t, 95.4, 1e9); rise(oLegal, t, 96.0, 1e9); rise(oBrand, t, 96.0, 1e9);
  };
  window.EP.cues = V.cues;
})();
