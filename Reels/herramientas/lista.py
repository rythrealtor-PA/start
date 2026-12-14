#!/usr/bin/env python3
"""Lista numerada arriba (enumeración de lo que dice: "1. Closing disclosure", "2. …", "3. …").
Cada punto entra deslizándose desde la izquierda cuando lo dice y se queda; el punto nuevo queda resaltado
y los anteriores se atenúan un poco. Todo dentro de la zona segura de Reels/TikTok (x 150–910, y ≥ 250).

Uso: python3 lista.py --input in.mp4 --spec lista.json --output out.mp4
lista.json: {"x": 150, "y": 290, "dy": 104, "end": 21.5, "size": 50, "badge": "#E8B04B",
             "items": [{"t": "Closing disclosure", "at": 6.78}, ...]}
"""
import argparse, json, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 1080, 1920
F_TXT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"; F_NUM = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
IN_D, OUT_D, SLIDE = 0.35, 0.25, 70


def hex2rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def ease_out(x): return 1 - (1 - x) ** 3


def card(n, text, size, badge, maxw):
    f = ImageFont.truetype(F_TXT, size)
    while f.getlength(text) > maxw - size * 2.6 and size > 30: size -= 2; f = ImageFont.truetype(F_TXT, size)
    fn = ImageFont.truetype(F_NUM, int(size * 0.9)); h = int(size * 1.75); r = h // 2 - 8
    w = int(h + size * 0.45 + f.getlength(text) + size * 0.8); pad = 30
    im = Image.new("RGBA", (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle((pad, pad + 8, pad + w, pad + h + 8), h // 2, fill=110)
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(m.filter(ImageFilter.GaussianBlur(14))); im.alpha_composite(sh)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle((pad, pad, pad + w, pad + h), h // 2, fill=(255, 255, 255, 250))
    cx, cy = pad + h // 2, pad + h // 2
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(22, 22, 22, 255))
    d.text((cx, cy + 1), str(n), font=fn, fill=hex2rgb(badge) + (255,), anchor="mm")
    d.text((pad + h + size * 0.3, cy + 1), text, font=f, fill=(22, 22, 22, 255), anchor="lm")
    return im, pad


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--input", required=True); ap.add_argument("--spec", required=True)
    ap.add_argument("--output", required=True); ap.add_argument("--crf", default="16"); a = ap.parse_args()
    sp = json.load(open(a.spec)); x0, y0, dy, end = sp.get("x", 150), sp.get("y", 290), sp.get("dy", 104), sp["end"]
    maxw = sp.get("max_w", 760)
    items = []
    for k, it in enumerate(sp["items"]):
        im, pad = card(it.get("n", k + 1), it["t"], sp.get("size", 50), sp.get("badge", "#E8B04B"), maxw)
        assert x0 + im.size[0] - 2 * pad <= x0 + maxw, "tarjeta más ancha que la zona segura"
        items.append(dict(im=im, pad=pad, at=it["at"], y=y0 + k * dy))
    assert y0 >= 250 and x0 >= 140
    def overlay(t):
        if t < items[0]["at"] or t > end: return None
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); k_out = min(1.0, max(0.0, (end - t) / OUT_D))
        last = max(i for i, it in enumerate(items) if t >= it["at"])
        for i, it in enumerate(items):
            if t < it["at"]: continue
            k = ease_out(min(1.0, (t - it["at"]) / IN_D)); a = k * k_out * (1.0 if i == last else 0.82)
            im = it["im"]
            if i == last and t - it["at"] < 0.5:   # el punto nuevo "late" un poco al entrar
                s = 1 + 0.06 * max(0.0, 1 - abs((t - it["at"]) - 0.3) / 0.2)
                if s > 1.001: im = im.resize((int(im.size[0] * s), int(im.size[1] * s)), Image.BICUBIC)
            if a < 1: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: int(v * a)))
            ox = x0 - it["pad"] - SLIDE * (1 - k); oy = it["y"] - it["pad"] - (im.size[1] - it["im"].size[1]) / 2
            lay.alpha_composite(im, (int(ox), int(oy)))
        return lay
    info = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate",
                                    "-of", "csv=p=0", a.input], text=True).strip(); n_, d_ = info.split("/"); fps = float(n_) / float(d_)
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", a.input, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(fps), "-i", "-",
                            "-i", a.input, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "slow", "-crf", a.crf,
                            "-pix_fmt", "yuv420p", "-c:a", "copy", "-shortest", a.output], stdin=subprocess.PIPE)
    i = 0
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        lay = overlay(i / fps); i += 1
        if lay is None: enc.stdin.write(buf); continue
        fr = Image.frombuffer("RGB", (W, H), buf, "raw", "RGB", 0, 1).convert("RGBA"); fr.alpha_composite(lay)
        enc.stdin.write(fr.convert("RGB").tobytes())
    enc.stdin.close(); enc.wait(); print("Listo:", a.output)


if __name__ == "__main__": main()
