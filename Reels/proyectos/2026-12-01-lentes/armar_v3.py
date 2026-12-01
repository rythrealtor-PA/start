"""Arma el reel JUST SOLD: Kling (B/N) -> foto congelada con texto en los lentes -> desenfoque/enfoque ->
drone de la casa que pasa de B/N a color por partes -> recorrido de la casa con transiciones."""
import subprocess, sys, math, os
import numpy as np
from PIL import Image, ImageFilter
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "herramientas"))
import lentes as L

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
KLING, FOTO, CASA = f"{R}/tomas/2026-12-01/kling_piercings.mp4", f"{R}/tomas/2026-12-01/frame_inicio_lentes_piercings.jpg", f"{R}/tomas/2026-12-01/casa.mp4"
OUT = sys.argv[1] if len(sys.argv) > 1 else "just_sold.mp4"
FPS, W, H = 30, 1080, 1920
# tiempos (s)
T_KLING = 3.0                       # video de Kling
T_ZOOM = 0.8                        # acercamiento a los lentes
T_TXT0, T_TXT = 3.6, 3.0            # texto: empieza y dura
# transición sin desenfoque: la cámara sube por encima de la cabeza hacia la casa de fondo,
# disolvencia a la misma casa en el drone (mismo tamaño y posición) y la cámara se aleja suave
T_UP0, T_UP1 = 6.6, 8.05            # subida de cámara en la foto
T_SWITCH, T_DIS1 = 7.9, 8.35        # disolvencia foto -> drone (el drone empieza en T_SWITCH)
T_BACK0, T_BACK1 = 8.15, 9.9        # el drone se aleja hasta verse completo
T_COLOR0, T_COLOR1 = 9.2, 10.2      # B/N -> color (rápido)
UP_Z, UP_C = 1.8, (558, 560)        # encuadre final: la cámara subió por encima de la cabeza (casa de fondo)
HOUSE_FOTO, HOUSE_LAYOUT = (650, 675), (585, 820)   # centro de la casa: en la foto / en el video horizontal
K0 = 2.28                           # escala inicial del drone para que su casa mida lo mismo que la de la foto
# casa_editada.mp4 = casa.mp4 desde 1.5 s hasta 30 s, con la primera toma (2.1 s) en cámara lenta (x0.65 -> 3.23 s)
CASA = os.path.join(os.path.dirname(os.path.abspath(__file__)), "casa_editada.mp4")
SLOW = 2.1 / 0.65
CASA_START, CASA_END = 0.0, SLOW + (30.0 - 3.6)
AUDIO = f"{R}/tomas/2026-12-01/casa.mp4"
T_END = T_SWITCH + (CASA_END - CASA_START)
CUTS = [SLOW + (c - 3.6) for c in [3.6, 9.04, 14.38, 17.12, 19.75, 21.02, 22.82, 24.99, 27.59]]   # cortes (tiempo de casa_editada)
FIT_RANGE = (0, 999)                # todo el video de la casa en horizontal + fondo desenfocado

def ease(x): x = min(1, max(0, x)); return 1 - (1 - x) ** 3
def smooth(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)

def cover(im, z=1.0, cx=None, cy=None):
    """Escala para cubrir 1080x1920 (con zoom z alrededor de cx,cy en coords de la imagen)."""
    s = max(W / im.size[0], H / im.size[1]) * z
    cx = im.size[0] / 2 if cx is None else cx; cy = im.size[1] / 2 if cy is None else cy
    cw, ch = W / s, H / s
    x0 = min(max(cx - cw / 2, 0), im.size[0] - cw); y0 = min(max(cy - ch / 2, 0), im.size[1] - ch)
    return im.resize((W, H), Image.LANCZOS, box=(x0, y0, x0 + cw, y0 + ch))

# ---------- fuentes ----------
raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", KLING, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])
kw, kh = 716, 1284
kling = np.frombuffer(raw, np.uint8).reshape(-1, kh, kw, 3)
foto = Image.open(FOTO).convert("RGB")
Lp = [(429, 713), (541, 713), (540, 750), (531, 781), (516, 795), (470, 798), (445, 792), (434, 772), (430, 740)]
Rp = [(580, 713), (700, 713), (699, 745), (692, 776), (678, 795), (625, 798), (600, 792), (589, 776), (582, 745)]
mask, (lx0, ly0, lx1, ly1) = L.poly_mask(foto, [Lp, Rp], 3)
lens_h = ly1 - ly0
strip = L.text_strip("JUST SOLD", lens_h * 0.55, False, "#FFFFFF")   # letras blancas
gcx, gcy = (lx0 + lx1) / 2, (ly0 + ly1) / 2           # centro de los lentes
mask_np = np.asarray(mask)

def foto_con_texto(t):
    im = foto
    p = (t - T_TXT0) / T_TXT
    if 0 < p < 1:
        x = (lx1 + 10) + ((lx0 - strip.size[0] - 10) - (lx1 + 10)) * p
        lay = Image.new("RGBA", foto.size, (0, 0, 0, 0))
        lay.alpha_composite(strip, (int(x), int(gcy + lens_h * 0.04 - strip.size[1] / 2)))
        lay.putalpha(Image.fromarray(np.minimum(np.asarray(lay.split()[3]), mask_np).astype(np.uint8)))
        im = foto.convert("RGBA"); im.alpha_composite(lay); im = im.convert("RGB")
    return im

# zoom de la foto: de encuadre completo a ~1.55x sobre los lentes, y luego muy lento
def foto_zoom(t):
    k = ease((t - T_KLING) / T_ZOOM)
    z = 1 + 0.95 * k + 0.06 * max(0, t - T_KLING - T_ZOOM) / 3
    cx = foto.size[0] / 2 + (gcx - foto.size[0] / 2) * k
    cy = foto.size[1] / 2 + (gcy - foto.size[1] / 2) * k
    return z, cx, cy

def foto_cam(t):
    """Cámara sobre la foto: zoom a los lentes y luego sube por encima de la cabeza hacia la casa."""
    z, cx, cy = foto_zoom(min(t, T_UP0))
    u = smooth((t - T_UP0) / (T_UP1 - T_UP0))
    return z + (UP_Z - z) * u, cx + (UP_C[0] - cx) * u, cy + (UP_C[1] - cy) * u

def foto_frame(t):
    z, cx, cy = foto_cam(t)
    return cover(foto_con_texto(t), z, cx, cy)

def foto_to_out(x, y):
    """Dónde cae un punto de la foto en pantalla con el encuadre final de la subida."""
    s = max(W / foto.size[0], H / foto.size[1]) * UP_Z
    return W / 2 + (x - UP_C[0]) * s, H / 2 + (y - UP_C[1]) * s

# ---------- casa ----------
dec = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", str(CASA_START), "-i", CASA, "-t", str(CASA_END - CASA_START + 0.5),
                        "-vf", "fps=30", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
CW, CH = 1920, 1080
def casa_frame():
    b = dec.stdout.read(CW * CH * 3)
    return None if len(b) < CW * CH * 3 else Image.frombuffer("RGB", (CW, CH), b, "raw", "RGB", 0, 1)

def vertical(im, tc):
    if FIT_RANGE[0] <= tc < FIT_RANGE[1]:   # video completo + fondo desenfocado
        bg = cover(im).filter(ImageFilter.GaussianBlur(28))
        bg = Image.blend(bg, Image.new("RGB", bg.size, (0, 0, 0)), 0.35)
        fg = im.resize((W, int(W * CH / CW)), Image.LANCZOS)
        bg.paste(fg, (0, (H - fg.size[1]) // 2 - 40)); return bg
    return cover(im)

def zoom_blur(im, k, inn):
    """Transición: zoom + desenfoque. k=0..1 (1 = máximo en el corte)."""
    if k <= 0: return im
    z = 1 + 0.18 * k * k
    out = cover(im, z) if True else im
    return out.filter(ImageFilter.GaussianBlur(14 * k))

# ruido para que el color aparezca "por partes"
rng = np.random.default_rng(7)
noise = Image.fromarray((rng.random((24, 14)) * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(40))
field = np.asarray(noise).astype(float); field = (field - field.min()) / (field.max() - field.min())
yy, xx = np.mgrid[0:H, 0:W]
field = 0.75 * field + 0.25 * (np.hypot((xx - W / 2) / W, (yy - H * 0.45) / H) / 0.7)   # empieza más cerca del centro

def gray(im):
    g = im.convert("L"); return Image.merge("RGB", (g, g, g))

# ---------- salida ----------
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                        "-ss", "0", "-t", f"{T_END:.3f}", "-i", AUDIO, "-map", "0:v", "-map", "1:a",
                        "-af", f"afade=t=in:d=0.6,afade=t=out:st={T_END - 1.2:.2f}:d=1.2,loudnorm=I=-14:TP=-1.5:LRA=11",
                        "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-maxrate", "8M", "-bufsize", "16M",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest", OUT], stdin=subprocess.PIPE)
n = int(min(T_END, float(os.environ.get("HASTA", T_END))) * FPS); casa_cache = None; drone_i = 0
for i in range(n):
    t = i / FPS
    if t < T_KLING:
        fr = cover(Image.fromarray(kling[min(int(t * 24), len(kling) - 1)]))
    elif t < T_SWITCH:
        fr = foto_frame(t)
    else:
        im = casa_frame()
        if im is None: im = casa_cache
        casa_cache = im
        tc = CASA_START + (t - T_SWITCH)
        fr = vertical(im, tc)
        # el drone empieza acercado, con la casa donde estaba en la foto, y se aleja suave
        u = smooth((t - T_BACK0) / (T_BACK1 - T_BACK0))
        if u < 1:
            k = K0 ** (1 - u)
            sx, sy = foto_to_out(*HOUSE_FOTO)
            ox, oy = sx + (HOUSE_LAYOUT[0] - sx) * u, sy + (HOUSE_LAYOUT[1] - sy) * u
            fr = cover(fr, k, HOUSE_LAYOUT[0] - (ox - W / 2) / k, HOUSE_LAYOUT[1] - (oy - H / 2) / k)
        # transiciones en los cortes
        for c in CUTS:
            d = tc - c
            if -0.18 <= d < 0: fr = zoom_blur(fr, smooth((d + 0.18) / 0.18), False)
            elif 0 <= d < 0.22: fr = zoom_blur(fr, 1 - smooth(d / 0.22), True)
        # B/N -> color por partes
        p = (t - T_COLOR0) / (T_COLOR1 - T_COLOR0)
        if p < 1:
            g = np.asarray(gray(fr)).astype(float); c_ = np.asarray(fr).astype(float)
            m = np.clip((p * 1.35 - field) / 0.18, 0, 1)[..., None] if p > 0 else np.zeros((H, W, 1))
            fr = Image.fromarray((g * (1 - m) + c_ * m).astype(np.uint8))
        if t < T_DIS1:          # disolvencia desde la foto
            fr = Image.blend(foto_frame(t), fr, smooth((t - T_SWITCH) / (T_DIS1 - T_SWITCH)))
        if t > T_END - 0.5:     # fundido a negro al final
            fr = Image.blend(fr, Image.new("RGB", fr.size, (0, 0, 0)), smooth((t - (T_END - 0.5)) / 0.5))
    enc.stdin.write(fr.tobytes())
    if i % 150 == 0: print(f"{t:5.1f}s", flush=True)
enc.stdin.close(); enc.wait(); dec.kill()
print("Listo:", OUT, f"{T_END:.2f}s")
