# Original West-Coast cool-jazz combo for Script 5 (vibraphone, jazz bass, finger snaps, hi-hat ticks, muted trumpet).
# No brush swishes. Party -> record scratch (music stops dead) -> tense -> the road map in G with a "level up" per stop.
# run from the library root: .venv/bin/python <project>/tools/score.py <project>
import sys, os, json
import numpy as np, soundfile as sf
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, hp, noise, t_
P = sys.argv[1]
DUR = 42.0; N = int(DUR * SR)
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT; SW = 2 / 3
S.seed(31)
ev = []; drums = np.zeros((N, 2), np.float32)
def chord(t, notes, vel=.3, dur=1.2, pan=.1, inst='vibraphone'):
    for k, p in enumerate(notes): ev.append(dict(t=t + k * .006, inst=inst, pitch=p, dur=dur, vel=vel, pan=pan + .08 * (k - 1.5)))
def bass(t, p, vel=.62, dur=None): ev.append(dict(t=t, inst='jazz_bass', pitch=p, dur=dur or BEAT * .95, vel=vel, pan=-.12))
def walk(t0, notes, vel=.6, stop=99):
    for k, p in enumerate(notes):
        if t0 + k * BEAT < stop: bass(t0 + k * BEAT, p, vel + (.06 if k % 4 == 0 else 0))
def tap(t, g=1.0, pan=.15):
    d = .07; x = bp(noise(d), 3000, 11000) * np.exp(-t_(d) / .018); add(drums, (x / (np.abs(x).max() + 1e-9) * .22 * g).astype(np.float32), t, 1.0, pan)
def snap(t, g=1.0, pan=-.25):
    d = .06; tt = t_(d); x = hp(noise(d), 1400) * np.exp(-tt / .012) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt / .006) * .6
    add(drums, (x / (np.abs(x).max() + 1e-9) * .30 * g).astype(np.float32), t, 1.0, pan)
def groove(t0, t1, snaps=True, g=1.0, double=False):
    step = BEAT / (2 if double else 1); nb = int((t1 - t0) / step + 1e-6)
    for b in range(nb):
        t = t0 + b * step; tap(t, .5 * g, .2 if b % 2 else -.1)
        if b % 2 == 1 and snaps: snap(t + .01, .85 * g)
K = json.load(open(os.path.join(P, 'work', 'k.json')))
FM9, DM9, GM9, C13 = ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['A#3', 'D4', 'F4', 'A4'], ['A#3', 'D4', 'E4', 'A4']
G69, EM9, AM9, D13, GM9F, CM9 = ['B3', 'E4', 'A4', 'D5'], ['G3', 'B3', 'D4', 'F#4'], ['C4', 'E4', 'G4', 'B4'], ['C4', 'E4', 'F#4', 'B4'], ['B3', 'D4', 'F#4', 'A4'], ['B3', 'D4', 'E4', 'G4']
# ---- the party (0 - 1.95): bright, double-time, a trumpet fanfare
chord(0.0, ['F4', 'A4', 'C5', 'F5'], .46, .8); walk(0.0, ['F2', 'A2', 'C3', 'D3'], .64, stop=K['freeze'])
for k, (p, d) in enumerate([('C5', .14), ('F5', .14), ('A5', .14), ('C6', .5)]): ev.append(dict(t=.12 + k * .16, inst='trumpet_mute', pitch=p, dur=d, vel=.5, pan=.2, attack=.02, release=.15))
chord(BAR * .5, ['A#3', 'D4', 'F4', 'A4'], .34, .5); chord(BAR * .75, ['A3', 'C4', 'F4', 'A4'], .38, .5)
groove(0.0, K['freeze'] - .02, double=True)
# ---- record scratch at the freeze: everything stops. Then tense (D minor) until the pull-back
chord(K['notyet'], ['D4', 'F4', 'G#4', 'B4'], .46, .9); bass(K['notyet'], 'D2', .74, BEAT * 2)
walk(K['notyet'] + BEAT * 2, ['C#2', 'C2', 'B1', 'A#1'], .52)
chord(K['xb'], ['C#4', 'G4', 'A#4'], .3, .5)
# ---- the road map (pull-back -> 29.2): G major swing, a level-up arpeggio on each stop
t0 = K['pull0'] + .3
prog = [(G69, ['G2', 'A2', 'B2', 'D3']), (EM9, ['E2', 'F#2', 'G2', 'G#2']), (AM9, ['A2', 'C3', 'E3', 'D3']), (D13, ['D3', 'C3', 'A2', 'F#2'])]
t = t0; i = 0
while t < K['toClean'] - .3:
    c, w = prog[i % 4]; walk(t, w, .56, stop=K['toClean'] - .2); chord(t + BEAT * (1 + SW), c, .2, .45); t += BAR; i += 1
chord(K['pull1'], G69, .34, 1.2)
for j, l in enumerate([K['lit1'], K['lit2'], K['lit3'], K['lit4']]):
    base = [71, 74, 76, 79][j]
    for k, d in enumerate([0, 4, 7, 12]): ev.append(dict(t=l + k * .07, inst='vibraphone', pitch=base + d, dur=.6, vel=.3 + .03 * k, pan=.3))
for k in range(10): ev.append(dict(t=K['bar0'] + k * (K['bar1'] - K['bar0']) / 10, inst='vibraphone', pitch=67 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][k], dur=.35, vel=.22 + .015 * k, pan=.3))
chord(K['bar1'], GM9F + ['D5'], .4, 1.4)
groove(K['pull0'] + .3, K['toClean'] - .1, g=.8)
# ---- clean and ready (29.2 - 33.6): softer, sparkly
chord(K['toClean'], CM9, .3, 1.4); bass(K['toClean'], 'C2', .58, BEAT * 3)
chord(K['toClean'] + BAR, D13, .26, 1.2); bass(K['toClean'] + BAR, 'D2', .56, BEAT * 3)
for k, p in enumerate(['G5', 'B5', 'D6', 'G6']): ev.append(dict(t=K['clean'] + .05 + k * .09, inst='vibraphone', pitch=p, dur=.9, vel=.24, pan=.3))
groove(K['toClean'], K['toSell'] - .1, snaps=False, g=.6)
# ---- comment SELL (33.6 - 37.7) and the logo
chord(K['toSell'], EM9, .3, .8); walk(K['toSell'], ['E2', 'G2', 'A2', 'B2', 'C3', 'D3'], .56, stop=K['irisOut'])
chord(K['sell'], AM9, .38, .9)
for k, p in enumerate(['D5', 'B4', 'G4']): ev.append(dict(t=K['sell'] + .5 + k * .385, inst='vibraphone', pitch=p, dur=.4, vel=.26, pan=.3))
groove(K['toSell'], K['irisOut'], g=.75)
chord(K['logo'], GM9F + ['D5'], .44, 3.2); bass(K['logo'], 'G1', .72, 3.0); snap(K['logo'] + .02, 1.0)
for k, p in enumerate(['D5', 'F#5', 'A5', 'D6']): ev.append(dict(t=K['logo'] + .35 + k * .09, inst='vibraphone', pitch=p, dur=2.0, vel=.2, pan=.35))

mus = S.render(ev, dur=DUR, master=False)
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N] + drums
mus = S.room(mus.astype(np.float32), size=.35, mix=.18)
tt = np.arange(N) / SR
gate = np.ones(N, np.float32)
a, b = K['freeze'], K['notyet'] - .01                  # the record scratch stops the band dead
fo = np.clip((tt - a) / .03, 0, 1); fi = np.clip((tt - b) / .015, 0, 1); gate *= 1 - fo * (1 - fi)
mus *= gate[:, None]
mus *= np.clip((DUR - tt) / .5, 0, 1)[:, None]
mus = mus / (np.abs(mus).max() + 1e-9) * .8
sf.write(os.path.join(P, 'work/music.wav'), mus.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR)
