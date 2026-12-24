#!/usr/bin/env python3
"""9:16 reel from 4:5 (1080x1350) Canva slides: each slide at 90% size on a blurred, darkened copy
of itself, so text stays clear of the Reels/TikTok top bar, caption and buttons.
Hard cuts, the cover slowly zooms in, every other slide settles in with a small zoom.
Sound: sparkle (or whoosh) on the first frame, riser + whoosh + boom into the first cut,
whooshes on the other cuts, a soft ding on the last slide.

usage: python3 reel_45.py slidesdir out.mp4 --durs 4 6 6 3.5 [--holiday] [--no-ding]
Seconds per slide come from the amount of text: about 0.8 s to see the photos plus 3.5 words per second.
"""
import argparse, glob, os, subprocess, tempfile
import numpy as np
from PIL import Image, ImageFilter
from scipy.io import wavfile

SFX = '/tmp/claude-0/-home-user-start/3fa4be15-9cc7-5df8-89bc-f57fb09eeb27/scratchpad/c5/sfx'
W, H, FPS, SR = 1080, 1920, 30, 48000
FG_SCALE = 0.90

ap = argparse.ArgumentParser()
ap.add_argument('dir'); ap.add_argument('out')
ap.add_argument('--durs', type=float, nargs='+', required=True)
ap.add_argument('--holiday', action='store_true')
ap.add_argument('--no-ding', action='store_true')
ap.add_argument('--sfx', default=SFX)
a = ap.parse_args()

slides = sorted(glob.glob(os.path.join(a.dir, 'slide-*.png')), key=lambda p: int(p.rsplit('-', 1)[1][:-4]))
n = len(slides); assert n == len(a.durs), f'{n} slides, {len(a.durs)} durations'
total = sum(a.durs); cuts = np.cumsum([0] + a.durs[:-1])

# ---- sound
def load(name):
    sr, x = wavfile.read(os.path.join(a.sfx, f'{name}.wav')); x = x.astype(np.float32) / 32767
    return x if x.ndim == 2 else np.stack([x, x], 1)
mix = np.zeros((int(total * SR) + SR, 2), np.float32)
def put(name, t, db):
    x = load(name) * (10 ** (db / 20)); s0 = int(max(t, 0) * SR)
    if t < 0: x = x[int(-t * SR):]
    e = min(s0 + len(x), len(mix)); mix[s0:e] += x[:e - s0]
put('sparkle', 0.05, -9) if a.holiday else put('whoosh_in', 0.0, -7)
if n > 1:
    T1 = cuts[1]
    put('riser', T1 - 3.42, -11); put('whoosh_big', T1 - 0.6, -6); put('boom', T1 - 0.01, -7)
    for k in range(2, n): put('whoosh_lr' if k % 2 == 0 else 'whoosh_rl', cuts[k] - 0.34, -7)
    if not a.no_ding: put('ding', cuts[-1] + 0.35, -13)
mix = mix[:int(total * SR)]
pk = np.abs(mix).max()
if pk > 0.89: mix *= 0.89 / pk
fade = int(0.25 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
tmp = tempfile.mkdtemp(); wav = os.path.join(tmp, 'sfx.wav')
wavfile.write(wav, SR, (mix * 32767).astype(np.int16))

# ---- frames
def background(img):
    r = max(W / img.width, H / img.height)
    bg = img.resize((round(img.width * r), round(img.height * r)), Image.LANCZOS)
    x0, y0 = (bg.width - W) // 2, (bg.height - H) // 2
    bg = bg.crop((x0, y0, x0 + W, y0 + H)).filter(ImageFilter.GaussianBlur(36))
    return Image.blend(bg, Image.new('RGB', (W, H), (0, 0, 0)), 0.38)

def frame(bg, img, s):
    fw = round(W * FG_SCALE * s); fh = round(fw * img.height / img.width)
    fr = bg.copy(); fr.paste(img.resize((fw, fh), Image.LANCZOS), ((W - fw) // 2, (H - fh) // 2))
    return fr.tobytes()

cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-i', wav, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', str(FPS),
       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', a.out]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for i, path in enumerate(slides):
    img = Image.open(path).convert('RGB'); bg = background(img)
    nf = int(round(a.durs[i] * FPS)); still = None
    for f in range(nf):
        t = f / FPS
        if i == 0:                      # cover: slow push-in
            s = 1.0 + 0.035 * t / a.durs[0]
        elif t < 0.35:                  # settle in: 1.04 -> 1.0, ease-out
            u = t / 0.35; s = 1.0 + 0.04 * (1 - u) ** 2
        else:
            if still is None: still = frame(bg, img, 1.0)
            p.stdin.write(still); continue
        p.stdin.write(frame(bg, img, s))
p.stdin.close(); p.wait()
print('done', a.out, f'{total:.1f} s', 'durs', a.durs)
