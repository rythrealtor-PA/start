# Video 4: from the lot by the sports courts (where video 3 ends) to the Highland Lake beach at Crestwood Drive & Lakeside Drive
# (3466 Crestwood Dr). Route from OSRM: Penn Estates Drive -> Lansdale Drive -> Overlook Drive -> Crestwood Drive, ending at the
# beach lot entrance on Crestwood. Beach (OSM 575387960), Highland Lake (575380849), Crestwood (16105144), Lakeside (16112629).
# -> routes4.json in geo.json metres; z4.frame: o = the Crestwood/Lakeside junction, a = up Crestwood (north-west), b = toward the beach.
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
R3 = json.load(open('routes3.json')); E = R3['end_pe']
J = xy(N[162243681]['lat'], N[162243681]['lon']); cw = way(16105144)
a = [cw[2][0] - J[0], cw[2][1] - J[1]]; L = math.hypot(*a); a = [a[0] / L, a[1] / L]
beach = way(575387960); bc = [sum(p[0] for p in beach) / len(beach), sum(p[1] for p in beach) / len(beach)]
b = [-a[1], a[0]]
if (bc[0] - J[0]) * b[0] + (bc[1] - J[1]) * b[1] < 0: b = [-b[0], -b[1]]
Z = lambda u, v: [J[0] + a[0] * u + b[0] * v, J[1] + a[1] * u + b[1] * v]
dest = ll(*Z(60, 0)); e = ll(*E)
url = f'https://router.project-osrm.org/route/v1/driving/{e[1]:.7f},{e[0]:.7f};{dest[1]:.7f},{dest[0]:.7f}?overview=full&geometries=geojson&steps=true'
r = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'lemo-map-video/1.0'})))['routes'][0]
pts = []
for s in r['legs'][0]['steps']:
    print(' ', s['name'] or '-', round(s['distance']), s['maneuver']['type'], s['maneuver'].get('modifier'))
    for lon, lat in s['geometry']['coordinates']:
        q = xy(lat, lon)
        if not pts or pts[-1] != q: pts.append(q)
print('route', round(r['distance']), 'm', len(pts), 'pts')
out = {'route': pts, 'z4': {'frame': {'o': J, 'a': a, 'b': b}, 'beach': beach, 'lake': way(575380849), 'crestwood': cw, 'lakeside': way(16112629)}}
json.dump(out, open('routes4.json', 'w'), separators=(',', ':'))
