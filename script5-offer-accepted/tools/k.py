# the key times of film.js -> work/k.json (read by the score)
import re, json
s = open('film.js').read(); a = s.index('export const K = {'); b = s.index('};', a)
K = {m.group(1): float(m.group(2)) for m in re.finditer(r'(\w+):\s*([\d.]+)', s[a:b])}
json.dump(K, open('work/k.json', 'w'), indent=1); print(len(K), 'keys')
