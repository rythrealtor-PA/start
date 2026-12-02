# voice word timings (whisper, per line) + line starts -> timeline.json: subtitle words (the script's own spelling),
# caption cards, and K = the story's key times anchored on spoken words (also work/k.json for the score).
# run in the project folder: python3 tools/timeline.py
import json, re, difflib
W = json.load(open('voices/words.json')); ST = json.load(open('work/starts.json')); DUR_V = json.load(open('voices/dur.json'))
SUB = {   # what the subtitles say (the approved script; numbers as on screen)
 'r01': "If you pour a concrete floor and build walls on top, you have a house.",
 'r02a': "But the ground under it is not empty.",
 'r02b': "Almost all soil holds a little uranium, and it slowly breaks down into a gas you can't see or smell.",
 'r02c': "This is radon gas.",
 'r03a': "Outside, it just blows away.",
 'r03b': "But your warm house works like a giant vacuum: warm air leaks out the top and pulls air up from the ground through every crack, every pipe gap, and your sump pit.",
 'r03c': "This is the stack effect.",
 'r04a': "Then you breathe it, and it leaves tiny radioactive specks in your lungs.",
 'r04b': "It's the number one cause of lung cancer in people who never smoked.",
 'r05a': "In 1984, a Pennsylvania nuclear plant worker set off the radiation alarm.",
 'r05b': "The plant wasn't the problem. His house was.",
 'r06': "Today, about 4 in 10 homes tested in Pennsylvania are over the safe limit.",
 'r07a': "So, you set a small kit in your lowest room for a few days.",
 'r07b': "This is a radon test.",
 'r07c': "4 or higher? Fix it.",
 'r08a': "Your first idea: seal the cracks.",
 'r08b': "But radon is a gas. Block one, and it finds the next.",
 'r09a': "So, instead of blocking it, you give it a way out: a pipe pushed through a hole in the floor.",
 'r09b': "This is a suction point.",
 'r10a': "But a pipe alone doesn't pull enough.",
 'r10b': "So, you add a fan that sucks the gas from under the floor and sends it up above your roof, where the wind blows it away.",
 'r10c': "This is a radon fan.",
 'r11a': "But that fan is hidden up in the attic. How do you know it's working?",
 'r11b': "So, you add a little U-tube of colored liquid. Uneven means it's pulling.",
 'r11c': "This is a manometer.",
 'r12': "Done right, radon can drop by up to 99%.",
 'r13a': "And that white pipe on the side of so many houses around here?",
 'r13b': "It's not a drain. It's a chimney for the ground.",
 'r14a': "Put a lid on the sump pit and test again every two years.",
 'r14b': "Congratulations, you just built a radon mitigation system.",
}
ALIAS = {'four': '4', 'ten': '10', 'youtube': 'u-tube', 'one': '1'}
def norm(t): t = re.sub(r"[^\w'%-]", '', t.lower()); return ALIAS.get(t, t)
words = []
for k, t0 in ST.items():
    hw = W[k]; sw = SUB[k].split()
    a, b = [norm(x[0]) for x in hw], [norm(x) for x in sw]
    tm = [None] * len(sw)
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            for d in range(i2 - i1): tm[j1 + d] = (hw[i1 + d][1], hw[i1 + d][2])
        elif j2 > j1:                                  # spread the heard span over the written words
            s = hw[i1][1] if i2 > i1 else (hw[i1 - 1][2] if i1 > 0 else 0.0)
            e = hw[i2 - 1][2] if i2 > i1 else (hw[i1][1] if i1 < len(hw) else DUR_V[k])
            n = j2 - j1
            for d in range(n): tm[j1 + d] = (s + (e - s) * d / n, s + (e - s) * (d + 1) / n)
    for x, (s, e) in zip(sw, tm):
        core = re.sub(r"[.,?!:]+$", '', x); p = x[len(core):]
        words.append(dict(w=core, p=p, s=round(t0 + max(0, s), 3), e=round(t0 + e, 3), line=k))
FUNC = {'the', 'a', 'an', 'to', 'of', 'in', 'for', 'with', 'your', 'you', 'and', 'it', 'on', 'or', 'from', 'can', 'how', 'that', 'this', 'who', 'by', 'up', 'is', 'so', 'his', 'are', 'every', 'around', 'many'}
BEFORE = {'and', 'that', 'through', 'where', 'from', 'with'}
KEEP = {('sump', 'pit'), ('radon', 'mitigation'), ('mitigation', 'system'), ('nuclear', 'plant'), ('lung', 'cancer'), ('pipe', 'gap'), ('stack', 'effect'), ('suction', 'point'), ('radon', 'gas'), ('radon', 'test'), ('radon', 'fan'), ('white', 'pipe')}
def L(ch): return len(' '.join(x['w'] + x['p'] for x in ch))
def ok(ch): return L(ch) <= 34 and len(ch) <= 8
phrases, cur = [], []                     # 1) phrases: line, punctuation, pauses, a few joining words
for w in words:
    if cur and (cur[-1]['line'] != w['line'] or (cur[-1]['p'] in ('.', '?', ',', ':', '!') and not (len(cur) == 1 and cur[-1]['p'] == ',')) or w['s'] - cur[-1]['e'] > 0.3 or (w['w'].lower() in BEFORE and len(cur) >= 2)):
        phrases.append(cur); cur = []
    cur.append(w)
if cur: phrases.append(cur)
def split(ph):                            # 2) balanced splits of long phrases, never inside a compound, not ending on a small word
    if ok(ph): return [ph]
    best = None
    for k in range(1, len(ph)):
        a, b = ph[:k], ph[k:]
        cost = abs(L(a) - L(b)) + (12 if a[-1]['w'].lower() in FUNC else 0) + (100 if (a[-1]['w'].lower(), b[0]['w'].lower()) in KEEP else 0) + (40 if len(b) == 1 or len(a) == 1 else 0)
        if best is None or cost < best[0]: best = (cost, k)
    return split(ph[:best[1]]) + split(ph[best[1]:])
out = []
for ph in phrases:
    for c in split(ph):                   # 3) a lone "So," / "Today," joins what follows when it fits
        if out and len(out[-1]) == 1 and out[-1][0]['p'] == ',' and out[-1][0]['line'] == c[0]['line'] and ok(out[-1] + c): out[-1] = out[-1] + c
        else: out.append(c)
caps = [dict(words=c) for c in out]
for i, c in enumerate(caps):
    c['t0'] = round(max(0.0, c['words'][0]['s'] - 0.08), 3)
    nxt = caps[i + 1]['words'][0]['s'] - 0.08 if i + 1 < len(caps) else c['words'][-1]['e'] + 0.6
    c['t1'] = round(min(nxt, max(c['words'][-1]['e'] + 0.6, c['t0'] + 1.0)), 3)
    c['text'] = ' '.join(x['w'] + (x['p'] if x['p'] in ('?', ':') or (x is not c['words'][-1]) else '') for x in c['words'])
def at(line, word, n=1, end=False):
    hits = [w for w in words if w['line'] == line and re.sub(r'\W', '', w['w'].lower()) == word]
    return hits[n - 1]['e' if end else 's']
def lend(line): return round(ST[line] + DUR_V[line], 3)
K = dict(
 slab=0.30, walls=at('r01', 'walls'), roof=at('r01', 'house'),
 cut=ST['r02a'], uranium=at('r02b', 'uranium'), gas=at('r02b', 'gas'), see=at('r02b', 'see'), smell=at('r02b', 'smell'),
 radon=at('r02c', 'radon'),
 outside=ST['r03a'], blows=at('r03a', 'blows'), vacuum=at('r03b', 'vacuum'), warm=at('r03b', 'warm', 2), top=at('r03b', 'top'),
 ground=at('r03b', 'ground'), crack=at('r03b', 'crack'), pipegap=at('r03b', 'pipe'), sump=at('r03b', 'sump'), stack=at('r03c', 'stack'),
 breathe=at('r04a', 'breathe'), lungs=at('r04a', 'lungs'), number=at('r04b', 'number'), never=at('r04b', 'never'), quiet=lend('r04b') + 0.15,
 y1984=at('r05a', '1984'), worker=at('r05a', 'worker'), alarm=at('r05a', 'alarm'), plant=ST['r05b'], houseWas=at('r05b', 'house'),
 four=at('r06', '4'), homes=at('r06', 'homes'), limit=at('r06', 'limit'),
 kit=at('r07a', 'kit'), lowest=at('r07a', 'lowest'), days=at('r07a', 'days'), testPin=at('r07b', 'test'), high=ST['r07c'], fix=at('r07c', 'fix'),
 seal=at('r08a', 'seal'), gasB=at('r08b', 'gas'), block=at('r08b', 'block'), next=at('r08b', 'next'),
 way=at('r09a', 'way'), pipeIn=at('r09a', 'pipe'), hole=at('r09a', 'hole'), floor=at('r09a', 'floor'), suction=at('r09b', 'suction'),
 alone=at('r10a', 'alone'), fan=at('r10b', 'fan'), sucks=at('r10b', 'sucks'), aboveRoof=at('r10b', 'roof'), wind=at('r10b', 'wind'),
 fanPin=at('r10c', 'fan'), attic=at('r11a', 'attic'), know=at('r11a', 'know'), utube=at('r11b', 'utube'), uneven=at('r11b', 'uneven'),
 mano=at('r11c', 'manometer'), right=ST['r12'], p99=at('r12', '99'), breath=lend('r12') + 0.1,
 white=at('r13a', 'white'), houses=at('r13a', 'houses'), drain=at('r13b', 'drain'), chimney=at('r13b', 'chimney'),
 lid=at('r14a', 'lid'), years=at('r14a', 'years'), congrats=ST['r14b'], system=at('r14b', 'system'),
)
K['logo'] = round(lend('r14b') + 1.9, 3); K['dur'] = round(K['logo'] + 3.8, 2)
K = {k: round(v, 3) for k, v in K.items()}
json.dump(dict(words=words, caps=caps, K=K), open('timeline.json', 'w'), indent=1)
json.dump(K, open('work/k.json', 'w'), indent=1)
for c in caps: print(f"{c['t0']:7.2f}-{c['t1']:7.2f}  {c['text']}")
print(len(caps), 'cards; dur', K['dur'])
