#!/usr/bin/env python3
"""Talking-head reel: animated captions (white + big yellow keywords, soft shadow, words pop in as spoken), punch-in zooms,
a few full-screen B-roll images with a slow zoom, whoosh SFX, loudness -14 LUFS.

Usage: python3 talking_reel.py config.json
config = {
  "video": "v1_corte.mp4", "words": "palabras_corte.json", "out": "final.mp4",
  "fontsdir": ".../marca/fuentes", "sfx": ".../sfx",
  "keywords": ["por escrito", "27157"],
  "broll": [{"img": "c1.jpg", "start": 4.5, "end": 7.1, "mode": "cover|blur|contain", "fx": 0.5, "fy": 0.5,
             "box": [x, y, w, h] (optional crop in source px)},
            {"video": "clip.mp4", "clip_start": 0.8, "start": 3.0, "end": 5.1, "fx": 0.52, "dark": 0.15}],
  "face": [0.5, 0.41], "zoom": 1.14
}
"""
import json, re, subprocess, sys, unicodedata, tempfile, os
from pathlib import Path
from PIL import Image, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
YELLOW = "&H38C2F3&"          # #F3C238 golden yellow (ASS BGR)
BASE_FS, KW_FS = 75, 100      # real glyph em-size in px (white words / yellow keywords), measured on the reference
ASS_K = 1 / 0.6398            # libass \fs is the font cell height: em = fs * 0.6398 for Montserrat
DESC_K = 0.29                 # libass bottom of box -> baseline = 0.29 * fs
CAP_TOP = 1195                # cap-top of the first caption line (chest, below the chin)
MAX_W = 900                   # max width of a line that has a yellow keyword
MAX_W_WHITE = 680             # white-only lines stay shorter, like the reference
MAX_LINES = 3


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
        w["kw"] = False; w["kwid"] = None
    gid = 0
    for ph in sorted(phrases, key=lambda x: -len(x.split())):
        p = [norm(x) for x in ph.split()]
        for i in range(len(toks) - len(p) + 1):
            if toks[i:i + len(p)] == p and not any(words[j]["kw"] for j in range(i, i + len(p))):
                gid += 1
                for j in range(i, i + len(p)):
                    words[j]["kw"] = True; words[j]["kwid"] = gid


def disp(w):
    t = re.sub(r"[.,;:]+$", "", w["w"])
    return t.upper() if w["kw"] else t


class Measure:
    def __init__(self, fontsdir):
        self.reg = ImageFont.truetype(str(Path(fontsdir) / "Montserrat-ExtraBold.ttf"), BASE_FS)
        self.kw = ImageFont.truetype(str(Path(fontsdir) / "Montserrat-Black.ttf"), KW_FS)
        self.space = self.reg.getlength(" ")
        self.desc = {False: self.reg.getmetrics()[1], True: self.kw.getmetrics()[1]}

    def line(self, ws):
        return sum((self.kw if w["kw"] else self.reg).getlength(disp(w)) for w in ws) + self.space * (len(ws) - 1)


def lim_of(l):
    return MAX_W if any(w["kw"] for w in l) else MAX_W_WHITE


def layout(ws, m, with_cost=False):
    """Best split of a phrase into <= MAX_LINES centred lines (None if it does not fit).
    with_cost=True returns (lines, cost, bad) where bad counts avoidable keyword splits and orphans."""
    n = len(ws)
    best = [None, 1e18, 0]

    def rec(i, lines):
        if i == n:
            widths = [m.line(l) for l in lines]
            top = max(widths)
            cost = sum((top - w) ** 2 for w in widths) * 0.3 + 30000 * (len(lines) - 1)
            bad = 0
            for a, b2 in zip(lines, lines[1:]):
                if a[-1].get("grp") is not None and a[-1].get("grp") == b2[0].get("grp"):
                    cost += 1e9
                k = a[-1]["kwid"]
                if k and k == b2[0]["kwid"]:
                    whole = [w for w in ws if w["kwid"] == k]
                    if m.line(whole) <= MAX_W:      # it could have stayed on one line
                        cost += 60000; bad += 1
            for l in lines:
                if len(l) == 1 and len(disp(l[0])) <= (2 if l[0]["kw"] else 3):
                    cost += 80000; bad += 1
            for wd, l in zip(widths, lines):
                lim = lim_of(l)
                if wd > lim:
                    cost += 400 * (wd - lim)     # allowed slightly wider, then scaled down to fit
            if cost < best[1]:
                best[:] = [lines, cost, bad]
            return
        if len(lines) == MAX_LINES:
            return
        for j in range(i + 1, n + 1):
            seg = ws[i:j]
            if m.line(seg) > MAX_W * 1.1 and j - i > 1:
                break
            if m.line(seg) > lim_of(seg) * 1.1 and j - i > 1:
                continue
            rec(j, lines + [seg])

    rec(0, [])
    return tuple(best) if with_cost else best[0]


def units(words):
    """Group words that must stay together: split tokens ("copia y") and keyword phrases."""
    out, i = [], 0
    while i < len(words):
        w = words[i]; j = i + 1
        if w["kwid"]:
            while j < len(words) and words[j]["kwid"] == w["kwid"]:
                j += 1
        while j < len(words) and words[j].get("grp") is not None and words[j]["grp"] == words[j - 1].get("grp"):
            j += 1
        out.append(words[i:j]); i = j
    return out


def chunks(words, m, max_words=8, max_gap=0.42, max_dur=3.3, why=None):
    out, cur = [], []
    why = [] if why is None else why
    for u in units(words):
        if cur:
            last = cur[-1]["w"]
            gap = u[0]["start"] - cur[-1]["end"]
            brk = (re.search(r"[.?!]$", last) or (re.search(r"[,;:]$", last) and len(cur) >= 2)
                   or gap > max_gap or len(cur) + len(u) > max_words
                   or u[-1]["end"] - cur[0]["start"] > max_dur)
            if not brk:
                lc, cc, bc = layout(cur + u, m, True)
                l0, c0, b0 = layout(cur, m, True)
                # stop adding words when the phrase no longer fits or would split a keyword / leave an orphan
                brk = lc is None or (len(cur) >= 3 and bc > b0)
            if brk:
                why.append((cur[0]["start"], "punct" if re.search(r"[.?!,;:]$", last) else "gap" if gap > max_gap else
                            "words" if len(cur) + len(u) > max_words else "dur" if u[-1]["end"] - cur[0]["start"] > max_dur else "layout"))
                out.append(cur); cur = []
        cur = cur + u
    if cur:
        out.append(cur)
    # merge a lonely short word into its neighbour when it is the same breath and still fits
    i = 0
    while i < len(out):
        c = out[i]
        short = len(c) == 1 and not c[0]["kw"] and len(disp(c[0])) <= 9
        if short and i > 0 and not re.search(r"[.?!]$", out[i - 1][-1]["w"]) \
                and c[0]["start"] - out[i - 1][-1]["end"] < 0.35 and layout(out[i - 1] + c, m) is not None:
            out[i - 1] = out[i - 1] + c; out.pop(i); continue
        if short and i > 0 and not re.search(r"[.?!,;:]$", out[i - 1][-1]["w"]) \
                and c[0]["start"] - out[i - 1][-1]["end"] < 0.35:
            moved = False
            for k in (1, 2):   # hand over the last word(s) of the previous phrase to keep company
                prev = out[i - 1]
                if len(prev) - k < 2:
                    break
                a, b2 = prev[:-k], prev[-k:]
                cut_ok = not ((a[-1]["kwid"] and a[-1]["kwid"] == b2[0]["kwid"]) or
                              (a[-1].get("grp") is not None and a[-1].get("grp") == b2[0].get("grp")))
                if cut_ok and layout(a, m) is not None and layout(b2 + c, m) is not None:
                    out[i - 1] = a; out[i] = b2 + c; moved = True; break
            if moved:
                i += 1; continue
        if short and i + 1 < len(out) and not re.search(r"[.?!]$", c[-1]["w"]) \
                and out[i + 1][0]["start"] - c[-1]["end"] < 0.35 and layout(c + out[i + 1], m) is not None:
            out[i + 1] = c + out[i + 1]; out.pop(i); continue
        i += 1
    return out


def ts(t):
    t = max(0.0, t)
    return f"{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}"


def esc(t):
    return t.replace("{", "(").replace("}", ")")


def build_ass(words, fontsdir, out_path, hide_ranges=()):
    """Reference look (white + big yellow keywords, soft shadow) with each word popping in as it is spoken."""
    m = Measure(fontsdir)
    sp = {False: m.reg.getlength(" "), True: m.kw.getlength(" ")}
    chs = chunks(words, m)
    events = []
    for ci, ch in enumerate(chs):
        lines = layout(ch, m) or [ch]
        pstart = max(0.0, ch[0]["start"] - 0.08)
        nxt = chs[ci + 1][0]["start"] - 0.08 if ci + 1 < len(chs) else None
        end = ch[-1]["end"] + 0.3
        if nxt is not None and nxt - ch[-1]["end"] < 0.6:
            end = nxt
        elif nxt is not None:
            end = min(end, nxt)
        base = None
        prev_em = None
        for l in lines:
            em_line = KW_FS if any(w["kw"] for w in l) else BASE_FS
            base = CAP_TOP + 0.72 * em_line if base is None else base + 0.70 * em_line + 0.27 * prev_em + 10
            prev_em = em_line
            adv = [(m.kw if w["kw"] else m.reg).getlength(disp(w)) for w in l]
            gaps = [max(sp[l[i]["kw"]], sp[l[i + 1]["kw"]]) for i in range(len(l) - 1)]
            width = sum(adv) + sum(gaps)
            sc = min(1.0, lim_of(l) / width) if width > lim_of(l) else 1.0
            x = W / 2 - width * sc / 2
            for i, w in enumerate(l):
                em = KW_FS if w["kw"] else BASE_FS
                fs = round(em * ASS_K)
                cx = x + adv[i] * sc / 2
                x += adv[i] * sc + (gaps[i] * sc if i < len(gaps) else 0)
                y = base + DESC_K * fs * sc
                ws = pstart if w is ch[0] else max(pstart, w["start"] - 0.08)
                if end - ws < 0.04:
                    ws = end - 0.04
                S = round(100 * sc)
                font = "Montserrat Black" if w["kw"] else "Montserrat ExtraBold"
                col = YELLOW if w["kw"] else "&HFFFFFF&"
                if w["kw"]:   # keyword: bigger bounce with a little twist
                    anim = ("\\fscx%d\\fscy%d\\frz-6\\t(0,110,\\fscx%d\\fscy%d\\frz0)\\t(110,200,\\fscx%d\\fscy%d)"
                            % (S * 0.5, S * 0.5, S * 1.1, S * 1.1, S, S))
                    rise = 22
                else:         # normal word: quick pop
                    anim = ("\\fscx%d\\fscy%d\\t(0,80,\\fscx%d\\fscy%d)\\t(80,150,\\fscx%d\\fscy%d)"
                            % (S * 0.65, S * 0.65, S * 1.05, S * 1.05, S, S))
                    rise = 14
                txt = esc(disp(w))
                mv = "\\move(%.1f,%.1f,%.1f,%.1f,0,130)" % (cx, y + rise, cx, y)
                mvs = "\\move(%.1f,%.1f,%.1f,%.1f,0,130)" % (cx, y + rise + 6, cx, y + 6)
                shadow = ("{\\an2%s\\fn%s\\fs%d%s\\1c&H000000&\\3c&H000000&\\1a&HFF&\\3a&HFF&\\bord6\\shad0\\blur10"
                          "\\t(0,120,\\1a&H50&\\3a&H50&)\\fad(0,90)}%s" % (mvs, font, fs, anim, txt))
                front = ("{\\an2%s\\fn%s\\fs%d\\c%s%s\\1a&HFF&\\bord0\\shad0\\t(0,80,\\1a&H00&)\\fad(0,90)}%s"
                         % (mv, font, fs, col, anim, txt))
                events.append((0, ws, end, shadow))
                events.append((1, ws, end, front))
    header = f"""[Script Info]
ScriptType: v4.00+
PlayResX: {W}
PlayResY: {H}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,Montserrat ExtraBold,{round(BASE_FS * ASS_K)},&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,0,0,2,0,0,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    body = "\n".join(f"Dialogue: {ly},{ts(s0)},{ts(e0)},Cap,,0,0,0,,{t}" for ly, s0, e0, t in events)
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
        d = b["end"] - b["start"]; frames = round(d * FPS) + 2
        fades = (f"format=yuva420p,fade=t=in:st=0:d=0.12:alpha=1,fade=t=out:st={d - 0.12:.3f}:d=0.12:alpha=1,"
                 f"setpts=PTS-STARTPTS+{b['start']:.3f}/TB[br{i}]")
        if b.get("video"):   # video clip: vertical 9:16 crop centred on fx, slightly darkened
            inputs += ["-ss", f"{b.get('clip_start', 0):.3f}", "-t", f"{d + 0.2:.3f}", "-i", rp(b["video"])]
            k = 1 - b.get("dark", 0.15)
            fc.append(f"[{i + 1}:v]fps={FPS},crop=w='floor(ih*9/16/2)*2':h=ih:"
                      f"x='min(max(0,iw*{b.get('fx', 0.5)}-ow/2),iw-ow)':y=0,scale={W}:{H}:flags=lanczos,setsar=1,"
                      f"colorchannelmixer=rr={k:.3f}:gg={k:.3f}:bb={k:.3f}," + fades)
        else:
            p = prep_broll({**b, "img": rp(b["img"])}, tmp, i)
            inputs += ["-loop", "1", "-framerate", str(FPS), "-t", f"{d + 0.1:.3f}", "-i", p]
            zexpr = f"1+0.085*on/{frames}"
            fc.append(f"[{i + 1}:v]zoompan=z='{zexpr}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={W}x{H}:fps={FPS},"
                      + fades)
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
