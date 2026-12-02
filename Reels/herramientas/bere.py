#!/usr/bin/env python3
"""Estilo 9 · "Bere edit": bloques de texto grandes y apretados DELANTE de la persona.
Palabras de enlace en blanco (minúsculas, Poppins Black) + palabras clave en amarillo dorado (MAYÚSCULAS),
mezcladas en la misma línea, con sombra oscura suave. Cada palabra aparece con un "pop" cuando se dice.
Opcional: título fijo arriba (blanco, mayúsculas, más pequeño) durante todo el video.

  python3 bere.py --input video.mp4 --spec bere.json --output salida.mp4

bere.json:
{
 "header": {"text": "¿CÓMO FORMAR TU EMPRESA DE ADMINISTRACIÓN DE EDIFICIOS?", "start": 0, "end": 99, "y": 250, "size": 50},
 "blocks": [
   {"start": 0.0, "end": 3.0, "y": 430, "size": 150,            # y = centro del bloque; size = alto de las palabras amarillas
    "lines": [[["que", "w", 0.10], ["está", "w", 0.30], ["dejando", "w", 0.55]],
              [["el", "w", 0.9], ["MERCADO", "y", 1.0]],
              [["INMOBILIARIO", "y", 1.4]]]}
 ]
}
Cada palabra: [texto, "w" (blanco) | "y" (amarillo), segundo en que aparece (absoluto)].
"""
import argparse, json, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

REELS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F_WORD = os.path.join(REELS, "marca/fuentes/Poppins-Black.ttf")
F_HEAD = os.path.join(REELS, "marca/fuentes/Montserrat-ExtraBold.ttf")
WHITE, YELLOW = (255, 255, 255), (238, 203, 74)
W, H = 1080, 1920
MAXW = 900            # ancho máximo del bloque (zona segura de Reels/TikTok)
POP = 0.14            # duración del "pop" de cada palabra
OUT_D = 0.12          # salida del bloque


def word_img(text, size, color, tracking):
    f = ImageFont.truetype(F_WORD, int(size))
    # letras pegadas: se dibuja letra por letra con espacio negativo
    xs, x = [], 0
    for ch in text:
        xs.append(x); x += f.getlength(ch) + tracking * size
    asc, desc = f.getmetrics()
    w = int(x - tracking * size + size * 0.1) + 1; h = asc + desc
    im = Image.new("RGBA", (w + 60, h + 60), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for ch, cx in zip(text, xs): d.text((30 + cx, 30), ch, font=f, fill=color + (255,))
    a = im.split()[3]
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * 0.75)))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(sh, (0, 6)); out.alpha_composite(im)
    return out, w, asc


def layout_block(b):
    size_y = b.get("size", 150); size_w = b.get("size_w", size_y * 0.72)
    for _ in range(30):
        lines = []
        for line in b["lines"]:
            items = []
            for t, c, at in line:
                big = c == "y"
                sz = size_y if big else size_w
                im, w, asc = word_img(t, sz, YELLOW if big else WHITE, -0.055 if big else -0.045)
                items.append(dict(im=im, w=w, asc=asc, sz=sz, at=at))
            gap = size_y * 0.16
            lw = sum(i["w"] for i in items) + gap * (len(items) - 1)
            lh = max(i["sz"] for i in items) * 0.88
            lines.append(dict(items=items, w=lw, h=lh, gap=gap))
        if max(l["w"] for l in lines) <= MAXW: break
        size_y *= 0.94; size_w *= 0.94
    total = sum(l["h"] for l in lines)
    y = b.get("y", 430) - total / 2; placed = []
    for l in lines:
        x = W / 2 - l["w"] / 2
        base = y + l["h"] * 0.92  # línea base común (mezcla de tamaños)
        for it in l["items"]:
            placed.append(dict(im=it["im"], x=x - 30, y=base - it["asc"] - 30, w=it["w"], at=it["at"]))
            x += it["w"] + l["gap"]
        y += l["h"]
    return placed


def header_img(hd):
    f = ImageFont.truetype(F_HEAD, hd.get("size", 50)); words = hd["text"].split(); lines, cur = [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if f.getlength(t) <= MAXW: cur = t
        else: lines.append(cur); cur = wd
    lines.append(cur)
    lh = int(hd.get("size", 50) * 1.15); im = Image.new("RGBA", (W, lh * len(lines) + 40), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    for k, ln in enumerate(lines): d.text((W / 2, 20 + k * lh), ln, font=f, fill=(255, 255, 255, 255), anchor="ma")
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(im.split()[3].filter(ImageFilter.GaussianBlur(6)).point(lambda v: int(v * 0.8)))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(sh, (0, 4)); out.alpha_composite(im); return out


def ease_out(x): return 1 - (1 - x) ** 3


def frame_overlay(t, blocks, header):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    if header and header["start"] <= t < header["end"]:
        lay.alpha_composite(header["img"], (0, int(header.get("y", 250))))
    for b in blocks:
        if not (b["start"] <= t < b["end"]): continue
        k_out = min(1.0, max(0.0, (b["end"] - t) / OUT_D))
        for p in b["placed"]:
            if t < p["at"]: continue
            k = min(1.0, (t - p["at"]) / POP); sc = 1.25 - 0.25 * ease_out(k); a = ease_out(k) * k_out
            im = p["im"]
            if sc != 1:
                w, h = im.size; im = im.resize((int(w * sc), int(h * sc)), Image.BICUBIC)
            if a < 1: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: int(v * a)))
            cx, cy = p["x"] + p["im"].size[0] / 2, p["y"] + p["im"].size[1] / 2
            lay.alpha_composite(im, (int(cx - im.size[0] / 2), int(cy - im.size[1] / 2)))
    return lay


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True); ap.add_argument("--spec", required=True); ap.add_argument("--output", required=True)
    ap.add_argument("--crf", default="20")
    a = ap.parse_args()
    spec = json.load(open(a.spec))
    blocks = spec.get("blocks", [])
    for b in blocks:
        b["placed"] = layout_block(b)
        st = min(p["at"] for p in b["placed"]); b["start"] = min(b["start"], st)
    header = spec.get("header")
    if header: header["img"] = header_img(header)
    info = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate",
                                    "-of", "csv=p=0", a.input], text=True).strip().split(",")
    assert int(info[0]) == W and int(info[1]) == H, "el video debe ser 1080x1920"
    n_, d_ = info[2].split("/"); fps = float(n_) / float(d_)
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", a.input, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                            "-i", a.input, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "slow", "-crf", a.crf,
                            "-maxrate", "8M", "-bufsize", "16M", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart",
                            "-shortest", a.output], stdin=subprocess.PIPE)
    i = 0
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        t = i / fps; i += 1
        lay = frame_overlay(t, blocks, header)
        if lay.getbbox() is None: enc.stdin.write(buf); continue
        fr = Image.frombuffer("RGB", (W, H), buf, "raw", "RGB", 0, 1).convert("RGBA"); fr.alpha_composite(lay)
        enc.stdin.write(fr.convert("RGB").tobytes())
    enc.stdin.close(); enc.wait(); dec.wait(); print("Listo:", a.output)


if __name__ == "__main__":
    main()
