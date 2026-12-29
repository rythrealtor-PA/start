# Ashwood reel styles

All styles are 9:16 reels (1080 x 1920) built in Canva with editable text, in English.
Photos are CC0 / public domain only, with no other agents' or businesses' names, logos or signs.
Text, logo and photos stay inside the Reels/TikTok visible area:
nothing important above y = 150 or below y = 1460, side margins of at least 70 px,
and no small text in the bottom-right corner, where the app buttons sit.

## Carrusel 1 Full Image

One full-screen image per slide. The image is both the background and the picture that explains the point.
Little text, fast pace, made to be viral.

**Image**
- Very high quality, filling the whole 1080 x 1920 frame (no more than ~1.15x upscaling).
- CC0 / public domain. Search for a real photo first.
- If no real photo is good enough, Ryth makes it with AI and it carries a small
  "AI-generated image" label in a corner.
- No third-party logos (for example the Airbnb logo); use a simple generic icon instead.

**Logo**
- The same white serif Ashwood logo (wolf, roof and tree), `logos/ashwood-real-estate-serif-white.png`,
  sharp, with a soft drop shadow so it reads on any background.
- Top center, on every slide.

**Cover**
- Headline in a dark rounded translucent box, serif font (Playfair Display), white, with the key word in yellow.
- Under it, a handwritten line "Watch till the end 👀" with a yellow arrow.
- Chips row (for example "Poconos, PA | Real Estate Tips | Local Knowledge") and the footer pill
  "Ashwood Real Estate • (570) 534-4404 / Equal Housing Opportunity", both kept above the app's bottom bar.

**Slides after the cover**
- Title + 1 short line, about 8 words at most.

**Timing and motion (video)**
- Cover 3 s, every other slide 2.5 s (5 slides ≈ 13 s) when the slides are quick to read.
- When the viewer needs more time to see the images and read (split "this or that" slides,
  myth/fact slides): cover 3.5 s, other slides 3 s (5 slides = 15.5 s). Never more than 16 s in total.
- Images stay still (no zoom).
- Transition between slides: a quick, simple swipe with a light whoosh sound.
- Seconds per slide follow the words on it: about 0.8 s to see the image plus 3.5 words per second
  (cover at least 3.5 s, other slides at least 3 s, last slide at least 3.5 s).
- Background music: one royalty-free track per reel (see `MUSIC.md`), faded in/out, whooshes on top, -14 LUFS.
- Built with `scripts/reel_c1.py slidesdir out.mp4 --durs ... --music track.mp3 --music-start S`
  (0.28 s push-left swipe, whoosh centred on it; whooshes from `scripts/make_sfx.py`).
  A longer legal/disclaimer last slide can get more time with `--last 4`.

## Carrusel 2 Framed Photo

The style of posts #6, #9, #10, #13, #15, #16 and #17.

- Full-screen background photo darkened 20%.
- Title pill at the top, a dark text box with 2–4 lines, and a square photo with a black border in the middle.
- Footer pill "Ashwood Real Estate · (570) 534-4404 · Equal Housing Opportunity".
- Cover: logo, title and subtitle in a translucent dark panel.
- Video: cover 4 s, points 5 s, last slide 6 s; images still; hard cuts with
  whoosh / riser / boom / ding sound effects (`scripts/reel6.py`).
