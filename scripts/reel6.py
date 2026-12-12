# 9:16 reel from native 1080x1920 slides (slide-1.png ...): hard cuts with sound effects,
# static slides (no zoom) unless --rate is given.
# usage: python3 reel5.py slidesdir out.mp4 --durs 4 5 5 5 5 5 6 [--rate 0.008] [--holiday] [--no-ding]
import argparse, subprocess, os, tempfile
import numpy as np
from PIL import Image
from scipy.io import wavfile

SFX = '/tmp/claude-0/-home-user-start/3fa4be15-9cc7-5df8-89bc-f57fb09eeb27/scratchpad/c5/sfx'
W, H, FPS, SR, SS = 1080, 1920, 30, 48000, 2
ap = argparse.ArgumentParser()
ap.add_argument('dir'); ap.add_argument('out')
ap.add_argument('--durs', type=float, nargs='+', required=True)
ap.add_argument("--rate", type=float, default=0.0)   # zoom gained per second (0.008 = +0.8%/s)
ap.add_argument('--holiday', action='store_true')
ap.add_argument('--no-ding', action='store_true')
a = ap.parse_args(); n = len(a.durs)

tmp = tempfile.mkdtemp(); wav = os.path.join(tmp, 'sfx.wav')
total = sum(a.durs); cuts = np.cumsum([0] + a.durs[:-1])
def load(name):
    sr, x = wavfile.read(f'{SFX}/{name}.wav'); return x.astype(np.float32) / 32767
mix = np.zeros((int(total * SR) + SR, 2), np.float32)
def put(name, t, db):
    x = load(name) * (10 ** (db / 20)); s0 = max(int(t * SR), 0)
    if t < 0: x = x[int(-t * SR):]
    e = min(s0 + len(x), len(mix)); mix[s0:e] += x[:e - s0]
put('sparkle', 0.05, -9) if a.holiday else put('whoosh_in', 0.0, -7)
if n > 1:
    T1 = cuts[1]
    put('riser', T1 - 3.42, -9); put('whoosh_big', T1 - 0.6, -5); put('boom', T1 - 0.01, -5)
    for k in range(2, n): put('whoosh_lr' if k % 2 == 0 else 'whoosh_rl', cuts[k] - 0.34, -6)
    if not a.no_ding: put('ding', cuts[-1] + 0.35, -12)
mix = mix[:int(total * SR)]
pk = np.max(np.abs(mix))
if pk > 0.89: mix *= 0.89 / pk
fade = int(0.25 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
wavfile.write(wav, SR, (mix * 32767).astype(np.int16))

cmd = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
       '-i', wav, '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', str(FPS),
       '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', a.out]
p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
BW, BH = W * SS, H * SS; cx, cy = BW / 2, BH / 2
for i in range(n):
    if a.rate == 0:
        fb = Image.open(f'{a.dir}/slide-{i + 1}.png').convert('RGB').resize((W, H), Image.LANCZOS).tobytes()
        for f in range(int(round(a.durs[i] * FPS))): p.stdin.write(fb)
        continue
    img = Image.open(f'{a.dir}/slide-{i + 1}.png').convert('RGB').resize((BW, BH), Image.LANCZOS)
    d = a.durs[i]
    for f in range(int(round(d * FPS))):
        s = 1.0 + a.rate * (f / FPS)
        fr = img.transform((BW, BH), Image.AFFINE, (1 / s, 0, cx - cx / s, 0, 1 / s, cy - cy / s), Image.BICUBIC)
        p.stdin.write(fr.reduce(SS).tobytes())
p.stdin.close(); p.wait()
print('done', a.out, total, 's')
