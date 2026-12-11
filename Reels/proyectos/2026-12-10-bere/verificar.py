"""Revisa TODOS los cuadros del overlay: las letras (alpha>40) nunca salen de la zona segura."""
import json, sys, os
sys.path.insert(0, "/home/user/start/Reels/herramientas")
import bere
spec = json.load(open(sys.argv[1])); safe = spec["safe"]
for b in spec["blocks"]:
    b["placed"] = bere.layout_block(b, safe); b["start"] = min(b["start"], min(p["at"] for p in b["placed"]))
fps = 50; bad = 0; X0 = Y0 = 9e9; X1 = Y1 = -1
for i in range(int(float(sys.argv[2] if len(sys.argv) > 2 else 35.8) * fps)):
    lay = bere.frame_overlay(i / fps, spec["blocks"], None)
    bb = lay.split()[3].point(lambda v: 255 if v > 40 else 0).getbbox()
    if not bb: continue
    X0, Y0, X1, Y1 = min(X0, bb[0]), min(Y0, bb[1]), max(X1, bb[2]), max(Y1, bb[3])
    if bb[0] < safe[0] or bb[1] < safe[1] or bb[2] > safe[2] or bb[3] > safe[3]: bad += 1; print("FUERA", i / fps, bb)
print("extremos de las letras en todo el video:", (X0, Y0, X1, Y1), "zona segura:", safe, "cuadros fuera:", bad)
