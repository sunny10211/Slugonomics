/* Slugonomics video kit: the shared building blocks every episode uses.
   Kit(S) builds the frame (desk, world, scrims, HUD, chapter bands, brand bug)
   and returns helpers for paper objects, phones, stamps, highlights, callouts,
   text columns and the title/recap cards. Every animation is a function of t,
   registered with K.on(fn), so seek(t) can render any frame on its own. */
window.Kit = function (S) {
  const { P, E, mix, env, camAt, grain, money, h, css, rise, lines, splitLines, cue } = V;
  const G = grain();
  const frame = document.getElementById('frame');
  const ups = [];
  const K = { P, E, mix, env, money, h, css, rise, lines, splitLines, cue, G, S };
  K.on = f => ups.push(f);
  K.at = (el, x, y, w, hh) => css(el, { position: 'absolute', left: x + 'px', top: y + 'px', width: w ? w + 'px' : '', height: hh ? hh + 'px' : '' });
  K.n2 = x => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  K.n0 = x => Math.round(x).toLocaleString('en-US');

  /* ---------- frame layers ---------- */
  const desk = h('div', '', null, frame); desk.id = 'desk';
  const world = h('div', '', null, frame); world.id = 'world'; K.world = world;
  h('div', 'grain', null, frame).style.background = `url(${G})`;
  h('div', '', null, frame).id = 'vignette';
  const scrimL = h('div', '', null, frame), scrimR = h('div', '', null, frame);
  css(scrimL, { position: 'absolute', left: 0, top: 0, bottom: 0, width: '1100px', background: 'linear-gradient(90deg, rgba(237,241,238,.96) 0%, rgba(237,241,238,.9) 45%, rgba(237,241,238,0) 100%)', opacity: 0 });
  css(scrimR, { position: 'absolute', right: 0, top: 0, bottom: 0, width: '900px', background: 'linear-gradient(270deg, rgba(237,241,238,.97) 0%, rgba(237,241,238,.92) 55%, rgba(237,241,238,0) 100%)', opacity: 0 });
  const hud = h('div', '', null, frame); hud.id = 'hud'; K.hud = hud;
  const bug = h('div', '', `<i></i>Slugonomics<small>${S.bug}</small>`, frame); bug.id = 'bug';
  const prog = h('div', '', null, frame); prog.id = 'progress';
  const band = h('div', 'band', null, frame); h('div', 'grain', null, band).style.background = `url(${G})`;
  band.style.display = 'none';

  /* ---------- world objects ---------- */
  K.txt = (parent, x, y, html, style = {}) => { const e = h('div', '', html, parent); K.at(e, x, y); css(e, style); return e; };
  K.rule = (parent, x, y, w, style = '1.5px solid var(--line)') => { const e = h('div', '', null, parent); css(e, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', borderTop: style }); return e; };
  K.bar = (parent, x, y, w, hh, bg, r = 3) => { const e = h('div', '', null, parent); K.at(e, x, y, w, hh); css(e, { background: bg, borderRadius: r + 'px' }); return e; };
  K.sheet = (x, y, w, hh, r = 0, o = {}) => {
    const s = h('div', 'sheet', null, o.parent || world); K.at(s, x, y, w, hh); s.style.transform = `rotate(${r}deg)`;
    if (o.bg) s.style.background = o.bg;
    h('div', 'grain', null, s).style.background = `url(${G})`;
    if (o.accent) K.bar(s, 0, 0, w, 12, o.accent, 0);
    return s;
  };
  /* a document with a title block and an optional Sample stamp */
  K.doc = (x, y, w, hh, r, o) => {
    const s = K.sheet(x, y, w, hh, r, { accent: o.accent || 'var(--sea)', parent: o.parent });
    const pad = o.pad || 56;
    K.txt(s, pad, 50, o.title, { font: `800 ${o.tsize || 38}px/1.05 var(--display)`, color: 'var(--ink)', letterSpacing: '-.02em', width: (w - pad * 2 - (o.sample === false ? 0 : 170)) + 'px' });
    if (o.sub) K.txt(s, pad, 50 + (o.tsize || 38) * 1.05 * (o.tlines || 1) + 12, o.sub, { font: '500 19px/1.3 var(--sans)', color: 'var(--muted)', width: (w - pad * 2 - (o.sample === false ? 0 : 170)) + 'px' });
    if (o.sample !== false) K.stamp(s, w - pad - 140, 46, S.sample, 'var(--bark)', -6, 17, .85);
    s.pad = pad; return s;
  };
  K.stamp = (parent, x, y, text, color = 'var(--bark)', rot = -7, size = 30, op = 1, bg = 'transparent') => {
    const e = K.txt(parent, x, y, text, { font: `800 ${size}px/1 var(--sans)`, letterSpacing: '.14em', textTransform: 'uppercase', color, border: `${Math.max(2.5, size / 8)}px solid ${color}`, padding: `${size * .3}px ${size * .5}px`, borderRadius: '5px', transform: `rotate(${rot}deg)`, opacity: op, background: bg, whiteSpace: 'nowrap' });
    e.rot = rot; return e;
  };
  K.stampIn = (el, t, a, b = 1e9) => { const k = P(t, a, a + .22, E.out); el.style.opacity = k * (1 - P(t, b - .3, b)); el.style.transform = `rotate(${el.rot}deg) scale(${2.1 - 1.1 * k})`; };
  K.hl = (parent, x, y, w, hh, color = 'var(--slug)') => { const e = h('div', '', null, parent); K.at(e, x, y, w, hh); css(e, { background: color, opacity: 0, mixBlendMode: 'multiply', transformOrigin: '0 50%', transform: 'scaleX(0)', borderRadius: '3px' }); return e; };
  K.swipe = (el, t, a, b = 1e9, max = .5) => { el.style.transform = `scaleX(${P(t, a, a + .5, E.out)})`; el.style.opacity = max * (1 - P(t, b - .4, b)); };
  /* pen strokes: an SVG path drawn on over time */
  K.pen = (parent, d, w, hh, color = 'var(--bark)', width = 6) => {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${hh}`); css(svg, { position: 'absolute', left: 0, top: 0, width: w + 'px', height: hh + 'px', overflow: 'visible', pointerEvents: 'none' });
    const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d);
    css(p, { fill: 'none', stroke: color, strokeWidth: width, strokeLinecap: 'round', strokeLinejoin: 'round', strokeDasharray: 3000, strokeDashoffset: 3000 });
    svg.appendChild(p); parent.appendChild(svg); return p;
  };
  K.draw = (p, t, a, b, out = 1e9) => { p.style.strokeDashoffset = 3000 * (1 - P(t, a, b, E.inOut)); p.style.opacity = 1 - P(t, out - .4, out); };
  /* callout in world space: a dot on the object, a leader line, and a label */
  K.tag = (x, y, text, o = {}) => {
    const dir = o.dir || 1, len = o.len || 110, color = o.color || 'var(--ink)';
    const g = h('div', '', null, o.parent || world); css(g, { position: 'absolute', left: x + 'px', top: y + 'px', width: 0, height: 0 });
    const dot = h('div', '', null, g); css(dot, { position: 'absolute', left: '-8px', top: '-8px', width: '16px', height: '16px', borderRadius: '50%', background: color, boxShadow: '0 0 0 6px rgba(244,194,27,.45)' });
    const ln = h('div', '', null, g); css(ln, { position: 'absolute', top: '-1.5px', height: '3px', width: len + 'px', background: color, left: dir > 0 ? '0' : -len + 'px', transformOrigin: dir > 0 ? '0 50%' : '100% 50%' });
    const lab = h('div', '', text, g); css(lab, { position: 'absolute', top: '-28px', [dir > 0 ? 'left' : 'right']: (len + 6) + 'px', font: `700 ${o.size || 26}px/1.15 var(--sans)`, color: o.ink || '#fff', background: color, padding: '13px 20px', borderRadius: '12px', whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(16,37,31,.18)' });
    g.parts = { dot, ln, lab, dir }; return g;
  };
  K.tagIn = (g, t, a, b = 1e9) => {
    const { dot, ln, lab, dir } = g.parts, o = 1 - P(t, b - .35, b);
    const d = P(t, a, a + .25, E.back), l = P(t, a + .1, a + .45, E.out), k = P(t, a + .3, a + .75, E.out5);
    dot.style.transform = `scale(${d})`; dot.style.opacity = o;
    ln.style.transform = `scaleX(${l})`; ln.style.opacity = o;
    lab.style.opacity = k * o; lab.style.transform = `translateX(${(1 - k) * -20 * dir}px)`;
  };
  K.phone = (x, y, r = -5, o = {}) => {
    const el = h('div', '', null, o.parent || world); K.at(el, x, y, 430, 880);
    css(el, { borderRadius: '68px', background: '#000', padding: '16px', transform: `rotate(${r}deg)`, boxShadow: '0 2px 2px rgba(0,0,0,.25), 0 20px 40px rgba(16,37,31,.25), 0 60px 90px -20px rgba(16,37,31,.35)' });
    const scr = h('div', '', null, el);
    css(scr, { position: 'relative', width: '100%', height: '100%', borderRadius: '54px', overflow: 'hidden', background: o.bg || 'radial-gradient(120% 70% at 80% 0%, #2B6F92 0%, var(--sea) 35%, var(--band) 100%)' });
    h('div', '', null, scr).style.cssText = 'position:absolute;left:50%;top:14px;width:118px;height:34px;margin-left:-59px;border-radius:20px;background:#000;z-index:5';
    if (o.lock !== false) {
      K.txt(scr, 0, 120, o.date || '', { width: '100%', textAlign: 'center', color: 'rgba(255,255,255,.85)', font: '600 24px/1 var(--sans)' });
      K.txt(scr, 0, 150, o.time || '9:41', { width: '100%', textAlign: 'center', color: '#fff', font: '300 148px/1 var(--display)', letterSpacing: '-.04em' });
    }
    h('div', '', null, scr).style.cssText = `position:absolute;left:50%;bottom:14px;width:150px;height:6px;margin-left:-75px;border-radius:3px;background:${o.lock === false ? 'rgba(16,37,31,.35)' : 'rgba(255,255,255,.75)'};z-index:5`;
    return { el, scr };
  };
  K.notif = (scr, top, o) => {
    const e = h('div', '', `<div style="display:flex;align-items:center;gap:12px;font:600 17px/1 var(--sans);color:var(--muted);letter-spacing:.02em">
      <span style="width:40px;height:40px;border-radius:10px;background:${o.iconBg || 'var(--slug)'};color:${o.iconInk || 'var(--slug-ink)'};display:grid;place-items:center;font:800 22px/1 var(--display)">${o.icon || '$'}</span>
      <span style="flex:1">${o.app.toUpperCase()}</span><span>${S.ph_now || 'now'}</span></div>
      <div style="font:700 22px/1.25 var(--sans);color:var(--ink);margin-top:14px">${o.title}</div>
      <div style="font:500 21px/1.3 var(--sans);color:var(--text);margin-top:4px">${o.body}</div>`, scr);
    css(e, { position: 'absolute', left: '18px', right: '18px', top: top + 'px', padding: '18px 20px 20px', borderRadius: '28px', background: 'rgba(255,255,255,.9)', boxShadow: '0 10px 30px rgba(0,0,0,.25)', opacity: 0 });
    return e;
  };
  K.notifIn = (e, t, a) => { const n = P(t, a, a + .65, E.back); e.style.transform = `translateY(${(1 - n) * -140}px) scale(${.9 + .1 * n})`; e.style.opacity = P(t, a, a + .3); };
  /* a light app screen: header + rows */
  K.appScreen = (scr, title) => { scr.style.background = 'var(--paper)'; const hd = K.txt(scr, 30, 78, title, { font: '800 34px/1.1 var(--display)', color: 'var(--ink)', width: '340px', letterSpacing: '-.02em' }); return hd; };
  K.card = (x, y, r, o = {}) => {
    const c = h('div', '', null, o.parent || world); K.at(c, x, y, 540, 340);
    css(c, { borderRadius: '26px', transform: `rotate(${r}deg)`, background: o.bg || 'linear-gradient(135deg, #1F7048 0%, var(--band) 75%)', boxShadow: '0 2px 2px rgba(0,0,0,.2), 0 24px 50px -10px rgba(16,37,31,.45)', overflow: 'hidden', color: '#fff' });
    h('div', '', null, c).style.cssText = 'position:absolute;inset:0;background:radial-gradient(90% 70% at 15% 0%,rgba(255,255,255,.22),transparent 60%)';
    K.txt(c, 38, 36, o.name || 'Redwood Student', { font: '700 26px/1 var(--sans)', letterSpacing: '.01em' });
    K.txt(c, 38, 120, '', { width: '74px', height: '56px', borderRadius: '10px', background: 'linear-gradient(135deg,#F7D86A,#C99A12)' });
    K.txt(c, 38, 222, '•••• •••• •••• 2027', { font: '500 34px/1 var(--sans)', letterSpacing: '.12em', opacity: .9 });
    K.txt(c, 38, 282, o.sub || S.notcard, { font: '600 15px/1 var(--sans)', letterSpacing: '.14em', textTransform: 'uppercase', opacity: .65 });
    return c;
  };


  /* ---------- higher-level pieces shared by episodes ---------- */
  /* an object dealt onto the desk from below */
  K.dealIn = (el, t, a, r = 0, o = {}) => {
    const k = P(t, a, a + (o.d || .9), E.out5), dx = o.dx ?? 220, dy = o.dy ?? 900, dr = o.dr ?? 12;
    el.style.transform = `translate(${(1 - k) * dx}px, ${(1 - k) * dy}px) rotate(${r + (1 - k) * dr}deg)`;
    el.style.opacity = k > 0 ? 1 : 0;
    return k;
  };
  K.count = (t, a, b, from, to) => mix(from, to, P(t, a, b, E.out));
  /* an ellipse drawn by pen around (cx, cy) inside a parent of size pw x ph */
  K.ring = (parent, cx, cy, rx, ry, pw, ph, color, width) => K.pen(parent,
    `M ${cx + rx * .95} ${cy - ry * .55} C ${cx + rx * .7} ${cy - ry * 1.15}, ${cx - rx * 1.05} ${cy - ry * 1.05}, ${cx - rx} ${cy} C ${cx - rx * .95} ${cy + ry * 1.1}, ${cx + rx * .9} ${cy + ry * 1.15}, ${cx + rx * 1.02} ${cy + ry * .1} C ${cx + rx * 1.05} ${cy - ry * .3}, ${cx + rx * .8} ${cy - ry * .8}, ${cx + rx * .55} ${cy - ry * .95}`,
    pw, ph, color, width);
  /* a statement: title block, rows of label/value, an optional total box.
     rows: [{k, l, v, sub, bold, rule, color}] */
  K.statement = (x, y, w, r, o) => {
    const pad = o.pad || 60, rh = o.rowH || 62, top = o.top || 230;
    let yy = top + (o.cols ? 44 : 0);
    const lay = o.rows.map(rw => { const y0 = yy + (rw.gap || 0); yy = y0 + (rw.sub ? rh + 16 : rh); return y0; });
    const boxY = yy + 26, hh = (o.box ? boxY + 150 : yy + 40) + (o.foot ? 70 : 30);
    const s = K.doc(x, y, w, hh, r, { title: o.title, sub: o.sub, accent: o.accent, tsize: o.tsize, sample: o.sample, pad, parent: o.parent });
    if (o.cols) {
      o.cols.forEach((c, i) => K.txt(s, i ? w - pad : pad, top, c, { font: '700 14px/1 var(--sans)', letterSpacing: '.13em', textTransform: 'uppercase', color: 'var(--muted)', transform: i ? 'translateX(-100%)' : '', whiteSpace: 'nowrap' }));
      K.rule(s, pad, top + 28, w - pad * 2, '2px solid var(--ink)');
    }
    const rows = {};
    o.rows.forEach((rw, i) => {
      const y0 = lay[i];
      const hl = K.hl(s, pad - 16, y0 + 2, w - pad * 2 + 32, (rw.sub ? rh + 12 : rh) - 6, rw.hl || 'var(--slug)');
      const g = h('div', '', null, s); css(g, { position: 'absolute', left: 0, top: y0 + 'px', width: w + 'px', height: rh + 'px' });
      K.txt(g, pad, 16, rw.l, { font: `${rw.bold ? 700 : 600} ${o.fs || 25}px/1.1 var(--sans)`, color: 'var(--ink)', width: (w - pad * 2 - 230) + 'px' });
      if (rw.sub) K.txt(g, pad, 50, rw.sub, { font: '500 18px/1.2 var(--sans)', color: 'var(--muted)', width: (w - pad * 2 - 230) + 'px' });
      if (rw.v != null) K.txt(g, w - pad, 14, rw.v, { font: `${rw.bold ? 800 : 600} ${rw.bold ? (o.fs || 25) + 5 : (o.fs || 25)}px/1 ${rw.bold ? 'var(--display)' : 'var(--sans)'}`, color: rw.color || 'var(--ink)', transform: 'translateX(-100%)', whiteSpace: 'nowrap' });
      if (rw.rule !== false) K.rule(s, pad, y0 + (rw.sub ? rh + 10 : rh) - 2, w - pad * 2, rw.bold ? '2px solid var(--ink)' : '1px dashed var(--line)');
      rows[rw.k || i] = { g, hl, y: y0 };
    });
    let box = null;
    if (o.box) {
      box = K.txt(s, pad - 16, boxY, '', { width: (w - pad * 2 + 32) + 'px', height: '130px', background: o.box.bg || 'var(--good-bg)', borderRadius: '12px' });
      K.txt(box, 28, 30, o.box.l, { font: '700 28px/1 var(--sans)', color: o.box.ink || 'var(--good)' });
      if (o.box.sub) K.txt(box, 28, 74, o.box.sub, { font: '500 19px/1.2 var(--sans)', color: 'var(--muted)', width: (w - pad * 2 - 300) + 'px' });
      box.val = K.txt(box, w - pad * 2 + 4, 26, o.box.v, { font: '800 72px/1 var(--display)', color: 'var(--ink)', letterSpacing: '-.03em', transform: 'translateX(-100%)', whiteSpace: 'nowrap' });
      box.y = boxY;
    }
    if (o.foot) K.txt(s, pad, hh - 60, o.foot, { font: '500 17px/1.3 var(--sans)', color: 'var(--muted)', width: (w - pad * 2) + 'px' });
    return { s, rows, box, w, hh, pad };
  };
  K.rowsIn = (st, t, a, gap = .35, keys) => (keys || Object.keys(st.rows)).forEach((k, i) => {
    const g = st.rows[k].g, q = P(t, a + i * gap, a + i * gap + .5, E.out5);
    g.style.opacity = q; g.style.transform = `translateX(${(1 - q) * -26}px)`;
  });
  /* a kraft envelope with a label and an amount */
  K.envelope = (x, y, r, o) => {
    const e = h('div', '', null, o.parent || world); K.at(e, x, y, 520, 330);
    css(e, { transform: `rotate(${r}deg)`, background: 'linear-gradient(180deg,#E3CFA6,#D6BE8F)', borderRadius: '10px', boxShadow: '0 2px 2px rgba(0,0,0,.15), 0 18px 40px -10px rgba(16,37,31,.35)', overflow: 'hidden' });
    h('div', 'grain', null, e).style.background = `url(${G})`;
    const flap = h('div', '', null, e); css(flap, { position: 'absolute', left: 0, top: 0, width: '520px', height: '170px', background: 'linear-gradient(180deg,#D9C394,#CDB37F)', clipPath: 'polygon(0 0,100% 0,50% 100%)', opacity: .9 });
    K.txt(e, 36, 190, o.label, { font: '700 30px/1.1 var(--sans)', color: '#3B2E14', width: '300px' });
    e.amt = K.txt(e, 484, 186, o.amount, { font: '800 52px/1 var(--display)', color: '#2A2008', letterSpacing: '-.03em', transform: 'translateX(-100%)', whiteSpace: 'nowrap' });
    if (o.color) K.bar(e, 0, 0, 14, 330, o.color, 0);
    return e;
  };
  /* app rows on a phone screen */
  K.appRow = (scr, y, l, v, o = {}) => {
    const e = K.txt(scr, 22, y, `<span style="flex:1;font:600 22px/1.2 var(--sans);color:var(--ink)">${l}${o.sub ? `<br><small style="font:500 17px/1.3 var(--sans);color:var(--muted)">${o.sub}</small>` : ''}</span><span style="font:${o.big ? '800 30px' : '700 22px'}/1 var(--display);color:${o.color || 'var(--ink)'};white-space:nowrap">${v}</span>`,
      { width: '354px', display: 'flex', alignItems: 'center', gap: '12px', background: '#fff', borderRadius: '18px', padding: '18px 20px', boxShadow: '0 2px 6px rgba(16,37,31,.08)' });
    return e;
  };
  K.toggle = (parent, x, y) => {
    const e = K.txt(parent, x, y, '', { width: '74px', height: '44px', borderRadius: '22px', background: 'var(--line)' });
    e.knob = K.txt(e, 4, 4, '', { width: '36px', height: '36px', borderRadius: '50%', background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,.2)' });
    return e;
  };
  K.toggleOn = (e, t, a) => { const k = P(t, a, a + .3, E.inOut); e.knob.style.transform = `translateX(${k * 30}px)`; e.style.background = k > .5 ? 'var(--good)' : 'var(--line)'; };
  /* a HUD scene: kicker + headline (+ body), shown from a to b */
  K.scene = (a, b, o) => {
    const c = K.col(o.x ?? 120, o.y ?? 240, o.w ?? 820);
    const k = K.kick(c, o.kick), hd = K.head(c, o.h, o.size || 80);
    const body = o.body ? K.body(c, o.body, { fontSize: (o.bsize || 30) + 'px', marginTop: (o.bmt || 30) + 'px' }) : null;
    K.on(t => { K.headIn(k, hd, t, a, b); if (body) rise(body, t, a + (o.bodyAt ?? 1), b); });
    return { c, k, hd, body };
  };
  /* a concept band with a kicker, headline and free layout below */
  K.conceptBand = (a, b, o) => {
    const root = K.bandSeg(a, b), c = K.bcol(root, 160, o.y || 150, 1600);
    const k = K.kick(c, o.kick), hd = K.head(c, o.h, o.size || 92);
    K.on(t => { if (t < a - .1 || t > b + .1) return; K.headIn(k, hd, t, a + .4, b - .2); });
    cue(a, 'whoosh', .8); cue(b - .1, 'whoosh', .6);
    return { root, c, k, hd };
  };
  /* horizontal bar for bands: label left, value right, fill grows */
  K.bandBar = (root, x, y, w, frac, o) => {
    const g = K.BH(root, x, y, '', { width: w + 'px', height: '120px' });
    const lab = K.BH(g, 0, 0, o.label, { font: '600 28px/1.2 var(--sans)', color: 'var(--band-text)' });
    const track = K.BH(g, 0, 50, '', { width: w + 'px', height: '34px', borderRadius: '17px', background: 'var(--band-2)' });
    const fill = K.BH(g, 0, 50, '', { width: (w * frac) + 'px', height: '34px', borderRadius: '17px', background: o.color || 'var(--slug)', transformOrigin: '0 50%', transform: 'scaleX(0)' });
    const val = K.BH(g, 0, -6, o.value, { left: 'auto', right: '0', font: '800 44px/1 var(--display)', color: '#fff', letterSpacing: '-.02em', whiteSpace: 'nowrap' });
    g.parts = { lab, fill, val }; return g;
  };
  K.bandBarIn = (g, t, a, b = 1e9, d = 1.2) => { const { lab, fill, val } = g.parts; rise(lab, t, a, b, 14); fill.style.transform = `scaleX(${P(t, a + .2, a + .2 + d, E.out5)})`; fill.style.opacity = 1 - P(t, b - .35, b); rise(val, t, a + .2 + d * .7, b, 14); };

  /* ---------- HUD text (screen space, flex columns) ---------- */
  K.col = (x, y, w, parent = hud) => { const e = h('div', '', null, parent); css(e, { position: 'absolute', left: x + 'px', top: y + 'px', width: w + 'px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }); return e; };
  K.F = (parent, html, style = {}, cls = '') => { const e = h('div', cls, html, parent); css(e, style); return e; };
  K.kick = (p, s) => { const e = K.F(p, `<b></b>${s}`, { lineHeight: '1.3' }, 'kick'); return e; };
  K.head = (p, arr, size, mt = 18) => K.F(p, splitLines(arr), { fontSize: size + 'px', marginTop: mt + 'px', alignSelf: 'stretch' }, 'hl');
  K.body = (p, s, style = {}) => K.F(p, s, style, 'body');
  K.stack = (p, mt = 0) => K.F(p, '', { display: 'grid', marginTop: mt + 'px', alignSelf: 'stretch' });
  K.inStack = (st, html, style = {}, cls = '') => K.F(st, html, Object.assign({ gridArea: '1 / 1', alignSelf: 'start' }, style), cls);
  K.checks = (p, items, mt = 40, o = {}) => {
    const box = K.F(p, '', { display: 'flex', flexDirection: 'column', gap: (o.gap || 18) + 'px', marginTop: mt + 'px' });
    return items.map(x => K.F(box, `<span class="ck" style="display:inline-grid;place-items:center;width:${o.d || 42}px;height:${o.d || 42}px;border-radius:50%;background:${o.color || 'var(--good)'};color:#fff;font:800 22px/1 var(--sans);margin-right:20px;flex:none">${o.mark || '✓'}</span><span style="font:600 ${o.size || 30}px/1.25 var(--sans);color:var(--ink)">${x}</span>`, { width: (o.w || 820) + 'px', display: 'flex', alignItems: 'center' }));
  };
  K.checkIn = (e, t, a, b = 1e9) => { rise(e, t, a, b, 18); const ck = e.querySelector('.ck'); if (ck) ck.style.transform = `scale(${P(t, a + .15, a + .55, E.back)})`; };
  /* text group helper: kicker + headline + extras with standard timing */
  K.headIn = (kick, head, t, a, b) => { rise(kick, t, a, b); lines(head, t, a + .1, b); };

  /* ---------- chapter bands (full-frame dark cards) ---------- */
  const segs = [];
  K.bandSeg = (a, b) => { const root = h('div', '', null, band); css(root, { position: 'absolute', inset: 0, display: 'none' }); segs.push([a, b, root]); return root; };
  K.BH = (parent, x, y, html, style) => { const e = h('div', '', html, parent); K.at(e, x, y); css(e, style || {}); return e; };
  K.bcol = (root, x, y, w) => K.col(x, y, w, root);
  K.titleBand = (a, b, o) => {
    const root = K.bandSeg(a, b), c = K.bcol(root, 160, o.terms ? 150 : 300, 1600);
    const k = K.kick(c, o.kick), hd = K.head(c, o.h, o.size || 170, 16);
    const bar = K.F(c, '', { height: '10px', width: '520px', background: 'var(--slug)', transformOrigin: '0 50%', marginTop: '34px' });
    const sub = K.F(c, o.sub, { font: '500 36px/1.3 var(--sans)', color: 'var(--band-text)', marginTop: '28px' });
    let terms = [];
    if (o.terms) {
      const tl = K.F(c, S.words || 'Words to know', { font: '700 18px/1 var(--sans)', letterSpacing: '.16em', textTransform: 'uppercase', color: 'var(--band-muted)', marginTop: '62px' });
      const row = K.F(c, '', { display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: '40px', marginTop: '20px', alignSelf: 'stretch' });
      terms = [tl, ...o.terms.map(([w, d]) => K.F(row, `<div style="font:800 34px/1.1 var(--display);color:var(--slug);letter-spacing:-.01em">${w}</div><div style="font:500 25px/1.35 var(--sans);color:var(--band-text);margin-top:10px">${d}</div>`, { borderTop: '2px solid rgba(255,255,255,.18)', paddingTop: '18px' }))];
    }
    K.on(t => {
      if (t < a - .1 || t > b + .1) return;
      rise(k, t, a + .4, b - .2); lines(hd, t, a + .5, b - .15, .12);
      bar.style.transform = `scaleX(${P(t, a + 1.1, a + 2.1, E.out5) * (1 - P(t, b - .6, b - .2, E.inOut))})`;
      rise(sub, t, a + 1.3, b - .2);
      terms.forEach((e, i) => rise(e, t, a + 2.0 + i * .35, b - .2));
    });
    cue(a, 'whoosh', .8); cue(b - .1, 'whoosh', .6);
    return root;
  };
  K.recapBand = (a, o) => {
    const root = K.bandSeg(a, 1e9), c = K.bcol(root, 160, 120, 1600);
    const k = K.kick(c, o.kick), hd = K.head(c, o.h, 120, 14);
    const row = K.F(c, '', { display: 'grid', gridTemplateColumns: `repeat(${o.items.length}, minmax(0,1fr))`, gap: '56px', marginTop: '44px', alignSelf: 'stretch' });
    const items = o.items.map((x, i) => K.F(row, `<div style="font:800 50px/1 var(--display);color:var(--slug);letter-spacing:-.02em">0${i + 1}</div><div style="font:500 28px/1.3 var(--sans);color:var(--band-text);margin-top:14px">${x}</div>`));
    const act = K.F(c, `<div style="font:700 18px/1 var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--slug-ink);opacity:.75">${S.today || 'Do this today'}</div>
      <div style="font:800 38px/1.15 var(--display);color:var(--slug-ink);letter-spacing:-.02em;margin-top:12px">${o.action}</div>
      <div style="font:600 23px/1.35 var(--sans);color:var(--slug-ink);margin-top:10px;opacity:.85">${o.help}</div>`, { marginTop: '48px', background: 'var(--slug)', borderRadius: '22px', padding: '28px 34px', alignSelf: 'stretch' });
    const legal = K.BH(root, 160, 1000, o.legal, { font: '500 19px/1.3 var(--sans)', color: 'var(--band-muted)', width: '1340px' });
    const brand = K.BH(root, 0, 1000, 'Slugonomics', { left: 'auto', right: '160px', font: '800 26px/1 var(--display)', color: '#fff', letterSpacing: '-.03em' });
    K.on(t => {
      if (t < a - .1) return;
      rise(k, t, a + .4); lines(hd, t, a + .5);
      items.forEach((e, i) => rise(e, t, a + 1.4 + i * .45));
      rise(act, t, a + 3.0); rise(legal, t, a + 3.6); rise(brand, t, a + 3.6);
    });
    cue(a, 'whoosh', .8); cue(a + 3.0, 'chime', .8);
    return root;
  };

  /* ---------- camera, scrims, bug ---------- */
  let CAM = [{ t: 0, x: 960, y: 540, z: 1 }], SL = [], SR = [], BUGOFF = [], DUR = 100;
  K.camera = keys => { CAM = keys; };
  K.scrims = (l, r) => { SL = l; SR = r || []; };
  K.bugOff = ranges => { BUGOFF = ranges; };
  K.duration = d => { DUR = d; window.EP = { duration: d, fps: 30, cues: V.cues, quiet: [] }; };
  K.quiet = r => { EP.quiet = r; };
  const envs = (t, rs, max = .9) => rs.reduce((m, [a, b]) => Math.max(m, env(t, a, b, .6, .4)), 0) * max;

  window.seek = t => {
    const c = camAt(CAM, t), drift = Math.sin(t * .35) * 6;
    world.style.transform = `translate(960px,540px) rotate(${c.r || 0}deg) scale(${c.z}) translate(${-c.x - drift}px,${-c.y}px)`;
    prog.style.width = (t / DUR * 100) + '%';
    scrimL.style.opacity = envs(t, SL); scrimR.style.opacity = envs(t, SR, 1);
    let cover = 0, active = null;
    for (const [a, b, root] of segs) {
      const on = t >= a && t < b; root.style.display = on ? 'block' : 'none';
      if (on) {
        active = root; const i = P(t, a, a + .55, E.inOut), o = P(t, b - .55, b, E.inOut);
        cover = i * (1 - o); band.style.clipPath = o > 0 ? `inset(0 0 ${o * 100}% 0)` : `inset(${(1 - i) * 100}% 0 0 0)`;
      }
    }
    band.style.display = active ? 'block' : 'none';
    bug.style.opacity = ((1 - cover) * (1 - envs(t, BUGOFF, 1))).toFixed(3);
    for (const f of ups) f(t);
  };
  return K;
};
