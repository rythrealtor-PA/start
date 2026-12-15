# A soft bed for "Can You Airbnb Any House?": kalimba, pizzicato strings and a quiet piano in C, 92 BPM.
# The creator asked for nothing that covers the narrator: no drawing sounds, no effects; this bed sits far under the voice.
# One instrument joins for each of the four things to check (pizzicato violins, marimba, glockenspiel); a held chord on
# "Sounds like a lot?", a warm resolve for the realtor, a final cadence on the logo.
# run from the library root: .venv/bin/python <project>/tools/music.py <project>
import sys, os, json
import numpy as np, soundfile as sf
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR
P = sys.argv[1]
TL = json.load(open(os.path.join(P, 'timeline.json'))); ST = TL['starts']; WD = TL['words']
def at(i, w, k=0):
    n = 0
    for x in WD[i]:
        if ''.join(c for c in x[0].lower() if c.isalnum()).startswith(w.lower()) and n == k: return ST[i] + x[1]
        if ''.join(c for c in x[0].lower() if c.isalnum()).startswith(w.lower()): n += 1
    raise KeyError(w)
DUR = 75.2; N = int(DUR * SR)
BPM = 92; BEAT = 60 / BPM; BAR = 4 * BEAT
S.seed(19)
ev = []
def note(t, p, inst, dur=.5, vel=.25, pan=0., **k):
    if 0 <= t < DUR - .3: ev.append(dict(t=t, inst=inst, pitch=p, dur=dur, vel=vel, pan=pan, **k))
CH = {'C': ['C4', 'E4', 'G4'], 'Am': ['A3', 'C4', 'E4'], 'F': ['F3', 'A3', 'C4'], 'G': ['G3', 'B3', 'D4'], 'Em': ['E3', 'G3', 'B3'], 'Dm': ['D3', 'F3', 'A3']}
ROOT = {'C': 'C2', 'Am': 'A1', 'F': 'F1', 'G': 'G1', 'Em': 'E2', 'Dm': 'D2'}
ARP = {'C': ['C5', 'E5', 'G5', 'E5'], 'Am': ['A4', 'C5', 'E5', 'C5'], 'F': ['F4', 'A4', 'C5', 'A4'], 'G': ['G4', 'B4', 'D5', 'B4'], 'Em': ['E4', 'G4', 'B4', 'G4'], 'Dm': ['D4', 'F4', 'A4', 'F4']}
def bar(t, c, layers, g=1.0):
    if 'kal' in layers:
        for k in range(8): note(t + k * BEAT / 2, ARP[c][k % 4], 'kalimba', .5, (.2 if k % 2 == 0 else .14) * g, .2)
    if 'bass' in layers:
        note(t, ROOT[c], 'contrabass_pizz', .9, .34 * g, -.15); note(t + 2 * BEAT, ROOT[c], 'contrabass_pizz', .9, .26 * g, -.15)
    if 'piano' in layers:
        for k, p in enumerate(CH[c]): note(t + k * .01, p, 'piano', BAR * .9, .12 * g, -.05)
    if 'vpizz' in layers:
        for k in (1, 3):
            for p in CH[c]: note(t + k * BEAT, p[:-1] + str(int(p[-1]) + 1), 'violins_pizz', .3, .12 * g, .3)   # an octave above the piano
    if 'mar' in layers:
        for k in range(4): note(t + k * BEAT + BEAT / 2, ARP[c][(k + 1) % 4].replace('5', '4'), 'marimba', .4, .13 * g, -.3)
    if 'glock' in layers:
        note(t + BEAT * 1.5, ARP[c][2].replace('5', '6'), 'glockenspiel', .6, .07 * g, .35); note(t + BEAT * 3.5, ARP[c][1].replace('5', '6'), 'glockenspiel', .6, .06 * g, .35)
def run(t0, t1, prog, layers, g=1.0):
    t = t0; i = 0
    while t < t1 - BEAT: bar(t, prog[i % len(prog)], layers, g); t += BAR; i += 1
    return t
# ---- the question and the first booking
t = run(0.1, ST['a2b'] - .2, ['C', 'Am', 'F', 'G'], {'kal', 'bass'})
for k, p in enumerate(['E6', 'G6', 'C7']): note(at('a2a', 'booking') + k * .09, p, 'glockenspiel', .7, .08, .35)
# ---- the letter: a softer minor turn
run(ST['a2b'] - .2, ST['a3'] - .1, ['Am', 'F'], {'kal', 'bass'}, .8)
# ---- the four things: one instrument joins for each
run(ST['a3'] - .1, ST['a5'] - .1, ['C', 'G', 'Am', 'F'], {'kal', 'bass', 'piano'})
run(ST['a5'] - .1, ST['a6'] - .1, ['C', 'G', 'Am', 'F'], {'kal', 'bass', 'piano', 'vpizz'})
run(ST['a6'] - .1, ST['a7'] - .1, ['C', 'G', 'Am', 'F'], {'kal', 'bass', 'piano', 'vpizz', 'mar'})
run(ST['a7'] - .1, ST['a8'] + .1, ['C', 'G', 'Am', 'F'], {'kal', 'bass', 'piano', 'vpizz', 'mar', 'glock'})
# ---- "Sounds like a lot?": a held chord, then the realtor takes over (a warm resolve)
for p in ['F3', 'A3', 'C4', 'E4']: note(ST['a8'] + .15, p, 'piano', 1.6, .14, 0)
note(ST['a8'] + .15, 'F1', 'contrabass_pizz', 1.2, .3, -.15)
run(at('a8', 'let') - .1, ST['a9'] - .1, ['F', 'G', 'C', 'C'], {'kal', 'bass', 'piano', 'mar'})
# ---- the logo: a final cadence that rings out
t9 = ST['a9'] - .1
bar(t9, 'F', {'kal', 'bass', 'piano'}, .9); bar(t9 + BAR, 'G', {'kal', 'bass', 'piano'}, .8)
for p in ['C3', 'G3', 'C4', 'E4', 'G4']: note(t9 + 2 * BAR, p, 'piano', 2.6, .15, 0)
note(t9 + 2 * BAR, 'C2', 'contrabass_pizz', 1.5, .32, -.15)
for k, p in enumerate(['C6', 'E6', 'G6', 'C7']): note(t9 + 2 * BAR + .2 + k * .11, p, 'kalimba', 1.2, .14, .25)

mus = S.render(ev, dur=DUR, master=False)
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N]
mus = S.room(mus.astype(np.float32), size=.4, mix=.2)
tt = np.arange(N) / SR
mus *= np.clip((DUR - tt) / 1.2, 0, 1)[:, None] * np.clip(tt / .15, 0, 1)[:, None]
mus = mus / (np.abs(mus).max() + 1e-9) * .8
os.makedirs(os.path.join(P, 'work'), exist_ok=True)
sf.write(os.path.join(P, 'work/music.wav'), mus.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR, len(ev), 'notes')
