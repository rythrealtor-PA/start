# Video 2: each start -> its stop -> the Welcome Center (525 Penn Estates Dr), arriving by Hallet Road and the main gate.
# The stops are points on the approach roads (North 5th Street / PA 447 before Hallet Road; Bog Road before Hallet Road),
# chosen so that the fastest route from the stop goes Hallet Road -> Penn Estates Drive -> the Welcome Center lot (checked with OSRM).
# -> routes2.json (geo.json metres): per start {leg1, leg2, stop}; plus the Welcome Center details for the 3D close-up.
import json, math, urllib.request, glob
P = json.load(open('places.json')); G = json.load(open('geo.json')); O, KX, KY = G['origin'], G['kx'], G['ky']
def xy(lat, lon): return [round((lon - O[1]) * KX, 2), round(-(lat - O[0]) * KY, 2)]
WC = (41.042479, -75.233248)                                    # end of the Welcome Center parking aisle (OSM way 1095660285)
STOPS = {'s1': (41.030979, -75.208112), 's2': (41.04531, -75.255798), 's3': (41.04531, -75.255798)}
def osrm(pts):
    s = ';'.join(f'{lo},{la}' for la, lo in pts)
    url = f'https://router.project-osrm.org/route/v1/driving/{s}?overview=full&geometries=geojson&steps=true'
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'lemo-map-video/1.0'})))['routes'][0]
out = {}
for k, st in P['starts'].items():
    r = osrm([st, STOPS[k], WC]); legs = []
    for leg in r['legs']:
        pts = []
        for s in leg['steps']:
            for lon, lat in s['geometry']['coordinates']:
                q = xy(lat, lon)
                if not pts or pts[-1] != q: pts.append(q)
        legs.append(pts)
    out[k] = {'leg1': legs[0], 'leg2': legs[1], 'stop': xy(*STOPS[k]), 'km': round(r['distance'] / 1000, 2), 'min': round(r['duration'] / 60, 1)}
    print(k, out[k]['km'], 'km', out[k]['min'], 'min', len(legs[0]), len(legs[1]))
# Welcome Center details from OpenStreetMap (building 575387112, parking aisle 1095660285, lift gates, Penn Estates Drive lanes, Hallet Road junction)
N, W = {}, {}
for f in glob.glob('work/osm/*.json'):
    for e in json.load(open(f))['elements']:
        if e['type'] == 'node': N[e['id']] = e
        elif e['type'] == 'way': W[e['id']] = e
way = lambda i: [xy(N[n]['lat'], N[n]['lon']) for n in W[i]['nodes']]
node = lambda i: xy(N[i]['lat'], N[i]['lon'])
out['wc'] = {'bldg': way(575387112), 'aisle': way(1095660285), 'lanes': {'in1': way(1493091941), 'in2': way(1493091942), 'out': way(1493091944), 'pe': way(1493091943)},
             'gates': {'out': node(7619187512), 'in1': node(13681880016), 'in2': node(13681880020)}, 'junction': node(162178516)}
json.dump(out, open('routes2.json', 'w'), separators=(',', ':'))
