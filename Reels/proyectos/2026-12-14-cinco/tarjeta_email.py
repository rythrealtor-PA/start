"""Tarjeta de notificación de email (genérica, sin marcas) para el hook del video 5: "a simple email could steal your down payment"."""
from PIL import Image, ImageDraw, ImageFont
import os
P = os.path.dirname(os.path.abspath(__file__))
I = "/usr/share/fonts/opentype/inter/"
W_, H_ = 1000, 350
im = Image.new("RGB", (W_, H_), (255, 255, 255)); d = ImageDraw.Draw(im)
# icono: círculo verde agua con sobre
cx, cy, r = 110, 115, 64
d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(14, 156, 140))
d.rounded_rectangle((cx - 36, cy - 25, cx + 36, cy + 25), 6, outline=(255, 255, 255), width=7)
d.line((cx - 33, cy - 21, cx, cy + 5, cx + 33, cy - 21), fill=(255, 255, 255), width=7, joint="curve")
fb = ImageFont.truetype(I + "Inter-ExtraBold.otf", 46); fm = ImageFont.truetype(I + "Inter-Bold.otf", 40)
fr = ImageFont.truetype(I + "Inter-Medium.otf", 34); fs = ImageFont.truetype(I + "Inter-SemiBold.otf", 30)
d.text((205, 62), "Title Company", font=fb, fill=(22, 22, 22))
d.text((205, 128), "URGENT: new wiring instructions", font=fm, fill=(22, 22, 22))
d.text((60, 214), "Please send your closing funds to our", font=fr, fill=(110, 110, 110))
d.text((60, 262), "new bank account before Friday…", font=fr, fill=(110, 110, 110))
# etiqueta roja de alerta arriba a la derecha (lo importante va arriba: la cabeza tapa la parte de abajo)
d.rounded_rectangle((W_ - 240, 62, W_ - 50, 112), 25, fill=(225, 45, 45))
d.text((W_ - 145, 87), "SCAM?", font=ImageFont.truetype(I + "Inter-Black.otf", 32), fill=(255, 255, 255), anchor="mm")
im.save(f"{P}/img/email.png")
