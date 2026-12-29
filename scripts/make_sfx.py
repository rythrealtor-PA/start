#!/usr/bin/env python3
"""Synthesize the light whoosh sounds used by the reel scripts (made from scratch, no copyright).
Writes whoosh_in.wav, whoosh_lr.wav and whoosh_rl.wav (48 kHz stereo) to brand/ashwood/sfx/.

usage: python3 make_sfx.py [outdir]
"""
import os, sys
import numpy as np
from scipy.io import wavfile
from scipy.signal import stft, istft

SR = 48000
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "brand", "ashwood", "sfx")
rng = np.random.default_rng(7)


def whoosh(dur, peak, f0, f1, f2, pan=None):
    """Band-limited noise whose centre frequency sweeps f0 -> f1 (at the peak) -> f2."""
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    f, t, Z = stft(noise, SR, nperseg=1024, noverlap=768)
    tp = peak
    fc = np.where(t < tp, f0 * (f1 / f0) ** (t / tp), f1 * (f2 / f1) ** ((t - tp) / max(dur - tp, 1e-3)))
    bw = 0.55  # octaves
    mask = np.exp(-0.5 * (np.log2((f[:, None] + 1) / fc[None, :]) / bw) ** 2)
    _, y = istft(Z * mask, SR, nperseg=1024, noverlap=768)
    y = y[:n]
    tt = np.arange(n) / SR
    env = np.where(tt < tp, (tt / tp) ** 2.2, np.exp(-(np.maximum(tt - tp, 0) / (0.32 * (dur - tp) + 1e-3)) ** 1.6))
    y = y * env
    y /= np.abs(y).max() + 1e-9
    if pan is None:
        L = R = y
    else:
        p = np.clip((tt - 0.1 * dur) / (0.8 * dur), 0, 1)
        p = p if pan == "lr" else 1 - p
        L, R = y * np.cos(p * np.pi / 2), y * np.sin(p * np.pi / 2)
    st = np.stack([L, R], 1) * 0.8
    fade = int(0.01 * SR); st[-fade:] *= np.linspace(1, 0, fade)[:, None]
    return (st * 32767).astype(np.int16)


os.makedirs(OUT, exist_ok=True)
wavfile.write(os.path.join(OUT, "whoosh_in.wav"), SR, whoosh(0.70, 0.144, 2600, 1600, 300))
wavfile.write(os.path.join(OUT, "whoosh_lr.wav"), SR, whoosh(0.55, 0.355, 350, 2400, 900, "lr"))
wavfile.write(os.path.join(OUT, "whoosh_rl.wav"), SR, whoosh(0.55, 0.355, 350, 2400, 900, "rl"))
print("wrote", os.path.abspath(OUT))
