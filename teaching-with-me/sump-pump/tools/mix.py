# Mix for "Why a Sump Pump?": the narration (AI voice, compressed) on top, the jazz ducked ~7 dB under it, foley on every picture event
# (slightly ducked under speech so words stay clear), a warm room tone. -> work/mix.wav (48 kHz stereo)
# run from the library root: .venv/bin/python <project>/tools/mix.py <project>
import sys, os, json
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, hp, lp, noise, t_, click, clack, whoosh, ding, pop, compress, limit
P = sys.argv[1]
E = json.load(open(os.path.join(P, 'events.json')))
DUR = E['dur']; N = int(DUR * SR)
rng = np.random.default_rng(3)
fx = np.zeros((N, 2), np.float32)
def put(x, at, g=1.0, pan=0.0):
    x = np.asarray(x, np.float32)
    if x.ndim == 2:
        i = int(at * SR); n = min(len(x), N - i)
        if n > 0: fx[i:i + n] += x[:n] * g
    else: add(fx, x, at, g, pan)
def nz(x): return x / (np.abs(x).max() + 1e-9)
def mono(x): return x if np.asarray(x).ndim == 1 else np.asarray(x)[:, 0]

def f_lock():
    d = .5; tt = t_(d)
    x = mono(click(1.6, 1.0)); y = np.zeros(len(tt)); y[:len(x)] += x
    j = int(.07 * SR); y[j:j + len(x)] += x[:len(y) - j] * .8
    ring = np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt / .12) * .25 + np.sin(2 * np.pi * 3900 * tt) * np.exp(-tt / .08) * .15
    return nz(y + ring) * .7
def f_swish(d=.26):
    tt = t_(d); return nz(bp(noise(d), 700, 5200) * np.sin(np.pi * tt / d) ** 1.6) * .45
def f_stamp(big=False):
    d = .35; tt = t_(d); body = np.sin(2 * np.pi * (95 if big else 120) * tt) * np.exp(-tt / (.09 if big else .06))
    slap = bp(noise(d), 300, 3500) * np.exp(-tt / .025); x = nz(body * .9 + slap * .7)
    return S.room(np.stack([x, x], 1).astype(np.float32), size=.3, mix=.15 if big else .08) * (1.0 if big else .75)
def f_xstamp():
    d = .4; tt = t_(d); bonk = np.sin(2 * np.pi * 170 * tt + 2 * np.sin(2 * np.pi * 85 * tt)) * np.exp(-tt / .11)
    s = f_stamp()[:, 0]; y = np.zeros(len(tt)); y[:len(s)] += s[:len(y)]; return nz(y * .8 + bonk * .5) * .8
def f_iris(out=False):
    d = .26; tt = t_(d); return nz(bp(noise(d), 1500, 7000) * np.sin(np.pi * tt / d) ** (2 if out else 1.2)) * .45

def f_wind(d):                                     # snowfall / storm wind: a soft low swell
    tt = t_(d); x = lp(noise(d), 700) * (.6 + .4 * np.sin(2 * np.pi * .7 * tt)) * np.sin(np.pi * tt / d) ** .8
    return nz(x) * .35
def f_drips(d, dens=4.0):                         # drips into dirt and water: little pitched plinks
    y = np.zeros(int(d * SR) + int(.3 * SR))
    for k in range(max(1, int(d * dens))):
        t0 = rng.random() * d; i = int(t0 * SR); dd = .09; tt = t_(dd); f = (900 + rng.random() * 900) * np.exp(-tt / .05) + 400
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .03) * (.5 + .5 * rng.random()); y[i:i + len(x)] += x[:len(y) - i]
    return nz(y) * .35
def f_crack():
    d = .5; tt = t_(d); x = bp(noise(d), 800, 6000) * np.exp(-tt / .03) + np.sin(2 * np.pi * 60 * tt) * np.exp(-tt / .12) * .6
    return nz(x) * .6
def f_water(d, lo=300, hi=2500, rate=5.0, g=.5):  # running / gushing / pouring water
    tt = t_(d); m = .55 + .45 * np.abs(np.sin(2 * np.pi * rate * tt + 3 * np.sin(2 * np.pi * 1.3 * tt)))
    x = bp(noise(d), lo, hi) * m * np.clip(tt / .15, 0, 1) * np.clip((d - tt) / .3, 0, 1)
    return nz(x) * g
def f_gurgle(d):
    y = f_water(d, 150, 1200, 3.0, .45); tt = t_(d)
    for k in range(int(d * 5)):
        t0 = rng.random() * d; i = int(t0 * SR); dd = .12; ts = t_(dd); f = 300 + 400 * np.exp(-ts / .04)
        x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * ts / dd) * .4; y[i:i + len(x)] += x[:len(y) - i]
    return nz(y) * .5
def f_knocks(d, n=4, pitch=.8):                    # a pipe laid down: plastic knocks
    y = np.zeros(int((d + .3) * SR))
    for k in range(n):
        x = mono(clack(pitch + .1 * rng.random(), 1.0)); i = int(k * d / n * SR); y[i:i + len(x)] += x[:len(y) - i] * (.6 + .4 * rng.random())
    return nz(y) * .5
def f_holes(d):
    y = np.zeros(int((d + .2) * SR))
    for k in range(int(d * 14)):
        x = mono(click(1.8 + .4 * rng.random(), 1.0)); i = int(k / 14 * SR); y[i:i + len(x)] += x[:len(y) - i] * .5
    return nz(y) * .35
def f_dig():
    d = .4; tt = t_(d); x = np.sin(2 * np.pi * 80 * tt) * np.exp(-tt / .07) + bp(noise(d), 600, 5000) * np.exp(-tt / .08) * .5
    return nz(x) * .6
def f_clunk():
    d = .6; tt = t_(d); x = np.sin(2 * np.pi * 95 * tt) * np.exp(-tt / .08) + (np.sin(2 * np.pi * 870 * tt) + .6 * np.sin(2 * np.pi * 1310 * tt)) * np.exp(-tt / .15) * .35
    return nz(x + bp(noise(d), 300, 3000) * np.exp(-tt / .02) * .5) * .6
def f_squeak():                                    # a rubber duck: two squeezes
    y = np.zeros(int(.6 * SR))
    for k, (t0, f0) in enumerate([(0, 1250), (.22, 1450)]):
        d = .16; tt = t_(d); f = f0 * (1 + .06 * np.sin(2 * np.pi * 28 * tt)) * (1 + .15 * tt / d); ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sign(np.sin(ph))) * np.sin(np.pi * tt / d) ** .5; i = int(t0 * SR); y[i:i + len(x)] += x
    return nz(bp(y, 500, 6000)) * .45
def f_pip():
    y = np.zeros(int(.6 * SR))
    for k, f0 in enumerate([1320, 1760, 2640]):
        d = .1; tt = t_(d); x = np.sin(2 * np.pi * f0 * tt) * np.sin(np.pi * tt / d); i = int(k * .09 * SR); y[i:i + len(x)] += x
    return nz(y) * .4
def f_hum(d):                                      # the pump motor
    tt = t_(d); f = 118 + 2 * np.sin(2 * np.pi * 3 * tt); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph) + bp(noise(d), 200, 900) * .3
    return nz(x * np.clip(tt / .25, 0, 1) * np.clip((d - tt) / .4, 0, 1)) * .3
def f_thunder(big=False):
    d = 2.2 if big else 1.6; tt = t_(d); r = lp(noise(d), 180) * (np.exp(-tt / (.7 if big else .5)) * np.clip(tt / .04, 0, 1)) * (1 + .6 * np.sin(2 * np.pi * 2.3 * tt))
    crack = hp(noise(d), 1500) * np.exp(-tt / .05) * (1.2 if big else .7)
    return nz(r * 2 + crack) * (.9 if big else .7)
def f_powerdown():
    d = .8; tt = t_(d); f = 60 + 340 * np.exp(-tt / .18); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + .3 * np.sign(np.sin(ph))) * np.exp(-tt / .35); c = mono(click(.6, 1.0)); x[:len(c)] += c * 2
    return nz(x) * .55
for e in E['ev']:
    t, ty, g, d = e['t'], e['type'], e.get('g', 1.0), e.get('d', .5)
    if ty == 'pop': put(mono(pop(.8)), t, .55 * g, .1)
    elif ty == 'xstamp': put(f_xstamp(), t, .95, .2)
    elif ty == 'stamp': put(f_stamp(e.get('big', False)), t, .9 * g)
    elif ty in ('swish', 'wipe'): put(f_swish(), t, .7 * g, .25)
    elif ty == 'ding': put(mono(ding(.8)), t, .35 * g, .2)
    elif ty == 'click': put(f_lock(), t, .6, -.1)
    elif ty == 'iris': put(f_iris(e.get('out', False)), t, .8)
    elif ty == 'wind': put(f_wind(d), t, .7 * g)
    elif ty == 'drips': put(f_drips(d), t, .7 * g, .2)
    elif ty == 'crack': put(f_crack(), t, .7, 0)
    elif ty == 'gush': put(f_water(d, 250, 2200, 4.0, .5), t, .8 * g)
    elif ty == 'drain': put(f_gurgle(d), t, .8 * g)
    elif ty == 'pipe': put(f_knocks(d), t, .7 * g, .1)
    elif ty == 'holes': put(f_holes(d), t, .6 * g, .1)
    elif ty == 'dig': put(f_dig(), t, .8, .3)
    elif ty == 'pour': put(f_water(d, 700, 4500, 7.0, .4), t, .7 * g, .3)
    elif ty == 'clunk': put(f_clunk(), t, .8 * g, .2)
    elif ty == 'squeak': put(f_squeak(), t, .7, .2)
    elif ty == 'pip': put(f_pip(), t, .7, .1)
    elif ty == 'hum': put(f_hum(d), t, .6 * g, .2)
    elif ty == 'splash': put(f_water(d, 900, 5500, 9.0, .35), t, .6 * g, .4)
    elif ty == 'stream': put(f_water(d, 1200, 6000, 3.0, .3), t, .55 * g, .3)
    elif ty == 'thunder': put(f_thunder(e.get('big', False)), t, .9)
    elif ty == 'powerdown': put(f_powerdown(), t, .8)
rt = lp(np.cumsum(noise(DUR)) * .02, 300); rt = rt - lp(rt, 30); rt = nz(rt) * .010
tone = np.stack([rt, np.roll(rt, 900)], 1).astype(np.float32)

# ---------------- narration ----------------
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
env = np.sqrt(np.convolve(voice ** 2, np.ones(1440) / 1440, 'same'))
act = (20 * np.log10(env + 1e-9) > -38).astype(np.float32)
duck = np.empty(N, np.float32); a_, r_ = 1 - np.exp(-1 / (.06 * SR)), 1 - np.exp(-1 / (.3 * SR)); s = 0.0
for i in range(N): x = act[i]; s += (a_ if x > s else r_) * (x - s); duck[i] = s
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-5] ** 2)) if np.any(np.abs(x) > 1e-5) else 1.0
v_rms = rms(voice[act > 0]); m_rms = rms(mus)
mus = mus * (v_rms / m_rms) * 10 ** (-6 / 20) * (10 ** (-7 * duck / 20))[:, None]
fx = fx * (10 ** (-4 * duck / 20))[:, None] * (v_rms / .3) * .9
mix = np.stack([voice, voice], 1) + mus + fx + tone
mix = limit(mix, .95)
sf.write(os.path.join(P, 'work/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR, 'voice rms %.3f' % v_rms)
