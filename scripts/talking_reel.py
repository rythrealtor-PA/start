#!/usr/bin/env python3
"""Talking-head reel: word-by-word captions (white + yellow keywords), punch-in zooms,
a few full-screen B-roll images with a slow zoom, whoosh SFX, loudness -14 LUFS.

Usage: python3 talking_reel.py config.json
config = {
  "video": "v1_corte.mp4", "words": "palabras_corte.json", "out": "final.mp4",
  "fontsdir": ".../marca/fuentes", "sfx": ".../sfx",
  "keywords": ["por escrito", "27157"],
  "broll": [{"img": "c1.jpg", "start": 4.5, "end": 7.1, "mode": "cover|blur|contain", "fx": 0.5, "fy": 0.5,
             "box": [x, y, w, h] (optional crop in source px)}],
  "face": [0.5, 0.41], "zoom": 1.14
}
"""
import json, re, subprocess, sys, unicodedata, tempfile, os
from pathlib import Path
from PIL import Image, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
YELLOW = "&H1FD2FF&"          # #FFD21F in ASS BGR
BASE_FS, KW_FS = 96, 104
CAP_Y = 1290
MAX_W = 950


def norm(t):
    t = unicodedata.normalize("NFKD", t.lower())
    return re.sub(r"[^\w]", "", "".join(c for c in t if not unicodedata.combining(c)))


def load_words(path):
    out = []
    for w in json.loads(Path(path).read_text())["words"]:
        t = w["w"].strip()
        if not t:
            continue
        parts = t.split(" ")  # "copia y" -> display words splitting the timing, kept in one chunk
        tot = sum(len(x) for x in parts) or 1
        t0, d = w["start"], w["end"] - w["start"]
        acc = 0
        for k, part in enumerate(parts):
            s0 = t0 + d * acc / tot
            acc += len(part)
            out.append({"w": part, "start": round(s0, 3), "end": round(t0 + d * acc / tot, 3),
                        "grp": len(out) - k, "gsize": len(parts)})
    return out


def mark_keywords(words, phrases):
    toks = [norm(w["w"]) for w in words]
    for w in words:
        w["kw"] = False
    for ph in phrases:
        p = [norm(x) for x in ph.split()]
        for i in range(len(toks) - len(p) + 1):
            if toks[i:i + len(p)] == p:
                for j in range(i, i + len(p)):
                    words[j]["kw"] = True


def chunks(words, max_words=4, max_chars=22, max_gap=0.45):
    out, cur = [], []
    for i, w in enumerate(words):
        if cur and cur[-1].get("grp") is not None and cur[-1].get("grp") == w.get("grp"):
            cur.append(w); continue  # never split a multi-word token
        if cur:
            gsz = w.get("gsize", 1)
            grp_words = words[i:i + gsz]
            gap = w["start"] - cur[-1]["end"]
            chars = sum(len(x["w"]) + 1 for x in cur) + sum(len(x["w"]) + 1 for x in grp_words) - 1
            if (len(cur) + gsz > max_words or re.search(r"[.,;:?!]$", cur[-1]["w"]) or gap > max_gap or chars > max_chars):
                out.append(cur); cur = []
        cur.append(w)
    if cur:
        out.append(cur)
    # avoid 1-word orphans glued to a sentence end: merge tiny trailing chunk into previous when same sentence
    return out


def disp(w):
    t = re.sub(r"[.,;:]+$", "", w["w"])
    return t.upper() if w["kw"] else t


class Measure:
    def __init__(self, fontsdir):
        self.reg = ImageFont.truetype(str(Path(fontsdir) / "Montserrat-ExtraBold.ttf"), BASE_FS)
        self.kw = ImageFont.truetype(str(Path(fontsdir) / "Montserrat-Black.ttf"), KW_FS)
        self.space = self.reg.getlength(" ")

    def line(self, ws):
        return sum((self.kw if w["kw"] else self.reg).getlength(disp(w)) for w in ws) + self.space * (len(ws) - 1)


def split_lines(ch, m):
    total = m.line(ch)
    if len(ch) == 1 or total <= 620:
        return [ch]
    best, bi = 1e9, 1
    for i in range(1, len(ch)):
        a, b = m.line(ch[:i]), m.line(ch[i:])
        score = max(a, b) + 0.15 * abs(a - b)
        if score < best:
            best, bi = score, i
    return [ch[:bi], ch[bi:]]


def ts(t):
    t = max(0.0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def build_ass(words, fontsdir, out_path, hide_ranges=()):
    m = Measure(fontsdir)
    chs = chunks(words)
    events = []
    for ci, ch in enumerate(chs):
        lines = split_lines(ch, m)
        widest = max(m.line(l) for l in lines)
        scale = min(1.0, MAX_W / widest) * 100
        start = ch[0]["start"]
        nxt = chs[ci + 1][0]["start"] if ci + 1 < len(chs) else None
        end = ch[-1]["end"] + 0.25
        if nxt is not None:
            end = min(end, nxt) if nxt - ch[-1]["end"] < 0.5 else end
        flat = [w for l in lines for w in l]
        for i, w in enumerate(flat):
            ws = start if i == 0 else w["start"]
            we = flat[i + 1]["start"] if i + 1 < len(flat) else end
            if we - ws < 0.02:
                continue
            parts, k = [], 0
            for li, l in enumerate(lines):
                seg = []
                for w2 in l:
                    tag = ""
                    if w2["kw"]:
                        tag += f"\\fnMontserrat Black\\fs{KW_FS}\\c{YELLOW}"
                    else:
                        tag += f"\\fnMontserrat ExtraBold\\fs{BASE_FS}\\c&HFFFFFF&"
                    if k > i:
                        tag += "\\alpha&HFF&"
                    else:
                        tag += "\\alpha&H00&"
                    if k == i:
                        tag += f"\\fscx{scale*1.16:.0f}\\fscy{scale*1.16:.0f}\\t(0,110,\\fscx{scale:.0f}\\fscy{scale:.0f})"
                    else:
                        tag += f"\\fscx{scale:.0f}\\fscy{scale:.0f}"
                    seg.append("{" + tag + "}" + disp(w2).replace("{", "(").replace("}", ")"))
                    k += 1
                parts.append(" ".join(seg))
            text = "{\\an5\\pos(%d,%d)}" % (W // 2, CAP_Y) + "\\N".join(parts)
            events.append((ws, we, text))
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat ExtraBold,{BASE_FS},&H00FFFFFF,&H00FFFFFF,&H50000000,&H78000000,0,0,0,0,100,100,0,0,1,4,6,5,60,60,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    body = "\n".join(f"Dialogue: 0,{ts(s)},{ts(e)},Cap,,0,0,0,,{{\\blur2}}{t}" for s, e, t in events)
    Path(out_path).write_text(header + body + "\n", encoding="utf-8")
    return len(chs)


def sentences(words):
    out, cur = [], []
    for w in words:
        cur.append(w)
        dur = cur[-1]["end"] - cur[0]["start"]
        if re.search(r"[.?!]$", w["w"]) or (re.search(r",$", w["w"]) and dur > 3.2):
            out.append((cur[0]["start"], cur[-1]["end"])); cur = []
    if cur:
        out.append((cur[0]["start"], cur[-1]["end"]))
    return out


def prep_broll(b, tmp, idx):
    src = Image.open(b["img"]).convert("RGB")
    if b.get("box"):
        x, y, w, h = b["box"]; src = src.crop((x, y, x + w, y + h))
    BW, BH = int(W * 1.2), int(H * 1.2)
    mode = b.get("mode", "cover")
    if mode == "cover":
        r = max(BW / src.width, BH / src.height)
        im = src.resize((round(src.width * r), round(src.height * r)), Image.LANCZOS)
        fx, fy = b.get("fx", 0.5), b.get("fy", 0.5)
        x0 = min(max(0, round(im.width * fx - BW / 2)), im.width - BW)
        y0 = min(max(0, round(im.height * fy - BH / 2)), im.height - BH)
        out = im.crop((x0, y0, x0 + BW, y0 + BH))
        out = Image.blend(out, Image.new("RGB", out.size, (0, 0, 0)), b.get("dark", 0.22))
    else:
        if mode == "blur":
            r = max(BW / src.width, BH / src.height)
            bg = src.resize((round(src.width * r), round(src.height * r)), Image.LANCZOS)
            bx, by = (bg.width - BW) // 2, (bg.height - BH) // 2
            bg = bg.crop((bx, by, bx + BW, by + BH)).filter(ImageFilter.GaussianBlur(40))
            bg = Image.blend(bg, Image.new("RGB", bg.size, (0, 0, 0)), 0.35)
        else:
            bg = Image.new("RGB", (BW, BH), b.get("bg", "#ffffff"))
        r = min(BW * 0.94 / src.width, BH * 0.6 / src.height)
        fg = src.resize((round(src.width * r), round(src.height * r)), Image.LANCZOS)
        bg.paste(fg, ((BW - fg.width) // 2, round(BH * b.get("fy", 0.42) - fg.height / 2)))
        out = bg
    p = os.path.join(tmp, f"b{idx}.png"); out.save(p)
    return p


def main():
    cfg = json.loads(Path(sys.argv[1]).read_text())
    base = Path(sys.argv[1]).parent
    rp = lambda p: str((base / p).resolve()) if not os.path.isabs(p) else p
    words = load_words(rp(cfg["words"]))
    mark_keywords(words, cfg.get("keywords", []))
    tmp = tempfile.mkdtemp()
    ass = rp(cfg.get("ass", "subs.ass"))
    n = build_ass(words, cfg["fontsdir"], ass)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                rp(cfg["video"])], capture_output=True, text=True).stdout)

    # punch-in zoom on every other sentence
    sents = sentences(words)
    zwins = []
    for k, (s, e) in enumerate(sents):
        if k % 2 == 1:
            ne = sents[k + 1][0] if k + 1 < len(sents) else dur
            zwins.append((s - 0.02, ne - 0.02))
    z = cfg.get("zoom", 1.14); fx, fy = cfg.get("face", [0.5, 0.41])
    ZW, ZH = round(W * z / 2) * 2, round(H * z / 2) * 2
    cx, cy = round((ZW - W) * fx), round((ZH - H) * fy)
    zen = "+".join(f"between(t,{a:.3f},{b:.3f})" for a, b in zwins) or "0"

    inputs = ["-i", rp(cfg["video"])]
    fc = [f"[0:v]fps={FPS},split=2[v0][v1]",
          f"[v1]scale={ZW}:{ZH}:flags=lanczos,crop={W}:{H}:{cx}:{cy}[vz]",
          f"[v0][vz]overlay=0:0:enable='{zen}'[b0]"]
    last = "b0"
    for i, b in enumerate(cfg.get("broll", [])):
        p = prep_broll({**b, "img": rp(b["img"])}, tmp, i)
        d = b["end"] - b["start"]; frames = round(d * FPS) + 2
        inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{d + 0.1:.3f}", "-i", p]
        zexpr = f"1+0.085*on/{frames}"
        fc.append(f"[{i + 1}:v]zoompan=z='{zexpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
                  f"format=yuva420p,fade=t=in:st=0:d=0.12:alpha=1,fade=t=out:st={d - 0.12:.3f}:d=0.12:alpha=1,"
                  f"setpts=PTS-STARTPTS+{b['start']:.3f}/TB[br{i}]")
        fc.append(f"[{last}][br{i}]overlay=0:0:eof_action=pass:enable='between(t,{b['start']:.3f},{b['end']:.3f})'[o{i}]")
        last = f"o{i}"
    fd = cfg["fontsdir"].replace(":", "\\:")
    fc.append(f"[{last}]ass='{ass}':fontsdir='{fd}',format=yuv420p[vout]")

    # audio: voice + whoosh at each B-roll in
    sfx = cfg.get("sfx")
    ai = len(cfg.get("broll", [])) + 1
    amix = ["[0:a]aresample=48000[a0]"]
    labels = ["[a0]"]
    for i, b in enumerate(cfg.get("broll", [])):
        name = "whoosh_lr" if i % 2 == 0 else "whoosh_rl"
        inputs += ["-i", os.path.join(sfx, f"{name}.wav")]
        ms = max(0, int((b["start"] - 0.22) * 1000))
        amix.append(f"[{ai}:a]aresample=48000,volume=0.32,adelay={ms}|{ms}[s{i}]")
        labels.append(f"[s{i}]"); ai += 1
    amix.append(f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]")
    fc += amix
    out = rp(cfg["out"])
    cmd = ["ffmpeg", "-y", "-v", "error", "-stats"] + inputs + ["-filter_complex", ";".join(fc), "-map", "[vout]",
           "-map", "[aout]", "-t", f"{dur:.3f}", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-r", str(FPS),
           "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out]
    subprocess.run(cmd, check=True)
    print(f"{n} caption phrases, {len(zwins)} zoom windows, {len(cfg.get('broll', []))} B-roll -> {out}")


if __name__ == "__main__":
    main()
