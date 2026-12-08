"""Narration timing -> subtitle cues (voices/cues.json, read by the page and mix.py) and subtitles_en.srt.
Each line starts at START[id] (seconds on the film's timeline). A long line is split at a word into two cues
(word timestamps from asr_check's words.json). Every cue is held >= 1.8 s and >= its spoken part + 0.6 s.
Run: <LIB>/.venv/bin/python tools/cues.py"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voices')
START = {'v01': 0.25, 'v02': 3.69, 'v03': 7.14, 'v04': 9.99, 'v05': 13.39, 'v06': 15.73, 'v07': 19.28, 'v08': 21.3, 'v09': 26.23, 'v10': 31.01, 'v11': 33.77, 'v12a': 36.15, 'v12b': 38.92, 'v12c': 41.26, 'v13': 44.57, 'v14': 48.57, 'v15': 51.52, 'v16': 55.32, 'v17': 63.25}
TEXT = {    # the creator's words; up to three lines on the chip
    'v01': ['How can you know how much your\nproperty is really worth?'],
    'v02': ["Because if you don't know it,\nyou can lose a lot of money."],
    'v03': ['Price it too high,\nand your house just sits.'],
    'v04': ['Too low, and you leave\nthousands on the table.'],
    'v05': ['So how do you find the right number?'],
    'v06': ["You'd think we just check what\nthe house next door sold for."],
    'v07': ["Nope. That's only the start."],
    'v08': ['First, we find 3 homes like yours\nthat sold recently, close by.'],
    'v09': ['Same size, same bedrooms,\nsimilar condition.\nThese are called comps.'],
    'v10': ['Then comes the part\nno website can do.'],
    'v11': ['Real estate professionals adjust.'],
    'v12a': ['Your house has lake access?\nWorth more.'],
    'v12b': ['An extra acre? Worth more.'],
    'v12c': ['The septic system needs replacing?\nWorth less.'],
    'v13': ["And we check what's for sale right now.\nThat's your competition."],
    'v14': ['Now you have a price\nthat brings buyers in.'],
    'v15': ["Sometimes you can't find the\nexact details of the comps."],
    'v16': ["That's why real estate professionals\nuse the MLS, to get the most accurate\ninformation and make better estimates."],
    'v17': ['We post real estate videos every day,\nso follow us for more videos like this.'],
}
SPLITW = {}     # line id -> (word, n): a two-cue line's second cue starts at the n-th occurrence of the word (none needed now)
dur = json.load(open(os.path.join(V, 'dur.json')))
words = json.load(open(os.path.join(V, 'words.json')))
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")
cues = []
for i, t in START.items():
    d = dur[i]; parts = TEXT[i]
    if len(parts) == 1:
        cues.append({'id': i, 'line': i, 't0': t - 0.3, 't1': t + d + 0.7, 'en': parts[0], 'spoken': d}); continue
    W = [[norm(w[0]), max(0.0, w[1]), w[2]] for w in words[i]]
    wd, n = SPLITW[i]; hits = [w[1] for w in W if w[0] == wd]; s_ = hits[n - 1]
    cues.append({'id': i + 'a', 'line': i, 't0': t - 0.3, 't1': t + s_ - 0.05, 'en': parts[0], 'spoken': s_})
    cues.append({'id': i + 'b', 'line': i, 't0': t + s_ - 0.05, 't1': t + d + 0.8, 'en': parts[1], 'spoken': d - s_})
cues.sort(key=lambda c: c['t0'])
for a, b in zip(cues, cues[1:]):             # back to back inside a line; a small gap between lines
    if a['t1'] > b['t0'] - 0.04: a['t1'] = b['t0'] - 0.04
for c in cues:                               # short cues borrow time from the pause that follows
    need = max(1.8, c['spoken'] + 0.6) - (c['t1'] - c['t0'])
    if need > 0:
        nxt = [b for b in cues if b['t0'] > c['t0']]
        room = (nxt[0]['t0'] - 0.04 - c['t1']) if nxt else 9
        c['t1'] += min(need, max(0, room))
bad = [c for c in cues if c['t1'] - c['t0'] < max(1.8, c['spoken'] + 0.6) - 1e-6]
for c in cues: print(f"{c['id']:5} {c['t0']:6.2f}-{c['t1']:6.2f}  {c['t1'] - c['t0']:.2f}s (spoken {c['spoken']:.2f})  {c['en']!r}")
if bad: print('TOO SHORT:', [(c['id'], round(c['t1'] - c['t0'], 2)) for c in bad])
json.dump({'start': START, 'dur': dur, 'words': {k: words[k] for k in START}, 'cues': cues}, open(os.path.join(V, 'cues.json'), 'w'), indent=1)
fmt = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'subtitles_en.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{fmt(c['t0'])} --> {fmt(c['t1'])}\n{c['en']}\n\n")
print('cues', len(cues))
