# Mix: the presenter's cleaned voice on top, the jazz score ducked ~8 dB under it, foley on every event (unducked),
# a warm room tone with a mantel-clock tick through the dead months.  -> work/mix.wav (48 kHz stereo)
# run from the library root: .venv/bin/python <project>/tools/mix.py <project>
import sys, os, json
import numpy as np, soundfile as sf
sys.path.insert(0, '.')
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, hp, lp, noise, t_, click, clack, whoosh, ding, pop, thump, compress, limit
P = sys.argv[1]
E = json.load(open(os.path.join(P, 'events.json')))
DUR = E['dur']; N = int(DUR * SR)
rng = np.random.default_rng(3)
fx = np.zeros((N, 2), np.float32)
def put(x, at, g=1.0, pan=0.0):
    x = np.asarray(x, np.float32)
    if x.ndim == 2: i = int(at * SR); n = min(len(x), N - i); fx[i:i + n] += x[:n] * g if n > 0 else 0
    else: add(fx, x, at, g, pan)
def nz(x): return x / (np.abs(x).max() + 1e-9)

# ---------------- foley by material
def f_iris(out=False):
    d = .22; tt = t_(d); x = bp(noise(d), 1500, 7000) * np.sin(np.pi * tt / d) ** (2 if out else 1.2)
    return nz(x) * .5
def f_snap():
    d = .06; tt = t_(d); return nz(hp(noise(d), 1400) * np.exp(-tt / .012) + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt / .006) * .6) * .6
def f_swish(d=.26):
    tt = t_(d); return nz(bp(noise(d), 700, 5200) * np.sin(np.pi * tt / d) ** 1.6) * .45
def f_stamp(big=False):
    d = .35; tt = t_(d)
    body = np.sin(2 * np.pi * (95 if big else 120) * tt) * np.exp(-tt / (.09 if big else .06))
    slap = bp(noise(d), 300, 3500) * np.exp(-tt / .025)
    x = nz(body * .9 + slap * .7)
    return S.room(np.stack([x, x], 1).astype(np.float32), size=.3, mix=.15 if big else .08) * (1.0 if big else .75)
def f_xstamp():
    d = .4; tt = t_(d); bonk = np.sin(2 * np.pi * 170 * tt + 2 * np.sin(2 * np.pi * 85 * tt)) * np.exp(-tt / .11)
    s = f_stamp()[:, 0]; y = np.zeros(len(tt)); y[:len(s)] += s[:len(y)]; return nz(y * .8 + bonk * .5) * .8
def f_flip():
    d = .16; tt = t_(d); return nz(bp(noise(d), 1200, 6500) * np.exp(-tt / .04) * (1 + .5 * np.sin(2 * np.pi * 60 * tt))) * .45
def f_slide():
    d = .3; tt = t_(d); return nz(lp(bp(noise(d), 400, 4000), 2500) * np.sin(np.pi * tt / d) ** 2) * .4
def f_tick(): return nz(bp(noise(.03), 2000, 6000) * np.exp(-t_(.03) / .004)) * .25
def f_scratch():
    d = .22; tt = t_(d); return nz(bp(noise(d), 2200, 7500) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 28 * tt))) * np.sin(np.pi * tt / d) ** .5) * .42
def f_slidewhistle(a, b):
    d = .42; tt = t_(d); f = 1350 * (a + (b - a) * (tt / d) ** 1.2) * (1 + .012 * np.sin(2 * np.pi * 6 * tt))
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + .12 * np.sin(2 * ph) + bp(noise(d), 1000, 4000) * .05
    return nz(x * np.clip(tt / .03, 0, 1) * np.clip((d - tt) / .08, 0, 1)) * .38
def f_crickets(d):
    tt = t_(d); out = np.zeros(len(tt))
    for k in range(int(d / .42) + 1):
        t0 = k * .42 + .05 * rng.random()
        for j in range(3):
            a = int((t0 + j * .045) * SR); n = int(.03 * SR)
            if a + n < len(out): s = np.arange(n) / SR; out[a:a + n] += np.sin(2 * np.pi * 4300 * s) * np.sin(np.pi * s / .03) * (.6 + .4 * rng.random())
    return nz(out) * .18 * np.clip(tt / .15, 0, 1) * np.clip((d - tt) / .2, 0, 1)
def f_count(d):
    tt = t_(d); out = np.zeros(len(tt)); k = 0; t = 0.0
    while t < d - .02:
        c = click(1.4 + .6 * t / d, .5); a = int(t * SR); n = min(len(c), len(out) - a); out[a:a + n] += c[:n] if c.ndim == 1 else c[:n, 0]
        t += .085 * (1 - .6 * t / d); k += 1
    return nz(out) * .3
def f_coin(i):
    x = S.render([dict(t=0, inst='glockenspiel', pitch=['E6', 'G6', 'B6'][i], dur=.6, vel=.5, pan=.3)], dur=1.0, master=False)
    return x * .55
def f_riser(d):
    tt = t_(d); return nz(bp(noise(d), 600, 6000) * (tt / d) ** 2) * .3

for e in E['ev']:
    t, ty, g = e['t'], e['type'], e.get('g', 1.0)
    if ty == 'iris': put(f_iris(e.get('out', False)), t, .8)
    elif ty == 'snap': put(f_snap(), t, .7, -.2)
    elif ty in ('swish', 'wipe'): put(f_swish(), t, .75 * g, .25)
    elif ty == 'knock': c = clack(1.0, .8); put(c if c.ndim == 1 else c[:, 0], t, .55, .3)
    elif ty == 'pop': c = pop(.8); put(c if c.ndim == 1 else c[:, 0], t, .55 * g, .1)
    elif ty == 'whoosh': c = whoosh(.45, .8); put(c if c.ndim == 1 else c[:, 0], t - .1, .4 * g, -.1)
    elif ty == 'click': c = click(1.0, .8); put(c if c.ndim == 1 else c[:, 0], t, .55 * g, .1)
    elif ty == 'count': put(f_count(e['d']), t, .9, .15)
    elif ty == 'ding': c = ding(.8); put(c if c.ndim == 1 else c[:, 0], t, .35 * g, .2)
    elif ty == 'stamp': put(f_stamp(e.get('big', False)), t, .9 * g)
    elif ty == 'xstamp': put(f_xstamp(), t, .95, .1)
    elif ty == 'flip': put(f_flip(), t, .8, .45)
    elif ty == 'slide': put(f_slide(), t - .05, .8, .3)
    elif ty == 'tick': put(f_tick(), t, 1.0, .3)
    elif ty == 'scratch': put(f_scratch(), t, .85, 0)
    elif ty == 'slidewhistle': put(f_slidewhistle(e['from'], e['to']), t, .8, .1)
    elif ty == 'crickets': put(f_crickets(e['d']), t, 1.0, .25)
    elif ty == 'coin': put(f_coin(e['i']), t, .8)
    elif ty == 'riser': put(f_riser(e['d']), t, .7, .2)
# room tone (very low) + a mantel-clock tick on the half-note grid through the dead months (14.04–21.28)
rt = lp(np.cumsum(noise(DUR)) * .02, 300); rt = rt - lp(rt, 30); rt = nz(rt) * .012
tone = np.stack([rt, np.roll(rt, 900)], 1).astype(np.float32)
for k in range(int((21.28 - 14.04) / (60 / 112 * 2))):
    put(f_tick(), 14.04 + k * 60 / 112 * 2, .45, .35)

# ---------------- voice, music, ducking
v, vsr = sf.read(os.path.join(P, 'work/voice.wav'), dtype='float32'); assert vsr == SR
voice = np.zeros(N, np.float32); voice[:min(N, len(v))] = v[:N]
mus, msr = sf.read(os.path.join(P, 'work/music.wav'), dtype='float32'); assert msr == SR
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N]
# voice activity -> duck envelope (attack 60 ms, release 300 ms), −8 dB under speech
env = np.sqrt(np.convolve(voice ** 2, np.ones(1440) / 1440, 'same'))
act = (20 * np.log10(env + 1e-9) > -42).astype(np.float32)
duck = np.empty(N, np.float32); a_, r_ = 1 - np.exp(-1 / (.06 * SR)), 1 - np.exp(-1 / (.3 * SR)); s = 0.0
for i in range(N): x = act[i]; s += (a_ if x > s else r_) * (x - s); duck[i] = s
gain = 10 ** (-7 * duck / 20)
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-5] ** 2)) if np.any(np.abs(x) > 1e-5) else 1.0
v_rms = rms(voice[act > 0]); m_rms = rms(mus)
mus = mus * (v_rms / m_rms) * 10 ** (-6 / 20)                        # music bed ~6 dB under the voice before ducking (~13 dB under speech)
fgain = 10 ** (-4 * duck / 20)                                          # foley a little under speech too (words stay clear)
fx = fx * fgain[:, None]
mix = np.stack([voice, voice], 1) * 1.0 + mus * gain[:, None] + fx * (v_rms / .3) * .9 + tone
mix = limit(mix, .95)
sf.write(os.path.join(P, 'work/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
sf.write(os.path.join(P, 'work/music_ducked.wav'), (mus * gain[:, None]).astype(np.float32), SR, subtype='PCM_24')
sf.write(os.path.join(P, 'work/fx.wav'), (fx * (v_rms / .3) * .9 + tone).astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR, 'voice rms %.3f' % v_rms)
