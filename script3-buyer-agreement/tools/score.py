# Original West-Coast cool-jazz combo for Script 3 (vibraphone, jazz bass, finger snaps, hi-hat ticks, muted trumpet).
# No brush swishes (they mask the voice). Cut to the narration: K times from film.js.
# run from the library root: .venv/bin/python <project>/tools/score.py <project>
import sys, os, json
import numpy as np, soundfile as sf
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, hp, noise, t_
P = sys.argv[1]
DUR = 41.6; N = int(DUR * SR)
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT; SW = 2 / 3
S.seed(21)
ev = []; drums = np.zeros((N, 2), np.float32)
def chord(t, notes, vel=.3, dur=1.2, pan=.1, inst='vibraphone'):
    for k, p in enumerate(notes): ev.append(dict(t=t + k * .006, inst=inst, pitch=p, dur=dur, vel=vel, pan=pan + .08 * (k - 1.5)))
def bass(t, p, vel=.62, dur=None): ev.append(dict(t=t, inst='jazz_bass', pitch=p, dur=dur or BEAT * .95, vel=vel, pan=-.12))
def walk(t0, notes, vel=.6):
    for k, p in enumerate(notes): bass(t0 + k * BEAT, p, vel + (.06 if k % 4 == 0 else 0))
def tap(t, g=1.0, pan=.15):
    d = .07; x = bp(noise(d), 3000, 11000) * np.exp(-t_(d) / .018); add(drums, (x / (np.abs(x).max() + 1e-9) * .22 * g).astype(np.float32), t, 1.0, pan)
def snap(t, g=1.0, pan=-.25):
    d = .06; tt = t_(d); x = hp(noise(d), 1400) * np.exp(-tt / .012) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt / .006) * .6
    add(drums, (x / (np.abs(x).max() + 1e-9) * .30 * g).astype(np.float32), t, 1.0, pan)
def groove(t0, t1, snaps=True, g=1.0):
    nb = int((t1 - t0) / BEAT + 1e-6)
    for b in range(nb):
        t = t0 + b * BEAT
        tap(t, .5 * g, .2 if b % 2 else -.1)
        if b % 2 == 1 and snaps: snap(t + .01, .85 * g)
        if b % 2 == 1 and t + BEAT * SW < t1: tap(t + BEAT * SW, .35 * g, .25)

K = json.load(open(os.path.join(P, 'work', 'k.json')))
# ---- hook (0.35 - 4.95): D minor, tense; stab on the lock, the fall, the landing, "THIS"
DM, A7, BB, GM = ['F3', 'A3', 'C4', 'E4'], ['G3', 'C#4', 'E4', 'A#4'], ['A3', 'D4', 'F4', 'C5'], ['A#3', 'D4', 'F4', 'A4']
chord(K['slam'] + .03, ['D4', 'F4', 'G#4', 'B4'], .46, .8)                      # a diminished stab on the slam
walk(K['slam'] + .5, ['D2', 'D2', 'C#2', 'C2', 'B1', 'A#1', 'A1'], .58)
for k, p in enumerate(['A5', 'G#5', 'G5', 'F#5', 'F5']): ev.append(dict(t=K['fall0'] + k * .09, inst='vibraphone', pitch=p, dur=.4, vel=.22, pan=.3))
chord(K['land'], DM, .36, .9); bass(K['land'], 'D2', .7, BEAT * 1.6)
chord(K['THIS'], A7, .34, .7); bass(K['THIS'], 'A1', .66)
groove(K['slam'] + .5, K['toCal'] - .1, snaps=False, g=.7)
# ---- since 2024 (4.95 - 11.72): F major, light swing; the seal lands on a bright chord
FM9, DM9, GM9, C13 = ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['A#3', 'D4', 'F4', 'A4'], ['A#3', 'D4', 'E4', 'A4']
t0 = K['toCal']
for i, (c, w) in enumerate([(FM9, ['F2', 'G2', 'A2', 'C#3']), (DM9, ['D3', 'C3', 'A2', 'G#2']), (GM9, ['G2', 'A2', 'A#2', 'B2'])]):
    t = t0 + i * BAR; walk(t, w); chord(t + BEAT * (1 + SW), c, .22, .45)
chord(K['seal'], ['F4', 'A4', 'C5', 'E5'], .42, 1.4)
walk(t0 + 3 * BAR, ['C3', 'A#2', 'A2', 'G2'])
chord(t0 + 3 * BAR, C13, .24, .5)
groove(t0, K['toThree'] - .05)
# ---- it says 3 things (11.72 - 21.3): F major, one rising vibes note per check
t0 = K['toThree']
prog = [(FM9, ['F2', 'A2', 'C3', 'A2']), (DM9, ['D2', 'F2', 'A2', 'G#2']), (GM9, ['G2', 'A#2', 'D3', 'C#3']), (C13, ['C3', 'A#2', 'G2', 'E2'])]
i = 0; t = t0
while t < K['toNeg'] - .3:
    c, w = prog[i % 4]; walk(t, [p for k, p in enumerate(w) if t + k * BEAT < K['toNeg'] - .2]); chord(t + BEAT * (1 + SW), c, .2, .45)
    t += BAR; i += 1
chord(K['three'], ['C4', 'F4', 'A4', 'C5'], .36, .9)
for tc, p in [(K['chk1'], 'C6'), (K['chk2'], 'D6'), (K['chk3'], 'E6')]: ev.append(dict(t=tc, inst='vibraphone', pitch=p, dur=.9, vel=.38, pan=.3))
groove(t0, K['toNeg'] - .1)
# ---- the part most people don't know (21.3 - 23.4): thin, then out
chord(K['toNeg'], DM9, .2, 1.6); bass(K['toNeg'], 'D2', .55, BEAT * 3)
chord(K['toNeg'] + BAR * .5, GM9, .16, 1.0); bass(K['toNeg'] + BAR * .5, 'G1', .5, BEAT * 2)
QUIET0, QUIET1 = 23.40, K['neg']
# ---- NEGOTIABLE (24.84): bright G6/9, up a step, the groove comes back
G69, EM9, AM9, D13, GM9F = ['B3', 'E4', 'A4', 'D5'], ['G3', 'B3', 'D4', 'F#4'], ['C4', 'E4', 'G4', 'B4'], ['C4', 'E4', 'F#4', 'B4'], ['B3', 'D4', 'F#4', 'A4']
chord(K['neg'], G69, .48, 1.8); bass(K['neg'], 'G1', .74, BEAT * 2)
t0 = K['neg'] + BEAT * 2
for i, (c, w) in enumerate([(EM9, ['E2', 'F#2', 'G2', 'G#2']), (AM9, ['A2', 'C3', 'E3', 'D3']), (D13, ['D3', 'C3', 'A2', 'F#2']), (GM9F, ['G2', 'B2', 'D3', 'B2'])]):
    t = t0 + i * BAR
    if t >= K['toAsk']: break
    walk(t, w, .56); chord(t + BEAT * (1 + SW), c, .2, .45)
groove(K['neg'] + BEAT, K['toAsk'] - .1, g=.8)
chord(K['x'], ['C#4', 'G4', 'A#4'], .3, .5)                                      # the red X: a sour little stab
# ---- ask me anything (34.95 - 37.8) and the logo (38.12 - end)
chord(K['askme'], AM9, .34, .9); walk(K['askme'], ['A2', 'C3', 'D3', 'F#2', 'G2'], .58)
for k, p in enumerate(['D5', 'B4', 'G4']): ev.append(dict(t=K['drop'] + .1 + k * .385, inst='vibraphone', pitch=p, dur=.4, vel=.26, pan=.3))
groove(K['toAsk'], K['irisOut'], g=.7)
chord(K['logo'], GM9F + ['D5'], .44, 3.2); bass(K['logo'], 'G1', .72, 3.0); snap(K['logo'] + .02, 1.0)
for k, p in enumerate(['D5', 'F#5', 'A5', 'D6']): ev.append(dict(t=K['logo'] + .35 + k * .09, inst='vibraphone', pitch=p, dur=2.0, vel=.2, pan=.35))

mus = S.render(ev, dur=DUR, master=False)
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N] + drums
mus = S.room(mus.astype(np.float32), size=.35, mix=.18)
tt = np.arange(N) / SR
gate = np.ones(N, np.float32)
for a, b in [(0.0, K['slam'] + .02), (QUIET0, QUIET1 - .01)]:                   # silences: before the slam, before NEGOTIABLE
    fo = np.clip((tt - a) / .06, 0, 1) if a > 0 else np.ones(N); fi = np.clip((tt - b) / .015, 0, 1); gate *= 1 - fo * (1 - fi)
mus *= gate[:, None]
mus *= np.clip((DUR - tt) / .5, 0, 1)[:, None]
mus = mus / (np.abs(mus).max() + 1e-9) * .8
sf.write(os.path.join(P, 'work/music.wav'), mus.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR)
