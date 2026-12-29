"""Pizarra explicativa del V1 (3.40–12.05 s): oferta $300,000 vs. tasación $290,000 (barra casi llena) → diferencia $10,000.
Va centrada de la cara hacia abajo (y 650–1290); esos segundos los subtítulos van arriba de la cabeza (cab.py SUBA).
Uso: python3 pizarra.py f1.mp4 g1.mp4 [crf]  (cuadros PNG en fr/ y overlay)."""
import os, sys, shutil, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
P = os.path.dirname(os.path.abspath(__file__))
S = 2; BX, BY, BW, BH, M = 150, 650, 780, 640, 60
RW, RH = BW + 2 * M, BH + 2 * M
T0, T1, FPS = 3.40, 12.05, 30
OFFER, APPR, GAP = (4.70, 5.20), (7.50, 8.05), 8.45
FRAC2 = 290 / 300
NAVY, TEAL, CORAL, INK2, TRACK = (20, 33, 61), (24, 178, 158), (255, 107, 91), (92, 102, 122), (231, 228, 220)
FB = "/usr/share/fonts/opentype/inter/Inter-Black.otf"; FX = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
def f(p, s): return ImageFont.truetype(p, int(s * S))
def cl(x): return max(0.0, min(1.0, x))
def eo(x): x = cl(x); return 1 - (1 - x) ** 3
def back(x): x = cl(x); c = 1.7; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def Q(v): return int(round(v * S))
X0, X1 = M + 60, M + BW - 60
sh = Image.new("RGBA", (RW * S, RH * S), (0, 0, 0, 0))
m = Image.new("L", sh.size, 0); ImageDraw.Draw(m).rounded_rectangle((Q(M), Q(M + 14), Q(M + BW), Q(M + BH + 14)), Q(46), fill=150)
sh.putalpha(m.filter(ImageFilter.GaussianBlur(Q(22))))
def bar(d, y, frac, col, val):
    d.rounded_rectangle((Q(X0), Q(y), Q(X1), Q(y + 96)), Q(22), fill=TRACK)
    w = (X1 - X0) * frac
    if w < 46: return
    d.rounded_rectangle((Q(X0), Q(y), Q(X0 + w), Q(y + 96)), Q(22), fill=col)
    fo = f(FB, 54); tw = d.textlength(val, font=fo)
    if Q(w) > tw + Q(52): d.text((Q(X0 + w - 26) - tw, Q(y + 16)), val, font=fo, fill=(255, 255, 255))
def board(t):
    im = sh.copy(); d = ImageDraw.Draw(im)
    d.rounded_rectangle((Q(M), Q(M), Q(M + BW), Q(M + BH)), Q(46), fill=(250, 248, 243, 250))
    d.rounded_rectangle((Q(M), Q(M), Q(M + BW), Q(M + 16)), Q(8), fill=TEAL)
    fo = f(FB, 52); t_ = "APPRAISAL CAME IN LOW"; d.text(((Q(RW) - d.textlength(t_, font=fo)) / 2, Q(M + 50)), t_, font=fo, fill=NAVY)
    d.text((Q(X0), Q(M + 150)), "YOUR OFFER", font=f(FX, 34), fill=INK2)
    bar(d, M + 200, eo((t - OFFER[0]) / (OFFER[1] - OFFER[0])), NAVY, "$300,000")
    d.text((Q(X0), Q(M + 330)), "APPRAISAL", font=f(FX, 34), fill=INK2)
    bar(d, M + 380, FRAC2 * eo((t - APPR[0]) / (APPR[1] - APPR[0])), TEAL, "$290,000")
    g = cl((t - GAP) / 0.25)
    if g > 0:
        lay = Image.new("RGBA", im.size, (0, 0, 0, 0)); dl = ImageDraw.Draw(lay); xg = X0 + (X1 - X0) * FRAC2 + 5
        dl.rounded_rectangle((Q(xg), Q(M + 380), Q(X1), Q(M + 476)), Q(8), fill=CORAL)
        fo = f(FB, 46); tx = "GAP  $10,000"; tw = dl.textlength(tx, font=fo); py = M + 516
        pill = Image.new("RGBA", (int(tw + Q(44)), Q(74)), (0, 0, 0, 0)); dp = ImageDraw.Draw(pill)
        dp.rounded_rectangle((0, 0, pill.size[0] - 1, pill.size[1] - 1), Q(37), fill=CORAL); dp.text((Q(22), Q(10)), tx, font=fo, fill=(255, 255, 255))
        dl.polygon([(Q(X1 - 34), Q(py + 2)), (Q(X1 - 8), Q(py + 2)), (Q(X1 - 12), Q(M + 484))], fill=CORAL)
        sc = max(0.05, back(g)); pw, ph = int(pill.size[0] * sc), int(pill.size[1] * sc)
        cx, cy = Q(X1) - pill.size[0] / 2, Q(py) + pill.size[1] / 2
        lay.alpha_composite(pill.resize((pw, ph), Image.LANCZOS), (int(cx - pw / 2), int(cy - ph / 2)))
        lay.putalpha(lay.split()[3].point(lambda v: int(v * min(1, g * 2)))); im.alpha_composite(lay)
    im = im.resize((RW, RH), Image.LANCZOS)
    pe, px = (t - T0) / 0.35, (t - (T1 - 0.33)) / 0.30
    a = eo(pe) * (1 - eo(px)); sc = 0.92 + 0.08 * eo(pe) - 0.05 * eo(px); dy = 40 * (1 - eo(pe))
    if sc != 1: im = im.resize((int(RW * sc), int(RH * sc)), Image.LANCZOS)
    out = Image.new("RGBA", (RW, RH), (0, 0, 0, 0)); out.alpha_composite(im, ((RW - im.size[0]) // 2, min(RH - im.size[1], (RH - im.size[1]) // 2 + int(dy))))
    out.putalpha(out.split()[3].point(lambda v: int(v * a))); return out
if __name__ == "__main__":
    fr = f"{P}/fr"; shutil.rmtree(fr, ignore_errors=True); os.makedirs(fr)
    N = int(round((T1 - T0) * FPS))
    for k in range(N): board(T0 + k / FPS).save(f"{fr}/{k:04d}.png")
    if len(sys.argv) > 2:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", sys.argv[1], "-framerate", str(FPS), "-i", f"{fr}/%04d.png", "-filter_complex",
                        f"[1:v]setpts=PTS-STARTPTS+{T0}/TB[o];[0:v][o]overlay={BX - M}:{BY - M}:eof_action=pass:format=auto,format=yuv420p",
                        "-c:v", "libx264", "-crf", sys.argv[3] if len(sys.argv) > 3 else "14", "-c:a", "copy", sys.argv[2]], check=True)
