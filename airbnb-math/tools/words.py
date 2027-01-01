# Word timings for the captions: faster-whisper word timestamps on the processed line, mapped onto the script's own
# tokens (so "$55,000" keeps its spelling). Falls back to the remapped ElevenLabs timings for any token it can't match.
import sys, json, subprocess, re, difflib, numpy as np
from faster_whisper import WhisperModel
m = WhisperModel('small.en', device='cpu', compute_type='int8')
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
for lid in sys.argv[1:]:
    J = json.load(open(f'voices/proc/{lid}.json')); toks = J['text'].split()
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'voices/proc/{lid}.wav', '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout, np.float32)
    segs, _ = m.transcribe(a, beam_size=5, word_timestamps=True, initial_prompt=J['text'])
    W = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
    sm = difflib.SequenceMatcher(a=[norm(t) for t in toks], b=[norm(w[0]) for w in W], autojunk=False)
    out = [[t, None, None] for t in toks]
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal' or (tag == 'replace' and i2 - i1 == j2 - j1):
            for k in range(i2 - i1): out[i1 + k][1], out[i1 + k][2] = W[j1 + k][1], W[j1 + k][2]
        elif tag == 'replace':                      # n script tokens ↔ m whisper words: spread over the span
            s0, e0 = W[j1][1], W[j2 - 1][2]
            for k in range(i2 - i1): out[i1 + k][1] = s0 + (e0 - s0) * k / (i2 - i1); out[i1 + k][2] = s0 + (e0 - s0) * (k + 1) / (i2 - i1)
    miss = 0
    for k, w in enumerate(out):
        if w[1] is None: miss += 1; w[1], w[2] = J['words'][k][1], J['words'][k][2]
        w[1], w[2] = round(w[1], 3), round(w[2], 3)
    J['words'] = out; json.dump(J, open(f'voices/proc/{lid}.json', 'w'))
    print(lid, 'unmatched', miss, ' '.join(f'{w[0]}@{w[1]:.2f}' for w in out))
