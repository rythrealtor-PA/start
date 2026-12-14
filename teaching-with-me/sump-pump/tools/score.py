# Original West-Coast cool-jazz combo for "Why a Sump Pump?" (vibraphone, walking bass, finger snaps and hi-hat ticks,
# muted trumpet). F major swing; a minor turn for the flood; one vibraphone "level-up" per build step, a step higher each
# time; the band drops dead when the storm kills the power and comes back with the battery light; a summary chord per tag.
# run from the library root: .venv/bin/python <project>/tools/score.py <project>
import sys, os, json
import numpy as np, soundfile as sf
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, hp, noise, t_
P = sys.argv[1]
K = json.load(open(os.path.join(P, 'work', 'k.json')))
DUR = 56.6; N = int(DUR * SR)
BPM = 108; BEAT = 60 / BPM; BAR = 4 * BEAT; SW = 2 / 3
S.seed(57)
ev = []; drums = np.zeros((N, 2), np.float32)
def note(t, p, inst='vibraphone', dur=.6, vel=.28, pan=.25, **k): ev.append(dict(t=t, inst=inst, pitch=p, dur=dur, vel=vel, pan=pan, **k))
def chord(t, notes, vel=.3, dur=1.2, pan=.1, inst='vibraphone'):
    for k, p in enumerate(notes): note(t + k * .006, p, inst, dur, vel, pan + .08 * (k - 1.5))
def bass(t, p, vel=.62, dur=None): note(t, p, 'jazz_bass', dur or BEAT * .95, vel, -.12)
def walk(t0, notes, vel=.6, stop=99):
    for k, p in enumerate(notes):
        if t0 + k * BEAT < stop: bass(t0 + k * BEAT, p, vel + (.06 if k % 4 == 0 else 0))
def tap(t, g=1.0, pan=.15):
    d = .07; x = bp(noise(d), 3000, 11000) * np.exp(-t_(d) / .018); add(drums, (x / (np.abs(x).max() + 1e-9) * .2 * g).astype(np.float32), t, 1.0, pan)
def snap(t, g=1.0, pan=-.25):
    d = .06; tt = t_(d); x = hp(noise(d), 1400) * np.exp(-tt / .012) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt / .006) * .6
    add(drums, (x / (np.abs(x).max() + 1e-9) * .28 * g).astype(np.float32), t, 1.0, pan)
def groove(t0, t1, snaps=True, g=1.0):
    nb = int((t1 - t0) / BEAT + 1e-6)
    for b in range(nb):
        t = t0 + b * BEAT; tap(t, .5 * g, .2 if b % 2 else -.1); tap(t + BEAT * SW, .28 * g, .25)
        if b % 2 == 1 and snaps: snap(t + .01, .85 * g)
def comp(t0, t1, prog, vel=.2):
    t = t0; i = 0
    while t < t1 - .2:
        c, w = prog[i % len(prog)]; walk(t, w, .56, stop=t1 - .1); chord(t + BEAT * (1 + SW), c, vel, .45); t += BAR; i += 1
def levelup(t, base, vel=.3):
    for k, d in enumerate([0, 4, 7, 12]): note(t + k * .07, base + d, dur=.6, vel=vel + .03 * k, pan=.3)
FM9, DM9, GM9, C13 = ['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['A#3', 'D4', 'F4', 'A4'], ['A#3', 'E4', 'A4', 'D5']
BBM9, AM7, DMM, A7B9 = ['A3', 'C4', 'D4', 'F4'], ['G3', 'C4', 'E4'], ['F3', 'A3', 'C#4', 'E4'], ['G3', 'C#4', 'E4', 'A#4']
GM9U, EM7, AM9, D13 = ['B3', 'D4', 'F#4', 'A4'], ['G3', 'B3', 'D4', 'F#4'], ['C4', 'E4', 'G4', 'B4'], ['C4', 'E4', 'F#4', 'B4']
F_PROG = [(FM9, ['F2', 'A2', 'C3', 'A2']), (DM9, ['D2', 'F2', 'A2', 'C3']), (GM9, ['G2', 'A2', 'A#2', 'B2']), (C13, ['C3', 'A#2', 'A2', 'G2'])]
G_PROG = [(GM9U, ['G2', 'B2', 'D3', 'B2']), (EM7, ['E2', 'G2', 'B2', 'D3']), (AM9, ['A2', 'B2', 'C3', 'C#3']), (D13, ['D3', 'C3', 'B2', 'A2'])]
# ---- 1-2 · why? and the game room (0 - 7.5)
for k, p in enumerate(['C5', 'F5', 'A5', 'G5']): note(.3 + k * .2, p, dur=.5 if k < 3 else 1.2, vel=.3)
comp(.2, K['snow2'], F_PROG); groove(.2, K['snow2'] - .05, g=.8)
chord(K['bulb'], ['F4', 'A4', 'C5', 'E5'], .36, 1.4); levelup(K['bulb'] + .1, 77, .26)
# ---- snowfall: the drums stop, high vibes like flakes
bass(K['snow2'], 'F2', .55, 1.4)
for k, p in enumerate(['F6', 'C6', 'A5', 'E6', 'C6', 'G5']): note(K['snow2'] + k * .2, p, dur=.8, vel=.16, pan=-.3 + .12 * k)
# ---- 3 · the flood: D minor, a walking ostinato that climbs, the trumpet's "wah-wah" on the pool
t = K['melt']; i = 0
while t < K['drain0'] - .1:
    c = DMM if i % 2 == 0 else A7B9; chord(t, c, .24, .9); walk(t, ['D2', 'A1', 'D2', 'C#2'] if i % 2 == 0 else ['A1', 'E2', 'A1', 'C#2'], .55, stop=K['drain0'] - .1); t += BAR; i += 1
groove(K['push'], K['drain0'] - .05, snaps=False, g=.7)
for k, (p, d) in enumerate([('G4', .3), ('F#4', .3), ('F4', .3), ('E4', 1.1)]): note(K['xpool'] + .05 + k * .32, p, 'trumpet_mute', d, .5, .2, attack=.02, release=.2)
chord(K['drain0'], BBM9, .22, 1.6); bass(K['drain0'], 'A#1', .5, 1.6)
# ---- 4-6 · building it: F swing, one level-up per step (a step higher each time)
comp(K['pipes'] - .45, K['x7'] - .1, F_PROG); groove(K['pipes'] - .45, K['back0'] - .05, g=.75)
for tt, base in [(K['pipes'], 65), (K['pit'], 67), (K['pump'], 69)]: chord(tt, FM9 if base != 67 else GM9, .3, 1.0); levelup(tt + .05, base + 12)
for k, p in enumerate(['C5', 'D5', 'E5', 'G5', 'A5', 'C6']): note(K['rise2a'] + k * (K['rise2b'] - K['rise2a']) / 6, p, dur=.4, vel=.18 + .02 * k)
chord(K['on'], ['F4', 'A4', 'C5', 'E5', 'G5'], .38, 1.3)
# ---- 7A · too close: a minor stab and a short "wah"
chord(K['back0'], DMM, .3, 1.0); bass(K['back0'], 'D2', .6, 1.0)
for k, (p, d) in enumerate([('D4', .3), ('C#4', .9)]): note(K['x7'] + .05 + k * .32, p, 'trumpet_mute', d, .48, .2, attack=.02, release=.2)
# ---- 7B · send it far: up a step to G, and a glissando downhill with the water
comp(K['hill0'], K['night0'], G_PROG); groove(K['hill0'], K['night0'] - .05, g=.8)
chord(K['send'], GM9U, .34, 1.0); levelup(K['send'] + .05, 83)
for k in range(12): note(K['run0'] + k * .07, ['B6', 'A6', 'G6', 'F#6', 'E6', 'D6', 'C6', 'B5', 'A5', 'G5', 'F#5', 'D5'][k], dur=.35, vel=.2, pan=.4 - .05 * k)
# ---- 8 · night and the storm: thin and tense, then dead silence at the power cut, back with the battery light
for k in range(int((K['power'] - K['night0']) / (BEAT / 2))): note(K['night0'] + k * BEAT / 2, ['D3', 'D#3'][k % 2], 'jazz_bass', BEAT * .45, .45, -.1)
chord(K['night0'], ['C4', 'D#4', 'F#4', 'A4'], .2, 1.5)
chord(K['green'], BBM9 + ['C5'], .4, 1.4); bass(K['green'], 'A#1', .65, 1.2); levelup(K['green'] + .05, 84)
comp(K['green'] + BEAT * 2, K['iris0'], F_PROG[2:] + F_PROG[:2], .18); groove(K['green'] + BEAT * 2, K['iris0'] - .05, g=.6)
# ---- 9 · the Poconos: half-time, warm, a chord per idea
t9 = K['irisM']; chord(t9, FM9, .26, 1.8); bass(t9, 'F2', .55, 1.8)
for tt, c, b in [(K['tagB'], BBM9, 'A#1'), (K['tagS'], GM9, 'G2'), (K['tagW'], ['A3', 'C4', 'E4', 'G4', 'C5'], 'F2')]:
    chord(tt, c, .34, 1.6); bass(tt, b, .6, 1.6)
for k, p in enumerate(['A4', 'C5', 'F5', 'A5', 'G5', 'F5', 'C5', 'D5']): note(K['tagB'] - BEAT + k * BEAT * .9, p, dur=.7, vel=.15, pan=.35)
groove(t9, K['irisOut'] - .05, snaps=True, g=.45)
chord(K['tagW'] + BAR, DM9, .24, 1.6); bass(K['tagW'] + BAR, 'D2', .5, 1.6)
# ---- the logo
chord(K['logo'], ['F3', 'A3', 'C4', 'E4', 'G4'], .42, 3.0); bass(K['logo'], 'F1', .7, 2.8); snap(K['logo'] + .02, 1.0)
for k, p in enumerate(['C5', 'E5', 'G5', 'C6']): note(K['logo'] + .35 + k * .09, p, dur=2.0, vel=.2, pan=.35)

mus = S.render(ev, dur=DUR, master=False)
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N] + drums
mus = S.room(mus.astype(np.float32), size=.35, mix=.18)
tt = np.arange(N) / SR
gate = np.ones(N, np.float32)
a, b = K['power'] - .03, K['green'] - .01                 # the power cut stops the band dead
fo = np.clip((tt - a) / .03, 0, 1); fi = np.clip((tt - b) / .015, 0, 1); gate *= 1 - fo * (1 - fi)
mus *= gate[:, None]
mus *= np.clip((DUR - tt) / .5, 0, 1)[:, None]
mus = mus / (np.abs(mus).max() + 1e-9) * .8
sf.write(os.path.join(P, 'work/music.wav'), mus.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR)
