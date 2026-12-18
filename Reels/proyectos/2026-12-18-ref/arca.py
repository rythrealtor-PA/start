"""Video ARCA (versión larga) con la MISMA edición que el video de referencia (video arca.mov), pero con
subtítulos nuevos: misma letra y tamaño (serif cursiva blanca + palabras gruesas), las gruesas ahora en AMARILLO.

Piezas sacadas de la referencia (placas.py y cortes con ffmpeg, en img/):
  edificio.png (fondo detrás de la persona), broll_dinero.mp4 (pantalla completa), dinero_foto.png (fondo),
  arca_card.png (logo detrás de la cabeza), app_finanzas/app_recibos/app_chat.mp4 (pantalla completa),
  dash_recibos/pagos/proveedores.png (arriba, detrás de la persona) y cierre.mp4 (tarjeta final de ARCA).
Como en la referencia: sin subtítulos encima de las pantallas de la app; "holaarca.com" fijo desde que aparece la
plataforma; al final sube arriba con el número de WhatsApp. No se corta nada del video crudo; el cierre va después.

  python3 arca.py   → v.mp4 (sin normalizar)   luego ../2026-12-14-cinco/exportar.sh v.mp4 video_arca_final.mp4
"""
import json, os, subprocess, sys
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, "/home/user/start/Reels/herramientas")
from matte import Matter

P = os.path.dirname(os.path.abspath(__file__))
FU = "/home/user/start/Reels/marca/fuentes/"
SERIF, HEAVY = FU + "PlayfairDisplay-MediumItalic.ttf", FU + "Poppins-Black.ttf"
W, H, FPS = 1080, 1920, 30
YEL, WHITE, NAVY = (238, 203, 74), (255, 255, 255), (32, 42, 128)
RAW = f"{P}/raw/crudo.mov"
WORDS = json.load(open(f"{P}/palabras_crudo.json"))["words"]
DUR = 68.533

# ---------------- subtítulos ----------------
# bloque: (palabra en la que empieza (índice de búsqueda), líneas, posición) ; "x/s" serif blanca, "X/h" gruesa amarilla
TOP, BOT = "top", "bot"
BL = [(["Casi/s TODOS/h los/s", "CONFLICTOS/h", "de/s un/s edificio/s"], TOP),
      (["que/s llegan/s a/s mí/s", "EMPIEZAN/h IGUAL./h"], TOP),
      (["No/s empiezan/s por/s una/s", "PARED/h RAJADA/h"], TOP),
      (["ni/s por/s un/s", "VECINO/h RUIDOSO./h"], TOP),
      (["Empiezan/s por/s una/s", "CUENTA/h QUE/h NADIE/h", "sabe/s explicar./s"], TOP),
      (["SE/h COBRÓ/h LA/h", "CUOTA/h"], TOP),
      (["y/s SE/h LE/h PAGÓ/h", "UN/h PROVEEDOR/h"], TOP),
      (["y/s en/s la/s asamblea/s", "NADIE/h RINDE/h", "CUENTAS./h"], TOP),
      (["Ahí/s nace/s la/s", "DESCONFIANZA./h"], TOP),
      (["La/s junta/s", "PIDE/h CUENTAS,/h"], TOP),
      (["el/s administrador/s", "SE/h DEFIENDE/h"], TOP),
      (["y/s muchas/s veces/s termina/s", "CAMBIANDO/h DE/h", "ADMINISTRACIÓN/h"], TOP),
      (["o/s termina/s en/s una/s", "DEMANDA./h"], TOP),
      (["Y/s casi/s siempre/s es/s", "debido/s a/s un/s", "DESORDEN,/h"], TOP),
      (["por/s desconocimiento/s", "o/s FALTA/h DE/h", "HERRAMIENTAS./h"], TOP),
      (["Por/s eso/s te/s", "RECOMIENDO/h"], TOP),
      (["donde/s TODO/h", "QUEDA/h REGISTRADO./h"], TOP),
      (["La/s junta/s ve/s", "CUÁNTO/h SE/h COBRÓ/h"], TOP),
      (["cómo/s va/s el/s", "FONDO/h DE/h", "CONTINGENCIA/h"], TOP),
      (["Y/s el/s administrador/s", "trabaja/s con/s", "MENOS/h EXCEL/h"], TOP),
      (["sueltos/s y/s menos/s", "CADENAS/h DE/h", "WHATSAPP./h"], TOP),
      (["se/s construyó/s a/s partir/s", "de/s LO/h QUE/h VEMOS./h"], TOP),
      (["Y/s lo/s veo/s todos/s", "los/s días/s como/s", "ABOGADO/h DE/h JUNTAS./h"], TOP),
      (["Un/s edificio/s con/s las/s", "CUENTAS/h CLARAS/h"], TOP),
      (["tiene/s", "MENOS/h PROBLEMAS./h"], TOP),
      (["Si/s eres/s", "ADMINISTRADOR/h"], BOT),
      (["o/s quieres/s", "IMPLEMENTARLO/h"], BOT), (["en/s TU/h EDIFICIO,/h"], BOT),
      (["escribe/s al/s", "WHATSAPP/h"], BOT),
      (["que/s aparece/s aquí/s"], BOT),
      (["y/s podrás/s ver/s", "cómo/s funciona/s ARCA/h"], BOT),
      (["en/s una/s", "DEMO/h CORTA./h"], BOT)]
# palabras grandes en el pecho mientras se ven los paneles (como RECIBOS / PAGOS / PROVEEDORES de la referencia)
CHEST = [("RECIBOS", 36.42, 36.90), ("PAGOS", 36.94, 37.68), ("MOROSIDAD", 37.72, 38.44), ("PROVEEDORES", 38.48, 39.08),
         ("MANTENIMIENTO", 39.12, 39.95)]

def norm(s):
    import unicodedata
    return unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode().strip(".,?¿!¡ ")
toks = [norm(w["w"]) for w in WORDS]; pos = 0
def find(t):
    global pos
    n = norm(t)
    for i in range(pos, len(toks)):
        if toks[i] == n: pos = i + 1; return WORDS[i]["start"]
    raise SystemExit(f"no encuentro {t} desde {pos}")

def font(kind, size): return ImageFont.truetype(SERIF if kind == "s" else HEAVY, int(size))
SZ = {"s": 114, "h": 108}

def word_img(text, kind, color=None, size=None):
    size = size or SZ[kind]; f = font(kind, size)
    tr = -0.035 * size if kind == "h" else 0
    xs, x = [], 0
    for ch in text: xs.append(x); x += f.getlength(ch) + tr
    asc, desc = f.getmetrics(); pad = 30
    im = Image.new("RGBA", (int(x - tr) + 2 * pad + 10, asc + desc + 2 * pad), (0, 0, 0, 0))
    d = ImageDraw.Draw(im); col = color or (WHITE if kind == "s" else YEL)
    for ch, cx in zip(text, xs): d.text((pad + cx, pad), ch, font=f, fill=col + (255,))
    a = im.split()[3]
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sa = Image.new("L", im.size, 0)
    sa.paste(a.point(lambda v: int(v * (0.62 if kind == "h" else 0.45))), (0, 6))
    sh.putalpha(sa.filter(ImageFilter.GaussianBlur(9)))
    out = Image.new("RGBA", im.size, (0, 0, 0, 0)); out.alpha_composite(sh); out.alpha_composite(im)
    return out, pad, asc   # asc: de arriba de la imagen (sin pad) a la línea base

def layout(lines, where):
    """devuelve lista de (img, x, y, t) en coordenadas del cuadro + bbox de las letras"""
    PITCH = 94
    base0 = 364 if where == TOP else (1270 if len(lines) > 1 else 1318)
    if where == TOP and len(lines) == 3: base0 = 364
    items = []; bbox = [W, H, 0, 0]
    for k, ln in enumerate(lines):
        ws = [(word_img(t, c), t, c, at) for t, c, at in ln]
        gap = 26
        total = sum(im.size[0] - 2 * pad for (im, pad, asc), *_ in ws) + gap * (len(ws) - 1)
        sc = min(1.0, 720 / total)
        x = W / 2 - total * sc / 2; base = base0 + k * PITCH
        for (im, pad, asc), t, c, at in ws:
            if sc < 1: im = im.resize((int(im.size[0] * sc), int(im.size[1] * sc)), Image.LANCZOS); pad *= sc; asc *= sc
            px, py = x - pad, base - asc - pad
            items.append((im, px, py, at))
            g = np.asarray(im.split()[3]) > 200
            ys, xs = np.where(g)
            if len(xs): bbox = [min(bbox[0], px + xs.min()), min(bbox[1], py + ys.min()), max(bbox[2], px + xs.max()), max(bbox[3], py + ys.max())]
            x += (im.size[0] - 2 * pad) + gap * sc
    return items, bbox

blocks = []
for lines, where in BL:
    ls = [[(tok.rsplit("/", 1)[0], tok.rsplit("/", 1)[1], find(tok.rsplit("/", 1)[0])) for tok in ln.split()] for ln in lines]
    blocks.append([ls, where])
for k, (ls, where) in enumerate(blocks):
    st = ls[0][0][2]; en = (blocks[k + 1][0][0][0][2] - 0.06) if k + 1 < len(blocks) else DUR
    blocks[k] = (st, en, ls, where)

# ---------------- eventos visuales (tiempos del video crudo) ----------------
BG = [  # fondos detrás de la persona: (archivo, inicio, fin, (y0, y1) desvanecido, zoom)
    ("edificio.png", 1.48, 4.42, (820, 1100), 0.05), ("dinero_foto.png", 12.74, 13.56, (520, 760), 0.04),
    ("dash_recibos.png", 36.42, 36.94, (768, 769), 0.0), ("dash_pagos.png", 36.94, 38.48, (694, 695), 0.0),
    ("dash_proveedores.png", 38.48, 39.95, (671, 672), 0.0), ("edificio.png", 56.60, 59.60, (820, 1100), 0.05)]
CARDS = [(31.26, 31.84), (52.88, 53.36)]           # logo ARCA detrás de la cabeza
FULL = [("broll_dinero.mp4", 8.98, 9.88), ("app_finanzas.mp4", 31.84, 34.52), ("app_recibos.mp4", 41.84, 43.57),
        ("app_chat.mp4", 45.52, 47.74)]
FLASH = [1.48, 39.95, 56.60]                       # destello blanco como en la referencia
HOLA = (35.96, 59.86)                              # holaarca.com abajo; desde 59.86 arriba
PHONE = 64.02

# los subtítulos arriba no se dibujan mientras hay pantalla completa de la app, logo ARCA o paneles arriba
HIDE = [(a, b) for f, a, b in FULL if f.startswith("app")] + CARDS + [(36.42, 39.95)]
for k, (st, en, ls, where) in enumerate(blocks):
    if where != TOP: continue
    for a, b in HIDE:
        if a <= st < b: st = b                 # empieza tapado: aparece cuando vuelve el video
        if st < a < en: en = a                 # lo tapa algo después: el bloque termina ahí (no reaparece)
    blocks[k] = (st, en, ls, where)
plates = {}
for f, *_ in BG:
    if f not in plates: plates[f] = np.asarray(Image.open(f"{P}/img/{f}").convert("RGB")).astype(np.float32)
card = Image.open(f"{P}/img/arca_card.png").convert("RGBA")

def ease(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3

def rendered_blocks():
    out = []
    for st, en, ls, where in blocks:
        items, bb = layout(ls, where); out.append((st, en, items, bb, where))
    return out
RB = rendered_blocks()
chest = []
for w_, a, b in CHEST:
    im, pad, asc = word_img(w_, "h", size=128)
    if im.size[0] - 2 * pad > 760: s = 760 / (im.size[0] - 2 * pad); im = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.LANCZOS); pad *= s; asc *= s
    chest.append((im, W / 2 - (im.size[0] - 2 * pad) / 2 - pad, 1300 - asc - pad, a, b))
hola_im, hola_pad, hola_asc = word_img("holaarca.com", "h", color=WHITE, size=60)
ph_im, ph_pad, ph_asc = word_img("+51 907 810 819", "h", color=NAVY, size=104)
if ph_im.size[0] - 2 * ph_pad > 760:
    s = 760 / (ph_im.size[0] - 2 * ph_pad); ph_im = ph_im.resize((int(ph_im.size[0] * s), int(ph_im.size[1] * s)), Image.LANCZOS); ph_pad *= s; ph_asc *= s

# zona segura: nada arriba de y=245, nada fuera de x 160..920, abajo hasta 1425
for st, en, items, bb, where in RB:
    assert bb[1] >= 245 and bb[0] >= 160 and bb[2] <= 920 and bb[3] <= 1425, ("fuera de zona segura", st, bb)

def hidden(t, where):
    if where != TOP: return False
    return any(a - 0.02 <= t < b for a, b in HIDE)

def text_layer(t):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); used = False
    for st, en, items, bb, where in RB:
        if not (st <= t < en) or hidden(t, where): continue
        k_out = min(1, (en - t) / 0.10)
        for im, px, py, at in items:
            at = max(at, st)
            # una palabra oculta por la app/logo aparece cuando vuelve el video
            if t < at: continue
            k = ease((t - at) / 0.14); a = k * k_out
            if a <= 0: continue
            s = 1.12 - 0.12 * k
            w2, h2 = int(im.size[0] * s), int(im.size[1] * s)
            li = im.resize((w2, h2), Image.BILINEAR) if s != 1 else im.copy()
            if a < 1: li.putalpha(li.split()[3].point(lambda v: int(v * a)))
            lay.alpha_composite(li, (int(px - (w2 - im.size[0]) / 2), int(py - (h2 - im.size[1]) / 2))); used = True
    for im, px, py, a0, b0 in chest:
        if a0 <= t < b0:
            k = ease((t - a0) / 0.14); s = 1.15 - 0.15 * k
            w2, h2 = int(im.size[0] * s), int(im.size[1] * s); li = im.resize((w2, h2), Image.BILINEAR)
            li.putalpha(li.split()[3].point(lambda v: int(v * k)))
            lay.alpha_composite(li, (int(px - (w2 - im.size[0]) / 2), int(py - (h2 - im.size[1]) / 2))); used = True
    if t >= HOLA[0] and not any(a <= t < b for f, a, b in FULL if f.startswith("app")):
        k_in = ease((t - HOLA[0]) / 0.2)
        mv = ease((t - HOLA[1]) / 0.3)            # sube arriba al final
        yc = 1392 + (380 - 1392) * mv
        x = W / 2 - (hola_im.size[0] - 2 * hola_pad) / 2 - hola_pad; y = yc - hola_asc * 0.5 - hola_pad - 18
        li = hola_im.copy(); li.putalpha(li.split()[3].point(lambda v: int(v * k_in)))
        lay.alpha_composite(li, (int(x), int(y))); used = True
    if t >= PHONE:
        k = ease((t - PHONE) / 0.18); s = 1.15 - 0.15 * k
        w2, h2 = int(ph_im.size[0] * s), int(ph_im.size[1] * s); li = ph_im.resize((w2, h2), Image.BILINEAR)
        li.putalpha(li.split()[3].point(lambda v: int(v * k)))
        x = W / 2 - w2 / 2; y = 500 - ph_asc * s * 0.5 - ph_pad * s - 25
        lay.alpha_composite(li, (int(x), int(y))); used = True
    return lay if used else None

caps = {}
def full_frame(t):
    for f, a, b in FULL:
        if a <= t < b:
            if f not in caps: caps[f] = [cv2.VideoCapture(f"{P}/img/{f}"), None]
            cap = caps[f]; n = int(round((t - a) * FPS))
            while cap[1] is None or cap[1][0] < n:
                ok, fr = cap[0].read()
                if not ok: break
                cap[1] = (cap[1][0] + 1 if cap[1] else 0, cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
            return cap[1][1].astype(np.float32)
    return None

def behind(t):
    """capa (rgb, alpha) que va detrás de la persona, o None"""
    rgb = None; al = None
    for f, a, b, (y0, y1), z in BG:
        if a <= t < b:
            k = min(1, (t - a) / 0.25, (b - t) / 0.25) if y1 - y0 > 2 else 1.0
            img = plates[f]
            if z:
                s = 1 + z * (t - a) / (b - a); M = cv2.getRotationMatrix2D((W / 2, 300), 0, s)
                img = cv2.warpAffine(img, M, (W, H), borderMode=cv2.BORDER_REFLECT)
            ys = np.arange(H, dtype=np.float32)
            col = np.clip((y1 - ys) / max(1, y1 - y0), 0, 1)[:, None] * k
            rgb, al = img, np.repeat(col, W, 1)
    for a, b in CARDS:
        if a <= t < b:
            k = ease((t - a) / 0.16) * min(1, (b - t) / 0.1); s = 0.88 + 0.12 * k
            c = card.resize((int(card.size[0] * s), int(card.size[1] * s)), Image.LANCZOS)
            lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            lay.alpha_composite(c, (int(540 - c.size[0] / 2), int(481 - c.size[1] / 2)))
            arr = np.asarray(lay).astype(np.float32); ca = arr[..., 3] / 255 * k
            if rgb is None: rgb, al = arr[..., :3], ca
            else: rgb = rgb * (1 - ca[..., None]) + arr[..., :3] * ca[..., None]; al = np.maximum(al, ca)
    return None if rgb is None else (rgb, al)

def flash(t):
    v = 0.0
    for f in FLASH:
        d = t - f
        if -0.08 <= d < 0: v = max(v, 0.55 * (1 + d / 0.08))
        elif 0 <= d < 0.3: v = max(v, 0.55 * (1 - d / 0.3))
    return v

def main():
    m = Matter()
    N = int(round(DUR * FPS))
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", RAW, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
                            "-i", "-", "-i", RAW, "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "16", "-preset", "medium",
                            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{P}/cuerpo.mp4"], stdin=subprocess.PIPE)
    for i in range(N + 5):
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        t = i / FPS
        fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32)
        ff = full_frame(t)
        if ff is not None: out = ff
        else:
            bh = behind(t)
            if bh is not None:
                pa = m(fr.astype(np.uint8))[..., None]
                comp = fr * (1 - bh[1][..., None]) + bh[0] * bh[1][..., None]
                out = fr * pa + comp * (1 - pa)
            else: out = fr
        v = flash(t)
        if v: out = out * (1 - v) + 255 * v
        img = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
        tl = text_layer(t)
        if tl is not None: img = Image.alpha_composite(img.convert("RGBA"), tl).convert("RGB")
        enc.stdin.write(img.tobytes())
        if i % 150 == 0: print(f"{t:5.1f}s", flush=True)
    enc.stdin.close(); enc.wait(); dec.stdout.close(); dec.wait()
    # cierre de ARCA (de la referencia) después del video, en silencio
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{P}/img/cierre.mp4", "-f", "lavfi", "-t", "3.905",
                    "-i", "anullsrc=r=48000:cl=stereo", "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-crf", "16",
                    "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-shortest", f"{P}/cierre_s.mp4"], check=True)
    ar = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=sample_rate", "-of", "csv=p=0",
                         f"{P}/cuerpo.mp4"], capture_output=True, text=True).stdout.strip()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{P}/cuerpo.mp4", "-i", f"{P}/cierre_s.mp4", "-filter_complex",
                    f"[1:a]aresample={ar}[a1];[0:v][0:a][1:v][a1]concat=n=2:v=1:a=1[v][a]", "-map", "[v]", "-map", "[a]",
                    "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", f"{P}/v.mp4"], check=True)
    print("listo v.mp4")

if __name__ == "__main__":
    if "--check" in sys.argv:
        for st, en, items, bb, where in RB: print(f"{st:6.2f}-{en:6.2f} {where} bbox={[int(v) for v in bb]}")
        for t in [float(x) for x in sys.argv[2:]]:
            fr = np.zeros((H, W, 3), np.float32) + 120
            img = Image.fromarray(fr.astype(np.uint8)); tl = text_layer(t)
            if tl is not None: img = Image.alpha_composite(img.convert("RGBA"), tl).convert("RGB")
            img.save(f"/tmp/claude-0/s/340374164434/scratchpad/ref/t_{t}.png")
    else:
        main()
