# Original minimalist tuned-percussion score for "How HOAs were born" (tilt-shift miniature): marimba, glockenspiel,
# vibraphone, kalimba, woodblock, pizzicato strings. 112 BPM: the time-lapse world steps on sixteenth notes.
# World events gate notes (stakes, buoys, coins); real-time moments thin to one or two voices; a tape-stop into silence
# on "Usually not the township", the summer back on "Inside many of these communities". K times from work/k.json.
# run from the library root: .venv/bin/python <project>/tools/score.py <project>
import sys, os, json
import numpy as np, soundfile as sf
from scipy.signal import resample
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR
P = sys.argv[1]
K = json.load(open(os.path.join(P, 'work', 'k.json')))
DUR = K['dur']; N = int(DUR * SR)
BEAT = 60 / 112; Q = BEAT / 4
S.seed(77)
ev = []
def n(t, inst, p, d=.4, v=.5, pan=0., **o):
    if t < DUR: ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **o))
def chord(t, inst, ps, d=1.2, v=.4, pan=0.):
    for i, p in enumerate(ps): n(t + i * .007, inst, p, d, v, pan + .1 * (i - len(ps) / 2))
def perc(t, var='a', v=.4, pan=.2):
    if t < DUR: ev.append(dict(t=t, inst='woodblock', pitch=var, dur=.2, vel=v, pan=pan))
def pattern(t0, t1, pat, v=.36, inst='marimba', step=Q, pan=.12, accent=.07):
    t, i = t0, 0
    while t < t1 - 1e-3: n(t, inst, pat[i % len(pat)], step * 2.2, v + (accent if i % 4 == 0 else 0), pan + (.1 if i % 2 else -.1)); t += step; i += 1
def bass(t0, t1, notes, v=.55, step=BEAT * 2, inst='cellos_pizz'):
    t, i = t0, 0
    while t < t1 - 1e-3: n(t, inst, notes[i % len(notes)], step * .9, v, -.2); t += step; i += 1
def blocks(t0, t1, v=.3):
    t, i = t0, 0
    while t < t1 - 1e-3: perc(t + Q * 2, 'a' if i % 2 else 'b', v); t += BEAT; i += 1

D = ['D4', 'A4', 'F#4', 'A4', 'E4', 'A4', 'F#4', 'B4']           # D major skeleton
G = ['G4', 'D5', 'B4', 'D5', 'A4', 'D5', 'C#5', 'E5']
Bm = ['B3', 'F#4', 'D4', 'F#4', 'A3', 'E4', 'C#4', 'F#4']
# ---- the flight: a rising run into the crest, a bright chord on "lake"
for i, p in enumerate(['D3', 'F#3', 'A3', 'D4', 'F#4']): n(i * Q * .95, 'marimba', p, .3, .42 + .05 * i, -.2 + .1 * i)
chord(K['lake'] - .02, 'glockenspiel', ['D6', 'F#6', 'A6'], 1.8, .34, .25); chord(K['lake'] - .02, 'vibraphone', ['D4', 'F#4', 'A4', 'E5'], 2.6, .36)
n(K['lake'] - .02, 'contrabass_pizz', 'D2', 1.2, .6, -.2)
# real time at the lake: a held vibes chord and a few kalimba notes
for i, p in enumerate(['A4', 'D5', 'F#5', 'E5']): n(1.4 + i * .55, 'kalimba', p, .8, .26, .3)
# ---- subdivision (3.4 – 11.2): skeleton A, a glock note per stake
pattern(3.4, 11.2, D, .32); bass(3.4, 11.2, ['D2', 'A1', 'B1', 'A1'])
for i in range(10): n(6.15 + i * .35, 'glockenspiel', ['A5', 'B5', 'D6', 'E6', 'F#6'][i % 5], .5, .22, .3)
chord(K['subdiv'] - .05, 'vibraphone', ['D4', 'A4', 'B4', 'F#5'], 1.4, .4)
# ---- "surrounded by woods" (11.2 – 14.6): the camera holds still; thin, minor; a low sting as the back lots turn red
pattern(11.3, 14.6, Bm, .24, step=Q * 2); bass(11.3, 14.6, ['B1', 'G1'], .45)
chord(12.15, 'marimba', ['B2', 'F#3', 'D4'], 1.0, .46); n(12.15, 'contrabass_pizz', 'B1', .9, .5, -.2)
# ---- the sales office (14.6 – 19.1): the groove comes in; money = kalimba, key = glockenspiel, three times
pattern(14.6, 19.1, G, .33); bass(14.6, 19.1, ['G1', 'A1', 'B1', 'D2']); blocks(14.6, 19.1, .3)
for t0 in [15.05, 16.25, 17.45]: chord(t0 + .05, 'kalimba', ['D5', 'G5'], .5, .3, .3); chord(t0 + .45, 'glockenspiel', ['B5', 'D6', 'G6'], .7, .26, .25)
# ---- the interstate (19.1 – 23.6)
pattern(19.1, 23.6, G, .33); bass(19.1, 23.6, ['G1', 'B1', 'C2', 'D2']); blocks(19.1, 23.6, .32)
chord(K['y1960'] - .05, 'glockenspiel', ['G5', 'B5', 'D6'], 1.0, .26, .2)
# ---- hundreds of families (23.6 – 25.95): a glock run with the houses, then a busy, crowded lake
for i, p in enumerate(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6']): n(23.72 + i * .15, 'glockenspiel', p, .4, .22, .3)
pattern(23.6, 24.7, D, .3); pattern(24.7, 25.95, Bm, .3, step=Q)
for i in range(9): perc(24.7 + i * Q, 'a' if i % 2 else 'b', .26)
bass(23.6, 25.95, ['D2', 'B1'], .5)
# ---- the beach and the swimming area (25.95 – 28.9), then the boats (28.9 – 31.0)
pattern(26.0, 31.0, D, .3); bass(26.0, 31.0, ['D2', 'F#1', 'G1', 'A1'])
chord(K['beach'] - .05, 'vibraphone', ['D4', 'A4', 'F#5'], .9, .32)
for i in range(8): n(27.15 + i * .11, 'glockenspiel', ['D6', 'E6', 'F#6', 'A6', 'B6', 'A6', 'F#6', 'D6'][i], .4, .22, .3)
chord(K['swim'] - .05, 'kalimba', ['F#5', 'A5'], .7, .3, .3); chord(K['boats'] - .05, 'kalimba', ['E5', 'B5'], .7, .3, .3)
# ---- empty lots (31.0 – 32.9): the problem, thin again
pattern(31.1, 32.9, Bm, .24, step=Q * 2); chord(31.2, 'marimba', ['B2', 'F#3', 'D4'], .9, .42)
# ---- amenities (32.9 – 38.4): full groove, a vibes stab on each one
pattern(32.9, 38.4, G, .34); pattern(32.9 + Q * .5, 38.4, ['D5', 'B4'], .16, inst='xylophone', step=Q * 2, pan=.35); bass(32.9, 38.4, ['G1', 'A1', 'B1', 'D2'], .6); blocks(32.9, 38.4, .34)
for k_ in ['club', 'court', 'ski']: chord(K[k_] - .03, 'vibraphone', ['G3', 'D4', 'B4'], .9, .34)
chord(K['amen'] - .1, 'glockenspiel', ['G5', 'B5', 'D6', 'G6'], 1.6, .3, .2); chord(K['amen'] - .1, 'marimba', ['G2', 'D3', 'B3'], 1.2, .5)
# ---- winter (38.4 – "township"): thin, B minor; the back lots fill up; tape-stop into silence on "Usually not the township"
chord(38.45, 'vibraphone', ['B3', 'D4', 'F#4', 'A4'], 3.0, .3); bass(38.45, K['township'], ['B1', 'B1', 'G1', 'F#1'], .48)
pattern(39.2, K['township'], Bm, .22, step=Q * 2)
for i, p in enumerate(['F#5', 'A5', 'B5', 'D6', 'E6', 'F#6']): n(39.5 + i * .15, 'glockenspiel', p, .4, .2, .3)
# ---- "Inside many of these communities, the roads are private" (44.4 – 48.2): the thaw, back to summer; a note for each tag
chord(K['inside'] - .02, 'vibraphone', ['G3', 'B3', 'D4', 'F#4'], 2.2, .3); pattern(44.9, 48.2, D, .24, step=Q * 2); bass(44.4, 48.2, ['G1', 'A1', 'B1'], .45)
chord(45.0, 'glockenspiel', ['D6', 'A6'], .6, .26, .2); chord(45.75, 'marimba', ['B2', 'F#3'], .7, .44)
# ---- the mailbox, real time (48.2 – 54.2)
n(K['fee'] - .05, 'glockenspiel', 'A5', .8, .3, .25); n(K['cov'] - .2, 'kalimba', 'D5', .8, .32, .3); n(K['cov'] - .02, 'kalimba', 'F#5', .9, .3, .3)
chord(48.3, 'vibraphone', ['D4', 'A4', 'E5'], 2.4, .24)
# ---- the owners on the office lawn (54.2 – 58.6): footsteps, hands up, the HOA chord
for i in range(10): perc(54.35 + i * Q, 'c' if i % 2 else 'a', .2 + .008 * i, .1)
pattern(55.7, 58.6, D, .32); bass(55.7, 58.6, ['D2', 'A1', 'G1', 'A1'])
for i, p in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6']): n(K['board'] + i * .07, 'glockenspiel', p, .7, .24, .3)
chord(K['hoa'] - .05, 'marimba', ['D3', 'A3', 'F#4', 'A4'], 1.4, .52); chord(K['hoa'] - .05, 'vibraphone', ['D4', 'F#4', 'A4', 'E5'], 1.6, .34)
# ---- the law (58.6 – 65.8)
pattern(58.7, 65.8, G, .32); bass(58.7, 65.8, ['G1', 'E1', 'C2', 'D2'], .55); blocks(58.7, 65.8, .28)
chord(K['law'] - .1, 'marimba', ['C3', 'G3', 'E4', 'G4'], 1.2, .48); chord(K['upca'] - .05, 'vibraphone', ['C4', 'E4', 'G4', 'D5'], 1.4, .3)
# ---- today (65.8 – 72.2): phasing marimbas, decades racing
pattern(65.8, 72.2, D, .32); pattern(65.8 + Q * .5, 72.2, D, .2, pan=.4); bass(65.8, 72.2, ['D2', 'B1', 'G1', 'A1'], .58); blocks(65.8, 72.2, .32)
chord(K['dues'] - .05, 'glockenspiel', ['A5', 'D6', 'F#6'], 1.0, .26, .2)
# ---- wear and repair (72.2 – 80.0)
chord(K['crack'] - .03, 'marimba', ['B2', 'F3', 'D4'], .8, .45); n(K['rot'], 'marimba', 'E3', .6, .4); n(K['leaks'], 'marimba', 'D#3', .6, .4)
pattern(72.9, 76.0, Bm, .22, step=Q * 2); bass(72.9, 76.0, ['B1', 'G1'], .45)
for i in range(9): n(K['saves'] - .1 + i * .2, 'glockenspiel', ['D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'C#6', 'D6', 'E6'][i], .45, .24 + .01 * i, .3)
chord(K['reserve'] - .05, 'vibraphone', ['D4', 'F#4', 'A4', 'B4', 'E5'], 1.6, .4); chord(K['reserve'] - .05, 'marimba', ['D3', 'A3'], 1.2, .5)
# ---- the listing, real time (80.0 – 86.1): a breath, then the flip
n(80.5, 'vibraphone', 'A3', 3.0, .22); n(K['rights'], 'kalimba', 'E5', .7, .3, .3)
n(82.8, 'kalimba', 'A4', .5, .32, .3); n(K['membership'] - .05, 'kalimba', 'E4', .9, .34, .3)
chord(K['bill'] - .05, 'marimba', ['A2', 'E3', 'C#4'], .9, .4)
# ---- finale (86.1 – 92)
pattern(86.1, 91.4, D, .34); pattern(86.1 + Q * .5, 91.4, ['A5', 'F#5'], .18, inst='xylophone', step=Q * 2, pan=.35); bass(86.1, 91.4, ['D2', 'A1', 'B1', 'G1'], .6); blocks(86.1, 91.4, .34)
for k_ in ['pool', 'gate', 'guard']: chord(K[k_] - .03, 'vibraphone', ['D4', 'A4', 'F#5'], .8, .36)
for i, p in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6', 'A6']): n(K['congrats'] + i * .08, 'glockenspiel', p, .8, .24, .3)
chord(K['built'] - .05, 'marimba', ['D2', 'A2', 'F#3', 'D4', 'A4'], 2.6, .58); chord(K['built'] - .05, 'vibraphone', ['D4', 'F#4', 'A4', 'E5'], 3.0, .4)
# ---- logo
chord(K['logo'], 'marimba', ['D2', 'A2', 'F#3', 'A3', 'E4'], 3.4, .5); n(K['logo'], 'contrabass_pizz', 'D1', 3.0, .55, -.2)
for i, p in enumerate(['A5', 'D6', 'F#6', 'A6']): n(K['logo'] + .25 + i * .1, 'glockenspiel', p, 2.4, .22, .3)

mus = S.render(ev, dur=DUR, master=False)
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N]
mus = S.room(mus.astype(np.float32), size=.32, mix=.15)
tt = np.arange(N) / SR
# tape-stop on "Usually not the township": the band slows to a stop, silence, then the music returns
a, b = int((K['township'] - .75) * SR), int((K['township'] - .2) * SR)
seg_ = mus[a:b].copy(); L = len(seg_); idx = np.cumsum(np.linspace(1.0, .15, L)); idx = idx[idx < L - 1]
slow = np.stack([np.interp(idx, np.arange(L), seg_[:, c]) for c in range(2)], 1); slow *= np.linspace(1, 0, len(slow))[:, None]
mus[a:b] = 0; mus[a:a + len(slow)] = slow[:b - a]
mus[b:int((K['inside'] - .06) * SR)] = 0   # silence until "Inside many of these communities"
mus[int(79.9 * SR):int(80.4 * SR)] *= np.linspace(1, 0, int(80.4 * SR) - int(79.9 * SR))[:, None] ** 3   # a breath before the listing
mus *= np.clip((DUR - tt) / .6, 0, 1)[:, None]
mus = mus / (np.abs(mus).max() + 1e-9) * .8
sf.write(os.path.join(P, 'work/music.wav'), mus.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR, len(ev), 'notes')
