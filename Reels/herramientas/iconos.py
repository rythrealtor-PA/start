#!/usr/bin/env python3
"""Iconos animados pequeños (PNG con transparencia) para poner encima del video con ffmpeg overlay.

  python3 iconos.py counter --out dir --seconds 29.6 --changes "0,5.72,11.9,17.96,25.16"   # contador 1..N
  python3 iconos.py paycheck --out dir --seconds 3.1        # billete + 3 símbolos de dólar
  python3 iconos.py chalet --out dir --seconds 1.6          # casa chalet con pinos
"""
import argparse, math, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter

S = 2
FB = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
GOLD, CREAM, INK = (232, 176, 75, 255), (250, 246, 238, 255), (24, 26, 32, 255)


def P(v): return int(v * S)
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def prog(t, a, b): return clamp((t - a) / (b - a))
def ease(x): return 1 - (1 - x) ** 3
def back(x):
    c1, c3 = 1.70158, 2.70158; return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def shadow(im, r=10, op=0.35, dy=6):
    a = im.split()[3].filter(ImageFilter.GaussianBlur(P(r) // 2)).point(lambda v: int(v * op))
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(a)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(sh, (0, P(dy))); out.alpha_composite(im); return out


def scaled(im, sc, alpha):
    w, h = im.size; nw, nh = max(1, int(w * sc)), max(1, int(h * sc))
    r = im.resize((nw, nh), Image.BICUBIC); out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.alpha_composite(r, ((w - nw) // 2, (h - nh) // 2))
    if alpha < 1: out.putalpha(out.split()[3].point(lambda v: int(v * alpha)))
    return out


# ---------- contador de razones ----------
def counter_frame(t, T, changes):
    W = 190; im = Image.new("RGBA", (P(W), P(W)), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    n = sum(1 for c in changes if t >= c)
    if n == 0: return im.resize((W, W))
    last = max(c for c in changes if t >= c)
    p = prog(t, last, last + 0.45)
    a = ease(prog(t, 0, 0.3)) * (1 - ease(prog(t, T - 0.3, T)))
    d.ellipse((P(14), P(14), P(W - 14), P(W - 14)), fill=(14, 18, 28, 210), outline=GOLD, width=P(7))
    d.text((P(W / 2), P(56)), "REASON", font=ImageFont.truetype(FB, P(22)), fill=GOLD, anchor="mm")
    d.text((P(W / 2), P(112)), str(n), font=ImageFont.truetype(FB, P(84)), fill=CREAM, anchor="mm")
    im = shadow(im, 8, 0.4)
    sc = 0.6 + 0.4 * back(p) if p < 1 else 1.0
    return scaled(im, sc, a).resize((W, W), Image.LANCZOS)


# ---------- billete con 3 dólares ----------
def paycheck_frame(t, T):
    W, H = 340, 400
    im = Image.new("RGBA", (P(W), P(H)), (0, 0, 0, 0))
    out_a = 1 - ease(prog(t, T - 0.3, T))
    # billete
    bp = prog(t, 0.0, 0.45)
    if bp > 0:
        b = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(b)
        x0, y0, x1, y1 = 25, 230, 315, 380
        d.rounded_rectangle((P(x0), P(y0), P(x1), P(y1)), P(18), fill=(96, 176, 106, 255), outline=(40, 96, 52, 255), width=P(5))
        d.rounded_rectangle((P(x0 + 16), P(y0 + 16), P(x1 - 16), P(y1 - 16)), P(10), outline=(214, 240, 210, 255), width=P(4))
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        d.ellipse((P(cx - 44), P(cy - 44), P(cx + 44), P(cy + 44)), fill=(214, 240, 210, 255), outline=(40, 96, 52, 255), width=P(4))
        d.text((P(cx), P(cy + 2)), "$", font=ImageFont.truetype(FB, P(62)), fill=(40, 96, 52, 255), anchor="mm")
        for sx in (x0 + 40, x1 - 40):
            d.ellipse((P(sx - 12), P(cy - 12), P(sx + 12), P(cy + 12)), fill=(214, 240, 210, 255))
        b = shadow(b)
        im.alpha_composite(scaled(b, 0.6 + 0.4 * back(bp), ease(bp)) if bp < 1 else b)
    # tres símbolos de dólar que saltan
    for k, x in enumerate((80, 170, 260)):
        st = 0.35 + k * 0.18; p = prog(t, st, st + 0.4)
        if p <= 0: continue
        s = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(s)
        y = 150 - 12 * math.sin(2 * math.pi * 1.6 * (t - st) + k)  # flotan
        d.ellipse((P(x - 46), P(y - 46), P(x + 46), P(y + 46)), fill=GOLD, outline=(150, 100, 20, 255), width=P(4))
        d.text((P(x), P(y + 3)), "$", font=ImageFont.truetype(FB, P(58)), fill=(255, 255, 255, 255), anchor="mm")
        s = shadow(s, 6, 0.3)
        lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); sc = 0.4 + 0.6 * back(p) if p < 1 else 1.0
        w, h = s.size; r = s.resize((max(1, int(w * sc)), max(1, int(h * sc))), Image.BICUBIC)
        lay.alpha_composite(r, (int(P(x) - P(x) * sc), int(P(y) - P(y) * sc)))
        if p < 1: lay.putalpha(lay.split()[3].point(lambda v: int(v * ease(p))))
        im.alpha_composite(lay)
    if out_a < 1: im.putalpha(im.split()[3].point(lambda v: int(v * out_a)))
    return im.resize((W, H), Image.LANCZOS)


# ---------- casa chalet con pinos ----------
def pine(d, cx, base, h, w, col=(46, 110, 72, 255), dark=(30, 78, 50, 255)):
    d.rectangle((P(cx - 7), P(base - 18), P(cx + 7), P(base)), fill=(110, 70, 40, 255))
    for k in range(3):
        top = base - 18 - h + k * h * 0.28; ww = w * (0.55 + 0.22 * k)
        d.polygon([(P(cx), P(top)), (P(cx - ww / 2), P(top + h * 0.45)), (P(cx + ww / 2), P(top + h * 0.45))], fill=col, outline=dark, width=P(3))


def chalet_frame(t, T):
    W, H = 400, 400
    im = Image.new("RGBA", (P(W), P(H)), (0, 0, 0, 0))
    p = prog(t, 0, 0.5); out_a = 1 - ease(prog(t, T - 0.3, T))
    c = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(c)
    d.ellipse((P(30), P(330), P(370), P(380)), fill=(120, 170, 100, 255))            # pasto
    pine(d, 62, 352, 150, 90); pine(d, 340, 352, 175, 100)
    # chalet tipo A
    d.rectangle((P(115), P(210), P(285), P(350)), fill=(176, 116, 70, 255), outline=(92, 56, 30, 255), width=P(5))
    for yy in range(228, 350, 20):  # tablas de madera
        d.line((P(118), P(yy), P(282), P(yy)), fill=(150, 96, 56, 255), width=P(2))
    d.rectangle((P(240), P(78), P(264), P(160)), fill=(120, 80, 60, 255), outline=(60, 36, 24, 255), width=P(4))  # chimenea (detrás del techo)
    d.polygon([(P(88), P(232)), (P(200), P(70)), (P(312), P(232))], fill=(70, 46, 34, 255), outline=(40, 26, 18, 255), width=P(5))
    d.polygon([(P(132), P(222)), (P(200), P(118)), (P(268), P(222))], fill=(196, 140, 88, 255))
    d.polygon([(P(170), P(214)), (P(200), P(160)), (P(230), P(214))], fill=(255, 214, 120, 255), outline=(92, 56, 30, 255), width=P(4))  # ventana luz
    d.rectangle((P(185), P(280), P(215), P(350)), fill=(92, 56, 30, 255))  # puerta
    for wx in (140, 240):
        d.rectangle((P(wx - 14), P(262), P(wx + 18), P(296)), fill=(255, 214, 120, 255), outline=(92, 56, 30, 255), width=P(4))
    pine(d, 108, 360, 100, 64); pine(d, 300, 362, 110, 70)
    c = shadow(c, 8, 0.3)
    im.alpha_composite(scaled(c, 0.6 + 0.4 * back(p), ease(p)) if p < 1 else c)
    if out_a < 1: im.putalpha(im.split()[3].point(lambda v: int(v * out_a)))
    return im.resize((W, H), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("kind", choices=["counter", "paycheck", "chalet"])
    ap.add_argument("--out", required=True); ap.add_argument("--seconds", type=float, required=True)
    ap.add_argument("--changes", default="0"); ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    ch = [float(x) for x in a.changes.split(",")]
    n = int(round(a.seconds * a.fps))
    for i in range(n):
        t = i / a.fps
        im = counter_frame(t, a.seconds, ch) if a.kind == "counter" else paycheck_frame(t, a.seconds) if a.kind == "paycheck" else chalet_frame(t, a.seconds)
        im.save(os.path.join(a.out, f"{i:04d}.png"))
    print(n, "cuadros ->", a.out)


if __name__ == "__main__":
    main()
