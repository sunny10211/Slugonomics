"""Narration for a Slugonomics episode, voiced with ElevenLabs.

    python3 video/voice.py <ep> <lang>            # synthesize (cached) and schedule
    python3 video/voice.py <ep> <lang> --dry      # schedule with estimated lengths, no API calls

Reads video/vo/<lang>.json: {ep: [[cue_seconds, text], ...]}. Each line starts at
its cue (when the matching visual appears) or just after the previous line ends,
whichever is later. A line that would run into the next chapter is re-voiced up to
up to 12% faster (pitch-preserving stretch). Writes video/out/<ep>-<lang>.voice.wav (the narration track) and
video/out/<ep>-<lang>.voice.json (the schedule), which audio.py mixes under.

Auth: the environment's network secret for api.elevenlabs.io adds the key, or
set ELEVENLABS_API_KEY. Voice and model: ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL.
Audio is cached in video/vo/cache/ by text + voice + settings (not committed).
"""
import hashlib, json, os, subprocess, sys, time, urllib.error, urllib.request, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 44100
VOICE = os.environ.get('ELEVENLABS_VOICE_ID', 'EXAVITQu4vr4xnSDxMaL')
MODEL = os.environ.get('ELEVENLABS_MODEL', 'eleven_v4')
GAP = 0.22          # breath between lines
MAX_SPEED = 1.12
CHAPTER_SLACK = 0.6  # a line may spill this far into the next chapter


def settings():
    return {'stability': 0.5, 'similarity_boost': 0.75}


def synth(text, prev, nxt, speed=1.0):
    body = {'text': text, 'model_id': MODEL, 'voice_settings': settings(),
            'previous_text': prev or None, 'next_text': nxt or None, 'seed': 7}
    key = hashlib.sha1(json.dumps([VOICE, body], sort_keys=True).encode()).hexdigest()[:16]
    cache = os.path.join(HERE, 'vo', 'cache'); os.makedirs(cache, exist_ok=True)
    mp3 = os.path.join(cache, key + '.mp3')
    if not os.path.exists(mp3):
        req = urllib.request.Request(
            f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128',
            data=json.dumps(body).encode(), method='POST',
            headers={'Content-Type': 'application/json', 'Accept': 'audio/mpeg',
                     **({'xi-api-key': os.environ['ELEVENLABS_API_KEY']} if os.environ.get('ELEVENLABS_API_KEY') else {})})
        for attempt in range(4):
            try:
                with urllib.request.urlopen(req, timeout=120) as r:
                    data = r.read()
                break
            except urllib.error.HTTPError as e:
                msg = e.read().decode(errors='replace')[:300]
                if attempt == 3 or e.code not in (401, 429, 500, 502, 503): sys.exit(f'ElevenLabs {e.code}: {msg}')
                print(f'  retry after {e.code}: {msg}', file=sys.stderr); time.sleep(8 * (attempt + 1))
        open(mp3, 'wb').write(data)
    # eleven_v4 ignores the speed setting, so tighten with a pitch-preserving time stretch
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-af', f'atempo={speed:.3f}', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, '<i2').astype(np.float32) / 32768
    # trim leading/trailing silence so cues land on the first syllable
    nz = np.where(np.abs(x) > 0.01)[0]
    if len(nz): x = x[max(0, nz[0] - int(.03 * SR)):nz[-1] + int(.08 * SR)]
    return x


def estimate(text, lang, speed):
    n = len(text.split()) / 2.7 if lang in ('en', 'es') else len(text.replace(' ', '')) / (6.8 if lang == 'ko' else 4.8)
    return np.zeros(int(n / speed * SR), np.float32)


def main(ep, lang, dry=False):
    lines = json.load(open(os.path.join(HERE, 'vo', f'{lang}.json')))[ep]
    spec = json.load(open(os.path.join(HERE, 'out', f'{ep}-{lang}.cues.json')))
    dur = spec['duration']
    S = _strings_chapters(ep, lang)
    track = np.zeros(int(dur * SR) + SR, np.float32)
    sched, end, warn = [], 0.0, []
    for i, (cue, text) in enumerate(lines):
        nxt_ch = next((c for c in S if c > cue + 0.01), dur - 0.4)
        prev = lines[i - 1][1] if i else ''
        nxt = lines[i + 1][1] if i + 1 < len(lines) else ''
        speed = 1.0
        while True:
            x = estimate(text, lang, speed) if dry else synth(text, prev, nxt, speed)
            start = max(cue, end + GAP)
            stop = start + len(x) / SR
            if stop <= nxt_ch + CHAPTER_SLACK or speed >= MAX_SPEED: break
            speed = min(MAX_SPEED, speed + 0.06)
        if stop > nxt_ch + CHAPTER_SLACK: warn.append(f'{cue}: ends {stop:.1f}s, chapter at {nxt_ch}s')
        if start - cue > 1.5: warn.append(f'{cue}: starts {start - cue:.1f}s late')
        j = int(start * SR); track[j:j + len(x)] += x[:len(track) - j]
        sched.append({'cue': cue, 'start': round(start, 2), 'end': round(stop, 2), 'speed': speed, 'text': text})
        end = stop
    track = track[:int(dur * SR)]
    base = os.path.join(HERE, 'out', f'{ep}-{lang}.voice')
    json.dump({'voice': VOICE, 'model': MODEL, 'lines': sched, 'warnings': warn}, open(base + '.json', 'w'), ensure_ascii=False, indent=1)
    if not dry:
        pcm = (np.clip(track, -1, 1) * 32767).astype('<i2')
        with wave.open(base + '.wav', 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
        # Committed copy of the spoken timings: video/site-data.mjs builds the
        # captions and transcript from it. Run site-data.mjs after narrating.
        os.makedirs(os.path.join(HERE, 'vo', 'timing'), exist_ok=True)
        json.dump({'voice': VOICE, 'model': MODEL, 'lines': [[x['start'], x['end'], x['text']] for x in sched]},
                  open(os.path.join(HERE, 'vo', 'timing', f'{ep}-{lang}.json'), 'w'), ensure_ascii=False, indent=0)
    print(f'{ep}/{lang}: {len(sched)} lines', *(['  ! ' + x for x in warn] or ['  fits']), sep='\n')


def _strings_chapters(ep, lang):
    """Chapter start times, from the episode's strings file (the same ones the site shows)."""
    src = open(os.path.join(HERE, 'episodes', f'{ep}.str.js'), encoding='utf8').read()
    js = f"global.window={{}};eval(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(window.STR['{lang}'].ch.map(c=>c[0])))"
    out = subprocess.run(['node', '-e', js], input=src, capture_output=True, text=True, check=True).stdout
    return json.loads(out)


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    main(a[0], a[1], dry='--dry' in sys.argv)
