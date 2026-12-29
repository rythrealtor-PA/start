#!/usr/bin/env python3
"""Carrusel 1 Full Image reel: still 1080x1920 slides, quick swipe (push left) between slides
with a light whoosh. Cover 3 s, other slides 2.5 s (see brand/ashwood/STYLES.md).
Optional background music (royalty-free track): faded in and out, whooshes on top, mixed to -14 LUFS.

usage: python3 reel_c1.py slidesdir out.mp4 [--durs 3 2.5 2.5 ...] [--last 4]
                          [--music track.mp3 --music-start 8.5]
slidesdir holds slide-1.png, slide-2.png, ...
"""
import argparse, glob, os, subprocess, tempfile
import numpy as np
from scipy.io import wavfile

SFX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "brand", "ashwood", "sfx")   # scripts/make_sfx.py
FPS, SR, T = 30, 48000, 0.28          # swipe length in seconds

ap = argparse.ArgumentParser()
ap.add_argument("dir"); ap.add_argument("out")
ap.add_argument("--durs", type=float, nargs="+")
ap.add_argument("--cover", type=float, default=3.0)
ap.add_argument("--each", type=float, default=2.5)
ap.add_argument("--last", type=float, default=None, help="seconds for the last slide (e.g. a legal note)")
ap.add_argument("--sfx", default=SFX)
ap.add_argument("--music", default=None, help="background music file (royalty-free)")
ap.add_argument("--music-start", type=float, default=0.0, help="second of the track where the reel starts")
a = ap.parse_args()

slides = sorted(glob.glob(os.path.join(a.dir, "slide-*.png")), key=lambda p: int(p.rsplit("-", 1)[1][:-4]))
n = len(slides)
durs = a.durs or [a.cover] + [a.each] * (n - 1)
if a.last:
    durs[-1] = a.last
assert len(durs) == n, f"{n} slides but {len(durs)} durations"
total = sum(durs)
starts = np.cumsum([0] + durs[:-1])     # moment each swipe starts (slide k fully in at starts[k] + T)

# ---- audio: whoosh_in at the start, a light whoosh centred on every swipe
def load(name):
    sr, x = wavfile.read(os.path.join(a.sfx, f"{name}.wav"))
    x = x.astype(np.float32) / 32767
    return x if x.ndim == 2 else np.stack([x, x], 1)

mix = np.zeros((int(total * SR) + SR, 2), np.float32)
def put(name, t, db):
    x = load(name) * (10 ** (db / 20)); s0 = int(max(t, 0) * SR)
    if t < 0: x = x[int(-t * SR):]
    e = min(s0 + len(x), len(mix)); mix[s0:e] += x[:e - s0]

put("whoosh_in", 0.0, -10 if not a.music else -13)
for k in range(1, n):
    put("whoosh_lr" if k % 2 else "whoosh_rl", starts[k] + T / 2 - 0.355, -8 if not a.music else -12)   # peak mid-swipe
mix = mix[:int(total * SR)]
if a.music:   # music bed at about -20 dBFS RMS under the whooshes
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a.music_start:.3f}", "-t", f"{total + 0.1:.3f}", "-i", a.music,
                          "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    mus = np.frombuffer(raw, np.float32).reshape(-1, 2)[:len(mix)].copy()
    if len(mus) < len(mix):
        mus = np.concatenate([mus, np.zeros((len(mix) - len(mus), 2), np.float32)])
    mus *= 10 ** (-20 / 20) / (np.sqrt(np.mean(mus ** 2)) + 1e-9)
    fi, fo = int(0.25 * SR), int(1.4 * SR)
    mus[:fi] *= np.linspace(0, 1, fi)[:, None]; mus[-fo:] *= np.linspace(1, 0, fo)[:, None]
    mix = mix + mus
pk = np.abs(mix).max()
if pk > 0.89: mix *= 0.89 / pk
fade = int(0.2 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
tmp = tempfile.mkdtemp(); wav = os.path.join(tmp, "sfx.wav")
wavfile.write(wav, SR, (mix * 32767).astype(np.int16))

# ---- video: each still is shown durs[k] seconds; the swipe into slide k starts at starts[k]
cmd = ["ffmpeg", "-y", "-v", "error"]
for k, p in enumerate(slides):
    length = durs[k] + (T if k < n - 1 else 0) + 0.05
    cmd += ["-loop", "1", "-framerate", str(FPS), "-t", f"{length:.3f}", "-i", p]
cmd += ["-i", wav]
fc = [f"[{k}:v]scale=1080:1920,setsar=1,format=yuv420p,fps={FPS}[s{k}]" for k in range(n)]
last = "s0"
for k in range(1, n):
    fc.append(f"[{last}][s{k}]xfade=transition=slideleft:duration={T}:offset={starts[k]:.3f}[x{k}]")
    last = f"x{k}"
cmd += ["-filter_complex", ";".join(fc), "-map", f"[{last}]", "-map", f"{n}:a", "-t", f"{total:.3f}",
        "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR),
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", a.out]
subprocess.run(cmd, check=True)
print("done", a.out, f"{total:.1f} s", "durs", durs)
