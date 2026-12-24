# timeline.json: line starts (s), words per line [[word, start, end]] relative to the line start, END; + subtitles_en.srt
import json
START = {'b01': .25, 'b02': 3.45, 'b03': 6.95, 'b04': 10.8, 'b05': 17.0, 'b06': 22.5, 'b07': 28.05, 'b08': 32.8, 'b09': 38.2, 'b10': 42.8}
END = 50.0
lines = json.load(open('voices/lines.json')); out = {'starts': START, 'words': {}, 'dur': {}, 'end': END}
for L in lines:
    a = json.load(open(f"voices/{L['id']}.json"))['alignment']; ch, s, e = a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']
    words, cur = [], None
    for c, cs, ce in zip(ch, s, e):
        if c.isspace():
            if cur: words.append(cur); cur = None
            continue
        if cur is None: cur = [c, round(cs, 3), round(ce, 3)]
        else: cur[0] += c; cur[2] = round(ce, 3)
    if cur: words.append(cur)
    out['words'][L['id']] = words; out['dur'][L['id']] = round(e[-1], 3)
json.dump(out, open('timeline.json', 'w'))
def ts(x): return f"{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{x % 60:06.3f}".replace('.', ',')
open('subtitles_en.srt', 'w').write('\n'.join(f"{i}\n{ts(START[L['id']])} --> {ts(START[L['id']] + out['dur'][L['id']] + .2)}\n{L['text']}\n" for i, L in enumerate(lines, 1)))
for k, ws in out['words'].items(): print(k, START[k], ' '.join(f"{w[0]}@{START[k] + w[1]:.2f}" for w in ws))
