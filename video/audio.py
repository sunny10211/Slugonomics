"""Sound track for a Slugonomics episode: a quiet synthesized music bed plus
UI sound effects placed at the cue times the episode emits.

    python3 video/audio.py out/paycheck-en.cues.json out/paycheck-en.wav

Everything is generated (no samples), so there is nothing to license."""
import json, os, sys, wave
import numpy as np

SR = 44100
rng = np.random.default_rng(11)


def tone(f, dur, decay=3.0, harm=(1, .35, .12), att=.004):
    t = np.arange(int(dur * SR)) / SR
    s = sum(a * np.sin(2 * np.pi * f * (i + 1) * t) for i, a in enumerate(harm))
    env = np.minimum(1, t / att) * np.exp(-decay * t)
    return s * env


def noise(dur):
    return rng.standard_normal(int(dur * SR))


def bandnoise(dur, lo, hi):
    n = noise(dur)
    spec = np.fft.rfft(n); fr = np.fft.rfftfreq(len(n), 1 / SR)
    spec[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(spec, len(n))


def env_ar(n, a, r):
    t = np.arange(n) / SR; d = n / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, (d - t) / max(r, 1e-4))


def norm(x, peak=1.0):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


SFX = {}
SFX['ding'] = lambda: norm(tone(1318.5, 1.4, 3.2, (1, .2)) + .6 * np.pad(tone(1975.5, 1.2, 3.5, (1, .15)), (int(.09 * SR), SR))[: int(1.4 * SR)], .5)
SFX['tick'] = lambda: norm(tone(2400, .05, 90, (1,)) + .3 * bandnoise(.05, 3000, 9000) * np.exp(-np.arange(int(.05 * SR)) / SR * 120), .28)
SFX['pop'] = lambda: norm(np.sin(2 * np.pi * np.cumsum(np.linspace(520, 880, int(.09 * SR))) / SR) * np.exp(-np.arange(int(.09 * SR)) / SR * 40), .3)
SFX['check'] = lambda: norm(np.sin(2 * np.pi * np.cumsum(np.linspace(760, 1320, int(.12 * SR))) / SR) * np.exp(-np.arange(int(.12 * SR)) / SR * 30), .3)
SFX['chime'] = lambda: norm(tone(880, 1.8, 2.2, (1, .3)) + .7 * tone(1318.5, 1.8, 2.6, (1, .2)) + .5 * tone(1760, 1.8, 3, (1,)), .38)


def _whoosh():
    d = .9; n = bandnoise(d, 300, 5000)
    t = np.arange(len(n)) / SR
    env = np.exp(-((t - .42) / .17) ** 2)
    return norm(n * env, .32)


def _paper():
    d = .34; n = bandnoise(d, 1500, 9000)
    t = np.arange(len(n)) / SR
    crackle = (rng.random(len(n)) < .01) * rng.standard_normal(len(n)) * .8
    return norm((n + crackle) * np.exp(-((t - .1) / .09) ** 2), .18)


def _marker():
    d = .5; n = bandnoise(d, 2000, 7000)
    t = np.arange(len(n)) / SR
    return norm(n * env_ar(len(n), .03, .12) * (0.7 + 0.3 * np.sin(2 * np.pi * 34 * t)), .16)


def _pen():
    d = .95; n = bandnoise(d, 1800, 8000)
    t = np.arange(len(n)) / SR
    return norm(n * env_ar(len(n), .03, .2) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 5 * t))), .17)


def _stamp():
    d = .4; t = np.arange(int(d * SR)) / SR
    thump = np.sin(2 * np.pi * np.cumsum(np.linspace(140, 55, len(t))) / SR) * np.exp(-t * 14)
    click = bandnoise(d, 800, 6000) * np.exp(-t * 60) * .5
    return norm(thump + click, .55)


def _rise():
    d = 1.0; t = np.arange(int(d * SR)) / SR
    s = np.sin(2 * np.pi * np.cumsum(np.linspace(220, 660, len(t))) / SR)
    return norm(s * env_ar(len(t), .5, .3), .14)


SFX.update(whoosh=_whoosh, paper=_paper, marker=_marker, pen=_pen, stamp=_stamp, rise=_rise)


def music(dur, quiet=()):
    """A soft four-chord bed at 96 bpm: pad, electric-piano arpeggio, light kick and shaker."""
    bpm = 96; beat = 60 / bpm; bar = 4 * beat
    N = int(dur * SR); out = np.zeros((N, 2))
    m = lambda n: 440 * 2 ** ((n - 69) / 12)
    chords = [[50, 57, 62, 66, 69, 76], [47, 54, 59, 62, 66, 73], [43, 50, 55, 59, 62, 69], [45, 52, 57, 61, 64, 71]]
    nbars = int(dur / bar) + 1
    for b in range(nbars):
        ch = chords[b % 4]; t0 = b * bar
        # pad
        L = int(bar * SR * 1.05); t = np.arange(L) / SR
        pad = sum(np.sin(2 * np.pi * m(n) * t * (1 + d)) for n in ch[:4] for d in (-.0015, .0015))
        pad *= np.minimum(1, t / .6) * np.minimum(1, (L / SR - t) / .5) * .018
        i0 = int(t0 * SR); seg = out[i0:i0 + L]; k = len(seg)
        seg[:, 0] += pad[:k]; seg[:, 1] += pad[:k]
        # arpeggio (eighth notes), panned
        pattern = [2, 3, 4, 5, 4, 3, 4, 2]
        for e, idx in enumerate(pattern):
            te = t0 + e * beat / 2
            if te >= dur: break
            note = tone(m(ch[idx]), .9, 5.5, (1, .45, .08)) * .05 * (1.0 if e % 2 == 0 else .7)
            j = int(te * SR); seg2 = out[j:j + len(note)]; k2 = len(seg2)
            pan = .5 + .25 * np.sin(e)
            seg2[:, 0] += note[:k2] * (1 - pan) * 1.4; seg2[:, 1] += note[:k2] * pan * 1.4
        # bass
        bnote = tone(m(ch[0] - 12), bar, 1.2, (1, .25)) * .06
        seg3 = out[i0:i0 + len(bnote)]; k3 = len(seg3)
        seg3[:, 0] += bnote[:k3]; seg3[:, 1] += bnote[:k3]
        # drums, after the cold open
        for q in range(4):
            tb = t0 + q * beat
            if tb < 7.5 or tb >= dur - 3 or any(a <= tb < z for a, z in quiet): continue
            if q in (0, 2):
                tt = np.arange(int(.25 * SR)) / SR
                kick = np.sin(2 * np.pi * np.cumsum(np.linspace(110, 45, len(tt))) / SR) * np.exp(-tt * 18) * .11
                j = int(tb * SR); s4 = out[j:j + len(kick)]; s4 += kick[:len(s4), None]
            sh = bandnoise(.06, 5000, 12000) * np.exp(-np.arange(int(.06 * SR)) / SR * 70) * .018
            j = int((tb + beat / 2) * SR); s5 = out[j:j + len(sh)]; s5 += sh[:len(s5), None]
    # master fade in/out
    t = np.arange(N) / SR
    fade = np.minimum(1, t / 1.5) * np.minimum(1, (dur - t) / 3.0)
    return out * fade[:, None]


def with_voice(bed, vo_wav, lines):
    """Narration on top; music and effects duck under each line (fast attack, slow release)."""
    with wave.open(vo_wav) as w:
        v = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float64) / 32768
    v = v[:len(bed)]; v = np.pad(v, (0, len(bed) - len(v)))
    duck = np.ones(len(bed))
    for ln in lines:
        a, z = int((ln['start'] - .18) * SR), int((ln['end'] + .35) * SR)
        duck[max(0, a):z] = 0.0
    # smooth the on/off gate into ~0.15 s attack and ~0.5 s release
    k = int(.15 * SR); g = np.convolve(duck, np.ones(k) / k, 'same')
    g = np.minimum(g, np.convolve(duck, np.ones(4 * k) / (4 * k), 'same') + .02)
    gain = 0.30 + 0.70 * np.clip(g, 0, 1)      # bed sits about 10 dB under the voice
    v = v / max(1e-9, np.max(np.abs(v))) * 0.92
    out = bed * gain[:, None] * 0.55 + v[:, None]
    return out / max(1e-9, np.max(np.abs(out))) * 0.95


def main(cue_file, out_wav):
    spec = json.load(open(cue_file))
    dur = spec['duration']
    quiet = [tuple(q) for q in spec.get('quiet', [])]
    mix = music(dur, quiet)
    cache = {}
    for c in spec['cues']:
        k = c['kind']
        if k not in cache: cache[k] = SFX[k]()
        s = cache[k] * c.get('gain', 1)
        j = int(c['t'] * SR); seg = mix[j:j + len(s)]
        seg += s[:len(seg), None]
    mix = np.tanh(mix * 1.6) / 1.6  # gentle limiter
    mix = mix / max(1e-9, np.max(np.abs(mix))) * 0.89
    vo = cue_file.replace('.cues.json', '.voice.wav')
    if os.path.exists(vo):
        mix = with_voice(mix, vo, json.load(open(vo.replace('.wav', '.json')))['lines'])
    pcm = (mix * 32767).astype('<i2')
    with wave.open(out_wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
