# Video 5: from the Highland Lake beach lot (where video 4 ends) to Upper Twin Lake at Lake Drive & Blue Beech Drive.
# The car leaves the lot onto Crestwood Drive, then OSRM's route (Crestwood -> Lakeside Drive -> Lake Drive) to the start of a short
# lake-access spur just north-west of the junction (drawn after the creator's reference; not in OSM), which it follows to the water.
# -> routes5.json in geo.json metres; z5.frame: o = Lake Dr / Blue Beech Dr junction (OSM node 162246053), a = up Lake Drive (north-west),
#    b = toward the lake (south-west). Upper Twin Lake = OSM 575380850, Lake Drive = 16111032, Blue Beech Drive = 16105238.
import json, math, urllib.request, glob
G = json.load(open('geo.json')); O, KX, KY = G['origin'], G['kx'], G['ky']
def xy(lat, lon): return [round((lon - O[1]) * KX, 2), round(-(lat - O[0]) * KY, 2)]
def ll(x, y): return (O[0] - y / KY, O[1] + x / KX)
N, W = {}, {}
for f in glob.glob('work/osm/*.json'):
    for e in json.load(open(f))['elements']:
        if e['type'] == 'node': N[e['id']] = e
        elif e['type'] == 'way': W[e['id']] = e
way = lambda i: [xy(N[n]['lat'], N[n]['lon']) for n in W[i]['nodes'] if n in N]
J = xy(N[162246053]['lat'], N[162246053]['lon']); LD = way(16111032); nw = LD[0]
a = [nw[0] - J[0], nw[1] - J[1]]; n = math.hypot(*a); a = [a[0] / n, a[1] / n]
lake = way(575380850); lc = [sum(p[0] for p in lake) / len(lake), sum(p[1] for p in lake) / len(lake)]
b = [-a[1], a[0]]
if (lc[0] - J[0]) * b[0] + (lc[1] - J[1]) * b[1] < 0: b = [-b[0], -b[1]]
Z5 = lambda u, v: [J[0] + a[0] * u + b[0] * v, J[1] + a[1] * u + b[1] * v]
F4 = json.load(open('routes4.json'))['z4']['frame']
Z4 = lambda u, v: [F4['o'][0] + F4['a'][0] * u + F4['b'][0] * v, F4['o'][1] + F4['a'][1] * u + F4['b'][1] * v]
s, e = ll(*Z4(40, 0)), ll(*Z5(22, 1.4))
url = f'https://router.project-osrm.org/route/v1/driving/{s[1]:.7f},{s[0]:.7f};{e[1]:.7f},{e[0]:.7f}?overview=full&geometries=geojson&steps=true'
r = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'lemo-map-video/1.0'})))['routes'][0]
pts = []
for st in r['legs'][0]['steps']:
    print(' ', st['name'] or '-', round(st['distance']), st['maneuver']['type'], st['maneuver'].get('modifier'))
    for lon, lat in st['geometry']['coordinates']:
        q = xy(lat, lon)
        if not pts or pts[-1] != q: pts.append(q)
print('route', round(r['distance']), 'm', len(pts), 'pts')
out = {'route': pts, 'z5': {'frame': {'o': J, 'a': a, 'b': b}, 'lake': lake, 'lakedr': LD, 'bluebeech': way(16105238)}}
json.dump(out, open('routes5.json', 'w'), separators=(',', ':'))
