# Mix: the narration on top; the score ducked ~8 dB under it; foley on every picture event (ducked ~4 dB);
# ambience beds (forest, lake, time-lapse hiss, winter wind, crowd, summer beach) ducked ~7 dB. -> work/mix.wav (48 kHz)
# run from the library root: .venv/bin/python <project>/tools/mix.py <project>
import sys, os, json
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, hp, lp, noise, t_, click, whoosh, ding, pop, compress, limit
P = sys.argv[1]
E = json.load(open(os.path.join(P, 'events.json'))); K = json.load(open(os.path.join(P, 'work', 'k.json')))
DUR = E['dur']; N = int(DUR * SR)
rng = np.random.default_rng(9)
fx = np.zeros((N, 2), np.float32)
def put(x, at, g=1.0, pan=0.0):
    x = np.asarray(x, np.float32)
    if x.ndim == 2:
        i = int(at * SR); n = min(len(x), N - i)
        if n > 0 and i >= 0: fx[i:i + n] += x[:n] * g
    else: add(fx, x, at, g, pan)
def nz(x): return x / (np.abs(x).max() + 1e-9)
def mono(x): return x if np.asarray(x).ndim == 1 else np.asarray(x)[:, 0]
def env(d, a=.01, r=.05): tt = t_(d); return np.clip(tt / max(a, 1e-4), 0, 1) * np.clip((d - tt) / max(r, 1e-4), 0, 1)
def tone(d, f, dec): tt = t_(d); return np.sin(2 * np.pi * f * tt) * np.exp(-tt / dec)

def f_flight(d): tt = t_(d); x = bp(noise(d), 200, 3500) * (1 - .5 * tt / d) * env(d, .005, .25) + lp(noise(d), 300) * .6 * env(d, .005, .3); return nz(x) * .55
def f_wings(): d = .7; tt = t_(d); x = bp(noise(d), 700, 4000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 14 * tt))) * env(d, .02, .3); return nz(x) * .35
def f_crest(): d = .9; tt = t_(d); x = bp(noise(d), 300, 6000) * np.sin(np.pi * tt / d) ** .8; return nz(x) * .45
def f_paddle(): d = .5; tt = t_(d); x = bp(noise(d), 300, 2000) * np.exp(-tt / .12) * np.clip(tt / .03, 0, 1) + tone(d, 180, .08) * .2; return nz(x) * .3
def f_stake(i): d = .18; return nz(tone(d, 420 + 30 * (i % 4), .03) + bp(noise(d), 1500, 6000) * np.exp(-t_(d) / .01) * .6) * .45
def f_saw(d): tt = t_(d); f = 95; x = np.sign(np.sin(2 * np.pi * f * tt)) * .4 + bp(noise(d), 800, 5000) * .6; return nz(lp(x, 4000) * env(d, .02, .05)) * .25
def f_ping(): d = .6; return nz(tone(d, 1760, .2) + tone(d, 2640, .12) * .4) * .18
def f_engine(d): tt = t_(d); x = (np.sin(2 * np.pi * 48 * tt) * .6 + np.sin(2 * np.pi * 96 * tt) * .3) * (1 + .2 * np.sin(2 * np.pi * 7 * tt)) + lp(noise(d), 500) * .3; return nz(x * env(d, .2, .4)) * .35
def f_door(): d = .3; tt = t_(d); x = tone(d, 110, .06) + bp(noise(d), 300, 3000) * np.exp(-tt / .02) * .5; return nz(x) * .5
def f_horn(): d = .55; tt = t_(d); x = (np.sign(np.sin(2 * np.pi * 400 * tt)) * .4 + np.sin(2 * np.pi * 500 * tt) * .5) * env(d, .01, .06); x[int(.22 * SR):int(.3 * SR)] = 0; return nz(lp(x, 3000)) * .3
def f_highway(d): tt = t_(d); x = bp(noise(d), 200, 2500) * (1 + .4 * np.sin(2 * np.pi * .9 * tt)) * env(d, .5, .6); return nz(x) * .3
def f_buoy(i): d = .3; tt = t_(d); f = 500 + 60 * i; x = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * tt / d)) / SR) * np.exp(-tt / .06); return nz(x) * .3
def f_splash(): d = .8; tt = t_(d); x = bp(noise(d), 500, 6000) * np.exp(-tt / .18) * np.clip(tt / .01, 0, 1); return nz(x) * .4
def f_motor(d): tt = t_(d); x = (np.sign(np.sin(2 * np.pi * 70 * tt)) * .3 + bp(noise(d), 300, 2000) * .5) * env(d, .3, .5); return nz(lp(x, 2500)) * .2
def f_paver(d): tt = t_(d); x = lp(noise(d), 200) + np.sin(2 * np.pi * 40 * tt) * .4; return nz(x * env(d, .1, .2)) * .3
def f_hammer(i): d = .15; return nz(tone(d, 620 + 40 * (i % 3), .025) + bp(noise(d), 2000, 7000) * np.exp(-t_(d) / .008) * .5) * .35
def f_pour(): d = .7; tt = t_(d); x = bp(noise(d), 1500, 7000) * env(d, .05, .3); return nz(x) * .25
def f_lift(): d = .5; return nz(tone(d, 900, .04) + tone(d, 1350, .03) * .5) * .3
def f_winter(d): tt = t_(d); x = bp(noise(d), 300, 2000) * (1 + .5 * np.sin(2 * np.pi * .7 * tt)) * env(d, .3, .5); return nz(x) * .3
def f_plow(d): tt = t_(d); x = bp(noise(d), 150, 1800) * (.6 + .4 * np.sin(np.pi * tt / d)) + np.sin(2 * np.pi * 60 * tt) * .25; return nz(x * env(d, .2, .4)) * .4
def f_shovel(): d = .35; tt = t_(d); x = bp(noise(d), 600, 4000) * np.sin(np.pi * tt / d) ** 2; return nz(x) * .25
def f_creak(): d = .6; tt = t_(d); f = 300 + 120 * np.sin(2 * np.pi * 3 * tt); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 30 * tt))) * env(d, .05, .1); return nz(bp(x, 200, 3000)) * .25
def f_paper(): d = .4; tt = t_(d); x = bp(noise(d), 2000, 8000) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 11 * tt))) * env(d, .02, .1); return nz(x) * .25
def f_murmur(d): tt = t_(d); x = bp(noise(d), 250, 1200) * (1 + .5 * np.sin(2 * np.pi * 3.1 * tt) * np.sin(2 * np.pi * 1.3 * tt)) * env(d, .5, .6); return nz(x) * .3
def f_chairs(): d = .5; tt = t_(d); x = bp(noise(d), 400, 3000) * np.exp(-tt / .15); return nz(x) * .3
def f_hands(): d = .4; tt = t_(d); return nz(bp(noise(d), 600, 3000) * np.sin(np.pi * tt / d)) * .25
def f_gavel(): d = .5; y = np.zeros(int(d * SR)); k = tone(.2, 300, .03) + bp(noise(.2), 500, 3000) * np.exp(-t_(.2) / .01); y[:len(k)] += k; y[int(.22 * SR):int(.22 * SR) + len(k)] += k * .8; return nz(y) * .5
def f_keys(): d = .7; tt = t_(d); x = sum(tone(d, f, .08 + .02 * i) * np.where((tt * 12 + i) % 1 < .5, 1.0, .3) for i, f in enumerate([3100, 3700, 4400, 5200])); return nz(x * env(d, .005, .2)) * .3
def f_flip(): d = .2; tt = t_(d); return nz(bp(noise(d), 1200, 6500) * np.exp(-tt / .05)) * .4
def f_cheer(d=1.4): tt = t_(d); x = bp(noise(d), 500, 3500) * (1 + .6 * np.sin(2 * np.pi * 5 * tt)) * env(d, .1, .6); return nz(x) * .3
def f_thud(): d = .5; tt = t_(d); x = tone(d, 75, .1) + bp(noise(d), 200, 2000) * np.exp(-tt / .03) * .5; return nz(x) * .55
def f_rise(d): tt = t_(d); x = bp(noise(d), 300, 3000) * (tt / d) ** 1.3 * env(d, .3, .4); return nz(x) * .3
def f_crack(): d = .3; tt = t_(d); x = bp(noise(d), 800, 6000) * np.exp(-tt / .02) + tone(d, 140, .05) * .4; return nz(x) * .4
def f_drip(): d = .2; tt = t_(d); f = 1500 + 800 * tt / d; return nz(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .03)) * .2
def f_coin(i): d = .5; return nz(tone(d, 2700 + 80 * i, .09) + tone(d, 4100 + 60 * i, .05) * .5) * .25
def f_gatearm(): d = .9; tt = t_(d); x = np.sin(2 * np.pi * 220 * tt) * .3 + bp(noise(d), 600, 2000) * .5; return nz(x * env(d, .1, .2)) * .25
def f_card(): d = .5; tt = t_(d); return nz(bp(noise(d), 500, 5000) * np.sin(np.pi * tt / d) ** 1.5) * .35

for e in E['ev']:
    t, ty, g, i = e['t'], e['type'], e.get('g', 1.0), e.get('i', 0)
    F = {'flight': lambda: put(f_flight(e['d']), t, 1.0), 'wings': lambda: put(f_wings(), t, .8, .2), 'crest': lambda: put(f_crest(), t, .8),
         'paddle': lambda: put(f_paddle(), t, .8, .2), 'stake': lambda: put(f_stake(i), t, .8, (i % 3 - 1) * .3), 'saw': lambda: put(f_saw(e['d']), t, .7, -.2),
         'title': lambda: put(f_ping(), t, .9, .2), 'engine': lambda: put(f_engine(e['d']), t, .8, -.1), 'door': lambda: put(f_door(), t, .8), 'horn': lambda: put(f_horn(), t, .9, .1),
         'highway': lambda: put(f_highway(e['d']), t, .8, -.3), 'pop': lambda: put(mono(pop(.8)), t, .5 * g, .1), 'buoy': lambda: put(f_buoy(i), t, .8, .2), 'splash': lambda: put(f_splash(), t, .8, .1),
         'motor': lambda: put(f_motor(e['d']), t, .7, .3), 'paver': lambda: put(f_paver(e['d']), t, .8), 'hammer': lambda: put(f_hammer(i), t, .8, -.2), 'pour': lambda: put(f_pour(), t, .8, .2),
         'lift': lambda: put(f_lift(), t, .7, .3), 'winter': lambda: put(f_winter(e['d']), t, .8), 'plow': lambda: put(f_plow(e['d']), t, .9, -.3), 'shovel': lambda: put(f_shovel(), t, .8, .1),
         'creak': lambda: put(f_creak(), t, .8), 'paper': lambda: put(f_paper(), t, .8, .2), 'murmur': lambda: put(f_murmur(e['d']), t, .7), 'chairs': lambda: put(f_chairs(), t, .7),
         'hands': lambda: put(f_hands(), t, .8), 'gavel': lambda: put(f_gavel(), t, .8), 'keys': lambda: put(f_keys(), t, .9, .1), 'flip': lambda: put(f_flip(), t, .8, .2),
         'cheer': lambda: put(f_cheer(), t, .8 * g), 'billboard': lambda: put(f_thud(), t, .8), 'rise': lambda: put(f_rise(e['d']), t, .7), 'crack': lambda: put(f_crack(), t, .8),
         'drip': lambda: put(f_drip(), t, .8, .2), 'coin': lambda: put(f_coin(i), t, .8, .2), 'gatearm': lambda: put(f_gatearm(), t, .8), 'whoosh': lambda: put(mono(whoosh(.45, .8)), t - .05, .4 * g),
         'card': lambda: put(f_card(), t, .8)}
    if ty in F: F[ty]()

# ---------------- ambience beds
tt = np.arange(N) / SR
def band(a, b, fade=.4): return np.clip((tt - a) / fade, 0, 1) * np.clip((b - tt) / fade, 0, 1)
forest = lp(noise(DUR), 1200); forest = forest / (np.abs(forest).max() + 1e-9)
birds = np.zeros(N, np.float32)
for k in range(90):
    t0 = rng.uniform(0, DUR - 1); d = .1 + rng.uniform(0, .08); tb = t_(d); x = np.sin(2 * np.pi * np.cumsum(2900 + 1100 * np.sin(np.linspace(0, 11, len(tb)))) / SR) * np.sin(np.pi * tb / d)
    i = int(t0 * SR); birds[i:i + len(x)] += x * .22
lap = bp(noise(DUR), 150, 900) * (.6 + .4 * np.abs(np.sin(2 * np.pi * .45 * tt))); lap = lap / (np.abs(lap).max() + 1e-9)
hiss = bp(noise(DUR), 2500, 7000); hiss = hiss / (np.abs(hiss).max() + 1e-9)
wind = bp(noise(DUR), 200, 1400) * (1 + .5 * np.sin(2 * np.pi * .23 * tt)); wind = wind / (np.abs(wind).max() + 1e-9)
real = band(0, 3.4) + band(48.2, 54.2) + band(80.0, 86.1) + band(92.4, 101)
lapse = np.clip(1 - real, 0, 1) * band(1, 93.2)
WIN = (35.9, 44.8)   # the snow: from "ski hill" to "the roads are private"
bed = (forest * .03 * (band(0, WIN[0]) + band(WIN[1], 101)) + birds * (.05 * real + .015) * (1 - band(*WIN))
       + lap * .03 * (band(.6, 3.6) + band(23.6, 31.0) + band(72.8, 74.6) + band(80.0, 86.1)) + hiss * .006 * lapse + wind * .05 * band(*WIN, .8) + lap * .025 * band(86.1, 93.2))
amb = np.stack([bed, np.roll(bed, 650)], 1).astype(np.float32)

# ---------------- narration
ST = json.load(open(os.path.join(P, 'work', 'starts.json')))
voice = np.zeros(N, np.float32)
for vid, st in ST.items():
    x, sr = sf.read(os.path.join(P, 'voices', vid + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, sr); x = hp(x, 80)
    x = compress(x / (np.abs(x).max() + 1e-9) * 0.6, thr=0.18, ratio=3.0)
    s = int(round(st * SR)); a, b = max(0, s), min(N, s + len(x)); voice[a:b] += x[a - s:b - s]
mus, msr = sf.read(os.path.join(P, 'work/music.wav'), dtype='float32'); assert msr == SR
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N]
envv = np.sqrt(np.convolve(voice ** 2, np.ones(1440) / 1440, 'same'))
act = (20 * np.log10(envv + 1e-9) > -38).astype(np.float32)
duck = np.empty(N, np.float32); a_, r_ = 1 - np.exp(-1 / (.06 * SR)), 1 - np.exp(-1 / (.3 * SR)); s = 0.0
for i in range(N): x = act[i]; s += (a_ if x > s else r_) * (x - s); duck[i] = s
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-5] ** 2)) if np.any(np.abs(x) > 1e-5) else 1.0
v_rms = rms(voice[act > 0]); m_rms = rms(mus)
mus = mus * (v_rms / m_rms) * 10 ** (-6 / 20) * (10 ** (-8 * duck / 20))[:, None]
fx = fx * (10 ** (-4 * duck / 20))[:, None] * (v_rms / .3) * .9
amb = amb * (10 ** (-7 * duck / 20))[:, None] * (v_rms / .3)
mix = np.stack([voice, voice], 1) + mus + fx + amb
mix *= np.clip((DUR - tt) / .4, 0, 1)[:, None]
mix = limit(mix, .95)
sf.write(os.path.join(P, 'work/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR, 'voice rms %.3f' % v_rms)
