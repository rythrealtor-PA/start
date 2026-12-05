# voice word timings (whisper, per line) + line starts -> timeline.json: subtitle words (the script's own spelling),
# caption cards, and K = the story's key times anchored on spoken words (also work/k.json for the score).
# run in the project folder: python3 tools/timeline.py
import json, re, difflib
W = json.load(open('voices/words.json')); ST = json.load(open('work/starts.json')); DUR_V = json.load(open('voices/dur.json'))
SUB = {   # what the subtitles say (the approved script; numbers as on screen)
 'h01': "If you find a lake in the Pocono woods, you have a getaway!",
 'h02a': "But one lake is too big for one family.",
 'h02b': "So, you buy the whole valley and cut it into hundreds of small lots.",
 'h02c': "This is a subdivision.",
 'h03a': "But who's going to buy the lots that are surrounded by woods?",
 'h03b': "So, you sell to families from New York, New Jersey and Philadelphia.",
 'h03c': "In the 1960s, new interstates turn the trip into a weekend drive.",
 'h04a': "But now hundreds of families share one lake.",
 'h04b': "So, you create a beach and a small area to swim.",
 'h04c': "The rest of the lake is for boats.",
 'h05a': "But empty lots are hard to sell.",
 'h05b': "So, you build a clubhouse, a basketball court, maybe a ski hill.",
 'h05c': "These are the amenities.",
 'h06a': "But once the lots are sold, who plows the roads and keeps the beach open?",
 'h06b': "Usually not the township. Inside many of these communities, the roads are private.",
 'h07a': "So, every deed comes with rules and a yearly fee.",
 'h07b': "These are the covenants.",
 'h08a': "But someone has to collect the fees and decide how to spend them.",
 'h08b': "So, the owners elect a board.",
 'h08c': "This is the HOA.",
 'h09c': "Today, a Pennsylvania law called the Uniform Planned Community Act sets many of the rules.",
 'h10': "And these communities never went away. Owners still pay dues every year to keep the roads plowed and the beach open.",
 'h11a': "But roads crack, docks rot, and the clubhouse roof leaks.",
 'h11b': "So, a smart HOA saves a little every year.",
 'h11c': "This is the reserve fund.",
 'h12a': "And that line in the listing that says \"lake rights\"?",
 'h12b': "It's not a bonus. It's a membership, with a yearly bill.",
 'h13a': "Add a pool, a gate and a guard at the entrance.",
 'h13b': "Congratulations, you just built an HOA!",
}
ALIAS = {'rites': 'rights', 'h.o.a.': 'hoa', 'h.o.a': 'hoa', '1960s': '1960s', 'onelake': 'one'}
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
KEEP = {('too', 'big'), ('new', 'york'), ('new', 'jersey'), ('ski', 'hill'), ('weekend', 'drive'), ('uniform', 'planned'), ('planned', 'community'), ('community', 'act'), ('reserve', 'fund'), ('lake', 'rights'), ('yearly', 'fee'), ('yearly', 'bill'), ('small', 'lots'), ('pocono', 'woods'), ('basketball', 'court'), ('small', 'area'), ('the', 'lots'), ('now', 'hundreds'), ('hundreds', 'of'), ('of', 'families')}
def L(ch): return len(' '.join(x['w'] + x['p'] for x in ch))
def ok(ch): return L(ch) <= 36 and len(ch) <= 8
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
merged = []                                   # 4) short comma-separated pieces ride together ("a beach, a clubhouse")
for c in out:
    if merged and merged[-1][-1]['line'] == c[0]['line'] and ((merged[-1][-1]['p'] == ',' and (L(merged[-1]) < 14 or L(c) < 14)) or (merged[-1][-1]['p'] == '' and L(c) < 11)) and L(merged[-1] + c) <= 32:
        merged[-1] = merged[-1] + c
    else: merged.append(c)
out = merged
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
 lake=at('h01', 'lake'), getaway=at('h01', 'getaway'), valley=at('h02b', 'valley'), lots=at('h02b', 'lots'), subdiv=at('h02c', 'subdivision'),
 who=ST['h03a'], surrounded=at('h03a', 'surrounded'), woods3=at('h03a', 'woods'), families=at('h03b', 'families'), ny=at('h03b', 'new'), philly=at('h03b', 'philadelphia'), y1960=at('h03c', '1960s'), drive=at('h03c', 'drive'),
 share=at('h04a', 'share'), create=at('h04b', 'create'), beach=at('h04b', 'beach'), swim=at('h04b', 'swim'), rest=ST['h04c'], boats=at('h04c', 'boats'),
 empty=ST['h05a'], club=at('h05b', 'clubhouse'), court=at('h05b', 'basketball'), ski=at('h05b', 'ski'), amen=at('h05c', 'amenities'),
 sold=at('h06a', 'sold'), plows=at('h06a', 'plows'), beachOpen=at('h06a', 'open'), township=at('h06b', 'township'), inside=at('h06b', 'inside'), roadsP=at('h06b', 'roads'), private=at('h06b', 'private'),
 deed=at('h07a', 'deed'), fee=at('h07a', 'fee'), cov=at('h07b', 'covenants'),
 collect=at('h08a', 'collect'), board=at('h08b', 'board'), hoa=at('h08c', 'hoa'),
 today=ST['h09c'], law=at('h09c', 'law'), upca=at('h09c', 'uniform'),
 never=ST['h10'], dues=at('h10', 'dues'), plowed=at('h10', 'plowed'),
 crack=at('h11a', 'crack'), rot=at('h11a', 'rot'), leaks=at('h11a', 'leaks'), saves=at('h11b', 'saves'), reserve=at('h11c', 'reserve'),
 listing=at('h12a', 'listing'), rights=at('h12a', 'rights'), bonus=at('h12b', 'bonus'), membership=at('h12b', 'membership'), bill=at('h12b', 'bill'),
 pool=at('h13a', 'pool'), gate=at('h13a', 'gate'), guard=at('h13a', 'guard'), congrats=ST['h13b'], built=at('h13b', 'hoa'),
)
K['logo'] = round(lend('h13b') + 0.9, 3); K['dur'] = round(K['logo'] + 3.8, 2)
K = {k: round(v, 3) for k, v in K.items()}
json.dump(dict(words=words, caps=caps, K=K), open('timeline.json', 'w'), indent=1)
json.dump(K, open('work/k.json', 'w'), indent=1)
for c in caps: print(f"{c['t0']:7.2f}-{c['t1']:7.2f}  {c['text']}")
print(len(caps), 'cards; dur', K['dur'])
