"""Piercings tipo aro delgado y oscuro (como en referencias/cara-con-piercings.jpg): uno en la fosa nasal y otro en el labio inferior."""
from PIL import Image, ImageDraw

DARK, SHINE = (22, 20, 20, 255), (120, 118, 118, 255)

def _hoop(out, cx, cy, rx, ry, a0, a1, width, S=4):
    pad = int(max(rx, ry) + width + 3)
    box = (int(cx - pad), int(cy - pad), int(cx + pad), int(cy + pad))
    L = Image.new("RGBA", ((box[2] - box[0]) * S, (box[3] - box[1]) * S), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    c = ((cx - box[0]) * S, (cy - box[1]) * S); w = max(1, int(round(width * S)))
    bb = (c[0] - rx * S, c[1] - ry * S, c[0] + rx * S, c[1] + ry * S)
    d.arc((bb[0], bb[1] + S, bb[2], bb[3] + S), a0, a1, fill=(0, 0, 0, 70), width=w)        # sombra suave
    d.arc(bb, a0, a1, fill=DARK, width=w)
    d.arc(bb, a0 + (a1 - a0) * 0.15, a0 + (a1 - a0) * 0.35, fill=SHINE, width=max(1, w // 3))  # brillo
    L = L.resize((box[2] - box[0], box[3] - box[1]), Image.LANCZOS); out.alpha_composite(L, (box[0], box[1]))

def draw_piercings(im, nose, lip, scale=1.0):
    """nose=(x,y) borde de la fosa nasal; lip=(x,y) borde del labio inferior (coordenadas de la imagen)."""
    out = im.convert("RGBA")
    if scale * 5 >= 1.2:
        _hoop(out, nose[0] + 2 * scale, nose[1] + 1 * scale, 5.0 * scale, 6.0 * scale, -95, 115, 1.5 * scale)   # aro de nariz
        _hoop(out, lip[0], lip[1] + 4 * scale, 5.5 * scale, 7.0 * scale, -70, 245, 1.6 * scale)                # aro de labio
    return out.convert("RGB")
