"""Extras del reel del seminario: confeti (0-2 s), banner "¡ENTRADAS AGOTADAS!!!" y tarjeta de horarios arriba.
python3 extras.py entrada.mp4 salida.mp4 T_REGISTRO T_INICIO"""
import math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
FB = f"{R}/marca/fuentes/Poppins-Black.ttf"; FM = f"{R}/marca/fuentes/Montserrat-ExtraBold.ttf"
YEL, WHT = (238, 203, 74), (255, 255, 255)
W, H, FPS = 1080, 1920, 30
IN, OUT = sys.argv[1], sys.argv[2]
T_REG, T_INI = float(sys.argv[3]), float(sys.argv[4])
BANNER = (0.12, 3.0); CARD0 = 3.15; CONF = (0.0, 2.3)

def ease(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3
def back(x):
    x = min(1, max(0, x)); c1, c3 = 1.70158, 2.70158; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2

def shadowed(im, r=9, op=0.75, dy=6):
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(im.split()[3].filter(ImageFilter.GaussianBlur(r)).point(lambda v: int(v * op)))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(sh, (0, dy)); out.alpha_composite(im); return out

def tight_text(d, xy, text, f, fill, tr):
    x, y = xy
    for ch in text: d.text((x, y), ch, font=f, fill=fill); x += f.getlength(ch) + tr * f.size
    return x

def text_w(text, f, tr): return sum(f.getlength(c) for c in text) + tr * f.size * (len(text) - 1)

# ---------- banner ENTRADAS AGOTADAS ----------
def make_banner():
    f1, f2 = ImageFont.truetype(FB, 104), ImageFont.truetype(FB, 132)
    im = Image.new("RGBA", (W, 420), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    t1, t2 = "¡ENTRADAS", "AGOTADAS!!!"
    w1, w2 = text_w(t1, f1, -0.05), text_w(t2, f2, -0.055)
    tight_text(d, ((W - w1) / 2, 40), t1, f1, WHT, -0.05)
    tight_text(d, ((W - w2) / 2, 150), t2, f2, YEL, -0.055)
    return shadowed(im)
BAN = make_banner()

# ---------- tarjeta de horarios ----------
def make_card(hl_reg=0.0, hl_ini=0.0):
    cw, ch = 820, 250
    im = Image.new("RGBA", (cw + 60, ch + 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((30, 30, 30 + cw, 30 + ch), 36, fill=(14, 16, 24, 205), outline=YEL + (255,), width=4)
    ft = ImageFont.truetype(FB, 50); fl = ImageFont.truetype(FM, 30); fh = ImageFont.truetype(FB, 70)
    t = "SÁBADO 5 DE DICIEMBRE"; tw = text_w(t, ft, -0.03); tight_text(d, (30 + (cw - tw) / 2, 52), t, ft, YEL, -0.03)
    d.line((30 + 60, 128, 30 + cw - 60, 128), fill=(255, 255, 255, 70), width=2)
    for k, (lab, hour, hl) in enumerate([("REGISTRO", "8:00 AM", hl_reg), ("INICIO", "8:30 AM", hl_ini)]):
        cx = 30 + cw * (0.27 + 0.46 * k)
        if hl > 0:  # brillo dorado cuando lo menciona
            g = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(g).rounded_rectangle((cx - 170, 140, cx + 170, 268), 24, fill=YEL + (int(90 * hl),))
            im.alpha_composite(g.filter(ImageFilter.GaussianBlur(6))); d = ImageDraw.Draw(im)
        d.text((cx, 160), lab, font=fl, fill=WHT + (255,), anchor="mt")
        hw = text_w(hour, fh, -0.03); tight_text(d, (cx - hw / 2, 188), hour, fh, (YEL if hl < 0.5 else WHT) + (255,), -0.03)
    d.line((30 + cw / 2, 150, 30 + cw / 2, 262), fill=(255, 255, 255, 70), width=2)
    return shadowed(im, 10, 0.6, 6)

def pulse(t, t0):  # sube rápido, baja en ~1.6 s
    if t < t0: return 0.0
    x = t - t0; return min(1, x / 0.15) * max(0, 1 - max(0, x - 1.0) / 0.6)

# ---------- confeti ----------
rng = np.random.default_rng(11)
NC = 140
COLS = [YEL, (255, 255, 255), (255, 214, 102), (90, 170, 255), (255, 105, 150), (120, 220, 160), (255, 150, 60)]
conf = [dict(x=rng.uniform(-40, W + 40), y=rng.uniform(-900, -20), vx=rng.uniform(-60, 60), vy=rng.uniform(380, 720),
             w=rng.uniform(14, 26), h=rng.uniform(7, 13), a=rng.uniform(0, 360), va=rng.uniform(-400, 400),
             sw=rng.uniform(1.5, 3.5), ph=rng.uniform(0, 6.3), col=COLS[rng.integers(len(COLS))]) for _ in range(NC)]

def draw_confetti(lay, t):
    a = 1 - ease((t - (CONF[1] - 0.4)) / 0.4)
    for c in conf:
        x = c["x"] + c["vx"] * t + 30 * math.sin(c["sw"] * t + c["ph"]); y = c["y"] + c["vy"] * t + 120 * t * t
        if y < -40 or y > H + 40: continue
        flip = abs(math.cos(c["sw"] * 2 * t + c["ph"]))  # da vuelta (efecto 3D simple)
        w, h = c["w"], max(2, c["h"] * flip)
        p = Image.new("RGBA", (int(w) + 4, int(h) + 4), c["col"] + (int(235 * a),))
        p = p.rotate(c["a"] + c["va"] * t, expand=True, resample=Image.BICUBIC)
        lay.alpha_composite(p, (int(x), int(y)))

# ---------- render ----------
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", IN, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", OUT + ".video.mp4"], stdin=subprocess.PIPE)
cache = {}
i = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3: break
    t = i / FPS; i += 1
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    if CONF[0] <= t < CONF[1]: draw_confetti(lay, t)
    if BANNER[0] <= t < BANNER[1]:
        k_in = back((t - BANNER[0]) / 0.35); k_out = ease((BANNER[1] - t) / 0.25)
        sc = 0.6 + 0.4 * k_in + 0.025 * math.sin(t * 9) * min(1, (t - BANNER[0]) / 0.35)
        b = BAN.resize((int(BAN.size[0] * sc), int(BAN.size[1] * sc)), Image.BICUBIC)
        if k_out < 1: b.putalpha(b.split()[3].point(lambda v: int(v * k_out)))
        lay.alpha_composite(b, (int(W / 2 - b.size[0] / 2), int(380 - b.size[1] / 2)))
    if t >= CARD0:
        hr, hi = round(pulse(t, T_REG), 2), round(pulse(t, T_INI), 2)
        key = (hr, hi)
        if key not in cache: cache[key] = make_card(hr, hi)
        cd = cache[key]; k = back((t - CARD0) / 0.4); a = ease((t - CARD0) / 0.25)
        c2 = cd.resize((max(1, int(cd.size[0] * (0.7 + 0.3 * k))), max(1, int(cd.size[1] * (0.7 + 0.3 * k)))), Image.BICUBIC) if k < 1 else cd
        if a < 1: c2 = c2.copy(); c2.putalpha(c2.split()[3].point(lambda v: int(v * a)))
        lay.alpha_composite(c2, (int(W / 2 - c2.size[0] / 2), int(300 - c2.size[1] / 2)))
    if lay.getbbox() is None: enc.stdin.write(buf); continue
    fr = Image.frombuffer("RGB", (W, H), buf, "raw", "RGB", 0, 1).convert("RGBA"); fr.alpha_composite(lay)
    enc.stdin.write(fr.convert("RGB").tobytes())
enc.stdin.close(); enc.wait(); dec.wait()

# ---------- sonido de confeti muy bajito ----------
sr = 48000; n = int(sr * 1.6); tt = np.arange(n) / sr
pop = np.sin(2 * np.pi * 140 * tt) * np.exp(-tt * 40) * 0.6                       # golpe suave
noise = np.random.default_rng(3).standard_normal(n)
hiss = np.convolve(noise, np.ones(6) / 6, "same") * np.exp(-tt * 3.5) * 0.25        # papelitos
clicks = np.zeros(n)
for c in np.random.default_rng(5).integers(int(0.05 * sr), n, 60): clicks[c:c + 40] += np.hanning(40) * 0.25 * np.exp(-c / sr * 2)
sfx = (pop + hiss + clicks); sfx = sfx / np.abs(sfx).max() * 0.06                    # MUY bajo (≈ -24 dBFS)
import wave
with wave.open(OUT + ".sfx.wav", "wb") as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(sr); wv.writeframes((sfx * 32767).astype(np.int16).tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", OUT + ".video.mp4", "-i", IN, "-i", OUT + ".sfx.wav",
                "-filter_complex", "[2:a]adelay=80|80,aresample=48000[s];[1:a][s]amix=inputs=2:normalize=0:duration=first[a]",
                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", OUT], check=True)
os.remove(OUT + ".video.mp4"); os.remove(OUT + ".sfx.wav")
print("Listo:", OUT)
