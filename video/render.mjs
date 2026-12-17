// node video/render.mjs <episode> <lang> [out.mp4] [--stills 3,12,40]
// Steps the episode clock frame by frame, pipes JPEG frames to ffmpeg, then mixes the sound track.
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(import.meta.url)('playwright'); // resolves via NODE_PATH or a local install
const [ep = 'paycheck', lang = 'en', outArg] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const stillsArg = process.argv.find(a => a.startsWith('--stills'));
const stills = stillsArg ? process.argv[process.argv.indexOf(stillsArg) + 1].split(',').map(Number) : null;
const out = resolve(outArg || `${here}/out/${ep}-${lang}.mp4`);
mkdirSync(dirname(out), { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
await page.goto(`file://${here}/episode.html?ep=${ep}&lang=${lang}`);
await page.evaluate(() => window.ready);
const { duration, fps, cues, quiet } = await page.evaluate(() => ({ duration: EP.duration, fps: EP.fps, cues: EP.cues, quiet: EP.quiet || [] }));

if (stills) {
  for (const t of stills) {
    await page.evaluate(t => seek(t), t);
    await page.screenshot({ path: `${here}/out/still-${ep}-${lang}-${t}.jpg`, type: 'jpeg', quality: 85 });
  }
  await browser.close(); process.exit(0);
}

const silent = out.replace(/\.mp4$/, '.silent.mp4');
const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '29', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const N = Math.round(duration * fps);
for (let f = 0; f < N; f++) {
  await page.evaluate(t => seek(t), f / fps);
  const buf = await page.screenshot({ type: 'jpeg', quality: 92 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 300 === 0) console.log(`${ep}/${lang} frame ${f}/${N}`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close();

const cueFile = out.replace(/\.mp4$/, '.cues.json');
writeFileSync(cueFile, JSON.stringify({ duration, cues, quiet }));
const wav = out.replace(/\.mp4$/, '.wav');
execFileSync('python3', [`${here}/audio.py`, cueFile, wav], { stdio: 'inherit' });
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out], { stdio: 'inherit' });
console.log('wrote', out);
