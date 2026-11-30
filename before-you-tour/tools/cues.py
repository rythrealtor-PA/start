"""Narration timing -> subtitle cues (voices/cues.json, read by the page and mix.py) and subtitles_en.srt.
Each line starts at START[id] (seconds on the film's timeline). Long lines are split at a word into one-line cues
(word timestamps from asr_check's words.json). Every cue is held >= 1.8 s and >= its spoken part + 0.6 s.
Run: <LIB>/.venv/bin/python tools/cues.py"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voices')
START = {'l1': 0.60, 'l2': 6.10, 'l3': 9.30, 'l4': 16.80, 'l5': 25.90, 'l6': 31.20, 'l7': 34.40, 'l8': 40.80}
TEXT = {    # one cue per line (two lines on the chip at most); l4 is split in two cues at "how much"
    'l1': ["Before you tour a house with an agent now,\nyou'll sign an agreement."],
    'l2': ["Here's what's in it, in plain English."],
    'l3': ['Since 2024, most agents need a written\nagreement with you before they show you a home.'],
    'l4': ["It says what your agent will do for you,\nhow long you'll work together,", 'how much your agent gets paid,\nand who pays it.'],
    'l5': ["And here's the part most people don't know:\nthat pay is negotiable."],
    'l6': ['You can talk about it before you sign.'],
    'l7': ['Always read it, ask questions, and never\nsign something you don\'t understand.'],
    'l8': ['Got questions? Drop them below,\nand I\'ll answer every one.'],
}
SPLITW = {'l4': 'how'}     # the second cue starts at the 2nd occurrence of this word ("how much")
lines = {l['id']: l for l in json.load(open(os.path.join(HERE, 'lines.json')))}
dur = json.load(open(os.path.join(V, 'dur.json')))
words = json.load(open(os.path.join(V, 'words.json')))
norm = lambda s: ''.join(ch for ch in s.lower() if ch.isalnum() or ch == "'")
cues = []
for i, t in START.items():
    d = dur[i]; parts = TEXT[i]
    if len(parts) == 1:
        cues.append({'id': i, 'line': i, 't0': t - 0.3, 't1': t + d + 0.7, 'en': parts[0], 'spoken': d}); continue
    W = [[norm(w[0]), max(0.0, w[1]), w[2]] for w in words[i]]
    hits = [w[1] for w in W if w[0] == SPLITW[i]]; s_ = hits[1]
    cues.append({'id': i + 'a', 'line': i, 't0': t - 0.45, 't1': t + s_ + 0.2, 'en': parts[0], 'spoken': s_})
    cues.append({'id': i + 'b', 'line': i, 't0': t + s_ + 0.2, 't1': t + d + 0.85, 'en': parts[1], 'spoken': d - s_})
cues.sort(key=lambda c: c['t0'])
for a, b in zip(cues, cues[1:]):             # back to back inside a line; a gap between lines
    if a['t1'] > b['t0'] - 0.04: a['t1'] = b['t0'] - 0.04
for c in cues:                               # short cues borrow time from the pause that follows
    need = max(1.8, c['spoken'] + 0.6) - (c['t1'] - c['t0'])
    if need > 0:
        nxt = [b for b in cues if b['t0'] > c['t0']]
        room = (nxt[0]['t0'] - 0.04 - c['t1']) if nxt else 9
        c['t1'] += min(need, max(0, room))
bad = [c for c in cues if c['t1'] - c['t0'] < max(1.8, c['spoken'] + 0.6) - 1e-6]
for c in cues: print(f"{c['id']:4} {c['t0']:6.2f}-{c['t1']:6.2f}  {c['t1'] - c['t0']:.2f}s (spoken {c['spoken']:.2f})  {c['en']}")
if bad: print('TOO SHORT:', [(c['id'], round(c['t1'] - c['t0'], 2)) for c in bad])
json.dump({'start': START, 'dur': dur, 'words': {k: words[k] for k in START}, 'cues': cues}, open(os.path.join(V, 'cues.json'), 'w'), indent=1)
fmt = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'subtitles_en.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1): f.write(f"{n}\n{fmt(c['t0'])} --> {fmt(c['t1'])}\n{c['en']}\n\n")
print('cues', len(cues))
