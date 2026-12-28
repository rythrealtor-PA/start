"""Maqueta de la pizarra (board explanation) del V1: oferta vs. tasación y la diferencia. PNG 1080x1920 con transparencia."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S = 2; W, H = 1080, 1920
BX, BY, BW, BH = 150, 470, 780, 900          # pizarra centrada, dentro de la zona segura (x 150-930, y 470-1370)
NAVY, TEAL, CORAL, INK2 = (20, 33, 61), (24, 178, 158), (255, 107, 91), (92, 102, 122)
FB = "/usr/share/fonts/opentype/inter/Inter-Black.otf"; FX = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
def P(v): return int(v * S)
def f(p, s): return ImageFont.truetype(p, P(s))
im = Image.new("RGBA", (P(W), P(H)), (0, 0, 0, 0))
m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rounded_rectangle((P(BX), P(BY + 14), P(BX + BW), P(BY + BH + 14)), P(46), fill=150)
sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sh.putalpha(m.filter(ImageFilter.GaussianBlur(P(22)))); im.alpha_composite(sh)
d = ImageDraw.Draw(im)
d.rounded_rectangle((P(BX), P(BY), P(BX + BW), P(BY + BH)), P(46), fill=(250, 248, 243, 250))
d.rounded_rectangle((P(BX), P(BY), P(BX + BW), P(BY + 16)), P(8), fill=TEAL + (255,))
x0, x1 = BX + 60, BX + BW - 60
def ctext(y, t, fo, col): w = d.textlength(t, font=fo); d.text(((P(W) - w) / 2, P(y)), t, font=fo, fill=col)
ctext(BY + 58, "APPRAISAL CAME IN LOW", f(FB, 52), NAVY)
def row(y, label, val, frac, col):
    d.text((P(x0), P(y)), label, font=f(FX, 34), fill=INK2)
    yb = y + 50; xe = x0 + (x1 - x0) * frac
    d.rounded_rectangle((P(x0), P(yb), P(xe), P(yb + 96)), P(22), fill=col + (255,))
    fo = f(FB, 54); w = d.textlength(val, font=fo); d.text((P(xe - 26) - w, P(yb + 16)), val, font=fo, fill=(255, 255, 255))
    return yb, xe
row(BY + 170, "YOUR OFFER", "$300,000", 1.0, NAVY)
yb, xe = row(BY + 350, "APPRAISAL", "$290,000", 0.8, TEAL)
for xx in range(int(xe + 12), int(x1), 26):          # hueco punteado = lo que falta
    d.rounded_rectangle((P(xx), P(yb), P(min(xx + 14, x1)), P(yb + 6)), P(3), fill=CORAL)
    d.rounded_rectangle((P(xx), P(yb + 90), P(min(xx + 14, x1)), P(yb + 96)), P(3), fill=CORAL)
d.rounded_rectangle((P(x1 - 6), P(yb), P(x1), P(yb + 96)), P(3), fill=CORAL)
gy = yb + 128; t = "GAP  $10,000"; fo = f(FB, 46); w = d.textlength(t, font=fo)
d.rounded_rectangle((P(x1) - w - P(44), P(gy), P(x1), P(gy + 74)), P(37), fill=CORAL + (255,))
d.text((P(x1) - w - P(22), P(gy + 10)), t, font=fo, fill=(255, 255, 255))
d.line((P(x0), P(BY + 690), P(x1), P(BY + 690)), fill=(222, 218, 210), width=P(4))
bx, by = x0 + 10, BY + 735                           # icono de banco
d.polygon([(P(bx), P(by + 34)), (P(bx + 55), P(by)), (P(bx + 110), P(by + 34))], fill=NAVY)
for k in range(4): d.rectangle((P(bx + 10 + k * 26), P(by + 42), P(bx + 22 + k * 26), P(by + 92)), fill=NAVY)
d.rectangle((P(bx), P(by + 96), P(bx + 110), P(by + 108)), fill=NAVY)
d.text((P(bx + 140), P(by - 2)), "Bank lends on", font=f(FX, 44), fill=NAVY)
d.text((P(bx + 140), P(by + 52)), "the ", font=f(FB, 50), fill=NAVY)
d.text((P(bx + 140) + d.textlength("the ", font=f(FB, 50)), P(by + 52)), "LOWER number", font=f(FB, 50), fill=TEAL)
im.resize((W, H), Image.LANCZOS).save("pizarra_v1.png")
