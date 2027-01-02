# Places the processed lines on the film clock. Gap before each line = GAPS[id] (s). Writes timeline_<V>.json
# {starts, dur, words (relative to the line start), end} and subtitles_<V>.srt.
import json, sys
V = sys.argv[1] if len(sys.argv) > 1 else 'A'
ORDER = {'A': ['a01', 'a02', 'a03', 'a04', 'a05', 'a06', 'a07', 'a08', 'a09', 'a10'],
         'B': ['b01', 'b02', 'a02', 'a03', 'a04', 'a05', 'a06', 'a07', 'a08', 'b09', 'a10']}[V]
GAP = {'A': [.10, .38, .32, .45, .34, .36, .45, .45, .45, .45], 'B': [.10, .45, .34, .32, .45, .34, .36, .45, .45, .45, .45]}[V]
TAIL = 2.4                                            # end card after the last line
starts, dur, words, t = {}, {}, {}, 0
for lid, g in zip(ORDER, GAP):
    J = json.load(open(f'voices/proc/{lid}.json')); t += g
    starts[lid] = round(t, 3); dur[lid] = J['dur']; words[lid] = J['words']; t += J['dur']
end = round(t + TAIL, 2)
json.dump({'order': ORDER, 'starts': starts, 'dur': dur, 'words': words, 'end': end}, open(f'timeline_{V}.json', 'w'))
ts = lambda x: f'{int(x // 3600):02d}:{int(x % 3600 // 60):02d}:{x % 60:06.3f}'.replace('.', ',')
text = {l['id']: l['text'] for l in json.load(open('voices/lines.json'))}
open(f'subtitles_{V}.srt', 'w').write('\n'.join(f'{i + 1}\n{ts(starts[l])} --> {ts(starts[l] + dur[l] + .15)}\n{text[l]}\n' for i, l in enumerate(ORDER)))
print(V, {k: v for k, v in starts.items()}, 'end', end)
