# subtitles_en.srt from timeline.json, with the same chunking as the burned-in captions in film.js
# (clauses of the script's own words, at most 34 characters, held at least 1.2 s unless the next one needs the slot).
import json, re
T = json.load(open('timeline.json')); VO, WD = T['starts'], T['words']
subs = []
FUNC = {'the', 'a', 'an', 'in', 'of', 'to', 'and', 'your', 'with', 'for', 'if', 'some', 'its', 'has', 'before', 'you'}
for i in VO:
    cur = []
    def flush():
        global cur
        if cur: subs.append([VO[i] + cur[0][1] - .05, VO[i] + cur[-1][2] + .3, re.sub(r'\.\.\.$', '…', ' '.join(w[0] for w in cur))]); cur = []
    for w in WD[i]:
        if cur and len(' '.join([x[0] for x in cur] + [w[0]])) > 34:      # break before the trailing small words
            k = len(cur)
            while k > 1 and cur[k - 1][0].lower() in FUNC: k -= 1
            rest = cur[k:]; cur = cur[:k]; flush(); cur = rest
        cur.append(w)
        if re.search(r'[.,?:]$', w[0]) or w[0].endswith('...'): flush()
    flush()
for k in range(len(subs) - 1): subs[k][1] = min(max(subs[k][1], subs[k][0] + 1.2), subs[k + 1][0] - .04)
f = lambda s: (lambda ms: f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}")(int(round(max(0, s) * 1000)))
open('subtitles_en.srt', 'w').write('\n'.join(f"{k + 1}\n{f(a)} --> {f(b)}\n{t}\n" for k, (a, b, t) in enumerate(subs)))
print(len(subs), 'cues')
