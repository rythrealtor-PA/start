"""Sound for "Before You Tour" (0-48.5 s): the narration + pencil on paper + a small acoustic score.

- Foley is driven by the page (events.json: one event per mark, lead taps, canvas gestures, the re-register).
- Score: 88 bpm (bar = 2.727 s), G major. Fingerpicked nylon guitar, double bass (root and fifth), a soft egg shaker
  on the off-beats once the clauses start, and one kalimba / vibraphone accent per new idea.
  Near-silence (music out, pencil and room only) from the end of the clauses to the re-register (24.75-28.8 s):
  the first music after it is the bright chord when the pay clause turns mustard ("that pay is negotiable").
- Narration: voices/<id>.wav at voices/cues.json "start"; compressed, ~10 dB (RMS) above the music, which dips in
  300 Hz-4 kHz and ducks while the voice speaks. Mastered later by mux.sh (-14 LUFS).
Run from the library root:  .venv/bin/python <project>/mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, compress, limit, click

HERE = os.path.dirname(os.path.abspath(__file__))
D = json.load(open(os.path.join(HERE, 'events.json')))
DUR = float(D['dur']); EV = D['ev']; N = int(round(DUR * SR)); FULL = DUR
tt = np.arange(N) / SR
rng = np.random.default_rng(7)
VO = json.load(open(os.path.join(HERE, 'voices', 'cues.json')))

# ---------------- pencil foley (driven by the marks) ----------------
def activity(kinds):
    a = np.zeros(N); pw = np.zeros(N)
    for e in EV:
        if e['type'] not in kinds: continue
        i0 = int(e['t'] * SR); i1 = min(N, int((e['t'] + max(e['d'], 0.035)) * SR))
        if i1 <= i0: continue
        n = i1 - i0; env = np.ones(n); r = min(n // 3, int(0.01 * SR))
        if r > 0: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    pan = np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0)
    level = 1 - np.exp(-a * 1.1); k = int(0.015 * SR); ker = np.ones(k) / k
    return np.convolve(level, ker, 'same'), np.convolve(pan, ker, 'same')
def tooth_noise(lo, hi, grain_hz, depth, seed):
    r = np.random.default_rng(seed); x = bp(r.standard_normal(N), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(N)), grain_hz, 1); g = g / (np.percentile(g, 95) + 1e-9)
    return x * ((1 - depth) + depth * np.clip(g, 0, 2.5))
def hand(rate, seed, sharp=1.0):
    r = np.random.default_rng(seed); ph = np.cumsum(rate * (1 + 2.5 * lp(r.standard_normal(N), 3, 1)) / SR) * 2 * np.pi
    return (0.5 + 0.5 * np.abs(np.sin(ph))) ** sharp
def pan_st(x, pan):
    th = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)
fol = np.zeros((N, 2))
lv, pn = activity(['pencil']); fol += pan_st(tooth_noise(700, 4200, 380, 0.9, 1) * hand(5, 2) * lv, pn * 0.55) * 0.26
lv, pn = activity(['light']); fol += pan_st(tooth_noise(1400, 5200, 500, 0.9, 3) * hand(7, 4) * lv, pn * 0.55) * 0.10
lv, pn = activity(['write']); fol += pan_st(tooth_noise(900, 4800, 450, 0.92, 5) * hand(10, 6, 1.6) * lv, pn * 0.55) * 0.25
lv, pn = activity(['color']); fol += pan_st(tooth_noise(320, 2600, 220, 0.75, 7) * hand(13, 8, 2.0) * lv, pn * 0.55) * 0.21
for e in EV:
    t, d, p = e['t'], e['d'], e.get('pan', 0)
    if e['type'] == 'tap':
        add(fol, hp(click(pitch=0.7 + rng.random() * 0.25, v=1.0), 1800) * 0.035, t, 1.0, p * 0.5)
    elif e['type'] in ('gesture', 'punch'):     # the sheet sliding under two fingers
        n = int(d * SR); x = lp(hp(rng.standard_normal(n), 150), 1300, 2); u = np.linspace(0, 1, n); env = np.sin(np.pi * u) ** 1.5
        g = np.stack([x * env, np.roll(x, 211) * env], 1) * (0.05 if e['type'] == 'gesture' else 0.07)
        i0 = int(t * SR); i1 = min(N, i0 + n); fol[i0:i1] += g[:i1 - i0]
room = lp(rng.standard_normal(N), 420, 2) * 0.003
fol += np.stack([room, np.roll(room, 1013)], 1)

# ---------------- score ----------------
BEAT = 60 / 88; BAR = 4 * BEAT
VO_ = {   # voicings (MIDI): bass note for the guitar's thumb, then the arpeggio notes; double-bass root and fifth
    'G': ([43, 50, 55, 59, 62], 31, 38), 'C/G': ([43, 52, 55, 60, 64], 31, 36), 'Em7': ([40, 47, 50, 55, 59], 28, 35),
    'Cmaj7': ([48, 52, 55, 59, 64], 36, 43), 'D': ([50, 57, 62, 66, 69], 38, 33), 'Dsus': ([50, 57, 62, 67, 69], 38, 33),
    'D/F#': ([42, 50, 57, 62, 66], 30, 33), 'Gmaj9': ([43, 59, 62, 66, 69], 31, 38)}
CHART = ['G', 'C/G', 'G', 'Em7', 'Cmaj7', 'D', 'Cmaj7', 'D', 'Em7', 'Dsus', 'Em7', 'D', 'G', 'D/F#', 'Em7', 'Cmaj7', 'D', 'G']
QUIET = [(24.75, 28.80)]                          # near-silence before the re-register
quiet = lambda t: any(a <= t < b for a, b in QUIET)
END = 46.15                                       # the whole page: the last chord lands here and rings
ev = []
PAT = [0, 2, 3, 4, 1, 3, 2, 4]                    # fingerpicking: thumb, then up and down the voicing on the eighths
for b, name in enumerate(CHART):
    t0 = b * BAR
    if t0 >= END - 0.05: break
    vo, root, fifth = VO_[name]
    for k in range(8):
        t = t0 + k * BEAT / 2 + (0.035 if k % 2 else 0)            # a gentle lilt on the off-beats
        if t < 0.25 or quiet(t) or t >= END - 0.1: continue
        sparse = b == 0
        if sparse and k % 2: continue
        v = (0.40 if k == 0 else 0.27 + 0.04 * (k % 3)) * (0.8 if 25 < t < 31.2 else 1)
        ev.append(dict(t=t, inst='guitar_nylon', pitch=vo[PAT[k]], dur=BEAT * 1.6, vel=v, pan=-0.2 + 0.08 * PAT[k]))
    if b >= 1:
        for beat, p in ((0, root), (2, fifth)):
            t = t0 + beat * BEAT
            if quiet(t) or t >= END - 0.1: continue
            ev.append(dict(t=t, inst='jazz_bass', pitch=p, dur=BEAT * 1.7, vel=0.6, pan=-0.05))
for i in range(int(FULL / (BEAT / 2))):                            # the shaker, from the clauses on
    t = i * BEAT / 2 + BEAT / 4
    if t < 16.4 or quiet(t) or t > END - 0.1: continue
    ev.append(dict(t=t, inst='world_perc', pitch='egg_shaker_soft', dur=0.2, vel=0.16 + 0.08 * (i % 2), pan=0.3))
# landings: the re-register (28.84) and the whole page (46.15); the last chord rings to the end
for T, ch in [(28.84, 'Gmaj9'), (END, 'G')]:
    vo, root, fifth = VO_[ch]
    for j, p in enumerate(vo + [vo[2] + 12]):
        ev.append(dict(t=T + j * 0.03, inst='guitar_nylon', pitch=p, dur=2.4, vel=0.46, pan=-0.25 + j * 0.08))
    ev.append(dict(t=T, inst='jazz_bass', pitch=root, dur=2.4, vel=0.66, pan=0))
    ev.append(dict(t=T, inst='vibraphone', pitch=[71, 74, 78][0] if ch == 'Gmaj9' else 74, dur=2.0, vel=0.34, pan=0.25))
    ev.append(dict(t=T + 0.02, inst='vibraphone', pitch=78 if ch == 'Gmaj9' else 79, dur=2.0, vel=0.28, pan=0.3))
# one kalimba note per new idea (house, sheet, title, 2024, the arrow, each clause, bubbles, checklist, the bubble)
for t, p, v in [(0.62, 67, 0.40), (3.62, 62, 0.36), (7.70, 71, 0.36), (9.48, 67, 0.36), (13.50, 69, 0.34),
                (17.12, 64, 0.34), (19.42, 67, 0.34), (21.66, 69, 0.34), (23.74, 71, 0.36),
                (31.40, 62, 0.34), (32.18, 66, 0.32), (34.56, 64, 0.34), (35.62, 67, 0.34), (37.34, 71, 0.34), (40.82, 69, 0.36)]:
    ev.append(dict(t=t, inst='kalimba', pitch=p, dur=1.6, vel=v, pan=0.22))
S.seed(13)
music = S.render(ev, dur=FULL + 2.5, master=False)[:N]
if len(music) < N: music = np.vstack([music, np.zeros((N - len(music), 2))])
music = S.room(music.astype(np.float32), size=0.3, mix=0.16)[:N]
music *= np.clip((FULL - tt) / 1.4, 0, 1)[:, None] ** 1.3

# ---------------- narration ----------------
voice = np.zeros((N, 2)); speak = np.zeros(N)
for vid, st in VO['start'].items():
    x, sr = sf.read(os.path.join(HERE, 'voices', vid + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, sr); x = hp(x, 80)
    x = compress(x / (np.abs(x).max() + 1e-9) * 0.6, thr=0.18, ratio=3.0)
    s = int(round(st * SR)); a, b = max(0, s), min(N, s + len(x))
    voice[a:b] += np.stack([x[a - s:b - s]] * 2, 1)
    speak[max(0, s - int(0.15 * SR)):min(N, s + len(x) + int(0.25 * SR))] = 1
k = int(0.12 * SR); speak = np.convolve(speak, np.ones(k) / k, 'same')
mid = np.stack([bp(music[:, c], 300, 4000, 2) for c in (0, 1)], 1)
music = music - mid * (0.55 * speak)[:, None]
music *= (1 - 0.45 * speak)[:, None]
rms = lambda x, m: np.sqrt(np.mean(x[m] ** 2) + 1e-12)
on = speak > 0.5
mon = on & (np.abs(music.mean(1)) > 1e-6)
vg = 10 ** (10 / 20) * rms(music.mean(1), mon) / rms(voice.mean(1), voice.mean(1) != 0)
voice *= vg
mix = voice + music + fol * (1 - 0.35 * speak)[:, None] * 0.9
mix = np.stack([compress(mix[:, 0], thr=0.35, ratio=2.2), compress(mix[:, 1], thr=0.35, ratio=2.2)], 1)
mix = np.stack([limit(mix[:, 0]), limit(mix[:, 1])], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('mix', mix.shape, 'peak', round(float(np.abs(mix).max()), 3), '| voice vs music while speaking (dB)', round(db(voice.mean(1)[mon]) - db(music.mean(1)[mon]), 1))
cr = S.credits(['guitar_nylon', 'jazz_bass', 'world_perc', 'vibraphone', 'kalimba'])
open(os.path.join(HERE, 'out', 'instruments.txt'), 'w').write('\n'.join(cr) if isinstance(cr, list) else str(cr))
