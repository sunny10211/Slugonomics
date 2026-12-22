// Builds assets/videos-data.js for the site's Videos page from the episode
// string files, so titles, chapters and recaps on the page always match the
// videos. It also writes the captions (assets/videos/captions/*.vtt) and the
// transcript text, from the narration scripts in vo/<lang>.json and, for
// narrated videos, the real spoken timings in vo/timing/<ep>-<lang>.json.
// Run after changing any episodes/*.str.js or vo/*:  node video/site-data.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const LANGS = ['en', 'es', 'ko', 'zh'];
// n = stable id used by #video-N links across the site; keep these fixed.
const EPS = [
  { n: 4, s: 'money', ep: 1, id: 'aid', file: 'money101-aid' },
  { n: 5, s: 'money', ep: 2, id: 'credit', file: 'money101-credit' },
  { n: 6, s: 'money', ep: 3, id: 'paycheck', file: 'money101-paycheck' },
  { n: 7, s: 'money', ep: 4, id: 'taxes', file: 'money101-taxes' },
  { n: 8, s: 'money', ep: 5, id: 'banking', file: 'money101-banking' },
  { n: 9, s: 'money', ep: 6, id: 'budget', file: 'money101-budget' },
  { n: 1, s: 'rent', ep: 1, id: 'rent1', file: 'renting101-ep1' },
  { n: 2, s: 'rent', ep: 2, id: 'rent2', file: 'renting101-ep2' },
  { n: 3, s: 'rent', ep: 3, id: 'rent3', file: 'renting101-ep3' },
];
const plain = s => String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const join = (h, l) => plain(Array.isArray(h) ? h.join(l === 'zh' ? '' : ' ') : h).replace(/[.。]$/, '');
const dur = id => {
  const src = fs.readFileSync(path.join(here, 'episodes', id + '.js'), 'utf8');
  const m = src.match(/const D = (\d+(?:\.\d+)?)/) || src.match(/K\.duration\((\d+(?:\.\d+)?)\)/);
  return Math.round(Number(m[1]));
};
// ---- captions -------------------------------------------------------------
// Narrated videos get the spoken words, timed. Videos without narration yet get
// an honest sound-only track (music, no speech) instead of fake dialogue; their
// full text lives in the transcript ("Text version") on the page.
const SOUND = {
  start: { en: '[Upbeat music. No narration: the words are on screen.]', es: '[Música alegre. Sin narración: el texto está en pantalla.]', ko: '[경쾌한 음악. 내레이션 없음: 내용은 화면에 글자로 나와요.]', zh: '[轻快的音乐。没有旁白：内容都以文字显示在屏幕上。]' },
  music: { en: '[Upbeat music]', es: '[Música alegre]', ko: '[경쾌한 음악]', zh: '[轻快的音乐]' },
  end: { en: '[Music ends]', es: '[Termina la música]', ko: '[음악이 끝나요]', zh: '[音乐结束]' },
};
const CJK = l => l === 'ko' || l === 'zh';
const vttTime = t => { const ms = Math.round(t * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`; };
// Break a spoken line into caption-sized pieces (two short lines each), at
// sentence ends first, then at commas, then at the space nearest the middle.
function pieces(text, l) {
  // ~2 caption lines: 40 Latin characters, or 16-18 Korean/Chinese ones, per line.
  const max = { ko: 34, zh: 30 }[l] || 80;
  const len = x => CJK(l) ? x.replace(/\s/g, '').length : x.length;
  const split = x => {
    if (len(x) <= max) return [x];
    const mid = x.length / 2; let best = -1;
    for (const re of [/[,，、;:：]\s*/g, /\s+/g]) {
      for (const m of x.matchAll(re)) { const k = m.index + m[0].length; if (k > 4 && k < x.length - 4 && (best < 0 || Math.abs(k - mid) < Math.abs(best - mid))) best = k; }
      if (best > 0 && Math.abs(best - mid) < x.length * 0.3) break;
    }
    if (best < 0) best = Math.round(mid);
    return [...split(x.slice(0, best).trim()), ...split(x.slice(best).trim())];
  };
  return text.split(/(?<=[.!?。！？])\s*/).filter(Boolean).flatMap(split);
}
function vtt(lines, l, sec, narrated) {
  const cues = [];
  if (narrated) {
    if (lines[0][0] > 1.2) cues.push([0, Math.min(lines[0][0] - 0.1, 3), SOUND.music[l]]);
    for (const [a, b, text] of lines) {
      const ps = pieces(text, l), w = ps.map(p => p.length), tot = w.reduce((x, y) => x + y, 0); let t = a;
      ps.forEach((p, i) => { const d = (b - a) * w[i] / tot; cues.push([t, t + d, p]); t += d; });
    }
    const last = cues[cues.length - 1][1];
    if (sec - last > 2) cues.push([Math.max(last + 0.2, sec - 3), sec, SOUND.end[l]]);
  } else {
    cues.push([0, 5, SOUND.start[l]], [sec - 3, sec, SOUND.end[l]]);
  }
  return 'WEBVTT\n\n' + cues.map(([a, b, x], i) => `${i + 1}\n${vttTime(a)} --> ${vttTime(b)}\n${x.replace(/&/g, '&amp;').replace(/</g, '&lt;')}`).join('\n\n') + '\n';
}
const VO = Object.fromEntries(LANGS.map(l => [l, JSON.parse(fs.readFileSync(path.join(here, 'vo', l + '.json'), 'utf8'))]));
const timing = (id, l) => { const f = path.join(here, 'vo', 'timing', `${id}-${l}.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).lines : null; };
const capDir = path.join(here, '..', 'assets', 'videos', 'captions');
fs.mkdirSync(capDir, { recursive: true });

const out = EPS.map(e => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(here, 'episodes', e.id + '.str.js'), 'utf8'), ctx);
  const S = ctx.window.STR;
  const pick = f => Object.fromEntries(LANGS.map(l => [l, f(S[l], l)]));
  const sec = dur(e.id), vo = {}, tr = {};
  for (const l of LANGS) {
    const tm = timing(e.id, l), script = VO[l][e.id];
    if (tm && tm.map(x => x[2]).join() !== script.map(x => x[1]).join()) throw new Error(`vo/timing/${e.id}-${l}.json is out of date with vo/${l}.json: re-run voice.py or delete it`);
    vo[l] = !!tm;
    tr[l] = tm ? tm.map(([a, , x]) => [Math.round(a * 10) / 10, x]) : script.map(([a, x]) => [a, x]);
    fs.writeFileSync(path.join(capDir, `${e.file}-2027-${l}.vtt`), vtt(tm || script, l, sec, !!tm));
  }
  return {
    n: e.n, s: e.s, ep: e.ep, sec,
    src: `assets/videos/${e.file}-2027-{lang}.mp4`,
    poster: `assets/videos/${e.file}-2027-{lang}.webp`,
    title: pick((s, l) => join(s.t_h, l)),
    desc: pick(s => plain(s.t_sub)),
    learn: pick(s => s.o_items.map(plain)),
    action: pick(s => plain(s.o_action)),
    ch: pick(s => s.ch.map(([t, l]) => [t, plain(l)])),
    cc: `assets/videos/captions/${e.file}-2027-{lang}.vtt`,
    vo, tr,
  };
});
const js = `/* Generated by video/site-data.mjs from video/episodes/*.str.js. Do not edit by hand. */\nwindow.VIDEO_DATA=${JSON.stringify(out)};\n`;
fs.writeFileSync(path.join(here, '..', 'assets', 'videos-data.js'), js);
console.log('wrote assets/videos-data.js', out.length, 'videos', js.length, 'bytes; captions in assets/videos/captions/');
