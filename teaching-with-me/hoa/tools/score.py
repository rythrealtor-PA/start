# Original minimalist tuned-percussion score for "How HOAs were born" (tilt-shift miniature): marimba, glockenspiel,
# vibraphone, kalimba, woodblock, pizzicato strings. 112 BPM: the time-lapse world steps on sixteenth notes.
# World events gate notes (stakes, buoys, coins); real-time moments thin to one or two voices; a tape-stop into silence
# on "Usually not the township". K times from work/k.json.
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
# ---- subdivision (3.4 – 11.1): skeleton A, a glock note per stake
pattern(3.4, 11.1, D, .32); bass(3.4, 11.1, ['D2', 'A1', 'B1', 'A1'])
for i in range(10): n(6.15 + i * .35, 'glockenspiel', ['A5', 'B5', 'D6', 'E6', 'F#6'][i % 5], .5, .22, .3)
chord(K['subdiv'] - .05, 'vibraphone', ['D4', 'A4', 'B4', 'F#5'], 1.4, .4)
# ---- buyers, highway (11.1 – 22.4); real time thins (15.0 – 17.6)
pattern(11.1, 15.0, D, .32); bass(11.1, 15.0, ['G1', 'A1', 'B1', 'A1']); blocks(11.1, 15.0)
chord(15.0, 'vibraphone', ['G3', 'D4', 'B4', 'E5'], 2.6, .3); n(16.6, 'kalimba', 'D5', .6, .3, .3); n(16.9, 'kalimba', 'G5', .8, .3, .3)
pattern(17.6, 22.4, G, .33); bass(17.6, 22.4, ['G1', 'B1', 'C2', 'D2']); blocks(17.6, 22.4, .32)
chord(K['y1960'] - .05, 'glockenspiel', ['G5', 'B5', 'D6'], 1.0, .26, .2)
# ---- the lake split in two (22.4 – 30)
pattern(22.4, 30.0, D, .3, step=Q); bass(22.4, 30.0, ['D2', 'F#1', 'G1', 'A1'])
for i in range(6): n(K['divide'] - .1 + i * .18, 'glockenspiel', ['D6', 'E6', 'F#6', 'A6', 'B6', 'D7'][i], .4, .24, .3)
chord(K['swim'] - .05, 'kalimba', ['F#5', 'A5'], .7, .3, .3); chord(K['boats'] - .05, 'kalimba', ['E5', 'B5'], .7, .3, .3)
# ---- amenities (30 – 36.5): full groove, a vibes stab on each amenity
pattern(30.0, 36.6, G, .34); pattern(30.0 + Q * .5, 36.6, ['D5', 'B4'], .16, inst='xylophone', step=Q * 2, pan=.35); bass(30.0, 36.6, ['G1', 'A1', 'B1', 'D2'], .6); blocks(30.0, 36.6, .34)
for k_ in ['roads', 'beach', 'club', 'ski']: chord(K[k_] - .03, 'vibraphone', ['G3', 'D4', 'B4'], .9, .34)
chord(K['amen'] - .1, 'glockenspiel', ['G5', 'B5', 'D6', 'G6'], 1.6, .3, .2); chord(K['amen'] - .1, 'marimba', ['G2', 'D3', 'B3'], 1.2, .5)
# ---- winter (36.7 – 46.2): thin, B minor; tape-stop into silence on "township"
chord(36.75, 'vibraphone', ['B3', 'D4', 'F#4', 'A4'], 3.0, .3); bass(36.75, 41.4, ['B1', 'B1', 'G1', 'F#1'], .48)
pattern(37.6, 41.4, Bm, .22, step=Q * 2)
chord(42.75, 'vibraphone', ['G3', 'B3', 'D4', 'F#4'], 2.2, .3); pattern(43.2, 46.1, Bm, .22, step=Q * 2); bass(42.75, 46.1, ['G1', 'A1', 'B1'], .45)
# ---- the mailbox, real time (46.2 – 50.5)
n(K['fee'] - .05, 'glockenspiel', 'A5', .8, .3, .25); n(K['cov'] - .2, 'kalimba', 'D5', .8, .32, .3); n(K['cov'] - .02, 'kalimba', 'F#5', .9, .3, .3)
chord(46.3, 'vibraphone', ['D4', 'A4', 'E5'], 2.4, .24)
# ---- the meeting (50.5 – 57.5): footsteps, hands up, the HOA chord
for i in range(21): perc(50.6 + i * Q, 'c' if i % 2 else 'a', .2 + .006 * i, .1)
pattern(53.4, 57.5, D, .32); bass(53.4, 57.5, ['D2', 'A1', 'G1', 'A1'])
for i, p in enumerate(['D5', 'F#5', 'A5', 'D6', 'F#6']): n(K['board'] + i * .07, 'glockenspiel', p, .7, .24, .3)
chord(K['hoa'] - .05, 'marimba', ['D3', 'A3', 'F#4', 'A4'], 1.4, .52); chord(K['hoa'] - .05, 'vibraphone', ['D4', 'F#4', 'A4', 'E5'], 1.6, .34)
# ---- the handover (57.5 – 69.4)
pattern(57.6, 60.6, G, .28); bass(57.6, 60.6, ['G1', 'D2'])
chord(60.6, 'vibraphone', ['G3', 'B3', 'D4', 'A4'], 2.0, .28)
for i, p in enumerate(['G5', 'B5', 'D6', 'G6']): n(K['keys'] + i * .06, 'glockenspiel', p, .9, .26, .25)
pattern(62.6, 69.4, G, .32); bass(62.6, 69.4, ['G1', 'E1', 'C2', 'D2'], .55); blocks(62.6, 69.4, .28)
chord(K['law'] - .3, 'marimba', ['C3', 'G3', 'E4', 'G4'], 1.2, .48); chord(K['upca'] - .05, 'vibraphone', ['C4', 'E4', 'G4', 'D5'], 1.4, .3)
# ---- today (69.6 – 76.6): phasing marimbas, decades racing
pattern(69.6, 76.6, D, .32); pattern(69.6 + Q * .5, 76.6, D, .2, pan=.4); bass(69.6, 76.6, ['D2', 'B1', 'G1', 'A1'], .58); blocks(69.6, 76.6, .32)
chord(K['dues'] - .05, 'glockenspiel', ['A5', 'D6', 'F#6'], 1.0, .26, .2)
# ---- wear and repair (76.7 – 84.4)
chord(K['crack'] - .03, 'marimba', ['B2', 'F3', 'D4'], .8, .45); n(K['rot'], 'marimba', 'E3', .6, .4); n(K['leaks'], 'marimba', 'D#3', .6, .4)
pattern(77.2, 81.0, Bm, .22, step=Q * 2); bass(77.2, 81.0, ['B1', 'G1'], .45)
for i in range(9): n(K['saves'] - .1 + i * .27, 'glockenspiel', ['D5', 'E5', 'F#5', 'G5', 'A5', 'B5', 'C#6', 'D6', 'E6'][i], .45, .24 + .01 * i, .3)
chord(K['reserve'] - .05, 'vibraphone', ['D4', 'F#4', 'A4', 'B4', 'E5'], 1.6, .4); chord(K['reserve'] - .05, 'marimba', ['D3', 'A3'], 1.2, .5)
# ---- the listing, real time (84.6 – 90.6): a breath, then the flip
n(85.0, 'vibraphone', 'A3', 3.0, .22); n(K['rights'], 'kalimba', 'E5', .7, .3, .3)
n(K['bonus'] + .25, 'kalimba', 'A4', .5, .32, .3); n(K['membership'] - .05, 'kalimba', 'E4', .9, .34, .3)
chord(K['bill'] - .05, 'marimba', ['A2', 'E3', 'C#4'], .9, .4)
# ---- finale (90.6 – 96.9)
pattern(90.6, 96.0, D, .34); pattern(90.6 + Q * .5, 96.0, ['A5', 'F#5'], .18, inst='xylophone', step=Q * 2, pan=.35); bass(90.6, 96.0, ['D2', 'A1', 'B1', 'G1'], .6); blocks(90.6, 96.0, .34)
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
mus[b:int(42.7 * SR)] = 0
mus[int(84.45 * SR):int(84.98 * SR)] *= np.linspace(1, 0, int(84.98 * SR) - int(84.45 * SR))[:, None] ** 3   # a breath before "lake rights"
mus *= np.clip((DUR - tt) / .6, 0, 1)[:, None]
mus = mus / (np.abs(mus).max() + 1e-9) * .8
sf.write(os.path.join(P, 'work/music.wav'), mus.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR, len(ev), 'notes')
