# The presenter plate: 60 -> 30 fps (every 2nd source frame, no judder), 1440x2560 -> 1080x1920, gentle grade.
import subprocess, numpy as np
W, H, FPS = 1080, 1920, 30
SRC = 'src/matthew_src.mp4'
N = 1075                                   # 2149 source frames at 60 fps -> 1075 at 30 fps (35.833 s)
GRADE = 'eq=brightness=0.035:contrast=1.07:saturation=1.06:gamma=0.94,colorbalance=rs=0.02:bs=-0.03:rm=0.015:bm=-0.015'
VF = f"select='not(mod(n\\,2))',scale={W}:{H}:flags=lanczos,{GRADE},format=bgr24"
# the first 30 s are framed ~11 % closer (from the 1440x2560 source, so no detail is lost); anchor x 540, y 1800 of the output
ZOOM, ZOOM_END = 1440 / 1297, 900            # frames before ZOOM_END (30.0 s) use the closer framing
VFZ = f"select='not(mod(n\\,2))',crop=1297:2306:71:238,scale={W}:{H}:flags=lanczos,{GRADE},format=bgr24"
def frames(start=0, count=None, zoom=False):
    """yield (index, bgr uint8 HxWx3) for plate frames start.. (decodes from the beginning; cheap enough)"""
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', VFZ if zoom else VF, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'],
                         stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=W * H * 3 * 2)
    i = 0; end = N if count is None else start + count
    while i < end:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        if i >= start: yield i, np.frombuffer(b, np.uint8).reshape(H, W, 3)
        i += 1
    p.stdout.close(); p.terminate(); p.wait()
