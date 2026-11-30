# words (faster-whisper, the presenter's own voice) -> timeline.json: cleaned words + caption chunks (2-4 words, <= 22 chars)
import json, re
W = json.load(open('src/words_small.json'))
NUM = {'three': '3'}
words = []
for w in W:
    raw = w['w'].strip(); core = re.sub(r'[^\w\'-]', '', raw)
    disp = NUM.get(core.lower(), core)
    punct = raw[len(raw.rstrip('.,?!')):] if raw[-1:] in '.,?!' else ''
    words.append(dict(w=disp, p=punct, s=w['s'], e=w['e']))
# phrase-aware chunking: <= 4 words / 24 chars, break at punctuation and pauses, never end a card on a function word
FUNC = {'the', 'a', 'an', 'to', 'of', 'in', 'for', 'with', 'his', 'your', 'he', 'and', 'it', 'on', 'or', 'than', 'what', "what's", 'very', 'no', 'be', 'from', 'real'}
BEFORE = {'if', 'and', 'so', 'during', 'simply', 'talk'}
caps, cur = [], []
def ok(ch): return len(' '.join(x['w'] for x in ch)) <= 24 and len(ch) <= 5
for w in words:
    if cur and (cur[-1]['p'] in ('.', '?', ',') or w['s'] - cur[-1]['e'] > 0.28 or (w['w'].lower() in BEFORE and len(cur) >= 2)):
        caps.append(cur); cur = []
    if cur and not ok(cur + [w]):
        k = len(cur)
        while k > 1 and cur[k - 1]['w'].lower() in FUNC: k -= 1     # move trailing function words to the next card
        caps.append(cur[:k]); cur = cur[k:]
        while cur and not ok(cur + [w]): caps.append(cur[:1]); cur = cur[1:]
    cur.append(w)
if cur: caps.append(cur)
caps = [dict(words=c) for c in caps]
for k, c in enumerate(caps):
    c['t0'] = round(max(0.0, c['words'][0]['s'] - 0.06), 3)
    nxt = caps[k + 1]['words'][0]['s'] - 0.06 if k + 1 < len(caps) else c['words'][-1]['e'] + 0.5
    c['t1'] = round(min(nxt, c['words'][-1]['e'] + 0.9), 3)
    c['text'] = ' '.join(x['w'] for x in c['words']) + (c['words'][-1]['p'] if c['words'][-1]['p'] == '?' else '')
json.dump(dict(words=words, caps=caps), open('timeline.json', 'w'), indent=1)
for c in caps: print(f"{c['t0']:6.2f}-{c['t1']:6.2f}  {c['text']}")
