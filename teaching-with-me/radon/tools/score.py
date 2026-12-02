# Original acoustic score for "Teaching with me · Radon": marimba, kalimba, glockenspiel, pizzicato double bass,
# bowed vibraphone (the radon colour), shaker, woodblock and cajón. 100 BPM. Cut to the narration: K times (work/k.json).
# Two silences: before 1984 (until the alarm) and the breath before the street. A short kalimba motif marks radon.
# run from the library root: .venv/bin/python <project>/tools/score.py <project>
import sys, os, json
import numpy as np, soundfile as sf
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR
P = sys.argv[1]
K = json.load(open(os.path.join(P, 'work', 'k.json')))
DUR = K['dur']; N = int(DUR * SR)
BEAT = .6; BAR = 4 * BEAT
S.seed(51)
ev = []
def n(t, inst, p, d=.4, v=.5, pan=0., **o): ev.append(dict(t=t, inst=inst, pitch=p, dur=d, vel=v, pan=pan, **o))
def chord(t, inst, ps, d=1.2, v=.4, pan=0.):
    for i, p in enumerate(ps): n(t + i * .008, inst, p, d, v, pan + .1 * (i - len(ps) / 2))
def perc(t, inst, var, v=.5, pan=0.): ev.append(dict(t=t, inst=inst, pitch=var, dur=.3, vel=v, pan=pan))
def motif(t, v=.45):          # radon: a tritone pull on kalimba over a bowed-vibes cluster
    for i, p in enumerate(['D4', 'G#4', 'A4']): n(t + i * .2, 'kalimba', p, .8, v, .25)
    chord(t, 'vibraphone_bowed', ['D3', 'G#3', 'A3'], 2.4, .22, -.1)
def ostinato(t0, t1, pat, v=.42, inst='marimba', step=.3, pan=.15):
    t, i = t0, 0
    while t < t1 - .05: n(t, inst, pat[i % len(pat)], .35, v + (.06 if i % 4 == 0 else 0), pan + (.08 if i % 2 else -.08)); t += step; i += 1
def bassline(t0, t1, notes, v=.6, step=BEAT * 2):
    t, i = t0, 0
    while t < t1 - .05: n(t, 'contrabass_pizz', notes[i % len(notes)], step * .9, v, -.15); t += step; i += 1
def shaker(t0, t1, v=.32):
    t, i = t0, 0
    while t < t1 - .05: perc(t, 'shaker', 'down' if i % 2 == 0 else 'up', v * (1.15 if i % 2 else .85), .3); t += .3; i += 1
def backbeat(t0, t1, v=.5):
    t, i = t0, 0
    while t < t1 - .05: perc(t, 'cajon', 'bass' if i % 2 == 0 else 'slap', v * (1 if i % 2 == 0 else .8), -.05); t += BEAT; i += 1

# ---- A. the build (0.3 - 5.4): F major, bright marimba; the roof lands on a glockenspiel chord
ostinato(.30, 5.3, ['F4', 'C5', 'A4', 'C5', 'G4', 'C5', 'A4', 'C5', 'A4', 'D5', 'B4', 'D5', 'G4', 'C5', 'E5', 'C5'])
bassline(.30, 5.3, ['F2', 'C2', 'D2', 'C2'], .62, BEAT * 2)
chord(K['roof'], 'glockenspiel', ['F5', 'A5', 'C6'], 1.2, .35, .2); chord(K['roof'], 'marimba', ['F3', 'C4', 'A4'], .8, .45)
# ---- B. underground (5.4 - 17.3): the bass walks down; uranium twinkles; the radon motif on "gas" and "radon"
for i, p in enumerate(['D2', 'C2', 'A#1', 'A1', 'A1']): n(5.5 + i * 2.4, 'contrabass_pizz', p, 2.0, .55, -.15)
for i, p in enumerate(['D3', 'F3', 'A3', 'C4', 'F3', 'A3', 'D4']): n(5.8 + i * 1.2, 'marimba', p, .6, .26, .1)
for i, p in enumerate(['E6', 'A6', 'D6', 'G6', 'C7', 'A6', 'E6']): n(K['uranium'] - .2 + i * .18, 'glockenspiel', p, .5, .16 + .02 * (i % 3), .35 - .1 * (i % 3))
motif(K['gas']); motif(K['radon'], .5)
# ---- C. outside, then the stack effect (17.3 - 32.1): D minor pulse that builds as the gas gets in
for i, p in enumerate(['A4', 'C5', 'E5', 'A5']): n(K['outside'] + .1 + i * .22, 'kalimba', p, .7, .3, .3)
ostinato(20.0, 31.0, ['D3', 'A3', 'F3', 'A3', 'D3', 'A3', 'G3', 'A3'], .34)
bassline(20.0, 31.0, ['D2', 'D2', 'A#1', 'C2'], .55)
shaker(K['ground'] - .1, 31.0, .26)
for t in [K['crack'], K['pipegap'], K['sump']]: n(t, 'kalimba', 'G#4', .6, .38, .3); n(t + .2, 'kalimba', 'A4', .6, .34, .3)
chord(K['stack'] - .1, 'marimba', ['D3', 'A3', 'E4', 'F4'], 1.4, .5); chord(K['stack'] - .1, 'glockenspiel', ['A5', 'E6'], 1.2, .25, .2); perc(K['stack'] - .1, 'cajon', 'bass', .6)
# ---- D. lungs (32.7 - 41.7): thins to a bowed drone, then silence
chord(32.8, 'vibraphone_bowed', ['D3', 'A3'], 8.0, .2, 0.)
motif(K['breathe'] + .1, .35)
chord(K['number'] - .1, 'marimba', ['D2', 'A2', 'F3'], 2.0, .45); n(K['number'] - .1, 'contrabass_pizz', 'D2', 2.0, .6, -.15)
# ---- E. after the alarm (48.1 - 52.7): a low pizzicato pulse; the motif on "his house was"
bassline(K['alarm'] + .6, 52.6, ['D2', 'D2', 'A1', 'D2', 'D#2', 'D2', 'A1', 'C2'], .5, .3)
motif(K['houseWas'], .5)
# ---- F. 4 in 10 (53.0 - 58.7): one glockenspiel note per icon; the four violet ones drop in a minor
for i, p in enumerate(['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6', 'A6']): n(53.75 + i * .12, 'glockenspiel', p, .6, .3, .3 - .06 * i)
for i, p in enumerate(['A3', 'F3', 'D3', 'G#2']): n(K['homes'] + .3 + i * .28, 'marimba', p, .9, .5, -.1); n(K['homes'] + .3 + i * .28, 'kalimba', ['A4', 'F4', 'D4', 'G#3'][i], .9, .3, .2)
chord(K['limit'], 'vibraphone_bowed', ['D3', 'F3', 'G#3'], 2.4, .18)
# ---- G. test and seal (58.8 - 73.4): playful F major, it stops on "4 or higher?"
ostinato(59.0, K['high'] - .1, ['F4', 'A4', 'C5', 'A4', 'F4', 'B4', 'D5', 'B4'], .32)
bassline(59.0, K['high'] - .1, ['F2', 'A2', 'D2', 'G2'], .5, BEAT)
for t in np.arange(59.0, K['high'] - .2, BEAT * 2): perc(t + BEAT, 'woodblock', 'a', .35, .25)
chord(K['high'] + .05, 'marimba', ['D3', 'G#3', 'B3', 'F4'], 1.0, .55)                                  # the diminished stab at 4.8
ostinato(66.8, 73.3, ['C4', 'F4', 'A4', 'F4', 'C4', 'G4', 'A#4', 'G4'], .28)
bassline(66.8, 73.3, ['F2', 'C2'], .45, BEAT * 2)
for t in [K['gasB'], K['next']]: perc(t, 'woodblock', 'b', .55, .2); n(t + .05, 'kalimba', 'G#4', .5, .36, .3); n(t + .25, 'kalimba', 'A4', .5, .32, .3)
# ---- H. the fix (73.5 - 103.4): builds, then lifts to G major when the fan turns on
bassline(73.6, K['fan'] - .1, ['C2', 'C2', 'D2', 'D2'], .48, BEAT * 2)
ostinato(K['floor'], K['fan'] - .1, ['C4', 'G4', 'E4', 'G4', 'D4', 'A4', 'F#4', 'A4'], .26)
n(K['suction'] - .1, 'glockenspiel', 'G5', .8, .3, .2); n(K['suction'] + .1, 'glockenspiel', 'D6', .8, .26, .25)
n(K['alone'], 'marimba', 'E3', .8, .35); n(K['alone'] + .4, 'marimba', 'D#3', .8, .3)
chord(K['fan'], 'marimba', ['G2', 'D3', 'B3', 'D4', 'A4'], 1.6, .55); chord(K['fan'], 'glockenspiel', ['B5', 'D6', 'G6'], 1.2, .3, .2)
GPAT = ['G4', 'D5', 'B4', 'D5', 'A4', 'D5', 'C5', 'D5', 'B4', 'E5', 'D5', 'E5', 'A4', 'D5', 'F#5', 'D5']
ostinato(K['fan'] + BEAT * 2, 103.4, GPAT, .3)
bassline(K['fan'] + BEAT * 2, 103.4, ['G2', 'E2', 'C2', 'D2'], .52, BEAT * 2)
backbeat(K['fan'] + BEAT * 2, 103.4, .42); shaker(K['fan'] + BEAT * 2, 103.4, .24)
n(K['fanPin'] - .1, 'glockenspiel', 'D6', .8, .3, .2); n(K['uneven'], 'kalimba', 'B4', .6, .35, .3); n(K['uneven'] + .2, 'kalimba', 'D5', .6, .33, .3)
n(K['mano'] - .1, 'glockenspiel', 'G6', .8, .26, .2)
# ---- I. 99 % (103.6 - 107.4): a resolving G6/9
ostinato(103.6, 106.0, ['G4', 'B4', 'D5', 'B4'], .26)
chord(K['p99'] - .1, 'marimba', ['G2', 'D3', 'B3', 'E4', 'A4'], 2.2, .55); chord(K['p99'] - .1, 'glockenspiel', ['D6', 'E6', 'B6'], 1.6, .3, .2); n(K['p99'] - .1, 'contrabass_pizz', 'G1', 2.0, .62, -.15)
# ---- J. the street (108.2 - 115.6): one note per white pipe, rising
chord(108.25, 'vibraphone_bowed', ['G3', 'D4'], 6.5, .16)
for i, p in enumerate(['G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6']): n(109.15 + .32 * (i + 1), 'kalimba', p, .9, .34, .3 - .07 * i); n(109.15 + .32 * (i + 1), 'glockenspiel', p, .7, .14, .2)
chord(K['chimney'] - .1, 'marimba', ['G3', 'D4', 'B4'], 1.4, .4)
# ---- K. finale (115.4 - 126.2): the opening build returns in G
FPAT = ['G4', 'D5', 'B4', 'D5', 'A4', 'D5', 'C5', 'D5', 'B4', 'E5', 'C#5', 'E5', 'A4', 'D5', 'F#5', 'D5']
ostinato(115.6, K['system'] - .1, FPAT, .3)
bassline(115.6, K['system'] - .1, ['G2', 'D2', 'E2', 'D2'], .52, BEAT * 2)
shaker(117.4, K['system'] - .1, .2); backbeat(K['congrats'], K['system'] - .1, .38)
for i, p in enumerate(['G5', 'B5', 'D6', 'G6']): n(K['congrats'] + .05 + i * .09, 'glockenspiel', p, .9, .24, .25)
chord(K['system'] - .05, 'marimba', ['G2', 'D3', 'B3', 'E4', 'A4'], 2.6, .58); n(K['system'] - .05, 'contrabass_pizz', 'G1', 2.4, .66, -.15)
# ---- logo
chord(K['logo'], 'marimba', ['G2', 'D3', 'B3', 'D4', 'A4'], 3.2, .5); n(K['logo'], 'contrabass_pizz', 'G1', 3.0, .6, -.15)
for i, p in enumerate(['D5', 'F#5', 'A5', 'D6']): n(K['logo'] + .3 + i * .1, 'glockenspiel', p, 2.2, .22, .3)

mus = S.render(ev, dur=DUR, master=False)
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N]
mus = S.room(mus.astype(np.float32), size=.35, mix=.16)
tt = np.arange(N) / SR
gate = np.ones(N, np.float32)
for a, b in [(K['quiet'], K['alarm'] - .01), (K['breath'], 108.2)]:     # the two silences; the alarm / the street come in on their first sound
    fo = np.clip((tt - a) / .5, 0, 1); fi = np.clip((tt - b) / .02, 0, 1); gate *= 1 - fo * (1 - fi)
mus *= gate[:, None]
mus *= np.clip((DUR - tt) / .6, 0, 1)[:, None]
mus = mus / (np.abs(mus).max() + 1e-9) * .8
sf.write(os.path.join(P, 'work/music.wav'), mus.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR, len(ev), 'notes')
