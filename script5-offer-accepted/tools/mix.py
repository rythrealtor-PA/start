# Mix: the narration (AI voice, compressed) on top, the jazz ducked ~7 dB under it, foley on every picture event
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

def f_slam():                                    # a door slams: low body, wood crack, a short room
    d = .8; tt = t_(d)
    body = np.sin(2 * np.pi * (70 + 40 * np.exp(-tt / .03)) * tt) * np.exp(-tt / .16)
    crack = bp(noise(d), 600, 5000) * np.exp(-tt / .018)
    rattle = bp(noise(d), 1500, 6000) * np.exp(-((tt - .05) / .08) ** 2) * .25
    x = nz(body * 1.0 + crack * .8 + rattle)
    return S.room(np.stack([x, x], 1).astype(np.float32), size=.45, mix=.25)
def f_thud(f0=85, g=1.0):                         # a heavy landing
    d = .5; tt = t_(d); x = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / .09) + bp(noise(d), 200, 2500) * np.exp(-tt / .03) * .6
    return nz(x) * g
def f_lock():
    d = .5; tt = t_(d)
    x = mono(click(1.6, 1.0)); y = np.zeros(len(tt)); y[:len(x)] += x
    j = int(.07 * SR); y[j:j + len(x)] += x[:len(y) - j] * .8
    ring = np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt / .12) * .25 + np.sin(2 * np.pi * 3900 * tt) * np.exp(-tt / .08) * .15
    return nz(y + ring) * .7
def f_swish(d=.26):
    tt = t_(d); return nz(bp(noise(d), 700, 5200) * np.sin(np.pi * tt / d) ** 1.6) * .45
def f_fall(d):                                    # falling from the sky: a whistle down + air
    tt = t_(d); f = 1900 - 1300 * (tt / d) ** 1.3; ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * .5 + bp(noise(d), 500, 4000) * .4 * (tt / d)
    return nz(x * np.clip(tt / .05, 0, 1) * np.clip((d - tt) / .04, 0, 1)) * .4
def f_stamp(big=False):
    d = .35; tt = t_(d); body = np.sin(2 * np.pi * (95 if big else 120) * tt) * np.exp(-tt / (.09 if big else .06))
    slap = bp(noise(d), 300, 3500) * np.exp(-tt / .025); x = nz(body * .9 + slap * .7)
    return S.room(np.stack([x, x], 1).astype(np.float32), size=.3, mix=.15 if big else .08) * (1.0 if big else .75)
def f_xstamp():
    d = .4; tt = t_(d); bonk = np.sin(2 * np.pi * 170 * tt + 2 * np.sin(2 * np.pi * 85 * tt)) * np.exp(-tt / .11)
    s = f_stamp()[:, 0]; y = np.zeros(len(tt)); y[:len(s)] += s[:len(y)]; return nz(y * .8 + bonk * .5) * .8
def f_flip():
    d = .14; tt = t_(d); return nz(bp(noise(d), 1200, 6500) * np.exp(-tt / .035)) * .4
def f_write(d):                                    # the script writes itself: a soft marker squeak, short
    tt = t_(d); x = bp(noise(d), 1800, 6000) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 7 * tt))) * np.sin(np.pi * tt / d) ** .6
    return nz(x) * .22
def f_check(i):
    s = f_stamp()[:, 0] * .6; d = .5; tt = t_(d); f = 900 * 2 ** ((i * 2 + tt / d * 4) / 12)
    pip = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .12) * .35; y = np.zeros(len(tt)); y[:len(s)] += s[:len(y)]; return nz(y + pip) * .75
def f_clasp():
    d = .12; tt = t_(d); return nz(bp(noise(d), 400, 3000) * np.exp(-tt / .02)) * .5
def f_tick(): return nz(bp(noise(.04), 1500, 4500) * np.exp(-t_(.04) / .006)) * .35
def f_iris(out=False):
    d = .26; tt = t_(d); return nz(bp(noise(d), 1500, 7000) * np.sin(np.pi * tt / d) ** (2 if out else 1.2)) * .45

def f_horn():                                     # a party horn: a buzzy reed that bends up
    d = .55; tt = t_(d); f = 380 + 120 * np.clip(tt / .12, 0, 1); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * .6 + np.sin(2 * ph) * .3 + bp(noise(d), 1500, 5000) * .12
    return nz(bp(x, 300, 4000) * np.clip(tt / .02, 0, 1) * np.clip((d - tt) / .06, 0, 1)) * .55
def f_firework():
    d = .9; tt = t_(d); y = np.zeros(len(tt))
    boom = (np.sin(2 * np.pi * 70 * tt) * np.exp(-tt / .12) + bp(noise(d), 200, 3000) * np.exp(-tt / .05) * .6)
    y += boom
    for k in range(14):                                 # crackle
        t0 = .1 + rng.random() * .7; i = int(t0 * SR); n = int(.01 * SR)
        if i + n < len(y): y[i:i + n] += hp(noise(.01), 3000) * np.exp(-np.arange(n) / (.002 * SR)) * (.3 + .4 * rng.random())
    return nz(y) * .55
def f_scratch():                                    # a record scratch: back-and-forth pitched noise
    d = .5; tt = t_(d); sp = np.sin(2 * np.pi * 3.2 * tt) * np.exp(-tt / .4)
    f = 1200 + 900 * sp; ph = 2 * np.pi * np.cumsum(f) / SR
    x = bp(noise(d), 600, 5000) * (.4 + .6 * np.abs(sp)) + np.sin(ph) * .35 * np.abs(sp)
    return nz(x * np.clip((d - tt) / .1, 0, 1)) * .9
def f_creak():
    d = .3; tt = t_(d); f = 300 + 120 * tt / d; ph = 2 * np.pi * np.cumsum(f) / SR
    return nz(np.sign(np.sin(ph)) * (.5 + .5 * np.sin(2 * np.pi * 40 * tt)) * np.exp(-tt / .2)) * .25
def f_clatter():
    y = np.zeros(int(.6 * SR))
    for k, (dt, g) in enumerate([(0, 1), (.09, .6), (.2, .4)]):
        s = f_thud(110 + 30 * k, g); i = int(dt * SR); n = min(len(s), len(y) - i); y[i:i + n] += s[:n]
    return nz(y) * .7
def f_jingle():
    d = .7; tt = t_(d); y = np.zeros(len(tt))
    for k in range(7):
        t0 = k * .07 + rng.random() * .03; i = int(t0 * SR); n = len(tt) - i; f0 = 3200 + rng.random() * 2500
        y[i:] += np.sin(2 * np.pi * f0 * tt[:n]) * np.exp(-tt[:n] / .09) * (.5 + .5 * rng.random())
    return nz(y) * .4
def f_shine():
    d = .8; tt = t_(d); y = np.zeros(len(tt))
    for k in range(10):
        i = int(k * .06 * SR); n = len(tt) - i; f0 = 2000 * 2 ** (k / 8)
        y[i:] += np.sin(2 * np.pi * f0 * tt[:n]) * np.exp(-tt[:n] / .12)
    return nz(y) * .3
for e in E['ev']:
    t, ty, g = e['t'], e['type'], e.get('g', 1.0)
    if ty == 'horn': put(f_horn(), t, .9, -.2)
    elif ty == 'firework': put(f_firework(), t, .7, rng.uniform(-.5, .5))
    elif ty == 'scratch': put(f_scratch(), t, 1.0)
    elif ty == 'creak': put(f_creak(), t, .8, .4)
    elif ty == 'clatter': put(f_clatter(), t, .8, .4)
    elif ty == 'hops':
        n = max(1, int(e['d'] / .17))
        for k in range(n): put(f_tick(), t + k * e['d'] / n, .6, .1)
    elif ty == 'light': pass                            # the level-up is in the score
    elif ty == 'jingle': put(f_jingle(), t, .9, -.2)
    elif ty == 'fill': pass                             # the bar's rising notes are in the score
    elif ty == 'shine': put(f_shine(), t, .8, .2)
    elif ty == 'pop': put(mono(pop(.8)), t, .55 * g, .1)
    elif ty == 'xstamp': put(f_xstamp(), t, .95, .2)
    elif ty == 'stamp': put(f_stamp(e.get('big', False)), t, .9 * g)
    elif ty in ('swish', 'wipe'): put(f_swish(), t, .7 * g, .25)
    elif ty == 'ding': put(mono(ding(.8)), t, .35 * g, .2)
    elif ty == 'tick': put(f_tick(), t, .9, .1)
    elif ty == 'iris': put(f_iris(e.get('out', False)), t, .8)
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
