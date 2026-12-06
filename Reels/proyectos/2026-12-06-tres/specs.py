import json
W={"font":"serif","color":"#FFFFFF","shadow":0.85,"fit":True,"max_size":78}
def H(t,col="#161616",sh=0.28): return {"t":t,"font":"heavy","color":col,"fit":True,"max_size":165,"shadow":sh}
def T(s,e,a,b,ov=20,front=False,y=None,col="#161616",sh=0.28):
    o={"style":"4-hook-text","start":s,"end":e,"overlap":ov,"min_top":240,"lines":[dict(W,t=a),H(b,col,sh)]}
    if front: o.update(front=True,y=y)
    return o
hooks={
 1:[T(0.0,2.9,"imagine offering","$10K OVER ASKING"),T(2.95,4.7,"on a","POCONOS HOUSE"),T(4.75,6.55,"and still","LOSING IT")],
 2:[T(0.0,3.25,"final walkthrough and","THE FRIDGE"),T(3.3,4.25,"was","GONE"),T(4.3,6.1,"closing","NEXT MORNING")],
 3:[T(0.0,1.88,"your house is","ALMOST SOLD"),
    T(1.93,4.9,"3 days before closing","A FLOOD",front=True,y=640,col="#FFFFFF",sh=0.8),
    T(4.95,6.08,"you already","MOVED OUT")]}
def B(s,e,lines,size=120): return {"start":s,"end":e,"y":470,"size":size,"lines":lines}
hl={
 1:[B(9.08,11.5,[[["how","w",9.26],["does","w",9.50],["a","w",9.70]],[["LOWER","y",9.94],["OFFER","y",10.20]],[["WIN?","y",10.64]]]),
    B(11.62,15.6,[[["they","w",12.80],["offered","w",13.38]],[["CASH?","y",13.70]],[["not","w",14.98],["the","w",15.08],["case","w",15.26]]]),
    B(15.66,18.75,[[["what","w",17.26],["the","w",17.80],["seller","w",17.80]],[["NEEDED","y",17.98],["MOST","y",18.46]]]),
    B(18.82,21.1,[[["the","w",20.14]],[["CLOSING","y",20.32],["DAY","y",20.60]]]),
    B(21.16,24.8,[[["they","w",21.16],["25","y",21.58],["DAYS","y",22.00]],[["you","w",23.00],["45","y",23.54],["DAYS","y",23.94]]]),
    B(24.88,30.35,[[["ask","w",26.80],["what","w",28.02]],[["MATTERS","y",28.50],["MOST","y",29.06]],[["to","w",29.34],["the","w",29.76],["seller","w",29.94]]]),
    B(30.4,32.55,[[["sometimes","w",30.40],["PRICE","y",31.02]],[["sometimes","w",31.42],["TIME","y",32.10]]]),
    B(35.92,38.5,[[["how","w",35.92],["old","w",36.10],["is","w",36.36],["the","w",36.54],["ROOF?","y",36.68]],[["the","w",37.66],["HEATING?","y",37.76]]]),
    B(38.58,42.95,[[["what's","w",40.54],["the","w",40.94],["seller's","w",41.06]],[["MOTIVATION?","y",41.48]]]),
    B(43.12,46.8,[[["SAVE","y",43.18],["THIS","y",43.44]],[["for","w",43.68],["your","w",43.88],["next","w",44.02],["offer","w",44.24]]])],
 2:[B(8.46,10.75,[[["can","w",8.64],["the","w",8.84],["seller","w",9.04]],[["TAKE","y",9.94],["THE","y",10.22],["FRIDGE?","y",10.36]]]),
    B(10.8,12.95,[[["the","w",11.16],["seller","w",11.30],["did","w",11.50]],[["SOMETHING","y",11.72],["WRONG?","y",12.04]],[["no.","w",12.68]]]),
    B(13.38,17.85,[[["never","w",14.00],["written","w",14.38]],[["ON","y",14.64],["THE","y",14.88],["CONTRACT","y",14.98]]]),
    B(17.92,19.85,[[["WASHER","y",18.00],["&","w",18.36],["DRYER","y",18.92]],[["gone","w",19.32],["too","w",19.58]]]),
    B(21.9,22.85,[[["here","w",22.00],["is","w",22.22],["the","w",22.34]],[["LESSON","y",22.48]]]),
    B(25.62,29.05,[[["isn't","w",26.60],["ATTACHED?","y",26.94]],[["like","w",28.40],["a","w",28.72],["FRIDGE","y",28.90]]]),
    B(29.08,31.35,[[["PUT","y",29.08],["IT","y",29.68]],[["IN","y",29.82],["WRITING","y",29.92]],[["it","w",30.52],["protects","w",30.60],["you","w",30.90]]]),
    B(31.44,34.27,[[["planning","w",31.68],["to","w",31.94],["buy?","w",32.12]],[["SAVE","y",33.46],["THIS","y",33.78]]])],
 3:[B(8.40,9.7,[[["who","w",8.54],["PAYS","y",8.74]],[["for","w",8.96],["the","w",9.14],["DAMAGE?","y",9.28]]]),
    B(11.58,15.3,[[["until","w",12.78],["CLOSING","y",12.98]],[["the","w",13.92],["house","w",14.02],["is","w",14.26],["still","w",14.42]],[["YOURS","y",14.74]]]),
    B(15.36,18.8,[[["sellers","w",16.86],["shut","w",17.12],["off","w",17.46]],[["TOO","y",17.76],["EARLY","y",18.08]]]),
    B(18.86,22.95,[[["keep","w",18.86],["the","w",19.04],["HEAT","y",19.22],["ON","y",19.38]],[["WATER","y",20.34],["ON","y",20.58]],[["POWER","y",21.28],["ON","y",21.52]],[["until","w",21.82],["closing","w",22.36]]],size=110),
    B(23.04,25.35,[[["have","w",23.14],["someone","w",23.34]],[["CHECK","y",23.70],["the","w",23.98],["house","w",24.18]],[["every","w",24.46],["few","w",24.76],["days","w",24.96]]]),
    B(25.42,30.9,[[["save","w",27.18],["this","w",27.84]],[["COMMENT","y",28.34]],[["\"WINTER\"","y",28.94]]])]}
kw={1:"$10,000,cash,closing,25,45,price,time,roof,heating,motivation,save",
    2:"fridge,gone,contract,washer,dryer,lesson,attached,writing,save",
    3:"flood,heat,water,power,closing,yours,damage,winter,checklist"}
for i in (1,2,3):
    json.dump({"max_width":760,"overlays":hooks[i]},open(f'hook{i}.json','w'),indent=1)
    json.dump({"blocks":hl[i]},open(f'hl{i}.json','w'),indent=1,ensure_ascii=False)
    w=json.load(open(f'palabras{i}.json')); w['words']=[x for x in w['words'] if x['start']>=6.0]
    json.dump(w,open(f'palabras{i}_desde6.json','w'),ensure_ascii=False)
    open(f'kw{i}.txt','w').write(kw[i])
print('ok')
