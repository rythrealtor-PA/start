#!/usr/bin/env python3
"""Texto detrás de la persona (estilos 2, 4 y 5 de marca/estilos-edicion.md).

Uso:
  python3 text_behind.py --input v1_corte.mp4 --spec capas.json --output v3_texto.mp4 \
      [--ass-in subs.ass --ass-out subs_final.ass]

capas.json:
{
  "fonts":  {"heavy": "/ruta/Inter-Black.otf", "serif": "/ruta/Playfair-Italic.ttf"},   (opcional)
  "max_width": 960,
  "overlays": [
    {"style": "hook", "start": 0.0, "end": 3.0, "y": 560, "hide_captions": false,
     "lines": [{"t": "Fire your", "font": "serif", "color": "#B8862E", "size": 150},
               {"t": "REALTOR",   "font": "heavy", "color": "#161616", "fit": true, "max_size": 330}]}
  ]
}
- "y" = centro vertical del bloque de texto (en un cuadro de 1080x1920). Ponlo a la altura de la cabeza
  para que la cabeza tape parte del texto.
- "fit": la línea se agranda hasta ocupar max_width (con tope max_size).
- "hide_captions": true quita los subtítulos mientras dura la capa (estilo 2: el texto grande ya es lo que dice).
"backgrounds": [{"video": "fondo.mp4", "start": 1, "end": 4, "fade": 0.3, "fade_y": [800, 1080]}] → reemplaza la pared
(fade_y: la imagen cubre hasta y0 y se desvanece al video original en y1).
La persona se recorta en cada cuadro con MODNet (matte.py) y se pone encima del texto.
"""
import argparse, json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from matte import Matter  # noqa: E402

REELS = os.path.dirname(HERE)
DEFAULT_FONTS = {
    "heavy": "/usr/share/fonts/opentype/inter/Inter-Black.otf",
    "bold": "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf",
    "serif": os.path.join(REELS, "marca/fuentes/PlayfairDisplay-ExtraBoldItalic.ttf"),
    "serif_light": os.path.join(REELS, "marca/fuentes/PlayfairDisplay-SemiBoldItalic.ttf"),
    "didone": os.path.join(REELS, "marca/fuentes/PlayfairDisplay-Regular.ttf"),          # estilo 6: "Don't"
    "didone_italic": os.path.join(REELS, "marca/fuentes/PlayfairDisplay-Italic.ttf"),    # estilo 7: "questions"
    "sans_bold": "/usr/share/fonts/opentype/inter/Inter-Bold.otf",                         # estilo 7: "will rise"
}
IN_D, OUT_D, STAGGER = 0.30, 0.22, 0.07


def hex2rgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def render_line(line, fonts, max_w):
    path = fonts[line.get("font", "heavy")]
    size = int(line.get("size", 120))
    if line.get("fit"):
        size = int(line.get("max_size", 340))
        while size > 40:
            f = ImageFont.truetype(path, size)
            if f.getbbox(line["t"])[2] - f.getbbox(line["t"])[0] <= max_w: break
            size -= 4
    f = ImageFont.truetype(path, size)
    x0, y0, x1, y1 = f.getbbox(line["t"])
    pad = 40
    img = Image.new("RGBA", (x1 - x0 + 2 * pad, y1 - y0 + 2 * pad), (0, 0, 0, 0))
    if line.get("gradient"):  # degradado dentro de las letras (estilos 6 y 7): vino -> naranja oscuro
        m = Image.new("L", img.size, 0); ImageDraw.Draw(m).text((pad - x0, pad - y0), line["t"], font=f, fill=255)
        c1, c2 = [np.array(hex2rgb(c), float) for c in line["gradient"]]
        w = img.size[0]; ramp = np.linspace(0, 1, w)[None, :, None]
        ang = line.get("gradient_tilt", 0.35)  # un poco diagonal, como en la referencia
        yy = np.linspace(0, 1, img.size[1])[:, None, None]
        k = np.clip(ramp * (1 - ang) + yy * ang, 0, 1)
        rgb = (c1 * (1 - k) + c2 * k).astype(np.uint8)
        grad = Image.fromarray(np.dstack([rgb[..., 0] * np.ones((img.size[1], 1), np.uint8), rgb[..., 1] * np.ones((img.size[1], 1), np.uint8),
                                          rgb[..., 2] * np.ones((img.size[1], 1), np.uint8)]), "RGB").convert("RGBA")
        grad.putalpha(m); img = grad
    else:
        ImageDraw.Draw(img).text((pad - x0, pad - y0), line["t"], font=f, fill=hex2rgb(line["color"]) + (255,))
    if line.get("opacity", 1) < 1:  # deja ver un poco el fondo: el color "se adapta" a lo que hay detrás
        op = line["opacity"]; img.putalpha(img.split()[3].point(lambda v: int(v * op)))
    # sombra suave para que se lea sobre fondos claros
    sh_op = line.get("shadow", 0.28)
    if sh_op > 0:
        a = img.split()[3].filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * sh_op))
        sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); sh.putalpha(a)
        base = Image.new("RGBA", img.size, (0, 0, 0, 0)); base.alpha_composite(sh, (0, 6))
        base.alpha_composite(img); img = base
    return img, pad


def render_image(item, base_dir):
    """Foto como tarjeta (estilos 1 y 3): esquinas redondeadas, borde blanco opcional y sombra suave."""
    path = item["image"] if os.path.isabs(item["image"]) else os.path.join(base_dir, item["image"])
    im = Image.open(path).convert("RGB")
    w = int(item.get("width", 820)); h = int(im.size[1] * w / im.size[0])
    if item.get("height"):  # recorte centrado a una altura fija
        h = int(item["height"]); s = max(w / im.size[0], h / im.size[1])
        im = im.resize((int(im.size[0] * s) + 1, int(im.size[1] * s) + 1), Image.LANCZOS)
        l, t = (im.size[0] - w) // 2, (im.size[1] - h) // 2; im = im.crop((l, t, l + w, t + h))
    else:
        im = im.resize((w, h), Image.LANCZOS)
    b, r, pad = int(item.get("border", 10)), int(item.get("radius", 28)), 50
    card = Image.new("RGBA", (w + 2 * b, h + 2 * b), (255, 255, 255, 255))
    card.paste(im, (b, b))
    mask = Image.new("L", card.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, *card.size), r, fill=255)
    card.putalpha(mask)
    out = Image.new("RGBA", (card.size[0] + 2 * pad, card.size[1] + 2 * pad), (0, 0, 0, 0))
    sh = Image.new("RGBA", out.size, (0, 0, 0, 0))
    sh.putalpha(Image.new("L", out.size, 0)); sa = sh.split()[3]
    sa.paste(mask.point(lambda v: int(v * item.get("shadow", 0.35))), (pad, pad + 10))
    sh.putalpha(sa.filter(ImageFilter.GaussianBlur(18)))
    out.alpha_composite(sh); out.alpha_composite(card, (pad, pad))
    if item.get("rotate"): out = out.rotate(item["rotate"], resample=Image.BICUBIC, expand=True)
    return out, pad


def render_search(item, fonts):
    """Barra de búsqueda genérica (sin logos de marcas). Devuelve una lista de cuadros: uno por cada
    letra escrita (con cursor) y uno final sin cursor, para el parpadeo."""
    text = item["search"]; w = int(item.get("width", 960)); h = int(item.get("height", 132)); pad = 40
    f = ImageFont.truetype(item.get("font_path", "/usr/share/fonts/opentype/inter/Inter-Medium.otf"), int(item.get("size", 44)))
    while f.getlength(text) > w - 170 and f.size > 24:
        f = ImageFont.truetype(f.path, f.size - 2)
    base = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    m = Image.new("L", base.size, 0); ImageDraw.Draw(m).rounded_rectangle((pad, pad + 10, pad + w, pad + h + 10), h // 2, fill=90)
    sh = Image.new("RGBA", base.size, (0, 0, 0, 0)); sh.putalpha(m.filter(ImageFilter.GaussianBlur(16)))
    base.alpha_composite(sh)
    d = ImageDraw.Draw(base)
    d.rounded_rectangle((pad, pad, pad + w, pad + h), h // 2, fill=(255, 255, 255, 255), outline=(220, 220, 220, 255), width=2)
    cx, cy, r = pad + 62, pad + h // 2 - 4, 18  # lupa
    d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=(110, 110, 110, 255), width=5)
    d.line((cx + 13, cy + 13, cx + 28, cy + 28), fill=(110, 110, 110, 255), width=6)
    tx, ty = pad + 110, pad + h // 2
    frames = []
    for n in range(len(text) + 1):
        im = base.copy(); dd = ImageDraw.Draw(im); sub = text[:n]
        dd.text((tx, ty), sub, font=f, fill=(32, 33, 36, 255), anchor="lm")
        x = tx + f.getlength(sub) + 4
        dd.line((x, ty - f.size * 0.55, x, ty + f.size * 0.55), fill=(26, 115, 232, 255), width=4)
        frames.append(im)
    im = base.copy(); ImageDraw.Draw(im).text((tx, ty), text, font=f, fill=(32, 33, 36, 255), anchor="lm")
    frames.append(im)
    return frames, pad


def render_count(item, fonts, max_w):
    """Número que cuenta hacia arriba: {"count": 300, "fmt": "${}K", ...}. Devuelve un cuadro por paso."""
    final = item["fmt"].format(item["count"])
    probe_img, pad = render_line(dict(item, t=final), fonts, max_w)
    size = int(item.get("max_size", 300))
    if item.get("fit"):
        path = fonts[item.get("font", "heavy")]
        while size > 40:
            f = ImageFont.truetype(path, size); b = f.getbbox(final)
            if b[2] - b[0] <= max_w: break
            size -= 4
    steps = int(item.get("steps", 40)); frames = []; last = None
    for k in range(steps + 1):
        v = round(item["count"] * k / steps); s_ = item["fmt"].format(v)
        if s_ != last or k == steps:
            frames.append(render_line(dict(item, t=s_, fit=False, size=size), fonts, max_w)[0]); last = s_
    frames.append(frames[-1])  # cuadro final repetido (la misma convención que la barra de búsqueda)
    return frames, pad


def build(ov, fonts, max_w, head_top=None, base_dir="."):
    imgs = [render_image(l, base_dir) if "image" in l else render_search(l, fonts) if "search" in l
            else render_count(l, fonts, max_w) if "count" in l else render_line(l, fonts, max_w) for l in ov["lines"]]
    _sz = lambda im: (im[0] if isinstance(im, list) else im).size
    imgs_sz = [(_sz(im), pad) for im, pad in imgs]
    gap = ov.get("gap", -50)  # negativo: líneas pegadas, estilo editorial
    heights = [sz[1] + (gap if i < len(imgs) - 1 else 0) for i, (sz, _) in enumerate(imgs_sz)]
    total = sum(heights)
    if ov.get("y", "auto") == "auto" and head_top is not None:
        # la cabeza tapa solo la parte de abajo del bloque ("overlap" px, contando el margen de la última línea)
        last_pad = imgs[-1][1]
        bottom = head_top + ov.get("overlap", 110) + last_pad
        top = max(ov.get("min_top", 200), bottom - total)
    else:
        y = ov.get("y", 560)
        top = (y if isinstance(y, (int, float)) else 560) - total / 2
    if ov.get("layout") == "row":
        # estilo 1 ("3 behind"): fotos en fila; la parte de abajo de cada una queda detrás de la cabeza.
        # Cada elemento puede llevar "x" (centro horizontal, px) y "dy" (desplazamiento vertical, px).
        n = len(imgs); placed = []
        base = (head_top if head_top is not None else 700) + ov.get("overlap", 200)
        for i, ((im, pad), item) in enumerate(zip(imgs, ov["lines"])):
            cx = item.get("x", 1080 * (i + 0.5) / n)
            bottom = base + pad + item.get("dy", 0)
            placed.append((im, max(ov.get("min_top", 150) - pad, bottom - _sz(im)[1]), cx))
        return placed
    placed = []
    for (im, pad), h, item in zip(imgs, heights, ov["lines"]):
        placed.append((im, top, 540 + item["dx"] if "dx" in item else None)); top += h  # "dx": línea escalonada
    return placed


def ease_out(x): return 1 - (1 - x) ** 3


def frame_layer(ov, placed, t, W, H):
    s, e = ov["start"], ov["end"]
    if t < s or t > e: return None
    canvas = Image.new("RGBA", (W, H), (0, 0, 0, 0)); any_ = False
    stagger, in_d, out_d = ov.get("stagger", STAGGER), ov.get("in", IN_D), ov.get("out", OUT_D)
    for i, (im, top, cx) in enumerate(placed):
        ls = s + i * stagger
        if t < ls: continue
        if isinstance(im, list) and "count" in ov["lines"][i]:  # número que cuenta hacia arriba
            item = ov["lines"][i]; tt = t - ls - item.get("count_delay", 0.1); L = len(im) - 2
            im = im[int(round(L * ease_out(min(1.0, max(0.0, tt / item.get("count_time", 0.9))))))]
        elif isinstance(im, list):  # barra de búsqueda: escribe y luego parpadea el cursor
            item = ov["lines"][i]; tt = t - ls - item.get("type_delay", 0.25); L = len(im) - 2
            n = int(L * min(1.0, max(0.0, tt / item.get("type_time", 1.2))))
            im = im[n] if (n < L or int(tt * 2) % 2 == 0) else im[-1]
        k_in = min(1.0, (t - ls) / in_d); k_out = min(1.0, max(0.0, (e - t) / out_d))
        a = ease_out(k_in) * k_out
        if a <= 0.01: continue
        scale = (0.90 + 0.10 * ease_out(k_in)) * (1.0 + 0.04 * (1 - k_out))
        dy = 40 * (1 - ease_out(k_in))
        w, h = im.size; nw, nh = max(1, int(w * scale)), max(1, int(h * scale))
        li = im.resize((nw, nh), Image.BILINEAR) if scale != 1 else im.copy()
        if a < 1: li.putalpha(li.split()[3].point(lambda v: int(v * a)))
        cx, cy = (W / 2 if cx is None else cx), top + h / 2 + dy
        canvas.alpha_composite(li, (int(cx - nw / 2), int(cy - nh / 2))); any_ = True
    return canvas if any_ else None


def probe(path):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                   "stream=width,height,r_frame_rate", "-of", "csv=p=0", path], text=True).strip()
    w, h, r = out.split(","); n, d = r.split("/")
    return int(w), int(h), float(n) / float(d)


def head_top(path, start, end, matter, samples=5):
    """Punto más alto de la persona (y en px) durante la capa: usa el más alto de varios cuadros."""
    W, H, _ = probe(path); tops = []
    for k in range(samples):
        t = start + (end - start) * (k + 0.5) / samples
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1",
                                       "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
        if len(raw) < W * H * 3: continue
        m = matter(np.frombuffer(raw, np.uint8).reshape(H, W, 3))
        rows = np.where((m > 0.5).sum(1) > W * 0.03)[0]
        if len(rows): tops.append(int(rows[0]))
    return min(tops) if tops else None


def filter_ass(src, dst, windows):
    def ts(x):
        h, m, s = x.split(":"); return int(h) * 3600 + int(m) * 60 + float(s)
    keep = []
    for line in open(src, encoding="utf-8"):
        if line.startswith("Dialogue:"):
            p = line.split(",", 3); a, b = ts(p[1]), ts(p[2]); mid = (a + b) / 2
            if any(ws <= mid <= we for ws, we in windows): continue
        keep.append(line)
    open(dst, "w", encoding="utf-8").writelines(keep)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--input", required=True); ap.add_argument("--spec", required=True)
    ap.add_argument("--output", required=True)
    ap.add_argument("--ass-in"); ap.add_argument("--ass-out")
    ap.add_argument("--crf", default="17")
    a = ap.parse_args()
    spec = json.load(open(a.spec))
    fonts = dict(DEFAULT_FONTS, **spec.get("fonts", {}))
    W, H, fps = probe(a.input)
    max_w = spec.get("max_width", 960)
    matter = Matter()
    if spec.get("matte_min_y"):  # ignora todo lo que esté arriba de esa fila (ej. una lámpara encendida que el matte toma por persona)
        _mt, _y = matter, int(spec["matte_min_y"])
        def matter(fr, _mt=_mt, _y=_y):
            m = _mt(fr); m = np.array(m, copy=True); m[:_y] = 0; return m
    ovs = []
    for ov in spec["overlays"]:
        ht = head_top(a.input, ov["start"], ov["end"], matter) if ov.get("y", "auto") == "auto" else None
        if ht is not None: print(f"  capa {ov['start']:.2f}s: cabeza en y={ht}")
        ovs.append((ov, build(ov, fonts, max_w, ht, os.path.dirname(os.path.abspath(a.spec)))))

    if a.ass_in and a.ass_out:
        filter_ass(a.ass_in, a.ass_out, [(o["start"], o["end"]) for o in spec["overlays"] if o.get("hide_captions")])
        print("Subtítulos filtrados:", a.ass_out)

    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", a.input, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                           stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(fps), "-i", "-", "-i", a.input, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264",
                            "-crf", a.crf, "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest",
                            a.output], stdin=subprocess.PIPE)
    bgs = []
    for b in spec.get("backgrounds", []):
        path = b["video"] if os.path.isabs(b["video"]) else os.path.join(os.path.dirname(os.path.abspath(a.spec)), b["video"])
        bgs.append(dict(b, path=path, pipe=None))

    def bg_frame(b, t):
        if b["pipe"] is None:
            vf = f"scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},fps={fps}"
            if b.get("grade"): vf += "," + b["grade"]
            b["pipe"] = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", str(b.get("src_start", 0)), "-i", b["path"],
                                          "-t", str(b["end"] - b["start"] + 1), "-vf", vf, "-f", "rawvideo",
                                          "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
            b["last"] = None
        raw = b["pipe"].stdout.read(W * H * 3)
        if len(raw) == W * H * 3: b["last"] = np.frombuffer(raw, np.uint8).reshape(H, W, 3)
        return b["last"]

    prev = None; i = 0; fsz = W * H * 3
    while True:
        buf = dec.stdout.read(fsz)
        if len(buf) < fsz: break
        t = i / fps; i += 1
        frame = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        layers = [l for l in (frame_layer(o, p, t, W, H) for o, p in ovs if not o.get("front")) if l is not None]
        front = [l for l in (frame_layer(o, p, t, W, H) for o, p in ovs if o.get("front")) if l is not None]
        active_bg = [b for b in bgs if b["start"] <= t < b["end"]]
        if not layers and not active_bg and not front:
            prev = None; enc.stdin.write(buf); continue
        m = matter(frame)
        if prev is not None and prev.shape == m.shape: m = 0.65 * m + 0.35 * prev  # menos parpadeo
        prev = m
        back = frame.astype(np.float32)
        for b in active_bg:
            bf = bg_frame(b, t)
            if bf is None: continue
            fi, fo = b.get("fade_in", b.get("fade", 0.25)), b.get("fade_out", b.get("fade", 0.25))
            k = min(1.0, (t - b["start"]) / fi if fi > 0 else 1.0, (b["end"] - t) / fo if fo > 0 else 1.0)
            if b.get("fade_y"):  # la imagen solo ocupa la parte de arriba y se desvanece hacia abajo
                y0, y1 = b["fade_y"]
                if "wy" not in b: b["wy"] = np.clip((y1 - np.arange(H, dtype=np.float32)) / (y1 - y0), 0, 1)[:, None, None]
                k = k * b["wy"]
            back = back * (1 - k) + bf.astype(np.float32) * k
        if layers:
            text = layers[0]
            for l in layers[1:]: text.alpha_composite(l)
            tx = np.asarray(text, np.float32); at = tx[..., 3:4] / 255.0
            back = back * (1 - at) + tx[..., :3] * at
        mm = m[..., None]
        out = frame.astype(np.float32) * mm + back * (1 - mm)
        for l in front:  # capas "front": encima de la persona (cuando la cara está muy cerca y taparía todo)
            fx = np.asarray(l, np.float32); af = fx[..., 3:4] / 255.0
            out = out * (1 - af) + fx[..., :3] * af
        enc.stdin.write(out.clip(0, 255).astype(np.uint8).tobytes())
        if i % 60 == 0: print(f"  {t:5.1f}s", flush=True)
    enc.stdin.close(); enc.wait(); dec.wait()
    print("Listo:", a.output)


if __name__ == "__main__":
    main()
