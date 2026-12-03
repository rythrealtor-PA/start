import html, json
quiz = [
 ("LEVEL 1 — EASY", "#2e7d32", [
  ("What is the largest borough in Monroe County, by population?", "East Stroudsburg"),
  ("What major highway runs through the Poconos and connects the area to New Jersey?", "Interstate 80 (I-80)"),
  ("What is the name of the largest lake in the Pocono Mountains?", "Lake Wallenpaupack"),
  ("What is the name of the famous scenic railway in Jim Thorpe?", "Lehigh Gorge Scenic Railway"),
 ]),
 ("LEVEL 2 — MEDIUM", "#c9a227", [
  ("What are the four counties that make up the Pocono Mountains region?", "Monroe, Pike, Wayne and Carbon"),
  ("The name “Pocono” is said to come from a Lenape (Native American) word. What is it believed to mean?", "“A stream between two mountains”"),
  ("What was the original name of Jim Thorpe, Pennsylvania?", "Mauch Chunk"),
  ("What is the name of the state park located on top of Big Pocono Mountain?", "Big Pocono State Park"),
  ("Which Pocono town is known as the birthplace of the American railroad?", "Honesdale"),
  ("What is the name of the famous rock formation located in Hickory Run State Park?", "Boulder Field"),
 ]),
 ("LEVEL 3 — HARD", "#e07b24", [
  ("What is the name of the coal mine museum located in Lansford, in Carbon County?", "No. 9 Coal Mine & Museum"),
  ("Local legend says a mansion in Jim Thorpe inspired Disney’s Haunted Mansion. Which mansion is it?", "Harry Packer Mansion"),
  ("Which Pocono county has more lakes than any other county in Pennsylvania?", "Wayne County"),
  ("In what year did Mauch Chunk change its name to Jim Thorpe?", "1954"),
  ("What bog in Tannersville is a National Natural Landmark?", "Tannersville Cranberry Bog"),
 ]),
 ("LEVEL 4 — EXPERT", "#c62828", [
  ("What is the approximate total area, in square miles, of the Pocono Mountains region?", "About 2,400 square miles"),
  ("What is the tallest waterfall in Pennsylvania?", "Raymondskill Falls"),
 ]),
]
n = 0; body = ""
for title, color, qs in quiz:
    body += f'<h2 style="background:{color}">{title}</h2>'
    for q, a in qs:
        n += 1
        body += f'<div class="q"><div class="num">{n}</div><div><p class="qt">{html.escape(q)}</p><p class="a">Answer: <b>{html.escape(a)}</b></p></div></div>'
quiz_html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@page {{ size: Letter; margin: 0.6in; }}
body {{ font-family: 'Inter','DejaVu Sans',sans-serif; color:#1b2a22; }}
h1 {{ font-size: 28px; margin: 0 0 4px; color:#1f3d2b; }}
.sub {{ color:#666; margin:0 0 18px; }}
h2 {{ color:white; font-size:16px; padding:7px 12px; border-radius:6px; margin:18px 0 10px; letter-spacing:.5px; }}
.q {{ display:flex; gap:12px; margin:0 0 12px; page-break-inside: avoid; }}
.num {{ min-width:28px; height:28px; border-radius:50%; background:#1f3d2b; color:#fff; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:13px; }}
.qt {{ margin:3px 0 3px; font-size:15px; }}
.a {{ margin:0; font-size:14px; color:#1f3d2b; }}
</style></head><body><h1>Poconos Trivia</h1><p class="sub">Ashwood Real Estate · Questions &amp; Answers</p>{body}</body></html>"""
open("quiz.html","w").write(quiz_html)

emojis = [
 ("🏞️🎶","Lake Harmony"),("⛰️🏠","Mountainhome"),("☁️🔝","Skytop"),("🟢🏘️","Greentown"),("🏞️🏘️","Lakeville"),("⭐💡","Starlight"),
 ("💨💧","Swiftwater"),("🏅🏈","Jim Thorpe"),("📏🦆","Long Pond"),("😇🏞️","Paradise Valley"),("👑🏞️","Lords Valley"),("⛰️🌲","Pocono Pines"),("💧🕳️","Delaware Water Gap"),
 ("💪😓","Effort"),("⛵🏰","Saylorsburg"),("☀️🧴🏘️","Tannersville"),("👮⭐🏞️","Marshalls Creek"),("🏴󠁧󠁢󠁳󠁣󠁴󠁿🏃","Scotrun"),("🥇🏘️","Gouldsboro"),
]
slides = '<section class="slide title"><div class="big">🧩</div><h1>Guess the Poconos Town</h1><p>from the emojis</p><div class="brand">ASHWOOD REAL ESTATE</div></section>'
for i,(e,a) in enumerate(emojis,1):
    slides += f'<section class="slide"><div class="count">#{i}</div><div class="emoji">{e}</div><p class="hint">Guess the Poconos town</p></section>'
    slides += f'<section class="slide ans"><div class="count">#{i}</div><div class="emoji small">{e}</div><h2>{html.escape(a)}</h2></section>'
pres_html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
@page {{ size: 13.333in 7.5in; margin: 0; }}
body {{ margin:0; font-family:'Inter','DejaVu Sans',sans-serif; }}
.slide {{ width:13.333in; height:7.5in; box-sizing:border-box; background:#1f3d2b; color:#f3e9cf; display:flex; flex-direction:column; align-items:center; justify-content:center; position:relative; page-break-after: always; overflow:hidden; }}
.slide.ans {{ background:#c9a227; color:#1f3d2b; }}
.emoji {{ font-family:'Noto Color Emoji'; font-size:190px; line-height:1.1; background:#f3e9cf; border-radius:48px; padding:30px 60px; box-shadow:0 12px 40px rgba(0,0,0,.35); }}
.emoji.small {{ font-size:100px; padding:16px 36px; border-radius:32px; }}
.hint {{ font-size:30px; margin-top:20px; opacity:.85; }}
.count {{ position:absolute; top:28px; left:40px; font-size:28px; font-weight:700; opacity:.7; }}
h2 {{ font-size:92px; margin:24px 0 0; text-align:center; }}
.title h1 {{ font-size:76px; margin:10px 0 0; }}
.title p {{ font-size:36px; margin:8px 0 0; }}
.big {{ font-family:'Noto Color Emoji'; font-size:150px; }}
.brand {{ position:absolute; bottom:30px; font-size:22px; letter-spacing:4px; color:#c9a227; }}
</style></head><body>{slides}</body></html>"""
open("emojis.html","w").write(pres_html)
print(n, "questions;", len(emojis), "emoji puzzles")
