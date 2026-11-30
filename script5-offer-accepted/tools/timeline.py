# voice word timings (asr_check words.json, per line) + line starts -> timeline.json: absolute words + caption chunks
import json, re
W = json.load(open('voices/words.json')); ST = json.load(open('work/starts.json'))
NUM = {'thirty': '30', 'forty-five': '45', 'sell': 'SELL'}
FUNC = {'the', 'a', 'an', 'to', 'of', 'in', 'for', 'with', 'your', 'you', 'he', 'and', 'it', 'on', 'or', 'than', 'what', 'very', 'no', 'be', 'from', 'can', 'how', 'that', 'this', 'most', 'who', "you'll", 'they', "can't", "don't"}
BEFORE = {'unless', 'since', 'and', 'that', 'before', 'how', 'what', 'drop', 'never'}
words = []
for k, t0 in ST.items():
    for w in W[k]:
        raw = w[0].strip(); core = re.sub(r"[^\w'-]", '', raw)
        disp = NUM.get(core.lower(), core)
        if (k, core.lower()) in (('h1', 'house'), ('l8', 'selling')): raw = raw.rstrip('.,') + '?'
        punct = raw[len(raw.rstrip('.,?!:')):] if raw[-1:] in '.,?!:' else ''
        words.append(dict(w=disp, p=punct, s=round(t0 + max(0, w[1]), 3), e=round(t0 + w[2], 3), line=k))
caps, cur = [], []
def ok(ch): return len(' '.join(x['w'] for x in ch)) <= 24 and len(ch) <= 5
for w in words:
    if cur and (cur[-1]['line'] != w['line'] or cur[-1]['p'] in ('.', '?', ',', ':') or w['s'] - cur[-1]['e'] > 0.28 or (w['w'].lower() in BEFORE and len(cur) >= 2)):
        caps.append(cur); cur = []
    if cur and not ok(cur + [w]):
        k = len(cur)
        while k > 1 and cur[k - 1]['w'].lower() in FUNC: k -= 1
        caps.append(cur[:k]); cur = cur[k:]
        while cur and not ok(cur + [w]): caps.append(cur[:1]); cur = cur[1:]
    cur.append(w)
if cur: caps.append(cur)
caps = [dict(words=c) for c in caps]
for i, c in enumerate(caps):
    c['t0'] = round(max(0.0, c['words'][0]['s'] - 0.06), 3)
    nxt = caps[i + 1]['words'][0]['s'] - 0.06 if i + 1 < len(caps) else c['words'][-1]['e'] + 0.6
    c['t1'] = round(min(nxt, c['words'][-1]['e'] + 0.7), 3)
    c['text'] = ' '.join(x['w'] for x in c['words']) + ('?' if c['words'][-1]['p'] == '?' else '')
json.dump(dict(words=words, caps=caps), open('timeline.json', 'w'), indent=1)
for c in caps: print(f"{c['t0']:6.2f}-{c['t1']:6.2f}  {c['text']}")
