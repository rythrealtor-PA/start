#!/usr/bin/env python3
"""Efecto "texto en los lentes" (estilo 8): una palabra corre de derecha a izquierda DENTRO de las lunas
de unos lentes oscuros (no sobre el marco ni el puente de la nariz). Pensado para una foto fija.

  python3 lentes.py --image foto.jpg --box x0,y0,x1,y1 --text "JUST SOLD" --rainbow --seconds 3 --out salida.mp4
  python3 lentes.py ... --preview carpeta     (solo guarda cuadros de prueba)

--box: rectángulo aproximado que contiene LOS DOS lentes (en píxeles de la foto original).
El programa detecta las lunas (zonas oscuras), rellena huecos, quita el grosor del marco (--frame px)
y usa eso como máscara. --clean pinta las lunas de oscuro primero (para borrar texto que ya tenga la foto).
"""
import argparse, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
RAINBOW = ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#32ADE6", "#0A84FF", "#7D5BFF", "#BF5AF2", "#FF2D92"]


def lens_mask(img, box, dark=70, frame=9):
    x0, y0, x1, y1 = box
    a = np.asarray(img.convert("L")).astype(int)
    sub = a[y0:y1, x0:x1]
    darkm = sub < dark
    # rellenar huecos (texto blanco o reflejos dentro de la luna): todo lo no-oscuro que NO toca el borde
    h, w = darkm.shape; outside = np.zeros_like(darkm); stack = []
    for x in range(w): stack += [(x, 0), (x, h - 1)]
    for y in range(h): stack += [(0, y), (w - 1, y)]
    while stack:
        x, y = stack.pop()
        if x < 0 or y < 0 or x >= w or y >= h or outside[y, x] or darkm[y, x]: continue
        outside[y, x] = True; stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    filled = ~outside
    m = Image.fromarray((filled * 255).astype(np.uint8))
    if frame > 0: m = m.filter(ImageFilter.MinFilter(frame * 2 + 1))      # quitar el marco
    m = m.filter(ImageFilter.GaussianBlur(1.2))
    full = Image.new("L", img.size, 0); full.paste(m, (x0, y0))
    arr = np.asarray(full)
    ys, xs = np.where(arr > 128)
    return full, (xs.min(), ys.min(), xs.max(), ys.max())


def poly_mask(img, polys, inset=3):
    """Máscara a partir de los contornos de cada luna (cuando el marco es del mismo tono que la luna)."""
    m = Image.new("L", img.size, 0); d = ImageDraw.Draw(m)
    for poly in polys: d.polygon(poly, fill=255)
    if inset > 0: m = m.filter(ImageFilter.MinFilter(inset * 2 + 1))
    m = m.filter(ImageFilter.GaussianBlur(1.0))
    arr = np.asarray(m); ys, xs = np.where(arr > 128)
    return m, (xs.min(), ys.min(), xs.max(), ys.max())


def text_strip(text, height, rainbow, color="#FFFFFF"):
    f = ImageFont.truetype(FONT, int(height / 0.72))   # alto de mayúscula ≈ 0.72 del tamaño
    x, letters = 0, []
    for i, ch in enumerate(text):
        wch = f.getlength(ch); letters.append((x, ch)); x += wch + height * 0.06
    W = int(x + 10); H = int(height * 1.6)
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    k = 0
    for (lx, ch) in letters:
        if ch == " ": continue
        col = RAINBOW[k % len(RAINBOW)] if rainbow else color; k += 1
        d.text((lx, H / 2), ch, font=f, fill=col, anchor="lm")
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--image", required=True); ap.add_argument("--box", required=True)
    ap.add_argument("--text", default="JUST SOLD"); ap.add_argument("--rainbow", action="store_true")
    ap.add_argument("--seconds", type=float, default=3.0); ap.add_argument("--hold", type=float, default=0.4,
                    help="segundos de foto sin texto antes y después")
    ap.add_argument("--size", type=float, default=0.55, help="alto de la letra / alto de la luna")
    ap.add_argument("--frame", type=int, default=9); ap.add_argument("--dark", type=int, default=70)
    ap.add_argument("--clean", action="store_true"); ap.add_argument("--zoom", type=float, default=0.04)
    ap.add_argument("--out"); ap.add_argument("--preview"); ap.add_argument("--fps", type=int, default=30)
    a = ap.parse_args()
    img = Image.open(a.image).convert("RGB")
    box = tuple(int(v) for v in a.box.split(","))
    mask, (lx0, ly0, lx1, ly1) = lens_mask(img, box, a.dark, a.frame)
    lens_h = ly1 - ly0
    base = img.copy()
    if a.clean:  # borrar lo que haya dentro de las lunas (texto de la foto original)
        arr = np.asarray(img).astype(float); m = np.asarray(mask)[..., None] / 255.0
        col = np.array([18, 18, 22], float)
        g = np.linspace(1.15, 0.85, img.size[1])[:, None, None]  # leve degradado tipo vidrio
        base = Image.fromarray((arr * (1 - m) + (col * g) * m).clip(0, 255).astype(np.uint8))
    strip = text_strip(a.text.upper(), lens_h * a.size, a.rainbow)
    cy = (ly0 + ly1) / 2 + lens_h * 0.04
    x_start, x_end = lx1 + 10, lx0 - strip.size[0] - 10
    total = a.seconds + 2 * a.hold; n = int(round(total * a.fps))
    # salida vertical 1080x1920: la foto cubre el cuadro
    W, H = 1080, 1920
    s = max(W / img.size[0], H / img.size[1])
    frames_dir = a.preview
    if frames_dir: os.makedirs(frames_dir, exist_ok=True)
    enc = None
    if a.out:
        enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(a.fps),
                                "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
                                "-movflags", "+faststart", a.out], stdin=subprocess.PIPE)
    for i in range(n):
        t = i / a.fps; p = min(1.0, max(0.0, (t - a.hold) / a.seconds))
        x = x_start + (x_end - x_start) * p
        frame = base.copy()
        if 0 < p < 1:
            lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); lay.alpha_composite(strip, (int(x), int(cy - strip.size[1] / 2)))
            al = np.minimum(np.asarray(lay.split()[3]), np.asarray(mask))
            lay.putalpha(Image.fromarray(al.astype(np.uint8)))
            fr = frame.convert("RGBA"); fr.alpha_composite(lay); frame = fr.convert("RGB")
        z = 1 + a.zoom * (i / max(1, n - 1))  # zoom lento hacia la cara
        sw, sh = int(img.size[0] * s * z), int(img.size[1] * s * z)
        big = frame.resize((sw, sh), Image.LANCZOS)
        fx = (lx0 + lx1) / 2 * s * z; fy = (ly0 + ly1) / 2 * s * z
        ox = int(min(max(fx - W / 2, 0), sw - W)); oy = int(min(max(fy - H * 0.42, 0), sh - H))
        out = big.crop((ox, oy, ox + W, oy + H))
        if enc: enc.stdin.write(out.tobytes())
        if frames_dir and i % 15 == 0: out.save(f"{frames_dir}/f_{i:03d}.jpg")
    if enc: enc.stdin.close(); enc.wait(); print("Listo:", a.out)


if __name__ == "__main__":
    main()
