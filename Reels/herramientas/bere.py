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
Bloque con "enter": "lr" → las palabras entran con barrido de izquierda a derecha en vez del pop.

"title degradado" (opcional, va ARRIBA de los subtítulos, donde no tape la cara):
 "titles": [{"text": "la legislación", "big": "legislación", "y": 1080, "size": 170,
             "start": 3.2, "end": 6.0}]          # o "desde"/"hasta": palabra dicha (con --words)
 - la palabra "big" va GRANDE, MAYÚSCULAS, degradado amarillo (fuerte en las puntas, casi blanco al centro)
   y sombra oscura suave alrededor; el resto del título va pequeño en blanco (arriba/abajo de la grande).
 - entra cayendo desde arriba con rebote (se pasa un poco de su lugar y regresa, como pelota).
 - las palabras del título NO salen en los subtítulos: --words palabras.json --words-out palabras_sin_titulo.json
   escribe una copia sin esas palabras (dentro del tiempo del título) para pasársela a captions.py.
"""
import argparse, json, math, os, re, subprocess, unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

REELS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F_WORD = os.path.join(REELS, "marca/fuentes/Poppins-Black.ttf")
F_HEAD = os.path.join(REELS, "marca/fuentes/Montserrat-ExtraBold.ttf")
WHITE, YELLOW = (255, 255, 255), (238, 203, 74)
SHADOW = [0.0]       # "shadow": 0..1 en el spec → sombra extra más marcada (para fondos claros)
ACCENT = [YELLOW]     # color de las palabras clave; el spec puede cambiarlo con "accent": "#3EE0C8" (verde agua)
# fuente del título: Clash Display si está en marca/fuentes (Fontshare), si no Inter Display (muy parecida, sin remates)
_TCANDS = [os.path.join(REELS, "marca/fuentes", n) for n in ("ClashDisplay-Semibold.otf", "ClashDisplay-Bold.otf",
           "ClashDisplay-Semibold.ttf", "ClashDisplay-Bold.ttf")] + \
          ["/usr/share/fonts/opentype/inter/InterDisplay-ExtraBold.otf", "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"]
GRAD_EDGE, GRAD_MID = (247, 190, 24), (255, 251, 232)   # amarillo fuerte en las puntas → casi blanco al centro
W, H = 1080, 1920
MAXW = 900            # ancho máximo del bloque (zona segura de Reels/TikTok)
POP = 0.14            # duración del "pop" de cada palabra
OUT_D = 0.12          # salida del bloque
LR_D = 0.22           # "enter": "lr" → cada palabra entra con barrido de izquierda a derecha
LR_SLIDE = 10          # px que se desliza (poco, para no pisar la palabra anterior)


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
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(sh, (0, 6))
    if SHADOW[0]:   # sombra extra: halo ancho + sombra corta y densa pegada a la letra (se lee sobre paredes claras)
        for r, k, off in ((14, 0.55, 5), (3, 0.85, 3)):
            s2 = Image.new("RGBA", im.size, (0, 0, 0, 0))
            s2.putalpha(a.filter(ImageFilter.GaussianBlur(r)).point(lambda v, k=k: int(min(255, v * 1.6) * k * SHADOW[0])))
            out.alpha_composite(s2, (0, off))
    out.alpha_composite(im)
    return out, w, asc


def ink_box(placed, thr=40, grow=0.0, left=0):
    """caja real de las letras (sin la sombra suave). grow = cuánto crece cada palabra en el pop (0.125 = 1.25x
    desde su centro); left = px que se desliza desde la izquierda en la entrada "lr"."""
    x0 = y0 = 1e9; x1 = y1 = -1e9
    for p in placed:
        im = p["im"]; bb = im.split()[3].point(lambda v: 255 if v > thr else 0).getbbox()
        if not bb: continue
        cx, cy = im.size[0] / 2, im.size[1] / 2
        bx0 = cx + (bb[0] - cx) * (1 + 2 * grow); bx1 = cx + (bb[2] - cx) * (1 + 2 * grow)
        by0 = cy + (bb[1] - cy) * (1 + 2 * grow); by1 = cy + (bb[3] - cy) * (1 + 2 * grow)
        x0 = min(x0, p["x"] + min(bx0, bb[0] - left)); y0 = min(y0, p["y"] + by0)
        x1 = max(x1, p["x"] + bx1); y1 = max(y1, p["y"] + by1)
    return x0, y0, x1, y1


def layout_block(b, safe=None):
    """safe = (x0, y0, x1, y1): zona segura de Reels/TikTok. El bloque se achica y se mueve hasta que las letras
    quedan adentro EN TODO MOMENTO (contando el pop de 1.25x y el deslizamiento de la entrada izquierda→derecha)."""
    if not safe: return _layout(b)
    lr = b.get("enter") == "lr"; grow = 0.0 if lr else 0.125; left = LR_SLIDE if lr else 0
    for _ in range(60):
        placed = _layout(b)
        x0, y0, x1, y1 = ink_box(placed, grow=grow, left=left)
        if x1 - x0 <= safe[2] - safe[0] - 4 and y1 - y0 <= safe[3] - safe[1] - 4: break
        b["size"] = b.get("size", 150) * 0.97
        if "size_w" in b: b["size_w"] *= 0.97
    dx = (safe[0] + safe[2]) / 2 - (x0 + x1) / 2
    dx = max(dx, safe[0] + 2 - x0); dx = min(dx, safe[2] - 2 - x1)
    dy = 0.0
    if y0 < safe[1] + 2: dy = safe[1] + 2 - y0
    if y1 + dy > safe[3] - 2: dy = safe[3] - 2 - y1
    for p in placed: p["x"] += dx; p["y"] += dy
    return placed


def _layout(b):
    size_y = b.get("size", 150); size_w = b.get("size_w", size_y * 0.72)
    for _ in range(30):
        lines = []
        for line in b["lines"]:
            items = []
            for t, c, at in line:
                big = c == "y"
                sz = size_y if big else size_w
                im, w, asc = word_img(t, sz, ACCENT[0] if big else WHITE, -0.055 if big else -0.045)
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


# ---------------- "title degradado" ----------------
def _font_title():
    for c in _TCANDS:
        if os.path.exists(c): return c
    import glob
    g = glob.glob("/usr/share/fonts/**/InterDisplay-ExtraBold.otf", recursive=True)
    return g[0] if g else F_WORD


def hex2rgb(h):
    h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def _norm(w):
    w = unicodedata.normalize("NFD", w.lower()); w = "".join(c for c in w if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9$%]", "", w)


def _txt(text, font, color, tracking):
    xs, x = [], 0
    for ch in text: xs.append(x); x += font.getlength(ch) + tracking
    asc, desc = font.getmetrics(); w = int(x - tracking) + 2; h = asc + desc
    im = Image.new("L", (w, h), 0); d = ImageDraw.Draw(im)
    for ch, cx in zip(text, xs): d.text((cx, 0), ch, font=font, fill=255)
    bb = im.getbbox(); im = im.crop((bb[0], bb[1], bb[2], bb[3])) if bb else im
    return im


def title_img(tt):
    ff = tt.get("font") or _font_title()
    words = tt["text"].split(); big = tt.get("big") or max(words, key=len)
    bi = [k for k, w in enumerate(words) if _norm(w) == _norm(big.split()[0])]
    bi = bi[0] if bi else 0; nb = len(big.split())
    before, bigw, after = " ".join(words[:bi]), " ".join(words[bi:bi + nb]), " ".join(words[bi + nb:])
    if tt.get("upper", True): bigw = bigw.upper()
    size = tt.get("size", 170); mw = tt.get("max_w", MAXW)
    while True:  # zona segura: máx 900 px de ancho (o "max_w")
        fb = ImageFont.truetype(ff, int(size)); m = _txt(bigw, fb, None, -0.02 * size)
        if m.size[0] <= mw or size < 60: break
        size *= 0.95
    # degradado horizontal: amarillo fuerte en las puntas, casi blanco en el medio
    edge, mid = (hex2rgb(tt["grad"][0]), hex2rgb(tt["grad"][1])) if tt.get("grad") else (GRAD_EDGE, GRAD_MID)
    w, h = m.size; xs = np.abs(np.linspace(-1, 1, w)) ** 1.5
    cols = np.array(mid)[None, :] * (1 - xs[:, None]) + np.array(edge)[None, :] * xs[:, None]
    vy = np.linspace(1.0, 0.93, h)[:, None, None]  # un toque más cálido abajo para dar cuerpo
    rgb = np.clip(cols[None, :, :] * vy, 0, 255).astype(np.uint8)
    bigim = Image.fromarray(np.dstack([rgb, np.array(m)[:, :, None]]).astype(np.uint8), "RGBA")
    ss = tt.get("size_small", size * 0.38); fs = ImageFont.truetype(ff, int(ss))
    parts = []
    if before: parts.append(("s", _txt(before.upper() if tt.get("upper_small") else before, fs, None, -0.01 * ss)))
    parts.append(("b", bigim))
    if after: parts.append(("s", _txt(after.upper() if tt.get("upper_small") else after, fs, None, -0.01 * ss)))
    gap = int(size * 0.10); pad = 60
    tw = max(p[1].size[0] for p in parts); th = sum(p[1].size[1] for p in parts) + gap * (len(parts) - 1)
    im = Image.new("RGBA", (tw + 2 * pad, th + 2 * pad), (0, 0, 0, 0)); y = pad
    for kind, p in parts:
        x = pad + (tw - p.size[0]) // 2
        if kind == "b": im.alpha_composite(p, (x, y))
        else:
            wl = Image.new("RGBA", p.size, (255, 255, 255, 0)); wl.putalpha(p); im.alpha_composite(wl, (x, y))
        y += p.size[1] + gap
    # sombra oscura suave alrededor (no solo abajo)
    a = im.split()[3]
    sh1 = a.filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(min(255, v * 1.1) * 0.62))
    sh2 = a.filter(ImageFilter.GaussianBlur(5)).point(lambda v: int(v * 0.35))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    for shm, off in ((sh1, 6), (sh2, 3)):
        s_ = Image.new("RGBA", im.size, (0, 0, 0, 0)); s_.putalpha(shm); out.alpha_composite(s_, (0, off))
    out.alpha_composite(im)
    return out


def bounce(t, drop=240):
    """desplazamiento vertical (px) t s después de entrar: cae desde arriba, se pasa ~15% y regresa."""
    if t >= 0.9: return 0.0
    w = 2 * math.pi * 1.7; z = 6.5
    return -drop * math.cos(w * t) * math.exp(-z * t)


def resolve_titles(titles, words):
    ws = words["words"] if words else []
    def find(word, after, end=False):
        for x in ws:
            if x["start"] >= after - 0.05 and _norm(x["w"]) == _norm(word): return x["end"] if end else x["start"]
        raise SystemExit(f"no encuentro la palabra '{word}' en --words")
    for tt in titles:
        if "start" not in tt and "desde" in tt: tt["start"] = max(0.0, find(tt["desde"], tt.get("buscar_desde", 0)) - 0.05)
        if "end" not in tt and "hasta" in tt: tt["end"] = find(tt["hasta"], tt["start"], end=True) + 0.15


def words_without_titles(words, titles):
    """copia de palabras.json sin las palabras del título mientras el título está en pantalla."""
    out = dict(words); keep = []
    for x in words["words"]:
        drop = False
        for tt in titles:
            tw = {_norm(w) for w in tt["text"].split()}
            if tt["start"] - 0.6 <= x["start"] < tt["end"] and _norm(x["w"]) in tw: drop = True
        if not drop: keep.append(x)
    out["words"] = keep; return out


def draw_titles(lay, t, titles):
    for tt in titles:
        if not (tt["start"] <= t < tt["end"]): continue
        dt = t - tt["start"]; im = tt["img"]
        a = min(1.0, dt / 0.08) * min(1.0, max(0.0, (tt["end"] - t) / 0.15))
        if a < 1: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: int(v * a)))
        sc = 1.0
        for pt in tt.get("pulses", []):   # "pulso": crece un poco y regresa cuando se dice la palabra
            if 0 <= t - pt < 0.4: sc = max(sc, 1 + 0.12 * math.sin(math.pi * (t - pt) / 0.4))
        if sc != 1.0: im = im.resize((int(im.size[0] * sc), int(im.size[1] * sc)), Image.BICUBIC)
        cy = tt.get("y", 1080) + bounce(dt, tt.get("drop", 240))
        lay.alpha_composite(im, ((W - im.size[0]) // 2, int(cy - im.size[1] / 2)))


def ease_out(x): return 1 - (1 - x) ** 3


def frame_overlay(t, blocks, header, titles=()):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_titles(lay, t, titles)
    if header and header["start"] <= t < header["end"]:
        lay.alpha_composite(header["img"], (0, int(header.get("y", 250))))
    for b in blocks:
        if not (b["start"] <= t < b["end"]): continue
        k_out = min(1.0, max(0.0, (b["end"] - t) / OUT_D))
        for p in b["placed"]:
            if t < p["at"]: continue
            if b.get("enter") == "lr":   # entrada de izquierda a derecha: barrido + desliza desde la izquierda
                k = min(1.0, (t - p["at"]) / LR_D); e = ease_out(k); im = p["im"]
                cw = max(1, int(im.size[0] * e))
                if cw < im.size[0]: im = im.crop((0, 0, cw, im.size[1]))
                if k_out < 1: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: int(v * k_out)))
                lay.alpha_composite(im, (int(p["x"] - LR_SLIDE * (1 - e)), int(p["y"])))
                continue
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
    ap.add_argument("--input", required=True, help="'-' = solo generar --words-out"); ap.add_argument("--spec", required=True); ap.add_argument("--output", default="")
    ap.add_argument("--crf", default="20")
    ap.add_argument("--words", help="palabras.json (para 'desde'/'hasta' y para quitar del subtítulo las palabras del título)")
    ap.add_argument("--words-out", help="escribe palabras.json sin las palabras del título (para captions.py)")
    a = ap.parse_args()
    spec = json.load(open(a.spec))
    if spec.get("accent"): ACCENT[0] = hex2rgb(spec["accent"])
    if spec.get("shadow"): SHADOW[0] = float(spec["shadow"])
    words = json.load(open(a.words)) if a.words else None
    titles = spec.get("titles", [])
    resolve_titles(titles, words)
    for tt in titles: tt["img"] = title_img(tt)
    if a.words_out and words:
        json.dump(words_without_titles(words, titles), open(a.words_out, "w"), ensure_ascii=False)
    if a.input == "-": return
    blocks = spec.get("blocks", [])
    for b in blocks:
        b["placed"] = layout_block(b, b.get("safe", spec.get("safe")))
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
        lay = frame_overlay(t, blocks, header, titles)
        if lay.getbbox() is None: enc.stdin.write(buf); continue
        fr = Image.frombuffer("RGB", (W, H), buf, "raw", "RGB", 0, 1).convert("RGBA"); fr.alpha_composite(lay)
        enc.stdin.write(fr.convert("RGB").tobytes())
    enc.stdin.close(); enc.wait(); dec.wait(); print("Listo:", a.output)


if __name__ == "__main__":
    main()
