# Mix: the narration on top; the music far under it (about 20 dB below the voice) and ducked a further 6 dB while
# he speaks. No sound effects at all (the creator's rule). -> work/mix.wav (48 kHz stereo); mux.sh sets -14 LUFS.
# run from the library root: .venv/bin/python <project>/tools/mix.py <project>
import sys, os, json
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
sys.path.insert(0, '.')
from core.audio.sfx import SR, hp, compress, limit
P = sys.argv[1]
DUR = 69.6; N = int(DUR * SR)
ST = json.load(open(os.path.join(P, 'starts.json')))
voice = np.zeros(N, np.float32)
for vid, st in ST.items():
    x, sr = sf.read(os.path.join(P, 'voices', vid + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    x = resample_poly(x, SR, sr); x = hp(x, 70)
    x = compress(x / (np.abs(x).max() + 1e-9) * 0.7, thr=0.22, ratio=2.5)
    s = int(round(st * SR)); a, b = max(0, s), min(N, s + len(x)); voice[a:b] += x[a - s:b - s]
mus, msr = sf.read(os.path.join(P, 'work/music.wav'), dtype='float32'); assert msr == SR
mus = np.vstack([mus, np.zeros((max(0, N - len(mus)), 2), np.float32)])[:N]
env = np.sqrt(np.convolve(voice ** 2, np.ones(1440) / 1440, 'same'))
act = (20 * np.log10(env + 1e-9) > -38).astype(np.float32)
duck = np.empty(N, np.float32); a_, r_ = 1 - np.exp(-1 / (.08 * SR)), 1 - np.exp(-1 / (.45 * SR)); s = 0.0
for i in range(N): x = act[i]; s += (a_ if x > s else r_) * (x - s); duck[i] = s
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-5] ** 2)) if np.any(np.abs(x) > 1e-5) else 1.0
v_rms = rms(voice[act > 0]); m_rms = rms(mus)
mus = mus * (v_rms / m_rms) * 10 ** (-20 / 20) * (10 ** (-6 * duck / 20))[:, None]
mix = np.stack([voice, voice], 1) + mus
mix = limit(mix, .95)
sf.write(os.path.join(P, 'work/mix.wav'), mix.astype(np.float32), SR, subtype='PCM_24')
print('ok', DUR, 'voice rms %.3f' % v_rms, '| music under voice while speaking: %.1f dB' % (20 * np.log10(rms(mus[act > 0][:, 0]) / v_rms)))
