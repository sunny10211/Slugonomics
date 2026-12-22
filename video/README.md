# Slugonomics video process

How the Money 101 and Renting 101 explainers are made. All nine episodes (aid, credit, paycheck,
taxes, banking, budget, and Renting 101 episodes 1 to 3) are built this way, with 2027 figures, in
English, Spanish, Korean and Simplified Chinese.

## Why a new process

The first set of videos were slides: the same white cards on a pastel blob background in every
scene, emoji icons, and a mascot chat bubble carrying the story. They read as template output.
This process aims for something closer to a produced explainer:

| Before | Now |
| --- | --- |
| One card layout repeated in every scene | One continuous desk, with a camera that moves between real objects (phone, forms, timesheet, pay stubs) |
| Story told in a chat bubble | Story told by the objects and by big editorial type, one idea per shot |
| Pastel gradient and drop shadows | Lit paper, grain, layered shadows, dark redwood chapter cards |
| Emoji and mascot | Highlighter swipes, pen circles, stamps, a running balance |
| Silent or generic bed | Generated music bed plus sound effects cued to each action |
| English only | Rendered in English, Spanish, Korean and Simplified Chinese from one strings file |

## Style rules ("desk and redwood")

1. **One idea per shot.** A kicker (`01 · Gross pay`), a headline of at most two lines, and at most
   one supporting element. If a shot needs a paragraph, split it.
2. **Show the real thing.** Prefer a realistic object (a pay stub, a lease, an aid letter, a phone
   notification) over an abstract card. Mark every sample document `Sample`.
3. **Text never sits on an object.** Text lives in a flex column on the clear side of the frame,
   with a soft paper scrim behind it. Longer translations push content down, never over.
4. **Colors only from the site's theme variables** (`lib/style.css`). Slug yellow is an accent for
   highlights and key numbers, not a background.
5. **Type:** Bricolage Grotesque for headlines and numbers, Instrument Sans for everything else,
   Noto Sans KR/SC for Korean and Chinese.
6. **Motion has a job.** Camera moves carry you to the next object; highlights point at the line
   being explained; counters show money moving. No decorative bounce.
7. **Dark chapter cards** (title, a concept break, recap) give the eye a rest every 30 to 40 seconds.
8. **Numbers are computed, not typed.** Each episode derives its figures from a few constants
   at the top of its script, with the source and as-of date in a comment.
9. **Close with the recap, the tool to try, and the legal line** (education, not advice; rules as
   of a month and year; names and amounts are fictional).

## Lesson structure (every episode)

Built from multimedia-learning research (Mayer's segmenting, signaling, coherence and
pre-training principles) and how CFPB, NGPF and PBS money lessons are paced:

1. **Cold open (0 to 7 s):** a moment the student recognizes, framed as a question.
2. **Title band with "Words to know":** three terms defined before they are used (pre-training).
3. **Three to five scenes of 7 to 18 s each,** one idea per scene, numbered `01 ·`, `02 ·`.
4. **One concept band:** the "why" on a dark band, with the music ducked (`K.quiet`).
5. **Recap band:** three takeaways, a **Do this today** action, the free campus office, the legal line.

Target length 80 to 105 s. Chapters (`ch` in each strings file) drive the chapter list on the site.

## Files

```
video/
  episode.html            loads an episode; open in a browser to preview
  lib/engine.js           timing helpers, easing, camera, grain, text reveals, sound cues
  lib/style.css           the design system for all episodes
  lib/kit.js              shared building blocks: paper docs, statements, envelopes, phones,
                          app rows, toggles, stamps, highlighter, pen rings, bands, scenes
  lib/common.str.js       strings shared by every episode (chapter labels, "Sample" marks)
  site-data.mjs           builds assets/videos-data.js (titles, chapters, takeaways, transcripts)
                          and the captions in assets/videos/captions/*.vtt for the site
  vo/<lang>.json          narration scripts; vo/timing/ holds the real spoken timings
  episodes/<ep>.js        the scenes: objects on the desk, camera keys, seek(t)
  episodes/<ep>.str.js    every on-screen string in en/es/ko/zh
  render.mjs              steps the clock frame by frame, encodes MP4, adds sound
  audio.py                generates the music bed and sound effects from the cues
  fetch-fonts.sh          downloads Noto Sans KR/SC for the ko/zh renders (not committed)
```

## Make or update an episode

1. **Script on paper first.** Write the beats: cold open (a moment the student recognizes),
   title card, three or four numbered ideas, a "why" card, a checklist, a recap. Aim for 90 to
   110 seconds.
2. **Check every figure** against an official source and add it to the site's Sources page. Put
   the constants and their sources at the top of `episodes/<ep>.js`.
3. **Build the desk.** Lay the objects out in world coordinates, then add camera keys so each
   beat frames one object with clear space for the text column.
4. **Write the strings** in `episodes/<ep>.str.js` for all four languages.
5. **Preview** in a browser: `video/episode.html?ep=paycheck&lang=en&t=40` shows one moment;
   add `&play=1` to play it live.
6. **Check stills** in every language before a full render:
   `node video/render.mjs paycheck es --stills 5,15,40,70,97` writes JPEGs to `video/out/`.
7. **Render:** `./video/fetch-fonts.sh` once, then `node video/render.mjs paycheck en`
   (about 8 minutes per language on a laptop). Output: `video/out/paycheck-en.mp4`.
8. **Poster:** `ffmpeg -ss 6.4 -i video/out/paycheck-en.mp4 -frames:v 1 -vf scale=1280:720 -c:v libwebp -quality 82 poster.webp`.
9. Copy the MP4 and poster into `assets/videos/` as `<name>-2027-<lang>.mp4/.webp`
   (`money101-<ep>` or `renting101-epN`).
10. **Update the site:** `node video/site-data.mjs` regenerates `assets/videos-data.js` from the
   strings files, so the Videos page titles, chapters and takeaways match the video. For a new
   episode, add it to the `EPS` list in `site-data.mjs` first.

## Narration

Narration scripts live in `vo/<lang>.json` as `{episode: [[cue_seconds, line], ...]}`. Each cue is
the moment the matching visual appears, so the voice points at what is on screen. Keep lines short
(about 2.5 words a second in English) and say the idea, not the exact on-screen text.

`./video/narrate.sh [ep ...]` voices every line with ElevenLabs (`voice.py`, cached in
`vo/cache/`), places each line at its cue or right after the previous one, speeds a line up to 12%
only if it would run into the next chapter, ducks the music about 10 dB under the voice
(`audio.py`), normalizes to -16 LUFS and muxes onto the already-rendered picture. No re-render.
`python3 video/voice.py <ep> <lang> --dry` checks timing without calling the API.
The key comes from the environment's network secret for `api.elevenlabs.io` (or `ELEVENLABS_API_KEY`);
pick the voice with `ELEVENLABS_VOICE_ID`.

## Captions and transcripts

`node video/site-data.mjs` also writes one WebVTT caption file per video and language
(`assets/videos/captions/<name>-2027-<lang>.vtt`) and the transcript the Videos page shows under
each player. Both come from the narration scripts:

- **Narrated videos** (a `vo/timing/<ep>-<lang>.json` exists): captions are the spoken words at
  their real times, split into two-line cues, with `[Upbeat music]` / `[Music ends]` around them.
  The page labels the text "Transcript". `voice.py` writes the timing file on every real run, and
  `site-data.mjs` refuses to run if a timing file no longer matches its script.
- **Videos without narration yet**: captions only describe the sound (music, no narration), so they
  never show words nobody says. The page shows the full script as a "Text version" by chapter.

After narrating more videos, `narrate.sh` re-runs `site-data.mjs`, so captions switch over by
themselves. `tests/captions.test.mjs` checks every file.

Requirements: Node 18+ with Playwright and Chromium, Python 3 with NumPy, and ffmpeg.
