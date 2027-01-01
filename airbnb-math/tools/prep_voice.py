# Tightens each ElevenLabs line for a Reels pace: long pauses shortened to PAUSE s, tempo TEMPO (rubberband,
# pitch kept), trailing silence trimmed. Remaps the character timings so the captions stay on the words.
#   python3 tools/prep_voice.py a01 a02 ...   →  voices/proc/<id>.wav + voices/proc/<id>.json
import sys, json, subprocess, re, numpy as np, os
TEMPO, PAUSE, SR = 1.08, 0.28, 44100
os.makedirs('voices/proc', exist_ok=True)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32)
for lid in sys.argv[1:]:
    src = f'voices/{lid}.mp3'; x = load(src); dur = len(x) / SR
    log = subprocess.run(['ffmpeg', '-i', src, '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
    ss = [float(v) for v in re.findall(r'silence_start: ([0-9.]+)', log)]; se = [float(v) for v in re.findall(r'silence_end: ([0-9.]+)', log)]
    cuts = []                                   # [a, b) removed
    for a, b in zip(ss, se + [dur] * (len(ss) - len(se))):
        if b >= dur - .02: cuts.append((a + .09, dur)); continue          # tail: keep 90 ms
        if a <= .02: cuts.append((0, max(0, b - .03))); continue           # head
        if b - a > PAUSE: m = PAUSE / 2; cuts.append((a + m, b - m))
    keep, t = [], 0
    for a, b in cuts: keep.append((t, a)); t = b
    if t < dur: keep.append((t, dur))
    keep = [(a, b) for a, b in keep if b - a > .005]
    F = int(.008 * SR); parts = []
    for a, b in keep:
        seg = x[int(a * SR):int(b * SR)].copy()
        if len(seg) > 2 * F: seg[:F] *= np.linspace(0, 1, F); seg[-F:] *= np.linspace(1, 0, F)
        parts.append(seg)
    y = np.concatenate(parts)
    def remap(t):                                # old time → new time (before tempo)
        acc = 0
        for a, b in keep:
            if t < a: return acc
            if t <= b: return acc + (t - a)
            acc += b - a
        return acc
    tmp = f'voices/proc/{lid}_tight.f32'; y.astype(np.float32).tofile(tmp)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', tmp, '-af', f'rubberband=tempo={TEMPO}:pitchq=quality', '-c:a', 'pcm_s16le', f'voices/proc/{lid}.wav'], check=True)
    os.remove(tmp)
    d = json.load(open(f'voices/{lid}.json')); al = d['alignment']
    st = [remap(v) / TEMPO for v in al['character_start_times_seconds']]; en = [remap(v) / TEMPO for v in al['character_end_times_seconds']]
    words, cur, s0, e0 = [], '', 0, 0
    for c, a, b in zip(al['characters'], st, en):
        if c == ' ':
            if cur: words.append([cur, round(s0, 3), round(e0, 3)]); cur = ''
            continue
        if not cur: s0 = a
        cur += c; e0 = b
    if cur: words.append([cur, round(s0, 3), round(e0, 3)])
    nd = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'voices/proc/{lid}.wav'], capture_output=True, text=True).stdout)
    json.dump({'text': d['text'], 'dur': round(nd, 3), 'words': words}, open(f'voices/proc/{lid}.json', 'w'))
    print(lid, f'{dur:.2f} → {nd:.2f}s', words[-1])
