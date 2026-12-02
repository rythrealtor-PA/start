# Mix: the narration on top; the score ducked ~8 dB under it; foley on every picture event (ducked ~4 dB under speech);
# ambience beds per place (outside air, earth rumble, room tone, plant hum, fan hum) ducked ~7 dB. -> work/mix.wav (48 kHz)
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
rng = np.random.default_rng(7)
fx = np.zeros((N, 2), np.float32); amb = np.zeros((N, 2), np.float32)
def put(x, at, g=1.0, pan=0.0, buf=None):
    buf = fx if buf is None else buf; x = np.asarray(x, np.float32)
    if x.ndim == 2:
        i = int(at * SR); n = min(len(x), N - i)
        if n > 0 and i >= 0: buf[i:i + n] += x[:n] * g
    else: add(buf, x, at, g, pan)
def nz(x): return x / (np.abs(x).max() + 1e-9)
def mono(x): return x if np.asarray(x).ndim == 1 else np.asarray(x)[:, 0]
def env(d, a=.01, r=.05): tt = t_(d); return np.clip(tt / a, 0, 1) * np.clip((d - tt) / r, 0, 1)

def f_slab():                       # a concrete slab lands in the pit: deep body + gritty slap
    d = .7; tt = t_(d); body = np.sin(2 * np.pi * (52 + 30 * np.exp(-tt / .04)) * tt) * np.exp(-tt / .18)
    grit = bp(noise(d), 300, 3000) * np.exp(-tt / .05) * .7; x = nz(body + grit)
    return S.room(np.stack([x, x], 1).astype(np.float32), size=.4, mix=.2)
def f_knock(i):                     # a wall block set down: wood/stucco knock
    d = .25; tt = t_(d); f0 = [180, 210, 160, 230][i % 4]; x = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / .05) + bp(noise(d), 800, 4000) * np.exp(-tt / .015) * .5
    return nz(x) * .7
def f_roof():
    d = .5; tt = t_(d); x = np.sin(2 * np.pi * (95 + 40 * np.exp(-tt / .03)) * tt) * np.exp(-tt / .12) + bp(noise(d), 500, 5000) * np.exp(-tt / .03) * .6
    return nz(x) * .85
def f_whoosh(d=.6): tt = t_(d); return nz(bp(noise(d), 300, 3500) * np.sin(np.pi * tt / d) ** 1.8) * .45
def f_geiger(d):                    # sparse clicks that thicken then thin
    y = np.zeros(int(d * SR), np.float32); t = 0.0
    while t < d - .02:
        c = mono(click(2.2, 1.0))[:int(.004 * SR)]; i = int(t * SR); y[i:i + len(c)] += c[:len(y) - i] * (.5 + .5 * rng.random())
        t += rng.exponential(.11 if .3 < t / d < .7 else .2)
    return nz(hp(y, 1500)) * .35
def f_blip(f0=520):                 # a soft gas bubble: a little pitched "bloop" that rises
    d = .22; tt = t_(d); f = f0 * (1 + 1.2 * tt / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .06)
    return nz(x) * .4
def f_wind(d): tt = t_(d); x = bp(noise(d), 400, 2400) * np.sin(np.pi * tt / d) ** 1.4 * (1 + .3 * np.sin(2 * np.pi * 1.7 * tt)); return nz(x) * .35
def f_cut(): d = .35; tt = t_(d); x = bp(noise(d), 2500, 8000) * (.6 + .4 * np.sin(2 * np.pi * 26 * tt)) * env(d, .02, .08); return nz(x) * .3
def f_slide(): d = .5; tt = t_(d); x = bp(noise(d), 600, 3500) * np.sin(np.pi * tt / d) ** 1.2; return nz(x) * .4
def f_air(d): tt = t_(d); x = lp(noise(d), 1200) * np.sin(np.pi * tt / d) * (tt / d) ** .5; return nz(x) * .35
def f_puff(): d = .35; tt = t_(d); x = bp(noise(d), 500, 2500) * np.exp(-tt / .08) * np.clip(tt / .02, 0, 1); return nz(x) * .4
def f_suck(d): tt = t_(d); x = bp(noise(d), 300, 1800) * (tt / d) ** 1.5 * np.clip((d - tt) / .05, 0, 1); return nz(x) * .35
def f_inhale(): d = .9; tt = t_(d); x = bp(noise(d), 700, 3500) * np.sin(np.pi * tt / d) ** 2; return nz(x) * .25
def f_tick(): return nz(bp(noise(.04), 1500, 4500) * np.exp(-t_(.04) / .006)) * .3
def f_alarm(d):                     # a two-tone radiation alarm whoop, with a short room
    tt = t_(d); f = 700 + 500 * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 2.2 * tt))); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sign(np.sin(ph)) * .35 + np.sin(ph) * .65) * env(d, .01, .3); x = lp(x, 3500)
    return S.room(np.stack([x, x], 1).astype(np.float32) * .5, size=.5, mix=.3)
def f_steps(d):
    y = np.zeros(int(d * SR), np.float32)
    for k in range(int(d / .42)):
        s = bp(noise(.08), 200, 1800) * np.exp(-t_(.08) / .02); i = int(k * .42 * SR); y[i:i + len(s)] += s[:len(y) - i] * (.8 + .2 * (k % 2))
    return nz(y) * .3
def f_tap(): d = .15; tt = t_(d); x = np.sin(2 * np.pi * 1200 * tt) * np.exp(-tt / .02) + bp(noise(d), 2000, 6000) * np.exp(-tt / .01) * .5; return nz(x) * .4
def f_count(d):                     # meter beeps counting up (faster as it climbs)
    y = np.zeros(int(d * SR) + SR // 4, np.float32); t = 0.0; k = 0
    while t < d:
        b = .045; tt = t_(b); s = np.sin(2 * np.pi * (1500 + 40 * k) * tt) * env(b, .003, .01); i = int(t * SR); y[i:i + len(s)] += s[:len(y) - i] * .5
        t += max(.09, .3 - .02 * k); k += 1
    return y * .55
def f_buzz(): d = .45; tt = t_(d); x = np.sign(np.sin(2 * np.pi * 180 * tt)) * .5 + np.sin(2 * np.pi * 360 * tt) * .3; return nz(lp(x, 2000) * env(d, .01, .05)) * .3
def f_hop(): d = .3; tt = t_(d); f = 220 + 500 * tt / d; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, .01, .1); return nz(x) * .25
def f_caulk(d): tt = t_(d); x = bp(noise(d), 300, 1500) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * tt))) * env(d, .03, .1) + np.sin(2 * np.pi * 70 * tt) * .2 * env(d, .03, .1); return nz(x) * .35
def f_drill(d):                     # a short drill whirr (kept small under the voice)
    tt = t_(d); f = 260 + 60 * np.clip(tt / .15, 0, 1); ph = 2 * np.pi * np.cumsum(f) / SR
    x = (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * env(d, .05, .1) + bp(noise(d), 1500, 5000) * .25 * env(d, .05, .1)
    return nz(lp(x, 4000)) * .3
def f_thunk(): d = .3; tt = t_(d); x = np.sin(2 * np.pi * (140 + 60 * np.exp(-tt / .02)) * tt) * np.exp(-tt / .06) + bp(noise(d), 600, 2500) * np.exp(-tt / .02) * .4; return nz(x) * .6
def f_pipe(d): tt = t_(d); x = bp(noise(d), 900, 4500) * np.sin(np.pi * tt / d) * (.7 + .3 * np.sin(2 * np.pi * 14 * tt)); return nz(x) * .3
def f_fanland(): d = .4; tt = t_(d); x = np.sin(2 * np.pi * 120 * tt) * np.exp(-tt / .07) + bp(noise(d), 700, 4000) * np.exp(-tt / .02) * .5; return nz(x) * .6
def f_rush(d): tt = t_(d); x = bp(noise(d), 250, 2500) * np.sin(np.pi * tt / d) ** .8 * (.6 + .4 * tt / d); return nz(x) * .35
def f_slosh(): d = .6; tt = t_(d); x = bp(noise(d), 300, 1400) * np.abs(np.sin(2 * np.pi * 4 * tt)) * np.exp(-tt / .25) + np.sin(2 * np.pi * (300 - 120 * tt) * tt) * .25 * np.exp(-tt / .2); return nz(x) * .35
def f_popb(): d = .12; tt = t_(d); x = np.sin(2 * np.pi * (900 - 2000 * tt) * tt) * np.exp(-tt / .03); return nz(x) * .3
def f_clunk(): d = .35; tt = t_(d); x = np.sin(2 * np.pi * 210 * tt) * np.exp(-tt / .05) + np.sin(2 * np.pi * 420 * tt) * np.exp(-tt / .03) * .4; return nz(x) * .55
def f_flip(): d = .14; tt = t_(d); return nz(bp(noise(d), 1200, 6500) * np.exp(-tt / .035)) * .4
def f_pin(): d = .08; tt = t_(d); return nz(np.sin(2 * np.pi * 1900 * tt) * np.exp(-tt / .015)) * .22

for e in E['ev']:
    t, ty, g = e['t'], e['type'], e.get('g', 1.0)
    if ty == 'slab': put(f_slab(), t, 1.0)
    elif ty == 'knock': put(f_knock(e.get('i', 0)), t, .6, (e.get('i', 0) - 1.5) * .15)
    elif ty == 'roof': put(f_roof(), t, .8, .1)
    elif ty == 'whoosh': put(f_whoosh(e.get('d', .6)), t, g, 0)
    elif ty == 'geiger': put(f_geiger(e['d']), t, .9, .2)
    elif ty == 'blip': put(f_blip(), t, g * .9, .15)
    elif ty == 'wind': put(f_wind(e['d']), t, .8, .3)
    elif ty == 'cut': put(f_cut(), t, .8, 0)
    elif ty == 'slide': put(f_slide(), t, .7, .2)
    elif ty == 'air': put(f_air(e['d']), t, .7, .1)
    elif ty == 'puff': put(f_puff(), t, .6, .2)
    elif ty == 'suck': put(f_suck(e['d']), t, .7, -.1)
    elif ty == 'inhale': put(f_inhale(), t, .7, 0)
    elif ty == 'tick': put(f_tick(), t, g, .1)
    elif ty == 'alarm': put(f_alarm(e['d']), t, .55)
    elif ty == 'swish': put(f_whoosh(.3), t, g * .7, .25)
    elif ty == 'tap': put(f_tap(), t, .7, .1)
    elif ty == 'count': put(f_count(e['d']), t, .55, .15)
    elif ty == 'buzz': put(f_buzz(), t, .7, .1)
    elif ty == 'hop': put(f_hop(), t, .7, 0)
    elif ty == 'caulk': put(f_caulk(e['d']), t, .7, -.1)
    elif ty == 'drill': put(f_drill(e['d']), t, .6, -.1)
    elif ty == 'thunk': put(f_thunk(), t, .7, -.1)
    elif ty == 'pipe': put(f_pipe(e['d']), t, .55, 0)
    elif ty == 'fanland': put(f_fanland(), t, .7, 0)
    elif ty == 'rush': put(f_rush(e['d']), t, .55, 0)
    elif ty == 'slosh': put(f_slosh(), t, .7, .2)
    elif ty == 'popb': put(f_popb(), t, g * .9, rng.uniform(-.4, .4))
    elif ty == 'clunk': put(f_clunk(), t, .7, .2)
    elif ty == 'flip': put(f_flip(), t, .7, .2)
    elif ty == 'pin': put(f_pin(), t, g, .3)
# footsteps of the worker (44.6 → alarm)
put(f_steps(K['alarm'] - 44.6), 44.6, .8, .2)

# ---------------- ambience beds (crossfaded by place)
tt = np.arange(N) / SR
def band(a, b, fade=.6): return np.clip((tt - a) / fade, 0, 1) * np.clip((b - tt) / fade, 0, 1)
outside = lp(noise(DUR), 900) * .5; outside = outside / (np.abs(outside).max() + 1e-9)
birds = np.zeros(N, np.float32)
for k in range(40):
    t0 = rng.uniform(0, DUR - 1); d = .12; x = np.sin(2 * np.pi * np.cumsum(3200 + 900 * np.sin(np.linspace(0, 9, int(d * SR)))) / SR) * np.sin(np.pi * t_(d) / d)
    i = int(t0 * SR); birds[i:i + len(x)] += x * .25
earth = lp(np.cumsum(noise(DUR)) * .02, 120); earth = earth - lp(earth, 15); earth = earth / (np.abs(earth).max() + 1e-9)
room = lp(noise(DUR), 400); room = room / (np.abs(room).max() + 1e-9)
tv = bp(noise(DUR), 300, 1100) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 2.7 * tt) * np.sin(2 * np.pi * .9 * tt))); tv = tv / (np.abs(tv).max() + 1e-9)
hum = (np.sin(2 * np.pi * 60 * tt) * .5 + np.sin(2 * np.pi * 120 * tt) * .35 + lp(noise(DUR), 300) * .3)
fanb = (np.sin(2 * np.pi * 92 * tt) * .25 + lp(noise(DUR), 700) * .6); fanb = fanb / (np.abs(fanb).max() + 1e-9)
bed = (outside * .05 * (band(0, 5.6) + band(16.8, 20.2) + band(107.6, 130.5)) + birds * .03 * (band(0, 5.6) + band(107.6, 130.5))
       + earth * .08 * band(5.4, 17.3) + room * .035 * (band(20.0, 41.8) + band(58.6, 107.6)) + tv * .012 * (band(20.2, 32.8) + band(58.8, 65.4))
       + hum * .05 * band(41.2, 52.9) + fanb * .045 * band(K['fan'] + .3, 104.8))
amb = np.stack([bed, np.roll(bed, 700)], 1).astype(np.float32)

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
