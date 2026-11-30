# Original West-Coast cool-jazz combo for "Don't Be Matthew" (vibraphone, jazz bass, brushes, snaps, muted trumpet),
# cut to the presenter's own words: sections, stops and silences follow film.js K times.
# run from the library root: .venv/bin/python <project>/tools/score.py <project>
import sys, os, json, math
import numpy as np, soundfile as sf
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, hp, lp, noise, t_
P = sys.argv[1]
DUR = 37.4; N = int(DUR * SR)
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT; SW = 2 / 3          # swung eighths
S.seed(11); rng = np.random.default_rng(5)
ev = []                                                            # sampler events
drums = np.zeros((N, 2), np.float32)

def chord(t, notes, vel=.3, dur=1.2, pan=.1, inst='vibraphone'):
    for k, p in enumerate(notes): ev.append(dict(t=t + k * .006, inst=inst, pitch=p, dur=dur, vel=vel, pan=pan + .08 * (k - 1.5)))
def bass(t, p, vel=.62, dur=None): ev.append(dict(t=t, inst='jazz_bass', pitch=p, dur=dur or BEAT * .95, vel=vel, pan=-.12))
def brush_sweep(t, d, g=1.0, pan=0.0):
    return                                                         # brushes removed at the creator's request (they masked the voice)
    x = bp(noise(d), 1800, 9000) * np.sin(np.pi * np.clip(t_(d) / d, 0, 1)) ** 1.5
    add(drums, (x / (np.abs(x).max() + 1e-9) * .16 * g).astype(np.float32), t, 1.0, pan)
def brush_tap(t, g=1.0, pan=.15):
    d = .09; x = bp(noise(d), 2500, 11000) * np.exp(-t_(d) / .022)
    add(drums, (x / (np.abs(x).max() + 1e-9) * .30 * g).astype(np.float32), t, 1.0, pan)
def snap(t, g=1.0, pan=-.25):
    d = .06; tt = t_(d)
    x = hp(noise(d), 1400) * np.exp(-tt / .012) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt / .006) * .6
    add(drums, (x / (np.abs(x).max() + 1e-9) * .34 * g).astype(np.float32), t, 1.0, pan)
def groove(t0, t1, half=False, snaps=True, g=1.0):
    nb = int((t1 - t0) / BEAT + 1e-6)
    for b in range(nb):
        t = t0 + b * BEAT
        if half:
            if b % 2 == 0: brush_sweep(t, BEAT * 1.8, .8 * g, -.2 if b % 4 == 0 else .2)
            if b % 4 == 2: brush_tap(t, .8 * g)
        else:
            brush_sweep(t, BEAT * .95, .7 * g, -.2 if b % 2 == 0 else .2)
            if b % 2 == 1:
                brush_tap(t, g);
                if snaps: snap(t + .012, .9 * g)
            if b % 4 == 3 and t + BEAT * SW < t1: brush_tap(t + BEAT * SW, .5 * g)
def walk(t0, notes, vel=.62):
    for k, p in enumerate(notes): bass(t0 + k * BEAT, p, vel + (.06 if k % 4 == 0 else 0))

K = {'x1': 10.50, 'x2': 11.40, 'guess': 13.26, 'toAd': 14.04, 'toCut': 21.28, 'dropA': 22.62, 'dropB': 23.42, 'toSold': 24.98, 'sold': 25.30,
     'minus': 27.00, 'toSad': 28.90, 'nearSil': 29.50, 'title': 30.64, 'up': 32.56, 'cta': 33.98, 'end': 35.52}

# ---- A: "This is Matthew" (0 – 9.58) F major, light swing
FM9, DM9, GM9, C13 = ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['A#3', 'D4', 'F4', 'A4'], ['A#3', 'D4', 'E4', 'A4']
chord(0.0, FM9, .42, 1.8)
for i, (c, w) in enumerate([(FM9, ['F2', 'G2', 'A2', 'C#3']), (DM9, ['D3', 'C3', 'A2', 'G#2']), (GM9, ['G2', 'A2', 'A#2', 'B2']), (C13, ['C3', 'A#2', 'G2', 'E2'])]):
    t = i * BAR; walk(t, w)
    if i: chord(t, c, .30, .5)
    chord(t + BEAT * (1 + SW), c, .24, .45)
walk(4 * BAR, ['F2', 'A2'])
chord(4 * BAR, FM9, .30, .6)
groove(0.0, 9.58)
# the price lands (7.30): a vibes run up to the ding
for k, p in enumerate(['C5', 'E5', 'G5', 'A5', 'C6']): ev.append(dict(t=6.62 + k * .13, inst='vibraphone', pitch=p, dur=.5, vel=.24 + .03 * k, pan=.3))
# ---- B: the mistake (9.58 – 13.26): Bb, then tension stabs on each ✗, a walk down to the stop
B9 = ['D4', 'F4', 'A4', 'C5']
walk(9.58, ['A#1', 'D2', 'F2', 'A2', 'G#2', 'G2', 'F#2', 'F2'])
chord(9.58, B9, .30, .8)
chord(K['x1'] - .02, ['F3', 'B3', 'D#4', 'G4'], .44, .5); chord(K['x2'] - .02, ['A#3', 'E4', 'G#4', 'D#5'], .44, .5)
walk(9.58 + 8 * BEAT, ['E2', 'D#2', 'D2', 'C#2'], .58)
bass(K['guess'] - .02, 'A1', .7, .25)
groove(9.58, K['guess'] - .05, snaps=False, g=.8)
# ---- silence (13.26 – 14.04): room tone only
# ---- C: the dead months (14.04 – 22.62), D minor half-time
DMIN, BB7, GM9b, A7B9 = ['F3', 'A3', 'C4', 'E4'], ['A3', 'D4', 'F4'], ['A#3', 'D4', 'F4', 'A4'], ['G3', 'C#4', 'E4', 'A#4']
prog = [(DMIN, 'D2', 'A2'), (BB7, 'A#1', 'F2'), (GM9b, 'G2', 'D2'), (A7B9, 'A1', 'E2')]
t = K['toAd']; i = 0
while t < K['dropA'] - .2:
    c, b1, b2 = prog[i % 4]; chord(t, c, .26, 1.7); bass(t, b1, .64, BEAT * 1.9)
    if t + 2 * BEAT < K['dropA'] - .1: bass(t + 2 * BEAT, b2, .56, BEAT * 1.9)
    t += BAR; i += 1
groove(K['toAd'], K['dropA'] - .1, half=True, g=.9)
# ---- D: drop-out on "nothing happened" (22.62 – 23.42), then "he cut it again"
chord(K['dropB'], A7B9, .28, 1.0); bass(K['dropB'], 'A1', .64, BEAT * 1.9)
groove(K['dropB'], K['toSold'], half=True, g=.8)
# ---- E: sold for less (24.44 – 29.5)
chord(K['toSold'], DMIN, .22, 1.0); bass(K['toSold'], 'D2', .6, BEAT * 1.4)
chord(K['sold'], ['F3', 'A3', 'C#4', 'E4'], .40, 1.4); bass(K['sold'], 'D2', .74, BEAT * 2.5)
chord(26.58, GM9b, .22, 1.2); bass(26.58, 'G1', .58, BEAT * 1.8)
for k, (p, d) in enumerate([('A#4', .24), ('A4', .24), ('G#4', .24), ('G4', 1.0)]):     # the wah-wah on −$50K
    ev.append(dict(t=K['minus'] + .02 + k * .26, inst='trumpet_mute', pitch=p, dur=d, vel=.5, pan=.2, attack=.03, release=.25))
chord(K['toSad'], ['F3', 'A3', 'D4'], .16, 1.0)
groove(K['toSold'], K['minus'] - .1, half=True, g=.6)
# ---- near-silence (29.5 – 30.0), then F: "Don't be Matthew" (30.0 – end), G major, up a step
G69, EM9, AM9, D13, GM9F = ['B3', 'E4', 'A4', 'D5'], ['G3', 'B3', 'D4', 'F#4'], ['C4', 'E4', 'G4', 'B4'], ['C4', 'E4', 'F#4', 'B4'], ['B3', 'D4', 'F#4', 'A4']
t0 = K['title']
chord(t0, G69, .44, 1.6)
walk(t0, ['G2', 'A2', 'B2', 'D3', 'E2', 'F#2'])
chord(t0 + BAR, EM9, .28, .5); chord(t0 + BAR + BEAT * (1 + SW), EM9, .22, .45)
for k, p in enumerate(['G4', 'B4', 'D5', 'F#5', 'A5', 'B5']): ev.append(dict(t=K['up'] + k * .1, inst='vibraphone', pitch=p, dur=.6, vel=.26 + .02 * k, pan=.3))
chord(K['cta'] + .04, AM9, .34, .9); bass(K['cta'] + .04, 'A2', .66); bass(K['cta'] + .04 + BEAT, 'C3', .6); bass(K['cta'] + .04 + 2 * BEAT, 'D3', .6)
chord(K['cta'] + .04 + 2 * BEAT, D13, .28, .5)
groove(t0, K['end'] - .05, g=.9)
# the ending: Gmaj9 + low G + a snap, ringing out to the last frame
chord(K['end'], GM9F, .40, 3.0); bass(K['end'], 'G1', .72, 2.6); snap(K['end'] + .02, 1.0)
for k, p in enumerate(['D5', 'F#5', 'A5', 'D6']): ev.append(dict(t=K['end'] + .3 + k * .09, inst='vibraphone', pitch=p, dur=1.6, vel=.18, pan=.35))
brush_sweep(K['end'], 1.2, .8)

mus = S.render(ev, dur=DUR, master=False)
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N] + drums
mus = S.room(mus.astype(np.float32), size=.35, mix=.18)
tt = np.arange(N) / SR
gate = np.ones(N, np.float32)                                         # the silences (music fully out)
for a, b in [(K['guess'] + .02, K['toAd'] - .01), (K['dropA'], K['dropB'] - .02), (K['nearSil'], K['title'] - .01)]:
    fo = np.clip((tt - a) / .06, 0, 1); fi = np.clip((tt - b) / .02, 0, 1); gate *= 1 - fo * (1 - fi)
mus *= gate[:, None]
mus *= np.clip((DUR - tt) / .4, 0, 1)[:, None]
mus = mus / (np.abs(mus).max() + 1e-9) * .8
os.makedirs(os.path.join(P, 'work'), exist_ok=True)
sf.write(os.path.join(P, 'work/music.wav'), mus.astype(np.float32), SR, subtype='PCM_24')
json.dump(sorted({e['inst'] for e in ev}), open(os.path.join(P, 'work/music_instruments.json'), 'w'))
print('ok', DUR, sorted({e['inst'] for e in ev}))
