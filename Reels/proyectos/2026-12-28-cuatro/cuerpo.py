raw = [(A.lines(s), lr) for s, lr in BL]; out = []
for k, (ls, lr) in enumerate(raw):
    st = ls[0][0][2]; en = (raw[k + 1][0][0][0][2] - 0.06) if k + 1 < len(raw) else FIN
    arriba = any(a - 0.05 <= st < b for _, a, b in FONDOS)
    if arriba: assert any(a - 0.05 <= st and en <= b + 0.1 for _, a, b in FONDOS), ("bloque arriba sin imagen", st, en)
    assert not (arriba and UNO["start"] < en and st < UNO["end"]), ("arriba durante 1 behind", st)
    b = {"start": round(st, 2), "end": round(en, 2), "size": 135, "lines": ls,
         "safe": TOP if arriba else LOW, "y": (TOP[1] + TOP[3]) // 2 if arriba else 1290}
    if lr: b["enter"] = "lr"
    out.append(b)
json.dump({"blocks": out}, open(f"{P}/bere{V}.json", "w"), indent=1, ensure_ascii=False)
for b in out: print(f"{b['start']:5.2f}-{b['end']:5.2f}", "ARRIBA" if b["safe"] == TOP else "abajo ", b.get("enter", "  "),
                    " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
bgs = []
for i, (n, a, z) in enumerate(FONDOS):
    im = np.asarray(Image.open(f"{P}/img/{n}.jpg").convert("RGB")).astype(np.float32); h = im.shape[0]; y = np.arange(h) / h
    k = np.where(y < 0.5, 0.45, np.where(y < 0.75, 0.45 + 0.55 * (y - 0.5) / 0.25, 1.0))[:, None, None]
    Image.fromarray((im * k).clip(0, 255).astype(np.uint8)).save(f"{P}/img/{n}_osc.jpg", quality=95)
    N = int((z - a + 0.6) * 30)
    os.system(f"ffmpeg -v error -y -loop 1 -i {P}/img/{n}_osc.jpg -vf \"scale=2160:2160,zoompan=z='1+0.07*on/{N}':x='iw/2-(iw/zoom/2)':"
              f"y='ih/2-(ih/zoom/2)':d=1:s=1080x1080:fps=30,eq=saturation=0.92,gblur=sigma=1.2,pad=1080:1920:0:0,format=yuv420p\" "
              f"-frames:v {N} -c:v libx264 -crf 16 {P}/img/bg{V}_{i}.mp4")
    bgs.append({"video": f"img/bg{V}_{i}.mp4", "start": a, "end": z, "fade": 0.3, "fade_y": [820, 1100]})
json.dump({"overlays": [UNO], "backgrounds": bgs, **({"matte_min_y": MMY} if "MMY" in globals() else {})}, open(f"{P}/fondos{V}.json", "w"), indent=1)
