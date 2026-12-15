# ElevenLabs character timings (work/<id>.align.json, saved with each line) -> timeline.json: the line starts (starts.json)
# and, per line, [[word, start, end], ...] relative to the line's own start. Exact for the script's own words.
import json, re
L = json.load(open('lines.json')); out = {}
for l in L:
    a = json.load(open(f"work/{l['id']}.align.json")); ch, s0, s1 = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
    ws, cur = [], None
    for c, a0, a1 in zip(ch, s0, s1):
        if c.isspace():
            if cur: ws.append(cur); cur = None
            continue
        if cur is None: cur = [c, a0, a1]
        else:
            cur[0] += c
            if c.isalnum(): cur[2] = a1          # punctuation at a line's end runs to the end of the audio: the word ends on its last letter
    if cur: ws.append(cur)
    out[l['id']] = [[w, round(a, 3), round(b, 3)] for w, a, b in ws]
ST = json.load(open('starts.json'))
json.dump({'starts': ST, 'words': out}, open('timeline.json', 'w'), indent=0)
for k, ws in out.items(): print(k, ' '.join(f"{w}@{ST[k] + a:.2f}" for w, a, b in ws), f"| end {ST[k] + ws[-1][2]:.2f}")
