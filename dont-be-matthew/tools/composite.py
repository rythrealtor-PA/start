# Composite: presenter plate -> back layer (behind the presenter, through a person matte) -> front layer.
# The plate's last frame is held (slow push) after the presenter video ends, so the call to action can be read.
# usage: composite.py video OUT.mp4 [lo hi]  |  composite.py stills t1,t2,.. OUTDIR
import sys, os, json, subprocess, numpy as np, cv2
sys.path.insert(0, 'tools'); import plate
W, H, FPS = plate.W, plate.H, plate.FPS
DUR = 37.4
N = int(round(DUR * FPS))                     # 1122 frames
HOLD0 = plate.N - 1                           # last plate frame (held from here on)
FACE = (465, 900)                             # push centre for the hold (between eyes and chin)

_seg = None
def segmenter():
    global _seg
    if _seg is None:
        import mediapipe as mp
        from mediapipe.tasks.python import vision, BaseOptions
        _seg = (mp, vision.ImageSegmenter.create_from_options(vision.ImageSegmenterOptions(
            base_options=BaseOptions(model_asset_path='work/models/selfie_multiclass_256x256.tflite'), output_confidence_masks=True)))
    return _seg
def guided(I, p, r=10, eps=2e-3):
    m = lambda x: cv2.boxFilter(x, -1, (2 * r + 1, 2 * r + 1))
    mI, mp_ = m(I), m(p); a = (m(I * p) - mI * mp_) / (m(I * I) - mI * mI + eps); b = mp_ - a * mI
    return m(a) * I + m(b)
def person_matte(bgr):
    mp, seg = segmenter()
    r = seg.segment(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(bgr[:, :, ::-1])))
    p = (1 - r.confidence_masks[0].numpy_view()[..., 0]).astype(np.float32)
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    q = guided(g, p, 10, 2e-3)
    return np.clip((q - 0.08) / 0.84, 0, 1)            # firm up the edge a little
def layer(name, i):
    f = f'work/{name}/{i:05d}.png'
    if not os.path.exists(f): return None
    im = cv2.imread(f, cv2.IMREAD_UNCHANGED)
    if im is None or im.shape[2] != 4 or im[..., 3].max() == 0: return None
    return im
def over(dst, im, mask=None):
    a = im[..., 3:4].astype(np.float32) / 255
    if mask is not None: a = a * mask[..., None]
    return dst * (1 - a) + im[..., :3].astype(np.float32) * a
def push(img, k):                                       # zoom k around FACE
    M = np.float32([[k, 0, FACE[0] * (1 - k)], [0, k, FACE[1] * (1 - k)]])
    return cv2.warpAffine(img, M, (W, H), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
def ease(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)

def frames(lo, hi):
    """yield (i, composited bgr uint8) for output frames lo..hi-1"""
    last = None; last_m = None; j = -1
    zl, zh = lo, min(hi, plate.ZOOM_END)                       # closer framing for the first 30 s
    itz = iter(plate.frames(zl, zh - zl, zoom=True)) if zh > zl else None
    nl = max(lo, plate.ZOOM_END)
    it = iter(plate.frames(nl, min(hi, plate.N) - nl) if nl < plate.N else plate.frames(HOLD0, 1)) if hi > plate.ZOOM_END else None
    for i in range(lo, hi):
        if i < plate.ZOOM_END:
            j, f = next(itz); last = f.astype(np.float32); last_m = None
        elif i < plate.N or last is None or j < plate.ZOOM_END:
            j, f = next(it); last = f.astype(np.float32); last_m = None
        base = last
        k = 1 + 0.03 * ease((i - HOLD0) / (N - 1 - HOLD0)) if i > HOLD0 else 1.0
        if k != 1.0: base = push(last, k)
        out = base.copy()
        b = layer('back', i)
        if b is not None:
            if last_m is None: last_m = person_matte(last.astype(np.uint8))
            m = push(last_m, k) if k != 1.0 else last_m
            out = over(out, b, 1 - m)
        fr = layer('front', i)
        if fr is not None: out = over(out, fr)
        yield i, np.clip(out + 0.5, 0, 255).astype(np.uint8)

if __name__ == '__main__':
    mode = sys.argv[1]
    if mode == 'stills':
        ts = [float(x) for x in sys.argv[2].split(',')]; od = sys.argv[3]; os.makedirs(od, exist_ok=True)
        for t in ts:
            i = min(N - 1, int(round(t * FPS)))
            for _, im in frames(i, i + 1): cv2.imwrite(f'{od}/c_{t:05.2f}.jpg', im, [cv2.IMWRITE_JPEG_QUALITY, 92])
    else:
        out = sys.argv[2]; lo, hi = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, N)
        p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                              '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15',
                              '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', out], stdin=subprocess.PIPE)
        for i, im in frames(lo, hi):
            p.stdin.write(im.tobytes())
            if i % 60 == 0: print('frame', i, '/', N, flush=True)
        p.stdin.close(); p.wait()
