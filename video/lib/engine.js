/* Slugonomics video engine.
   An episode is a plain HTML scene driven by one function: seek(t).
   seek(t) must set every style from t alone (no timers, no CSS transitions),
   so the renderer can step the clock frame by frame and get identical output. */
(function () {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const E = {
    lin: t => t,
    out: t => 1 - Math.pow(1 - t, 3),
    out5: t => 1 - Math.pow(1 - t, 5),
    inOut: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    expo: t => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    back: t => { const c = 1.5, d = c + 1; return 1 + d * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  };
  /* progress 0..1 of t between a and b, eased */
  const P = (t, a, b, e = E.out) => e(clamp((t - a) / (b - a)));
  const mix = (a, b, k) => a + (b - a) * k;
  /* in/out envelope: rises over `fi` after a, falls over `fo` before b */
  const env = (t, a, b, fi = .5, fo = .4) => Math.min(P(t, a, a + fi), 1 - P(t, b - fo, b, E.inOut));

  /* camera keyframes [{t,x,y,z,r}] -> eased interpolation between keys */
  function camAt(keys, t) {
    if (t <= keys[0].t) return keys[0];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t <= b.t) {
        const k = (b.hold ? 0 : E.inOut(clamp((t - a.t) / (b.t - a.t))));
        return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k), r: mix(a.r || 0, b.r || 0, k) };
      }
    }
    return keys[keys.length - 1];
  }

  /* deterministic paper grain, drawn once */
  function grain(size = 512, alpha = 26, seed = 7) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), im = g.createImageData(size, size);
    let s = seed;
    const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = 120 + rnd() * 135 | 0;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = alpha;
    }
    g.putImageData(im, 0, 0);
    return c.toDataURL('image/png');
  }

  const money = (n, d = 2) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const h = (tag, cls, html, parent) => {
    const el = document.createElement(tag); if (cls) el.className = cls;
    if (html != null) el.innerHTML = html; if (parent) parent.appendChild(el); return el;
  };
  const css = (el, o) => { for (const k in o) el.style[k] = o[k]; };

  /* text reveal: opacity + rise; exit with a short fade-up */
  function rise(el, t, a, b = 1e9, dy = 28) {
    const i = P(t, a, a + .7, E.out5), o = P(t, b - .35, b, E.inOut);
    el.style.opacity = (i * (1 - o)).toFixed(3);
    el.style.transform = `translateY(${((1 - i) * dy - o * 12).toFixed(2)}px)`;
  }
  /* line-by-line mask reveal for headlines (each .ln child) */
  function lines(el, t, a, b = 1e9, gap = .09) {
    el.querySelectorAll('.ln > span').forEach((s, i) => {
      const k = P(t, a + i * gap, a + i * gap + .8, E.out5), o = P(t, b - .4, b, E.inOut);
      s.style.transform = `translateY(${((1 - k) * 105 + o * -105).toFixed(2)}%)`;
      s.style.opacity = (Math.min(1, k * 4) * (1 - o)).toFixed(3); // CJK glyphs can overhang the mask
    });
  }
  const splitLines = arr => arr.map(x => `<span class="ln"><span>${x}</span></span>`).join('');

  /* sound cues the renderer passes to audio.py: [{t, kind, gain}] */
  const cues = [];
  const cue = (t, kind, gain = 1) => cues.push({ t: +t.toFixed(3), kind, gain });

  window.V = { clamp, E, P, mix, env, camAt, grain, money, h, css, rise, lines, splitLines, cue, cues };
})();
