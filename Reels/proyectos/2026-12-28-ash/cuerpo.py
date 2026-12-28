raw = [(A.lines(s), lr) for s, lr in BL]; out = []
for k, (ls, lr) in enumerate(raw):
    st = ls[0][0][2]; en = (raw[k + 1][0][0][0][2] - 0.06) if k + 1 < len(raw) else FIN
    arriba = PIZ is not None and PIZ[0] - 0.05 <= st < PIZ[1]
    assert not (arriba and UNO["start"] < en and st < UNO["end"]), ("arriba durante 1 behind", st)
    b = {"start": round(st, 2), "end": round(en, 2), "size": 120 if arriba else 135, "lines": ls,
         "safe": SUBA if arriba else LOW, "y": (SUBA[1] + SUBA[3]) // 2 if arriba else 1290}
    if lr: b["enter"] = "lr"
    out.append(b)
json.dump({"accent": "#3EE0C8", "shadow": 1.0, "titles": [TIT], "blocks": out}, open(f"{P}/bere{V}.json", "w"), indent=1, ensure_ascii=False)
json.dump({"overlays": [UNO], "backgrounds": []}, open(f"{P}/fondos{V}.json", "w"), indent=1)
for b in out: print(f"{b['start']:5.2f}-{b['end']:5.2f}", "ARRIBA" if b["safe"] == SUBA else "abajo ", b.get("enter", "  "),
                    " / ".join(" ".join(t for t, c, a in l) for l in b["lines"]))
