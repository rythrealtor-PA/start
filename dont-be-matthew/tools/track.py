# Face track over the plate: chin, forehead, face box per frame -> work/face.json (drives caption height and pop-up placement)
import json, sys, numpy as np, mediapipe as mp
sys.path.insert(0, 'tools'); import plate
from mediapipe.tasks.python import vision, BaseOptions
opts = vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path='work/models/face_landmarker.task'), running_mode=vision.RunningMode.VIDEO, num_faces=1)
lm = vision.FaceLandmarker.create_from_options(opts)
out = []
for i, f in plate.frames():
    img = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f[:, :, ::-1]))
    r = lm.detect_for_video(img, int(i * 1000 / plate.FPS))
    if not r.face_landmarks: out.append(None); continue
    L = np.array([[p.x * plate.W, p.y * plate.H] for p in r.face_landmarks[0]])
    out.append(dict(chin=round(float(L[152, 1]), 1), top=round(float(L[10, 1]), 1), cx=round(float(L[:, 0].mean()), 1),
                    x0=round(float(L[:, 0].min()), 1), x1=round(float(L[:, 0].max()), 1), y0=round(float(L[:, 1].min()), 1), y1=round(float(L[:, 1].max()), 1)))
    if i % 150 == 0: print('frame', i, out[-1], flush=True)
json.dump(out, open('work/face.json', 'w'))
ok = [o for o in out if o]
print('frames', len(out), 'with face', len(ok))
for k in ('chin', 'top', 'x0', 'x1', 'cx'): v = np.array([o[k] for o in ok]); print(k, 'min %.0f  p50 %.0f  max %.0f' % (v.min(), np.median(v), v.max()))
