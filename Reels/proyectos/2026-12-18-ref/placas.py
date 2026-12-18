"""Saca de la referencia (ref.mp4) las imágenes de fondo limpias: recorta a la persona (MODNet) y rellena ese hueco
(cv2.inpaint). El hueco queda detrás de la persona del video nuevo, que está en el mismo lugar."""
import sys, numpy as np, cv2
from PIL import Image
sys.path.insert(0, "/home/user/start/Reels/herramientas")
from matte import Matter
m = Matter()
for src, out in [("fr/r_3.33.png", "img/edificio.png"), ("fr/r_8.10.png", "img/dinero_foto.png"),
                 ("fr/r_17.40.png", "img/dash_recibos.png"), ("fr/r_18.10.png", "img/dash_pagos.png"),
                 ("fr/r_18.80.png", "img/dash_proveedores.png")]:
    rgb = np.asarray(Image.open(src).convert("RGB"))
    a = m(rgb)
    mask = (a > 0.04).astype(np.uint8) * 255
    mask = cv2.dilate(mask, np.ones((25, 25), np.uint8))
    small = cv2.resize(rgb, (540, 960)); ms = cv2.resize(mask, (540, 960), interpolation=cv2.INTER_NEAREST)
    fill = cv2.inpaint(cv2.cvtColor(small, cv2.COLOR_RGB2BGR), ms, 9, cv2.INPAINT_TELEA)
    fill = cv2.cvtColor(cv2.resize(fill, (1080, 1920), interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2RGB)
    k = (cv2.GaussianBlur(mask, (31, 31), 0)[..., None] / 255.0)
    res = (rgb * (1 - k) + fill * k).astype(np.uint8)
    Image.fromarray(res).save(out); print(out)
