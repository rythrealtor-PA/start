"""Genera capas1.json (New Yorkers) y capas3.json (budget) con tamaños para Reels/TikTok."""
import json
GR = ["#6E1E3A", "#E36A3F"]
MAXW, TOP = 760, 240                     # ancho máximo del bloque y borde superior seguro
SER, HEV = 78, 165                       # tamaño de la frase serif y de la palabra grande

def W(t, ms=SER, color="#FFFFFF"): return {"t": t, "font": "serif", "color": color, "shadow": 0.85, "fit": True, "max_size": ms}
def H(t, ms=HEV, color="#161616", sh=0.28): return {"t": t, "font": "heavy", "color": color, "fit": True, "max_size": ms, "shadow": sh}
def T(s, e, a, b, ov=20, style="2-texto-grande", hb=HEV, hc="#161616", hs=0.28):
    return {"style": style, "start": s, "end": e, "overlap": ov, "min_top": TOP, "lines": [W(a), H(b, hb, hc, hs)]}
def S6(s, e, a, mid, c, y=420):
    return {"style": "6-palabra-del-medio", "start": s, "end": e, "front": True, "y": y, "gap": -45, "lines": [
        {"t": a, "font": "didone", "color": "#FFFFFF", "size": 120, "fit": True, "max_size": 120, "shadow": 0.6, "dx": -90},
        {"t": mid, "font": "didone", "gradient": GR, "size": 150, "fit": True, "max_size": 150, "opacity": 1.0, "shadow": 0.3, "dx": 0},
        {"t": c, "font": "didone", "color": "#FFFFFF", "size": 82, "fit": True, "max_size": 82, "shadow": 0.6, "dx": 70}]}

# ---------- video 3: budget ----------
v3 = [
 {"style": "4-hook-text", "start": 0.0, "end": 3.05, "overlap": 20, "min_top": TOP, "lines": [W("they told me their budget was"),
   {"count": 350, "fmt": "${}K BUDGET", "font": "heavy", "color": "#161616", "fit": True, "max_size": 150, "count_delay": 1.1, "count_time": 0.8}]},
 {"style": "4-hook-text", "start": 3.1, "end": 5.3, "overlap": 20, "min_top": TOP, "lines": [W("but the lender approved"),
   {"count": 200, "fmt": "${}K REAL BUDGET", "font": "heavy", "gradient": GR, "fit": True, "max_size": 150, "count_delay": 1.1, "count_time": 0.7, "shadow": 0.3}]},
 S6(5.36, 6.45, "Being", "ready", "to buy"),
 S6(6.5, 9.33, "being", "able", "to buy one."),
 {"style": "7-atras", "start": 9.4, "end": 11.75, "overlap": 90, "min_top": TOP, "gap": -100, "lines": [
   {"t": "your", "font": "sans_bold", "color": "#FFFFFF", "size": 72, "shadow": 0.5, "dx": -110},
   {"t": "budget", "font": "didone_italic", "gradient": GR, "size": 175, "opacity": 0.95, "shadow": 0.2}]},
 {"style": "7-adelante", "start": 9.6, "end": 11.75, "front": True, "y": 1200, "gap": -60, "lines": [
   {"t": "what you feel", "font": "sans_bold", "color": "#FFFFFF", "size": 60, "shadow": 0.6, "dx": -40},
   {"t": "comfortable paying", "font": "didone_italic", "color": "#FFFFFF", "size": 84, "fit": True, "max_size": 84, "shadow": 0.6, "dx": 20}]},
 T(11.9, 13.75, "your pre-approval is", "WHAT THE BANK SAYS"),
 T(17.75, 20.2, "before you fall in love,", "TALK TO A LENDER"),
 S6(20.3, 23.3, "one", "conversation", "saves your heart."),
 T(23.42, 25.72, "never been", "PRE-APPROVED?"),
 T(25.8, 28.45, "comment the word", '"READY"', hb=190),
]
json.dump({"max_width": MAXW, "overlays": v3}, open("capas3.json", "w"), indent=1)

# ---------- video 1: New Yorkers ----------
WH = dict(hc="#FFFFFF", hs=0.75)  # sobre los fondos de NYC / Jim Thorpe: palabra grande en blanco
v1 = [
 T(0.0, 1.85, "more", "NEW YORKERS", style="4-hook-text", **WH),
 T(1.9, 3.4, "are moving to the", "POCONOS", style="4-hook-text", **WH),
 dict(T(3.45, 5.45, "here are the top", "5 REASONS", style="4-hook-text", **WH)),
 T(5.5, 7.5, "number one is", "SPACE"),
 T(10.48, 11.25, "a whole house with a", "BACKYARD"),
 T(11.3, 13.75, "still 2 hours from", "NEW YORK"),
 T(13.8, 16.25, "close to your", "FAMILY & WORK"),
 T(17.4, 19.45, "the third reason", "REMOTE WORK"),
 T(23.6, 25.85, "close to the", "LAKES & TRAILS"),
 T(28.95, 30.7, "a private", "NEIGHBORHOOD"),
 T(30.76, 32.6, "reason number five", "PRIVACY"),
 T(32.64, 35.1, "you'll sleep", "BETTER"),
 S6(35.16, 37.6, "New Yorkers,", "which one", "will make you move?"),
]
bgs = [{"video": "../../broll/nyc-calle-1080.mp4", "start": 0.0, "end": 1.4, "fade_in": 0, "fade_out": 0.12},
       {"video": "../../broll/jim-thorpe-kenburns.mp4", "start": 1.28, "end": 5.47, "fade_in": 0.12, "fade_out": 0.25}]
json.dump({"max_width": MAXW, "backgrounds": bgs, "overlays": v1}, open("capas1.json", "w"), indent=1)
print("ok")
